import type {
  Article,
  FaqItem,
  Product,
  ProductCategory,
  SiteSettings,
  TestimonialItem,
} from '../types/digira';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Website Sekolah',
  'Website Madrasah',
  'Website Desa',
  'Website Company Profile',
  'Website Bisnis',
  'Template Website',
  'Sistem Informasi Digital',
];

export const CATEGORY_SUMMARIES: Record<
  ProductCategory,
  { subtitle: string; countLabel: string; accentColor: string; previewImage?: string }
> = {
  'Website Sekolah': {
    subtitle: 'Portal SD, SMP, SMA & SMK lengkap dengan profil guru, berita, dan PPDB.',
    countLabel: 'Standar Kemdikbud & SEO',
    accentColor: 'from-blue-900 to-blue-700',
    previewImage: '/src/assets/images/product_website_sekolah_1796918219534.jpg',
  },
  'Website Madrasah': {
    subtitle: 'Desain islami modern untuk MI, MTs, MA, dan Pondok Pesantren.',
    countLabel: 'Kurikulum & Tahfidz Ready',
    accentColor: 'from-slate-900 to-blue-800',
    previewImage: '/src/assets/images/product_website_madrasah_1796918220216.jpg',
  },
  'Website Desa': {
    subtitle: 'Sistem informasi desa, transparansi APBDes, dan layanan surat warga online.',
    countLabel: 'Transparansi & Layanan Publik',
    accentColor: 'from-blue-800 to-sky-700',
    previewImage: '/src/assets/images/product_website_desa_1796918220350.jpg',
  },
  'Website Company Profile': {
    subtitle: 'Tampilan korporat berwibawa untuk PT, CV, konsultan, dan kontraktor.',
    countLabel: 'B2B Trust & Lead Capture',
    accentColor: 'from-slate-950 to-blue-900',
    previewImage: '/src/assets/images/product_company_profile_1796918220415.jpg',
  },
  'Website Bisnis': {
    subtitle: 'Website komersial & UMKM berorientasi konversi dengan integrasi WhatsApp.',
    countLabel: 'Fast Loading & Mobile First',
    accentColor: 'from-blue-900 to-indigo-800',
  },
  'Template Website': {
    subtitle: 'Template siap pakai dengan kode bersih, dokumentasi lengkap, dan instalasi cepat.',
    countLabel: 'Siap Deploy 24 Jam',
    accentColor: 'from-slate-800 to-blue-900',
  },
  'Sistem Informasi Digital': {
    subtitle: 'Aplikasi web custom: PPDB Online, SIAKAD, e-Raport, dan portal layanan terpadu.',
    countLabel: 'Arsitektur Skalabel',
    accentColor: 'from-blue-950 to-blue-700',
    previewImage: '/src/assets/images/product_sistem_informasi_1796918221456.jpg',
  },
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'DIGIRA',
  tagline: 'Digital Solution for a Better Future',
  logoUrl: '/assets/aistudio/IMG_20261211_070304_f251c391.png',
  whatsapp: '6281234567890',
  email: 'halo@digira.biz.id',
  address: 'Jl. Teknologi Digital No. 88, Jakarta Selatan, Indonesia',
  instagram: 'https://instagram.com/digira.id',
  linkedin: 'https://linkedin.com/company/digira-id',
  facebook: 'https://facebook.com/digira.id',
  tiktok: 'https://tiktok.com/@digira.id',
  youtube: 'https://youtube.com/@digiraid',
  seoTitle: 'DIGIRA — Jasa Pembuatan Website Sekolah, Madrasah, Desa & Bisnis',
  seoDescription:
    'Platform resmi DIGIRA (digira.biz.id) untuk jasa pembuatan website sekolah, madrasah, desa, company profile, dan sistem informasi digital profesional.',
  seoKeywords:
    'Jasa pembuatan website sekolah, Jasa website madrasah, Website desa profesional, Jasa pembuatan website perusahaan, Template website sekolah, Jasa pembuatan website murah dan profesional',
  gscVerification: '',
  gaMeasurementId: '',
  enableMidtrans: true,
  enableXendit: true,
  enableBankTransfer: true,
  enableQris: true,
  qrisImageUrl: '',
  qrisMerchantName: 'DIGIRA Solusi Digital',
  qrisNmid: '',
  bankAccounts: [
    {
      bankName: 'Bank BCA',
      accountNumber: '8820 4419 20',
      accountHolder: 'PT DIGIRA SOLUSI DIGITAL',
    },
    {
      bankName: 'Bank Mandiri',
      accountNumber: '1370 0098 2214 5',
      accountHolder: 'PT DIGIRA SOLUSI DIGITAL',
    },
  ],
  smtpHost: 'smtp.digira.biz.id',
  smtpFrom: 'no-reply@digira.biz.id',
  ownerName: 'Muh. Sakir',
  ownerRole: 'Founder & Lead Developer DIGIRA',
  ownerBio:
    'Merancang website dan sistem informasi yang cepat, aman, dan mudah dikelola untuk sekolah, madrasah, pemerintah desa, serta bisnis.',
  ownerPhotoUrl: '',
};

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-website-sekolah-modern',
    slug: 'website-sekolah-modern-pro',
    name: 'Website Sekolah Modern Pro',
    category: 'Website Sekolah',
    shortDesc:
      'Portal resmi SD, SMP, SMA, dan SMK dengan tampilan modern, direktori guru, berita kegiatan, galeri prestasi, dan formulir pendaftaran siswa.',
    fullDesc:
      'Website Sekolah Modern Pro dirancang khusus untuk institusi pendidikan di Indonesia yang membutuhkan citra digital kredibel dan mudah dikelola oleh operator sekolah. Mendukung struktur halaman profil sekolah, visi misi, akreditasi, direktori tenaga pendidik, agenda akademik, pengumuman kelulusan, serta integrasi formulir PPDB online.',
    price: 2500000,
    originalPrice: 3200000,
    label: 'Produk Unggulan',
    status: 'active',
    imageUrl: '/src/assets/images/product_website_sekolah_1796918219534.jpg',
    gallery: [
      '/src/assets/images/product_website_sekolah_1796918219534.jpg',
      '/src/assets/images/hero_digira_showcase_1796918218217.jpg',
    ],
    demoUrl: '/demo/website-sekolah-modern-pro',
    features: [
      'Profil Sekolah, Visi Misi & Struktur Organisasi',
      'Direktori Guru, Staf & Manajemen Kelas',
      'Portal Berita, Pengumuman & Agenda Sekolah',
      'Galeri Foto Prestasi & Ekstrakurikuler',
      'Integrasi Formulir Kontak & Peta Lokasi',
      'Panel Admin Operator Sekolah yang Mudah Digunakan',
      'Optimasi Kecepatan & Mobile Responsive',
      'SSL HTTPS & Backup Berkala',
    ],
    techStack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Cloud Firestore', 'SEO Schema.org'],
    highlights: [
      'Gratis domain .sch.id (dengan syarat SK sekolah) atau .com tahun pertama',
      'Gratis input konten awal hingga 15 halaman & pelatihan operator sekolah',
      'Garansi pemeliharaan teknis & keamanan selama 12 bulan penuh',
    ],
    serviceInfo:
      'Estimasi pengerjaan 4–6 hari kerja setelah materi profil sekolah diterima. Termasuk setup domain, hosting cloud berkecepatan tinggi, SSL, dan panduan penggunaan.',
    faqs: [
      {
        q: 'Apakah pihak sekolah bisa mengubah berita dan foto sendiri?',
        a: 'Ya, setiap website dilengkapi panel admin intuitif sehingga operator sekolah dapat memperbarui berita, galeri, dan data guru kapan saja.',
      },
      {
        q: 'Apakah dibantu pengurusan domain .sch.id?',
        a: 'Tim DIGIRA membantu proses verifikasi dan aktivasi domain .sch.id sesuai persyaratan PANDI.',
      },
    ],
    packages: [
      {
        name: 'Paket Standar',
        price: 2500000,
        duration: '4 Hari Kerja',
        features: ['Website Sekolah Lengkap', 'Domain & Cloud Hosting 1 Tahun', 'Pelatihan Operator'],
      },
      {
        name: 'Paket Plus PPDB',
        price: 3800000,
        duration: '6 Hari Kerja',
        features: ['Semua Fitur Standar', 'Modul PPDB Online + Cetak Kartu', 'Support Prioritas 1 Tahun'],
      },
      {
        name: 'Paket Custom Institusi',
        price: 5500000,
        duration: '10 Hari Kerja',
        features: ['Desain Eksklusif Yayasan', 'Integrasi SIAKAD / e-Raport', 'Maintenance & SLA Khusus'],
      },
    ],
    seoTitle: 'Website Sekolah Modern Pro — Jasa Pembuatan Website Sekolah | DIGIRA',
    seoDescription:
      'Pesan Website Sekolah Modern Pro dari DIGIRA. Desain profesional, mobile friendly, SEO optimal, lengkap dengan direktori guru dan portal berita.',
    seoKeywords: 'Jasa pembuatan website sekolah, template website sekolah, website sekolah modern',
    salesCount: 84,
  },
  {
    id: 'prod-website-madrasah-premium',
    slug: 'website-madrasah-unggulan',
    name: 'Website Madrasah Premium',
    category: 'Website Madrasah',
    shortDesc:
      'Website profesional untuk MI, MTs, MA, dan Pesantren dengan fitur program tahfidz, artikel dakwah, agenda madrasah, dan PPDB.',
    fullDesc:
      'Website Madrasah Premium memadukan estetika modern yang berwibawa dengan kebutuhan khas madrasah dan pesantren di Indonesia. Dilengkapi halaman program unggulan keagamaan, laporan perkembangan tahfidz, kajian/artikel islami, jadwal kegiatan santri, serta pendaftaran santri/siswa baru secara online.',
    price: 2400000,
    originalPrice: 3000000,
    label: 'Terlaris',
    status: 'active',
    imageUrl: '/src/assets/images/product_website_madrasah_1796918220216.jpg',
    gallery: [
      '/src/assets/images/product_website_madrasah_1796918220216.jpg',
      '/src/assets/images/hero_digira_showcase_1796918218217.jpg',
    ],
    demoUrl: '/demo/website-madrasah-unggulan',
    features: [
      'Profil Madrasah, Yayasan & Asatidz',
      'Showcase Program Tahfidz & Kurikulum Kemenag',
      'Portal Artikel Keislaman & Berita Kegiatan',
      'Formulir PPDB / Pendaftaran Santri Baru',
      'Jadwal Sholat & Kalender Akademik Hijriah',
      'Galeri Prestasi & Dokumentasi Wisuda',
    ],
    techStack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Cloud Firestore', 'Structured SEO'],
    highlights: [
      'Mendukung integrasi artikel & pengumuman berbasis kategori',
      'Tampilan bersih dan nyaman dibaca orang tua melalui smartphone',
      'Dukungan penuh tim teknis DIGIRA melalui WhatsApp',
    ],
    serviceInfo:
      'Pengerjaan 4–5 hari kerja termasuk penyesuaian identitas warna dan logo madrasah serta migrasi konten awal.',
    faqs: [
      {
        q: 'Apakah cocok untuk Pondok Pesantren atau Madrasah Terpadu?',
        a: 'Sangat cocok. Struktur menu dapat disesuaikan untuk menampilkan jenjang MI, MTs, MA, maupun unit kepesantrenan dalam satu portal.',
      },
    ],
    packages: [
      {
        name: 'Paket Madrasah Standar',
        price: 2400000,
        duration: '4 Hari Kerja',
        features: ['Portal Madrasah Lengkap', 'Hosting & SSL 1 Tahun', 'Gratis Input 10 Konten'],
      },
      {
        name: 'Paket Madrasah + PPDB',
        price: 3600000,
        duration: '6 Hari Kerja',
        features: ['Semua Fitur Standar', 'Sistem Seleksi & Berkas Santri', 'Export Excel Data Pendaftar'],
      },
    ],
    seoTitle: 'Website Madrasah Premium — Jasa Website Madrasah & Pesantren | DIGIRA',
    seoDescription:
      'Solusi jasa website madrasah modern untuk MI, MTs, MA, dan Pesantren. Lengkap dengan profil, program tahfidz, dan PPDB online.',
    seoKeywords: 'Jasa website madrasah, website pesantren modern, website madrasah murah profesional',
    salesCount: 97,
  },
  {
    id: 'prod-website-desa-profesional',
    slug: 'website-desa-digital-transparan',
    name: 'Website Desa Profesional',
    category: 'Website Desa',
    shortDesc:
      'Portal pemerintah desa transparan lengkap dengan informasi APBDes, statistik penduduk, potensi UMKM desa, dan pengajuan surat warga.',
    fullDesc:
      'Website Desa Profesional membantu pemerintah desa mewujudkan tata kelola informasi publik yang transparan, akuntabel, dan mudah diakses masyarakat. Warga dapat membaca laporan APBDes secara visual, melihat struktur perangkat desa, membaca berita kegiatan desa, hingga mengajukan permohonan surat pengantar secara daring.',
    price: 2800000,
    originalPrice: 3500000,
    label: 'Produk Unggulan',
    status: 'active',
    imageUrl: '/src/assets/images/product_website_desa_1796918220350.jpg',
    gallery: ['/src/assets/images/product_website_desa_1796918220350.jpg'],
    demoUrl: '/demo/website-desa-digital-transparan',
    features: [
      'Profil Desa, Sejarah & Perangkat Pemerintah Desa',
      'Infografis Transparansi APBDes & Realisasi Anggaran',
      'Statistik Kependudukan & Wilayah RT/RW',
      'Layanan Permohonan Surat Warga Online',
      'Etalase Potensi Wisata & Produk UMKM Desa',
      'Pengaduan Aspirasi Masyarakat Terpantau',
    ],
    techStack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Express API', 'Cloud Firestore'],
    highlights: [
      'Mendukung pengurusan domain resmi .desa.id bersama perangkat desa',
      'Tampilan grafik anggaran mudah dipahami oleh masyarakat umum',
      'Keamanan akses berlapis untuk admin perangkat desa',
    ],
    serviceInfo:
      'Pengerjaan 5–7 hari kerja termasuk pendampingan verifikasi domain .desa.id dan pelatihan operator desa.',
    faqs: [
      {
        q: 'Apakah mendukung syarat administrasi domain .desa.id?',
        a: 'Ya, kami memandu penyiapan surat permohonan dan dokumen resmi desa hingga domain .desa.id aktif.',
      },
    ],
    packages: [
      {
        name: 'Paket Portal Desa',
        price: 2800000,
        duration: '5 Hari Kerja',
        features: ['Website Profil & Berita Desa', 'Infografis APBDes', 'Setup Domain .desa.id'],
      },
      {
        name: 'Paket Smart Village',
        price: 4400000,
        duration: '8 Hari Kerja',
        features: ['Semua Fitur Portal Desa', 'Modul Layanan Surat Warga', 'Etalase UMKM & Pengaduan'],
      },
    ],
    seoTitle: 'Website Desa Profesional — Sistem Informasi & Portal Desa .desa.id | DIGIRA',
    seoDescription:
      'Bangun website desa profesional dengan fitur transparansi APBDes, statistik warga, potensi UMKM, dan layanan surat online bersama DIGIRA.',
    seoKeywords: 'Website desa profesional, jasa pembuatan website desa, sistem informasi desa',
    salesCount: 63,
  },
  {
    id: 'prod-company-profile',
    slug: 'website-company-profile-eksekutif',
    name: 'Website Company Profile',
    category: 'Website Company Profile',
    shortDesc:
      'Desain korporat berkelas untuk perusahaan, konsultan, arsitek, manufaktur, dan startup yang ingin meningkatkan kredibilitas B2B.',
    fullDesc:
      'Website Company Profile Eksekutif dibangun dengan standar agensi digital modern. Menyoroti kredibilitas perusahaan Anda melalui tata letak editorial yang bersih, portofolio proyek yang meyakinkan, halaman layanan terstruktur, sertifikasi/legalitas, serta formulir penawaran (Request Quote) yang langsung terhubung ke tim sales Anda.',
    price: 3500000,
    originalPrice: 4500000,
    label: 'Terlaris',
    status: 'active',
    imageUrl: '/src/assets/images/product_company_profile_1796918220415.jpg',
    gallery: ['/src/assets/images/product_company_profile_1796918220415.jpg'],
    demoUrl: '/demo/website-company-profile-eksekutif',
    features: [
      'Halaman Tentang Perusahaan, Legalitas & Tim Eksekutif',
      'Katalog Layanan & Studi Kasus Proyek',
      'Formulir Permintaan Penawaran & Konsultasi WhatsApp',
      'Dukungan Multi-Bahasa (Indonesia & Inggris)',
      'Optimasi SEO Korporat & Google Business Integration',
      'Performa Skor Tinggi & Sertifikat SSL Enterprise',
    ],
    techStack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Motion', 'SEO JSON-LD'],
    highlights: [
      'Copywriting struktur halaman disesuaikan agar meyakinkan klien B2B',
      'Bebas revisi tata letak sebelum peluncuran resmi',
      'Termasuk email bisnis profesional @namaperusahaan.com',
    ],
    serviceInfo:
      'Pengerjaan 5–7 hari kerja termasuk setup email bisnis korporat dan integrasi Google Analytics 4.',
    faqs: [
      {
        q: 'Apakah bisa dibuat dalam Bahasa Indonesia dan Inggris?',
        a: 'Ya, paket Eksekutif mendukung peralihan bahasa Indonesia dan Inggris untuk menjangkau mitra internasional.',
      },
    ],
    packages: [
      {
        name: 'Paket Korporat',
        price: 3500000,
        duration: '5 Hari Kerja',
        features: ['Company Profile Lengkap', 'Email Bisnis @domain.com', 'SEO On-Page'],
      },
      {
        name: 'Paket Eksekutif Bilingual',
        price: 5200000,
        duration: '8 Hari Kerja',
        features: ['Multi-Bahasa ID/EN', 'Portofolio Studi Kasus Dinamis', 'Analitik & CRM Lead Hook'],
      },
    ],
    seoTitle: 'Website Company Profile Eksekutif — Jasa Pembuatan Website Perusahaan | DIGIRA',
    seoDescription:
      'Tingkatkan kredibilitas perusahaan Anda dengan jasa pembuatan website perusahaan profesional dari DIGIRA. Modern, cepat, dan SEO friendly.',
    seoKeywords: 'Jasa pembuatan website perusahaan, website company profile profesional, web korporat',
    salesCount: 78,
  },
  {
    id: 'prod-sekolah-ppdb',
    slug: 'website-sekolah-ppdb-online',
    name: 'Website Sekolah dengan PPDB Online',
    category: 'Sistem Informasi Digital',
    shortDesc:
      'Paket lengkap website sekolah terintegrasi sistem Penerimaan Peserta Didik Baru (PPDB) online, verifikasi berkas, dan pengumuman hasil.',
    fullDesc:
      'Solusi terpadu untuk panitia PPDB sekolah dan madrasah. Calon siswa dapat mendaftar dari rumah, mengunggah berkas persyaratan, memantau status verifikasi, dan mencetak kartu ujian atau bukti penerimaan secara otomatis. Panitia memiliki dashboard rekapitulasi real-time yang dapat diekspor ke Excel.',
    price: 4500000,
    originalPrice: 5800000,
    label: 'Produk Unggulan',
    status: 'active',
    imageUrl: '/src/assets/images/product_sistem_informasi_1796918221456.jpg',
    gallery: [
      '/src/assets/images/product_sistem_informasi_1796918221456.jpg',
      '/src/assets/images/product_website_sekolah_1796918219534.jpg',
    ],
    demoUrl: '/demo/website-sekolah-ppdb-online',
    features: [
      'Website Profil Sekolah + Portal PPDB Terintegrasi',
      'Jalur Zonasi, Prestasi, Afirmasi & Pindahan',
      'Upload Berkas KK, Akta & Rapor dengan Validasi',
      'Cetak Bukti Pendaftaran & Kartu Peserta Otomatis',
      'Dashboard Panitia & Verifikasi Status Pendaftar',
      'Pengumuman Kelulusan Berbasis NISN / Nomor Daftar',
    ],
    techStack: ['React 19', 'TypeScript', 'Node.js Express', 'Cloud Firestore', 'PDF Generator'],
    highlights: [
      'Mengurangi antrean fisik di sekolah hingga 90% selama masa PPDB',
      'Notifikasi status pendaftaran langsung ke panitia dan pendaftar',
      'Keamanan data siswa terjaga dengan akses berbasis peran',
    ],
    serviceInfo:
      'Pengerjaan 7 hari kerja termasuk simulasi uji coba alur pendaftaran bersama panitia PPDB sekolah.',
    faqs: [
      {
        q: 'Apakah jalur pendaftaran bisa disesuaikan dengan aturan yayasan atau dinas?',
        a: 'Ya, jalur masuk, kuota, dan dokumen wajib dapat diatur langsung sesuai kebijakan sekolah masing-masing.',
      },
    ],
    packages: [
      {
        name: 'Paket PPDB Sekolah',
        price: 4500000,
        duration: '7 Hari Kerja',
        features: ['Website Sekolah + PPDB Online', 'Export Excel & Cetak Kartu', 'Training Panitia PPDB'],
      },
      {
        name: 'Paket PPDB + Pembayaran Formulir',
        price: 6200000,
        duration: '10 Hari Kerja',
        features: ['Semua Fitur PPDB', 'Integrasi VA / QRIS Biaya Daftar', 'Monitoring Multi-Gelombang'],
      },
    ],
    seoTitle: 'Website Sekolah dengan PPDB Online — Sistem Penerimaan Siswa Baru | DIGIRA',
    seoDescription:
      'Website sekolah lengkap dengan sistem PPDB Online otomatis dari DIGIRA. Verifikasi berkas, jalur seleksi, dan cetak kartu peserta.',
    seoKeywords: 'Website sekolah dengan PPDB online, aplikasi PPDB sekolah, jasa pembuatan website sekolah',
    salesCount: 71,
  },
  {
    id: 'prod-sekolah-siakad',
    slug: 'website-sistem-informasi-akademik',
    name: 'Website Sekolah dengan Sistem Informasi',
    category: 'Website Sekolah',
    shortDesc:
      'Portal website institusi pendidikan yang terhubung dengan sistem informasi akademik, jadwal pelajaran, absensi, dan nilai siswa.',
    fullDesc:
      'Dirancang untuk sekolah menengah, sekolah kejuruan, maupun yayasan pendidikan yang menginginkan satu ekosistem digital terintegrasi. Selain menampilkan profil publik yang profesional, siswa, guru, dan wali murid memiliki akses login terpisah untuk memantau absensi harian, jadwal mengajar, tugas, dan rekap nilai.',
    price: 5200000,
    originalPrice: 6500000,
    label: 'Terbaru',
    status: 'active',
    imageUrl: '/src/assets/images/product_website_sekolah_1796918219534.jpg',
    gallery: ['/src/assets/images/product_sistem_informasi_1796918221456.jpg'],
    demoUrl: '/demo/website-sistem-informasi-akademik',
    features: [
      'Website Resmi Sekolah + Portal Login Multi-Peran',
      'Manajemen Data Siswa, Kelas & Wali Kelas',
      'Input Nilai & Rekap Kehadiran Siswa',
      'Portal Jadwal Pelajaran & Materi Ajar',
      'Laporan Administrasi & Pembayaran SPP',
      'Keamanan Autentikasi & Audit Log Aktivitas',
    ],
    techStack: ['React 19', 'TypeScript', 'Express Server', 'Cloud Firestore', 'Role-Based Auth'],
    highlights: [
      'Arsitektur ringan dan cepat dibuka dari perangkat guru maupun orang tua',
      'Pembagian hak akses ketat antara Admin, Guru, dan Siswa',
      'Dukungan penyesuaian alur kurikulum Merdeka',
    ],
    serviceInfo:
      'Pengerjaan 10–14 hari kerja dengan pendampingan implementasi selama 1 bulan pertama.',
    faqs: [
      {
        q: 'Apakah data siswa aman dari akses pihak luar?',
        a: 'Ya, setiap data akademik dilindungi autentikasi dan aturan akses ketat sehingga hanya guru dan pemilik akun terkait yang dapat melihatnya.',
      },
    ],
    packages: [
      {
        name: 'Paket Akademik Dasar',
        price: 5200000,
        duration: '10 Hari Kerja',
        features: ['Website + Portal Guru & Siswa', 'Jadwal & Absensi Digital', 'Pelatihan Tim IT Sekolah'],
      },
      {
        name: 'Paket Ekosistem Lengkap',
        price: 7500000,
        duration: '14 Hari Kerja',
        features: ['Semua Fitur Akademik', 'Modul Pembayaran SPP & Keuangan', 'Support Teknis Dedicated'],
      },
    ],
    seoTitle: 'Website Sekolah dengan Sistem Informasi Akademik | DIGIRA',
    seoDescription:
      'Bangun portal sekolah lengkap dengan sistem informasi akademik, absensi, jadwal, dan manajemen siswa bersama DIGIRA.',
    seoKeywords: 'Website sekolah sistem informasi, sistem informasi akademik sekolah, jasa website sekolah',
    salesCount: 42,
  },
  {
    id: 'prod-website-bisnis',
    slug: 'website-bisnis-umkm-pro',
    name: 'Website Bisnis & UMKM Pro',
    category: 'Website Bisnis',
    shortDesc:
      'Website katalog jasa dan produk untuk UMKM, klinik, travel, kuliner, dan toko lokal agar tampil terpercaya dan mudah ditemukan di Google.',
    fullDesc:
      'Website Bisnis & UMKM Pro membantu pelaku usaha lokal naik kelas dengan etalase digital yang rapi, cepat diakses melalui ponsel pelanggan, serta tombol pemesanan langsung menuju WhatsApp bisnis Anda. Struktur konten dirancang untuk SEO lokal sehingga bisnis Anda unggul di hasil pencarian Google.',
    price: 1950000,
    originalPrice: 2500000,
    label: 'Rekomendasi',
    status: 'active',
    imageUrl: '/src/assets/images/hero_digira_showcase_1796918218217.jpg',
    gallery: ['/src/assets/images/hero_digira_showcase_1796918218217.jpg'],
    demoUrl: '/demo/website-bisnis-umkm-pro',
    features: [
      'Katalog Layanan / Produk dengan Filter Kategori',
      'Tombol Order & Konsultasi WhatsApp Otomatis',
      'Integrasi Google Maps Lokasi Usaha',
      'Testimoni Pelanggan & Galeri Hasil Kerja',
      'Optimasi SEO Lokal & Google Search Console',
    ],
    techStack: ['React 19', 'TypeScript', 'Tailwind CSS', 'SEO LocalBusiness Schema'],
    highlights: [
      'Harga ramah UMKM dengan kualitas desain setara agensi besar',
      'Proses serah terima cepat hanya dalam 3–4 hari kerja',
    ],
    serviceInfo:
      'Pengerjaan 3–4 hari kerja termasuk riset kata kunci lokal untuk bisnis Anda.',
    faqs: [
      {
        q: 'Apakah termasuk biaya domain .com?',
        a: 'Ya, sudah termasuk domain .com dan cloud hosting selama 1 tahun pertama.',
      },
    ],
    packages: [
      {
        name: 'Paket Bisnis Starter',
        price: 1950000,
        duration: '3 Hari Kerja',
        features: ['Landing Page + Katalog Produk', 'Domain .com + Hosting 1 Thn', 'Tombol WhatsApp Direct'],
      },
      {
        name: 'Paket Bisnis Growth',
        price: 2900000,
        duration: '5 Hari Kerja',
        features: ['Multi-Halaman + Blog SEO', 'Setup Google Analytics & Search Console', 'Optimasi Kecepatan'],
      },
    ],
    seoTitle: 'Website Bisnis & UMKM Pro — Jasa Pembuatan Website Murah dan Profesional | DIGIRA',
    seoDescription:
      'Jasa pembuatan website murah dan profesional untuk bisnis dan UMKM di Indonesia. Desain modern, cepat, dan siap meningkatkan penjualan.',
    seoKeywords: 'Jasa pembuatan website murah dan profesional, website bisnis UMKM, jasa website toko',
    salesCount: 112,
  },
  {
    id: 'prod-template-agency',
    slug: 'template-website-siap-pakai-digira',
    name: 'Template Website Multi-Instansi Siap Pakai',
    category: 'Template Website',
    shortDesc:
      'Koleksi template website premium berarsitektur modern yang siap dipasang dalam 24 jam untuk sekolah, madrasah, perusahaan, maupun portal berita.',
    fullDesc:
      'Solusi tercepat bagi developer, tim IT internal, maupun instansi yang membutuhkan tampilan website berkualitas tinggi dengan biaya efisien. Setiap template telah melalui pengujian performa, responsivitas mobile, dan standar SEO HTML5 semantik sehingga siap di-deploy ke server maupun hosting pilihan Anda.',
    price: 850000,
    originalPrice: 1250000,
    label: 'Terlaris',
    status: 'active',
    imageUrl: '',
    gallery: [],
    demoUrl: '/demo/template-website-siap-pakai-digira',
    features: [
      'Source Code Bersih (TypeScript + Tailwind CSS)',
      'Desain Responsif Desktop, Tablet & Smartphone',
      'Komponen Modular Mudah Dikustomisasi',
      'Dokumentasi Instalasi & Panduan Deployment',
      'Struktur Heading & Meta Tag SEO Siap Pakai',
    ],
    techStack: ['React 19', 'Vite', 'TypeScript', 'Tailwind CSS v4'],
    highlights: [
      'Dapat langsung digunakan tanpa biaya langganan bulanan template',
      'Tersedia opsi jasa instalasi & penyesuaian warna oleh tim DIGIRA',
    ],
    serviceInfo:
      'Akses file template dan dokumentasi diberikan maksimal 1x24 jam setelah pembayaran terverifikasi.',
    faqs: [
      {
        q: 'Apakah bisa sekalian dibantu instalasi ke domain kami?',
        a: 'Tentu, Anda dapat memilih Paket Siap Online agar tim kami memasangnya langsung ke hosting Anda.',
      },
    ],
    packages: [
      {
        name: 'Lisensi Template Saja',
        price: 850000,
        duration: 'Akses Instan',
        features: ['Full Source Code + Dokumentasi', 'Update Minor Gratis', 'Panduan Build & Deploy'],
      },
      {
        name: 'Paket Siap Online',
        price: 1550000,
        duration: '2 Hari Kerja',
        features: ['Template + Setup Domain/Hosting', 'Ganti Logo & Warna Brand', 'Setup SEO Dasar'],
      },
    ],
    seoTitle: 'Template Website Siap Pakai Sekolah & Perusahaan | DIGIRA',
    seoDescription:
      'Beli template website siap pakai berkualitas premium untuk sekolah, madrasah, dan bisnis di digira.biz.id. Bersih, cepat, dan responsif.',
    seoKeywords: 'Template website sekolah, jual template website profesional, template website siap pakai',
    salesCount: 136,
  },
];

