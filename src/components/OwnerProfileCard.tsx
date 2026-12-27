import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { sanitizeHttpUrl } from '../lib/firebase';
import type { SiteSettings } from '../types/digira';

interface OwnerProfileCardProps {
  siteSettings: SiteSettings;
  variant?: 'strip' | 'card';
  onNavigate?: (path: string) => void;
}

function getInitials(name: string): string {
  const parts = name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'DG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function OwnerProfileCard({
  siteSettings,
  variant = 'card',
  onNavigate,
}: OwnerProfileCardProps) {
  const name = (siteSettings.ownerName || '').trim();
  const role = (siteSettings.ownerRole || '').trim();
  const bio = (siteSettings.ownerBio || '').trim();
  const photoUrl = siteSettings.ownerPhotoUrl
    ? sanitizeHttpUrl(siteSettings.ownerPhotoUrl, '')
    : '';
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photoUrl]);

  if (!name) return null;

  const showPhoto = Boolean(photoUrl) && !imgFailed;
  const initials = getInitials(name);
  const avatarSize = variant === 'strip' ? 'h-11 w-11 text-xs' : 'h-14 w-14 text-sm';

  const avatar = showPhoto ? (
    <img
      src={photoUrl}
      alt={`Foto ${name}`}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${avatarSize} rounded-full object-cover border border-slate-200 shrink-0 bg-slate-100`}
    />
  ) : (
    <div
      aria-hidden="true"
      className={`${avatarSize} rounded-full bg-gradient-to-br from-[#002B73] to-[#0075E3] text-white font-display font-bold flex items-center justify-center shrink-0 tracking-wide`}
    >
      {initials}
    </div>
  );

  if (variant === 'strip') {
    return (
      <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {avatar}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-display text-sm font-bold text-slate-900">{name}</span>
              {role && (
                <>
                  <span aria-hidden="true" className="text-slate-400 text-xs">
                    &middot;
                  </span>
                  <span className="text-xs font-medium text-slate-600">{role}</span>
                </>
              )}
            </div>
            {bio && <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{bio}</p>}
          </div>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('/tentang')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-orange-600 whitespace-nowrap shrink-0 self-start sm:self-center transition-colors"
          >
            <span>Tentang {siteSettings.brandName}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    );
  }

  return (
    <section
      aria-label="Profil Pemilik DIGIRA"
      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center gap-4"
    >
      {avatar}
      <div className="min-w-0">
        <p className="text-xs font-semibold text-blue-700 mb-0.5">Pemilik &amp; Pengelola</p>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h2 className="font-display text-lg font-bold text-slate-900">{name}</h2>
          {role && (
            <>
              <span aria-hidden="true" className="text-slate-400 text-xs">
                &middot;
              </span>
              <span className="text-xs font-medium text-slate-600">{role}</span>
            </>
          )}
        </div>
        {bio && <p className="text-sm text-slate-600 leading-relaxed mt-1.5">{bio}</p>}
      </div>
    </section>
  );
}
