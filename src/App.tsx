import { useEffect, useState } from 'react';
import {
  INITIAL_HERO_STATS,
  INITIAL_NEWS_ARTICLES,
  INITIAL_PARTNER_RECORDS,
  INITIAL_VISITOR_DAILY_STATS,
  INITIAL_VISITOR_LOGS,
  PHYSICAL_VEHICLE_UNITS,
  SERVICES_DATA,
  VEHICLE_MODELS,
  resolveAssetUrl,
} from './data/mobilityData';
import {
  HeroStatItem,
  IndorentFleetCluster,
  Language,
  NewsArticle,
  PageRoute,
  PartnerRecord,
  ServiceItem,
  SubmittedInquiryRecord,
  VehicleCategory,
  VehicleModel,
  VisitorDailyStat,
  VisitorLogEntry,
} from './types/mobility';
import { computeFleetWideTotals } from './utils/fleetLogic';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { AboutPage } from './components/AboutPage';
import { ServicesPage } from './components/ServicesPage';
import { FleetPage } from './components/FleetPage';
import { VehicleDetailPage } from './components/VehicleDetailPage';
import { NewsPage } from './components/NewsPage';
import { PartnershipPage } from './components/PartnershipPage';
import { ContactPage } from './components/ContactPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { AdminAuthSession, AdminLoginPage } from './components/AdminLoginPage';

const STORAGE_KEYS = {
  VEHICLES: 'golden_gemilang_vehicles_v4',
  NEWS: 'golden_gemilang_news_v4',
  HERO_STATS: 'golden_gemilang_hero_stats_v4',
  SERVICES: 'golden_gemilang_services_v4',
  PARTNERS: 'golden_gemilang_partners_v4',
  VISITOR_STATS: 'golden_gemilang_visitor_stats_v4',
  VISITOR_LOGS: 'golden_gemilang_visitor_logs_v4',
  LANG: 'golden_gemilang_lang_v4',
  ADMIN_SESSION: 'golden_gemilang_admin_session_v1',
};

const ROUTE_TITLES: Record<PageRoute, string> = {
  home: 'Beranda — Golden Gemilang Rentcar (PT. Golden Gemilang Transindo)',
  about: 'Profil Perusahaan — PT. Golden Gemilang Transindo',
  services: 'Layanan Sewa Mobil Lepas Kunci, +Supir & Corporate',
  'corporate-solutions': 'Sewa Mobil Bulanan & Kontrak Corporate (B2B)',
  'personal-rental': 'Sewa Mobil Harian, Mingguan & Lepas Kunci (B2C)',
  fleet: 'Katalog Armada & Daftar Harga (2 Baris, 3 Baris, Family + Driver)',
  'vehicle-detail': 'Detail Unit — Golden Gemilang Rentcar Bekasi',
  news: 'Info & Promo Sewa Mobil Golden Gemilang Rentcar',
  partnership: 'Mitra & Target Pasar Golden Gemilang Transindo',
  contact: 'Hubungi Admin WhatsApp & Lokasi Kantor/Garasi Bekasi',
  admin: 'Dashboard Admin — PT. Golden Gemilang Transindo',
};

