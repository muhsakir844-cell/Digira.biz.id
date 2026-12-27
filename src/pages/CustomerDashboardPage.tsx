import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  LogOut,
  MessageCircle,
  Printer,
  RefreshCw,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDigiraData } from '../context/DigiraDataContext';
import { formatRupiah, formatTimestamp, sanitizeHttpUrl } from '../lib/firebase';
import type { Order } from '../types/digira';
import { SeoHead } from '../components/SeoHead';

interface CustomerDashboardPageProps {
  onNavigate: (path: string) => void;
  onOpenAuthModal: () => void;
}

const ORDER_STEPS = [
  'Menunggu Pembayaran',
  'Pembayaran Berhasil',
  'Sedang Diproses',
  'Dalam Pengerjaan',
  'Menunggu Revisi',
  'Selesai',
];

export function CustomerDashboardPage({
  onNavigate,
  onOpenAuthModal,
}: CustomerDashboardPageProps) {
  const { user, authReady, profile, privateInfo, updateCustomerInfo, logout } = useAuth();
  const { orders, loadingOrders, refreshOrders, cancelOwnOrder, siteSettings } = useDigiraData();

  const [tab, setTab] = useState<'orders' | 'profile'>('orders');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [serverVerifyInfo, setServerVerifyInfo] = useState<Record<string, boolean>>({});

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setFullName(privateInfo?.fullName || profile?.displayName || '');
    setInstitution(privateInfo?.institution || '');
    setWhatsapp(privateInfo?.whatsapp || '');
    setAddress(privateInfo?.address || '');
  }, [privateInfo, profile]);

  useEffect(() => {
    if (orders.length > 0 && !selectedOrder) {
      setSelectedOrder(orders[0]);
    }
  }, [orders, selectedOrder]);

  const checkServerPayment = async (invoiceCode: string) => {
    try {
      const res = await fetch(`/api/payments/status/${invoiceCode}`);
      const data = (await res.json()) as { verified?: boolean };
      if (data.verified) {
        setServerVerifyInfo((prev) => ({ ...prev, [invoiceCode]: true }));
      }
    } catch {
      // Ignore network failure
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      await updateCustomerInfo({ fullName, institution, whatsapp, address });
      setProfileSaved(true);
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return (
      <main className="py-20 bg-slate-50 min-h-[70vh] flex items-center justify-center">
        <div className="text-sm text-slate-500">Memuat akun pelanggan...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="py-20 bg-slate-50 min-h-[70vh]">
        <SeoHead
          title="Dashboard Pelanggan | DIGIRA"
          description="Masuk ke akun pelanggan DIGIRA untuk melihat riwayat pesanan, invoice, dan progres pembuatan website Anda."
          canonicalPath="/dashboard"
        />
        <div className="max-w-md mx-auto px-4 bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <UserIcon className="h-10 w-10 text-blue-700 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
            Dashboard Pelanggan DIGIRA
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Masuk untuk melihat riwayat transaksi, status pembayaran, progres pengerjaan website,
            serta tautan demo revisi Anda.
          </p>
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="w-full py-3 px-5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-xl"
          >
            Login / Registrasi Akun
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="py-10 lg:py-14 bg-slate-50 min-h-screen">
      <SeoHead
        title="Dashboard Pelanggan | DIGIRA"
        description="Pantau status pesanan, invoice, dan progres website Anda di DIGIRA."
        canonicalPath="/dashboard"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top User Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div>
            <p className="text-xs font-semibold text-blue-700 mb-1">Akun Pelanggan DIGIRA</p>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Halo, {privateInfo?.fullName || user.displayName}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg ${
                tab === 'orders'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Riwayat Pesanan ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('profile')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg ${
                tab === 'profile'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Profil Pelanggan
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {tab === 'profile' ? (
          <div className="max-w-2xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-5">
              Profil &amp; Data Instansi Pelanggan
            </h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Instansi / Perusahaan
                  </label>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Terdaftar
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user.email || ''}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 text-slate-500 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Alamat
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              {profileSaved && (
                <div className="p-3 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg">
                  Profil berhasil diperbarui.
                </div>
              )}
              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
              >
                {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
              </button>
            </form>
          </div>
        ) : orders.length === 0 && !loadingOrders ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <FileText className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
              Belum Ada Riwayat Pesanan
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Pilih produk website di katalog DIGIRA dan selesaikan checkout untuk memulai proyek Anda.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/katalog')}
              className="px-5 py-2.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-lg"
            >
              Jelajahi Katalog Website
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Order List */}
            <div className="lg:col-span-5 space-y-3 no-print">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Daftar Pesanan Anda
                </h2>
                <button
                  type="button"
                  onClick={() => void refreshOrders()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Muat Ulang</span>
                </button>
              </div>
              {orders.map((ord) => {
                const active = selectedOrder?.id === ord.id;
                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => {
                      setSelectedOrder(ord);
                      void checkServerPayment(ord.invoiceCode);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      active
                        ? 'bg-white border-blue-700 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-blue-700">
                        {ord.invoiceCode}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">
                        {ord.orderStatus}
                      </span>
                    </div>
                    <div className="font-display text-sm font-bold text-slate-900 truncate">
                      {ord.productName}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mt-2">
                      <span>{ord.packageName}</span>
                      <span className="font-mono tabular-nums font-bold text-slate-900">
                        {formatRupiah(ord.amount)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Detail Invoice & Progress */}
            {selectedOrder && (
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <div className="text-xs text-slate-500 mb-1">Detail Invoice</div>
                    <h2 className="font-mono text-xl font-bold text-slate-900">
                      {selectedOrder.invoiceCode}
                    </h2>
                    <div className="text-xs text-slate-500 mt-1">
                      Dibuat: {formatTimestamp(selectedOrder.createdAt)} &middot;{' '}
                      {selectedOrder.institution}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono tabular-nums text-2xl font-bold text-slate-900">
                      {formatRupiah(selectedOrder.amount)}
                    </div>
                    <div className="text-xs font-semibold text-blue-700 mt-1">
                      Pembayaran:{' '}
                      {serverVerifyInfo[selectedOrder.invoiceCode]
                        ? 'Terverifikasi Webhook Server'
                        : selectedOrder.paymentStatus}
                    </div>
                  </div>
                </div>

                {/* Progress Tracker */}
                {selectedOrder.orderStatus !== 'Dibatalkan' && (
                  <div>
                    <div className="text-xs font-semibold text-slate-700 mb-3">
                      Status Pengerjaan Proyek
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {ORDER_STEPS.map((step, idx) => {
                        const currentIdx = ORDER_STEPS.indexOf(selectedOrder.orderStatus);
                        const reached = idx <= currentIdx;
                        return (
                          <div
                            key={step}
                            className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                              reached
                                ? 'bg-blue-50 border-blue-200 text-blue-900 font-semibold'
                                : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                          >
                            <CheckCircle2
                              className={`h-3.5 w-3.5 shrink-0 ${
                                reached ? 'text-blue-700' : 'text-slate-300'
                              }`}
                            />
                            <span className="truncate">{step}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Product & Service Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="text-xs text-slate-500 mb-1">Produk &amp; Paket</div>
                    <div className="font-bold text-slate-900">{selectedOrder.productName}</div>
                    <div className="text-slate-600">{selectedOrder.packageName}</div>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="text-xs text-slate-500 mb-1">Informasi Layanan</div>
                    <div className="text-slate-700">
                      {selectedOrder.serviceNotes || 'Menunggu konfirmasi tim teknis DIGIRA.'}
                    </div>
                  </div>
                </div>

                {selectedOrder.demoUrl && (
                  <div className="p-4 border border-blue-200 bg-blue-50/60 rounded-xl flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-blue-800">
                        Link Demo Website Anda
                      </div>
                      <div className="text-xs text-slate-600 font-mono truncate max-w-xs sm:max-w-md">
                        {selectedOrder.demoUrl}
                      </div>
                    </div>
                    <a
                      href={sanitizeHttpUrl(selectedOrder.demoUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shrink-0"
                    >
                      <span>Buka Demo</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}

                {/* Actions */}
                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 no-print">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Cetak Invoice</span>
                    </button>
                    <a
                      href={`https://wa.me/${siteSettings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                        `Halo Admin DIGIRA, saya ingin konsultasi pesanan ${selectedOrder.invoiceCode} (${selectedOrder.productName}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Konsultasi WhatsApp</span>
                    </a>
                  </div>

                  {selectedOrder.orderStatus === 'Menunggu Pembayaran' && (
                    <button
                      type="button"
                      onClick={() => void cancelOwnOrder(selectedOrder.id)}
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Batalkan Pesanan
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
