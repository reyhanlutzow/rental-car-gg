import React, { useState } from 'react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  AlertCircle,
  Globe,
  CheckCircle2,
} from 'lucide-react';
import { Language } from '../types/mobility';
import { GOLDEN_GEMILANG_LOGO } from '../data/mobilityData';

export interface AdminAuthSession {
  email: string;
  name: string;
  role: string;
  loginAt: string;
}

interface CredentialPreset {
  email: string;
  password: string;
  name: string;
  roleId: string;
  roleEn: string;
}

export const ADMIN_CREDENTIAL_PRESETS: CredentialPreset[] = [
  {
    email: 'gegerentcarbekasi@gmail.com',
    password: 'AdminGG2026!',
    name: 'Staff Admin Golden Gemilang',
    roleId: 'Super Admin · PT. Golden Gemilang Transindo',
    roleEn: 'Super Admin · PT. Golden Gemilang Transindo',
  },
  {
    email: 'admin@indorent-aurora.co.id',
    password: 'AdminAurora2026!',
    name: 'Admin Operasional Garasi',
    roleId: 'Manajer Katalog & Armada (Blok E7 No. 1)',
    roleEn: 'Fleet & Catalog Manager',
  },
];

interface AdminLoginPageProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  onLoginSuccess: (session: AdminAuthSession) => void;
  onBackToPublicSite: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  lang,
  onToggleLang,
  onLoginSuccess,
  onBackToPublicSite,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filledNotice, setFilledNotice] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim().toLowerCase();
    const matched = ADMIN_CREDENTIAL_PRESETS.find(
      (cred) =>
        cred.email.toLowerCase() === trimmedEmail && cred.password === password
    );

    if (!matched) {
      setErrorMsg(
        lang === 'id'
          ? 'Email atau kata sandi admin tidak sesuai. Silakan gunakan tombol isi kredensial di bawah.'
          : 'Invalid admin email or password. Please use a quick-fill account below.'
      );
      return;
    }

    const now = new Date();
    const formattedTime = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    onLoginSuccess({
      email: matched.email,
      name: matched.name,
      role: lang === 'id' ? matched.roleId : matched.roleEn,
      loginAt: formattedTime,
    });
  };

  const handleApplyPreset = (preset: CredentialPreset) => {
    setEmail(preset.email);
    setPassword(preset.password);
    setErrorMsg(null);
    setFilledNotice(
      lang === 'id'
        ? `Kredensial ${preset.name} berhasil diisi. Klik "Masuk ke Dashboard Admin" untuk melanjutkan.`
        : `Credentials for ${preset.name} filled. Click "Sign In to Admin Dashboard" to continue.`
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090A0F] text-white selection:bg-red-600 selection:text-white">
      {/* Dedicated Minimal Top Bar for /admin Login */}
      <header className="border-b border-white/10 bg-[#050609]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={GOLDEN_GEMILANG_LOGO}
              alt="Logo Golden Gemilang Rentcar"
              className="w-9 h-9 rounded-lg object-cover border border-red-500/40"
            />
            <div className="flex items-center gap-2.5">
              <span className="font-display font-bold text-sm sm:text-base tracking-tight text-white whitespace-nowrap">
                GOLDEN GEMILANG <span className="text-[#EF4444]">RENTCAR</span>
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-xs text-red-400 whitespace-nowrap">
                /admin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="inline-flex items-center bg-white/5 border border-white/15 rounded-md p-0.5"
              role="group"
              aria-label="Pilih Bahasa / Select Language"
            >
              <Globe className="w-3.5 h-3.5 text-red-400 ml-1.5 mr-1" />
              <button
                type="button"
                onClick={() => onToggleLang('id')}
                className={`px-2 py-0.5 text-xs font-mono font-bold rounded transition-colors cursor-pointer ${
                  lang === 'id'
                    ? 'bg-[#DC2626] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`px-2 py-0.5 text-xs font-mono font-bold rounded transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#DC2626] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={onBackToPublicSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-medium text-slate-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-red-400" />
              <span>
                {lang === 'id' ? 'Ke Website Publik' : 'Back to Public Site'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Login Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          {/* Heading */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-red-600/20 border border-red-500/40 text-red-400 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <p className="text-xs font-mono text-red-400 tracking-wider">
              {lang === 'id'
                ? 'PORTAL INTERNAL PT. GOLDEN GEMILANG TRANSINDO · /ADMIN'
                : 'INTERNAL ADMIN PORTAL · /ADMIN'}
            </p>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
              {lang === 'id'
                ? 'Login Dashboard Admin'
                : 'Admin Dashboard Sign In'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {lang === 'id'
                ? 'Masukkan email dan kata sandi khusus admin untuk mengelola katalog mobil, daftar harga, stok unit, dan artikel berita.'
                : 'Sign in with your dedicated admin email and password to manage vehicle catalog, rental pricing, unit stock, and news.'}
            </p>
          </div>

          {/* Login Card */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#12141D] border border-red-500/30 shadow-2xl space-y-5">
            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {filledNotice && !errorMsg && (
              <div
                role="status"
                className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{filledNotice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email-input"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  {lang === 'id' ? 'Alamat Email Admin' : 'Admin Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-email-input"
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="gegerentcarbekasi@gmail.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090A0F] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password-input"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  {lang === 'id' ? 'Kata Sandi (Password)' : 'Password'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#090A0F] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 transition-colors font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-display font-bold uppercase tracking-wider shadow-lg transition-colors cursor-pointer"
              >
                {lang === 'id'
                  ? 'Masuk ke Dashboard Admin'
                  : 'Sign In to Admin Dashboard'}
              </button>
            </form>

            {/* Quick-Fill Credentials Box */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-semibold">
                  {lang === 'id'
                    ? 'Akun Admin Terdaftar (Klik untuk Isi Otomatis):'
                    : 'Registered Admin Accounts (Click to Auto-Fill):'}
                </span>
              </div>

              <div className="space-y-2">
                {ADMIN_CREDENTIAL_PRESETS.map((preset) => (
                  <button
                    key={preset.email}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="w-full text-left p-3 rounded-xl bg-[#090A0F]/90 hover:bg-[#090A0F] border border-slate-700/80 hover:border-red-500/50 transition-colors cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {preset.name}{' '}
                        <span className="text-slate-400 font-normal">
                          · {lang === 'id' ? preset.roleId : preset.roleEn}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-red-300 truncate mt-0.5">
                        {preset.email} · {preset.password}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-red-400 shrink-0">
                      {lang === 'id' ? 'Gunakan →' : 'Use →'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Security Footer Note */}
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400 text-center">
            <ShieldCheck className="w-4 h-4 text-red-400 shrink-0" />
            <span>
              {lang === 'id'
                ? 'Halaman ini terpisah dari navigasi publik dan diakses melalui /admin.'
                : 'This portal is separated from public navigation and accessible via /admin.'}
            </span>
          </div>
        </div>
      </main>
    </div>
  );
};
