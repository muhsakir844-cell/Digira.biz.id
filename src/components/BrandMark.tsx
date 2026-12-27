import React, { useEffect, useState } from 'react';
import { Globe, Layers } from 'lucide-react';
import { sanitizeHttpUrl } from '../lib/firebase';

const DEFAULT_LOGO_PATH =
  '/assets/aistudio/IMG_20261211_070304_f251c391.png';
const LEGACY_LOGO_TOKEN = 'file_000000003e8c8211a668c99b37cccc68';

export function BrandMark({
  brandName = 'DIGIRA',
  logoUrl,
  variant = 'dark',
}: {
  brandName?: string;
  logoUrl?: string;
  variant?: 'dark' | 'light';
}) {
  const [failedSrcs, setFailedSrcs] = useState<string[]>([]);
  const trimmedLogo = (logoUrl || '').trim();
  const safeCustomLogo =
    trimmedLogo && !trimmedLogo.includes(LEGACY_LOGO_TOKEN)
      ? sanitizeHttpUrl(trimmedLogo, '')
      : '';
  const candidates =
    safeCustomLogo && safeCustomLogo !== DEFAULT_LOGO_PATH
      ? [safeCustomLogo, DEFAULT_LOGO_PATH]
      : [DEFAULT_LOGO_PATH];
  const activeLogo = candidates.find((src) => !failedSrcs.includes(src)) || '';
  const textClass = variant === 'light' ? 'text-white' : 'text-slate-900';

  useEffect(() => {
    setFailedSrcs([]);
  }, [safeCustomLogo]);

  if (activeLogo) {
    return (
      <span
        className={`inline-flex items-center whitespace-nowrap shrink-0 ${
          variant === 'light' ? 'bg-white rounded-xl px-3 py-1.5' : ''
        }`}
      >
        <img
          src={activeLogo}
          alt={brandName}
          referrerPolicy="no-referrer"
          onError={() =>
            setFailedSrcs((prev) =>
              prev.includes(activeLogo) ? prev : [...prev, activeLogo]
            )
          }
          className="h-9 sm:h-10 w-auto max-w-[180px] sm:max-w-[210px] object-contain"
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#004AB5" />
        <path
          d="M9 9.5H16.5C20.366 9.5 23.5 12.634 23.5 16.5C23.5 20.366 20.366 23.5 16.5 23.5H9V9.5Z"
          stroke="#FFFFFF"
          strokeWidth="2.4"
        />
        <rect x="13" y="13.5" width="6" height="6" rx="1.5" fill="#F97316" />
      </svg>
      <span
        className={`font-display text-xl font-extrabold tracking-tight ${textClass}`}
      >
        {brandName}
      </span>
    </span>
  );
}

export function ProductVisual({
  imageUrl,
  title,
  category,
  className = 'aspect-[4/3]',
}: {
  imageUrl?: string;
  title: string;
  category: string;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeUrl = imageUrl ? sanitizeHttpUrl(imageUrl, '') : '';

  if (safeUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={safeUrl}
          alt={`${title} — ${category} DIGIRA`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  // Polished browser-mockup fallback (Zero-Broken-Image Policy)
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#002466] via-[#004AB5] to-[#007CE8] p-5 flex flex-col justify-between ${className}`}
    >
      <div className="flex items-center justify-between border-b border-white/15 pb-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
        </div>
        <span className="text-[11px] font-mono text-blue-100/80 truncate max-w-[160px]">
          digira.biz.id
        </span>
      </div>

      <div className="my-auto py-3">
        <div className="inline-flex items-center gap-2 text-xs text-orange-300 font-medium mb-2">
          <Layers className="h-3.5 w-3.5" />
          <span>{category}</span>
        </div>
        <h4 className="font-display text-base font-bold text-white leading-snug line-clamp-2">
          {title}
        </h4>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
        <div className="h-2 rounded bg-white/20" />
        <div className="h-2 rounded bg-blue-300/30" />
        <div className="h-2 rounded bg-orange-400/70 flex items-center justify-end">
          <Globe className="h-2.5 w-2.5 text-white/0" />
        </div>
      </div>
    </div>
  );
}
