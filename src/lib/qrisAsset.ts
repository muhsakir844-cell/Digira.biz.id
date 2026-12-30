import bundledQrisUrl from '../assets/images/qris-digira.webp';
import { sanitizeHttpUrl } from './firebase';

const KNOWN_QRIS_UPLOAD_TOKEN = 'qris-1798640925058-45a934287419';

/**
 * Resolves the active QRIS image URL so previously uploaded local /uploads/ files
 * reliably render on static deployments (like Vercel) via the Vite-bundled copy.
 */
export function resolveQrisImageUrl(rawUrl?: string | null): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';

  if (trimmed.includes(KNOWN_QRIS_UPLOAD_TOKEN)) {
    return bundledQrisUrl;
  }

  const normalized =
    trimmed.startsWith('uploads/') || trimmed.startsWith('assets/')
      ? `/${trimmed}`
      : trimmed;

  return sanitizeHttpUrl(normalized, '');
}

export function getBundledQrisFallback(): string {
  return bundledQrisUrl;
}
