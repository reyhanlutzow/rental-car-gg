import { useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { AdminUserInfo } from './CmsAdminLogin';

interface CmsChangePasswordPanelProps {
  user: AdminUserInfo;
  notify: (msg: string, isError?: boolean) => void;
}

export function CmsChangePasswordPanel({ user, notify }: CmsChangePasswordPanelProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isPasswordAccount = Boolean(user.username);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (newPassword.length < 8) {
      setErrorMsg('Password baru minimal 8 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi password baru tidak cocok.');
      return;
    }
    if (isPasswordAccount && !currentPassword) {
      setErrorMsg('Password saat ini wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      const res = await authFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: currentPassword || undefined,
          newPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Gagal memperbarui password.');
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      const okMsg = json.message || 'Password akun Anda berhasil diperbarui.';
      setSuccessMsg(okMsg);
      notify(okMsg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat mengganti password.';
      setErrorMsg(msg);
      notify(msg, true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-start gap-3 pb-5 border-b border-slate-100">
          <div className="w-10 h-10 rounded-lg bg-[#D71920]/10 text-[#D71920] flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-[#252525]">Ganti Password Akun</h2>
            <p className="mt-1 text-sm text-[#777777]">
              Perbarui password login dashboard untuk{' '}
              <span className="font-semibold text-[#252525]">
                {user.username ? `@${user.username}` : user.email}
              </span>
              .
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {errorMsg && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {isPasswordAccount && (
            <div>
              <label htmlFor="cp-current" className="block text-sm font-medium text-[#252525] mb-1.5">
                Password Saat Ini
              </label>
              <div className="relative">
                <input
                  id="cp-current"
                  type={showCurrent ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm text-[#252525] focus:outline-none focus:border-[#252525]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((p) => !p)}
                  aria-label={showCurrent ? 'Sembunyikan password saat ini' : 'Lihat password saat ini'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#252525]"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="cp-new" className="block text-sm font-medium text-[#252525] mb-1.5">
              Password Baru
            </label>
            <div className="relative">
              <input
                id="cp-new"
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm text-[#252525] focus:outline-none focus:border-[#252525]"
              />
              <button
                type="button"
                onClick={() => setShowNew((p) => !p)}
                aria-label={showNew ? 'Sembunyikan password baru' : 'Lihat password baru'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#252525]"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="cp-confirm" className="block text-sm font-medium text-[#252525] mb-1.5">
              Konfirmasi Password Baru
            </label>
            <div className="relative">
              <input
                id="cp-confirm"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
                className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm text-[#252525] focus:outline-none focus:border-[#252525]"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((p) => !p)}
                aria-label={showConfirm ? 'Sembunyikan konfirmasi password' : 'Lihat konfirmasi password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#252525]"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#D71920] hover:bg-[#B8141A] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              )}
              {saving ? 'Menyimpan...' : 'Simpan Password Baru'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
