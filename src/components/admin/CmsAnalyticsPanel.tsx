import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock,
  Globe,
  Info,
  Loader2,
  RefreshCw,
  Settings,
  Smartphone,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { authFetch } from '../../lib/firebase';
import type {
  Ga4ConversionsPayload,
  Ga4DatePreset,
  Ga4OverviewPayload,
  Ga4RealtimePayload,
  Ga4SettingsDTO,
} from '../../types/cms';

type AnalyticsSubTab = 'overview' | 'traffic' | 'conversions' | 'realtime' | 'settings';

const PERIOD_OPTIONS: { id: Ga4DatePreset; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '28d', label: 'Last 28 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 90 Days' },
  { id: 'custom', label: 'Custom Range' },
];

const CHART_COLORS = ['#D71920', '#252525', '#777777', '#B8141A', '#525252'];

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m === 0) return `${rem}s`;
  return `${m}m ${rem}s`;
}

function formatTimestamp(iso?: string | null): string {
  if (!iso) return 'Belum pernah';
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const EVENT_LABELS: Record<string, string> = {
  click_whatsapp: 'Klik WhatsApp',
  click_phone: 'Klik Telepon',
  view_vehicle: 'Lihat Kendaraan',
  click_vehicle: 'Klik Detail Kendaraan',
  generate_lead: 'Kirim Form Kontak (Lead)',
  ai_chat_start: 'Mulai Interaksi GG Agent',
  ai_chat_whatsapp: 'Handoff GG Agent ke WhatsApp',
};

interface CmsAnalyticsPanelProps {
  onSettingsChanged?: () => void;
  notify: (msg: string, isError?: boolean) => void;
  canEditSettings?: boolean;
}

export function CmsAnalyticsPanel({
  onSettingsChanged,
  notify,
  canEditSettings = true,
}: CmsAnalyticsPanelProps) {
  const [subTab, setSubTab] = useState<AnalyticsSubTab>('overview');
  const [preset, setPreset] = useState<Ga4DatePreset>('30d');
  const [customStart, setCustomStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 29);
    return d.toISOString().slice(0, 10);
  });
  const [customEnd, setCustomEnd] = useState(() => new Date().toISOString().slice(0, 10));

  const [gaSettings, setGaSettings] = useState<Ga4SettingsDTO | null>(null);
  const [measurementInput, setMeasurementInput] = useState('');
  const [propertyInput, setPropertyInput] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  const [overview, setOverview] = useState<Ga4OverviewPayload | null>(null);
  const [conversions, setConversions] = useState<Ga4ConversionsPayload | null>(null);
  const [realtime, setRealtime] = useState<Ga4RealtimePayload | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [loadingRealtime, setLoadingRealtime] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams({ preset });
    if (preset === 'custom' && customStart && customEnd) {
      params.set('startDate', customStart);
      params.set('endDate', customEnd);
    }
    return params.toString();
  }, [preset, customStart, customEnd]);

  const loadSettings = useCallback(async () => {
    if (!canEditSettings) return;
    try {
      const res = await authFetch('/api/admin/ga-settings');
      const json = await res.json();
      if (res.ok && json.settings) {
        setGaSettings(json.settings);
        setMeasurementInput(json.settings.measurementId || '');
        setPropertyInput(json.settings.propertyId || '');
      }
    } catch {
      // handled gracefully by settings UI
    }
  }, [canEditSettings]);

  const loadReports = useCallback(async () => {
    setLoadingData(true);
    setFetchError('');
    try {
      const qs = buildQuery();
      const [ovRes, convRes] = await Promise.all([
        authFetch(`/api/admin/analytics/overview?${qs}`),
        authFetch(`/api/admin/analytics/conversions?${qs}`),
      ]);
      const [ovJson, convJson] = await Promise.all([ovRes.json(), convRes.json()]);
      if (!ovRes.ok) throw new Error(ovJson.error || 'Gagal memuat laporan Overview GA4.');
      if (!convRes.ok) throw new Error(convJson.error || 'Gagal memuat laporan Konversi GA4.');
      setOverview(ovJson);
      setConversions(convJson);
      if (ovJson.configured || convJson.configured) {
        loadSettings();
      }
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Gagal memuat data Google Analytics 4.');
    } finally {
      setLoadingData(false);
    }
  }, [buildQuery, loadSettings]);

  const loadRealtime = useCallback(async () => {
    setLoadingRealtime(true);
    try {
      const res = await authFetch('/api/admin/analytics/realtime');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memuat data Realtime GA4.');
      setRealtime(json);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal memuat data realtime.', true);
    } finally {
      setLoadingRealtime(false);
    }
  }, [notify]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (subTab === 'overview' || subTab === 'traffic' || subTab === 'conversions') {
      loadReports();
    } else if (subTab === 'realtime') {
      loadRealtime();
    }
  }, [subTab, loadReports, loadRealtime]);

  const handleSaveGaSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await authFetch('/api/admin/ga-settings', {
        method: 'PUT',
        body: JSON.stringify({
          measurementId: measurementInput.trim().toUpperCase(),
          propertyId: propertyInput.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menyimpan pengaturan GA4.');
      setGaSettings(json.settings);
      notify('Pengaturan Google Analytics 4 berhasil disimpan.');
      onSettingsChanged?.();
      await loadReports();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan GA4.', true);
    } finally {
      setSavingSettings(false);
    }
  };

  const renderUnconfiguredState = (message?: string) => (
    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-4">
      <div className="w-12 h-12 rounded-xl bg-[#F3F4F6] text-[#D71920] flex items-center justify-center mx-auto">
        <BarChart3 className="w-6 h-6" aria-hidden="true" />
      </div>
      <div className="max-w-lg mx-auto space-y-1.5">
        <h3 className="font-display font-bold text-base text-[#252525]">
          Data Google Analytics 4 Belum Tersedia
        </h3>
        <p className="text-sm text-[#777777] leading-relaxed">
          {message ||
            gaSettings?.statusMessage ||
            'Lengkapi GA4 Measurement ID, Property ID, dan kredensial service account pada environment server (GA4_CLIENT_EMAIL & GA4_PRIVATE_KEY) untuk menampilkan metrik aktual.'}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {canEditSettings && (
          <button
            type="button"
            onClick={() => setSubTab('settings')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#B8141A] text-white text-xs font-semibold"
          >
            <Settings className="w-3.5 h-3.5" />
            Buka Pengaturan GA4
          </button>
        )}
        <button
          type="button"
          onClick={loadReports}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-[#252525] hover:bg-[#F3F4F6] text-xs font-semibold"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Coba Muat Ulang
        </button>
      </div>
    </div>
  );

  const activeFetchedAt =
    subTab === 'realtime'
      ? realtime?.fetchedAt
      : subTab === 'conversions'
      ? conversions?.fetchedAt
      : overview?.fetchedAt;

  return (
    <div className="space-y-6" data-testid="admin-ga4-panel">
      {/* Header & Source Attribution */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl text-[#252525]">
            Website Analytics (Google Analytics 4)
          </h2>
          <p className="mt-1 text-xs text-[#777777]">
            Sumber data:{' '}
            <span className="font-semibold text-[#252525]">
              {subTab === 'realtime' ? 'Google Analytics 4 Realtime API' : 'Google Analytics 4 Data API'}
            </span>
            {activeFetchedAt && (
              <>
                <span aria-hidden="true"> · </span>
                <span>Diperbarui: {formatTimestamp(activeFetchedAt)}</span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {gaSettings?.status === 'connected' ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Terhubung
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              <AlertCircle className="w-3.5 h-3.5" />
              Belum Terkonfigurasi Penuh
            </span>
          )}
          <button
            type="button"
            onClick={() => (subTab === 'realtime' ? loadRealtime() : loadReports())}
            disabled={loadingData || loadingRealtime}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-[#F3F4F6] text-xs font-semibold text-[#252525] disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${(loadingData || loadingRealtime) ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {(
            [
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'traffic', label: 'Traffic Analytics', icon: TrendingUp },
              { id: 'conversions', label: 'Business Conversions', icon: Target },
              { id: 'realtime', label: 'Realtime', icon: Activity },
              ...(canEditSettings
                ? [{ id: 'settings' as const, label: 'GA4 Settings', icon: Settings }]
                : []),
            ] as { id: AnalyticsSubTab; label: string; icon: typeof BarChart3 }[]
          ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                active
                  ? 'bg-[#252525] text-white'
                  : 'bg-white border border-slate-200 text-[#252525] hover:bg-[#F3F4F6]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#D71920]' : 'text-[#777777]'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Period Filters for Overview / Traffic / Conversions */}
      {(subTab === 'overview' || subTab === 'traffic' || subTab === 'conversions') && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-xl border border-slate-200 p-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPreset(opt.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  preset === opt.id
                    ? 'bg-[#D71920] text-white'
                    : 'bg-[#F3F4F6] text-[#252525] hover:bg-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {preset === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                aria-label="Tanggal mulai"
                className="px-2.5 py-1.5 rounded-md border border-slate-300 text-[#252525]"
              />
              <span className="text-[#777777]">s/d</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                aria-label="Tanggal akhir"
                className="px-2.5 py-1.5 rounded-md border border-slate-300 text-[#252525]"
              />
            </div>
          )}
        </div>
      )}

      {fetchError && subTab !== 'settings' && subTab !== 'realtime' && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {fetchError}
        </div>
      )}

      {/* OVERVIEW TAB */}
      {subTab === 'overview' && (
        <>
          {loadingData ? (
            <div className="bg-white rounded-xl border border-slate-200 py-16 flex items-center justify-center gap-2.5 text-sm text-[#777777]">
              <Loader2 className="w-5 h-5 animate-spin text-[#D71920]" />
              Memuat data dari Google Analytics 4...
            </div>
          ) : !overview || !overview.configured ? (
            renderUnconfiguredState(overview?.error)
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Users', value: overview.summary.totalUsers.toLocaleString('id-ID'), icon: Users },
                  { label: 'Active Users', value: overview.summary.activeUsers.toLocaleString('id-ID'), icon: Activity },
                  { label: 'New Users', value: overview.summary.newUsers.toLocaleString('id-ID'), icon: Users },
                  { label: 'Sessions', value: overview.summary.sessions.toLocaleString('id-ID'), icon: BarChart3 },
                  { label: 'Page Views', value: overview.summary.pageViews.toLocaleString('id-ID'), icon: TrendingUp },
                  { label: 'Engagement Rate', value: `${overview.summary.engagementRate}%`, icon: Target },
                  { label: 'Avg Engagement Time', value: formatDuration(overview.summary.avgEngagementDurationSec), icon: Clock },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className="bg-white rounded-xl border border-slate-200 p-5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-[#777777]">{kpi.label}</p>
                        <Icon className="w-4 h-4 text-[#D71920]" aria-hidden="true" />
                      </div>
                      <p className="mt-2 font-display font-bold text-2xl text-[#252525] tabular-nums">
                        {kpi.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200">
                    <h3 className="font-display font-semibold text-sm text-[#252525]">
                      Top Landing Pages
                    </h3>
                  </div>
                  {overview.topLandingPages.length === 0 ? (
                    <p className="p-5 text-sm text-[#777777]">Belum ada data landing page pada periode ini.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#F3F4F6] border-b border-slate-200 text-[#777777]">
                            <th className="py-2.5 px-4">Path Halaman</th>
                            <th className="py-2.5 px-4 text-right">Sessions</th>
                            <th className="py-2.5 px-4 text-right">Users</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {overview.topLandingPages.map((p) => (
                            <tr key={p.pagePath}>
                              <td className="py-2.5 px-4 font-mono text-[#252525] truncate max-w-[220px]">{p.pagePath}</td>
                              <td className="py-2.5 px-4 text-right tabular-nums">{p.sessions.toLocaleString('id-ID')}</td>
                              <td className="py-2.5 px-4 text-right tabular-nums text-[#777777]">{p.users.toLocaleString('id-ID')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200">
                    <h3 className="font-display font-semibold text-sm text-[#252525]">
                      Top Performing Pages
                    </h3>
                  </div>
                  {overview.topPages.length === 0 ? (
                    <p className="p-5 text-sm text-[#777777]">Belum ada data halaman pada periode ini.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#F3F4F6] border-b border-slate-200 text-[#777777]">
                            <th className="py-2.5 px-4">Halaman</th>
                            <th className="py-2.5 px-4 text-right">Page Views</th>
                            <th className="py-2.5 px-4 text-right">Users</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {overview.topPages.map((p) => (
                            <tr key={`${p.pagePath}-${p.pageTitle}`}>
                              <td className="py-2.5 px-4 max-w-[220px]">
                                <p className="font-semibold text-[#252525] truncate">{p.pageTitle}</p>
                                <p className="font-mono text-[11px] text-[#777777] truncate">{p.pagePath}</p>
                              </td>
                              <td className="py-2.5 px-4 text-right tabular-nums">{p.pageViews.toLocaleString('id-ID')}</td>
                              <td className="py-2.5 px-4 text-right tabular-nums text-[#777777]">{p.users.toLocaleString('id-ID')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* TRAFFIC ANALYTICS TAB */}
      {subTab === 'traffic' && (
        <>
          {loadingData ? (
            <div className="bg-white rounded-xl border border-slate-200 py-16 flex items-center justify-center gap-2.5 text-sm text-[#777777]">
              <Loader2 className="w-5 h-5 animate-spin text-[#D71920]" />
              Memuat grafik traffic...
            </div>
          ) : !overview || !overview.configured ? (
            renderUnconfiguredState(overview?.error)
          ) : (
            <div className="space-y-6">
              {/* Daily Visitors & Page Views Chart */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
                <h3 className="font-display font-semibold text-base text-[#252525] mb-4">
                  Pengunjung Harian & Page Views
                </h3>
                {overview.dailyTrend.length === 0 ? (
                  <p className="text-sm text-[#777777] py-12 text-center">Belum ada data harian pada periode ini.</p>
                ) : (
                  <div className="h-[290px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={overview.dailyTrend} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#777777' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#777777' }} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="pageViews"
                          name="Page Views"
                          stroke="#252525"
                          fill="#252525"
                          fillOpacity={0.08}
                          strokeWidth={2}
                        />
                        <Area
                          type="monotone"
                          dataKey="activeUsers"
                          name="Active Users"
                          stroke="#D71920"
                          fill="#D71920"
                          fillOpacity={0.14}
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Traffic Sources */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
                  <h3 className="font-display font-semibold text-base text-[#252525] mb-4">
                    Sumber Traffic (Channel Group)
                  </h3>
                  {overview.trafficSources.length === 0 ? (
                    <p className="text-sm text-[#777777] py-8 text-center">Belum ada data sumber traffic.</p>
                  ) : (
                    <div className="h-[260px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={overview.trafficSources} layout="vertical" margin={{ left: 20, right: 16 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                          <XAxis type="number" tick={{ fontSize: 11, fill: '#777777' }} />
                          <YAxis type="category" dataKey="channel" width={110} tick={{ fontSize: 11, fill: '#252525' }} />
                          <Tooltip />
                          <Bar dataKey="sessions" name="Sessions" fill="#D71920" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* Device Category */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
                  <h3 className="font-display font-semibold text-base text-[#252525] mb-4 flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#D71920]" />
                    Kategori Perangkat
                  </h3>
                  {overview.deviceCategories.length === 0 ? (
                    <p className="text-sm text-[#777777] py-8 text-center">Belum ada data perangkat.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                      <div className="h-[220px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={overview.deviceCategories}
                              dataKey="users"
                              nameKey="device"
                              cx="50%"
                              cy="50%"
                              innerRadius={45}
                              outerRadius={78}
                              paddingAngle={2}
                            >
                              {overview.deviceCategories.map((_, idx) => (
                                <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <ul className="space-y-2.5 text-sm">
                        {overview.deviceCategories.map((d, idx) => (
                          <li key={d.device} className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 capitalize text-[#252525]">
                              <span
                                className="w-3 h-3 rounded-xs shrink-0"
                                style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                              />
                              {d.device}
                            </span>
                            <span className="font-semibold tabular-nums text-[#252525]">
                              {d.users.toLocaleString('id-ID')}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Geographic Distribution */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#D71920]" />
                  <h3 className="font-display font-semibold text-base text-[#252525]">
                    Distribusi Geografis
                  </h3>
                </div>
                {overview.geoDistribution.length === 0 ? (
                  <p className="p-5 text-sm text-[#777777]">Belum ada data lokasi pengunjung.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-[#F3F4F6] border-b border-slate-200 text-xs font-semibold text-[#777777]">
                          <th className="py-2.5 px-5">Negara</th>
                          <th className="py-2.5 px-5">Kota</th>
                          <th className="py-2.5 px-5 text-right">Active Users</th>
                          <th className="py-2.5 px-5 text-right">Sessions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {overview.geoDistribution.map((g, idx) => (
                          <tr key={`${g.country}-${g.city}-${idx}`}>
                            <td className="py-2.5 px-5 font-medium text-[#252525]">{g.country}</td>
                            <td className="py-2.5 px-5 text-[#777777]">{g.city}</td>
                            <td className="py-2.5 px-5 text-right tabular-nums">{g.users.toLocaleString('id-ID')}</td>
                            <td className="py-2.5 px-5 text-right tabular-nums text-[#777777]">{g.sessions.toLocaleString('id-ID')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* BUSINESS CONVERSIONS TAB */}
      {subTab === 'conversions' && (
        <>
          {loadingData ? (
            <div className="bg-white rounded-xl border border-slate-200 py-16 flex items-center justify-center gap-2.5 text-sm text-[#777777]">
              <Loader2 className="w-5 h-5 animate-spin text-[#D71920]" />
              Memuat laporan konversi bisnis...
            </div>
          ) : !conversions || !conversions.configured ? (
            renderUnconfiguredState(conversions?.error)
          ) : (
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 bg-[#F3F4F6] px-5 py-4 flex items-start gap-3 text-xs text-[#252525]">
                <Info className="w-4 h-4 text-[#D71920] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Catatan akurasi data:</strong> Klik WhatsApp (<code className="font-mono">click_whatsapp</code>) dan klik telepon (<code className="font-mono">click_phone</code>) adalah <strong>interaksi kontak</strong>, bukan pemesanan terkonfirmasi. Pemesanan resmi hanya dicatat setelah kesepakatan jadwal dan unit bersama tim admin.
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Klik WhatsApp', value: conversions.totals.clickWhatsapp, note: 'Interaksi kontak' },
                  { label: 'Klik Telepon', value: conversions.totals.clickPhone, note: 'Interaksi kontak' },
                  { label: 'Form Kontak (Lead)', value: conversions.totals.generateLead, note: 'Lead terukur' },
                  { label: 'Lead Conversion Rate', value: `${conversions.totals.leadConversionRate}%`, note: 'generate_lead / sessions' },
                  { label: 'Lihat Kendaraan', value: conversions.totals.viewVehicle, note: 'view_vehicle' },
                  { label: 'Klik Kendaraan', value: conversions.totals.clickVehicle, note: 'click_vehicle' },
                  { label: 'Interaksi GG Agent', value: conversions.totals.aiChatStart, note: 'ai_chat_start' },
                  { label: 'GG Agent ke WhatsApp', value: conversions.totals.aiChatWhatsapp, note: 'ai_chat_whatsapp' },
                ].map((item) => (
                  <div key={item.label} className="bg-white rounded-xl border border-slate-200 p-5">
                    <p className="text-xs font-medium text-[#777777]">{item.label}</p>
                    <p className="mt-2 font-display font-bold text-2xl text-[#252525] tabular-nums">
                      {typeof item.value === 'number' ? item.value.toLocaleString('id-ID') : item.value}
                    </p>
                    <p className="mt-1 text-[11px] text-[#777777]">{item.note}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200">
                    <h3 className="font-display font-semibold text-sm text-[#252525]">
                      Ringkasan Event Bisnis Terukur
                    </h3>
                  </div>
                  {conversions.events.length === 0 ? (
                    <p className="p-5 text-sm text-[#777777]">Belum ada event bisnis terekam pada periode ini.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#F3F4F6] border-b border-slate-200 text-[#777777]">
                            <th className="py-2.5 px-4">Event</th>
                            <th className="py-2.5 px-4 text-right">Jumlah</th>
                            <th className="py-2.5 px-4 text-right">Users</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {conversions.events.map((ev) => (
                            <tr key={ev.eventName}>
                              <td className="py-2.5 px-4">
                                <p className="font-semibold text-[#252525]">{EVENT_LABELS[ev.eventName] || ev.eventName}</p>
                                <p className="font-mono text-[10px] text-[#777777]">{ev.eventName}</p>
                              </td>
                              <td className="py-2.5 px-4 text-right tabular-nums font-semibold">{ev.eventCount.toLocaleString('id-ID')}</td>
                              <td className="py-2.5 px-4 text-right tabular-nums text-[#777777]">{ev.users.toLocaleString('id-ID')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200">
                    <h3 className="font-display font-semibold text-sm text-[#252525]">
                      Kendaraan Paling Sering Dilihat
                    </h3>
                  </div>
                  {conversions.topVehicles.length === 0 ? (
                    <p className="p-5 text-sm text-[#777777]">
                      Belum ada data kendaraan. Pastikan custom dimension <code className="font-mono">vehicle_name</code> sudah didaftarkan di properti GA4 Anda.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#F3F4F6] border-b border-slate-200 text-[#777777]">
                            <th className="py-2.5 px-4">Kendaraan</th>
                            <th className="py-2.5 px-4 text-right">Dilihat</th>
                            <th className="py-2.5 px-4 text-right">Diklik</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {conversions.topVehicles.map((v) => (
                            <tr key={v.vehicleName}>
                              <td className="py-2.5 px-4 font-semibold text-[#252525]">{v.vehicleName}</td>
                              <td className="py-2.5 px-4 text-right tabular-nums">{v.views.toLocaleString('id-ID')}</td>
                              <td className="py-2.5 px-4 text-right tabular-nums text-[#777777]">{v.clicks.toLocaleString('id-ID')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* REALTIME TAB */}
      {subTab === 'realtime' && (
        <>
          {loadingRealtime ? (
            <div className="bg-white rounded-xl border border-slate-200 py-16 flex items-center justify-center gap-2.5 text-sm text-[#777777]">
              <Loader2 className="w-5 h-5 animate-spin text-[#D71920]" />
              Memuat aktivitas realtime...
            </div>
          ) : !realtime || !realtime.configured ? (
            renderUnconfiguredState(realtime?.error)
          ) : (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D71920]">
                    Pengunjung Aktif (30 Menit Terakhir)
                  </p>
                  <p className="mt-2 font-display font-bold text-4xl text-[#252525] tabular-nums">
                    {realtime.activeUsers.toLocaleString('id-ID')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadRealtime}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 hover:bg-[#F3F4F6] text-xs font-semibold text-[#252525]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Perbarui
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="font-display font-semibold text-sm text-[#252525] mb-3">By Device</h3>
                  {realtime.byDevice.length === 0 ? (
                    <p className="text-xs text-[#777777]">Tidak ada pengguna aktif saat ini.</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {realtime.byDevice.map((d) => (
                        <li key={d.device} className="flex justify-between">
                          <span className="capitalize text-[#252525]">{d.device}</span>
                          <span className="font-semibold tabular-nums">{d.activeUsers}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="font-display font-semibold text-sm text-[#252525] mb-3">Top Active Pages</h3>
                  {realtime.topActivePages.length === 0 ? (
                    <p className="text-xs text-[#777777]">Tidak ada halaman aktif saat ini.</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {realtime.topActivePages.map((p) => (
                        <li key={p.pageTitle} className="flex justify-between gap-2">
                          <span className="text-[#252525] truncate">{p.pageTitle}</span>
                          <span className="font-semibold tabular-nums shrink-0">{p.activeUsers}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="font-display font-semibold text-sm text-[#252525] mb-3">Traffic Sources</h3>
                  {realtime.trafficSources.length === 0 ? (
                    <p className="text-xs text-[#777777]">Tidak ada sumber traffic aktif saat ini.</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {realtime.trafficSources.map((s) => (
                        <li key={s.source} className="flex justify-between gap-2">
                          <span className="text-[#252525] truncate">{s.source}</span>
                          <span className="font-semibold tabular-nums shrink-0">{s.activeUsers}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* GA4 SETTINGS TAB */}
      {canEditSettings && subTab === 'settings' && (
        <form onSubmit={handleSaveGaSettings} className="bg-white rounded-xl border border-slate-200 p-6 space-y-5 max-w-2xl">
          <div>
            <h3 className="font-display font-bold text-base text-[#252525]">Pengaturan Google Analytics 4</h3>
            <p className="mt-1 text-xs text-[#777777]">
              Kredensial service account (<code className="font-mono">GA4_CLIENT_EMAIL</code> & <code className="font-mono">GA4_PRIVATE_KEY</code>) disimpan aman pada environment server dan tidak pernah dikirim ke browser.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ga-measurement-id" className="block text-sm font-medium text-[#252525] mb-1">
                GA4 Measurement ID
              </label>
              <input
                id="ga-measurement-id"
                type="text"
                value={measurementInput}
                onChange={(e) => setMeasurementInput(e.target.value)}
                placeholder="G-XXXXXXXXXX"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#252525]"
              />
            </div>
            <div>
              <label htmlFor="ga-property-id" className="block text-sm font-medium text-[#252525] mb-1">
                GA4 Property ID
              </label>
              <input
                id="ga-property-id"
                type="text"
                value={propertyInput}
                onChange={(e) => setPropertyInput(e.target.value)}
                placeholder="123456789"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#252525]"
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F3F4F6] p-4 space-y-1.5 text-xs">
            <p className="text-[#252525]">
              <strong>Status Integrasi:</strong> {gaSettings?.statusMessage || 'Memeriksa...'}
            </p>
            <p className="text-[#252525]">
              <strong>Kredensial Service Account Server:</strong>{' '}
              <span className={gaSettings?.hasServiceAccountCredentials ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                {gaSettings?.hasServiceAccountCredentials ? 'Tersedia di environment server' : 'Belum diatur di environment server'}
              </span>
            </p>
            <p className="text-[#252525]">
              <strong>Last Successful Sync:</strong> {formatTimestamp(gaSettings?.lastSyncedAt)}
            </p>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D71920] hover:bg-[#B8141A] disabled:opacity-60 text-white text-sm font-semibold"
          >
            {savingSettings && <Loader2 className="w-4 h-4 animate-spin" />}
            Simpan Pengaturan GA4
          </button>
        </form>
      )}
    </div>
  );
}
