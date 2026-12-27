export type UploadImageKind = 'logo' | 'product' | 'article' | 'owner' | 'qris';

interface CompressionProfile {
  maxWidth: number;
  maxHeight: number;
  initialQuality: number;
  minQuality: number;
  targetBytes: number;
  preserveTransparency: boolean;
}

const COMPRESSION_PROFILES: Record<UploadImageKind, CompressionProfile> = {
  logo: {
    maxWidth: 800,
    maxHeight: 400,
    initialQuality: 0.9,
    minQuality: 0.78,
    targetBytes: 180 * 1024,
    preserveTransparency: true,
  },
  owner: {
    maxWidth: 512,
    maxHeight: 512,
    initialQuality: 0.82,
    minQuality: 0.6,
    targetBytes: 120 * 1024,
    preserveTransparency: false,
  },
  qris: {
    maxWidth: 1000,
    maxHeight: 1000,
    initialQuality: 0.92,
    minQuality: 0.88,
    targetBytes: 320 * 1024,
    preserveTransparency: false,
  },
  article: {
    maxWidth: 1400,
    maxHeight: 900,
    initialQuality: 0.82,
    minQuality: 0.58,
    targetBytes: 300 * 1024,
    preserveTransparency: false,
  },
  product: {
    maxWidth: 1280,
    maxHeight: 960,
    initialQuality: 0.82,
    minQuality: 0.58,
    targetBytes: 280 * 1024,
    preserveTransparency: false,
  },
};

export interface CompressedImageResult {
  dataUrl: string;
  mimeType: 'image/webp' | 'image/jpeg' | 'image/png';
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  wasCompressed: boolean;
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar untuk kompresi.'));
    img.src = src;
  });
}

function fitDimensions(
  srcWidth: number,
  srcHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  if (srcWidth <= 0 || srcHeight <= 0) {
    return { width: maxWidth, height: maxHeight };
  }
  const scale = Math.min(1, maxWidth / srcWidth, maxHeight / srcHeight);
  return {
    width: Math.max(1, Math.round(srcWidth * scale)),
    height: Math.max(1, Math.round(srcHeight * scale)),
  };
}

function detectMimeFromDataUrl(dataUrl: string): 'image/webp' | 'image/jpeg' | 'image/png' {
  if (dataUrl.startsWith('data:image/webp')) return 'image/webp';
  if (dataUrl.startsWith('data:image/png')) return 'image/png';
  return 'image/jpeg';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Compresses and resizes an uploaded image directly in the browser using Canvas.
 * Prefers WebP for optimal file size while keeping logos/QRIS sharp.
 */
export async function compressImageFile(
  file: File,
  kind: UploadImageKind
): Promise<CompressedImageResult> {
  const profile = COMPRESSION_PROFILES[kind];
  const originalDataUrl = await readFileAsDataUrl(file);
  const originalMime =
    file.type === 'image/webp' || file.type === 'image/png' || file.type === 'image/jpeg'
      ? file.type
      : detectMimeFromDataUrl(originalDataUrl);

  const img = await loadImage(originalDataUrl);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  const drawAndEncode = (
    targetW: number,
    targetH: number,
    preferredMime: 'image/webp' | 'image/jpeg' | 'image/png',
    quality: number
  ): { dataUrl: string; mimeType: 'image/webp' | 'image/jpeg' | 'image/png'; bytes: number } => {
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { dataUrl: originalDataUrl, mimeType: originalMime, bytes: file.size };
    }

    if (preferredMime === 'image/jpeg' || kind === 'qris') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
    } else {
      ctx.clearRect(0, 0, targetW, targetH);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetW, targetH);

    let encoded = canvas.toDataURL(preferredMime, quality);
    let actualMime = detectMimeFromDataUrl(encoded);

    // Fallback if browser doesn't support WebP canvas encoding
    if (preferredMime === 'image/webp' && actualMime !== 'image/webp') {
      const fallbackMime = profile.preserveTransparency || kind === 'qris' ? 'image/png' : 'image/jpeg';
      encoded = canvas.toDataURL(fallbackMime, quality);
      actualMime = detectMimeFromDataUrl(encoded);
    }

    return {
      dataUrl: encoded,
      mimeType: actualMime,
      bytes: estimateBase64Bytes(encoded),
    };
  };

  let { width, height } = fitDimensions(srcW, srcH, profile.maxWidth, profile.maxHeight);
  let quality = profile.initialQuality;
  let best = drawAndEncode(width, height, 'image/webp', quality);

  // Adaptive quality step-down for heavy photos while preserving readability
  let guard = 0;
  while (best.bytes > profile.targetBytes && quality > profile.minQuality && guard < 4) {
    quality = Math.max(profile.minQuality, quality - 0.08);
    best = drawAndEncode(width, height, 'image/webp', quality);
    guard += 1;
  }

  // If still oversized (non-QRIS), scale down slightly once more
  if (best.bytes > profile.targetBytes && kind !== 'qris' && width > 640) {
    const scaledW = Math.round(width * 0.8);
    const scaledH = Math.round(height * 0.8);
    const candidate = drawAndEncode(scaledW, scaledH, 'image/webp', profile.minQuality);
    if (candidate.bytes < best.bytes) {
      best = candidate;
      width = scaledW;
      height = scaledH;
    }
  }

  // Keep original only when it is already smaller and fits within dimensions & 2 MB server limit
  const fitsBounds = srcW <= profile.maxWidth && srcH <= profile.maxHeight;
  if (
    fitsBounds &&
    file.size <= profile.targetBytes &&
    file.size <= 2 * 1024 * 1024 &&
    best.bytes >= file.size
  ) {
    return {
      dataUrl: originalDataUrl,
      mimeType: originalMime,
      originalSize: file.size,
      compressedSize: file.size,
      width: srcW,
      height: srcH,
      wasCompressed: false,
    };
  }

  if (best.bytes > 2 * 1024 * 1024) {
    throw new Error('Gambar masih melebihi 2 MB setelah dikompres. Coba gunakan gambar beresolusi lebih kecil.');
  }

  return {
    dataUrl: best.dataUrl,
    mimeType: best.mimeType,
    originalSize: file.size,
    compressedSize: best.bytes,
    width,
    height,
    wasCompressed: best.bytes < file.size || width < srcW || height < srcH,
  };
}
