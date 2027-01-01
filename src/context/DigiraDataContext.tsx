import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_SITE_SETTINGS,
  SEED_ARTICLES,
  SEED_FAQS,
  SEED_PRODUCTS,
  SEED_TESTIMONIALS,
} from '../data/seedData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  Article,
  ConsultationItem,
  FaqItem,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  SiteSettings,
  TestimonialItem,
  UserPrivateInfo,
  UserProfile,
} from '../types/digira';
import { useAuth } from './AuthContext';

export interface CustomerDirectoryItem {
  profile: UserProfile;
  privateInfo?: UserPrivateInfo;
}

interface DigiraDataContextValue {
  products: Product[];
  siteSettings: SiteSettings;
  articles: Article[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  orders: Order[];
  customers: CustomerDirectoryItem[];
  consultations: ConsultationItem[];
  loadingPublic: boolean;
  loadingOrders: boolean;
  isCatalogSeeded: boolean;
  refreshPublicData: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  refreshAdminDirectory: () => Promise<void>;
  seedInitialDataToFirestore: () => Promise<void>;
  createOrder: (
    payload: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'paymentStatus' | 'orderStatus'>
  ) => Promise<Order>;
  cancelOwnOrder: (orderId: string) => Promise<void>;
  saveProduct: (product: Product, isNew: boolean) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  updateOrderAdmin: (
    orderId: string,
    patch: {
      orderStatus?: OrderStatus;
      paymentStatus?: PaymentStatus;
      demoUrl?: string;
      serviceNotes?: string;
      paymentReference?: string;
    }
  ) => Promise<void>;
  saveSiteSettings: (settings: SiteSettings) => Promise<void>;
  saveArticle: (article: Article, isNew: boolean) => Promise<void>;
  deleteArticle: (articleId: string) => Promise<void>;
  saveFaq: (faq: FaqItem, isNew: boolean) => Promise<void>;
  deleteFaq: (faqId: string) => Promise<void>;
  saveTestimonial: (item: TestimonialItem, isNew: boolean) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  createConsultation: (
    payload: Omit<ConsultationItem, 'id' | 'status' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  updateConsultationStatus: (id: string, status: ConsultationItem['status']) => Promise<void>;
}

const DigiraDataContext = createContext<DigiraDataContextValue | null>(null);

export function DigiraDataProvider({ children }: { children: React.ReactNode }) {
  const { user, authReady, isAdmin } = useAuth();

  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [articles, setArticles] = useState<Article[]>(SEED_ARTICLES);
  const [faqs, setFaqs] = useState<FaqItem[]>(SEED_FAQS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(SEED_TESTIMONIALS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerDirectoryItem[]>([]);
  const [consultations, setConsultations] = useState<ConsultationItem[]>([]);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [isCatalogSeeded, setIsCatalogSeeded] = useState(false);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const [prodSnap, settingsSnap, artSnap, faqSnap, testiSnap] = await Promise.all([
        getDocs(query(collection(db, 'products'), limit(50))),
        getDoc(doc(db, 'site_settings', 'main')),
        getDocs(query(collection(db, 'articles'), limit(30))),
        getDocs(query(collection(db, 'faqs'), limit(30))),
        getDocs(query(collection(db, 'testimonials'), limit(20))),
      ]);

      if (!prodSnap.empty) {
        setProducts(prodSnap.docs.map((d) => d.data() as Product));
        setIsCatalogSeeded(true);
      } else {
        setProducts(SEED_PRODUCTS);
        setIsCatalogSeeded(false);
      }

      if (settingsSnap.exists()) {
        const remote = settingsSnap.data() as SiteSettings;
        const candidateLogo = (remote.logoUrl || '').trim();
        const isLegacyLogo =
          !candidateLogo ||
          candidateLogo.includes('file_000000003e8c8211a668c99b37cccc68');

        let resolvedLogoUrl = isLegacyLogo
          ? DEFAULT_SITE_SETTINGS.logoUrl
          : candidateLogo;

        if (!isLegacyLogo && resolvedLogoUrl.startsWith('/uploads/')) {
          try {
            const check = await fetch(resolvedLogoUrl, { method: 'HEAD' });
            const contentType = (check.headers.get('content-type') || '').toLowerCase();
            if (!check.ok || !contentType.startsWith('image/')) {
              resolvedLogoUrl = DEFAULT_SITE_SETTINGS.logoUrl;
            }
          } catch {
            resolvedLogoUrl = DEFAULT_SITE_SETTINGS.logoUrl;
          }
        }

        setSiteSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...remote,
          logoUrl: resolvedLogoUrl,
        });
      }

      if (!artSnap.empty) {
        const items = artSnap.docs.map((d) => d.data() as Article);
        items.sort((a, b) =>
          String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''))
        );
        setArticles(items);
      }

