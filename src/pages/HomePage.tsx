import React from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  Globe,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  LayoutTemplate,
  Lock,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { CATEGORY_SUMMARIES, PRODUCT_CATEGORIES } from '../data/seedData';
import { useDigiraData } from '../context/DigiraDataContext';
import type { ProductCategory } from '../types/digira';
import { ProductCard } from '../components/ProductCard';
import { OwnerProfileCard } from '../components/OwnerProfileCard';
import { SeoHead } from '../components/SeoHead';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const ADVANTAGES = [
  {
    icon: LayoutTemplate,
    title: '01. Desain Modern dan Profesional',
    desc: 'Tata letak bersih berstandar agensi digital yang membangun kredibilitas institusi dan bisnis Anda sejak kunjungan pertama.',
  },
  {
    icon: Smartphone,
    title: '02. Mobile Friendly',
    desc: 'Tampilan responsif dan nyaman dibaca di smartphone, tablet, maupun layar desktop tanpa teks terpotong.',
  },
  {
    icon: TrendingUp,
    title: '03. SEO Friendly',
    desc: 'Struktur HTML5 semantik, Schema.org, sitemap XML otomatis, dan meta tag teroptimasi agar mudah ditemukan di Google.',
  },
  {
    icon: Lock,
    title: '04. Keamanan Website',
    desc: 'Dilengkapi sertifikat SSL HTTPS, validasi input ketat, proteksi akses berbasis peran, dan backup berkala.',
  },
  {
    icon: Wrench,
    title: '05. Support dan Maintenance',
    desc: 'Tim teknis DIGIRA siap membantu pembaruan sistem, pemeliharaan server, serta panduan bagi operator Anda.',
  },
  {
    icon: CheckCircle2,
    title: '06. Proses Pemesanan Mudah',
    desc: 'Pilih produk dari katalog, uji demo secara langsung, lakukan checkout online, dan pantau progres di dashboard.',
  },
];

const CATEGORY_ICONS: Record<ProductCategory, React.ComponentType<{ className?: string }>> = {
  'Website Sekolah': GraduationCap,
  'Website Madrasah': Building2,
  'Website Desa': Landmark,
  'Website Company Profile': Globe,
  'Website Bisnis': TrendingUp,
  'Template Website': LayoutTemplate,
  'Sistem Informasi Digital': Cpu,
};

