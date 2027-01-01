export type ProductCategory =
  | 'Website Sekolah'
  | 'Website Madrasah'
  | 'Website Desa'
  | 'Website Company Profile'
  | 'Website Bisnis'
  | 'Template Website'
  | 'Sistem Informasi Digital';

export type ProductLabel =
  | 'Produk Unggulan'
  | 'Terlaris'
  | 'Terbaru'
  | 'Rekomendasi'
  | '';

export type ProductStatus = 'active' | 'draft' | 'archived';

export interface PackageOption {
  name: string;
  price: number;
  duration: string;
  features: string[];
}

export interface ProductFaq {
  q: string;
  a: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  shortDesc: string;
  fullDesc: string;
  price: number;
  originalPrice?: number;
  label: ProductLabel;
  status: ProductStatus;
  imageUrl: string;
  gallery?: string[];
  demoUrl: string;
  features: string[];
  techStack: string[];
  highlights: string[];
  serviceInfo: string;
  faqs: ProductFaq[];
  packages: PackageOption[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  salesCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type PaymentMethod = 'midtrans' | 'xendit' | 'bank_transfer' | 'qris';

export type PaymentStatus =
  | 'Menunggu Pembayaran'
  | 'Pembayaran Berhasil'
  | 'Dibatalkan';

export type OrderStatus =
  | 'Menunggu Pembayaran'
  | 'Pembayaran Berhasil'
  | 'Sedang Diproses'
  | 'Dalam Pengerjaan'
  | 'Menunggu Revisi'
  | 'Selesai'
  | 'Dibatalkan';

export interface Order {
  id: string;
  invoiceCode: string;
  userId: string;
  fullName: string;
  institution: string;
  email: string;
  whatsapp: string;
  address: string;
  productId: string;
  productName: string;
  packageName: string;
  amount: number;
  notes?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  demoUrl?: string;
  serviceNotes?: string;
  paymentReference?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  logoUrl: string;
  whatsapp: string;
  email: string;
  address: string;
  instagram: string;
  linkedin: string;
  facebook: string;
  tiktok?: string;
  youtube?: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  gscVerification: string;
  gaMeasurementId: string;
  enableMidtrans: boolean;
  enableXendit: boolean;
  enableBankTransfer: boolean;
  enableQris?: boolean;
  qrisImageUrl?: string;
  qrisMerchantName?: string;
  qrisNmid?: string;
  bankAccounts: BankAccount[];
  smtpHost: string;
  smtpFrom: string;
  ownerName?: string;
  ownerRole?: string;
  ownerBio?: string;
  ownerPhotoUrl?: string;
  updatedAt?: unknown;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  imageUrl?: string;
  publishedAt?: string;
  authorName: string;
  seoTitle: string;
  seoDescription: string;
  status: 'published' | 'draft';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  orderIndex: number;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  quote: string;
  outcome: string;
  productName: string;
  orderIndex: number;
  updatedAt?: unknown;
}

export interface ConsultationItem {
  id: string;
  userId: string;
  name: string;
  institution: string;
  email?: string;
  whatsapp: string;
  topic: string;
  message: string;
  status: 'Baru' | 'Ditindaklanjuti' | 'Selesai';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  role: 'customer' | 'admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateInfo {
  uid: string;
  fullName: string;
  institution?: string;
  email: string;
  whatsapp?: string;
  address?: string;
  updatedAt?: unknown;
}