      if (!faqSnap.empty) {
        const items = faqSnap.docs.map((d) => d.data() as FaqItem);
        items.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
        setFaqs(items);
      }

      if (!testiSnap.empty) {
        const items = testiSnap.docs.map((d) => d.data() as TestimonialItem);
        items.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
        setTestimonials(items);
      }
    } catch (err) {
      console.error('Public data fetch warning:', err);
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const refreshOrders = useCallback(async () => {
    if (!authReady || !user) {
      setOrders([]);
      return;
    }
    setLoadingOrders(true);
    try {
      const q = isAdmin
        ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100))
        : query(collection(db, 'orders'), where('userId', '==', user.uid), limit(50));

      const snap = await getDocs(q);
      const list = snap.docs.map((d) => d.data() as Order);
      if (!isAdmin) {
        list.sort((a, b) => String(b.invoiceCode).localeCompare(String(a.invoiceCode)));
      }
      setOrders(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    } finally {
      setLoadingOrders(false);
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (authReady && user) {
      void refreshOrders();
    } else if (authReady && !user) {
      setOrders([]);
    }
  }, [authReady, user, refreshOrders]);

  const refreshAdminDirectory = useCallback(async () => {
    if (!authReady || !user || !isAdmin) return;
    try {
      const [usersSnap, consultSnap] = await Promise.all([
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'consultations'), limit(50))),
      ]);

      const directory: CustomerDirectoryItem[] = await Promise.all(
        usersSnap.docs.map(async (uDoc) => {
          const profile = uDoc.data() as UserProfile;
          let privateInfo: UserPrivateInfo | undefined;
          try {
            const pSnap = await getDoc(doc(db, 'users', profile.uid, 'private', 'info'));
            if (pSnap.exists()) {
              privateInfo = pSnap.data() as UserPrivateInfo;
            }
          } catch {
            // Skip if missing
          }
          return { profile, privateInfo };
        })
      );

      setCustomers(directory);
      setConsultations(consultSnap.docs.map((d) => d.data() as ConsultationItem));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'users');
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (authReady && user && isAdmin) {
      void refreshAdminDirectory();
    }
  }, [authReady, user, isAdmin, refreshAdminDirectory]);

  const seedInitialDataToFirestore = async () => {
    if (!isAdmin) throw new Error('Hanya admin yang dapat menyinkronkan data awal.');
    const batch = writeBatch(db);

    for (const p of SEED_PRODUCTS) {
      batch.set(doc(db, 'products', p.id), {
        ...p,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const a of SEED_ARTICLES) {
      batch.set(doc(db, 'articles', a.id), {
        ...a,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const f of SEED_FAQS) {
      batch.set(doc(db, 'faqs', f.id), {
        ...f,
        updatedAt: serverTimestamp(),
      });
    }
    for (const t of SEED_TESTIMONIALS) {
      batch.set(doc(db, 'testimonials', t.id), {
        ...t,
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'site_settings', 'main'), {
      ...DEFAULT_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  };

  const createOrder = async (
    payload: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'paymentStatus' | 'orderStatus'>
  ): Promise<Order> => {
    const ownerUid = user ? user.uid : 'guest';
    const id = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newOrderData: Record<string, unknown> = {
      id,
      invoiceCode: payload.invoiceCode,
      userId: ownerUid,
      fullName: payload.fullName.trim().slice(0, 120),
      institution: payload.institution.trim().slice(0, 160),
      email: payload.email.trim().slice(0, 180),
      whatsapp: payload.whatsapp.trim().slice(0, 32),
      address: payload.address.trim().slice(0, 400),
      productId: payload.productId,
      productName: payload.productName.slice(0, 160),
      packageName: payload.packageName.slice(0, 80),
      amount: Math.round(payload.amount),
      notes: (payload.notes || '').trim().slice(0, 1000),
      paymentMethod: payload.paymentMethod,
      paymentStatus: 'Menunggu Pembayaran',
      orderStatus: 'Menunggu Pembayaran',
      demoUrl: (payload.demoUrl || '').slice(0, 500),
      serviceNotes: (payload.serviceNotes || '').slice(0, 1500),
      paymentReference: (payload.paymentReference || '').slice(0, 160),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'orders', id), newOrderData);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${id}`);
    }

    const created: Order = {
      ...(newOrderData as unknown as Order),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (user) {
      setOrders((prev) => [created, ...prev]);
    }
    return created;
  };

  const cancelOwnOrder = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        orderStatus: 'Dibatalkan',
        paymentStatus: 'Dibatalkan',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, orderStatus: 'Dibatalkan', paymentStatus: 'Dibatalkan' }
          : o
      )
    );
  };

  const saveProduct = async (product: Product, isNew: boolean) => {
    if (!isAdmin) throw new Error('Akses ditolak.');
    const docRef = doc(db, 'products', product.id);
    const safePrice = Number.isFinite(Number(product.price))
      ? Math.min(500000000, Math.max(0, Math.round(Number(product.price))))
      : 0;
    const rawOriginal = Number(product.originalPrice);
    const safeOriginalPrice = Number.isFinite(rawOriginal) && rawOriginal > 0
      ? Math.min(500000000, Math.max(0, Math.round(rawOriginal)))
      : safePrice;
    const safeSalesCount = Number.isFinite(Number(product.salesCount))
      ? Math.max(0, Math.round(Number(product.salesCount)))
      : 0;
    const safeSlug = product.slug
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 140);
    const safeName = product.name.trim().slice(0, 160);
    const safeShortDesc = product.shortDesc.trim().slice(0, 320);
    const safeFullDesc = product.fullDesc.trim().slice(0, 5000);
    const safeImageUrl = (product.imageUrl || '').trim().slice(0, 500);
    const safeGallery = (product.gallery || [])
      .filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
      .map((u) => u.trim().slice(0, 500))
      .slice(0, 6);
    const safeFeatures = (product.features || [])
      .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      .map((s) => s.trim())
      .slice(0, 20);
    const safeTechStack = (product.techStack || [])
      .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      .map((s) => s.trim())
      .slice(0, 12);
    const safeHighlights = (product.highlights || [])
      .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      .map((s) => s.trim())
      .slice(0, 10);
    const safePackages = (product.packages || [])
      .filter((pkg) => pkg && typeof pkg === 'object' && typeof pkg.name === 'string')
      .slice(0, 4)
      .map((pkg, idx) => ({
        ...pkg,
        price:
          idx === 0
            ? safePrice
            : Number.isFinite(Number(pkg.price))
              ? Math.min(500000000, Math.max(0, Math.round(Number(pkg.price))))
              : safePrice,
      }));
    const safeFaqs = (product.faqs || [])
      .filter((faq) => faq && typeof faq === 'object')
      .slice(0, 10);

    const basePayload = {
      id: product.id,
      slug: safeSlug,
      name: safeName,
      category: product.category,
      shortDesc: safeShortDesc,
      fullDesc: safeFullDesc,
      price: safePrice,
      originalPrice: safeOriginalPrice,
      label: product.label || '',
      status: product.status,
      imageUrl: safeImageUrl,
      gallery: safeGallery,
      demoUrl: (product.demoUrl || '').trim().slice(0, 500),
      features: safeFeatures,
      techStack: safeTechStack,
      highlights: safeHighlights,
      serviceInfo: (product.serviceInfo || '').trim().slice(0, 1500),
      faqs: safeFaqs,
      packages: safePackages,
      seoTitle: (product.seoTitle || safeName).trim().slice(0, 160),
      seoDescription: (product.seoDescription || safeShortDesc).trim().slice(0, 320),
      seoKeywords: (product.seoKeywords || '').trim().slice(0, 320),
      salesCount: safeSalesCount,
      updatedAt: serverTimestamp(),
    };

    try {
      if (!isCatalogSeeded) {
        const batch = writeBatch(db);
        let matchedSeed = false;
        for (const seed of SEED_PRODUCTS) {
          if (seed.id === product.id) {
            matchedSeed = true;
            batch.set(doc(db, 'products', seed.id), {
              ...basePayload,
              createdAt: serverTimestamp(),
            });
          } else {
            batch.set(doc(db, 'products', seed.id), {
              ...seed,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        if (!matchedSeed) {
          batch.set(docRef, {
            ...basePayload,
            createdAt: serverTimestamp(),
          });
        }
        await batch.commit();
      } else if (isNew) {
        await setDoc(docRef, {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      } else {
        const existingSnap = await getDoc(docRef);
        if (!existingSnap.exists()) {
          await setDoc(docRef, {
            ...basePayload,
            createdAt: serverTimestamp(),
          });
        } else {
          await updateDoc(docRef, basePayload);
        }
      }
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(
        err,
        isNew ? OperationType.CREATE : OperationType.UPDATE,
        `products/${product.id}`
      );
    }
  };

  const deleteProduct = async (productId: string) => {
    if (!isAdmin) throw new Error('Akses ditolak.');
    try {
      await deleteDoc(doc(db, 'products', productId));
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
    }
  };

  const updateOrderAdmin = async (
    orderId: string,
    patch: {
      orderStatus?: OrderStatus;
      paymentStatus?: PaymentStatus;
      demoUrl?: string;
      serviceNotes?: string;
      paymentReference?: string;
    }
  ) => {
    if (!isAdmin) throw new Error('Akses ditolak.');
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.orderStatus !== undefined) payload.orderStatus = patch.orderStatus;
    if (patch.paymentStatus !== undefined) payload.paymentStatus = patch.paymentStatus;
    if (patch.demoUrl !== undefined) payload.demoUrl = patch.demoUrl.slice(0, 500);
    if (patch.serviceNotes !== undefined) payload.serviceNotes = patch.serviceNotes.slice(0, 1500);
    if (patch.paymentReference !== undefined) {
      payload.paymentReference = patch.paymentReference.slice(0, 160);
    }

    try {
      await updateDoc(doc(db, 'orders', orderId), payload);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const saveSiteSettings = async (settings: SiteSettings) => {
    if (!isAdmin) throw new Error('Akses ditolak.');
    const clean = {
      brandName: settings.brandName.slice(0, 80),
      tagline: settings.tagline.slice(0, 180),
      logoUrl: (settings.logoUrl || '').slice(0, 500),
      whatsapp: settings.whatsapp.slice(0, 32),
      email: settings.email.slice(0, 180),
      address: (settings.address || '').slice(0, 400),
      instagram: (settings.instagram || '').trim().slice(0, 240),
      linkedin: (settings.linkedin || '').trim().slice(0, 240),
      facebook: (settings.facebook || '').trim().slice(0, 240),
      tiktok: (settings.tiktok || '').trim().slice(0, 240),
      youtube: (settings.youtube || '').trim().slice(0, 240),
      seoTitle: (settings.seoTitle || '').slice(0, 160),
      seoDescription: (settings.seoDescription || '').slice(0, 320),
      seoKeywords: (settings.seoKeywords || '').slice(0, 320),
      gscVerification: (settings.gscVerification || '').slice(0, 160),
      gaMeasurementId: (settings.gaMeasurementId || '').slice(0, 64),
      enableMidtrans: Boolean(settings.enableMidtrans),
      enableXendit: Boolean(settings.enableXendit),
      enableBankTransfer: Boolean(settings.enableBankTransfer),
      enableQris: settings.enableQris !== false,
      qrisImageUrl: (settings.qrisImageUrl || '').trim().slice(0, 500),
      qrisMerchantName: (settings.qrisMerchantName || '').trim().slice(0, 120),
      qrisNmid: (settings.qrisNmid || '').trim().slice(0, 64),
      bankAccounts: (settings.bankAccounts || [])
        .filter((b) => b.bankName.trim() && b.accountNumber.trim() && b.accountHolder.trim())
        .slice(0, 5)
        .map((b) => ({
          bankName: b.bankName.trim().slice(0, 60),
          accountNumber: b.accountNumber.trim().slice(0, 60),
          accountHolder: b.accountHolder.trim().slice(0, 120),
        })),
      smtpHost: (settings.smtpHost || '').slice(0, 160),
      smtpFrom: (settings.smtpFrom || '').slice(0, 180),
      ownerName: (settings.ownerName || '').trim().slice(0, 100),
      ownerRole: (settings.ownerRole || '').trim().slice(0, 120),
      ownerBio: (settings.ownerBio || '').trim().slice(0, 320),
      ownerPhotoUrl: (settings.ownerPhotoUrl || '').trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'site_settings', 'main'), clean);
      setSiteSettings({ ...settings });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'site_settings/main');
    }
  };

  const saveArticle = async (article: Article, isNew: boolean) => {
    if (!isAdmin) throw new Error('Akses ditolak.');
    const rawPublishedAt = (article.publishedAt || '').trim().slice(0, 32);
    const validPublishedAt = /^\d{4}-\d{2}-\d{2}$/.test(rawPublishedAt) ? rawPublishedAt : '';
    const payload = {
      id: article.id,
      slug: article.slug.slice(0, 140),
      title: article.title.slice(0, 180),
      category: article.category.slice(0, 60),
      excerpt: article.excerpt.slice(0, 400),
      content: article.content.slice(0, 12000),
      imageUrl: (article.imageUrl || '').trim().slice(0, 500),
      publishedAt: validPublishedAt,
      authorName: (article.authorName || 'Tim DIGIRA').slice(0, 100),
      seoTitle: (article.seoTitle || article.title).slice(0, 160),
      seoDescription: (article.seoDescription || article.excerpt).slice(0, 320),
      status: article.status,
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    try {
      if (isNew) await setDoc(doc(db, 'articles', article.id), payload);
      else await updateDoc(doc(db, 'articles', article.id), payload);
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `articles/${article.id}`);
    }
  };

  const deleteArticle = async (articleId: string) => {
    if (!isAdmin) throw new Error('Akses ditolak.');
    try {
      await deleteDoc(doc(db, 'articles', articleId));
      setArticles((prev) => prev.filter((a) => a.id !== articleId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `articles/${articleId}`);
    }
  };

  const saveFaq = async (faq: FaqItem, isNew: boolean) => {
    if (!isAdmin) throw new Error('Akses ditolak.');
    const payload = {
      id: faq.id,
      question: faq.question.slice(0, 240),
      answer: faq.answer.slice(0, 2000),
      category: (faq.category || 'Umum').slice(0, 60),
      orderIndex: Number(faq.orderIndex || 1),
      updatedAt: serverTimestamp(),
    };
    try {
      if (isNew) await setDoc(doc(db, 'faqs', faq.id), payload);
      else await updateDoc(doc(db, 'faqs', faq.id), payload);
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `faqs/${faq.id}`);
    }
  };

  const deleteFaq = async (faqId: string) => {
    if (!isAdmin) throw new Error('Akses ditolak.');
    try {
      await deleteDoc(doc(db, 'faqs', faqId));
      setFaqs((prev) => prev.filter((f) => f.id !== faqId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `faqs/${faqId}`);
    }
  };

  const saveTestimonial = async (item: TestimonialItem, isNew: boolean) => {
    if (!isAdmin) throw new Error('Akses ditolak.');
    const payload = {
      id: item.id,
      name: item.name.slice(0, 100),
      role: item.role.slice(0, 100),
      organization: item.organization.slice(0, 160),
      quote: item.quote.slice(0, 600),
      outcome: (item.outcome || '').slice(0, 160),
      productName: (item.productName || '').slice(0, 160),
      orderIndex: Number(item.orderIndex || 1),
      updatedAt: serverTimestamp(),
    };
    try {
      if (isNew) await setDoc(doc(db, 'testimonials', item.id), payload);
      else await updateDoc(doc(db, 'testimonials', item.id), payload);
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `testimonials/${item.id}`);
    }
  };

  const deleteTestimonial = async (id: string) => {
    if (!isAdmin) throw new Error('Akses ditolak.');
    try {
      await deleteDoc(doc(db, 'testimonials', id));
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `testimonials/${id}`);
    }
  };

  const createConsultation = async (
    payload: Omit<ConsultationItem, 'id' | 'status' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!user) throw new Error('Silakan masuk untuk melacak tiket konsultasi.');
    const id = `konsul_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const data = {
      id,
      userId: user.uid,
      name: payload.name.slice(0, 120),
      institution: payload.institution.slice(0, 160),
      email: (payload.email || '').slice(0, 180),
      whatsapp: payload.whatsapp.slice(0, 32),
      topic: payload.topic.slice(0, 120),
      message: payload.message.slice(0, 2000),
      status: 'Baru' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'consultations', id), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `consultations/${id}`);
    }
  };

  const updateConsultationStatus = async (id: string, status: ConsultationItem['status']) => {
    if (!isAdmin) throw new Error('Akses ditolak.');
    try {
      await updateDoc(doc(db, 'consultations', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setConsultations((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `consultations/${id}`);
    }
  };

  return (
    <DigiraDataContext.Provider
      value={{
        products,
        siteSettings,
        articles,
        faqs,
        testimonials,
        orders,
        customers,
        consultations,
        loadingPublic,
        loadingOrders,
        isCatalogSeeded,
        refreshPublicData,
        refreshOrders,
        refreshAdminDirectory,
        seedInitialDataToFirestore,
        createOrder,
        cancelOwnOrder,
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
        createConsultation,
        updateConsultationStatus,
      }}
    >
      {children}
    </DigiraDataContext.Provider>
  );
}

export function useDigiraData() {
  const ctx = useContext(DigiraDataContext);
  if (!ctx) throw new Error('useDigiraData must be used inside DigiraDataProvider');
  return ctx;
}