export default function App() {
  // Primary Language: Bahasa Indonesia ('id') by default, switchable to English ('en')
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LANG);
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  const [currentPage, setCurrentPage] = useState<PageRoute>(() => {
    const pathname = window.location.pathname.replace(/\/+$/, '');
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (pathname === '/admin' || pathname.endsWith('/admin') || hash === 'admin') {
      return 'admin';
    }
    return 'home';
  });
  const [adminSession, setAdminSession] = useState<AdminAuthSession | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.email === 'string') {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return null;
  });
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('VM-TYT-INR-24');
  const [fleetClusterFilter, setFleetClusterFilter] = useState<
    'All' | IndorentFleetCluster
  >('All');

  // Dynamic Vehicle Catalog State (persisted for Admin CRUD)
  const [vehicles, setVehicles] = useState<VehicleModel[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.VEHICLES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((v: VehicleModel) => ({
            ...v,
            images: (v.images || []).map((img) => ({
              ...img,
              url: resolveAssetUrl(img.url),
            })),
          }));
        }
      }
    } catch {
      // fallback to default
    }
    return VEHICLE_MODELS;
  });

  // Dynamic Hero Stats State (persisted for Admin Beranda Composition)
  const [heroStats, setHeroStats] = useState<HeroStatItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HERO_STATS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_HERO_STATS;
  });

  // Dynamic Services State (persisted for Admin Layanan CRUD)
  const [services, setServices] = useState<ServiceItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SERVICES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((s: ServiceItem) => ({
            ...s,
            imageUrl: resolveAssetUrl(s.imageUrl),
          }));
        }
      }
    } catch {
      // fallback
    }
    return SERVICES_DATA;
  });

  // Dynamic Partners / Portfolio State (persisted for Admin Portofolio CRUD)
  const [partners, setPartners] = useState<PartnerRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PARTNERS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_PARTNER_RECORDS;
  });

  // Dynamic News Articles State (persisted for Admin CMS)
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.NEWS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((n: NewsArticle) => ({
            ...n,
            imageUrl: resolveAssetUrl(n.imageUrl),
          }));
        }
      }
    } catch {
      // fallback to default
    }
    return INITIAL_NEWS_ARTICLES;
  });

  // Dynamic Website Visitor Analytics State
  const [visitorStats, setVisitorStats] = useState<VisitorDailyStat[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.VISITOR_STATS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_VISITOR_DAILY_STATS;
  });

  const [visitorLogs, setVisitorLogs] = useState<VisitorLogEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.VISITOR_LOGS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_VISITOR_LOGS;
  });

  const [submittedInquiries, setSubmittedInquiries] = useState<
    SubmittedInquiryRecord[]
  >([]);
  const [contactTab, setContactTab] = useState<'corporate' | 'personal'>('corporate');
  const [prefillVehicle, setPrefillVehicle] = useState<string>('');

  // Persist admin-editable state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(vehicles));
    } catch {
      // ignore storage quota errors
    }
  }, [vehicles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HERO_STATS, JSON.stringify(heroStats));
    } catch {
      // ignore
    }
  }, [heroStats]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));
    } catch {
      // ignore
    }
  }, [services]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PARTNERS, JSON.stringify(partners));
    } catch {
      // ignore
    }
  }, [partners]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NEWS, JSON.stringify(newsArticles));
    } catch {
      // ignore
    }
  }, [newsArticles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.VISITOR_STATS, JSON.stringify(visitorStats));
    } catch {
      // ignore
    }
  }, [visitorStats]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.VISITOR_LOGS, JSON.stringify(visitorLogs));
    } catch {
      // ignore
    }
  }, [visitorLogs]);

  const handleToggleLang = (nextLang: Language) => {
    setLang(nextLang);
    try {
      localStorage.setItem(STORAGE_KEYS.LANG, nextLang);
    } catch {
      // ignore
    }
  };

  // Record a page visit in the visitor tracker
  const recordPageVisit = (route: PageRoute, customTitle?: string) => {
    setVisitorStats((prev) => {
      if (prev.length === 0) return prev;
      const updated = [...prev];
      const lastIdx = updated.length - 1;
      updated[lastIdx] = {
        ...updated[lastIdx],
        pageViews: updated[lastIdx].pageViews + 1,
      };
      return updated;
    });

    const newLog: VisitorLogEntry = {
      id: `VIS-${Math.floor(100 + Math.random() * 899)}`,
      timestamp: 'Baru saja',
      pageRoute: route,
      pageTitle: customTitle || ROUTE_TITLES[route] || route,
      visitorSource: 'Akses Langsung',
      deviceType: window.innerWidth < 768 ? 'Mobile' : 'Desktop',
      cityLocation: 'Jakarta',
    };
    setVisitorLogs((prev) => [newLog, ...prev.slice(0, 24)]);
  };

  const handleNavigate = (
    page: PageRoute,
    options?: {
      vehicleId?: string;
      categoryFilter?: VehicleCategory | 'All';
      inquiryTab?: 'corporate' | 'personal';
      prefillVehicle?: string;
    }
  ) => {
    let targetTitle = ROUTE_TITLES[page];
    if (options?.vehicleId) {
      setSelectedVehicleId(options.vehicleId);
      const found = vehicles.find((v) => v.id === options.vehicleId);
      if (found) {
        targetTitle = `Sewa Mobil ${found.brand} ${found.model}`;
      }
    }
    if (options?.inquiryTab) {
      setContactTab(options.inquiryTab);
    }
    if (options?.prefillVehicle !== undefined) {
      setPrefillVehicle(options.prefillVehicle);
    }

    setCurrentPage(page);
    recordPageVisit(page, targetTitle);

    if (page === 'admin') {
      if (!window.location.pathname.endsWith('/admin')) {
        window.history.pushState(null, '', '/admin');
      }
    } else {
      const nextUrl = page === 'home' ? '/' : `/#${page}`;
      window.history.pushState(null, '', nextUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectVehicle = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    const found = vehicles.find((v) => v.id === vehicleId);
    setCurrentPage('vehicle-detail');
    recordPageVisit(
      'vehicle-detail',
      found ? `Sewa Mobil ${found.brand} ${found.model}` : 'Detail Unit Kendaraan'
    );
    window.history.pushState(null, '', '/#vehicle-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLoginSuccess = (session: AdminAuthSession) => {
    setAdminSession(session);
    try {
      localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(session));
    } catch {
      // ignore
    }
  };

  const handleAdminLogout = () => {
    setAdminSession(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    } catch {
      // ignore
    }
  };

  // Sync route from URL pathname (/admin) and hash
  useEffect(() => {
    const validRoutes: PageRoute[] = [
      'home',
      'about',
      'services',
      'corporate-solutions',
      'personal-rental',
      'fleet',
      'vehicle-detail',
      'news',
      'partnership',
      'contact',
      'admin',
    ];

    const syncFromUrl = () => {
      const pathname = window.location.pathname.replace(/\/+$/, '');
      const hash = window.location.hash.replace(/^#\/?/, '') as PageRoute;

      if (pathname === '/admin' || pathname.endsWith('/admin') || hash === 'admin') {
        setCurrentPage('admin');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      if (hash && validRoutes.includes(hash)) {
        setCurrentPage(hash);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (!hash) {
        setCurrentPage('home');
      }
    };

    syncFromUrl();
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey && e.key.toLowerCase() === 'a') || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a')) {
        e.preventDefault();
        setCurrentPage('admin');
        if (!window.location.pathname.endsWith('/admin')) {
          window.history.pushState(null, '', '/admin');
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Cross-tab real-time sync so editing in /admin immediately updates open public catalog tabs
  useEffect(() => {
    const normalizeVehicles = (list: VehicleModel[]): VehicleModel[] =>
      list.map((v) => ({
        ...v,
        images: (v.images || []).map((img) => ({
          ...img,
          url: resolveAssetUrl(img.url),
        })),
      }));

    const normalizeNews = (list: NewsArticle[]): NewsArticle[] =>
      list.map((n) => ({
        ...n,
        imageUrl: resolveAssetUrl(n.imageUrl),
      }));

    const normalizeServices = (list: ServiceItem[]): ServiceItem[] =>
      list.map((s) => ({
        ...s,
        imageUrl: resolveAssetUrl(s.imageUrl),
      }));

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.VEHICLES && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setVehicles(normalizeVehicles(parsed));
          }
        } catch {
          // ignore
        }
      } else if (e.key === STORAGE_KEYS.HERO_STATS && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setHeroStats(parsed);
          }
        } catch {
          // ignore
        }
      } else if (e.key === STORAGE_KEYS.SERVICES && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setServices(normalizeServices(parsed));
          }
        } catch {
          // ignore
        }
      } else if (e.key === STORAGE_KEYS.PARTNERS && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setPartners(parsed);
          }
        } catch {
          // ignore
        }
      } else if (e.key === STORAGE_KEYS.NEWS && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            setNewsArticles(normalizeNews(parsed));
          }
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('golden_gemilang_sync_v4');
        channel.onmessage = (event) => {
          const data = event.data;
          if (!data || typeof data !== 'object') return;
          if (data.type === 'VEHICLES_UPDATED' && Array.isArray(data.payload)) {
            setVehicles(normalizeVehicles(data.payload));
          } else if (data.type === 'HERO_STATS_UPDATED' && Array.isArray(data.payload)) {
            setHeroStats(data.payload);
          } else if (data.type === 'SERVICES_UPDATED' && Array.isArray(data.payload)) {
            setServices(normalizeServices(data.payload));
          } else if (data.type === 'PARTNERS_UPDATED' && Array.isArray(data.payload)) {
            setPartners(data.payload);
          } else if (data.type === 'NEWS_UPDATED' && Array.isArray(data.payload)) {
            setNewsArticles(normalizeNews(data.payload));
          } else if (data.type === 'RESET_DEFAULT') {
            setVehicles(VEHICLE_MODELS);
            setHeroStats(INITIAL_HERO_STATS);
            setServices(SERVICES_DATA);
            setPartners(INITIAL_PARTNER_RECORDS);
            setNewsArticles(INITIAL_NEWS_ARTICLES);
          }
        };
      }
    } catch {
      // ignore if BroadcastChannel unsupported
    }

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      if (channel) {
        channel.close();
      }
    };
  }, []);

  const broadcastSync = (type: string, payload?: unknown) => {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('golden_gemilang_sync_v4');
        ch.postMessage({ type, payload });
        ch.close();
      }
    } catch {
      // ignore
    }
  };

  // Admin Handlers
  const handleSaveVehicle = (vehicle: VehicleModel, isNew: boolean) => {
    setVehicles((prev) => {
      const next = isNew
        ? [vehicle, ...prev]
        : prev.map((v) => (v.id === vehicle.id ? vehicle : v));
      try {
        localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(next));
      } catch {
        // ignore
      }
      broadcastSync('VEHICLES_UPDATED', next);
      return next;
    });
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    setVehicles((prev) => {
      const next = prev.filter((v) => v.id !== vehicleId);
      if (selectedVehicleId === vehicleId && next.length > 0) {
        setSelectedVehicleId(next[0].id);
      }
      try {
        localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(next));
      } catch {
        // ignore
      }
      broadcastSync('VEHICLES_UPDATED', next);
      return next;
    });
  };

  const handleSaveHeroStats = (nextStats: HeroStatItem[]) => {
    setHeroStats(nextStats);
    try {
      localStorage.setItem(STORAGE_KEYS.HERO_STATS, JSON.stringify(nextStats));
    } catch {
      // ignore
    }
    broadcastSync('HERO_STATS_UPDATED', nextStats);
  };

  const handleSaveService = (service: ServiceItem, isNew: boolean) => {
    setServices((prev) => {
      const next = isNew
        ? [service, ...prev]
        : prev.map((s) => (s.id === service.id ? service : s));
      try {
        localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(next));
      } catch {
        // ignore
      }
      broadcastSync('SERVICES_UPDATED', next);
      return next;
    });
  };

  const handleDeleteService = (serviceId: string) => {
    setServices((prev) => {
      const next = prev.filter((s) => s.id !== serviceId);
      try {
        localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(next));
      } catch {
        // ignore
      }
      broadcastSync('SERVICES_UPDATED', next);
      return next;
    });
  };

  const handleSavePartner = (partner: PartnerRecord, isNew: boolean) => {
    setPartners((prev) => {
      const next = isNew
        ? [partner, ...prev]
        : prev.map((p) => (p.id === partner.id ? partner : p));
      try {
        localStorage.setItem(STORAGE_KEYS.PARTNERS, JSON.stringify(next));
      } catch {
        // ignore
      }
      broadcastSync('PARTNERS_UPDATED', next);
      return next;
    });
  };

  const handleDeletePartner = (partnerId: string) => {
    setPartners((prev) => {
      const next = prev.filter((p) => p.id !== partnerId);
      try {
        localStorage.setItem(STORAGE_KEYS.PARTNERS, JSON.stringify(next));
      } catch {
        // ignore
      }
      broadcastSync('PARTNERS_UPDATED', next);
      return next;
    });
  };

  const handleAddNewsArticle = (article: NewsArticle) => {
    setNewsArticles((prev) => {
      const next = [article, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.NEWS, JSON.stringify(next));
      } catch {
        // ignore
      }
      broadcastSync('NEWS_UPDATED', next);
      return next;
    });
  };

  const handleDeleteNewsArticle = (articleId: string) => {
    setNewsArticles((prev) => {
      const next = prev.filter((a) => a.id !== articleId);
      try {
        localStorage.setItem(STORAGE_KEYS.NEWS, JSON.stringify(next));
      } catch {
        // ignore
      }
      broadcastSync('NEWS_UPDATED', next);
      return next;
    });
  };

  const handleSimulateVisitor = () => {
    const sampleCities = [
      'Bekasi Utara',
      'Tambun Utara',
      'Cikarang',
      'Jakarta Timur',
      'Jakarta Selatan',
      'Karawang',
      'Depok',
    ];
    const sampleSources: VisitorLogEntry['visitorSource'][] = [
      'Pencarian Organik (Google)',
      'Referral Korporat B2B',
      'Kampanye WhatsApp',
      'Akses Langsung',
    ];
    const samplePages: { route: PageRoute; title: string }[] = [
      { route: 'vehicle-detail', title: 'Sewa Mobil Toyota Innova Reborn' },
      { route: 'fleet', title: 'Katalog Armada Kami (MPV & SUV)' },
      { route: 'home', title: 'Beranda — Golden Gemilang Rentcar' },
      { route: 'services', title: 'Layanan Sewa Lepas Kunci & Corporate' },
    ];

    const pickedPage = samplePages[Math.floor(Math.random() * samplePages.length)];
    const pickedCity = sampleCities[Math.floor(Math.random() * sampleCities.length)];
    const pickedSource =
      sampleSources[Math.floor(Math.random() * sampleSources.length)];

    setVisitorStats((prev) => {
      if (prev.length === 0) return prev;
      const updated = [...prev];
      const lastIdx = updated.length - 1;
      updated[lastIdx] = {
        ...updated[lastIdx],
        visitors: updated[lastIdx].visitors + 1,
        pageViews: updated[lastIdx].pageViews + 2,
      };
      return updated;
    });

    const simulatedLog: VisitorLogEntry = {
      id: `VIS-${Math.floor(100 + Math.random() * 899)}`,
      timestamp: 'Baru saja',
      pageRoute: pickedPage.route,
      pageTitle: pickedPage.title,
      visitorSource: pickedSource,
      deviceType: Math.random() > 0.4 ? 'Desktop' : 'Mobile',
      cityLocation: pickedCity,
    };
    setVisitorLogs((prev) => [simulatedLog, ...prev.slice(0, 24)]);
  };

  const handleResetDefaultData = () => {
    setVehicles(VEHICLE_MODELS);
    setHeroStats(INITIAL_HERO_STATS);
    setServices(SERVICES_DATA);
    setPartners(INITIAL_PARTNER_RECORDS);
    setNewsArticles(INITIAL_NEWS_ARTICLES);
    setVisitorStats(INITIAL_VISITOR_DAILY_STATS);
    setVisitorLogs(INITIAL_VISITOR_LOGS);
    try {
      localStorage.removeItem(STORAGE_KEYS.VEHICLES);
      localStorage.removeItem(STORAGE_KEYS.HERO_STATS);
      localStorage.removeItem(STORAGE_KEYS.SERVICES);
      localStorage.removeItem(STORAGE_KEYS.PARTNERS);
      localStorage.removeItem(STORAGE_KEYS.NEWS);
      localStorage.removeItem(STORAGE_KEYS.VISITOR_STATS);
      localStorage.removeItem(STORAGE_KEYS.VISITOR_LOGS);
    } catch {
      // ignore
    }
    broadcastSync('RESET_DEFAULT');
  };

  const handleAddPartner = (newPartner: PartnerRecord) => {
    handleSavePartner(newPartner, true);
  };

  const handleRecordInquiry = (record: SubmittedInquiryRecord) => {
    setSubmittedInquiries((prev) => [record, ...prev]);
  };

  const selectedVehicle =
    vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];

  const fleetTotals = computeFleetWideTotals(vehicles, PHYSICAL_VEHICLE_UNITS);

  // Standalone Dedicated Admin Portal Route (/admin)
  if (currentPage === 'admin') {
    if (!adminSession) {
      return (
        <AdminLoginPage
          lang={lang}
          onToggleLang={handleToggleLang}
          onLoginSuccess={handleAdminLoginSuccess}
          onBackToPublicSite={() => handleNavigate('home')}
        />
      );
    }

    return (
      <AdminDashboardPage
        lang={lang}
        onToggleLang={handleToggleLang}
        adminSession={adminSession}
        onLogout={handleAdminLogout}
        vehicles={vehicles}
        units={PHYSICAL_VEHICLE_UNITS}
        newsArticles={newsArticles}
        heroStats={heroStats}
        services={services}
        partners={partners}
        visitorStats={visitorStats}
        visitorLogs={visitorLogs}
        onSaveVehicle={handleSaveVehicle}
        onDeleteVehicle={handleDeleteVehicle}
        onSaveHeroStats={handleSaveHeroStats}
        onSaveService={handleSaveService}
        onDeleteService={handleDeleteService}
        onSavePartner={handleSavePartner}
        onDeletePartner={handleDeletePartner}
        onAddNewsArticle={handleAddNewsArticle}
        onDeleteNewsArticle={handleDeleteNewsArticle}
        onSimulateVisitor={handleSimulateVisitor}
        onResetDefaultData={handleResetDefaultData}
        onSelectVehicle={handleSelectVehicle}
        onNavigate={(page) => handleNavigate(page)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1E293B]">
      <Navbar
        activePage={currentPage}
        onNavigate={(page) => handleNavigate(page)}
        lang={lang}
        onToggleLang={handleToggleLang}
        totalUnitsCount={fleetTotals.totalUnits}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            vehicles={vehicles}
            units={PHYSICAL_VEHICLE_UNITS}
            newsArticles={newsArticles}
            heroStats={heroStats}
            services={services}
            partners={partners}
            lang={lang}
            onNavigate={(page) => handleNavigate(page)}
            onSelectVehicle={handleSelectVehicle}
            onInquireContext={(tab, preferred) =>
              handleNavigate('contact', {
                inquiryTab: tab,
                prefillVehicle: preferred || '',
              })
            }
          />
        )}

        {currentPage === 'about' && <AboutPage onNavigate={handleNavigate} />}

        {(currentPage === 'services' ||
          currentPage === 'corporate-solutions' ||
          currentPage === 'personal-rental') && (
          <ServicesPage
            services={services}
            activeSegment={
              currentPage === 'corporate-solutions'
                ? 'corporate'
                : currentPage === 'personal-rental'
                ? 'personal'
                : 'all'
            }
            onChangeSegment={(segment) => {
              if (segment === 'corporate') {
                setCurrentPage('corporate-solutions');
              } else if (segment === 'personal') {
                setCurrentPage('personal-rental');
              } else {
                setCurrentPage('services');
              }
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'fleet' && (
          <FleetPage
            vehicles={vehicles}
            units={PHYSICAL_VEHICLE_UNITS}
            lang={lang}
            initialCluster={fleetClusterFilter}
            onSelectVehicle={handleSelectVehicle}
            onNavigate={(page) => handleNavigate(page)}
            onInquireVehicle={(vehicleName, _category, tab) =>
              handleNavigate('contact', {
                inquiryTab: tab,
                prefillVehicle: vehicleName,
              })
            }
          />
        )}

        {currentPage === 'vehicle-detail' && selectedVehicle && (
          <VehicleDetailPage
            vehicle={selectedVehicle}
            allVehicles={vehicles}
            units={PHYSICAL_VEHICLE_UNITS}
            lang={lang}
            onNavigate={(page) => handleNavigate(page)}
            onSelectVehicle={handleSelectVehicle}
            onInquireVehicle={(vehicleName, _category, tab) =>
              handleNavigate('contact', {
                inquiryTab: tab,
                prefillVehicle: vehicleName,
              })
            }
          />
        )}

        {currentPage === 'news' && (
          <NewsPage
            articles={newsArticles}
            lang={lang}
            onNavigate={(page) => handleNavigate(page)}
          />
        )}

        {currentPage === 'partnership' && (
          <PartnershipPage
            partners={partners}
            onAddPartner={handleAddPartner}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage
            initialTab={contactTab}
            prefillVehicle={prefillVehicle}
            submittedInquiries={submittedInquiries}
            onRecordInquiry={handleRecordInquiry}
          />
        )}
      </main>

      <Footer
        onNavigate={(page) => handleNavigate(page)}
        lang={lang}
        onSelectCluster={(cluster) => {
          setFleetClusterFilter(cluster);
          handleNavigate('fleet');
        }}
      />
    </div>
  );
}
