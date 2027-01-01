import React from 'react';
import { sanitizeHttpUrl } from '../lib/firebase';
import type { SiteSettings } from '../types/digira';

interface SocialLinksProps {
  settings: Pick<SiteSettings, 'tiktok' | 'instagram' | 'facebook' | 'youtube'>;
  variant?: 'footer' | 'card';
  className?: string;
}

interface SocialItem {
  key: 'tiktok' | 'instagram' | 'facebook' | 'youtube';
  label: string;
  url: string;
  icon: React.ReactNode;
}

const TikTokIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.34 0 .66.06.96.16V8.99a6.34 6.34 0 0 0-.96-.08A6.33 6.33 0 0 0 3 15.24 6.33 6.33 0 0 0 9.33 21.57a6.33 6.33 0 0 0 6.33-6.33V8.76a8.26 8.26 0 0 0 4.84 1.56V6.87a4.82 4.82 0 0 1-.91-.18Z" />
  </svg>
);

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
  </svg>
);

const YouTubeIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

export function SocialLinks({ settings, variant = 'footer', className = '' }: SocialLinksProps) {
  const candidates: SocialItem[] = [
    { key: 'tiktok', label: 'TikTok', url: sanitizeHttpUrl(settings.tiktok, ''), icon: <TikTokIcon /> },
    { key: 'instagram', label: 'Instagram', url: sanitizeHttpUrl(settings.instagram, ''), icon: <InstagramIcon /> },
    { key: 'facebook', label: 'Facebook', url: sanitizeHttpUrl(settings.facebook, ''), icon: <FacebookIcon /> },
    { key: 'youtube', label: 'YouTube', url: sanitizeHttpUrl(settings.youtube, ''), icon: <YouTubeIcon /> },
  ];
  const items = candidates.filter((item) => Boolean(item.url && item.url !== '#'));

  if (items.length === 0) return null;

  const buttonClass =
    variant === 'card'
      ? 'h-9 w-9 inline-flex items-center justify-center rounded-lg bg-white/15 border border-white/25 text-white hover:bg-orange-500 hover:border-orange-400 transition-colors'
      : 'h-9 w-9 inline-flex items-center justify-center rounded-lg bg-blue-900/70 border border-blue-700/70 text-blue-100 hover:bg-orange-500 hover:border-orange-400 hover:text-white transition-colors';

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {items.map((item) => (
        <a
          key={item.key}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          title={item.label}
          className={buttonClass}
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
}
