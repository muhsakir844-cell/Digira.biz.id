import React, { useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AuthProvider } from './context/AuthContext';
import { DigiraDataProvider } from './context/DigiraDataContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { DemoPreviewPage } from './pages/DemoPreviewPage';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  ArticlesPage,
  ContactPage,
  HowToOrderPage,
  ServicesPage,
} from './pages/InfoPages';
import { ProductDetailPage } from './pages/ProductDetailPage';

function DigiraRouter() {
  const [locationUrl, setLocationUrl] = useState(
    () => `${window.location.pathname}${window.location.search}`
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setLocationUrl(`${window.location.pathname}${window.location.search}`);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path: string) => {
    if (path === locationUrl) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState({}, '', path);
    setLocationUrl(path);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const [rawPathname, searchStr = ''] = locationUrl.split('?');
  const pathname = rawPathname.length > 1 ? rawPathname.replace(/\/+$/, '') : rawPathname;
  const searchParams = new URLSearchParams(searchStr);

  // Fullscreen standalone Demo mode (/demo/:slug)
  if (pathname.startsWith('/demo/')) {
    const slug = pathname.replace('/demo/', '').replace(/\/+$/, '');
    return <DemoPreviewPage slug={slug} onNavigate={navigate} />;
  }

  let pageNode: React.ReactNode = <HomePage onNavigate={navigate} />;

  if (pathname === '/' || pathname === '') {
    pageNode = <HomePage onNavigate={navigate} />;
  } else if (pathname === '/katalog') {
    pageNode = (
      <CatalogPage
        initialCategory={searchParams.get('kategori') || 'Semua'}
        onNavigate={navigate}
      />
    );
  } else if (pathname.startsWith('/produk/')) {
    const slug = pathname.replace('/produk/', '').replace(/\/+$/, '');
    pageNode = <ProductDetailPage slug={slug} onNavigate={navigate} />;
  } else if (pathname === '/layanan') {
    pageNode = <ServicesPage onNavigate={navigate} />;
  } else if (pathname === '/cara-pemesanan') {
    pageNode = <HowToOrderPage onNavigate={navigate} />;
  } else if (pathname === '/tentang') {
    pageNode = <AboutPage onNavigate={navigate} />;
  } else if (pathname === '/kontak') {
    pageNode = <ContactPage onNavigate={navigate} />;
  } else if (pathname === '/artikel') {
    pageNode = <ArticlesPage onNavigate={navigate} />;
  } else if (pathname === '/checkout') {
    pageNode = (
      <CheckoutPage
        initialProductId={searchParams.get('product') || undefined}
        initialPackageName={searchParams.get('package') || undefined}
        onNavigate={navigate}
      />
    );
  } else if (pathname === '/dashboard') {
    pageNode = (
      <CustomerDashboardPage
        onNavigate={navigate}
        onOpenAuthModal={() => setAuthModalOpen(true)}
      />
    );
  } else if (pathname === '/admin') {
    pageNode = (
      <AdminDashboardPage
        onNavigate={navigate}
        onOpenAuthModal={() => setAuthModalOpen(true)}
      />
    );
  } else {
    pageNode = <HomePage onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        currentPath={pathname}
        onNavigate={navigate}
        onOpenAuthModal={() => setAuthModalOpen(true)}
      />
      <div className="flex-1">{pageNode}</div>
      <Footer onNavigate={navigate} />
      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DigiraDataProvider>
          <DigiraRouter />
        </DigiraDataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
