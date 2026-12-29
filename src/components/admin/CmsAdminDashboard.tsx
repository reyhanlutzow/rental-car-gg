import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bot,
  Briefcase,
  Building2,
  Car,
  ChartNoAxesCombined,
  Clock,
  Crown,
  ExternalLink,
  Eye,
  History,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  Menu,
  MessageSquareQuote,
  Newspaper,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { authFetch, logOut } from '../../lib/firebase';
import { canPublishNews, getRolePermissions, isAdministrator, normalizeRole } from '../../lib/rbac';
import type {
  AdminOverviewDTO,
  AdminUserDTO,
  ClientDTO,
  ContactMessageDTO,
  NewsArticleDTO,
  PasswordResetRequestDTO,
  ReviewDTO,
  ServiceDTO,
  SiteSettingsDTO,
  VehicleDTO,
} from '../../types/cms';
import { SmartImage } from '../site/SmartImage';
import type { AdminUserInfo } from './CmsAdminLogin';
import {
  ClientsAdminPanel,
  ReviewsAdminPanel,
  ServicesAdminPanel,
  VehiclesAdminPanel,
} from './CmsCatalogPanels';
import { NewsAdminPanel } from './CmsNewsPanel';
import {
  LocationAdminPanel,
  ProfileAdminPanel,
  WebsiteSettingsAdminPanel,
} from './CmsSettingsPanels';
import { AdminUsersPanel, MessagesAdminPanel } from './CmsMessagesAndUsersPanels';
import { CmsAnalyticsPanel } from './CmsAnalyticsPanel';
import { CmsChangePasswordPanel } from './CmsChangePasswordPanel';
import { CmsAiSettingsPanel } from './CmsAiSettingsPanel';
import { CmsActivityLogPanel } from './CmsActivityLogPanel';

type AdminTab =
  | 'overview'
  | 'analytics'
  | 'messages'
  | 'profile'
  | 'clients'
  | 'reviews'
  | 'vehicles'
  | 'services'
  | 'news'
  | 'location'
  | 'ai-settings'
  | 'users'
  | 'activity-log'
  | 'change-password'
  | 'settings';

interface SidebarItem {
  id: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Array<'administrator' | 'editor' | 'viewer'>;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, roles: ['administrator', 'editor', 'viewer'] },
  { id: 'analytics', label: 'Website Analytics', icon: ChartNoAxesCombined, roles: ['administrator', 'editor', 'viewer'] },
  { id: 'messages', label: 'Pesan Masuk', icon: Inbox, roles: ['administrator', 'editor'] },
  { id: 'profile', label: 'Profile Perusahaan', icon: Building2, roles: ['administrator', 'editor', 'viewer'] },
  { id: 'clients', label: 'Portofolio / Klien', icon: Users, roles: ['administrator', 'editor', 'viewer'] },
  { id: 'reviews', label: 'Review / Testimoni', icon: MessageSquareQuote, roles: ['administrator', 'editor', 'viewer'] },
  { id: 'vehicles', label: 'Katalog Kendaraan', icon: Car, roles: ['administrator', 'editor', 'viewer'] },
  { id: 'services', label: 'Layanan', icon: Briefcase, roles: ['administrator', 'editor', 'viewer'] },
  { id: 'news', label: 'Berita / News', icon: Newspaper, roles: ['administrator', 'editor', 'viewer'] },
  { id: 'location', label: 'Lokasi dan Kontak', icon: MapPin, roles: ['administrator', 'editor', 'viewer'] },
  { id: 'ai-settings', label: 'AI Chat Settings', icon: Bot, roles: ['administrator'] },
  { id: 'users', label: 'Admin Management', icon: UserPlus, roles: ['administrator'] },
  { id: 'activity-log', label: 'Activity Log', icon: History, roles: ['administrator'] },
  { id: 'change-password', label: 'Ganti Password', icon: KeyRound, roles: ['administrator', 'editor'] },
  { id: 'settings', label: 'Pengaturan Website', icon: Settings, roles: ['administrator'] },
];

