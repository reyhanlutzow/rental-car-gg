import { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Car,
  ChartNoAxesCombined,
  Crown,
  ExternalLink,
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
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { authFetch, logOut } from '../../lib/firebase';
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
  | 'users'
  | 'change-password'
  | 'settings';

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'analytics', label: 'Website Analytics', icon: ChartNoAxesCombined },
  { id: 'messages', label: 'Pesan Masuk', icon: Inbox },
  { id: 'profile', label: 'Profile Perusahaan', icon: Building2 },
  { id: 'clients', label: 'Portofolio / Klien', icon: Users },
  { id: 'reviews', label: 'Review / Testimoni', icon: MessageSquareQuote },
  { id: 'vehicles', label: 'Katalog Kendaraan', icon: Car },
  { id: 'services', label: 'Layanan', icon: Briefcase },
  { id: 'news', label: 'Berita / News', icon: Newspaper },
  { id: 'location', label: 'Lokasi dan Kontak', icon: MapPin },
  { id: 'users', label: 'Kelola Admin', icon: UserPlus },
  { id: 'change-password', label: 'Ganti Password', icon: KeyRound },
  { id: 'settings', label: 'Pengaturan Website', icon: Settings },
];

interface CmsAdminDashboardProps {
  user: AdminUserInfo;
  onLoggedOut: () => void;
  onOpenPublicSite: () => void;
  onPublicDataChanged: () => void;
}

export function CmsAdminDashboard({
  user,
  onLoggedOut,
  onOpenPublicSite,
  onPublicDataChanged,
}: CmsAdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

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
  const isSuperAdmin = user.role === 'super_admin';

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => {
      setToast((current) => (current?.msg === msg ? null : current));
    }, 3600);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const requests: Promise<Response>[] = [
        authFetch('/api/admin/overview'),
        authFetch('/api/admin/settings'),
        authFetch('/api/admin/vehicles'),
        authFetch('/api/admin/services'),
        authFetch('/api/admin/clients'),
        authFetch('/api/admin/reviews'),
        authFetch('/api/admin/news'),
        authFetch('/api/admin/messages'),
        authFetch('/api/admin/users'),
      ];
      if (isSuperAdmin) {
        requests.push(authFetch('/api/admin/password-resets'));
      }
      const responses = await Promise.all(requests);
      const jsons = await Promise.all(responses.map((r) => r.json()));
      const [ovRes, stRes, vRes, sRes, cRes, rRes, nRes, mRes, uRes, prRes] = responses;
      const [ov, st, v, s, c, r, n, m, u, pr] = jsons;
      if (ovRes.ok) setOverview(ov);
      if (stRes.ok) setSettings(st.settings);
      if (vRes.ok) setVehicles(v.vehicles || []);
      if (sRes.ok) setServices(s.services || []);
      if (cRes.ok) setClients(c.clients || []);
      if (rRes.ok) setReviews(r.reviews || []);
      if (nRes.ok) setNews(n.news || []);
      if (mRes.ok) {
        setMessages(m.messages || []);
        setEmailNotificationConfigured(
          typeof m.emailNotificationConfigured === 'boolean'
            ? m.emailNotificationConfigured
            : undefined
        );
      }
      if (uRes.ok) setAdminAccounts(u.users || []);
      if (prRes && prRes.ok && pr) setResetRequests(pr.requests || []);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal memuat data dashboard.', true);
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, notify]);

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
          {SIDEBAR_ITEMS.map((item) => {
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
                {item.id === 'messages' && (overview?.unreadMessages ?? 0) > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums shrink-0 ${
                      active ? 'bg-white text-[#D71920]' : 'bg-[#D71920] text-white'
                    }`}
                  >
                    {overview?.unreadMessages}
                  </span>
                )}
                {item.id === 'users' && isSuperAdmin && (overview?.pendingPasswordResets ?? 0) > 0 && (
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
              {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3 min-w-0">
            <div className="text-right min-w-0">
              <p className="text-xs font-semibold text-[#252525] truncate flex items-center justify-end gap-1.5">
                <span>{user.name}</span>
                {isSuperAdmin ? (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#252525] text-white text-[10px] font-semibold shrink-0">
                    <Crown className="w-2.5 h-2.5 text-[#D71920]" aria-hidden="true" />
                    Super Admin
                  </span>
                ) : (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#F3F4F6] text-[#777777] text-[10px] font-semibold shrink-0">
                    Admin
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
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200">
                      <h2 className="font-display font-semibold text-base text-[#252525]">
                        Aktivitas Terbaru
                      </h2>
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
                              <th className="py-2.5 px-5">Admin</th>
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
                                <td className="py-3 px-5 text-[#777777]">{log.actorEmail}</td>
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
                  onSettingsChanged={onPublicDataChanged}
                  notify={notify}
                />
              )}
              {activeTab === 'messages' && (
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
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'clients' && (
                <ClientsAdminPanel
                  items={clients}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'reviews' && (
                <ReviewsAdminPanel
                  items={reviews}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'vehicles' && (
                <VehiclesAdminPanel
                  items={vehicles}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'services' && (
                <ServicesAdminPanel
                  items={services}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'news' && (
                <NewsAdminPanel
                  items={news}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'location' && settings && (
                <LocationAdminPanel
                  settings={settings}
                  onReload={handleReloadAfterEdit}
                  notify={notify}
                />
              )}
              {activeTab === 'users' && (
                <AdminUsersPanel
                  items={adminAccounts}
                  resetRequests={resetRequests}
                  currentUserRole={user.role}
                  currentUserEmail={user.email}
                  onReload={loadAll}
                  notify={notify}
                />
              )}
              {activeTab === 'change-password' && (
                <CmsChangePasswordPanel user={user} notify={notify} />
              )}
              {activeTab === 'settings' && settings && (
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
