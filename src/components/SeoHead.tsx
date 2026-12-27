import { useEffect } from 'react';
import { useDigiraData } from '../context/DigiraDataContext';
import type { Product } from '../types/digira';

interface SeoHeadProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath?: string;
  product?: Product | null;
  breadcrumbs?: { name: string; path: string }[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({
  title,
  description,
  keywords,
  canonicalPath = '/',
  product,
  breadcrumbs,
}: SeoHeadProps) {
  const { siteSettings } = useDigiraData();

  useEffect(() => {
    const origin = window.location.origin || 'https://digira.biz.id';
    const canonicalUrl = `${origin}${canonicalPath}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    if (keywords) upsertMeta('name', 'keywords', keywords);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    if (siteSettings.gscVerification) {
      upsertMeta('name', 'google-site-verification', siteSettings.gscVerification);
    }

    let linkCanonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute('href', canonicalUrl);

    // Dynamic Product & Breadcrumb Schema.org JSON-LD
    const existingScript = document.getElementById('digira-dynamic-schema');
    if (existingScript) existingScript.remove();

    const graph: Record<string, unknown>[] = [];
    if (product) {
      graph.push({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.seoDescription || product.shortDesc,
        category: product.category,
        brand: { '@type': 'Brand', name: 'DIGIRA' },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'IDR',
          price: product.price,
          availability: 'https://schema.org/InStock',
          url: canonicalUrl,
        },
      });
    }

    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: `${origin}${b.path}`,
        })),
      });
    }

    if (graph.length > 0) {
      const script = document.createElement('script');
      script.id = 'digira-dynamic-schema';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(graph.length === 1 ? graph[0] : graph);
      document.head.appendChild(script);
    }
  }, [title, description, keywords, canonicalPath, product, breadcrumbs, siteSettings.gscVerification]);

  return null;
}
