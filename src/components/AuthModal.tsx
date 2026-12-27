import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './BrandMark';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const { signInWithGoogle, signingIn, authError } = useAuth();

  if (!open) return null;

  const handleGoogleLogin = async () => {
    const loggedUser = await signInWithGoogle();
    if (loggedUser) {
      onClose();
      if (onSuccess) onSuccess();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 sm:p-8 relative shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog masuk"
          className="p-2 text-slate-400 hover:text-slate-700 rounded-lg absolute top-4 right-4"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6">
          <BrandMark />
        </div>

        <h2 id="auth-modal-title" className="font-display text-2xl font-bold text-slate-900 mb-2">
          Masuk atau Daftar Akun DIGIRA
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed mb-6">
          Gunakan akun Google Anda untuk registrasi otomatis, memesan website, mengunduh invoice,
          dan memantau progres pengerjaan secara real-time.
        </p>

        {authError && (
          <div className="mb-4 p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {authError}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={signingIn}
          className="w-full py-3 px-4 flex items-center justify-center gap-3 text-sm font-bold text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>{signingIn ? 'Menghubungkan...' : 'Lanjutkan dengan Google'}</span>
        </button>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-blue-700 mt-0.5 shrink-0" />
          <span>
            Autentikasi terenkripsi melalui Firebase Auth. Data profil dan pesanan Anda terlindungi.
          </span>
        </div>
      </div>
    </div>
  );
}
