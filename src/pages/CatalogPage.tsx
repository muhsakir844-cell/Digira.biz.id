import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/seedData';
import { useDigiraData } from '../context/DigiraDataContext';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';

interface CatalogPageProps {
  initialCategory?: string;
  onNavigate: (path: string) => void;
}

type SortOption = 'featured' | 'bestseller' | 'newest' | 'price-asc' | 'price-desc';
type PriceRange = 'all' | 'under-2m' | '2m-4m' | 'over-4m';

export function CatalogPage({ initialCategory = 'Semua', onNavigate }: CatalogPageProps) {
  const { products } = useDigiraData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'Semua');
  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  useEffect(() => {
    setSelectedCategory(initialCategory || 'Semua');
  }, [initialCategory]);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'active'),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeProducts.filter((p) => {
      if (selectedCategory !== 'Semua' && p.category !== selectedCategory) return false;
      if (priceRange === 'under-2m' && p.price >= 2000000) return false;
      if (priceRange === '2m-4m' && (p.price < 2000000 || p.price > 4000000)) return false;
      if (priceRange === 'over-4m' && p.price <= 4000000) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.shortDesc} ${p.features.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'bestseller') {
      sorted.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => (a.label === 'Terbaru' ? -1 : b.label === 'Terbaru' ? 1 : 0));
    } else {
      sorted.sort((a, b) => {
        const score = (lbl: string) =>
          lbl === 'Produk Unggulan' ? 3 : lbl === 'Terlaris' ? 2 : lbl ? 1 : 0;
        return score(b.label) - score(a.label);
      });
    }
    return sorted;
  }, [activeProducts, searchQuery, selectedCategory, priceRange, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setPriceRange('all');
    setSortBy('featured');
  };

  return (
    <main className="py-12 lg:py-16 bg-slate-50 min-h-[75vh]">
      <SeoHead
        title="Katalog Website Sekolah, Madrasah, Desa & Bisnis | DIGIRA"
        description="Jelajahi katalog website profesional dan template siap pakai DIGIRA. Filter berdasarkan kategori, harga, produk terbaru, dan terlaris."
        keywords="Katalog website sekolah, template website sekolah, jasa website madrasah, website desa profesional"
        canonicalPath="/katalog"
        breadcrumbs={[
          { name: 'Beranda', path: '/' },
          { name: 'Katalog Website', path: '/katalog' },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-xs font-semibold text-blue-700 tracking-wide mb-2">
            Marketplace Solusi Digital DIGIRA
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
            Katalog Website &amp; Sistem Informasi
          </h1>
          <p className="text-slate-600 max-w-2xl text-sm sm:text-base">
            Temukan desain website siap pakai maupun layanan pengembangan profesional. Klik
            Lihat Demo untuk mencoba tampilan secara langsung sebelum memesan.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Search */}
            <div className="md:col-span-5 relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari website sekolah, madrasah, desa, PPDB..."
                aria-label="Cari produk website"
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
              />
            </div>

            {/* Price Filter */}
            <div className="md:col-span-3">
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value as PriceRange)}
                aria-label="Filter harga"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="all">Semua Rentang Harga</option>
                <option value="under-2m">Di bawah Rp 2.000.000</option>
                <option value="2m-4m">Rp 2.000.000 – Rp 4.000.000</option>
                <option value="over-4m">Di atas Rp 4.000.000</option>
              </select>
            </div>

            {/* Sort */}
            <div className="md:col-span-4 flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-slate-500 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Urutkan produk"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="featured">Urutkan: Produk Unggulan</option>
                <option value="bestseller">Urutkan: Produk Terlaris</option>
                <option value="newest">Urutkan: Produk Terbaru</option>
                <option value="price-asc">Urutkan: Harga Terendah</option>
                <option value="price-desc">Urutkan: Harga Tertinggi</option>
              </select>
            </div>
          </div>

          {/* Interactive Category Segmented Filter */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            {['Semua', ...PRODUCT_CATEGORIES].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6 text-sm text-slate-600">
          <span>
            Menampilkan <strong className="text-slate-900 tabular-nums">{filteredProducts.length}</strong> produk website
          </span>
          {(searchQuery || selectedCategory !== 'Semua' || priceRange !== 'all') && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Reset Filter
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
              Produk Tidak Ditemukan
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Coba ubah kata kunci pencarian atau pilih kategori lain untuk melihat solusi website yang tersedia.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
            >
              Tampilkan Semua Produk
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onDetail={(slug) => onNavigate(`/produk/${slug}`)}
                onBuyNow={(id) => onNavigate(`/checkout?product=${encodeURIComponent(id)}`)}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
