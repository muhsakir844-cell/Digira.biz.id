import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDigiraData } from '../context/DigiraDataContext';
import { BrandMark } from './BrandMark';

export type AppRoute =
  | '/'
  | '/katalog'
  | '/layanan'
  | '/cara-pemesanan'
  | '/tentang'
  | '/kontak'
  | '/artikel'
  | '/checkout'
  | '/dashboard'
  | '/admin'
  | string;

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenAuthModal: () => void;
}

const NAV_ITEMS = [
  { label: 'Beranda', path: '/' },
  { label: 'Katalog Website', path: '/katalog' },
  { label: 'Layanan', path: '/layanan' },
  { label: 'Cara Pemesanan', path: '/cara-pemesanan' },
  { label: 'Tentang Kami', path: '/tentang' },
  { label: 'Kontak', path: '/kontak' },
];

export function Header({ currentPath, onNavigate, onOpenAuthModal }: HeaderProps) {
  const { user } = useAuth();
  const { siteSettings } = useDigiraData();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-md"
        >
          <BrandMark brandName={siteSettings.brandName} logoUrl={siteSettings.logoUrl} />
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.path);
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-blue-700 border-blue-700 font-semibold'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Katalog + Login + Konsultasi */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {!user && (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Login
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNav('/katalog')}
            className="px-4 py-2 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => handleNav('/kontak')}
            className="px-4 py-2 text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Konsultasi
          </button>
        </div>

        {/* Mobile / Narrow Preview Action Bar */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('/katalog')}
            className="px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg whitespace-nowrap shrink-0"
          >
            Katalog
          </button>
          {!user && (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0"
            >
              Login
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-700 hover:bg-slate-100 rounded-lg"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.path);
              }}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentPath === item.path
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </a>
          ))}
          <a
            href="/artikel"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/artikel');
            }}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Artikel &amp; Panduan SEO
          </a>
          <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
            {!user && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuthModal();
                }}
                className="w-full py-2.5 px-4 text-sm font-semibold text-slate-800 border border-slate-300 rounded-lg text-center"
              >
                Login / Daftar Akun
              </button>
            )}
            <button
              type="button"
              onClick={() => handleNav('/kontak')}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-orange-500 rounded-lg text-center"
            >
              Konsultasi Sekarang
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
