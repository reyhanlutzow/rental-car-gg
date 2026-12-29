import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { auth, authFetch, getCustomAdminToken } from './lib/firebase';
import { initGa4Tracking, trackPageView } from './lib/analytics';
import { LanguageProvider } from './i18n/LanguageContext';
import type { PublicSitePayload } from './types/cms';
import { SiteNavbar } from './components/site/SiteNavbar';
import { LandingPage } from './components/site/LandingPage';
import { CompanyProfilePage } from './components/site/CompanyProfilePage';
import { NewsListPage } from './components/site/NewsListPage';
import { NewsDetailPage } from './components/site/NewsDetailPage';
import { GoldenAiChat } from './components/site/GoldenAiChat';
import { CmsAdminLogin, type AdminUserInfo } from './components/admin/CmsAdminLogin';
import { CmsAdminDashboard } from './components/admin/CmsAdminDashboard';
import { isValidAppRole, normalizeRole } from './lib/rbac';
import { ADMIN_LOGIN_VISUAL, BRAND_LOGO_FALLBACK } from './utils/assets';

type ActiveRoute =
  | { view: 'home'; path: string }
  | { view: 'profile'; path: string }
  | { view: 'news-list'; path: string }
  | { view: 'news-detail'; slug: string; path: string }
  | { view: 'admin-login'; path: string }
  | { view: 'admin-dashboard'; path: string };