export const SEED_ARTICLES: Article[] = [
  {
    id: 'art-website-sekolah-2026',
    slug: 'pentingnya-website-resmi-sekolah-era-digital',
    title: 'Mengapa Setiap Sekolah dan Madrasah Membutuhkan Website Resmi yang Profesional',
    category: 'Edukasi Digital',
    excerpt:
      'Website resmi meningkatkan kepercayaan wali murid, mempermudah informasi PPDB online, dan menjadi pusat arsip prestasi sekolah di mesin pencari Google.',
    content:
      'Di era pencarian informasi serba cepat, calon orang tua siswa hampir selalu mencari nama sekolah atau madrasah di Google sebelum datang langsung ke lokasi. Website yang lambat atau tidak terurus sering kali memberi kesan kurang siap, sementara portal resmi yang rapi, informatif, dan responsif di smartphone langsung membangun rasa percaya.\n\nMelalui platform DIGIRA, sekolah dan madrasah tidak hanya mendapatkan tampilan visual yang profesional, tetapi juga struktur informasi yang tepat: profil lembaga, direktori tenaga pendidik, kalender akademik, artikel kegiatan, serta modul PPDB online yang mengurangi antrean administrasi.',
    imageUrl: '/src/assets/images/product_website_sekolah_1796918219534.jpg',
    publishedAt: '2026-12-06',
    authorName: 'Tim Editorial DIGIRA',
    seoTitle: 'Pentingnya Website Resmi Sekolah dan Madrasah | Blog DIGIRA',
    seoDescription:
      'Pelajari manfaat jasa pembuatan website sekolah dan madrasah untuk kredibilitas lembaga pendidikan dan kelancaran PPDB online.',
    status: 'published',
  },
  {
    id: 'art-transparansi-website-desa',
    slug: 'transformasi-digital-website-desa-transparan',
    title: 'Mewujudkan Transparansi APBDes dan Layanan Warga Melalui Website Desa Profesional',
    category: 'Pemerintahan Desa',
    excerpt:
      'Bagaimana portal desa digital membantu perangkat desa menyampaikan informasi anggaran secara terbuka sekaligus mempercepat pelayanan surat warga.',
    content:
      'Pemerintahan desa modern dituntut untuk semakin terbuka dan responsif terhadap kebutuhan warganya. Kehadiran website desa dengan domain resmi .desa.id menjadi jembatan komunikasi antara pemerintah desa, perantau, dan masyarakat luas.\n\nFitur infografis APBDes membuat warga dapat memahami alokasi pembangunan desa secara jelas, sementara modul permohonan surat online memangkas waktu tunggu warga saat mengurus surat pengantar administrasi.',
    imageUrl: '/src/assets/images/product_website_desa_1796918220350.jpg',
    publishedAt: '2026-12-02',
    authorName: 'Tim Solusi Desa DIGIRA',
    seoTitle: 'Transformasi Digital dengan Website Desa Profesional | DIGIRA',
    seoDescription:
      'Panduan membangun website desa profesional untuk transparansi APBDes, statistik warga, dan layanan surat online.',
    status: 'published',
  },
  {
    id: 'art-memilih-website-perusahaan',
    slug: 'kriteria-website-company-profile-percaya-klien',
    title: '5 Kriteria Website Company Profile yang Mampu Mengubah Pengunjung Menjadi Klien B2B',
    category: 'Bisnis & Korporat',
    excerpt:
      'Struktur pesan yang jelas, kecepatan akses, studi kasus terukur, dan akses konsultasi langsung adalah kunci keberhasilan website perusahaan.',
    content:
      'Banyak perusahaan telah memiliki website, namun belum menghasilkan prospek bisnis karena informasi layanan terlalu kabur dan sulit dibuka lewat ponsel. Website company profile yang efektif harus menjawab tiga pertanyaan utama dalam 5 detik pertama: apa keahlian perusahaan Anda, bukti proyek apa yang pernah diselesaikan, dan bagaimana cara menghubungi tim Anda.\n\nDIGIRA merancang website perusahaan dengan tipografi tegas, struktur SEO yang rapi, serta integrasi WhatsApp dan formulir penawaran yang terukur.',
    imageUrl: '/src/assets/images/product_company_profile_1796918220415.jpg',
    publishedAt: '2026-11-28',
    authorName: 'Tim Strategi Web DIGIRA',
    seoTitle: '5 Kriteria Website Company Profile Profesional | DIGIRA',
    seoDescription:
      'Simak 5 elemen penting dalam jasa pembuatan website perusahaan agar dipercaya klien korporat dan B2B.',
    status: 'published',
  },
];

