import React, { useMemo, useState } from 'react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';
import { useDigiraData } from '../context/DigiraDataContext';
import { formatRupiah } from '../lib/firebase';
import { SeoHead } from '../components/SeoHead';

interface DemoPreviewPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function DemoPreviewPage({ slug, onNavigate }: DemoPreviewPageProps) {
  const { products } = useDigiraData();
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState<'beranda' | 'layanan' | 'pengumuman'>('beranda');

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug) || products[0],
    [products, slug]
  );

  const frameWidth =
    viewport === 'desktop'
      ? 'w-full'
      : viewport === 'tablet'
        ? 'max-w-[780px] mx-auto'
        : 'max-w-[390px] mx-auto';

  const isDesa = product.category === 'Website Desa';
  const isMadrasah = product.category === 'Website Madrasah';
  const isCompany = product.category === 'Website Company Profile' || product.category === 'Website Bisnis';

  const brandDemoTitle = isDesa
    ? 'Portal Resmi Pemerintah Desa Sukamaju'
    : isMadrasah
      ? 'Madrasah Aliyah Unggulan Al-Hidayah'
      : isCompany
        ? 'PT Nusantara Infrastruktur Digital'
        : 'SMA Negeri Harapan Bangsa';

  return (
    <div className="min-h-screen bg-slate-200 flex flex-col">
      <SeoHead
        title={`Live Demo: ${product.name} | DIGIRA`}
        description={`Pratinjau interaktif demo ${product.name} (${product.category}) dari DIGIRA.`}
        canonicalPath={`/demo/${product.slug}`}
      />

      {/* Demo Control Toolbar */}
      <div className="bg-[#00205B] text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4 border-b border-blue-900">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display font-bold text-sm text-orange-300">DIGIRA DEMO</span>
          <span className="text-blue-300">|</span>
          <span className="text-sm font-medium truncate">{product.name}</span>
        </div>

        <div className="flex items-center gap-1 bg-blue-900/70 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            aria-label="Tampilan Desktop"
            className={`p-1.5 rounded ${viewport === 'desktop' ? 'bg-blue-700 text-white' : 'text-slate-300'}`}
          >
            <Monitor className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewport('tablet')}
            aria-label="Tampilan Tablet"
            className={`p-1.5 rounded ${viewport === 'tablet' ? 'bg-blue-700 text-white' : 'text-slate-300'}`}
          >
            <Tablet className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            aria-label="Tampilan Smartphone"
            className={`p-1.5 rounded ${viewport === 'mobile' ? 'bg-blue-700 text-white' : 'text-slate-300'}`}
          >
            <Smartphone className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate(`/produk/${product.slug}`)}
            className="px-3 py-1.5 text-xs font-semibold text-slate-200 border border-slate-600 rounded-lg hover:bg-slate-800"
          >
            Detail Produk
          </button>
          <button
            type="button"
            onClick={() => onNavigate(`/checkout?product=${encodeURIComponent(product.id)}`)}
            className="px-4 py-1.5 text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-lg"
          >
            Pesan Sekarang ({formatRupiah(product.price)})
          </button>
        </div>
      </div>

      {/* Simulated Live Website Canvas */}
      <div className="flex-1 p-4 sm:p-8 overflow-auto">
        <div
          className={`${frameWidth} bg-white rounded-xl shadow-xl border border-slate-300 overflow-hidden transition-all duration-200`}
        >
          {/* Demo Header */}
          <div className="bg-blue-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="font-display font-bold text-base">{brandDemoTitle}</div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <button
                type="button"
                onClick={() => setActiveTab('beranda')}
                className={activeTab === 'beranda' ? 'text-orange-400 underline' : 'text-blue-100'}
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('layanan')}
                className={activeTab === 'layanan' ? 'text-orange-400 underline' : 'text-blue-100'}
              >
                {isDesa ? 'Layanan Warga' : isCompany ? 'Layanan Kami' : 'Program & PPDB'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('pengumuman')}
                className={activeTab === 'pengumuman' ? 'text-orange-400 underline' : 'text-blue-100'}
              >
                {isCompany ? 'Portofolio' : 'Berita & Agenda'}
              </button>
            </div>
          </div>

          {/* Demo Body */}
          {activeTab === 'beranda' && (
            <div className="p-6 sm:p-10 space-y-8">
              <div className="bg-gradient-to-r from-[#002466] via-[#004AB5] to-[#0075E3] text-white rounded-xl p-8">
                <p className="text-xs text-orange-300 font-semibold mb-2">
                  Portal Resmi &middot; Terakreditasi &amp; Terpercaya
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold mb-3">
                  Selamat Datang di {brandDemoTitle}
                </h2>
                <p className="text-sm text-blue-100 max-w-2xl mb-6">
                  {product.shortDesc}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('layanan')}
                  className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-lg"
                >
                  {isDesa ? 'Ajukan Layanan Surat' : isCompany ? 'Lihat Layanan Perusahaan' : 'Informasi Pendaftaran Online'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {product.features.slice(0, 6).map((feat) => (
                  <div key={feat} className="p-4 border border-slate-200 rounded-lg bg-slate-50">
                    <div className="text-xs font-semibold text-blue-700 mb-1">Modul Aktif</div>
                    <div className="text-sm font-bold text-slate-900">{feat}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'layanan' && (
            <div className="p-6 sm:p-10 space-y-5">
              <h3 className="font-display text-xl font-bold text-slate-900">
                {isDesa ? 'Daftar Layanan Administrasi Warga' : isCompany ? 'Katalog Solusi & Layanan' : 'Alur Pendaftaran Online (PPDB)'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {product.features.map((f, idx) => (
                  <div key={f} className="p-4 border border-slate-200 rounded-lg">
                    <div className="text-xs font-mono text-slate-500 mb-1">0{idx + 1}</div>
                    <div className="text-sm font-semibold text-slate-900">{f}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'pengumuman' && (
            <div className="p-6 sm:p-10 space-y-4">
              <h3 className="font-display text-xl font-bold text-slate-900">
                Publikasi &amp; Informasi Terkini
              </h3>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
                {[
                  'Pembukaan Layanan Digital Tahun Berjalan — Terintegrasi Sistem Online',
                  'Transparansi Laporan Publikasi & Agenda Kegiatan Resmi',
                  'Panduan Akses Portal untuk Pengguna Melalui Smartphone',
                ].map((title, i) => (
                  <div key={title} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-blue-700 font-semibold">Publikasi 0{i + 1}</div>
                      <div className="text-sm font-bold text-slate-900">{title}</div>
                    </div>
                    <span className="text-xs font-mono text-slate-500">2026</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
