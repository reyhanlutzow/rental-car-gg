import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Crown,
  History,
  Inbox,
  KeyRound,
  Loader2,
  Mail,
  MailOpen,
  Pencil,
  Power,
  Shield,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import { getRoleLabel, isAdministrator, normalizeRole, type AppRole } from '../../lib/rbac';
import type {
  AdminUserDTO,
  ContactMessageDTO,
  PasswordResetRequestDTO,
} from '../../types/cms';

interface MessagesAdminPanelProps {
  items: ContactMessageDTO[];
  emailNotificationConfigured?: boolean;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function MessagesAdminPanel({
  items,
  emailNotificationConfigured,
  onReload,
  notify,
}: MessagesAdminPanelProps) {
  const [busyId, setBusyId] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadCount = items.filter((m) => !m.isRead).length;
  const visibleItems = filter === 'unread' ? items.filter((m) => !m.isRead) : items;

  const handleToggleRead = async (msg: ContactMessageDTO) => {
    setBusyId(msg.id);
    try {
      const res = await authFetch(`/api/admin/messages/${msg.id}/read`, {
        method: 'PATCH',
        body: JSON.stringify({ isRead: !msg.isRead }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memperbarui status pesan.');
      await onReload();
      notify(msg.isRead ? 'Pesan ditandai belum dibaca.' : 'Pesan ditandai sudah dibaca.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal memperbarui pesan.', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (msg: ContactMessageDTO) => {
    if (!window.confirm(`Hapus pesan dari "${msg.senderName}"?`)) return;
    setBusyId(msg.id);
    try {
      const res = await authFetch(`/api/admin/messages/${msg.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menghapus pesan.');
      await onReload();
      notify('Pesan berhasil dihapus.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus pesan.', true);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-lg text-[#252525]">
            Pesan Masuk dari Website
          </h2>
          <p className="mt-1 text-sm text-[#777777]">
            Seluruh pertanyaan dan permintaan penawaran dari form kontak di halaman Lokasi & Kontak.
          </p>
          {typeof emailNotificationConfigured === 'boolean' && (
            <p className="mt-1.5 text-xs font-medium text-[#777777]">
              Notifikasi email otomatis ke Administrator:{' '}
              <span
                className={
                  emailNotificationConfigured ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'
                }
              >
                {emailNotificationConfigured
                  ? 'Aktif'
                  : 'Perlu konfigurasi SMTP_* di environment server'}
              </span>
            </p>
          )}
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-[#F3F4F6] p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              filter === 'all'
                ? 'bg-white text-[#252525] shadow-xs'
                : 'text-[#777777] hover:text-[#252525]'
            }`}
          >
            Semua ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              filter === 'unread'
                ? 'bg-[#D71920] text-white shadow-xs'
                : 'text-[#777777] hover:text-[#252525]'
            }`}
          >
            Belum Dibaca ({unreadCount})
          </button>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 px-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#F3F4F6] text-[#777777] flex items-center justify-center mx-auto mb-3">
            <Inbox className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="font-display font-semibold text-sm text-[#252525]">
            {filter === 'unread' ? 'Semua pesan sudah dibaca' : 'Belum ada pesan masuk'}
          </p>
          <p className="mt-1 text-xs text-[#777777]">
            Pesan baru dari pengunjung akan langsung tampil di halaman ini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleItems.map((msg) => (
            <article
              key={msg.id}
              className={`bg-white rounded-xl border p-5 transition-all ${
                msg.isRead
                  ? 'border-slate-200'
                  : 'border-[#D71920]/40 ring-1 ring-[#D71920]/10 shadow-xs'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    {!msg.isRead ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#D71920]/10 text-[#D71920] text-[11px] font-semibold">
                        <Mail className="w-3 h-3" aria-hidden="true" />
                        Baru
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F3F4F6] text-[#777777] text-[11px] font-medium">
                        <MailOpen className="w-3 h-3" aria-hidden="true" />
                        Dibaca
                      </span>
                    )}
                    <span className="text-xs text-[#777777] tabular-nums">
                      {new Date(msg.createdAt).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-base text-[#252525]">
                    {msg.subject || 'Pertanyaan Umum'}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#777777]">
                    Dari: <span className="text-[#252525] font-semibold">{msg.senderName}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{msg.senderContact}</span>
                  </p>
                  <p className="mt-3 text-sm text-[#252525] leading-relaxed whitespace-pre-line bg-[#F3F4F6] rounded-lg px-4 py-3 border border-slate-200/70">
                    {msg.message}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === msg.id}
                    onClick={() => handleToggleRead(msg)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-[#F3F4F6] text-xs font-semibold text-[#252525] disabled:opacity-60 transition-colors"
                  >
                    {busyId === msg.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : msg.isRead ? (
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    )}
                    {msg.isRead ? 'Tandai Baru' : 'Sudah Dibaca'}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === msg.id}
                    onClick={() => handleDelete(msg)}
                    aria-label={`Hapus pesan dari ${msg.senderName}`}
                    className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 disabled:opacity-60 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}


interface AdminUsersPanelProps {
  items: AdminUserDTO[];
  resetRequests: PasswordResetRequestDTO[];
  currentUserRole: string;
  currentUserEmail: string;
  currentUserId?: number;
  onReload: () => Promise<void>;
  onViewUserLogs?: (userId: number) => void;
  notify: (msg: string, isError?: boolean) => void;
}

export function AdminUsersPanel({
  items,
  resetRequests,
  currentUserRole,
  currentUserEmail,
  currentUserId,
  onReload,
  onViewUserLogs,
  notify,
}: AdminUsersPanelProps) {
  const isAdmin = isAdministrator(currentUserRole);

  const [authMethod, setAuthMethod] = useState<'password' | 'google'>('password');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AppRole>('editor');
  const [submitting, setSubmitting] = useState(false);

  const [busyId, setBusyId] = useState<number | null>(null);
  const [resettingUserId, setResettingUserId] = useState<number | null>(null);
  const [directNewPassword, setDirectNewPassword] = useState('');

  const [editingUser, setEditingUser] = useState<{
    id: number;
    name: string;
    email: string;
    username: string;
    role: AppRole;
    isActive: boolean;
  } | null>(null);

  // Pending reset request inline new password map
  const [resetPasswords, setResetPasswords] = useState<Record<number, string>>({});
  const [busyResetId, setBusyResetId] = useState<number | null>(null);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      notify('Nama lengkap wajib diisi.', true);
      return;
    }
    if (authMethod === 'password') {
      if (!username.trim() || password.length < 8) {
        notify('Username wajib diisi dan password minimal 8 karakter.', true);
        return;
      }
    } else if (!email.trim()) {
      notify('Email Google wajib diisi.', true);
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          authMethod,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          username: username.trim().toLowerCase(),
          password,
          role,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal mendaftarkan akun.');
      setName('');
      setEmail('');
      setUsername('');
      setPassword('');
      setRole('editor');
      await onReload();
      notify(
        authMethod === 'password'
          ? `Akun ${getRoleLabel(role)} @${json.user.username} berhasil dibuat. Bagikan username & password kepada staf terkait.`
          : `Akun Google ${json.user.email} (${getRoleLabel(role)}) berhasil didaftarkan.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mendaftarkan akun.', true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDirectPasswordSave = async (account: AdminUserDTO) => {
    if (directNewPassword.length < 8) {
      notify('Password baru minimal 8 karakter.', true);
      return;
    }
    setBusyId(account.id);
    try {
      const res = await authFetch(`/api/admin/users/${account.id}/password`, {
        method: 'PATCH',
        body: JSON.stringify({ newPassword: directNewPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal mengganti password.');
      setResettingUserId(null);
      setDirectNewPassword('');
      await onReload();
      notify(`Password untuk ${account.username ? `@${account.username}` : account.email} berhasil diperbarui.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengganti password.', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setBusyId(editingUser.id);
    try {
      const res = await authFetch(`/api/admin/users/${editingUser.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: editingUser.name.trim(),
          email: editingUser.email.trim().toLowerCase() || undefined,
          username: editingUser.username.trim().toLowerCase() || undefined,
          role: editingUser.role,
          isActive: editingUser.isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memperbarui akun pengguna.');
      setEditingUser(null);
      await onReload();
      notify('Data pengguna berhasil diperbarui.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal memperbarui pengguna.', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStatus = async (account: AdminUserDTO) => {
    const nextIsActive = !account.isActive;
    const label = account.username ? `@${account.username}` : account.email;
    if (
      !nextIsActive &&
      !window.confirm(`Nonaktifkan akun "${label}"? Pengguna tidak dapat login hingga diaktifkan kembali.`)
    ) {
      return;
    }
    setBusyId(account.id);
    try {
      const res = await authFetch(`/api/admin/users/${account.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: nextIsActive }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal mengubah status akun.');
      await onReload();
      notify(nextIsActive ? `Akun ${label} diaktifkan.` : `Akun ${label} dinonaktifkan.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengubah status akun.', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (account: AdminUserDTO) => {
    const label = account.username ? `@${account.username}` : account.email;
    if (!window.confirm(`Hapus akses akun "${label}" dari daftar dashboard?`)) return;
    setBusyId(account.id);
    try {
      const res = await authFetch(`/api/admin/users/${account.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menghapus akun.');
      await onReload();
      notify(`Akun ${label} telah dihapus.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus akun.', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleResolveReset = async (reqRow: PasswordResetRequestDTO, action: 'resolve' | 'reject') => {
    const nextPassword = (resetPasswords[reqRow.id] || '').trim();
    if (action === 'resolve' && nextPassword.length < 8) {
      notify('Isi password baru minimal 8 karakter sebelum menyetujui reset.', true);
      return;
    }
    setBusyResetId(reqRow.id);
    try {
      const res = await authFetch(`/api/admin/password-resets/${reqRow.id}/resolve`, {
        method: 'POST',
        body: JSON.stringify({ action, newPassword: nextPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memproses permintaan reset.');
      setResetPasswords((prev) => ({ ...prev, [reqRow.id]: '' }));
      await onReload();
      notify(
        action === 'resolve'
          ? `Password untuk ${reqRow.identifier} sudah direset. Informasikan password baru ke staf terkait.`
          : `Permintaan reset password ${reqRow.identifier} ditolak.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal memproses permintaan.', true);
    } finally {
      setBusyResetId(null);
    }
  };

  const pendingResets = resetRequests.filter((r) => r.status === 'pending');

  return (
    <div className="space-y-6">
      {!isAdmin && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          Pengelolaan akun pengguna, peran, dan permintaan reset password hanya dapat dilakukan oleh{' '}
          <strong>Administrator</strong>.
        </div>
      )}

      {/* Pending Password Reset Requests (Administrator only) */}
      {isAdmin && pendingResets.length > 0 && (
        <div className="bg-white rounded-xl border border-[#D71920]/40 ring-1 ring-[#D71920]/10 overflow-hidden shadow-xs">
          <div className="px-5 py-4 bg-[#D71920]/5 border-b border-[#D71920]/20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <KeyRound className="w-5 h-5 text-[#D71920]" aria-hidden="true" />
              <div>
                <h2 className="font-display font-bold text-base text-[#252525]">
                  Permintaan Reset Password ({pendingResets.length})
                </h2>
                <p className="text-xs text-[#777777]">
                  Tetapkan password baru untuk pengguna yang mengajukan lupa password.
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {pendingResets.map((reqRow) => (
              <div
                key={reqRow.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm text-[#252525]">
                    {reqRow.requesterName || reqRow.identifier}{' '}
                    <span className="font-mono text-xs text-[#D71920] font-semibold">
                      ({reqRow.identifier})
                    </span>
                  </p>
                  {reqRow.note && (
                    <p className="mt-1 text-xs text-[#252525] bg-[#F3F4F6] px-3 py-2 rounded-lg">
                      {reqRow.note}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-[#777777] tabular-nums">
                    Diajukan: {new Date(reqRow.createdAt).toLocaleString('id-ID')}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                  <input
                    type="text"
                    placeholder="Password baru (min 8 karakter)"
                    value={resetPasswords[reqRow.id] || ''}
                    onChange={(e) =>
                      setResetPasswords((prev) => ({ ...prev, [reqRow.id]: e.target.value }))
                    }
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs text-[#252525] sm:w-52 focus:outline-none focus:border-[#D71920]"
                  />
                  <button
                    type="button"
                    disabled={busyResetId === reqRow.id}
                    onClick={() => handleResolveReset(reqRow, 'resolve')}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D71920] hover:bg-[#B8141A] text-white text-xs font-semibold disabled:opacity-60"
                  >
                    {busyResetId === reqRow.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    Set Password
                  </button>
                  <button
                    type="button"
                    disabled={busyResetId === reqRow.id}
                    onClick={() => handleResolveReset(reqRow, 'reject')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-[#777777] text-xs font-semibold disabled:opacity-60"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Register new User Account (Administrator only) */}
      {isAdmin && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#D71920]/10 text-[#D71920] flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-[#252525]">
                  Tambah Pengguna Dashboard
                </h2>
                <p className="mt-1 text-sm text-[#777777]">
                  Daftarkan pengguna dengan peran <strong>Administrator</strong>, <strong>Editor</strong>, atau <strong>Viewer</strong>.
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 bg-[#F3F4F6] p-1 self-start shrink-0">
              <button
                type="button"
                onClick={() => setAuthMethod('password')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  authMethod === 'password'
                    ? 'bg-[#252525] text-white'
                    : 'text-[#777777] hover:text-[#252525]'
                }`}
              >
                Username & Password
              </button>
              <button
                type="button"
                onClick={() => setAuthMethod('google')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  authMethod === 'google'
                    ? 'bg-[#252525] text-white'
                    : 'text-[#777777] hover:text-[#252525]'
                }`}
              >
                Email Google
              </button>
            </div>
          </div>

          <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-3">
              <label htmlFor="admin-invite-name" className="block text-xs font-semibold text-[#252525] mb-1.5">
                Nama Lengkap
              </label>
              <input
                id="admin-invite-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Admin Shift Pagi"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#252525] focus:outline-none focus:ring-2 focus:ring-[#D71920]/30 focus:border-[#D71920]"
              />
            </div>

            {authMethod === 'password' ? (
              <>
                <div className="md:col-span-3">
                  <label htmlFor="admin-invite-username" className="block text-xs font-semibold text-[#252525] mb-1.5">
                    Username Login
                  </label>
                  <input
                    id="admin-invite-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Contoh: admin_gg1"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#252525] focus:outline-none focus:ring-2 focus:ring-[#D71920]/30 focus:border-[#D71920]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="admin-invite-password" className="block text-xs font-semibold text-[#252525] mb-1.5">
                    Password Awal
                  </label>
                  <input
                    id="admin-invite-password"
                    type="text"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 karakter"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#252525] focus:outline-none focus:ring-2 focus:ring-[#D71920]/30 focus:border-[#D71920]"
                  />
                </div>
              </>
            ) : (
              <div className="md:col-span-5">
                <label htmlFor="admin-invite-email" className="block text-xs font-semibold text-[#252525] mb-1.5">
                  Email Akun Google
                </label>
                <input
                  id="admin-invite-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contoh@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#252525] focus:outline-none focus:ring-2 focus:ring-[#D71920]/30 focus:border-[#D71920]"
                />
              </div>
            )}

            <div className="md:col-span-2">
              <label htmlFor="admin-invite-role" className="block text-xs font-semibold text-[#252525] mb-1.5">
                Peran
              </label>
              <select
                id="admin-invite-role"
                value={role}
                onChange={(e) => {
                  const val = e.target.value;
                  setRole(val === 'administrator' || val === 'viewer' ? val : 'editor');
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm text-[#252525] bg-white focus:outline-none focus:ring-2 focus:ring-[#D71920]/30 focus:border-[#D71920]"
              >
                <option value="administrator">Administrator</option>
                <option value="editor">Editor</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>

            <div className="md:col-span-2 flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#D71920] hover:bg-[#B8141A] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                )}
                Daftarkan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Inline Edit User Modal/Card */}
      {isAdmin && editingUser && (
        <form
          onSubmit={handleSaveEdit}
          className="bg-white rounded-xl border border-[#D71920]/40 p-5 sm:p-6 space-y-4 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display font-bold text-base text-[#252525]">
              Edit Pengguna: {editingUser.name}
            </h3>
            <button
              type="button"
              onClick={() => setEditingUser(null)}
              className="text-xs font-semibold text-[#777777] hover:text-[#252525]"
            >
              Batal
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">Nama Lengkap</label>
              <input
                type="text"
                required
                value={editingUser.name}
                onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">Username</label>
              <input
                type="text"
                value={editingUser.username}
                onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
                placeholder="(Opsional)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">Email</label>
              <input
                type="email"
                value={editingUser.email}
                onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">Peran</label>
              <select
                value={editingUser.role}
                disabled={currentUserId === editingUser.id}
                onChange={(e) => {
                  const val = e.target.value;
                  setEditingUser({
                    ...editingUser,
                    role: val === 'administrator' || val === 'viewer' ? val : 'editor',
                  });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm disabled:bg-slate-100 disabled:text-[#777777]"
              >
                <option value="administrator">Administrator</option>
                <option value="editor">Editor</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-[#252525] cursor-pointer">
              <input
                type="checkbox"
                checked={editingUser.isActive}
                disabled={currentUserId === editingUser.id}
                onChange={(e) => setEditingUser({ ...editingUser, isActive: e.target.checked })}
                className="w-4 h-4 accent-[#D71920]"
              />
              Akun Aktif
            </label>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={busyId === editingUser.id}
                className="px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#B8141A] text-white text-xs font-semibold disabled:opacity-60"
              >
                {busyId === editingUser.id ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-[#252525]"
              >
                Tutup
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Account List Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#D71920]" aria-hidden="true" />
            <h3 className="font-display font-semibold text-base text-[#252525]">
              Daftar Akun Terdaftar ({items.length})
            </h3>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[820px]">
            <thead>
              <tr className="bg-[#F3F4F6] border-b border-slate-200 text-xs font-semibold text-[#777777]">
                <th className="py-3 px-4">Nama & Kredensial</th>
                <th className="py-3 px-4">Peran</th>
                <th className="py-3 px-4">Login Terakhir</th>
                <th className="py-3 px-4">Status</th>
                {isAdmin && <th className="py-3 px-4 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((account) => {
                const normalizedRole = normalizeRole(account.role);
                const isSelf =
                  (currentUserId !== undefined && account.id === currentUserId) ||
                  account.email.toLowerCase() === currentUserEmail.toLowerCase();

                return (
                  <tr key={account.id} className="hover:bg-[#F3F4F6]/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-display font-semibold text-[#252525]">
                        {account.name}
                        {isSelf && (
                          <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded bg-[#F3F4F6] text-[#252525] text-[10px] font-semibold">
                            Anda
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#777777]">
                        {account.username ? `@${account.username}` : account.email}
                      </p>
                      <p className="text-[11px] text-[#777777]">
                        {account.hasPassword || account.username ? 'Username & Password' : 'Google Email'}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      {normalizedRole === 'administrator' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#252525] text-white">
                          <Crown className="w-3.5 h-3.5 text-[#D71920]" aria-hidden="true" />
                          Administrator
                        </span>
                      ) : normalizedRole === 'editor' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#D71920]/10 text-[#D71920]">
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          Editor
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#F3F4F6] text-[#777777]">
                          <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                          Viewer
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#777777] whitespace-nowrap tabular-nums">
                      {account.lastLoginAt
                        ? new Date(account.lastLoginAt).toLocaleString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Belum pernah'}
                    </td>
                    <td className="py-3.5 px-4">
                      {!account.isActive ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md">
                          <XCircle className="w-3 h-3" aria-hidden="true" />
                          Nonaktif
                        </span>
                      ) : account.isPending ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          Menunggu Login
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          Aktif
                        </span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="py-3.5 px-4 text-right">
                        {resettingUserId === account.id ? (
                          <div className="inline-flex items-center gap-1.5 justify-end">
                            <input
                              type="text"
                              placeholder="Password baru"
                              value={directNewPassword}
                              onChange={(e) => setDirectNewPassword(e.target.value)}
                              className="px-2.5 py-1 rounded-md border border-slate-300 text-xs w-32"
                            />
                            <button
                              type="button"
                              disabled={busyId === account.id}
                              onClick={() => handleDirectPasswordSave(account)}
                              className="px-2.5 py-1 rounded-md bg-[#D71920] text-white text-xs font-semibold"
                            >
                              Simpan
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setResettingUserId(null);
                                setDirectNewPassword('');
                              }}
                              className="px-2 py-1 rounded-md border border-slate-200 text-xs text-[#777777]"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 justify-end flex-wrap">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingUser({
                                  id: account.id,
                                  name: account.name,
                                  email: account.email,
                                  username: account.username || '',
                                  role: normalizedRole,
                                  isActive: account.isActive !== false,
                                })
                              }
                              title="Edit Pengguna"
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-[#F3F4F6] text-xs font-semibold text-[#252525]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setResettingUserId(account.id);
                                setDirectNewPassword('');
                              }}
                              title="Reset Password"
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-[#F3F4F6] text-xs font-semibold text-[#252525]"
                            >
                              <KeyRound className="w-3.5 h-3.5 text-[#D71920]" />
                              Reset
                            </button>
                            {onViewUserLogs && (
                              <button
                                type="button"
                                onClick={() => onViewUserLogs(account.id)}
                                title="Lihat Activity Log"
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-[#F3F4F6] text-xs font-semibold text-[#252525]"
                              >
                                <History className="w-3.5 h-3.5 text-[#777777]" />
                                Log
                              </button>
                            )}
                            {!isSelf && (
                              <>
                                <button
                                  type="button"
                                  disabled={busyId === account.id}
                                  onClick={() => handleToggleStatus(account)}
                                  title={account.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                                  className={`p-1.5 rounded-lg border border-slate-200 disabled:opacity-60 ${
                                    account.isActive
                                      ? 'text-amber-700 hover:bg-amber-50'
                                      : 'text-emerald-700 hover:bg-emerald-50'
                                  }`}
                                >
                                  <Power className="w-4 h-4" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === account.id}
                                  onClick={() => handleDelete(account)}
                                  aria-label={`Hapus akun ${account.username || account.email}`}
                                  className="p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 disabled:opacity-60"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
