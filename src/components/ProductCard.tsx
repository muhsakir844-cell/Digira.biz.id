import React from 'react';
import { Check, ExternalLink } from 'lucide-react';
import { formatRupiah, sanitizeHttpUrl } from '../lib/firebase';
import type { Product } from '../types/digira';
import { ProductVisual } from './BrandMark';

interface ProductCardProps {
  product: Product;
  onDetail: (slug: string) => void;
  onBuyNow: (productId: string) => void;
}

export function ProductCard({ product, onDetail, onBuyNow }: ProductCardProps) {
  const safeDemoUrl = sanitizeHttpUrl(product.demoUrl, `/demo/${product.slug}`);

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5">
      <a
        href={`/produk/${product.slug}`}
        onClick={(e) => {
          e.preventDefault();
          onDetail(product.slug);
        }}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
      >
        <ProductVisual
          imageUrl={product.imageUrl}
          title={product.name}
          category={product.category}
          className="aspect-[4/3]"
        />
      </a>

      <div className="p-6 flex-1 flex flex-col">
        {/* Clean unboxed metadata row */}
        <div className="flex items-center justify-between gap-2 text-xs mb-2">
          <span className="font-medium text-blue-700 truncate">{product.category}</span>
          {product.label && (
            <span className="font-semibold text-orange-600 whitespace-nowrap shrink-0">
              {product.label}
            </span>
          )}
        </div>

        <h3 className="font-display text-lg font-bold text-slate-900 leading-snug mb-2">
          <a
            href={`/produk/${product.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onDetail(product.slug);
            }}
            className="hover:text-blue-700 transition-colors"
          >
            {product.name}
          </a>
        </h3>

        <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mb-4">
          {product.shortDesc}
        </p>

        {/* Key features */}
        <ul className="space-y-1.5 mb-5 flex-1">
          {product.features.slice(0, 3).map((feat) => (
            <li key={feat} className="flex items-start gap-2 text-xs text-slate-600">
              <Check className="h-3.5 w-3.5 text-blue-700 mt-0.5 shrink-0" />
              <span className="line-clamp-1">{feat}</span>
            </li>
          ))}
        </ul>

        {/* Price */}
        <div className="pt-4 border-t border-slate-100 mb-4 flex items-baseline justify-between gap-2">
          <div>
            <div className="font-mono tabular-nums text-lg font-bold text-slate-900">
              {formatRupiah(product.price)}
            </div>
            {product.originalPrice && product.originalPrice > product.price && (
              <div className="font-mono tabular-nums text-xs text-slate-400 line-through">
                {formatRupiah(product.originalPrice)}
              </div>
            )}
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            {product.salesCount}+ klien
          </span>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <a
            href={safeDemoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <span>Lihat Demo</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => onDetail(product.slug)}
            className="px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
          >
            Detail Produk
          </button>
          <button
            type="button"
            onClick={() => onBuyNow(product.id)}
            className="col-span-2 px-4 py-2.5 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors whitespace-nowrap"
          >
            Beli Sekarang
          </button>
        </div>
      </div>
    </article>
  );
}