export const SEED_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Berapa lama proses pembuatan website di DIGIRA?',
    answer:
      'Untuk paket template siap pakai dan website bisnis standar berkisar 2–4 hari kerja. Untuk website sekolah, madrasah, desa, atau company profile 4–7 hari kerja. Sedangkan sistem informasi custom menyesuaikan kompleksitas modul (7–14 hari kerja).',
    category: 'Pemesanan',
    orderIndex: 1,
  },
  {
    id: 'faq-2',
    question: 'Apakah harga sudah termasuk domain dan cloud hosting?',
    answer:
      'Ya, seluruh paket jasa pembuatan website (selain lisensi template mandiri) sudah termasuk domain (.com, .sch.id, atau .desa.id sesuai syarat), cloud hosting berkecepatan tinggi, dan sertifikat keamanan SSL HTTPS untuk tahun pertama.',
    category: 'Harga & Paket',
    orderIndex: 2,
  },
  {
    id: 'faq-3',
    question: 'Bagaimana sistem pembayaran dan keamanan transaksi di DIGIRA?',
    answer:
      'DIGIRA mendukung pembayaran resmi melalui payment gateway Midtrans (VA Bank, QRIS, E-Wallet, Kartu) dan Xendit, serta opsi transfer bank terverifikasi. Setiap notifikasi pembayaran diverifikasi signature-nya di server sehingga status pesanan Anda terjamin akurat.',
    category: 'Pembayaran',
    orderIndex: 3,
  },
  {
    id: 'faq-4',
    question: 'Apakah saya bisa memantau progres pengerjaan website saya?',
    answer:
      'Ya. Setelah melakukan checkout, Anda dapat masuk ke Dashboard Pelanggan menggunakan akun Anda untuk memantau status pembayaran, tahap pengerjaan, mengakses link demo revisi, dan mengunduh invoice resmi.',
    category: 'Layanan',
    orderIndex: 4,
  },
  {
    id: 'faq-5',
    question: 'Apakah website yang dibuat sudah SEO Friendly untuk mesin pencari Google?',
    answer:
      'Ya. Setiap produk DIGIRA menggunakan HTML5 semantik, struktur heading teratur, meta title dan description per halaman, Open Graph, Sitemap XML otomatis, dan Schema.org agar mudah terindeks Google.',
    category: 'Teknologi & SEO',
    orderIndex: 5,
  },
];

