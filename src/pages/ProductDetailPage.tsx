import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useDigiraData } from '../context/DigiraDataContext';
import { formatRupiah, sanitizeHttpUrl } from '../lib/firebase';
import { ProductVisual } from '../components/BrandMark';
import { SeoHead } from '../components/SeoHead';

interface ProductDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function ProductDetailPage({ slug, onNavigate }: ProductDetailPageProps) {
  const { products, siteSettings } = useDigiraData();
  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug) || null,
    [products, slug]
  );

  const [selectedPkgIndex, setSelectedPkgIndex] = useState(0);
  const [activeImage, setActiveImage] = useState<string>('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  if (!product) {
    return (
      <main className="py-20 bg-slate-50 min-h-[70vh]">
        <div className="max-w-xl mx-auto px-4 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900 mb-3">
            Produk Tidak Ditemukan
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Produk website yang Anda cari tidak tersedia atau telah dipindahkan.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/katalog')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg"
          >
            Kembali ke Katalog
          </button>
        </div>
      </main>
    );
  }

  const packages =
    product.packages && product.packages.length > 0
      ? product.packages
      : [
          {
            name: 'Paket Standar',
            price: product.price,
            duration: '5 Hari Kerja',
            features: product.features.slice(0, 3),
          },
        ];

  const selectedPackage = packages[selectedPkgIndex] || packages[0];
  const displayPrice = selectedPackage?.price ?? product.price;
  const safeDemoUrl = sanitizeHttpUrl(product.demoUrl, `/demo/${product.slug}`);
  const galleryList =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : product.imageUrl
        ? [product.imageUrl]
        : [];
  const mainVisual = activeImage || product.imageUrl || galleryList[0] || '';

  const waMessage = encodeURIComponent(
    `Halo DIGIRA, saya ingin berkonsultasi mengenai produk "${product.name}" (${selectedPackage.name}).`
  );
  const waHref = `https://wa.me/${siteSettings.whatsapp.replace(/\D/g, '')}?text=${waMessage}`;

  return (
    <main className="py-10 lg:py-14 bg-slate-50 min-h-screen">
      <SeoHead
        title={product.seoTitle || `${product.name} | DIGIRA`}
        description={product.seoDescription || product.shortDesc}
        keywords={product.seoKeywords}
        canonicalPath={`/produk/${product.slug}`}
        product={product}
        breadcrumbs={[
          { name: 'Beranda', path: '/' },
          { name: 'Katalog Website', path: '/katalog' },
          { name: product.name, path: `/produk/${product.slug}` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 mb-6">
          <button
            type="button"
            onClick={() => onNavigate('/katalog')}
            className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Katalog Website</span>
          </button>
          <span aria-hidden="true">/</span>
          <span>{product.category}</span>
          <span aria-hidden="true">/</span>
          <span className="text-slate-800 font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Visual Gallery & Detailed Information */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <ProductVisual
                imageUrl={mainVisual}
                title={product.name}
                category={product.category}
                className="aspect-[16/10]"
              />
              {galleryList.length > 1 && (
                <div className="p-4 border-t border-slate-100 flex items-center gap-3 overflow-x-auto">
                  {galleryList.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setActiveImage(img)}
                      className={`h-16 w-24 rounded-lg overflow-hidden border-2 shrink-0 ${
                        (activeImage || product.imageUrl) === img
                          ? 'border-blue-700'
                          : 'border-slate-200'
                      }`}
                    >
                      <img
                        src={sanitizeHttpUrl(img)}
                        alt={`Screenshot ${i + 1} ${product.name}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Deskripsi Lengkap */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-slate-900 mb-3">
                Deskripsi Produk
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {product.fullDesc}
              </p>

              {/* Teknologi */}
              {product.techStack && product.techStack.length > 0 && (
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">
                    Spesifikasi Teknologi
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-600">
                    {product.techStack.map((tech, idx) => (
                      <React.Fragment key={tech}>
                        <span>{tech}</span>
                        {idx < product.techStack.length - 1 && (
                          <span aria-hidden="true" className="text-slate-300">
                            &middot;
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Daftar Fitur & Keunggulan */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
                  Daftar Fitur Utama
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.features.map((feat) => (
                    <div key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check className="h-4 w-4 text-blue-700 mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {product.highlights && product.highlights.length > 0 && (
                <div className="pt-6 border-t border-slate-100">
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-3">
                    Keunggulan Produk
                  </h3>
                  <ul className="space-y-2.5">
                    {product.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <ShieldCheck className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.serviceInfo && (
                <div className="pt-6 border-t border-slate-100">
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                    Informasi Layanan &amp; Pengerjaan
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{product.serviceInfo}</p>
                </div>
              )}
            </section>

            {/* FAQ Produk */}
            {product.faqs && product.faqs.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
                  Pertanyaan Seputar Produk (FAQ)
                </h2>
                <div className="divide-y divide-slate-200">
                  {product.faqs.map((faq, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div key={faq.q} className="py-3.5 first:pt-0 last:pb-0">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown
                            className={`h-4 w-4 text-slate-500 transition-transform shrink-0 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="mt-2 text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Sticky Purchase Module */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-blue-700">{product.category}</span>
                  {product.label && (
                    <span className="font-semibold text-orange-600">{product.label}</span>
                  )}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight mb-2">
                  {product.name}
                </h1>
                <p className="text-sm text-slate-600">{product.shortDesc}</p>
              </div>

              {/* Price Display */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="text-xs text-slate-500 mb-1">Harga Paket Dipilih</div>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono tabular-nums text-3xl font-bold text-slate-900">
                    {formatRupiah(displayPrice)}
                  </span>
                  {product.originalPrice && product.originalPrice > displayPrice && (
                    <span className="font-mono tabular-nums text-sm text-slate-400 line-through">
                      {formatRupiah(product.originalPrice)}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  Estimasi pengerjaan: <strong>{selectedPackage.duration}</strong>
                </div>
              </div>

              {/* Package Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2.5">
                  Pilih Paket Layanan
                </label>
                <div className="space-y-2.5">
                  {packages.map((pkg, idx) => {
                    const active = idx === selectedPkgIndex;
                    return (
                      <button
                        key={pkg.name}
                        type="button"
                        onClick={() => setSelectedPkgIndex(idx)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                          active
                            ? 'border-blue-700 bg-blue-50/70'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-900">{pkg.name}</span>
                          <span className="font-mono tabular-nums text-sm font-bold text-blue-700">
                            {formatRupiah(pkg.price)}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {pkg.duration} &middot; {pkg.features.join(' · ')}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 Required Action Buttons */}
              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      `/checkout?product=${encodeURIComponent(product.id)}&package=${encodeURIComponent(selectedPackage.name)}`
                    )
                  }
                  className="w-full py-3.5 px-5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors"
                >
                  PESAN SEKARANG
                </button>

                <a
                  href={safeDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
                >
                  <span>LIHAT DEMO WEBSITE</span>
                  <ExternalLink className="h-4 w-4" />
                </a>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  <span>KONSULTASI WHATSAPP</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
