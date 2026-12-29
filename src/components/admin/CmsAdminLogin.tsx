import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  authFetch,
  logOut,
  setCustomAdminToken,
  signInWithGoogle,
} from '../../lib/firebase';
import { ADMIN_LOGIN_VISUAL } from '../../utils/assets';
import { LanguageSwitchButton, useLanguage } from '../../i18n/LanguageContext';
import { SmartImage } from '../site/SmartImage';

import { isValidAppRole, normalizeRole, type AppRole } from '../../lib/rbac';

export interface AdminUserInfo {
  id?: number;
  uid: string;
  email: string;
  username?: string | null;
  name: string;
  role: AppRole;
}

export interface AdminLoginMeta {
  sessionExpiresAt?: number | null;
  editorCanPublishNews?: boolean;
}

interface CmsAdminLoginProps {
  brandName: string;
  logoUrl: string;
  heroImageUrl: string;
  sessionExpiredNotice?: boolean;
  onLoginSuccess: (user: AdminUserInfo, meta?: AdminLoginMeta) => void;
  onBackHome: () => void;
}

type LoginMode = 'password' | 'google' | 'forgot';

export function CmsAdminLogin({
  brandName,
  logoUrl,
  heroImageUrl,
  sessionExpiredNotice = false,
  onLoginSuccess,
  onBackHome,
}: CmsAdminLoginProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<LoginMode>('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Username + Password state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password state
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetNote, setResetNote] = useState('');

  const displayVisual = heroImageUrl || ADMIN_LOGIN_VISUAL;

  const handleGoogleSignIn = async () => {
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      await signInWithGoogle();
      const res = await authFetch('/api/auth/me');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t('Gagal memverifikasi akun.', 'Failed to verify account.'));
      }
      const normalizedRole = normalizeRole(data.user?.role);
      if (!isValidAppRole(normalizedRole)) {
        await logOut();
        throw new Error(
          t(
            'Akun Google Anda tidak memiliki izin akses dashboard ini.',
            'Your Google account does not have access to this dashboard.'
          )
        );
      }
      onLoginSuccess(
        { ...data.user, role: normalizedRole },
        {
          sessionExpiresAt: typeof data.sessionExpiresAt === 'number' ? data.sessionExpiresAt : null,
          editorCanPublishNews: data.editorCanPublishNews !== false,
        }
      );
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setError(
          t('Jendela login ditutup sebelum proses selesai.', 'Login popup was closed before completing.')
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : t('Login gagal. Pastikan pop-up browser diizinkan.', 'Sign in failed. Ensure pop-ups are allowed.')
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!username.trim() || !password) {
      setError(t('Username dan password wajib diisi.', 'Username and password are required.'));
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/password-login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t('Username atau password tidak valid.', 'Invalid username or password.'));
      }
      setCustomAdminToken(data.token);
      const normalizedRole = normalizeRole(data.user?.role);
      onLoginSuccess(
        { ...data.user, role: normalizedRole },
        {
          sessionExpiresAt: typeof data.sessionExpiresAt === 'number' ? data.sessionExpiresAt : null,
          editorCanPublishNews: data.editorCanPublishNews !== false,
        }
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Gagal masuk menggunakan username dan password.', 'Failed to sign in.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!resetIdentifier.trim()) {
      setError(t('Masukkan username atau email akun Anda.', 'Enter your username or email.'));
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: resetIdentifier.trim().toLowerCase(),
          note: resetNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t('Gagal mengirim permintaan reset password.', 'Failed to submit reset request.'));
      }
      setSuccessMsg(
        data.message ||
          t(
            'Permintaan reset password sudah dikirim ke Administrator.',
            'Your password reset request has been sent to the Administrator.'
          )
      );
      setResetIdentifier('');
      setResetNote('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Terjadi kendala saat mengirim permintaan.', 'Failed to submit request.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FFFFFF]">
      {/* Left Bright Corporate Panel with Uncropped Black Emblem Visual */}
      <div className="hidden lg:flex lg:col-span-6 bg-[#F3F4F6] border-r border-[#E5E7EB] flex-col justify-between p-12">
        <div className="inline-flex items-center bg-black rounded-lg px-3 py-2 h-12 w-fit">
          <SmartImage
            src={logoUrl}
            alt={`Logo ${brandName}`}
            className="h-full w-auto max-w-[200px] object-contain"
            loading="eager"
          />
        </div>

        <div className="my-8 rounded-2xl overflow-hidden border border-[#252525]/10 shadow-lg bg-black aspect-[4/3] flex items-center justify-center p-6">
          <SmartImage
            src={displayVisual}
            alt={`Identitas ${brandName}`}
            loading="eager"
            className="w-full h-full object-contain"
          />
        </div>

        <div className="max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920] mb-2">
            Corporate Mobility CMS
          </p>
          <h2 className="font-display font-bold text-2xl text-[#252525] leading-snug text-balance">
            {t(
              'Content Management System untuk Pengelolaan Website Terpusat',
              'Content Management System for Centralized Website Operations'
            )}
          </h2>
          <p className="mt-2.5 text-sm text-[#777777] leading-relaxed">
            {t(
              'Perbarui katalog kendaraan, berita perusahaan, portofolio klien, ulasan pelanggan, layanan, profil, dan pesan masuk langsung dari satu dashboard.',
              'Update the vehicle catalog, news articles, client portfolio, customer reviews, services, company profile, and inbox messages from one dashboard.'
            )}
          </p>
        </div>
      </div>

      {/* Right Sign-in Panel */}
      <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-12 py-12 bg-[#FFFFFF]">
        <div className="w-full max-w-md mx-auto">
          <div className="mb-8 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#777777] hover:text-[#D71920] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {t('Kembali ke Website', 'Back to Website')}
            </button>
            <LanguageSwitchButton compact />
          </div>

          <div className="inline-flex items-center bg-black rounded-lg px-3 py-2 h-11 mb-6 lg:hidden">
            <SmartImage
              src={logoUrl}
              alt={`Logo ${brandName}`}
              className="h-full w-auto max-w-[180px] object-contain"
              loading="eager"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#D71920] mb-2">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            {t('Portal Administrator', 'Administrator Portal')}
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#252525]">
            {mode === 'forgot'
              ? t('Permintaan Reset Password', 'Password Reset Request')
              : t('Masuk ke Dashboard Admin', 'Sign In to Admin Dashboard')}
          </h1>
          <p className="mt-2.5 text-sm text-[#777777] leading-relaxed">
            {mode === 'forgot'
              ? t(
                  'Kirimkan permintaan reset password Anda kepada Administrator. Administrator akan menetapkan password baru untuk akun Anda.',
                  'Send a password reset request to the Administrator. The Administrator will set a new password for your account.'
                )
              : t(
                  `Masuk menggunakan username dan password atau akun Google terdaftar untuk mengelola ${brandName}.`,
                  `Sign in with your username and password or registered Google account to manage ${brandName}.`
                )}
          </p>

          {sessionExpiredNotice && !error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              {t(
                'Sesi Anda telah berakhir. Silakan login kembali.',
                'Your session has expired. Please sign in again.'
              )}
            </div>
          )}

          {mode !== 'forgot' && (
            <div className="mt-6 grid grid-cols-2 rounded-xl border border-[#E5E7EB] bg-[#F3F4F6] p-1 gap-1">
              <button
                type="button"
                onClick={() => {
                  setMode('password');
                  setError('');
                  setSuccessMsg('');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'password'
                    ? 'bg-white text-[#252525] shadow-xs'
                    : 'text-[#777777] hover:text-[#252525]'
                }`}
              >
                {t('Username & Password', 'Username & Password')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('google');
                  setError('');
                  setSuccessMsg('');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'google'
                    ? 'bg-white text-[#252525] shadow-xs'
                    : 'text-[#777777] hover:text-[#252525]'
                }`}
              >
                {t('Akun Google', 'Google Account')}
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'google' && (
            <div className="mt-6">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-lg bg-[#D71920] hover:bg-[#B8141A] disabled:opacity-60 text-white font-display font-semibold text-sm shadow-xs transition-colors"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                )}
                {loading
                  ? t('Memverifikasi akun...', 'Verifying account...')
                  : t('Masuk dengan Google', 'Sign in with Google')}
              </button>
              <p className="mt-4 text-xs text-[#777777] leading-relaxed">
                {t(
                  'Digunakan oleh Administrator, Editor, atau Viewer yang terdaftar melalui email Google.',
                  'Used by Administrators, Editors, or Viewers registered with a Google email.'
                )}
              </p>
            </div>
          )}

          {mode === 'password' && (
            <form onSubmit={handlePasswordSignIn} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-username"
                  className="block text-xs font-semibold text-[#252525] mb-1.5"
                >
                  Username
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t('Contoh: admin_operasional', 'e.g. ops_admin')}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm text-[#252525] focus:outline-none focus:ring-2 focus:ring-[#D71920]/25 focus:border-[#D71920]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-[#252525]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setResetIdentifier(username);
                      setError('');
                      setSuccessMsg('');
                    }}
                    className="text-xs font-semibold text-[#D71920] hover:text-[#B8141A]"
                  >
                    {t('Lupa Password?', 'Forgot Password?')}
                  </button>
                </div>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-slate-200 text-sm text-[#252525] focus:outline-none focus:ring-2 focus:ring-[#D71920]/25 focus:border-[#D71920]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#252525]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D71920] hover:bg-[#B8141A] disabled:opacity-60 text-white font-display font-semibold text-sm shadow-xs transition-colors"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <KeyRound className="w-4 h-4" aria-hidden="true" />
                )}
                {loading
                  ? t('Memeriksa akun...', 'Signing in...')
                  : t('Masuk ke Dashboard', 'Sign In')}
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reset-identifier"
                  className="block text-xs font-semibold text-[#252525] mb-1.5"
                >
                  {t('Username atau Email Akun', 'Account Username or Email')}
                </label>
                <input
                  id="reset-identifier"
                  type="text"
                  required
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  placeholder={t('Contoh: admin_operasional atau email', 'e.g. ops_admin or email')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#252525] focus:outline-none focus:ring-2 focus:ring-[#D71920]/25 focus:border-[#D71920]"
                />
              </div>

              <div>
                <label
                  htmlFor="reset-note"
                  className="block text-xs font-semibold text-[#252525] mb-1.5"
                >
                  {t('Catatan untuk Administrator (Opsional)', 'Note for Administrator (Optional)')}
                </label>
                <textarea
                  id="reset-note"
                  rows={3}
                  value={resetNote}
                  onChange={(e) => setResetNote(e.target.value)}
                  placeholder={t(
                    'Misal: Mohon reset password akun operasional shift pagi.',
                    'e.g. Please reset password for morning shift account.'
                  )}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#252525] focus:outline-none focus:ring-2 focus:ring-[#D71920]/25 focus:border-[#D71920]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D71920] hover:bg-[#B8141A] disabled:opacity-60 text-white font-display font-semibold text-sm shadow-xs transition-colors"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                {t('Kirim ke Administrator', 'Send to Administrator')}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('password');
                  setError('');
                  setSuccessMsg('');
                }}
                className="w-full text-center text-xs font-semibold text-[#777777] hover:text-[#252525] py-1"
              >
                {t('Kembali ke halaman login', 'Back to sign in')}
              </button>
            </form>
          )}

          <p className="mt-6 text-xs text-[#777777] leading-relaxed">
            {t(
              'Akses dashboard dilindungi autentikasi terverifikasi dan kontrol peran (Administrator, Editor, Viewer) pada server.',
              'Dashboard access is protected by verified server-side authentication and role-based access control (Administrator, Editor, Viewer).'
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