export const SEED_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'testi-1',
    name: 'H. Ahmad Fauzan, M.Pd.',
    role: 'Kepala Madrasah',
    organization: 'MA Al-Hidayah Nusantara',
    quote:
      'Sebelumnya informasi pendaftaran santri hanya tersebar lewat brosur dan grup pesan. Setelah menggunakan Website Madrasah + PPDB dari DIGIRA, seluruh alur pendaftaran tertata rapi dan operator kami langsung paham cara kelolanya.',
    outcome: '+68% Pendaftar Online di Tahun Ajaran Pertama',
    productName: 'Website Madrasah Premium',
    orderIndex: 1,
  },
  {
    id: 'testi-2',
    name: 'Ratna Puspitasari, S.Kom.',
    role: 'Wakasek Bidang Sarpras & IT',
    organization: 'SMK Negeri Harapan Bangsa',
    quote:
      'Tampilan website sekolah kami jauh lebih modern dan cepat diakses orang tua dari HP. Proses pengerjaan tepat waktu 5 hari kerja dan dukungan revisi dari tim DIGIRA sangat responsif.',
    outcome: 'Waktu Publikasi Berita Sekolah Turun dari 2 Hari ke 10 Menit',
    productName: 'Website Sekolah Modern Pro',
    orderIndex: 2,
  },
  {
    id: 'testi-3',
    name: 'Budi Santoso',
    role: 'Sekretaris Desa',
    organization: 'Pemerintah Desa Sukamaju',
    quote:
      'Portal desa kami kini menampilkan transparansi APBDes secara visual dan warga bisa mengajukan surat pengantar lebih cepat tanpa bolak-balik ke balai desa hanya untuk tanya syarat berkas.',
    outcome: '420+ Permohonan Layanan Warga Diproses Lebih Cepat',
    productName: 'Website Desa Profesional',
    orderIndex: 3,
  },
];