interface CmsAdminDashboardProps {
  user: AdminUserInfo;
  sessionExpiresAt?: number | null;
  editorCanPublishNews?: boolean;
  onLoggedOut: () => void;
  onSessionExpired: () => void;
  onOpenPublicSite: () => void;
  onPublicDataChanged: () => void;
}

export function CmsAdminDashboard({
  user,
  sessionExpiresAt = null,
  editorCanPublishNews = true,
  onLoggedOut,
  onSessionExpired,
  onOpenPublicSite,
  onPublicDataChanged,
}: CmsAdminDashboardProps) {
  const role = normalizeRole(user.role);
  const perms = getRolePermissions(role);
  const isAdmin = isAdministrator(role);
  const isViewer = role === 'viewer';

  const visibleSidebarItems = useMemo(
    () => SIDEBAR_ITEMS.filter((item) => item.roles.includes(role)),
    [role]
  );

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);
  const [logUserFilter, setLogUserFilter] = useState<number | null>(null);
  const [remainingMin, setRemainingMin] = useState<number | null>(null);

  const [overview, setOverview] = useState<AdminOverviewDTO | null>(null);
  const [settings, setSettings] = useState<SiteSettingsDTO | null>(null);
  const [vehicles, setVehicles] = useState<VehicleDTO[]>([]);
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [clients, setClients] = useState<ClientDTO[]>([]);
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [news, setNews] = useState<NewsArticleDTO[]>([]);
  const [messages, setMessages] = useState<ContactMessageDTO[]>([]);
  const [emailNotificationConfigured, setEmailNotificationConfigured] = useState<boolean | undefined>(undefined);
  const [adminAccounts, setAdminAccounts] = useState<AdminUserDTO[]>([]);
  const [resetRequests, setResetRequests] = useState<PasswordResetRequestDTO[]>([]);

  const effectiveEditorCanPublish =
    settings?.editorCanPublishNews !== undefined
      ? settings.editorCanPublishNews
      : editorCanPublishNews;
  const userCanPublishNews = canPublishNews(role, effectiveEditorCanPublish);

  // Redirect back to overview if current tab is not permitted for role
  useEffect(() => {
    if (!visibleSidebarItems.some((item) => item.id === activeTab)) {
      setActiveTab('overview');
    }
  }, [activeTab, visibleSidebarItems]);

  // Live session expiry timer
  useEffect(() => {
    if (!sessionExpiresAt) {
      setRemainingMin(null);
      return;
    }
    const tick = () => {
      const diffMs = sessionExpiresAt - Date.now();
      if (diffMs <= 0) {
        onSessionExpired();
        return;
      }
      setRemainingMin(Math.ceil(diffMs / 60000));
    };
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, [sessionExpiresAt, onSessionExpired]);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => {
      setToast((current) => (current?.msg === msg ? null : current));
    }, 3600);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const requests: Array<{ key: string; promise: Promise<Response> }> = [
        { key: 'overview', promise: authFetch('/api/admin/overview') },
        { key: 'settings', promise: authFetch('/api/admin/settings') },
        { key: 'vehicles', promise: authFetch('/api/admin/vehicles') },
        { key: 'services', promise: authFetch('/api/admin/services') },
        { key: 'clients', promise: authFetch('/api/admin/clients') },
        { key: 'reviews', promise: authFetch('/api/admin/reviews') },
        { key: 'news', promise: authFetch('/api/admin/news') },
      ];
      if (perms.canManageMessages) {
        requests.push({ key: 'messages', promise: authFetch('/api/admin/messages') });
      }
      if (perms.canManageUsers) {
        requests.push({ key: 'users', promise: authFetch('/api/admin/users') });
        requests.push({ key: 'resets', promise: authFetch('/api/admin/password-resets') });
      }

      const responses = await Promise.all(requests.map((r) => r.promise));
      if (responses.some((r) => r.status === 401)) {
        onSessionExpired();
        return;
      }
      const jsons = await Promise.all(responses.map((r) => r.json().catch(() => ({}))));

      requests.forEach((req, idx) => {
        const res = responses[idx];
        const data = jsons[idx];
        if (!res.ok) return;
        switch (req.key) {
          case 'overview':
            setOverview(data);
            break;
          case 'settings':
            setSettings(data.settings);
            break;
          case 'vehicles':
            setVehicles(data.vehicles || []);
            break;
          case 'services':
            setServices(data.services || []);
            break;
          case 'clients':
            setClients(data.clients || []);
            break;
          case 'reviews':
            setReviews(data.reviews || []);
            break;
          case 'news':
            setNews(data.news || []);
            break;
          case 'messages':
            setMessages(data.messages || []);
            setEmailNotificationConfigured(
              typeof data.emailNotificationConfigured === 'boolean'
                ? data.emailNotificationConfigured
                : undefined
            );
            break;
          case 'users':
            setAdminAccounts(data.users || []);
            break;
          case 'resets':
            setResetRequests(data.requests || []);
            break;
        }
      });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal memuat data dashboard.', true);
    } finally {
      setLoading(false);
    }
  }, [perms.canManageMessages, perms.canManageUsers, notify, onSessionExpired]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleReloadAfterEdit = useCallback(async () => {
    await loadAll();
    onPublicDataChanged();
  }, [loadAll, onPublicDataChanged]);

  const handleLogout = async () => {
    await logOut();
    onLoggedOut();
  };

  return (
    <div className="min-h-screen flex bg-[#F3F4F6] text-[#252525]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#252525] text-white flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="inline-flex items-center bg-black rounded-md px-2 py-1 h-9 border border-white/10 min-w-0">
            <SmartImage
              src={settings?.logoUrl}
              alt="Logo Golden Gemilang"
              className="h-full w-auto max-w-[140px] object-contain"
              loading="eager"
            />
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup sidebar"
            className="lg:hidden text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleSidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                  active
                    ? 'bg-[#D71920] text-white shadow-xs'
                    : 'text-neutral-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'messages' && perms.canManageMessages && (overview?.unreadMessages ?? 0) > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums shrink-0 ${
                      active ? 'bg-white text-[#D71920]' : 'bg-[#D71920] text-white'
                    }`}
                  >
                    {overview?.unreadMessages}
                  </span>
                )}
                {item.id === 'users' && isAdmin && (overview?.pendingPasswordResets ?? 0) > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums shrink-0 ${
                      active ? 'bg-white text-[#D71920]' : 'bg-amber-500 text-white'
                    }`}
                  >
                    {overview?.pendingPasswordResets}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1 shrink-0">
          <button
            type="button"
            onClick={onOpenPublicSite}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-slate-200 hover:bg-white/10 transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            Lihat Website
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-slate-200 hover:bg-red-500/20 hover:text-red-200 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu sidebar"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-[#252525]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display font-bold text-base text-[#252525] truncate">
              {visibleSidebarItems.find((i) => i.id === activeTab)?.label || 'Overview'}
            </h1>
          </div>

          <div className="flex items-center gap-3 min-w-0">
            {remainingMin !== null && (
              <span
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F3F4F6] border border-slate-200 text-[11px] font-semibold text-[#777777] tabular-nums shrink-0"
                title="Sisa waktu sesi login sebelum wajib masuk ulang"
              >
                <Clock className="w-3.5 h-3.5 text-[#D71920]" aria-hidden="true" />
                Sesi: {remainingMin} mnt
              </span>
            )}
            <div className="text-right min-w-0">
              <p className="text-xs font-semibold text-[#252525] truncate flex items-center justify-end gap-1.5">
                <span>{user.name}</span>
                {role === 'administrator' ? (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#252525] text-white text-[10px] font-semibold shrink-0">
                    <Crown className="w-2.5 h-2.5 text-[#D71920]" aria-hidden="true" />
                    Administrator
                  </span>
                ) : role === 'editor' ? (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#D71920]/10 text-[#D71920] text-[10px] font-semibold shrink-0">
                    <ShieldCheck className="w-2.5 h-2.5" aria-hidden="true" />
                    Editor
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#F3F4F6] text-[#777777] text-[10px] font-semibold shrink-0">
                    <Eye className="w-2.5 h-2.5" aria-hidden="true" />
                    Viewer
                  </span>
                )}
              </p>
              <p className="text-[11px] text-[#777777] truncate">
                {user.username ? `@${user.username}` : user.email}
              </p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {isViewer && (
            <div className="mb-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-[#777777] flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#D71920] shrink-0" aria-hidden="true" />
              <span>
                Anda login sebagai <strong className="text-[#252525]">Viewer (Mode Baca-Saja)</strong>. Anda dapat melihat laporan performa, statistik, dan konten tanpa mengubah data.
              </span>
            </div>
          )}

          {toast && (
            <div
              role="status"
              className={`mb-5 rounded-lg px-4 py-3 text-sm font-medium border ${
                toast.isError
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {toast.msg}
            </div>
          )}

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-[#777777]">
              <Loader2 className="w-6 h-6 animate-spin text-[#D71920]" />
              <span className="text-sm">Memuat data dashboard...</span>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && overview && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="bg-white rounded-xl border border-slate-200 p-5">
                      <p className="text-xs font-medium text-[#777777]">Total Kendaraan</p>
                      <p className="mt-2 font-display font-bold text-3xl text-[#252525] tabular-nums">
                        {overview.totalVehicles}
                      </p>
                      <p className="mt-1 text-xs text-[#777777] tabular-nums">
                        {overview.activeVehicles} aktif di katalog
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-5">
                      <p className="text-xs font-medium text-[#777777]">Total Berita</p>
                      <p className="mt-2 font-display font-bold text-3xl text-[#252525] tabular-nums">
                        {overview.totalNews}
                      </p>
                      <p className="mt-1 text-xs text-[#777777] tabular-nums">
                        {overview.publishedNews} dipublikasikan
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-5">
                      <p className="text-xs font-medium text-[#777777]">Total Klien</p>
                      <p className="mt-2 font-display font-bold text-3xl text-[#252525] tabular-nums">
                        {overview.totalClients}
                      </p>
                      <p className="mt-1 text-xs text-[#777777]">Portofolio mitra</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-5">
                      <p className="text-xs font-medium text-[#777777]">Total Review</p>
                      <p className="mt-2 font-display font-bold text-3xl text-[#252525] tabular-nums">
                        {overview.totalReviews}
                      </p>
                      <p className="mt-1 text-xs text-[#777777]">Ulasan pelanggan</p>
                    </div>
                    {perms.canManageMessages ? (
                      <button
                        type="button"
                        onClick={() => setActiveTab('messages')}
                        className="bg-white rounded-xl border border-slate-200 hover:border-[#D71920]/50 p-5 text-left transition-colors"
                      >
                        <p className="text-xs font-medium text-[#777777]">Pesan Belum Dibaca</p>
                        <p className="mt-2 font-display font-bold text-3xl text-[#D71920] tabular-nums">
                          {overview.unreadMessages}
                        </p>
                        <p className="mt-1 text-xs text-[#777777]">Lihat pesan masuk</p>
                      </button>
                    ) : (
                      <div className="bg-white rounded-xl border border-slate-200 p-5">
                        <p className="text-xs font-medium text-[#777777]">Total Layanan</p>
                        <p className="mt-2 font-display font-bold text-3xl text-[#252525] tabular-nums">
                          {overview.totalServices}
                        </p>
                        <p className="mt-1 text-xs text-[#777777]">Layanan aktif</p>
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
                      <h2 className="font-display font-semibold text-base text-[#252525]">
                        Aktivitas Terbaru
                      </h2>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('activity-log')}
                          className="text-xs font-semibold text-[#D71920] hover:underline"
                        >
                          Lihat Semua Log
                        </button>
                      )}
                    </div>
                    {overview.recentActivities.length === 0 ? (
                      <p className="p-6 text-sm text-[#777777]">
                        Belum ada aktivitas perubahan konten tercatat.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className="bg-[#F3F4F6] border-b border-slate-200 text-xs font-semibold text-[#777777]">
                              <th className="py-2.5 px-5">Aksi</th>
                              <th className="py-2.5 px-5">Konten</th>
                              <th className="py-2.5 px-5">Pengguna</th>
                              <th className="py-2.5 px-5">Waktu</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {overview.recentActivities.map((log) => (
                              <tr key={log.id}>
                                <td className="py-3 px-5 font-medium text-[#252525]">
                                  {log.action} {log.entityType}
                                </td>
                                <td className="py-3 px-5 text-[#252525]">{log.entityTitle}</td>
                                <td className="py-3 px-5 text-[#777777]">
                                  {log.actorName ? `${log.actorName} (${log.actorEmail})` : log.actorEmail}
                                </td>
                                <td className="py-3 px-5 text-[#777777] tabular-nums whitespace-nowrap">
                                  {new Date(log.createdAt).toLocaleString('id-ID')}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'analytics' && (
                <CmsAnalyticsPanel
                  canEditSettings={perms.canManageGaSettings}
                  onSettingsChanged={onPublicDataChanged}
                  notify={notify}
                />
              )}
              {activeTab === 'messages' && perms.canManageMessages && (
                <MessagesAdminPanel
                  items={messages}
                  emailNotificationConfigured={emailNotificationConfigured}
                  onReload={loadAll}
                  notify={notify}
                />
              )}
              {activeTab === 'profile' && settings && (
                <ProfileAdminPanel
                  settings={settings}
                  readOnly={isViewer}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'clients' && (
                <ClientsAdminPanel
                  items={clients}
                  readOnly={isViewer}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'reviews' && (
                <ReviewsAdminPanel
                  items={reviews}
                  readOnly={isViewer}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'vehicles' && (
                <VehiclesAdminPanel
                  items={vehicles}
                  readOnly={isViewer}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'services' && (
                <ServicesAdminPanel
                  items={services}
                  readOnly={isViewer}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'news' && (
                <NewsAdminPanel
                  items={news}
                  canPublish={userCanPublishNews}
                  readOnly={isViewer}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'location' && settings && (
                <LocationAdminPanel
                  settings={settings}
                  readOnly={isViewer}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'ai-settings' && isAdmin && (
                <CmsAiSettingsPanel
                  onSettingsChanged={onPublicDataChanged}
                  notify={notify}
                />
              )}
              {activeTab === 'users' && isAdmin && (
                <AdminUsersPanel
                  items={adminAccounts}
                  resetRequests={resetRequests}
                  currentUserRole={role}
                  currentUserEmail={user.email}
                  currentUserId={user.id}
                  onReload={loadAll}
                  onViewUserLogs={(uid) => {
                    setLogUserFilter(uid);
                    setActiveTab('activity-log');
                  }}
                  notify={notify}
                />
              )}
              {activeTab === 'activity-log' && isAdmin && (
                <CmsActivityLogPanel
                  users={adminAccounts}
                  initialUserIdFilter={logUserFilter}
                  onClearInitialUserFilter={() => setLogUserFilter(null)}
                  notify={notify}
                />
              )}
              {activeTab === 'change-password' && perms.canChangeOwnPassword && (
                <CmsChangePasswordPanel user={user} notify={notify} />
              )}
              {activeTab === 'settings' && isAdmin && settings && (
                <WebsiteSettingsAdminPanel
                  settings={settings}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