const HERO_STATS = [
  {
    icon: Globe,
    value: '500+',
    label: 'Website Aktif',
    desc: 'Sekolah, Madrasah, Desa & Bisnis',
  },
  {
    icon: Clock,
    value: '3–7 Hari',
    label: 'Proses Cepat',
    desc: 'Pengerjaan terukur & tepat waktu',
  },
  {
    icon: Smartphone,
    value: '100%',
    label: 'Mobile & SEO',
    desc: 'Responsif di HP dan siap terindeks Google',
  },
  {
    icon: LayoutDashboard,
    value: '24/7',
    label: 'Pantau Online',
    desc: 'Cek progres langsung via Dashboard',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const { products, testimonials, siteSettings } = useDigiraData();
  const activeProducts = products.filter((p) => p.status === 'active');
  const featuredProducts = activeProducts
    .filter((p) => p.label === 'Produk Unggulan' || p.label === 'Terlaris')
    .slice(0, 6);

  const showcaseList = featuredProducts.length > 0 ? featuredProducts : activeProducts.slice(0, 6);

  return (
    <main>
      <SeoHead
        title={siteSettings.seoTitle}
        description={siteSettings.seoDescription}
        keywords={siteSettings.seoKeywords}
        canonicalPath="/"
      />

      {/* B. HERO SECTION */}
      <section className="relative bg-gradient-to-br from-[#002466] via-[#004AB5] to-[#0075E3] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-medium text-orange-300 tracking-wide mb-4">
                digira.biz.id &middot; {siteSettings.tagline}
              </p>
              <h1
                className="font-display font-extrabold tracking-tight text-white leading-[1.12] mb-6"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)', textWrap: 'balance' }}
              >
                Bangun Identitas Digital Profesional Bersama DIGIRA
              </h1>
              <p className="text-base sm:text-lg text-blue-50 leading-relaxed max-w-2xl mb-8">
                Temukan solusi website modern untuk sekolah, madrasah, desa, perusahaan, dan
                berbagai kebutuhan bisnis Anda. Pilih desain, lihat demo, dan pesan website impian
                Anda dengan mudah.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/katalog')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>LIHAT KATALOG WEBSITE</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/kontak')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>KONSULTASI SEKARANG</span>
                </button>
              </div>
            </div>

            {/* Multi-device visual mockup */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-slate-900/50 flex-1 min-h-[280px]">
                <img
                  src="/src/assets/images/hero_digira_showcase_1796918218217.jpg"
                  alt="Tampilan website DIGIRA di laptop, tablet, dan smartphone"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#001D52]/95 via-[#002B73]/60 to-transparent p-5">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-blue-100">
                    <span className="font-semibold text-white">Multi-Perangkat</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>Laptop, Tablet &amp; Smartphone</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>Midtrans, Xendit, QRIS &amp; Transfer</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column summary strip below Hero split */}
          <div className="mt-12 pt-8 border-t border-white/20 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {HERO_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="bg-white/[0.10] hover:bg-white/[0.15] border border-white/20 rounded-xl p-4 sm:p-5 flex flex-col justify-between transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="font-display tabular-nums text-xl sm:text-2xl lg:text-[28px] font-extrabold text-white tracking-tight whitespace-nowrap">
                      {stat.value}
                    </div>
                    <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg bg-orange-500/25 border border-orange-300/35 text-orange-200 flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-white">
                      {stat.label}
                    </div>
                    <p className="text-[11px] sm:text-xs text-blue-100 mt-0.5 leading-relaxed">
                      {stat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* C. KEUNGGULAN DIGIRA */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-blue-700 tracking-wide mb-2">
              Keunggulan DIGIRA
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              Standar Kualitas Platform Digital untuk Masa Depan Instansi Anda
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {ADVANTAGES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 bg-slate-50/70 border border-slate-200 rounded-xl"
                >
                  <div className="h-10 w-10 rounded-lg bg-blue-700 text-white flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. KATEGORI PRODUK */}
      <section className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-blue-700 tracking-wide mb-2">
                Kategori Solusi Digital
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Pilih Website Sesuai Kebutuhan Lembaga atau Usaha Anda
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/katalog')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              <span>Jelajahi Semua Kategori</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRODUCT_CATEGORIES.map((category, idx) => {
              const meta = CATEGORY_SUMMARIES[category];
              const Icon = CATEGORY_ICONS[category];
              const isWide = idx === 0;
              return (
                <div
                  key={category}
                  className={`group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col ${
                    isWide ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="h-44 overflow-hidden relative bg-slate-900">
                    {meta.previewImage ? (
                      <img
                        src={meta.previewImage}
                        alt={`Kategori ${category} DIGIRA`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div
                        className={`w-full h-full bg-gradient-to-br ${meta.accentColor} p-6 flex flex-col justify-between text-white`}
                      >
                        <Icon className="h-8 w-8 text-orange-400" />
                        <div>
                          <div className="text-xs text-blue-200 mb-1">{meta.countLabel}</div>
                          <div className="font-display text-lg font-bold">{category}</div>
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                      <span className="font-display font-bold text-base">{category}</span>
                      <Icon className="h-4 w-4 text-orange-400 shrink-0" />
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">{meta.subtitle}</p>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(`/katalog?kategori=${encodeURIComponent(category)}`)
                      }
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-orange-600 transition-colors"
                    >
                      <span>Lihat Produk</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. PRODUK UNGGULAN */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-orange-600 tracking-wide mb-2">
                Katalog Produk Pilihan
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Produk Website Unggulan &amp; Terlaris
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/katalog')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Lihat Semua Produk ({activeProducts.length})
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {showcaseList.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onDetail={(slug) => onNavigate(`/produk/${slug}`)}
                onBuyNow={(id) => onNavigate(`/checkout?product=${encodeURIComponent(id)}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* PROOF / TESTIMONIALS ADJACENT TO PRODUCT SHOWCASE */}
      <section className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-blue-700 tracking-wide mb-2">
              Dipercaya Instansi &amp; Perusahaan
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Dampak Nyata Setelah Beralih ke Solusi DIGIRA
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.slice(0, 3).map((item) => (
              <blockquote
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-orange-600 mb-3">{item.outcome}</p>
                  <p className="text-sm text-slate-700 leading-relaxed mb-6">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <footer className="pt-4 border-t border-slate-100">
                  <div className="text-sm font-bold text-slate-900">{item.name}</div>
                  <div className="text-xs text-slate-500">
                    {item.role} &middot; {item.organization}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>

          <OwnerProfileCard
            siteSettings={siteSettings}
            variant="strip"
            onNavigate={onNavigate}
          />
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-16 bg-gradient-to-r from-[#002466] via-[#0047AD] to-[#0068D6] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-orange-300 mb-3">
            <ShieldCheck className="h-4 w-4" />
            <span>Garansi Keamanan &amp; Konsultasi Gratis</span>
          </div>
          <h2
            className="font-display text-2xl sm:text-4xl font-bold text-white mb-4"
            style={{ textWrap: 'balance' }}
          >
            Siap Meluncurkan Website Profesional untuk Lembaga atau Bisnis Anda?
          </h2>
          <p className="text-blue-50 max-w-2xl mx-auto mb-8 text-sm sm:text-base">
            Pilih paket di katalog atau diskusikan kebutuhan sistem informasi custom Anda bersama
            tim konsultan teknis DIGIRA.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/katalog')}
              className="px-6 py-3 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors"
            >
              Pilih Website di Katalog
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/kontak')}
              className="px-6 py-3 text-sm font-semibold text-white border border-white/25 hover:bg-white/10 rounded-lg transition-colors"
            >
              Konsultasi WhatsApp &amp; Form
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
