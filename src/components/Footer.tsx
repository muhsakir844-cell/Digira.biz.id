import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useDigiraData } from '../context/DigiraDataContext';
import { sanitizeHttpUrl } from '../lib/firebase';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { siteSettings } = useDigiraData();

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-gradient-to-b from-[#002466] to-[#001B4D] text-blue-100 border-t border-blue-800/60 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <BrandMark
              brandName={siteSettings.brandName}
              logoUrl={siteSettings.logoUrl}
              variant="light"
            />
            <p className="text-sm font-medium text-orange-300">{siteSettings.tagline}</p>
            <p className="text-sm text-blue-200/85 leading-relaxed">
              Solusi digital profesional untuk pembuatan website sekolah, madrasah, desa,
              company profile, template website siap pakai, dan sistem informasi digital di Indonesia.
            </p>
          </div>

          {/* Navigasi */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Navigasi Utama</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/" onClick={(e) => handleLink(e, '/')} className="hover:text-white transition-colors">
                  Beranda
                </a>
              </li>
              <li>
                <a href="/katalog" onClick={(e) => handleLink(e, '/katalog')} className="hover:text-white transition-colors">
                  Katalog Website
                </a>
              </li>
              <li>
                <a href="/layanan" onClick={(e) => handleLink(e, '/layanan')} className="hover:text-white transition-colors">
                  Layanan &amp; Solusi
                </a>
              </li>
              <li>
                <a href="/cara-pemesanan" onClick={(e) => handleLink(e, '/cara-pemesanan')} className="hover:text-white transition-colors">
                  Cara Pemesanan
                </a>
              </li>
              <li>
                <a href="/artikel" onClick={(e) => handleLink(e, '/artikel')} className="hover:text-white transition-colors">
                  Artikel &amp; Panduan SEO
                </a>
              </li>
            </ul>
          </div>

          {/* Solusi Kategori */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Layanan Unggulan</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/katalog?kategori=Website+Sekolah"
                  onClick={(e) => handleLink(e, '/katalog?kategori=Website%20Sekolah')}
                  className="hover:text-white transition-colors"
                >
                  Jasa Pembuatan Website Sekolah
                </a>
              </li>
              <li>
                <a
                  href="/katalog?kategori=Website+Madrasah"
                  onClick={(e) => handleLink(e, '/katalog?kategori=Website%20Madrasah')}
                  className="hover:text-white transition-colors"
                >
                  Jasa Website Madrasah
                </a>
              </li>
              <li>
                <a
                  href="/katalog?kategori=Website+Desa"
                  onClick={(e) => handleLink(e, '/katalog?kategori=Website%20Desa')}
                  className="hover:text-white transition-colors"
                >
                  Website Desa Profesional
                </a>
              </li>
              <li>
                <a
                  href="/katalog?kategori=Website+Company+Profile"
                  onClick={(e) => handleLink(e, '/katalog?kategori=Website%20Company%20Profile')}
                  className="hover:text-white transition-colors"
                >
                  Jasa Pembuatan Website Perusahaan
                </a>
              </li>
              <li>
                <a
                  href="/katalog?kategori=Sistem+Informasi+Digital"
                  onClick={(e) => handleLink(e, '/katalog?kategori=Sistem%20Informasi%20Digital')}
                  className="hover:text-white transition-colors"
                >
                  Website Sekolah &amp; PPDB Online
                </a>
              </li>
            </ul>
          </div>

          {/* Kontak Resmi */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Hubungi DIGIRA</h3>
            <ul className="space-y-3 text-sm text-blue-200/85">
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-orange-300 mt-0.5 shrink-0" />
                <a
                  href={`https://wa.me/${siteSettings.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors font-mono"
                >
                  +{siteSettings.whatsapp.replace(/\D/g, '')}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-orange-300 mt-0.5 shrink-0" />
                <a href={`mailto:${siteSettings.email}`} className="hover:text-white transition-colors">
                  {siteSettings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-orange-300 mt-0.5 shrink-0" />
                <span>{siteSettings.address}</span>
              </li>
            </ul>
            <div className="mt-5 flex items-center gap-4 text-xs text-blue-200/80">
              {siteSettings.instagram && (
                <a
                  href={sanitizeHttpUrl(siteSettings.instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram
                </a>
              )}
              {siteSettings.linkedin && (
                <a
                  href={sanitizeHttpUrl(siteSettings.linkedin)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
              )}
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Sitemap XML
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-blue-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-200/80">
          <p>&copy; {new Date().getFullYear()} {siteSettings.brandName} (digira.biz.id). Hak cipta dilindungi.</p>
          <div className="flex items-center gap-5">
            <a href="/dashboard" onClick={(e) => handleLink(e, '/dashboard')} className="hover:text-white transition-colors">
              Dashboard Pelanggan
            </a>
            <a href="/admin" onClick={(e) => handleLink(e, '/admin')} className="hover:text-white transition-colors">
              Login Admin
            </a>
            <a href="/tentang" onClick={(e) => handleLink(e, '/tentang')} className="hover:text-white transition-colors">
              Tentang Kami
            </a>
            <a href="/kontak" onClick={(e) => handleLink(e, '/kontak')} className="hover:text-white transition-colors">
              Konsultasi
            </a>
            <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              Robots.txt
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
