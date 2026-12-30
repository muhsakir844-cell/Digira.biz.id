import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Landmark,
  Lock,
  Printer,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDigiraData } from '../context/DigiraDataContext';
import { formatRupiah, generateInvoiceCode, sanitizeHttpUrl } from '../lib/firebase';
import type { Order, PaymentMethod } from '../types/digira';
import { SeoHead } from '../components/SeoHead';

interface CheckoutPageProps {
  initialProductId?: string;
  initialPackageName?: string;
  onNavigate: (path: string) => void;
}

interface PaymentSessionResponse {
  invoiceCode: string;
  amount: number;
  gateway: PaymentMethod;
  status: 'Menunggu Pembayaran' | 'Pembayaran Berhasil' | 'Dibatalkan';
  verified: boolean;
  reference: string;
  mode: 'live_gateway' | 'sandbox_gateway' | 'bank_transfer' | 'qris' | 'manual_fallback';
  redirectUrl?: string | null;
  verifiedAt?: string;
  verificationSignature?: string;
}

export function CheckoutPage({
  initialProductId,
  initialPackageName,
  onNavigate,
}: CheckoutPageProps) {
  const { user, privateInfo, isAdmin, signInWithGoogle, signingIn } = useAuth();
  const { products, siteSettings, createOrder, updateOrderAdmin } = useDigiraData();

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'active'),
    [products]
  );

  const [selectedProductId, setSelectedProductId] = useState<string>(
    initialProductId || activeProducts[0]?.id || ''
  );

  const selectedProduct = useMemo(
    () =>
      activeProducts.find((p) => p.id === selectedProductId) ||
      activeProducts[0] ||
      null,
    [activeProducts, selectedProductId]
  );

  const packages = useMemo(() => {
    if (!selectedProduct) return [];
    if (selectedProduct.packages && selectedProduct.packages.length > 0) {
      return selectedProduct.packages;
    }
    return [
      {
        name: 'Paket Standar',
        price: selectedProduct.price,
        duration: '5 Hari Kerja',
        features: selectedProduct.features.slice(0, 3),
      },
    ];
  }, [selectedProduct]);

  const [selectedPackageName, setSelectedPackageName] = useState<string>(
    initialPackageName || packages[0]?.name || 'Paket Standar'
  );

  useEffect(() => {
    if (packages.length > 0 && !packages.some((p) => p.name === selectedPackageName)) {
      setSelectedPackageName(packages[0].name);
    }
  }, [packages, selectedPackageName]);

  const activePackage = useMemo(
    () => packages.find((p) => p.name === selectedPackageName) || packages[0],
    [packages, selectedPackageName]
  );

  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    siteSettings.enableMidtrans
      ? 'midtrans'
      : siteSettings.enableXendit
        ? 'xendit'
        : siteSettings.enableQris !== false
          ? 'qris'
          : 'bank_transfer'
  );
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [qrisImgFailed, setQrisImgFailed] = useState(false);

  useEffect(() => {
    setQrisImgFailed(false);
  }, [siteSettings.qrisImageUrl]);

  useEffect(() => {
    const enabledMap: Record<PaymentMethod, boolean> = {
      midtrans: Boolean(siteSettings.enableMidtrans),
      xendit: Boolean(siteSettings.enableXendit),
      qris: siteSettings.enableQris !== false,
      bank_transfer: Boolean(siteSettings.enableBankTransfer),
    };
    if (!enabledMap[paymentMethod]) {
      const next = (['midtrans', 'xendit', 'qris', 'bank_transfer'] as PaymentMethod[]).find(
        (m) => enabledMap[m]
      );
      if (next) setPaymentMethod(next);
    }
  }, [
    paymentMethod,
    siteSettings.enableMidtrans,
    siteSettings.enableXendit,
    siteSettings.enableQris,
    siteSettings.enableBankTransfer,
  ]);

  useEffect(() => {
    if (user || privateInfo) {
      setFullName((prev) => prev || privateInfo?.fullName || user?.displayName || '');
      setEmail((prev) => prev || privateInfo?.email || user?.email || '');
      setInstitution((prev) => prev || privateInfo?.institution || '');
      setWhatsapp((prev) => prev || privateInfo?.whatsapp || '');
      setAddress((prev) => prev || privateInfo?.address || '');
    }
  }, [user, privateInfo]);

  const [invoicePreview] = useState(() => generateInvoiceCode());
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [paymentSession, setPaymentSession] = useState<PaymentSessionResponse | null>(null);
  const [verifyingSandbox, setVerifyingSandbox] = useState(false);

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedProduct || !activePackage) {
      setErrorMsg('Pilih produk dan paket layanan terlebih dahulu.');
      return;
    }
    if (fullName.trim().length < 2 || institution.trim().length < 2) {
      setErrorMsg('Nama lengkap dan nama instansi/perusahaan wajib diisi.');
      return;
    }
    if (!email.includes('@') || whatsapp.trim().length < 8 || address.trim().length < 5) {
      setErrorMsg('Pastikan email, nomor WhatsApp, dan alamat terisi dengan valid.');
      return;
    }

    setSubmitting(true);
    try {
      const shortCode = invoicePreview.replace('INV-DIGIRA-', '');
      let sessionData: PaymentSessionResponse;

      if (paymentMethod === 'qris' || paymentMethod === 'bank_transfer') {
        sessionData = {
          invoiceCode: invoicePreview,
          amount: activePackage.price,
          gateway: paymentMethod,
          status: 'Menunggu Pembayaran',
          verified: false,
          reference: `${paymentMethod === 'qris' ? 'QRIS' : 'TRF'}-${shortCode}`,
          mode: paymentMethod,
          redirectUrl: null,
        };
      } else {
        let fetchedSession: PaymentSessionResponse | null = null;
        let apiRejected = false;
        try {
          const paymentRes = await fetch('/api/payments/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              invoiceCode: invoicePreview,
              amount: activePackage.price,
              paymentMethod,
              customer: {
                name: fullName.trim(),
                email: email.trim(),
                whatsapp: whatsapp.trim(),
              },
              productName: selectedProduct.name,
              packageName: activePackage.name,
            }),
          });

          const contentType = (paymentRes.headers.get('content-type') || '').toLowerCase();
          if (contentType.includes('application/json')) {
            const parsed = (await paymentRes.json()) as PaymentSessionResponse & {
              error?: string;
            };
            if (!paymentRes.ok) {
              apiRejected = true;
              throw new Error(parsed.error || 'Gagal membuat sesi pembayaran.');
            }
            fetchedSession = parsed;
          }
        } catch (apiErr) {
          if (apiRejected) {
            throw apiErr;
          }
        }

        sessionData = fetchedSession || {
          invoiceCode: invoicePreview,
          amount: activePackage.price,
          gateway: paymentMethod,
          status: 'Menunggu Pembayaran',
          verified: false,
          reference: `${paymentMethod.toUpperCase()}-${shortCode}`,
          mode: 'manual_fallback',
          redirectUrl: null,
        };
      }

      const order = await createOrder({
        invoiceCode: invoicePreview,
        userId: user ? user.uid : 'guest',
        fullName: fullName.trim(),
        institution: institution.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        address: address.trim(),
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        packageName: activePackage.name,
        amount: activePackage.price,
        notes: notes.trim(),
        paymentMethod,
        demoUrl: selectedProduct.demoUrl,
        serviceNotes: `Estimasi pengerjaan ${activePackage.duration}.`,
        paymentReference: sessionData.reference,
      });

      setCreatedOrder(order);
      setPaymentSession(sessionData);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSandboxWebhookVerify = async () => {
    if (!createdOrder) return;
    setVerifyingSandbox(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/payments/sandbox-webhook-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceCode: createdOrder.invoiceCode }),
      });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Simulasi webhook server tidak tersedia di hosting statis. Silakan konfirmasi pembayaran melalui WhatsApp Admin.'
        );
      }
      const data = (await res.json()) as PaymentSessionResponse & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Verifikasi webhook gagal.');

      // Poll authoritative server status endpoint
      const statusRes = await fetch(`/api/payments/status/${createdOrder.invoiceCode}`);
      const statusType = (statusRes.headers.get('content-type') || '').toLowerCase();
      const statusData = statusType.includes('application/json')
        ? ((await statusRes.json()) as PaymentSessionResponse)
        : data;
      setPaymentSession(statusData);

      // If current user is admin, also update Firestore order status immediately
      if (isAdmin && statusData.verified) {
        await updateOrderAdmin(createdOrder.id, {
          paymentStatus: 'Pembayaran Berhasil',
          orderStatus: 'Pembayaran Berhasil',
        });
        setCreatedOrder((prev) =>
          prev
            ? {
                ...prev,
                paymentStatus: 'Pembayaran Berhasil',
                orderStatus: 'Pembayaran Berhasil',
              }
            : prev
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memverifikasi pembayaran.');
    } finally {
      setVerifyingSandbox(false);
    }
  };

  // Post-Checkout Invoice & Payment Verification View
  if (createdOrder && paymentSession) {
    const isVerified = paymentSession.verified || createdOrder.paymentStatus === 'Pembayaran Berhasil';
    const waConfirmText = encodeURIComponent(
      `Halo Admin DIGIRA, saya telah membuat pesanan ${createdOrder.invoiceCode} untuk ${createdOrder.productName} (${createdOrder.packageName}) senilai ${formatRupiah(createdOrder.amount)}.`
    );

    return (
      <main className="py-12 lg:py-16 bg-slate-50 min-h-screen">
        <SeoHead
          title={`Invoice ${createdOrder.invoiceCode} | Checkout DIGIRA`}
          description="Selesaikan pembayaran pesanan website DIGIRA Anda melalui gateway resmi."
          canonicalPath="/checkout"
        />
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold text-blue-700 mb-1">
                  Invoice Resmi DIGIRA
                </p>
                <h1 className="font-mono text-2xl font-bold text-slate-900">
                  {createdOrder.invoiceCode}
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Referensi Gateway: <span className="font-mono">{paymentSession.reference}</span>
                </p>
              </div>
              <div className="text-right">
                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg ${
                    isVerified
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {isVerified ? 'Pembayaran Terverifikasi Server' : 'Menunggu Pembayaran'}
                  </span>
                </div>
                <div className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-2">
                  {formatRupiah(createdOrder.amount)}
                </div>
              </div>
            </div>

            {/* Order Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-xs text-slate-500 mb-1">Pemesan</div>
                <div className="font-bold text-slate-900">{createdOrder.fullName}</div>
                <div className="text-slate-600">{createdOrder.institution}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {createdOrder.email} &middot; {createdOrder.whatsapp}
                </div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-xs text-slate-500 mb-1">Produk &amp; Paket</div>
                <div className="font-bold text-slate-900">{createdOrder.productName}</div>
                <div className="text-slate-600">{createdOrder.packageName}</div>
                <div className="text-xs text-slate-500 mt-1">
                  Metode:{' '}
                  {paymentSession.gateway === 'midtrans'
                    ? 'Midtrans Payment Gateway'
                    : paymentSession.gateway === 'xendit'
                      ? 'Xendit Payment Gateway'
                      : paymentSession.gateway === 'qris'
                        ? 'QRIS (Scan QR)'
                        : 'Transfer Bank Manual'}
                </div>
              </div>
            </div>

            {/* Gateway Action Panel */}
            {!isVerified && (
              <div className="p-5 border border-blue-200 bg-blue-50/60 rounded-xl space-y-4">
                {paymentSession.redirectUrl ? (
                  <>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Lanjutkan Pembayaran ke Gateway Resmi
                    </h2>
                    <p className="text-sm text-slate-600">
                      Klik tombol di bawah untuk membuka halaman pembayaran terenkripsi. Status
                      pesanan akan terverifikasi otomatis oleh webhook server setelah pembayaran sukses.
                    </p>
                    <a
                      href={sanitizeHttpUrl(paymentSession.redirectUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-lg"
                    >
                      <span>Bayar Sekarang di Gateway</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </>
                ) : paymentSession.gateway === 'qris' ? (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-bold text-slate-900">
                          Instruksi Pembayaran QRIS
                        </h2>
                        <p className="text-sm text-slate-600 mt-1">
                          Pindai kode QRIS berikut menggunakan aplikasi e-wallet (GoPay, OVO, DANA,
                          ShopeePay) atau mobile banking (BCA, Mandiri, BRI, BNI, BSI) sejumlah{' '}
                          <strong className="font-mono text-slate-900">
                            {formatRupiah(createdOrder.amount)}
                          </strong>
                          .
                        </p>
                      </div>
                    </div>

                    {siteSettings.qrisImageUrl && !qrisImgFailed ? (
                      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row items-center gap-6">
                        <div className="p-3 bg-white border border-slate-200 rounded-xl shrink-0">
                          <img
                            src={sanitizeHttpUrl(siteSettings.qrisImageUrl)}
                            alt={`Kode QRIS ${siteSettings.qrisMerchantName || siteSettings.brandName}`}
                            referrerPolicy="no-referrer"
                            onError={() => setQrisImgFailed(true)}
                            className="w-52 h-52 object-contain"
                          />
                        </div>
                        <div className="space-y-3 text-sm text-slate-600">
                          <div>
                            <div className="text-xs text-slate-500">Merchant / Penerima</div>
                            <div className="font-display text-base font-bold text-slate-900">
                              {siteSettings.qrisMerchantName || siteSettings.brandName}
                            </div>
                            {siteSettings.qrisNmid && (
                              <div className="font-mono text-xs text-slate-500 mt-0.5">
                                NMID: {siteSettings.qrisNmid}
                              </div>
                            )}
                          </div>
                          <p className="text-xs leading-relaxed text-slate-600">
                            Setelah pembayaran berhasil, klik tombol{' '}
                            <strong>Konfirmasi via WhatsApp</strong> di bawah agar pesanan Anda
                            segera diproses oleh tim admin.
                          </p>
                          <a
                            href={sanitizeHttpUrl(siteSettings.qrisImageUrl)}
                            download={`qris-${createdOrder.invoiceCode}.png`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Unduh Gambar QRIS</span>
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 bg-white border border-slate-200 rounded-lg text-sm text-slate-600">
                        Kode QRIS sedang disiapkan oleh admin. Silakan klik tombol{' '}
                        <strong>Konfirmasi via WhatsApp</strong> di bawah untuk mendapatkan kode
                        QRIS aktif beserta panduan pembayaran.
                      </div>
                    )}
                  </>
                ) : paymentSession.gateway === 'bank_transfer' ? (
                  <>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Instruksi Transfer Bank Manual
                    </h2>
                    <p className="text-sm text-slate-600">
                      Silakan transfer sesuai nominal invoice ke salah satu rekening resmi berikut,
                      lalu kirim bukti transfer ke WhatsApp Admin:
                    </p>
                    {siteSettings.bankAccounts.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {siteSettings.bankAccounts.map((acc) => {
                          const isCopied = copiedAccount === acc.accountNumber;
                          return (
                            <div
                              key={`${acc.bankName}-${acc.accountNumber}`}
                              className="p-3.5 bg-white border border-slate-200 rounded-lg flex items-start justify-between gap-3"
                            >
                              <div>
                                <div className="text-xs font-semibold text-blue-700">
                                  {acc.bankName}
                                </div>
                                <div className="font-mono text-base font-bold text-slate-900 mt-0.5">
                                  {acc.accountNumber}
                                </div>
                                <div className="text-xs text-slate-500">
                                  a.n. {acc.accountHolder}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  void navigator.clipboard?.writeText(acc.accountNumber);
                                  setCopiedAccount(acc.accountNumber);
                                  setTimeout(() => setCopiedAccount(null), 2000);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md shrink-0"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                    <span>Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" />
                                    <span>Salin</span>
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-4 bg-white border border-slate-200 rounded-lg text-sm text-slate-600">
                        Hubungi Admin melalui WhatsApp di bawah untuk mendapatkan nomor rekening
                        tujuan transfer.
                      </div>
                    )}
                  </>
                ) : paymentSession.mode === 'manual_fallback' ? (
                  <>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Pesanan Tercatat &mdash; Selesaikan Pembayaran
                    </h2>
                    <p className="text-sm text-slate-600">
                      Payment gateway otomatis ({paymentSession.gateway.toUpperCase()}) belum aktif
                      di server ini. Pesanan Anda sudah berhasil disimpan dengan nomor invoice{' '}
                      <strong className="font-mono text-slate-900">
                        {createdOrder.invoiceCode}
                      </strong>
                      . Silakan selesaikan pembayaran via QRIS / Transfer Bank di bawah atau klik{' '}
                      <strong>Konfirmasi via WhatsApp</strong> agar admin segera mengirimkan tautan
                      pembayaran.
                    </p>
                    {siteSettings.bankAccounts.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {siteSettings.bankAccounts.map((acc) => {
                          const isCopied = copiedAccount === acc.accountNumber;
                          return (
                            <div
                              key={`${acc.bankName}-${acc.accountNumber}`}
                              className="p-3.5 bg-white border border-slate-200 rounded-lg flex items-start justify-between gap-3"
                            >
                              <div>
                                <div className="text-xs font-semibold text-blue-700">
                                  {acc.bankName}
                                </div>
                                <div className="font-mono text-base font-bold text-slate-900 mt-0.5">
                                  {acc.accountNumber}
                                </div>
                                <div className="text-xs text-slate-500">
                                  a.n. {acc.accountHolder}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  void navigator.clipboard?.writeText(acc.accountNumber);
                                  setCopiedAccount(acc.accountNumber);
                                  setTimeout(() => setCopiedAccount(null), 2000);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md shrink-0"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                    <span>Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" />
                                    <span>Salin</span>
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {siteSettings.qrisImageUrl && !qrisImgFailed && (
                      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4">
                        <img
                          src={sanitizeHttpUrl(siteSettings.qrisImageUrl)}
                          alt={`Kode QRIS ${siteSettings.qrisMerchantName || siteSettings.brandName}`}
                          referrerPolicy="no-referrer"
                          onError={() => setQrisImgFailed(true)}
                          className="w-36 h-36 object-contain border border-slate-200 rounded-lg p-1.5"
                        />
                        <div className="text-xs text-slate-600 space-y-1">
                          <div className="font-bold text-sm text-slate-900">
                            Scan QRIS &middot; {siteSettings.qrisMerchantName || siteSettings.brandName}
                          </div>
                          {siteSettings.qrisNmid && (
                            <div className="font-mono text-slate-500">
                              NMID: {siteSettings.qrisNmid}
                            </div>
                          )}
                          <p>
                            Setelah transfer atau scan QRIS, kirim bukti pembayaran melalui tombol
                            WhatsApp di bawah.
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      <Lock className="h-5 w-5 text-blue-700 mt-0.5 shrink-0" />
                      <div>
                        <h2 className="font-display text-base font-bold text-slate-900">
                          Mode Sandbox Preview Gateway ({paymentSession.gateway.toUpperCase()})
                        </h2>
                        <p className="text-sm text-slate-600 mt-1">
                          Kunci API produksi Midtrans/Xendit belum diatur di environment server. Anda
                          dapat menguji alur verifikasi webhook bertanda tangan SHA-512 di server
                          menggunakan tombol simulasi di bawah ini.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={verifyingSandbox}
                      onClick={handleSandboxWebhookVerify}
                      className="px-5 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg"
                    >
                      {verifyingSandbox
                        ? 'Memverifikasi Signature Webhook...'
                        : 'Simulasikan Pembayaran & Verifikasi Webhook Server'}
                    </button>
                  </>
                )}
              </div>
            )}

            {isVerified && (
              <div className="p-5 border border-emerald-200 bg-emerald-50 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                  <ShieldCheck className="h-5 w-5" />
                  <span>Pembayaran Berhasil Diverifikasi oleh Webhook Server</span>
                </div>
                {paymentSession.verificationSignature && (
                  <p className="text-xs font-mono text-emerald-700 break-all">
                    Signature Proof: {paymentSession.verificationSignature}
                  </p>
                )}
                <p className="text-xs text-emerald-800">
                  Tim DIGIRA telah menerima pesanan Anda dan segera memulai proses pengerjaan.
                </p>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                {errorMsg}
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  <Printer className="h-4 w-4" />
                  <span>Cetak Invoice</span>
                </button>
                <a
                  href={`https://wa.me/${siteSettings.whatsapp.replace(/\D/g, '')}?text=${waConfirmText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
                >
                  Konfirmasi via WhatsApp
                </a>
              </div>
              {user ? (
                <button
                  type="button"
                  onClick={() => onNavigate('/dashboard')}
                  className="px-5 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  Pantau di Dashboard Pelanggan
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('/katalog')}
                  className="px-5 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  Kembali ke Katalog
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <SeoHead
        title="Checkout & Pemesanan Website | DIGIRA"
        description="Lengkapi data pemesanan dan selesaikan pembayaran website Anda secara aman melalui Midtrans, Xendit, atau Transfer Bank di DIGIRA."
        canonicalPath="/checkout"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold text-blue-700 tracking-wide mb-1">
            Sistem Pemesanan Resmi
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Checkout Pemesanan Website
          </h1>
        </div>

        {!user && (
          <div className="mb-8 bg-blue-50/70 border border-blue-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Pemesanan Langsung Tanpa Wajib Login
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Isi data pemesanan di bawah dan selesaikan pembayaran secara langsung. Masuk dengan Google hanya bersifat opsional bila ingin menyimpan riwayat di Dashboard Pelanggan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={signingIn}
              className="px-4 py-2 text-xs font-semibold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded-lg whitespace-nowrap shrink-0"
            >
              {signingIn ? 'Menghubungkan...' : 'Masuk Google (Opsional)'}
            </button>
          </div>
        )}

        <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Data Pemesanan */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
              1. Data Pemesan &amp; Instansi
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Ahmad Fauzan"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Instansi / Perusahaan *
                </label>
                <input
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Contoh: SMAN 1 Nusantara / PT Maju Jaya"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Aktif *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@instansi.sch.id"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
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
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Alamat Lengkap Instansi / Perusahaan *
              </label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Jalan, Kecamatan, Kota/Kabupaten, Provinsi"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <h2 className="font-display text-lg font-bold text-slate-900 pt-2 pb-3 border-b border-slate-100">
              2. Pilihan Produk &amp; Paket Layanan
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Produk Dipilih
                </label>
                <select
                  value={selectedProduct?.id || ''}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  {activeProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.category})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Paket Layanan
                </label>
                <select
                  value={activePackage?.name || ''}
                  onChange={(e) => setSelectedPackageName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  {packages.map((pkg) => (
                    <option key={pkg.name} value={pkg.name}>
                      {pkg.name} — {formatRupiah(pkg.price)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Catatan Tambahan (Opsional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Nama domain yang diinginkan, warna identitas instansi, atau permintaan fitur khusus..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <h2 className="font-display text-lg font-bold text-slate-900 pt-2 pb-3 border-b border-slate-100">
              3. Metode Pembayaran Aman
            </h2>

            <div className="space-y-3">
              {siteSettings.enableMidtrans && (
                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                    paymentMethod === 'midtrans'
                      ? 'border-blue-700 bg-blue-50/60'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="midtrans"
                    checked={paymentMethod === 'midtrans'}
                    onChange={() => setPaymentMethod('midtrans')}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <CreditCard className="h-4 w-4 text-blue-700" />
                      <span>Midtrans Payment Gateway</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Virtual Account (BCA, BNI, BRI, Mandiri), QRIS, GoPay, dan E-Wallet dengan verifikasi webhook otomatis.
                    </p>
                  </div>
                </label>
              )}

              {siteSettings.enableXendit && (
                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                    paymentMethod === 'xendit'
                      ? 'border-blue-700 bg-blue-50/60'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="xendit"
                    checked={paymentMethod === 'xendit'}
                    onChange={() => setPaymentMethod('xendit')}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Building2 className="h-4 w-4 text-blue-700" />
                      <span>Xendit Invoice &amp; VA</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Pembayaran instan melalui VA Bank, OVO, DANA, LinkAja, dan gerai ritel terverifikasi server.
                    </p>
                  </div>
                </label>
              )}

              {siteSettings.enableQris !== false && (
                <div
                  className={`rounded-xl border transition-colors ${
                    paymentMethod === 'qris'
                      ? 'border-blue-700 bg-blue-50/60'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <label className="flex items-start gap-3 p-4 cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="qris"
                      checked={paymentMethod === 'qris'}
                      onChange={() => setPaymentMethod('qris')}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <QrCode className="h-4 w-4 text-blue-700" />
                        <span>QRIS (Scan QR Semua Bank &amp; E-Wallet)</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Bayar praktis dengan memindai kode QRIS melalui GoPay, OVO, DANA, ShopeePay,
                        atau aplikasi mobile banking mana saja.
                      </p>
                    </div>
                  </label>

                  {paymentMethod === 'qris' && (
                    <div className="px-4 pb-4 pt-1">
                      {siteSettings.qrisImageUrl && !qrisImgFailed ? (
                        <div className="bg-white border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4">
                          <div className="p-2 bg-white border border-slate-200 rounded-lg shrink-0">
                            <img
                              src={sanitizeHttpUrl(siteSettings.qrisImageUrl)}
                              alt={`Kode QRIS ${siteSettings.qrisMerchantName || siteSettings.brandName}`}
                              referrerPolicy="no-referrer"
                              onError={() => setQrisImgFailed(true)}
                              className="w-40 h-40 object-contain"
                            />
                          </div>
                          <div className="space-y-2 text-xs text-slate-600">
                            <div>
                              <div className="text-slate-500">Merchant / Penerima</div>
                              <div className="font-display text-sm font-bold text-slate-900">
                                {siteSettings.qrisMerchantName || siteSettings.brandName}
                              </div>
                              {siteSettings.qrisNmid && (
                                <div className="font-mono text-slate-500 mt-0.5">
                                  NMID: {siteSettings.qrisNmid}
                                </div>
                              )}
                            </div>
                            <p className="leading-relaxed">
                              Scan barcode QRIS di samping sesuai nominal{' '}
                              <strong className="font-mono text-slate-900">
                                {formatRupiah(activePackage?.price || 0)}
                              </strong>
                              , lalu klik <strong>CHECKOUT &amp; BAYAR SEKARANG</strong> untuk
                              membuat invoice &amp; konfirmasi via WhatsApp.
                            </p>
                            <a
                              href={sanitizeHttpUrl(siteSettings.qrisImageUrl)}
                              download={`qris-${invoicePreview}.png`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>Unduh Barcode QRIS</span>
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 leading-relaxed">
                          Barcode QRIS belum diunggah oleh admin di{' '}
                          <strong>Admin &rarr; Pengaturan Website</strong>. Anda tetap bisa klik{' '}
                          <strong>CHECKOUT &amp; BAYAR SEKARANG</strong> lalu konfirmasi via
                          WhatsApp untuk mendapatkan kode QRIS aktif.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {siteSettings.enableBankTransfer && (
                <div
                  className={`rounded-xl border transition-colors ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-blue-700 bg-blue-50/60'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <label className="flex items-start gap-3 p-4 cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bank_transfer"
                      checked={paymentMethod === 'bank_transfer'}
                      onChange={() => setPaymentMethod('bank_transfer')}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <Landmark className="h-4 w-4 text-blue-700" />
                        <span>Transfer Bank Manual</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {siteSettings.bankAccounts.length > 0
                          ? `Transfer langsung ke rekening (${siteSettings.bankAccounts
                              .map((b) => b.bankName)
                              .join(' / ')}) dengan konfirmasi tim admin.`
                          : 'Transfer langsung ke rekening resmi DIGIRA dengan konfirmasi tim admin.'}
                      </p>
                    </div>
                  </label>

                  {paymentMethod === 'bank_transfer' && (
                    <div className="px-4 pb-4 pt-1 space-y-2.5">
                      {siteSettings.bankAccounts.length > 0 ? (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {siteSettings.bankAccounts.map((acc) => {
                              const isCopied = copiedAccount === acc.accountNumber;
                              return (
                                <div
                                  key={`${acc.bankName}-${acc.accountNumber}`}
                                  className="p-3 bg-white border border-blue-200 rounded-lg flex items-start justify-between gap-2.5"
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-blue-700">
                                      {acc.bankName}
                                    </div>
                                    <div className="font-mono text-sm font-bold text-slate-900 mt-0.5 break-all">
                                      {acc.accountNumber}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                      a.n. {acc.accountHolder}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void navigator.clipboard?.writeText(acc.accountNumber);
                                      setCopiedAccount(acc.accountNumber);
                                      setTimeout(() => setCopiedAccount(null), 2000);
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md shrink-0"
                                  >
                                    {isCopied ? (
                                      <>
                                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                                        <span>Tersalin</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        <span>Salin</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                          <p className="text-[11px] text-slate-600">
                            Transfer sejumlah{' '}
                            <strong className="font-mono text-slate-900">
                              {formatRupiah(activePackage?.price || 0)}
                            </strong>
                            , lalu klik <strong>CHECKOUT &amp; BAYAR SEKARANG</strong> untuk
                            membuat invoice dan mengirim bukti transfer via WhatsApp Admin.
                          </p>
                        </>
                      ) : (
                        <div className="bg-white border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 leading-relaxed">
                          Nomor rekening belum diatur oleh admin di{' '}
                          <strong>Admin &rarr; Pengaturan Website</strong>. Silakan lanjutkan klik{' '}
                          <strong>CHECKOUT &amp; BAYAR SEKARANG</strong> dan konfirmasi melalui
                          WhatsApp.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Ringkasan Pesanan */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
              Ringkasan Pesanan
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Kode Invoice</span>
                <span className="font-mono font-semibold text-slate-900">{invoicePreview}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Produk</span>
                <span className="font-semibold text-slate-900 text-right">
                  {selectedProduct?.name || '-'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Paket</span>
                <span className="font-medium text-slate-800">{activePackage?.name || '-'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Estimasi Selesai</span>
                <span className="font-medium text-slate-800">{activePackage?.duration || '-'}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-700">Total Pembayaran</span>
              <span className="font-mono tabular-nums text-2xl font-bold text-blue-700">
                {formatRupiah(activePackage?.price || 0)}
              </span>
            </div>

            {errorMsg && (
              <div className="p-3.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-xl transition-colors"
            >
              {submitting ? 'Membuat Invoice & Sesi...' : 'CHECKOUT & BAYAR SEKARANG'}
            </button>

            <div className="flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed pt-1">
              <ShieldCheck className="h-4 w-4 text-blue-700 mt-0.5 shrink-0" />
              <span>
                Transaksi dilindungi enkripsi HTTPS, validasi signature webhook di server, dan tidak
                menyimpan data kartu pembayaran Anda.
              </span>
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}
