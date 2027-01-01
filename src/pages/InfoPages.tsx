import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { CATEGORY_SUMMARIES, PRODUCT_CATEGORIES } from '../data/seedData';
import { useAuth } from '../context/AuthContext';
import { useDigiraData } from '../context/DigiraDataContext';
import { formatTimestamp, sanitizeHttpUrl } from '../lib/firebase';
import type { Article } from '../types/digira';
import { OwnerProfileCard } from '../components/OwnerProfileCard';
import { SeoHead } from '../components/SeoHead';
import { SocialLinks } from '../components/SocialLinks';

interface PageProps {
  onNavigate: (path: string) => void;
}

export function ServicesPage({ onNavigate }: PageProps) {
  return (
    <main className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <SeoHead
        title="Layanan Pembuatan Website & Aplikasi Digital | DIGIRA"
        description="Layanan profesional DIGIRA: jasa pembuatan website sekolah, madrasah, desa, company profile, template siap pakai, dan sistem informasi custom."
        canonicalPath="/layanan"
        breadcrumbs={[
          { name: 'Beranda', path: '/' },
          { name: 'Layanan', path: '/layanan' },
        ]}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold text-blue-700 tracking-wide mb-2">
            Bidang Layanan DIGIRA
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
            Solusi Digital Menyeluruh untuk Institusi dan Bisnis Modern
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            Mulai dari website profil siap pakai hingga pengembangan sistem informasi akademik dan
            layanan publik custom sesuai alur kerja organisasi Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mb-12">
          {PRODUCT_CATEGORIES.map((category, idx) => {
            const meta = CATEGORY_SUMMARIES[category];
            return (
              <div
                key={category}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono text-orange-600 font-semibold mb-2">
                    0{idx + 1}. {meta.countLabel}
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
                    {category}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">{meta.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(`/katalog?kategori=${encodeURIComponent(category)}`)
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-orange-600"
                >
                  <span>Lihat Paket di Katalog</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="bg-gradient-to-r from-[#002466] via-[#0047AD] to-[#0068D6] text-white rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold mb-2">
              Butuh Pengembangan Website atau Aplikasi Custom?
            </h2>
            <p className="text-sm text-blue-100 leading-relaxed">
              Diskusikan kebutuhan modul khusus yayasan, integrasi API, atau sistem informasi
              internal bersama tim engineer DIGIRA.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/kontak')}
            className="px-6 py-3 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-lg whitespace-nowrap"
          >
            Konsultasi Proyek Custom
          </button>
        </div>
      </div>
    </main>
  );
}

export function HowToOrderPage({ onNavigate }: PageProps) {
  const { faqs } = useDigiraData();
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0]?.id || null);

  const steps = [
    {
      num: '01',
      title: 'Pilih Produk di Katalog',
      desc: 'Telusuri kategori website sekolah, madrasah, desa, perusahaan, atau sistem informasi digital sesuai kebutuhan Anda.',
    },
    {
      num: '02',
      title: 'Uji Demo Secara Langsung',
      desc: 'Klik tombol LIHAT DEMO untuk mencoba tampilan desktop, tablet, dan mobile sebelum mengambil keputusan.',
    },
    {
      num: '03',
      title: 'Pilih Paket & Checkout',
      desc: 'Klik PESAN SEKARANG, lengkapi formulir data instansi/perusahaan, dan pilih metode pembayaran Midtrans, Xendit, atau Transfer Bank.',
    },
    {
      num: '04',
      title: 'Verifikasi Pembayaran & Pengerjaan',
      desc: 'Sistem memverifikasi pembayaran melalui webhook server secara aman, lalu tim DIGIRA segera memulai setup dan penyesuaian desain.',
    },
    {
      num: '05',
      title: 'Pantau Progres di Dashboard Pelanggan',
      desc: 'Pantau status pengerjaan, akses tautan demo revisi, unduh invoice resmi, dan konsultasi langsung dari akun Anda.',
    },
  ];

  return (
    <main className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <SeoHead
        title="Cara Pemesanan Website & FAQ | DIGIRA"
        description="Panduan langkah mudah memesan website profesional di digira.biz.id hingga terbit online dan pertanyaan yang sering diajukan."
        canonicalPath="/cara-pemesanan"
        breadcrumbs={[
          { name: 'Beranda', path: '/' },
          { name: 'Cara Pemesanan', path: '/cara-pemesanan' },
        ]}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div>
          <p className="text-xs font-semibold text-blue-700 tracking-wide mb-2">
            Alur Pemesanan Transparan
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
            Cara Pemesanan Website di DIGIRA
          </h1>
          <p className="text-slate-600 text-base">
            Lima langkah terstruktur dari pemilihan desain hingga website Anda resmi online.
          </p>
        </div>

        <div className="space-y-4">
          {steps.map((s) => (
            <div
              key={s.num}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center gap-5"
            >
              <div className="font-mono text-2xl font-bold text-orange-500 shrink-0 w-12">
                {s.num}
              </div>
              <div className="flex-1">
                <h2 className="font-display text-lg font-bold text-slate-900 mb-1">{s.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
            Pertanyaan Umum (FAQ)
          </h2>
          <div className="divide-y divide-slate-200">
            {faqs.map((f) => {
              const isOpen = openFaq === f.id;
              return (
                <div key={f.id} className="py-4 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : f.id)}
                    className="w-full flex items-center justify-between gap-4 text-left font-semibold text-slate-900 text-sm sm:text-base"
                  >
                    <span>{f.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{f.answer}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <div className="text-center">
          <button
            type="button"
            onClick={() => onNavigate('/katalog')}
            className="px-6 py-3.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl"
          >
            Mulai Pilih Website di Katalog
          </button>
        </div>
      </div>
    </main>
  );
}

export function AboutPage({ onNavigate }: PageProps) {
  const { siteSettings, testimonials } = useDigiraData();
  return (
    <main className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <SeoHead
        title="Tentang DIGIRA — Digital Solution for a Better Future"
        description="Mengenal DIGIRA (digira.biz.id), mitra transformasi digital terpercaya untuk sekolah, madrasah, pemerintah desa, dan perusahaan di Indonesia."
        canonicalPath="/tentang"
        breadcrumbs={[
          { name: 'Beranda', path: '/' },
          { name: 'Tentang Kami', path: '/tentang' },
        ]}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10">
          <p className="text-xs font-semibold text-orange-600 mb-2">{siteSettings.tagline}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mb-5">
            Tentang {siteSettings.brandName}
          </h1>
          <div className="space-y-4 text-slate-600 leading-relaxed text-sm sm:text-base">
            <p>
              <strong>DIGIRA (digira.biz.id)</strong> adalah perusahaan solusi digital yang berfokus
              pada penyediaan jasa pembuatan website profesional, katalog template website siap
              pakai, dan pengembangan aplikasi sistem informasi bagi lembaga pendidikan,
              pemerintahan desa, serta sektor korporat dan UMKM di Indonesia.
            </p>
            <p>
              Kami percaya bahwa setiap sekolah, madrasah, desa, dan pelaku usaha berhak memiliki
              identitas digital yang modern, cepat diakses melalui perangkat seluler, aman secara
              arsitektur, serta mudah ditemukan di mesin pencari Google tanpa biaya yang berbelit.
            </p>
          </div>

          <div className="mt-8 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <div className="font-display font-bold text-slate-900 mb-1">Desain Presisi</div>
              <p className="text-xs text-slate-600">
                Antarmuka bersih, tipografi modern, dan pengalaman pengguna yang intuitif.
              </p>
            </div>
            <div>
              <div className="font-display font-bold text-slate-900 mb-1">Keamanan Prioritas</div>
              <p className="text-xs text-slate-600">
                Enkripsi SSL, validasi akses berbasis peran, dan verifikasi webhook transaksi di server.
              </p>
            </div>
            <div>
              <div className="font-display font-bold text-slate-900 mb-1">Dukungan Jangka Panjang</div>
              <p className="text-xs text-slate-600">
                Pendampingan operator, pemeliharaan rutin, dan konsultasi teknis berkelanjutan.
              </p>
            </div>
          </div>
        </div>

        <OwnerProfileCard siteSettings={siteSettings} variant="card" />

        <section>
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
            Suara Klien DIGIRA
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.id} className="bg-white border border-slate-200 rounded-xl p-6">
                <p className="text-xs font-semibold text-blue-700 mb-2">{t.productName}</p>
                <p className="text-sm text-slate-700 leading-relaxed mb-4">&ldquo;{t.quote}&rdquo;</p>
                <div className="text-sm font-bold text-slate-900">{t.name}</div>
                <div className="text-xs text-slate-500">
                  {t.role} &middot; {t.organization}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="text-center">
          <button
            type="button"
            onClick={() => onNavigate('/kontak')}
            className="px-6 py-3 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-xl"
          >
            Hubungi Tim DIGIRA
          </button>
        </div>
      </div>
    </main>
  );
}

export function ContactPage({ onNavigate: _onNavigate }: PageProps) {
  const { user } = useAuth();
  const { siteSettings, createConsultation } = useDigiraData();
  const [name, setName] = useState(user?.displayName || '');
  const [institution, setInstitution] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [whatsapp, setWhatsapp] = useState('');
  const [topic, setTopic] = useState('Website Sekolah / Madrasah');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      let ticketCode = `KONSUL-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      let apiRejected = false;
      try {
        const res = await fetch('/api/consultations/public', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, institution, whatsapp, topic, message }),
        });
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (contentType.includes('application/json')) {
          const data = (await res.json()) as { ticketCode?: string; error?: string };
          if (!res.ok) {
            apiRejected = true;
            throw new Error(data.error || 'Gagal mengirim konsultasi.');
          }
          if (data.ticketCode) ticketCode = data.ticketCode;
        }
      } catch (apiErr) {
        if (apiRejected) {
          throw apiErr;
        }
      }

      if (user) {
        await createConsultation({
          userId: user.uid,
          name,
          institution,
          email,
          whatsapp,
          topic,
          message,
        });
      }
      setSubmittedCode(ticketCode);
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <SeoHead
        title="Kontak & Konsultasi Gratis | DIGIRA"
        description="Konsultasikan kebutuhan website sekolah, madrasah, desa, atau sistem informasi custom Anda bersama tim DIGIRA."
        canonicalPath="/kontak"
        breadcrumbs={[
          { name: 'Beranda', path: '/' },
          { name: 'Kontak', path: '/kontak' },
        ]}
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-xs font-semibold text-blue-700 tracking-wide mb-2">
            Konsultasi &amp; Dukungan Pelanggan
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
            Hubungi Tim DIGIRA
          </h1>
          <p className="text-slate-600 max-w-2xl text-sm sm:text-base">
            Diskusikan rencana pembuatan website atau sistem informasi Anda melalui WhatsApp maupun
            formulir konsultasi resmi berikut.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-gradient-to-br from-[#002466] via-[#0047AD] to-[#0068D6] text-white rounded-2xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold mb-2">Kontak Langsung</h2>
                <p className="text-xs text-blue-100">
                  Tim konsultan kami siap merespons pada jam kerja Senin–Sabtu, 08.00–17.00 WIB.
                </p>
              </div>
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-orange-300 mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-blue-200">WhatsApp Resmi</div>
                    <div className="font-mono font-semibold">
                      +{siteSettings.whatsapp.replace(/\D/g, '')}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-orange-300 mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-blue-200">Email</div>
                    <div>{siteSettings.email}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-orange-300 mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-blue-200">Kantor</div>
                    <div className="text-blue-50">{siteSettings.address}</div>
                  </div>
                </div>
              </div>

              {(siteSettings.tiktok ||
                siteSettings.instagram ||
                siteSettings.facebook ||
                siteSettings.youtube) && (
                <div className="pt-4 border-t border-white/15">
                  <div className="text-xs text-blue-200 mb-2.5">Ikuti Kami</div>
                  <SocialLinks settings={siteSettings} variant="card" />
                </div>
              )}

              <a
                href={`https://wa.me/${siteSettings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Halo DIGIRA, saya ingin konsultasi pembuatan website.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-5 inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat WhatsApp Sekarang</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-5">
              Formulir Konsultasi Proyek
            </h2>

            {submittedCode ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-emerald-800 font-bold">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Permintaan Konsultasi Terkirim</span>
                </div>
                <p className="text-sm text-emerald-900">
                  Nomor Tiket: <strong className="font-mono">{submittedCode}</strong>. Tim kami akan
                  menghubungi nomor WhatsApp Anda secepatnya.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedCode(null)}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Kirim Pertanyaan Lain
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nama Instansi / Usaha *
                    </label>
                    <input
                      type="text"
                      required
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nomor WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="081234567890"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email (Opsional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Topik Layanan
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option>Website Sekolah / Madrasah</option>
                    <option>Website Desa Profesional</option>
                    <option>Website Company Profile / Bisnis</option>
                    <option>PPDB Online &amp; Sistem Informasi</option>
                    <option>Pengembangan Website Custom</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Detail Kebutuhan *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ceritakan kebutuhan website, fitur yang diinginkan, atau target waktu peluncuran..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-xl inline-flex items-center gap-2"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{submitting ? 'Mengirim...' : 'Kirim Permintaan Konsultasi'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export function ArticlesPage({ onNavigate }: PageProps) {
  const { articles } = useDigiraData();
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const published = articles
    .filter((a) => a.status === 'published')
    .sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')));

  if (selectedArticle) {
    const publishDate = formatTimestamp(
      selectedArticle.publishedAt || selectedArticle.createdAt
    );
    const coverImg = selectedArticle.imageUrl
      ? sanitizeHttpUrl(selectedArticle.imageUrl, '')
      : '';
    return (
      <main className="py-12 lg:py-16 bg-slate-50 min-h-screen">
        <SeoHead
          title={selectedArticle.seoTitle || selectedArticle.title}
          description={selectedArticle.seoDescription || selectedArticle.excerpt}
          canonicalPath="/artikel"
        />
        <article className="max-w-3xl mx-auto px-4 sm:px-6 bg-white border border-slate-200 rounded-2xl p-8 sm:p-10">
          <button
            type="button"
            onClick={() => setSelectedArticle(null)}
            className="text-xs font-semibold text-blue-700 hover:underline mb-4"
          >
            &larr; Kembali ke Daftar Artikel
          </button>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-3">
            <span className="font-semibold text-blue-700">{selectedArticle.category}</span>
            <span>&middot;</span>
            <span>{selectedArticle.authorName}</span>
            {publishDate !== '-' && (
              <>
                <span>&middot;</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>Terbit {publishDate}</span>
                </span>
              </>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-6">
            {selectedArticle.title}
          </h1>
          {coverImg && (
            <div className="mb-6 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-video">
              <img
                src={coverImg}
                alt={selectedArticle.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="space-y-4 text-slate-700 leading-relaxed text-sm sm:text-base whitespace-pre-line">
            {selectedArticle.content}
          </div>
          <div className="mt-10 pt-6 border-t border-slate-200 flex items-center justify-between">
            <span className="text-sm text-slate-600">Tertarik membangun website serupa?</span>
            <button
              type="button"
              onClick={() => onNavigate('/katalog')}
              className="px-4 py-2 text-xs font-bold text-white bg-orange-500 rounded-lg"
            >
              Lihat Katalog DIGIRA
            </button>
          </div>
        </article>
      </main>
    );
  }

  return (
    <main className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <SeoHead
        title="Artikel & Panduan Digitalisasi Website | DIGIRA"
        description="Baca panduan jasa pembuatan website sekolah, madrasah, website desa profesional, dan strategi digitalisasi perusahaan dari DIGIRA."
        canonicalPath="/artikel"
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-xs font-semibold text-blue-700 tracking-wide mb-2">
            Edukasi &amp; Insight SEO
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
            Artikel &amp; Panduan Transformasi Digital
          </h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {published.map((art) => {
            const coverImg = art.imageUrl ? sanitizeHttpUrl(art.imageUrl, '') : '';
            const publishDate = formatTimestamp(art.publishedAt || art.createdAt);
            return (
              <article
                key={art.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {coverImg && (
                    <div className="aspect-video bg-slate-100 border-b border-slate-200 overflow-hidden">
                      <img
                        src={coverImg}
                        alt={art.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6 pb-0">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-500 mb-2">
                      <span className="text-blue-700 font-semibold">{art.category}</span>
                      <span>&middot;</span>
                      <span>{art.authorName}</span>
                      {publishDate !== '-' && (
                        <>
                          <span>&middot;</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{publishDate}</span>
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900 mb-2 leading-snug">
                      {art.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5">{art.excerpt}</p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(art)}
                    className="text-sm font-semibold text-blue-700 hover:text-orange-600 text-left"
                  >
                    Baca Selengkapnya &rarr;
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