function parseRouteFromPath(pathname: string): ActiveRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/admin/login' || clean === '/admin') {
    return { view: 'admin-login', path: clean };
  }
  if (clean === '/admin/dashboard') {
    return { view: 'admin-dashboard', path: clean };
  }
  if (clean === '/profil' || clean === '/profile') {
    return { view: 'profile', path: '/profil' };
  }
  if (clean === '/berita') {
    return { view: 'news-list', path: '/berita' };
  }
  const newsMatch = clean.match(/^\/berita\/([a-z0-9-]+)$/i);
  if (newsMatch) {
    return { view: 'news-detail', slug: newsMatch[1].toLowerCase(), path: clean };
  }
  return { view: 'home', path: '/' };
}

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>(() =>
    parseRouteFromPath(window.location.pathname)
  );
  const [siteData, setSiteData] = useState<PublicSitePayload | null>(null);
  const [loadingSite, setLoadingSite] = useState(true);
  const [siteError, setSiteError] = useState('');

  const [adminUser, setAdminUser] = useState<AdminUserInfo | null>(null);
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null);
  const [editorCanPublishNews, setEditorCanPublishNews] = useState(true);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const navigate = useCallback((nextPath: string, replace = false, sectionId?: string) => {
    const urlHash = sectionId ? `#${sectionId}` : '';
    const fullTarget = `${nextPath}${urlHash}`;
    if (replace) {
      window.history.replaceState(null, '', fullTarget);
    } else {
      window.history.pushState(null, '', fullTarget);
    }
    setRoute(parseRouteFromPath(nextPath));
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const fetchPublicSite = useCallback(async () => {
    try {
      const res = await fetch('/api/public/site');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal memuat data website.');
      }
      setSiteData(data);
      setSiteError('');
      if (data.settings?.gaMeasurementId) {
        initGa4Tracking(data.settings.gaMeasurementId);
      }
      if (data.settings?.seoTitle && window.location.pathname === '/') {
        document.title = data.settings.seoTitle;
      }
      if (data.settings?.seoDescription && window.location.pathname === '/') {
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute('content', data.settings.seoDescription);
      }
    } catch (err) {
      setSiteError(err instanceof Error ? err.message : 'Gagal memuat website.');
    } finally {
      setLoadingSite(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicSite();
  }, [fetchPublicSite]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (siteData?.settings?.gaMeasurementId && !route.path.startsWith('/admin')) {
      trackPageView(route.path, document.title);
    }
  }, [route.path, siteData?.settings?.gaMeasurementId]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (getCustomAdminToken()) {
        setAuthChecked(true);
        return;
      }
      if (!fbUser && !window.location.pathname.startsWith('/admin')) {
        setAdminUser(null);
        setAuthChecked(true);
        return;
      }
      try {
        const res = await authFetch('/api/auth/me');
        if (!res.ok) {
          setAdminUser(null);
          setSessionExpiresAt(null);
          if (res.status === 401 && window.location.pathname.startsWith('/admin/dashboard')) {
            setSessionExpiredNotice(true);
          }
          return;
        }
        const data = await res.json();
        const role = normalizeRole(data.user?.role);
        if (data.user && isValidAppRole(role)) {
          setAdminUser({ ...data.user, role });
          setSessionExpiresAt(typeof data.sessionExpiresAt === 'number' ? data.sessionExpiresAt : null);
          setEditorCanPublishNews(data.editorCanPublishNews !== false);
          setSessionExpiredNotice(false);
        } else {
          setAdminUser(null);
          setSessionExpiresAt(null);
        }
      } catch {
        setAdminUser(null);
        setSessionExpiresAt(null);
      } finally {
        setAuthChecked(true);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authChecked) return;
    if (route.view === 'admin-dashboard' && !adminUser) {
      navigate('/admin/login', true);
    } else if (route.view === 'admin-login' && adminUser) {
      navigate('/admin/dashboard', true);
    }
  }, [authChecked, route.view, adminUser, navigate]);

  const handleNavigatePath = (path: string, sectionId?: string) => {
    if (route.path === path && sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate(path, false, sectionId);
  };

  let content: React.ReactNode;

  if (route.view === 'admin-login' || route.view === 'admin-dashboard') {
    if (!authChecked) {
      content = (
        <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6]">
          <Loader2 className="w-6 h-6 animate-spin text-[#D71920]" />
        </div>
      );
    } else if (route.view === 'admin-dashboard' && adminUser) {
      content = (
        <CmsAdminDashboard
          user={adminUser}
          sessionExpiresAt={sessionExpiresAt}
          editorCanPublishNews={editorCanPublishNews}
          onLoggedOut={() => {
            setAdminUser(null);
            setSessionExpiresAt(null);
            setSessionExpiredNotice(false);
            navigate('/admin/login', true);
          }}
          onSessionExpired={() => {
            setAdminUser(null);
            setSessionExpiresAt(null);
            setSessionExpiredNotice(true);
            navigate('/admin/login', true);
          }}
          onOpenPublicSite={() => navigate('/')}
          onPublicDataChanged={fetchPublicSite}
        />
      );
    } else {
      content = (
        <CmsAdminLogin
          brandName={siteData?.settings.brandName || 'Golden Gemilang Rent Car'}
          logoUrl={siteData?.settings.logoUrl || BRAND_LOGO_FALLBACK}
          heroImageUrl={ADMIN_LOGIN_VISUAL}
          sessionExpiredNotice={sessionExpiredNotice}
          onLoginSuccess={(user, meta) => {
            setAdminUser(user);
            setSessionExpiresAt(meta?.sessionExpiresAt ?? null);
            setEditorCanPublishNews(meta?.editorCanPublishNews !== false);
            setSessionExpiredNotice(false);
            navigate('/admin/dashboard', true);
          }}
          onBackHome={() => navigate('/')}
        />
      );
    }
    return <LanguageProvider>{content}</LanguageProvider>;
  }

  if (loadingSite) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-[#D71920]" />
        <p className="text-sm text-[#777777]">Memuat Golden Gemilang Rent Car...</p>
      </div>
    );
  }

  if (siteError || !siteData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F3F4F6] px-6 text-center">
        <h1 className="font-display font-bold text-2xl text-[#252525] mb-2">
          Gagal Memuat Website
        </h1>
        <p className="text-sm text-[#777777] mb-6 max-w-md">
          {siteError || 'Terjadi kendala saat mengambil data dari server.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setLoadingSite(true);
            fetchPublicSite();
          }}
          className="px-6 py-2.5 rounded-lg bg-[#252525] text-white text-sm font-semibold hover:bg-[#383838]"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  return (
    <LanguageProvider>
      <div className="min-h-screen flex flex-col bg-white text-[#252525]">
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <SiteNavbar
          settings={siteData.settings}
          currentPath={route.path}
          onNavigatePath={handleNavigatePath}
        />

        <main className="flex-1">
          {route.view === 'home' && (
            <LandingPage
              data={siteData}
              onNavigatePath={handleNavigatePath}
              onOpenNewsSlug={(slug) => navigate(`/berita/${slug}`)}
              onOpenAdminLogin={() => navigate('/admin/login')}
            />
          )}
          {route.view === 'profile' && (
            <CompanyProfilePage
              data={siteData}
              onNavigatePath={handleNavigatePath}
              onOpenAdminLogin={() => navigate('/admin/login')}
            />
          )}
          {route.view === 'news-list' && (
            <NewsListPage
              data={siteData}
              onNavigatePath={handleNavigatePath}
              onOpenNewsSlug={(slug) => navigate(`/berita/${slug}`)}
              onOpenAdminLogin={() => navigate('/admin/login')}
            />
          )}
          {route.view === 'news-detail' && (
            <NewsDetailPage
              slug={route.slug}
              settings={siteData.settings}
              onBackHome={() => navigate('/berita')}
              onOpenNewsSlug={(slug) => navigate(`/berita/${slug}`)}
            />
          )}
        </main>

        <GoldenAiChat settings={siteData.settings} />
      </div>
    </LanguageProvider>
  );
}
