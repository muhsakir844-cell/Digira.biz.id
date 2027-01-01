import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Database,
  Download,
  FileText,
  Globe,
  MessageSquare,
  Package,
  Plus,
  Printer,
  Settings,
  Shield,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, PRODUCT_CATEGORIES } from '../data/seedData';
import { useAuth } from '../context/AuthContext';
import { useDigiraData } from '../context/DigiraDataContext';
import { formatRupiah, formatTimestamp, sanitizeHttpUrl } from '../lib/firebase';
import {
  compressImageFile,
  formatFileSize,
  type UploadImageKind,
} from '../lib/imageCompression';
import { resolveQrisImageUrl } from '../lib/qrisAsset';
import type {
  Article,
  FaqItem,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductCategory,
  ProductLabel,
  ProductStatus,
  SiteSettings,
  TestimonialItem,
} from '../types/digira';
import { SeoHead } from '../components/SeoHead';

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
  onOpenAuthModal: () => void;
}

type AdminSection =
  | 'overview'
  | 'products'
  | 'orders'
  | 'customers'
  | 'settings'
  | 'content';

const STUDIO_IMAGES = [
  { label: 'Sekolah Modern', url: '/src/assets/images/product_website_sekolah_1796918219534.jpg' },
  { label: 'Madrasah Premium', url: '/src/assets/images/product_website_madrasah_1796918220216.jpg' },
  { label: 'Portal Desa', url: '/src/assets/images/product_website_desa_1796918220350.jpg' },
  { label: 'Company Profile', url: '/src/assets/images/product_company_profile_1796918220415.jpg' },
  { label: 'Sistem PPDB & SIAKAD', url: '/src/assets/images/product_sistem_informasi_1796918221456.jpg' },
  { label: 'Multi-Device Showcase', url: '/src/assets/images/hero_digira_showcase_1796918218217.jpg' },
];

const ORDER_STATUSES: OrderStatus[] = [
  'Menunggu Pembayaran',
  'Pembayaran Berhasil',
  'Sedang Diproses',
  'Dalam Pengerjaan',
  'Menunggu Revisi',
  'Selesai',
  'Dibatalkan',
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  'Menunggu Pembayaran',
  'Pembayaran Berhasil',
  'Dibatalkan',
];

