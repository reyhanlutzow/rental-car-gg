import { useCallback, useEffect, useState } from 'react';
import { History, Loader2, RefreshCw, Lock, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { ActivityLogDTO, AdminUserDTO } from '../../types/cms';

interface CmsActivityLogPanelProps {
  users: AdminUserDTO[];
  initialUserIdFilter?: number | null;
  onClearInitialUserFilter?: () => void;
  notify: (msg: string, isError?: boolean) => void;
}

const MODULE_OPTIONS = [
  'Sesi',
  'Admin Management',
  'AI Chat Settings',
  'Website Settings',
  'GA4 Settings',
  'Kendaraan',
  'Layanan',
  'Klien',
  'Review',
  'Berita',
  'Pesan Masuk',
];

function formatChangedData(raw?: string): string {
  if (!raw || !raw.trim()) return '-';
  try {
    const parsed = JSON.parse(raw) as Record<string, { from?: unknown; to?: unknown } | unknown>;
    const entries = Object.entries(parsed);
    if (entries.length === 0) return '-';
    return entries
      .map(([key, value]) => {
        if (value && typeof value === 'object' && ('from' in value || 'to' in value)) {
          const diff = value as { from?: unknown; to?: unknown };
          const fromVal = diff.from === undefined || diff.from === null || diff.from === '' ? 'kosong' : String(diff.from);
          const toVal = diff.to === undefined || diff.to === null || diff.to === '' ? 'kosong' : String(diff.to);
          return `${key}: ${fromVal} -> ${toVal}`;
        }
        return `${key}: ${typeof value === 'object' ? JSON.stringify(value) : String(value)}`;
      })
      .join(' | ');
  } catch {
    return raw;
  }
}

export function CmsActivityLogPanel({
  users,
  initialUserIdFilter = null,
  onClearInitialUserFilter,
  notify,
}: CmsActivityLogPanelProps) {
  const [logs, setLogs] = useState<ActivityLogDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [userIdFilter, setUserIdFilter] = useState<string>(
    initialUserIdFilter ? String(initialUserIdFilter) : ''
  );
  const [moduleFilter, setModuleFilter] = useState('');
  const [limit, setLimit] = useState('100');

  useEffect(() => {
    if (initialUserIdFilter) {
      setUserIdFilter(String(initialUserIdFilter));
    }
  }, [initialUserIdFilter]);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit });
      if (userIdFilter) params.set('userId', userIdFilter);
      if (moduleFilter) params.set('module', moduleFilter);
      const res = await authFetch(`/api/admin/activity-logs?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memuat riwayat aktivitas.');
      setLogs(data.logs || []);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal memuat riwayat aktivitas.', true);
    } finally {
      setLoading(false);
    }
  }, [userIdFilter, moduleFilter, limit, notify]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#D71920]/10 text-[#D71920] flex items-center justify-center shrink-0">
            <History className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-[#252525]">Activity Log (Audit Trail)</h2>
            <p className="mt-1 text-sm text-[#777777]">
              Catatan seluruh aktivitas pengguna yang bersifat permanen (append-only) dan hanya dapat dibaca oleh Administrator.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3F4F6] border border-slate-200 text-[#252525] text-xs font-semibold">
            <Lock className="w-3.5 h-3.5 text-[#D71920]" aria-hidden="true" />
            Append-Only
          </span>
          <button
            type="button"
            onClick={loadLogs}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-[#F3F4F6] text-xs font-semibold text-[#252525] disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="log-filter-user" className="block text-xs font-semibold text-[#252525] mb-1">
            Filter Pengguna
          </label>
          <select
            id="log-filter-user"
            value={userIdFilter}
            onChange={(e) => {
              setUserIdFilter(e.target.value);
              if (!e.target.value) onClearInitialUserFilter?.();
            }}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-[#252525]"
          >
            <option value="">Semua Pengguna</option>
            {users.map((u) => (
              <option key={u.id} value={String(u.id)}>
                {u.name} ({u.username ? `@${u.username}` : u.email})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="log-filter-module" className="block text-xs font-semibold text-[#252525] mb-1">
            Filter Modul
          </label>
          <select
            id="log-filter-module"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-[#252525]"
          >
            <option value="">Semua Modul</option>
            {MODULE_OPTIONS.map((mod) => (
              <option key={mod} value={mod}>
                {mod}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="log-filter-limit" className="block text-xs font-semibold text-[#252525] mb-1">
            Jumlah Baris
          </label>
          <div className="flex items-center gap-2">
            <select
              id="log-filter-limit"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-[#252525]"
            >
              <option value="50">50 terbaru</option>
              <option value="100">100 terbaru</option>
              <option value="200">200 terbaru</option>
              <option value="300">300 terbaru</option>
            </select>
            {(userIdFilter || moduleFilter) && (
              <button
                type="button"
                onClick={() => {
                  setUserIdFilter('');
                  setModuleFilter('');
                  onClearInitialUserFilter?.();
                }}
                aria-label="Reset filter"
                className="p-2 rounded-lg border border-slate-200 text-[#777777] hover:text-[#252525] hover:bg-[#F3F4F6]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2.5 text-sm text-[#777777]">
            <Loader2 className="w-5 h-5 animate-spin text-[#D71920]" />
            Memuat riwayat aktivitas...
          </div>
        ) : logs.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#777777]">
            Belum ada catatan aktivitas yang sesuai filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[780px]">
              <thead>
                <tr className="bg-[#F3F4F6] border-b border-slate-200 font-semibold text-[#777777]">
                  <th className="py-3 px-4 whitespace-nowrap">Waktu</th>
                  <th className="py-3 px-4">Pengguna</th>
                  <th className="py-3 px-4">Aksi</th>
                  <th className="py-3 px-4">Modul</th>
                  <th className="py-3 px-4">Target</th>
                  <th className="py-3 px-4">Detail Perubahan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F3F4F6]/50 align-top">
                    <td className="py-3 px-4 whitespace-nowrap text-[#777777] tabular-nums">
                      {new Date(log.createdAt).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#252525]">{log.actorName || '-'}</p>
                      <p className="text-[11px] text-[#777777]">{log.actorEmail}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded bg-[#252525]/5 text-[#252525] font-semibold">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#252525] font-medium whitespace-nowrap">
                      {log.entityType}
                    </td>
                    <td className="py-3 px-4 text-[#252525] max-w-[180px] break-words">
                      {log.entityTitle || '-'}
                    </td>
                    <td className="py-3 px-4 text-[#777777] max-w-[280px] break-words font-mono text-[11px] leading-relaxed">
                      {formatChangedData(log.changedData)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