export function AdminDashboardPage({
  onNavigate,
  onOpenAuthModal,
}: AdminDashboardPageProps) {
  const { user, authReady, isAdmin } = useAuth();
  const {
    products,
    orders,
    customers,
    consultations,
    siteSettings,
    articles,
    faqs,
    testimonials,
    isCatalogSeeded,
    seedInitialDataToFirestore,
    saveProduct,
    deleteProduct,
    updateOrderAdmin,
    saveSiteSettings,
    saveArticle,
    deleteArticle,
    saveFaq,
    deleteFaq,
    saveTestimonial,
    deleteTestimonial,
    updateConsultationStatus,
  } = useDigiraData();

  const [section, setSection] = useState<AdminSection>('overview');
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [gatewayHealth, setGatewayHealth] = useState<{
    midtransConfigured: boolean;
    xenditConfigured: boolean;
  } | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d: { gateways?: { midtransConfigured: boolean; xenditConfigured: boolean } }) => {
        if (d.gateways) setGatewayHealth(d.gateways);
      })
      .catch(() => {});
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const [uploadingKind, setUploadingKind] = useState<UploadImageKind | null>(null);
  const [downloadingSource, setDownloadingSource] = useState(false);
  const [qrisPreviewFailed, setQrisPreviewFailed] = useState(false);

  const handleDownloadSourceCode = async () => {
    if (!user) return;
    setDownloadingSource(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/download-source', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      if (!res.ok) {
        let msg = 'Gagal mengunduh source code.';
        try {
          const errJson = (await res.json()) as { error?: string };
          if (errJson.error) msg = errJson.error;
        } catch {
          // ignore
        }
        throw new Error(msg);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'digira-source-code.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      showToast('Source code (digira-source-code.zip) berhasil diunduh.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengunduh source code.');
    } finally {
      setDownloadingSource(false);
    }
  };

  const handleImageFileUpload = async (
    file: File | undefined,
    kind: UploadImageKind,
    onUploaded: (url: string) => void
  ) => {
    if (!file || !user) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      showToast('Format file harus PNG, JPG, atau WebP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('Ukuran gambar asli maksimal 10 MB.');
      return;
    }
    setUploadingKind(kind);
    try {
      const compressed = await compressImageFile(file, kind);
      const idToken = await user.getIdToken();
      const res = await fetch('/api/uploads/image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          kind,
          mimeType: compressed.mimeType,
          dataBase64: compressed.dataUrl,
        }),
      });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Upload file langsung hanya aktif di preview AI Studio (tidak di hosting statis Vercel). Unggah lewat preview lalu deploy ulang, atau tempel URL gambar https:// di kolom di samping.'
        );
      }
      const rawText = await res.text();
      let data: { url?: string; error?: string } = {};
      try {
        data = JSON.parse(rawText) as { url?: string; error?: string };
      } catch {
        data = {};
      }
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Gagal mengunggah gambar.');
      }
      onUploaded(data.url);

      const savedPercent =
        compressed.originalSize > 0
          ? Math.max(
              0,
              Math.round((1 - compressed.compressedSize / compressed.originalSize) * 100)
            )
          : 0;
      const sizeInfo = compressed.wasCompressed
        ? ` (${formatFileSize(compressed.originalSize)} → ${formatFileSize(compressed.compressedSize)}${
            savedPercent > 0 ? `, hemat ${savedPercent}%` : ''
          })`
        : ` (${formatFileSize(compressed.compressedSize)})`;

      showToast(
        kind === 'logo'
          ? `Logo berhasil dioptimalkan & diunggah${sizeInfo}. Klik "Simpan Pengaturan Website" untuk menerapkan.`
          : kind === 'owner'
            ? `Foto profil berhasil dioptimalkan & diunggah${sizeInfo}. Klik "Simpan Pengaturan Website" untuk menyimpan.`
            : kind === 'qris'
              ? `Gambar QRIS berhasil dioptimalkan & diunggah${sizeInfo}. Klik "Simpan Pengaturan Website" untuk menyimpan.`
              : kind === 'article'
                ? `Foto artikel berhasil dioptimalkan & diunggah${sizeInfo}.`
                : `Gambar produk berhasil dioptimalkan & diunggah${sizeInfo}.`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploadingKind(null);
    }
  };

  // Metrics
  const metrics = useMemo(() => {
    const newOrders = orders.filter(
      (o) => o.orderStatus === 'Menunggu Pembayaran' || o.orderStatus === 'Pembayaran Berhasil'
    ).length;
    const unpaidOrders = orders.filter((o) => o.paymentStatus === 'Menunggu Pembayaran').length;
    const paidOrders = orders.filter((o) => o.paymentStatus === 'Pembayaran Berhasil');
    const revenue = paidOrders.reduce((acc, o) => acc + (o.amount || 0), 0);
    return {
      totalProducts: products.length,
      totalCustomers: customers.length,
      totalOrders: orders.length,
      newOrders,
      unpaidOrders,
      totalTransactions: paidOrders.length,
      totalRevenue: revenue,
    };
  }, [products, customers, orders]);

  // Product Editor State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [featuresText, setFeaturesText] = useState('');
  const [techText, setTechText] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [productFormError, setProductFormError] = useState<string | null>(null);

  const startNewProduct = () => {
    const id = `prod-${Date.now()}`;
    setIsNewProduct(true);
    setProductFormError(null);
    setEditingProduct({
      id,
      slug: `website-baru-${Date.now().toString().slice(-4)}`,
      name: '',
      category: 'Website Sekolah',
      shortDesc: '',
      fullDesc: '',
      price: 2500000,
      originalPrice: 3000000,
      label: 'Terbaru',
      status: 'active',
      imageUrl: STUDIO_IMAGES[0].url,
      gallery: [STUDIO_IMAGES[0].url],
      demoUrl: 'https://digira.biz.id/demo/website-sekolah-modern-pro',
      features: ['Desain Responsif', 'Panel Admin Mudah', 'SEO Friendly'],
      techStack: ['React', 'TypeScript', 'Tailwind CSS'],
      highlights: ['Gratis Domain & SSL Tahun Pertama'],
      serviceInfo: 'Estimasi pengerjaan 5 hari kerja.',
      faqs: [],
      packages: [
        { name: 'Paket Standar', price: 2500000, duration: '5 Hari Kerja', features: ['Website Lengkap', 'Hosting 1 Thn'] },
      ],
      seoTitle: '',
      seoDescription: '',
      seoKeywords: '',
      salesCount: 0,
    });
    setFeaturesText('Desain Responsif\nPanel Admin Mudah\nSEO Friendly');
    setTechText('React, TypeScript, Tailwind CSS');
  };

  const startEditProduct = (p: Product) => {
    setIsNewProduct(false);
    setProductFormError(null);
    setEditingProduct({ ...p });
    setFeaturesText((p.features || []).join('\n'));
    setTechText((p.techStack || []).join(', '));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || savingProduct) return;
    setProductFormError(null);

    const cleanedSlug = editingProduct.slug
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const cleanedName = editingProduct.name.trim();
    const cleanedShortDesc = editingProduct.shortDesc.trim();
    const cleanedFullDesc = editingProduct.fullDesc.trim();

    if (cleanedName.length < 3) {
      setProductFormError('Nama produk minimal 3 karakter.');
      return;
    }
    if (cleanedSlug.length < 2) {
      setProductFormError('Slug URL SEO minimal 2 karakter (huruf, angka, atau tanda strip).');
      return;
    }
    if (!Number.isFinite(editingProduct.price) || editingProduct.price < 0) {
      setProductFormError('Harga produk harus berupa angka valid minimal 0.');
      return;
    }
    if (cleanedShortDesc.length < 10) {
      setProductFormError('Deskripsi singkat minimal 10 karakter.');
      return;
    }
    if (cleanedFullDesc.length < 20) {
      setProductFormError('Deskripsi lengkap minimal 20 karakter.');
      return;
    }

    const updated: Product = {
      ...editingProduct,
      name: cleanedName,
      slug: cleanedSlug,
      shortDesc: cleanedShortDesc,
      fullDesc: cleanedFullDesc,
      features: featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      techStack: techText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      packages:
        editingProduct.packages && editingProduct.packages.length > 0
          ? editingProduct.packages.map((pkg, idx) =>
              idx === 0 ? { ...pkg, price: editingProduct.price } : pkg
            )
          : [
              {
                name: 'Paket Standar',
                price: editingProduct.price,
                duration: '5 Hari Kerja',
                features: ['Website Lengkap', 'Domain & SSL'],
              },
            ],
    };

    setSavingProduct(true);
    try {
      await saveProduct(updated, isNewProduct);
      setEditingProduct(null);
      showToast('Produk berhasil disimpan.');
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      let detail = 'Gagal menyimpan perubahan produk ke database.';
      if (raw.includes('permission-denied') || raw.includes('insufficient permissions')) {
        detail = 'Izin penyimpanan ditolak oleh database. Pastikan Anda login dengan akun admin terverifikasi.';
      } else if (raw.includes('invalid-argument')) {
        detail = 'Ada isian produk yang tidak sesuai format database. Periksa kembali panjang teks, harga, dan URL.';
      }
      setProductFormError(detail);
      showToast(detail);
    } finally {
      setSavingProduct(false);
    }
  };

  // Order Detail State
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderStatusDraft, setOrderStatusDraft] = useState<OrderStatus>('Menunggu Pembayaran');
  const [paymentStatusDraft, setPaymentStatusDraft] = useState<PaymentStatus>('Menunggu Pembayaran');
  const [orderDemoDraft, setOrderDemoDraft] = useState('');
  const [orderNotesDraft, setOrderNotesDraft] = useState('');

  const openOrderEditor = (ord: Order) => {
    setSelectedOrder(ord);
    setOrderStatusDraft(ord.orderStatus);
    setPaymentStatusDraft(ord.paymentStatus);
    setOrderDemoDraft(ord.demoUrl || '');
    setOrderNotesDraft(ord.serviceNotes || '');
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    await updateOrderAdmin(selectedOrder.id, {
      orderStatus: orderStatusDraft,
      paymentStatus: paymentStatusDraft,
      demoUrl: orderDemoDraft,
      serviceNotes: orderNotesDraft,
    });
    setSelectedOrder({
      ...selectedOrder,
      orderStatus: orderStatusDraft,
      paymentStatus: paymentStatusDraft,
      demoUrl: orderDemoDraft,
      serviceNotes: orderNotesDraft,
    });
    showToast(`Pesanan ${selectedOrder.invoiceCode} diperbarui.`);
  };

  // Settings State
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(siteSettings);
  useEffect(() => {
    setSettingsDraft(siteSettings);
  }, [siteSettings]);

  useEffect(() => {
    setQrisPreviewFailed(false);
  }, [settingsDraft.qrisImageUrl]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveSiteSettings(settingsDraft);
      showToast('Pengaturan website DIGIRA disimpan.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.';
      showToast(`Gagal menyimpan pengaturan: ${msg}`);
    }
  };

  // Content CMS States
  const [cmsTab, setCmsTab] = useState<'articles' | 'faqs' | 'testimonials'>('articles');
  const [articleForm, setArticleForm] = useState<Article | null>(null);
  const [isNewArticle, setIsNewArticle] = useState(false);
  const [faqForm, setFaqForm] = useState<FaqItem | null>(null);
  const [isNewFaq, setIsNewFaq] = useState(false);
  const [testiForm, setTestiForm] = useState<TestimonialItem | null>(null);
  const [isNewTesti, setIsNewTesti] = useState(false);

  if (!authReady) {
    return (
      <main className="py-20 bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="text-sm text-slate-500">Memverifikasi hak akses Admin...</div>
      </main>
    );
  }

  if (!user || !isAdmin) {
    return (
      <main className="py-20 bg-slate-50 min-h-[75vh]">
        <SeoHead
          title="Dashboard Admin DIGIRA"
          description="Panel administrator resmi DIGIRA."
          canonicalPath="/admin"
        />
        <div className="max-w-md mx-auto px-4 bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <Shield className="h-10 w-10 text-blue-700 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
            Akses Khusus Administrator
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            {user
              ? `Akun ${user.email} tidak memiliki izin administrator. Masuk dengan akun admin resmi DIGIRA.`
              : 'Silakan masuk menggunakan akun administrator DIGIRA untuk mengelola produk, pesanan, dan pengaturan.'}
          </p>
          <div className="flex flex-col gap-2.5">
            {!user && (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="w-full py-2.5 px-4 text-sm font-bold text-white bg-blue-700 rounded-lg"
              >
                Login Administrator
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full py-2.5 px-4 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </main>
    );
  }

  const navItems: { id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Ringkasan', icon: BarChart3 },
    { id: 'products', label: 'Manajemen Produk', icon: Package },
    { id: 'orders', label: 'Manajemen Pesanan', icon: ShoppingBag },
    { id: 'customers', label: 'Pelanggan & Konsultasi', icon: Users },
    { id: 'content', label: 'Manajemen Konten', icon: FileText },
    { id: 'settings', label: 'Pengaturan Website', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      <SeoHead
        title="Dashboard Admin | DIGIRA"
        description="Panel admin lengkap DIGIRA untuk mengelola katalog produk, pesanan, pelanggan, konten CMS, dan pengaturan SEO."
        canonicalPath="/admin"
      />

      {/* Sidebar */}
      <aside className="lg:w-64 bg-gradient-to-b from-[#002466] to-[#001B4D] text-blue-100 shrink-0 no-print">
        <div className="p-5 border-b border-blue-800/60">
          <div className="text-xs font-semibold text-orange-300">Admin Console</div>
          <div className="font-display text-lg font-bold text-white mt-0.5">DIGIRA Control</div>
        </div>
        <nav className="p-3 space-y-1 flex lg:flex-col overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Viewport */}
      <main className="flex-1 p-5 sm:p-8 overflow-x-hidden space-y-6">
        {/* Top Context Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <div className="text-xs text-slate-500">
              Admin DIGIRA / {navItems.find((n) => n.id === section)?.label}
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {navItems.find((n) => n.id === section)?.label}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={downloadingSource}
              onClick={() => void handleDownloadSourceCode()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg disabled:opacity-60"
            >
              <Download className="h-4 w-4 text-blue-700" />
              <span>{downloadingSource ? 'Menyiapkan ZIP...' : 'Download Source Code (.zip)'}</span>
            </button>
            {!isCatalogSeeded && (
              <button
                type="button"
                disabled={seeding}
                onClick={async () => {
                  setSeeding(true);
                  try {
                    await seedInitialDataToFirestore();
                    showToast('Data awal katalog, artikel, FAQ, dan pengaturan berhasil disinkronkan ke Firestore.');
                  } finally {
                    setSeeding(false);
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-lg"
              >
                <Database className="h-4 w-4" />
                <span>{seeding ? 'Menyinkronkan...' : 'Sinkronkan Data Awal ke Firestore'}</span>
              </button>
            )}
          </div>
        </div>

        {toast && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium rounded-xl flex items-center gap-2 no-print">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* A. RINGKASAN */}
        {section === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-xs text-slate-500">Total Produk</div>
                <div className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1">
                  {metrics.totalProducts}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-xs text-slate-500">Total Pelanggan</div>
                <div className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1">
                  {metrics.totalCustomers}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-xs text-slate-500">Total Pesanan</div>
                <div className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1">
                  {metrics.totalOrders}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-xs text-slate-500">Pesanan Baru</div>
                <div className="font-mono tabular-nums text-2xl font-bold text-blue-700 mt-1">
                  {metrics.newOrders}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-xs text-slate-500">Belum Dibayar</div>
                <div className="font-mono tabular-nums text-2xl font-bold text-amber-600 mt-1">
                  {metrics.unpaidOrders}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-xs text-slate-500">Transaksi Lunas</div>
                <div className="font-mono tabular-nums text-2xl font-bold text-emerald-700 mt-1">
                  {metrics.totalTransactions}
                </div>
              </div>
              <div className="col-span-2 bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-xs text-slate-500">Total Pendapatan Terverifikasi</div>
                <div className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1">
                  {formatRupiah(metrics.totalRevenue)}
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Pesanan Terbaru
                </h2>
                <button
                  type="button"
                  onClick={() => setSection('orders')}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Kelola Semua Pesanan &rarr;
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Invoice</th>
                      <th className="py-3 px-4">Pelanggan</th>
                      <th className="py-3 px-4">Produk</th>
                      <th className="py-3 px-4 text-right">Nominal</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.slice(0, 5).map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-700">
                          {o.invoiceCode}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{o.fullName}</div>
                          <div className="text-xs text-slate-500">{o.institution}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-700">{o.productName}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                          {formatRupiah(o.amount)}
                        </td>
                        <td className="py-3 px-4 text-xs font-medium text-slate-700">
                          {o.orderStatus}
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-500 text-sm">
                          Belum ada pesanan masuk.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* B. MANAJEMEN PRODUK */}
        {section === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                Kelola produk website, harga, URL demo, status, dan metadata SEO per produk.
              </p>
              <button
                type="button"
                onClick={startNewProduct}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Produk</span>
              </button>
            </div>

            {editingProduct && (
              <form
                onSubmit={handleSaveProduct}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {isNewProduct ? 'Tambah Produk Baru' : `Edit: ${editingProduct.name}`}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setProductFormError(null);
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                  >
                    Batal
                  </button>
                </div>

                {productFormError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                    {productFormError}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Produk *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      maxLength={160}
                      value={editingProduct.name}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, name: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Slug URL SEO *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={140}
                      value={editingProduct.slug}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, slug: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kategori
                    </label>
                    <select
                      value={editingProduct.category}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          category: e.target.value as ProductCategory,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      {PRODUCT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Harga (IDR) *
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      max={500000000}
                      value={Number.isFinite(editingProduct.price) ? editingProduct.price : ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          price: e.target.value === '' ? 0 : Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Label Produk
                    </label>
                    <select
                      value={editingProduct.label}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          label: e.target.value as ProductLabel,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="">Tanpa Label</option>
                      <option value="Produk Unggulan">Produk Unggulan</option>
                      <option value="Terlaris">Terlaris</option>
                      <option value="Terbaru">Terbaru</option>
                      <option value="Rekomendasi">Rekomendasi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Status Produk
                    </label>
                    <select
                      value={editingProduct.status}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          status: e.target.value as ProductStatus,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="active">Aktif (Tampil di Katalog)</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Diarsipkan</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Gambar Preview Produk (Upload / URL / Preset)
                    </label>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {uploadingKind === 'product' ? 'Mengunggah...' : 'Upload Gambar Produk'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="sr-only"
                          disabled={uploadingKind === 'product'}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            void handleImageFileUpload(f, 'product', (url) =>
                              setEditingProduct((prev) =>
                                prev ? { ...prev, imageUrl: url } : prev
                              )
                            );
                            e.target.value = '';
                          }}
                        />
                      </label>
                      <span className="text-[11px] text-slate-500">
                        PNG/JPG/WebP maks. 10 MB (otomatis dikompres ke WebP)
                      </span>
                    </div>
                    <input
                      type="text"
                      value={editingProduct.imageUrl}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, imageUrl: e.target.value })
                      }
                      placeholder="Atau masukkan URL gambar..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg mb-1.5"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {STUDIO_IMAGES.map((img) => (
                        <button
                          key={img.url}
                          type="button"
                          onClick={() =>
                            setEditingProduct({ ...editingProduct, imageUrl: img.url })
                          }
                          className="text-[11px] px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700"
                        >
                          {img.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      URL Demo Website (Terbuka di Tab Baru) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.demoUrl}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, demoUrl: e.target.value })
                      }
                      placeholder="https://demo.digira.biz.id/... atau /demo/..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Deskripsi Singkat *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={10}
                    maxLength={320}
                    value={editingProduct.shortDesc}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, shortDesc: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Deskripsi Lengkap *
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={20}
                    maxLength={5000}
                    value={editingProduct.fullDesc}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, fullDesc: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Daftar Fitur (1 per baris)
                    </label>
                    <textarea
                      rows={4}
                      value={featuresText}
                      onChange={(e) => setFeaturesText(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Teknologi (pisahkan koma)
                      </label>
                      <input
                        type="text"
                        value={techText}
                        onChange={(e) => setTechText(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        SEO Title Produk
                      </label>
                      <input
                        type="text"
                        value={editingProduct.seoTitle}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, seoTitle: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        SEO Meta Description
                      </label>
                      <input
                        type="text"
                        value={editingProduct.seoDescription}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            seoDescription: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="px-5 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg"
                  >
                    {savingProduct ? 'Menyimpan...' : 'Simpan Produk'}
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Produk</th>
                      <th className="py-3 px-4">Kategori</th>
                      <th className="py-3 px-4 text-right">Harga</th>
                      <th className="py-3 px-4">Label / Status</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{p.name}</div>
                          <div className="text-xs font-mono text-slate-400">/{p.slug}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{p.category}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                          {formatRupiah(p.price)}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <span className="font-semibold text-blue-700">{p.status}</span>
                          {p.label && <span className="text-slate-500"> &middot; {p.label}</span>}
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => startEditProduct(p)}
                            className="text-xs font-semibold text-blue-700 hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteProduct(p.id);
                              showToast(`Produk "${p.name}" dihapus.`);
                            }}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* C. MANAJEMEN PESANAN */}
        {section === 'orders' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden no-print">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Invoice</th>
                      <th className="py-3 px-4">Pemesan</th>
                      <th className="py-3 px-4 text-right">Total</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((o) => (
                      <tr
                        key={o.id}
                        onClick={() => openOrderEditor(o)}
                        className={`cursor-pointer hover:bg-blue-50/50 ${
                          selectedOrder?.id === o.id ? 'bg-blue-50/70' : ''
                        }`}
                      >
                        <td className="py-3 px-4 font-mono text-xs font-bold text-blue-700">
                          {o.invoiceCode}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{o.fullName}</div>
                          <div className="text-xs text-slate-500">{o.institution}</div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {formatRupiah(o.amount)}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <div className="font-semibold text-slate-800">{o.orderStatus}</div>
                          <div className="text-slate-500">{o.paymentStatus}</div>
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-slate-500 text-sm">
                          Belum ada data pesanan.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
              {selectedOrder ? (
                <form onSubmit={handleSaveOrder} className="space-y-4">
                  <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                    <div>
                      <div className="font-mono text-sm font-bold text-blue-700">
                        {selectedOrder.invoiceCode}
                      </div>
                      <div className="text-xs text-slate-500">
                        {formatTimestamp(selectedOrder.createdAt)} &middot;{' '}
                        {selectedOrder.paymentMethod.toUpperCase()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 border border-slate-300 px-2.5 py-1.5 rounded-lg no-print"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Cetak</span>
                    </button>
                  </div>

                  <div className="text-xs space-y-1 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                    <div className="font-bold text-slate-900">
                      {selectedOrder.fullName} ({selectedOrder.institution})
                    </div>
                    <div className="text-slate-600">
                      {selectedOrder.email} &middot; {selectedOrder.whatsapp}
                    </div>
                    <div className="text-slate-600">{selectedOrder.address}</div>
                    <div className="pt-1 font-semibold text-slate-900">
                      {selectedOrder.productName} — {selectedOrder.packageName} (
                      {formatRupiah(selectedOrder.amount)})
                    </div>
                    {selectedOrder.notes && (
                      <div className="pt-1 text-slate-500">Catatan: {selectedOrder.notes}</div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 no-print">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Status Pembayaran
                      </label>
                      <select
                        value={paymentStatusDraft}
                        onChange={(e) => setPaymentStatusDraft(e.target.value as PaymentStatus)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        {PAYMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Status Pengerjaan
                      </label>
                      <select
                        value={orderStatusDraft}
                        onChange={(e) => setOrderStatusDraft(e.target.value as OrderStatus)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="no-print">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Link Demo Pengerjaan
                    </label>
                    <input
                      type="text"
                      value={orderDemoDraft}
                      onChange={(e) => setOrderDemoDraft(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div className="no-print">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Informasi Layanan untuk Pelanggan
                    </label>
                    <textarea
                      rows={2}
                      value={orderNotesDraft}
                      onChange={(e) => setOrderNotesDraft(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 no-print">
                    <a
                      href={`https://wa.me/${selectedOrder.whatsapp.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(
                        `Halo ${selectedOrder.fullName}, update pesanan DIGIRA ${selectedOrder.invoiceCode}: Status saat ini "${orderStatusDraft}". ${orderDemoDraft ? `Demo: ${orderDemoDraft}` : ''}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg"
                    >
                      Kirim Info ke Pelanggan
                    </a>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                    >
                      Simpan Status Pesanan
                    </button>
                  </div>
                </form>
              ) : (
                <div className="text-sm text-slate-500 text-center py-8">
                  Pilih pesanan di sebelah kiri untuk mengelola invoice dan progres pengerjaan.
                </div>
              )}
            </div>
          </div>
        )}

        {/* D. MANAJEMEN PELANGGAN & KONSULTASI */}
        {section === 'customers' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Direktori Pelanggan Terdaftar
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Nama / Instansi</th>
                      <th className="py-3 px-4">Email &amp; WhatsApp</th>
                      <th className="py-3 px-4 text-right">Pesanan</th>
                      <th className="py-3 px-4 text-right">Total Belanja</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map((c) => {
                      const custOrders = orders.filter((o) => o.userId === c.profile.uid);
                      const spend = custOrders
                        .filter((o) => o.paymentStatus === 'Pembayaran Berhasil')
                        .reduce((acc, o) => acc + o.amount, 0);
                      return (
                        <tr key={c.profile.uid}>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900">
                              {c.privateInfo?.fullName || c.profile.displayName}
                            </div>
                            <div className="text-xs text-slate-500">
                              {c.privateInfo?.institution || '-'}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">
                            <div>{c.privateInfo?.email || '-'}</div>
                            <div className="font-mono">{c.privateInfo?.whatsapp || '-'}</div>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">
                            {custOrders.length}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                            {formatRupiah(spend)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-blue-700" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Tiket Konsultasi Masuk
                </h2>
              </div>
              <div className="divide-y divide-slate-100">
                {consultations.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {item.name} &middot; {item.institution}
                      </div>
                      <div className="text-xs text-blue-700 font-semibold">
                        {item.topic} &middot; {item.whatsapp}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{item.message}</p>
                    </div>
                    <select
                      value={item.status}
                      onChange={(e) =>
                        void updateConsultationStatus(
                          item.id,
                          e.target.value as 'Baru' | 'Ditindaklanjuti' | 'Selesai'
                        )
                      }
                      className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white shrink-0"
                    >
                      <option value="Baru">Baru</option>
                      <option value="Ditindaklanjuti">Ditindaklanjuti</option>
                      <option value="Selesai">Selesai</option>
                    </select>
                  </div>
                ))}
                {consultations.length === 0 && (
                  <div className="p-8 text-center text-sm text-slate-500">
                    Belum ada tiket konsultasi tersimpan di Firestore.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* E. PENGATURAN WEBSITE */}
        {section === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Brand
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.brandName}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, brandName: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.tagline}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="md:col-span-2 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Logo Website (Header &amp; Footer)
                    </label>
                    <p className="text-xs text-slate-500">
                      Unggah file PNG, JPG, atau WebP (maks. 10 MB, otomatis dikompres agar ringan) atau masukkan URL gambar logo.
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 flex items-center justify-center min-h-[52px]">
                    <img
                      key={settingsDraft.logoUrl || 'default-logo'}
                      src={sanitizeHttpUrl(
                        settingsDraft.logoUrl || DEFAULT_SITE_SETTINGS.logoUrl,
                        DEFAULT_SITE_SETTINGS.logoUrl
                      )}
                      alt="Preview Logo DIGIRA"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = '1';
                          img.src = DEFAULT_SITE_SETTINGS.logoUrl;
                        }
                      }}
                      className="h-10 w-auto max-w-[180px] object-contain"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {uploadingKind === 'logo' ? 'Mengunggah Logo...' : 'Upload Logo Baru'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      disabled={uploadingKind === 'logo'}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        void handleImageFileUpload(f, 'logo', (url) =>
                          setSettingsDraft((prev) => ({ ...prev, logoUrl: url }))
                        );
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        logoUrl: DEFAULT_SITE_SETTINGS.logoUrl,
                      }))
                    }
                    className="px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-300 bg-white hover:bg-slate-100 rounded-lg"
                  >
                    Pakai Logo Default
                  </button>
                </div>
                <input
                  type="text"
                  value={settingsDraft.logoUrl}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, logoUrl: e.target.value })
                  }
                  placeholder="URL Logo (otomatis terisi setelah upload)"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor WhatsApp Resmi (diawali 62)
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.whatsapp}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, whatsapp: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Resmi
                </label>
                <input
                  type="email"
                  required
                  value={settingsDraft.email}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, email: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alamat Kantor
                </label>
                <input
                  type="text"
                  value={settingsDraft.address}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, address: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Media Sosial Resmi
                </h2>
                <p className="text-xs text-slate-500">
                  Tautan ini tampil sebagai ikon di Footer dan halaman Kontak. Kosongkan jika ingin menyembunyikan salah satu platform.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    TikTok URL
                  </label>
                  <input
                    type="url"
                    maxLength={240}
                    placeholder="https://tiktok.com/@digira.id"
                    value={settingsDraft.tiktok || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, tiktok: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    maxLength={240}
                    placeholder="https://instagram.com/digira.id"
                    value={settingsDraft.instagram || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, instagram: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Facebook URL
                  </label>
                  <input
                    type="url"
                    maxLength={240}
                    placeholder="https://facebook.com/digira.id"
                    value={settingsDraft.facebook || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, facebook: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    YouTube URL
                  </label>
                  <input
                    type="url"
                    maxLength={240}
                    placeholder="https://youtube.com/@digiraid"
                    value={settingsDraft.youtube || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, youtube: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Profil Singkat Pemilik (Beranda &amp; Tentang Kami)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Ditampilkan ringkas untuk menambah kepercayaan klien. Kosongkan Nama Pemilik jika ingin menyembunyikannya.
                  </p>
                </div>
                {settingsDraft.ownerPhotoUrl && (
                  <img
                    src={sanitizeHttpUrl(settingsDraft.ownerPhotoUrl)}
                    alt="Foto Profil Pemilik"
                    className="h-12 w-12 rounded-full object-cover border border-slate-200"
                  />
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Pemilik / Founder
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="Contoh: Muh. Sakir"
                    value={settingsDraft.ownerName || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, ownerName: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jabatan / Keterangan Singkat
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    placeholder="Contoh: Founder & Lead Developer DIGIRA"
                    value={settingsDraft.ownerRole || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, ownerRole: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan Singkat (1 Kalimat, Opsional)
                  </label>
                  <input
                    type="text"
                    maxLength={320}
                    placeholder="Contoh: Merancang website dan sistem informasi yang cepat, aman, dan mudah dikelola."
                    value={settingsDraft.ownerBio || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, ownerBio: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Foto Profil Pemilik (Opsional — jika kosong akan tampil inisial nama)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {uploadingKind === 'owner' ? 'Mengunggah Foto...' : 'Upload Foto Profil'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        disabled={uploadingKind === 'owner'}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          void handleImageFileUpload(f, 'owner', (url) =>
                            setSettingsDraft((prev) => ({ ...prev, ownerPhotoUrl: url }))
                          );
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {settingsDraft.ownerPhotoUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setSettingsDraft((prev) => ({ ...prev, ownerPhotoUrl: '' }))
                        }
                        className="px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-300 bg-white hover:bg-slate-100 rounded-lg"
                      >
                        Hapus Foto (Pakai Inisial)
                      </button>
                    )}
                    <input
                      type="text"
                      value={settingsDraft.ownerPhotoUrl || ''}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, ownerPhotoUrl: e.target.value })
                      }
                      placeholder="Atau masukkan URL foto profil..."
                      className="flex-1 min-w-[220px] px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                <Globe className="h-4 w-4 text-blue-700" />
                <span>Pengaturan SEO, Search Console &amp; Analytics</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    SEO Title Beranda
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.seoTitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, seoTitle: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    SEO Keywords
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.seoKeywords}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, seoKeywords: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    SEO Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={settingsDraft.seoDescription}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, seoDescription: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Google Search Console Verification Token
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.gscVerification}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, gscVerification: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Google Analytics 4 ID (G-XXXXXXXX)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.gaMeasurementId}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, gaMeasurementId: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-5">
              <h2 className="font-display text-base font-bold text-slate-900">
                Pengaturan Metode Pembayaran, Rekening Bank, QRIS &amp; SMTP
              </h2>
              <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 p-3 rounded-lg">
                Demi keamanan, Server Key Midtrans, Secret Key Xendit, dan Password SMTP disimpan
                eksklusif di environment server (Secrets / .env). Status server saat ini: Midtrans{' '}
                <strong>
                  {gatewayHealth?.midtransConfigured ? 'Terkonfigurasi' : 'Mode Sandbox Preview'}
                </strong>{' '}
                &middot; Xendit{' '}
                <strong>
                  {gatewayHealth?.xenditConfigured ? 'Terkonfigurasi' : 'Mode Sandbox Preview'}
                </strong>
                .
              </p>

              <div className="flex flex-wrap gap-6 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settingsDraft.enableMidtrans}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, enableMidtrans: e.target.checked })
                    }
                  />
                  <span>Aktifkan Midtrans</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settingsDraft.enableXendit}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, enableXendit: e.target.checked })
                    }
                  />
                  <span>Aktifkan Xendit</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settingsDraft.enableQris !== false}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, enableQris: e.target.checked })
                    }
                  />
                  <span>Aktifkan QRIS</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settingsDraft.enableBankTransfer}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        enableBankTransfer: e.target.checked,
                      })
                    }
                  />
                  <span>Aktifkan Transfer Bank Manual</span>
                </label>
              </div>

              {/* Editor Rekening Bank Resmi */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Daftar Rekening Bank Pembayaran
                    </h3>
                    <p className="text-xs text-slate-500">
                      Ditampilkan kepada pembeli yang memilih Transfer Bank Manual saat checkout (maks. 5 rekening).
                    </p>
                  </div>
                  {(settingsDraft.bankAccounts || []).length < 5 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSettingsDraft((prev) => ({
                          ...prev,
                          bankAccounts: [
                            ...(prev.bankAccounts || []),
                            { bankName: '', accountNumber: '', accountHolder: '' },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tambah Rekening</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {(settingsDraft.bankAccounts || []).map((acc, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end bg-white border border-slate-200 rounded-lg p-3"
                    >
                      <div className="md:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Nama Bank
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Bank BCA / BRI"
                          value={acc.bankName}
                          onChange={(e) =>
                            setSettingsDraft((prev) => ({
                              ...prev,
                              bankAccounts: prev.bankAccounts.map((item, i) =>
                                i === idx ? { ...item, bankName: e.target.value } : item
                              ),
                            }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Nomor Rekening
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: 8820 4419 20"
                          value={acc.accountNumber}
                          onChange={(e) =>
                            setSettingsDraft((prev) => ({
                              ...prev,
                              bankAccounts: prev.bankAccounts.map((item, i) =>
                                i === idx ? { ...item, accountNumber: e.target.value } : item
                              ),
                            }))
                          }
                          className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Atas Nama
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Nama pemilik rekening"
                          value={acc.accountHolder}
                          onChange={(e) =>
                            setSettingsDraft((prev) => ({
                              ...prev,
                              bankAccounts: prev.bankAccounts.map((item, i) =>
                                i === idx ? { ...item, accountHolder: e.target.value } : item
                              ),
                            }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div className="md:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            setSettingsDraft((prev) => ({
                              ...prev,
                              bankAccounts: prev.bankAccounts.filter((_, i) => i !== idx),
                            }))
                          }
                          title="Hapus Rekening"
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {(settingsDraft.bankAccounts || []).length === 0 && (
                    <div className="text-xs text-slate-500 bg-white border border-dashed border-slate-300 rounded-lg p-4 text-center">
                      Belum ada rekening bank terdaftar. Klik &ldquo;Tambah Rekening&rdquo; di atas.
                    </div>
                  )}
                </div>
              </div>

              {/* Pengaturan QRIS */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Pengaturan Pembayaran QRIS
                    </h3>
                    <p className="text-xs text-slate-500">
                      Unggah gambar kode QRIS toko/bisnis Anda (PNG, JPG, WebP maks. 10 MB, otomatis dikompres tetap tajam) agar pembeli dapat langsung memindai saat checkout.
                    </p>
                  </div>
                  {settingsDraft.qrisImageUrl && (
                    qrisPreviewFailed ? (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-[11px] text-amber-900 max-w-[240px]">
                        Gambar belum tersedia di server ini. Deploy ulang ke Vercel setelah upload
                        di preview, atau gunakan URL publik <span className="font-mono">https://</span>.
                      </div>
                    ) : (
                      <div className="bg-white border border-slate-200 rounded-lg p-1.5">
                        <img
                          key={settingsDraft.qrisImageUrl}
                          src={resolveQrisImageUrl(settingsDraft.qrisImageUrl)}
                          alt="Preview QRIS DIGIRA"
                          referrerPolicy="no-referrer"
                          onError={() => setQrisPreviewFailed(true)}
                          className="h-16 w-16 object-contain"
                        />
                      </div>
                    )
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Merchant QRIS
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      placeholder="Contoh: DIGIRA Solusi Digital"
                      value={settingsDraft.qrisMerchantName || ''}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, qrisMerchantName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      NMID / ID Merchant (Opsional)
                    </label>
                    <input
                      type="text"
                      maxLength={64}
                      placeholder="Contoh: ID1020012345678"
                      value={settingsDraft.qrisNmid || ''}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, qrisNmid: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {uploadingKind === 'qris' ? 'Mengunggah QRIS...' : 'Upload Gambar QRIS'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      disabled={uploadingKind === 'qris'}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        void handleImageFileUpload(f, 'qris', (url) =>
                          setSettingsDraft((prev) => ({ ...prev, qrisImageUrl: url }))
                        );
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {settingsDraft.qrisImageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setSettingsDraft((prev) => ({ ...prev, qrisImageUrl: '' }))
                      }
                      className="px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-300 bg-white hover:bg-slate-100 rounded-lg"
                    >
                      Hapus Gambar QRIS
                    </button>
                  )}
                  <input
                    type="text"
                    value={settingsDraft.qrisImageUrl || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, qrisImageUrl: e.target.value })
                    }
                    placeholder="Atau masukkan URL gambar QRIS..."
                    className="flex-1 min-w-[220px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    SMTP Host
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.smtpHost}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, smtpHost: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Pengirim (SMTP From)
                  </label>
                  <input
                    type="email"
                    value={settingsDraft.smtpFrom}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, smtpFrom: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
            >
              Simpan Pengaturan Website
            </button>
          </form>
        )}

        {/* F. MANAJEMEN KONTEN (ARTIKEL, FAQ, TESTIMONI) */}
        {section === 'content' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 bg-white border border-slate-200 p-1.5 rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setCmsTab('articles')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg ${
                  cmsTab === 'articles' ? 'bg-blue-700 text-white' : 'text-slate-700'
                }`}
              >
                Artikel SEO ({articles.length})
              </button>
              <button
                type="button"
                onClick={() => setCmsTab('faqs')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg ${
                  cmsTab === 'faqs' ? 'bg-blue-700 text-white' : 'text-slate-700'
                }`}
              >
                FAQ ({faqs.length})
              </button>
              <button
                type="button"
                onClick={() => setCmsTab('testimonials')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg ${
                  cmsTab === 'testimonials' ? 'bg-blue-700 text-white' : 'text-slate-700'
                }`}
              >
                Testimoni ({testimonials.length})
              </button>
            </div>

            {cmsTab === 'articles' && (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewArticle(true);
                    setArticleForm({
                      id: `art-${Date.now()}`,
                      slug: `artikel-${Date.now().toString().slice(-4)}`,
                      title: '',
                      category: 'Edukasi Digital',
                      excerpt: '',
                      content: '',
                      imageUrl: '',
                      publishedAt: new Date().toISOString().split('T')[0],
                      authorName: 'Tim Editorial DIGIRA',
                      seoTitle: '',
                      seoDescription: '',
                      status: 'published',
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-700 rounded-lg"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tulis Artikel Baru</span>
                </button>

                {articleForm && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const cleanSlug = (articleForm.slug || articleForm.title)
                        .toLowerCase()
                        .replace(/[^a-z0-9-]+/g, '-')
                        .replace(/(^-|-$)/g, '');
                      await saveArticle(
                        {
                          ...articleForm,
                          slug: cleanSlug || articleForm.id,
                        },
                        isNewArticle
                      );
                      setArticleForm(null);
                      showToast('Artikel berhasil disimpan.');
                    }}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {isNewArticle ? 'Tulis Artikel Baru' : 'Edit Artikel'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setArticleForm(null)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                      >
                        Batal
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Judul Artikel *
                        </label>
                        <input
                          type="text"
                          required
                          minLength={5}
                          placeholder="Judul Artikel"
                          value={articleForm.title}
                          onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Kategori *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Kategori"
                          value={articleForm.category}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, category: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Tanggal Terbit *
                        </label>
                        <input
                          type="date"
                          required
                          value={articleForm.publishedAt || ''}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, publishedAt: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Status Publikasi
                        </label>
                        <select
                          value={articleForm.status}
                          onChange={(e) =>
                            setArticleForm({
                              ...articleForm,
                              status: e.target.value as 'published' | 'draft',
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="published">Terbit (Published)</option>
                          <option value="draft">Draft</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Nama Penulis
                        </label>
                        <input
                          type="text"
                          value={articleForm.authorName}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, authorName: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Slug URL SEO
                        </label>
                        <input
                          type="text"
                          value={articleForm.slug}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, slug: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Foto Sampul Artikel
                          </label>
                          <p className="text-xs text-slate-500">
                            Unggah foto PNG, JPG, atau WebP (maks. 10 MB, otomatis dikompres ke WebP), tempel URL, atau pilih preset.
                          </p>
                        </div>
                        {articleForm.imageUrl && (
                          <div className="bg-white border border-slate-200 rounded-lg p-1 overflow-hidden">
                            <img
                              src={sanitizeHttpUrl(articleForm.imageUrl)}
                              alt="Preview foto artikel"
                              className="h-14 w-24 object-cover rounded"
                            />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          <span>
                            {uploadingKind === 'article' ? 'Mengunggah Foto...' : 'Upload Foto Artikel'}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="sr-only"
                            disabled={uploadingKind === 'article'}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              void handleImageFileUpload(f, 'article', (url) =>
                                setArticleForm((prev) =>
                                  prev ? { ...prev, imageUrl: url } : prev
                                )
                              );
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {articleForm.imageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setArticleForm((prev) =>
                                prev ? { ...prev, imageUrl: '' } : prev
                              )
                            }
                            className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 bg-white hover:bg-slate-100 rounded-lg"
                          >
                            Hapus Foto
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={articleForm.imageUrl || ''}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, imageUrl: e.target.value })
                        }
                        placeholder="Atau masukkan URL foto artikel..."
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {STUDIO_IMAGES.map((img) => (
                          <button
                            key={img.url}
                            type="button"
                            onClick={() =>
                              setArticleForm({ ...articleForm, imageUrl: img.url })
                            }
                            className="text-[11px] px-2 py-1 bg-white border border-slate-200 hover:bg-slate-100 rounded text-slate-700"
                          >
                            {img.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Ringkasan Singkat (Excerpt) *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={10}
                        placeholder="Ringkasan singkat artikel..."
                        value={articleForm.excerpt}
                        onChange={(e) => setArticleForm({ ...articleForm, excerpt: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Isi Artikel Lengkap *
                      </label>
                      <textarea
                        rows={5}
                        required
                        minLength={20}
                        placeholder="Isi artikel lengkap..."
                        value={articleForm.content}
                        onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setArticleForm(null)}
                        className="px-4 py-2 text-xs font-semibold text-slate-600"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                      >
                        Simpan Artikel
                      </button>
                    </div>
                  </form>
                )}

                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {articles.map((a) => (
                    <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {a.imageUrl && (
                          <img
                            src={sanitizeHttpUrl(a.imageUrl)}
                            alt={a.title}
                            className="h-12 w-16 object-cover rounded-lg border border-slate-200 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-slate-900 truncate">
                            {a.title}
                          </div>
                          <div className="text-xs text-slate-500">
                            {a.category} &middot; Terbit {formatTimestamp(a.publishedAt || a.createdAt)} &middot;{' '}
                            {a.status === 'published' ? 'Terbit' : 'Draft'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewArticle(false);
                            setArticleForm({
                              ...a,
                              imageUrl: a.imageUrl || '',
                              publishedAt:
                                a.publishedAt || new Date().toISOString().split('T')[0],
                            });
                          }}
                          className="text-xs font-semibold text-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteArticle(a.id)}
                          className="text-xs font-semibold text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cmsTab === 'faqs' && (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewFaq(true);
                    setFaqForm({
                      id: `faq-${Date.now()}`,
                      question: '',
                      answer: '',
                      category: 'Umum',
                      orderIndex: faqs.length + 1,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-700 rounded-lg"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah FAQ</span>
                </button>

                {faqForm && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await saveFaq(faqForm, isNewFaq);
                      setFaqForm(null);
                      showToast('FAQ berhasil disimpan.');
                    }}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-3"
                  >
                    <input
                      type="text"
                      required
                      minLength={5}
                      placeholder="Pertanyaan"
                      value={faqForm.question}
                      onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                    <textarea
                      rows={3}
                      required
                      minLength={10}
                      placeholder="Jawaban"
                      value={faqForm.answer}
                      onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setFaqForm(null)}
                        className="px-4 py-2 text-xs font-semibold text-slate-600"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-bold text-white bg-blue-700 rounded-lg"
                      >
                        Simpan FAQ
                      </button>
                    </div>
                  </form>
                )}

                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {faqs.map((f) => (
                    <div key={f.id} className="p-4 flex items-start justify-between gap-4">
                      <div>
                        <div className="font-semibold text-sm text-slate-900">{f.question}</div>
                        <p className="text-xs text-slate-600 mt-1">{f.answer}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewFaq(false);
                            setFaqForm(f);
                          }}
                          className="text-xs font-semibold text-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteFaq(f.id)}
                          className="text-xs font-semibold text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cmsTab === 'testimonials' && (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewTesti(true);
                    setTestiForm({
                      id: `testi-${Date.now()}`,
                      name: '',
                      role: '',
                      organization: '',
                      quote: '',
                      outcome: '',
                      productName: '',
                      orderIndex: testimonials.length + 1,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-700 rounded-lg"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Testimoni</span>
                </button>

                {testiForm && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await saveTestimonial(testiForm, isNewTesti);
                      setTestiForm(null);
                      showToast('Testimoni berhasil disimpan.');
                    }}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-3"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Nama Klien"
                        value={testiForm.name}
                        onChange={(e) => setTestiForm({ ...testiForm, name: e.target.value })}
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Jabatan"
                        value={testiForm.role}
                        onChange={(e) => setTestiForm({ ...testiForm, role: e.target.value })}
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Nama Lembaga / Perusahaan"
                        value={testiForm.organization}
                        onChange={(e) =>
                          setTestiForm({ ...testiForm, organization: e.target.value })
                        }
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Hasil Terukur (contoh: +60% Pendaftar Online)"
                      value={testiForm.outcome}
                      onChange={(e) => setTestiForm({ ...testiForm, outcome: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                    <textarea
                      rows={3}
                      required
                      minLength={15}
                      placeholder="Kutipan testimoni..."
                      value={testiForm.quote}
                      onChange={(e) => setTestiForm({ ...testiForm, quote: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setTestiForm(null)}
                        className="px-4 py-2 text-xs font-semibold text-slate-600"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-bold text-white bg-blue-700 rounded-lg"
                      >
                        Simpan Testimoni
                      </button>
                    </div>
                  </form>
                )}

                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {testimonials.map((t) => (
                    <div key={t.id} className="p-4 flex items-start justify-between gap-4">
                      <div>
                        <div className="font-semibold text-sm text-slate-900">
                          {t.name} &middot; {t.organization}
                        </div>
                        <p className="text-xs text-slate-600 mt-1">&ldquo;{t.quote}&rdquo;</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteTestimonial(t.id)}
                        className="text-xs font-semibold text-red-600 shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
