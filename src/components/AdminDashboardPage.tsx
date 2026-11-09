import React, { useState } from 'react';
import {
  Users,
  CarFront,
  Newspaper,
  DollarSign,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Eye,
  TrendingUp,
  Activity,
  RotateCcw,
  Save,
  X,
  ArrowUpRight,
  Layers,
  LogOut,
  Globe,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { AdminAuthSession } from './AdminLoginPage';
import {
  FuelType,
  IndorentFleetCluster,
  Language,
  NewsArticle,
  PageRoute,
  TransmissionType,
  VehicleCategory,
  VehicleModel,
  VehicleUnit,
  VisitorDailyStat,
  VisitorLogEntry,
} from '../types/mobility';
import { GENERATED_IMAGES } from '../data/mobilityData';
import {
  computeFleetWideTotals,
  computeModelInventorySummary,
  formatCurrencyIdr,
  getVehicleDailyIdr,
  getVehicleMonthlyIdr,
  getVehiclePrimaryImage,
} from '../utils/fleetLogic';

interface AdminDashboardPageProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  adminSession: AdminAuthSession;
  onLogout: () => void;
  vehicles: VehicleModel[];
  units: VehicleUnit[];
  newsArticles: NewsArticle[];
  visitorStats: VisitorDailyStat[];
  visitorLogs: VisitorLogEntry[];
  onSaveVehicle: (vehicle: VehicleModel, isNew: boolean) => void;
  onDeleteVehicle: (vehicleId: string) => void;
  onAddNewsArticle: (article: NewsArticle) => void;
  onDeleteNewsArticle: (articleId: string) => void;
  onSimulateVisitor: () => void;
  onResetDefaultData: () => void;
  onSelectVehicle: (vehicleId: string) => void;
  onNavigate: (page: PageRoute) => void;
}

type AdminTab = 'overview' | 'catalog' | 'units' | 'news';

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  lang,
  onToggleLang,
  adminSession,
  onLogout,
  vehicles,
  units,
  newsArticles,
  visitorStats,
  visitorLogs,
  onSaveVehicle,
  onDeleteVehicle,
  onAddNewsArticle,
  onDeleteNewsArticle,
  onSimulateVisitor,
  onResetDefaultData,
  onSelectVehicle,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Vehicle Form State
  const [editingVehicle, setEditingVehicle] = useState<VehicleModel | null>(null);
  const [isAddingNewVehicle, setIsAddingNewVehicle] = useState(false);

  // Vehicle Form Fields
  const [vBrand, setVBrand] = useState('Toyota');
  const [vModel, setVModel] = useState('');
  const [vYear, setVYear] = useState(2025);
  const [vCluster, setVCluster] = useState<IndorentFleetCluster>('MPV');
  const [vCategory, setVCategory] = useState<VehicleCategory>('MPV');
  const [vTransmission, setVTransmission] = useState<TransmissionType>('Automatic');
  const [vFuel, setVFuel] = useState<FuelType>('Diesel');
  const [vPassengers, setVPassengers] = useState(7);
  const [vDailyIdr, setVDailyIdr] = useState(950000);
  const [vMonthlyIdr, setVMonthlyIdr] = useState(14500000);
  const [vTotalUnits, setVTotalUnits] = useState(25);
  const [vAvailableUnits, setVAvailableUnits] = useState(12);
  const [vDescId, setVDescId] = useState('');
  const [vImageUrl, setVImageUrl] = useState<string>(GENERATED_IMAGES.executiveMpv);

  // News Form State
  const [newsTitleId, setNewsTitleId] = useState('');
  const [newsCategory, setNewsCategory] =
    useState<NewsArticle['category']>('Korporasi & Armada');
  const [newsAuthor, setNewsAuthor] = useState('Tim Manajemen Armada');
  const [newsExcerptId, setNewsExcerptId] = useState('');
  const [newsContentId, setNewsContentId] = useState('');
  const [newsImage, setNewsImage] = useState<string>(GENERATED_IMAGES.heroFleet);

  const fleetTotals = computeFleetWideTotals(vehicles, units);

  // Visitor KPI computations
  const total7DayVisitors = visitorStats.reduce((acc, s) => acc + s.visitors, 0);
  const total7DayPageViews = visitorStats.reduce((acc, s) => acc + s.pageViews, 0);
  const todayVisitors =
    visitorStats.length > 0 ? visitorStats[visitorStats.length - 1].visitors : 0;
  const maxDailyVisitors = Math.max(...visitorStats.map((s) => s.visitors), 1);

  const showToast = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => {
      setStatusBanner(null);
    }, 4000);
  };

  // Start adding new vehicle
  const handleStartAddVehicle = () => {
    setIsAddingNewVehicle(true);
    setEditingVehicle(null);
    setVBrand('Toyota');
    setVModel('');
    setVYear(2025);
    setVCluster('MPV');
    setVCategory('MPV');
    setVTransmission('Automatic');
    setVFuel('Petrol');
    setVPassengers(7);
    setVDailyIdr(1100000);
    setVMonthlyIdr(16500000);
    setVTotalUnits(20);
    setVAvailableUnits(15);
    setVDescId(
      'Unit armada korporat generasi terbaru dengan efisiensi bahan bakar optimal dan dukungan layanan darurat 24 jam di 23 kota.'
    );
    setVImageUrl(GENERATED_IMAGES.innovaReborn);
    setActiveTab('catalog');
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  // Start editing existing vehicle
  const handleStartEditVehicle = (vehicle: VehicleModel) => {
    const inv = computeModelInventorySummary(vehicle.id, units, vehicle);
    setIsAddingNewVehicle(false);
    setEditingVehicle(vehicle);
    setVBrand(vehicle.brand);
    setVModel(vehicle.model);
    setVYear(vehicle.year);
    setVCluster(vehicle.indorentCluster || 'MPV');
    setVCategory(vehicle.category);
    setVTransmission(vehicle.transmission);
    setVFuel(vehicle.fuelType);
    setVPassengers(vehicle.passengerCapacity);
    setVDailyIdr(getVehicleDailyIdr(vehicle));
    setVMonthlyIdr(getVehicleMonthlyIdr(vehicle));
    setVTotalUnits(inv.totalUnits);
    setVAvailableUnits(inv.availableUnits);
    setVDescId(vehicle.descriptionId || vehicle.description);
    setVImageUrl(getVehiclePrimaryImage(vehicle));
    setActiveTab('catalog');
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  const handleVehicleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vBrand.trim() || !vModel.trim()) return;

    const dailyUsd = Math.max(25, Math.round(vDailyIdr / 15500));
    const monthlyUsd = Math.max(400, Math.round(vMonthlyIdr / 15500));

    if (editingVehicle && !isAddingNewVehicle) {
      const safeTotal = Math.max(0, Number(vTotalUnits));
      const safeAvail = Math.min(safeTotal, Math.max(0, Number(vAvailableUnits)));
      const updated: VehicleModel = {
        ...editingVehicle,
        brand: vBrand.trim(),
        model: vModel.trim(),
        year: Number(vYear) || 2025,
        indorentCluster: vCluster,
        category: vCategory,
        transmission: vTransmission,
        fuelType: vFuel,
        passengerCapacity: Number(vPassengers) || 5,
        dailyRateIdr: Number(vDailyIdr) || 500000,
        monthlyRateIdr: Number(vMonthlyIdr) || 8000000,
        dailyBaseRate: dailyUsd,
        monthlyCorporateRate: monthlyUsd,
        totalUnitsOverride: safeTotal,
        availableUnitsOverride: safeAvail,
        status: safeAvail > 0 ? 'Available' : 'High Demand',
        descriptionId: vDescId.trim() || editingVehicle.descriptionId || editingVehicle.description,
        description: vDescId.trim() || editingVehicle.description,
        images: [
          {
            url: vImageUrl,
            caption: `${vBrand.trim()} ${vModel.trim()}`,
          },
          ...(editingVehicle.images?.slice(1) || []),
        ],
      };
      onSaveVehicle(updated, false);
      setEditingVehicle(updated);
      showToast(
        lang === 'id'
          ? `Tersimpan ke Katalog Depan: ${updated.brand} ${updated.model} — ${formatCurrencyIdr(updated.dailyRateIdr)}/hari · Stok ${safeAvail}/${safeTotal} Unit.`
          : `Saved to Public Catalog: ${updated.brand} ${updated.model} (${safeAvail}/${safeTotal} Units).`
      );
    } else {
      const newId = `VM-${vBrand.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-3)}`;
      const safeTotal = Math.max(0, Number(vTotalUnits));
      const safeAvail = Math.min(safeTotal, Math.max(0, Number(vAvailableUnits)));
      const created: VehicleModel = {
        id: newId,
        slug: `${vBrand.toLowerCase()}-${vModel.toLowerCase().replace(/\s+/g, '-')}`,
        brand: vBrand.trim(),
        model: vModel.trim(),
        year: Number(vYear) || 2025,
        category: vCategory,
        indorentCluster: vCluster,
        images: [
          {
            url: vImageUrl,
            caption: `${vBrand.trim()} ${vModel.trim()}`,
          },
          {
            url: GENERATED_IMAGES.heroFleet,
            caption: `${vBrand.trim()} ${vModel.trim()} Fleet`,
          },
        ],
        transmission: vTransmission,
        fuelType: vFuel,
        passengerCapacity: Number(vPassengers) || 7,
        specifications: {
          engine: vFuel === 'Electric' ? 'Permanent Magnet Synchronous EV Motor' : '2.0L DOHC Dual VVT-i',
          powerOutput: '170 PS / 250 Nm',
          drivetrain: 'Automatic Transmission · FWD/RWD',
          luggageCapacity: '4 Large Suitcases',
          safetyFeatures: [
            'ABS + EBD + Brake Assist',
            'Vehicle Stability Control (VSC)',
            'SRS Airbags & ISOFIX',
            'Rear Parking Camera & Sensors',
          ],
          cabinAmenities: [
            'Dual Zone Automatic Climate Control',
            'Apple CarPlay & Android Auto Head Unit',
            'Ergonomic Executive Cabin Seating',
            'GPS Fleet Telemetry Ready',
          ],
          dimensions: '4.750 mm × 1.830 mm × 1.795 mm',
        },
        shortTaglineId: `Pilihan sewa mobil ${vCluster} ${vBrand.trim()} ${vModel.trim()} untuk keluarga, wisata, dan operasional perusahaan.`,
        shortTaglineEn: `Reliable ${vCluster} corporate and personal rental solution: ${vBrand.trim()} ${vModel.trim()}.`,
        descriptionId:
          vDescId.trim() ||
          `Sewa mobil ${vBrand.trim()} ${vModel.trim()} memberikan kenyamanan dan efisiensi optimal bagi kebutuhan mobilitas Anda.`,
        description:
          vDescId.trim() ||
          `${vBrand.trim()} ${vModel.trim()} delivers dependable corporate and executive mobility.`,
        narrativeParagraph2Id:
          'Setiap kontrak sewa dilengkapi perawatan berkala, unit bersih terawat di Garasi Blok E7 No. 1 Bekasi, serta layanan darurat 24 jam.',
        narrativeParagraph2En:
          'Every rental contract includes scheduled maintenance, clean garage-inspected units, and 24/7 emergency support.',
        suitableForId: [
          'Sewa mobil lepas kunci maupun dengan supir profesional',
          'Antar jemput PP Bandara Soekarno-Hatta & Halim',
          'Sewa harian, mingguan, bulanan & kontrak corporate',
        ],
        suitableForEn: [
          'Self-drive or chauffeur-driven rental',
          'Airport transfer (Soekarno-Hatta & Halim)',
          'Daily, weekly, monthly & corporate annual contracts',
        ],
        dailyBaseRate: dailyUsd,
        monthlyCorporateRate: monthlyUsd,
        dailyRateIdr: Number(vDailyIdr) || 450000,
        monthlyRateIdr: Number(vMonthlyIdr) || 8500000,
        totalUnitsOverride: safeTotal,
        availableUnitsOverride: safeAvail,
        currency: 'IDR',
        rentalPackages: [
          {
            id: `pkg-${newId}-1`,
            label: 'Sewa Mobil Bulanan / Kontrak Corporate',
            durationLabel: '/ Bulan',
            pricePerPeriod: monthlyUsd,
            pricePerPeriodIdr: Number(vMonthlyIdr),
            currency: 'IDR',
            includesDriver: false,
            highlights: [
              'Perawatan Berkala & Suku Cadang',
              'Kendaraan Pengganti (Replacement SLA)',
              'Perpanjangan STNK & Administrasi Pajak',
            ],
          },
          {
            id: `pkg-${newId}-2`,
            label: 'Sewa Harian / Pertanggal',
            durationLabel: '/ Hari',
            pricePerPeriod: dailyUsd,
            pricePerPeriodIdr: Number(vDailyIdr),
            currency: 'IDR',
            includesDriver: true,
            highlights: [
              'Bisa Lepas Kunci / Dengan Supir',
              'Layanan Siaga 24 Jam',
              'Unit Siap Pakai & Bersih',
            ],
          },
        ],
        status: safeAvail > 0 ? 'Available' : 'High Demand',
        featured: true,
        idealFor: ['Corporate Fleet', 'Personal & Family'],
      };

      onSaveVehicle(created, true);
      setIsAddingNewVehicle(false);
      setEditingVehicle(created);
      showToast(
        lang === 'id'
          ? `Berhasil menambahkan mobil baru "${created.brand} ${created.model}" ke katalog publik!`
          : `Added new vehicle "${created.brand} ${created.model}" to the catalog!`
      );
    }
  };

  // Set exact unit stock (Available & Total) and immediately persist to front-end catalog
  const handleSetExactUnits = (
    vehicle: VehicleModel,
    rawTotal: number,
    rawAvailable: number
  ) => {
    const nextTotal = Math.max(0, Math.round(rawTotal));
    const nextAvail = Math.min(nextTotal, Math.max(0, Math.round(rawAvailable)));
    const updated: VehicleModel = {
      ...vehicle,
      totalUnitsOverride: nextTotal,
      availableUnitsOverride: nextAvail,
      status: nextAvail > 0 ? 'Available' : 'High Demand',
    };
    onSaveVehicle(updated, false);
    if (editingVehicle?.id === vehicle.id) {
      setEditingVehicle(updated);
      setVTotalUnits(nextTotal);
      setVAvailableUnits(nextAvail);
    }
    showToast(
      lang === 'id'
        ? `Stok ${vehicle.brand} ${vehicle.model} langsung diperbarui di Katalog Depan: ${nextAvail} siap sewa dari ${nextTotal} total unit.`
        : `Updated unit stock for ${vehicle.brand} ${vehicle.model}: ${nextAvail}/${nextTotal} units.`
    );
  };

  // Quick unit adjuster in Total Units & Catalog tabs
  const handleQuickAdjustUnits = (
    vehicle: VehicleModel,
    deltaTotal: number,
    deltaAvailable: number
  ) => {
    const inv = computeModelInventorySummary(vehicle.id, units, vehicle);
    const nextTotal = Math.max(0, inv.totalUnits + deltaTotal);
    const nextAvail = Math.min(
      nextTotal,
      Math.max(0, inv.availableUnits + deltaAvailable)
    );
    handleSetExactUnits(vehicle, nextTotal, nextAvail);
  };

  // Handle News Article Creation
  const handleCreateNewsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitleId.trim() || !newsContentId.trim()) return;

    const newArticle: NewsArticle = {
      id: `NEWS-${Date.now().toString().slice(-4)}`,
      titleId: newsTitleId.trim(),
      titleEn: newsTitleId.trim(),
      category: newsCategory,
      publishedAt: new Date().toISOString().slice(0, 10),
      author: newsAuthor.trim() || 'Redaksi Indorent Aurora',
      readTimeMinutes: Math.max(2, Math.ceil(newsContentId.length / 400)),
      imageUrl: newsImage,
      excerptId:
        newsExcerptId.trim() || newsContentId.trim().slice(0, 160) + '...',
      excerptEn:
        newsExcerptId.trim() || newsContentId.trim().slice(0, 160) + '...',
      contentId: newsContentId.trim(),
      contentEn: newsContentId.trim(),
      featured: true,
    };

    onAddNewsArticle(newArticle);
    setNewsTitleId('');
    setNewsExcerptId('');
    setNewsContentId('');
    showToast(
      lang === 'id'
        ? `Artikel berita "${newArticle.titleId}" berhasil dipublikasikan!`
        : `Published news article "${newArticle.titleId}"!`
    );
  };

  return (
    <div className="bg-[#F1F5F9] min-h-screen pb-20">
      {/* Dedicated Standalone Admin Workspace Topbar (No Public Navbar) */}
      <header className="sticky top-0 z-50 bg-[#050609] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand & Admin Path Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={GENERATED_IMAGES.logo}
              alt="Logo Golden Gemilang Rentcar"
              className="w-9 h-9 rounded-lg object-cover border border-red-500/40 shrink-0"
            />
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="font-display font-bold tracking-tight text-white whitespace-nowrap">
                GOLDEN GEMILANG <span className="text-[#EF4444]">RENTCAR</span>
              </span>
              <span className="text-slate-600" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-xs text-red-400 whitespace-nowrap">
                admin
              </span>
              <span className="hidden md:inline-block text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-300 truncate">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="font-semibold text-white">{adminSession.name}</span>
                <span className="text-slate-400">({adminSession.email})</span>
              </span>
            </div>
          </div>

          {/* Zone 2: Workspace Actions, Language Switcher, Public Preview & Logout */}
          <div className="flex items-center gap-2.5 shrink-0">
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
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-medium text-slate-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden sm:inline">
                {lang === 'id' ? 'Lihat Website Publik' : 'View Public Website'}
              </span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Keluar (Logout)' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Top Admin Header Bar */}
      <div className="bg-[#090A0F] text-white border-b border-red-500/20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-red-400 mb-2">
                <Activity className="w-3.5 h-3.5" />
                <span>PT. GOLDEN GEMILANG TRANSINDO · EXECUTIVE ADMIN PORTAL</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300">
                  {lang === 'id'
                    ? `Masuk pukul ${adminSession.loginAt}`
                    : `Signed in at ${adminSession.loginAt}`}
                </span>
              </div>
              <h1 className="font-serif-display text-3xl sm:text-4xl font-bold">
                {lang === 'id'
                  ? 'Dashboard Admin & Manajemen Katalog Golden Gemilang'
                  : 'Admin Dashboard & Fleet Operations'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {lang === 'id'
                  ? 'Pantau trafik pengunjung website, kelola total unit armada di Garasi Blok E7 No. 1, publikasikan info promo, serta tambah/edit katalog mobil & harganya secara real-time.'
                  : 'Track website visitors, manage total fleet units, publish news articles, and add/edit vehicle catalog items & pricing in real time.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onSimulateVisitor}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>
                  {lang === 'id' ? '+ Simulasikan Pengunjung' : '+ Simulate Visitor'}
                </span>
              </button>
              <button
                type="button"
                onClick={onResetDefaultData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium border border-white/15 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'Reset Data Default' : 'Reset Demo Data'}</span>
              </button>
            </div>
          </div>

          {/* 4 Top-Level KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {/* 1. Visitor Tracking KPI */}
            <div className="p-5 rounded-2xl bg-[#12141D] border border-red-500/25 flex items-start justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-red-400 block">
                  {lang === 'id' ? '1. PENGUNJUNG WEBSITE (7 HARI)' : '1. WEBSITE VISITORS (7D)'}
                </span>
                <span className="font-mono text-3xl font-bold text-white mt-1 block">
                  {total7DayVisitors.toLocaleString('id-ID')}
                </span>
                <span className="text-xs text-emerald-300 mt-1 block">
                  +{todayVisitors.toLocaleString('id-ID')}{' '}
                  {lang === 'id' ? 'pengunjung hari ini' : 'visitors today'} ·{' '}
                  {total7DayPageViews.toLocaleString('id-ID')} views
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>

            {/* 2. Total Units KPI */}
            <div className="p-5 rounded-2xl bg-[#12141D] border border-red-500/25 flex items-start justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-red-400 block">
                  {lang === 'id' ? '2. TOTAL UNIT ARMADA' : '2. TOTAL FLEET UNITS'}
                </span>
                <span className="font-mono text-3xl font-bold text-white mt-1 block">
                  {fleetTotals.totalUnits.toLocaleString('id-ID')} Unit
                </span>
                <span className="text-xs text-emerald-300 mt-1 block">
                  {fleetTotals.availableUnits}{' '}
                  {lang === 'id' ? 'tersedia' : 'available'} ·{' '}
                  {fleetTotals.rentedOrAssignedUnits}{' '}
                  {lang === 'id' ? 'disewa' : 'rented'}
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                <CarFront className="w-5 h-5" />
              </div>
            </div>

            {/* 3. Vehicle Catalog Models KPI */}
            <div className="p-5 rounded-2xl bg-[#12141D] border border-red-500/25 flex items-start justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-red-400 block">
                  {lang === 'id' ? '3. KATALOG MOBIL & HARGA' : '3. VEHICLE CATALOG'}
                </span>
                <span className="font-mono text-3xl font-bold text-white mt-1 block">
                  {vehicles.length} Tipe
                </span>
                <span className="text-xs text-slate-300 mt-1 block">
                  {lang === 'id'
                    ? 'Mulai Rp 425rb - Rp 3,0jt / hari'
                    : 'Active IDR Daily & Monthly Rates'}
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>

            {/* 4. News Articles KPI */}
            <div className="p-5 rounded-2xl bg-[#12141D] border border-red-500/25 flex items-start justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-red-400 block">
                  {lang === 'id' ? '4. ARTIKEL & BERITA' : '4. NEWS ARTICLES'}
                </span>
                <span className="font-mono text-3xl font-bold text-white mt-1 block">
                  {newsArticles.length} Artikel
                </span>
                <span className="text-xs text-red-300 mt-1 block">
                  {lang === 'id'
                    ? 'Tampil langsung di Beranda & Berita'
                    : 'Live on Home & News Portal'}
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
                <Newspaper className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* 4 Admin Module Navigation Tabs */}
          <div className="flex flex-wrap gap-2 mt-8" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'overview'
                  ? 'bg-[#0284C7] text-white shadow-md'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>
                {lang === 'id'
                  ? '1. Track Pengunjung Website'
                  : '1. Website Visitor Tracker'}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'units'}
              onClick={() => setActiveTab('units')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'units'
                  ? 'bg-[#0284C7] text-white shadow-md'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>
                {lang === 'id'
                  ? `2. Total Unit Armada (${fleetTotals.totalUnits})`
                  : `2. Total Fleet Units (${fleetTotals.totalUnits})`}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'catalog'}
              onClick={() => setActiveTab('catalog')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'catalog'
                  ? 'bg-[#0284C7] text-white shadow-md'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              <CarFront className="w-4 h-4" />
              <span>
                {lang === 'id'
                  ? '3. Kelola Katalog Mobil & Harga'
                  : '3. Manage Vehicle Catalog & Prices'}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'news'}
              onClick={() => setActiveTab('news')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'news'
                  ? 'bg-[#0284C7] text-white shadow-md'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              <Newspaper className="w-4 h-4" />
              <span>
                {lang === 'id'
                  ? '4. Tambah & Kelola Artikel News'
                  : '4. Add & Manage News Articles'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {statusBanner && (
          <div
            role="status"
            className="p-4 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-between shadow-md"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: TRACK PENGUNJUNG WEBSITE */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* 7-Day Visitor Bar Chart */}
              <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif-display text-xl font-bold text-slate-900">
                      {lang === 'id'
                        ? 'Grafik Pengunjung Website (7 Hari Terakhir)'
                        : 'Daily Website Visitors & Pageviews (Last 7 Days)'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {lang === 'id'
                        ? 'Data diperbarui otomatis setiap kali pengunjung membuka halaman.'
                        : 'Automatically tracks visitor sessions and pageviews in real time.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSimulateVisitor}
                    className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0284C7] text-xs font-bold cursor-pointer"
                  >
                    {lang === 'id'
                      ? '+ Catat Kunjungan Baru'
                      : '+ Record New Visit'}
                  </button>
                </div>

                {/* Visual Bar Chart */}
                <div className="grid grid-cols-7 gap-3 items-end h-52 pt-6 px-2 border-b border-slate-200">
                  {visitorStats.map((stat) => {
                    const heightPct = Math.max(
                      18,
                      Math.round((stat.visitors / maxDailyVisitors) * 100)
                    );
                    return (
                      <div
                        key={stat.dateLabel}
                        className="flex flex-col items-center justify-end h-full gap-2"
                      >
                        <span className="font-mono text-[11px] font-bold text-[#0284C7]">
                          {stat.visitors}
                        </span>
                        <div
                          className="w-full max-w-[42px] rounded-t-lg bg-gradient-to-t from-[#041226] to-[#0284C7] transition-all"
                          style={{ height: `${heightPct}%` }}
                          title={`${stat.dateLabel}: ${stat.visitors} pengunjung, ${stat.pageViews} pageviews`}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="grid grid-cols-7 gap-3 text-center text-[11px] font-mono text-slate-500">
                  {visitorStats.map((stat) => (
                    <div key={stat.dateLabel}>{stat.dateLabel}</div>
                  ))}
                </div>
              </div>

              {/* Top Pages & Traffic Sources */}
              <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-6">
                <div>
                  <h3 className="font-serif-display text-lg font-bold text-slate-900">
                    {lang === 'id'
                      ? 'Halaman Paling Banyak Dikunjungi'
                      : 'Top Visited Pages'}
                  </h3>
                  <div className="space-y-3 mt-4">
                    {[
                      {
                        page: '/rental-mobil/innova-reborn',
                        label: 'Sewa Mobil Toyota Innova Reborn',
                        pct: 42,
                        views: '2.840 views',
                      },
                      {
                        page: '/',
                        label: 'Beranda — Sewa Mobil Perusahaan',
                        pct: 28,
                        views: '1.920 views',
                      },
                      {
                        page: '/armada',
                        label: 'Katalog Armada Lengkap',
                        pct: 18,
                        views: '1.210 views',
                      },
                      {
                        page: '/berita',
                        label: 'Berita & Artikel Korporat',
                        pct: 12,
                        views: '815 views',
                      },
                    ].map((row) => (
                      <div key={row.page} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">
                            {row.label}
                          </span>
                          <span className="font-mono text-slate-500">
                            {row.views} ({row.pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-[#0284C7] rounded-full"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold mb-3">
                    {lang === 'id' ? 'SUMBER TRAFIK PENGUNJUNG' : 'TRAFFIC SOURCES'}
                  </h4>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <span className="text-slate-400 block">Google Organic</span>
                      <span className="font-mono font-bold text-sm text-slate-900">
                        48.5%
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <span className="text-slate-400 block">Direct Corporate</span>
                      <span className="font-mono font-bold text-sm text-slate-900">
                        29.2%
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <span className="text-slate-400 block">WhatsApp Concierge</span>
                      <span className="font-mono font-bold text-sm text-slate-900">
                        14.8%
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <span className="text-slate-400 block">LinkedIn B2B</span>
                      <span className="font-mono font-bold text-sm text-slate-900">
                        7.5%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Visitor Log Table */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif-display text-lg font-bold text-slate-900">
                    {lang === 'id'
                      ? 'Log Aktivitas Pengunjung Real-Time'
                      : 'Real-Time Visitor Session Log'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {lang === 'id'
                      ? 'Menampilkan riwayat kunjungan halaman secara langsung.'
                      : 'Displays live page visits across the application.'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-mono font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Tracking Aktif
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase">
                      <th className="py-2.5 pr-4">ID Sesi</th>
                      <th className="py-2.5 px-4">Waktu</th>
                      <th className="py-2.5 px-4">Halaman Dikunjungi</th>
                      <th className="py-2.5 px-4">Kota Asal</th>
                      <th className="py-2.5 px-4">Perangkat</th>
                      <th className="py-2.5 pl-4">Sumber</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visitorLogs.slice(0, 10).map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-4 font-mono font-bold text-slate-800">
                          {log.id}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-500">
                          {log.timestamp}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-[#0284C7]">
                          {log.pageTitle}
                        </td>
                        <td className="py-2.5 px-4 text-slate-700">{log.cityLocation}</td>
                        <td className="py-2.5 px-4 text-slate-600">{log.deviceType}</td>
                        <td className="py-2.5 pl-4">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px]">
                            {log.visitorSource}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TOTAL UNIT & INVENTARIS ARMADA */}
        {activeTab === 'units' && (
          <div className="space-y-6">
            {/* Cluster Breakdown Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {(['MPV', 'SUV', 'Luxury', 'EV', 'Niaga'] as IndorentFleetCluster[]).map(
                (cl) => {
                  const data = fleetTotals.byCluster[cl] || {
                    models: 0,
                    units: 0,
                    available: 0,
                  };
                  return (
                    <div
                      key={cl}
                      className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded bg-[#041226] text-sky-300 font-mono text-xs font-bold">
                          {cl}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">
                          {data.models} Model
                        </span>
                      </div>
                      <p className="font-mono text-2xl font-bold text-slate-900">
                        {data.units} Unit
                      </p>
                      <p className="text-xs text-emerald-600 font-semibold">
                        {data.available}{' '}
                        {lang === 'id' ? 'unit siap sewa' : 'units available'}
                      </p>
                    </div>
                  );
                }
              )}
            </div>

            {/* Interactive Unit Stock Table per Vehicle Model */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    {lang === 'id'
                      ? `Rincian Stok & Total Unit Armada per Tipe Mobil (Ready: ${fleetTotals.availableUnits} / Total: ${fleetTotals.totalUnits} Unit)`
                      : `Fleet Unit Inventory by Vehicle Model (Total: ${fleetTotals.totalUnits} Units)`}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {lang === 'id'
                      ? 'Ketik angka langsung atau gunakan tombol - / + untuk mengubah Total Unit maupun Unit Siap Sewa. Perubahan otomatis tersimpan ke Katalog Depan.'
                      : 'Type directly or use - / + buttons to update Total Units or Available Units.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('fleet')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Lihat Katalog Depan</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase">
                      <th className="py-3 pr-4">Model Kendaraan</th>
                      <th className="py-3 px-3">Kategori</th>
                      <th className="py-3 px-3">Total Unit Armada</th>
                      <th className="py-3 px-3">Unit Siap Sewa (Ready)</th>
                      <th className="py-3 px-3">Sedang Disewa</th>
                      <th className="py-3 pl-3">Aksi Cepat Stok</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {vehicles.map((v) => {
                      const inv = computeModelInventorySummary(v.id, units, v);
                      return (
                        <tr key={v.id} className="hover:bg-slate-50">
                          <td className="py-3 pr-4">
                            <div className="font-bold text-slate-900">
                              {v.brand} {v.model}
                            </div>
                            <div className="font-mono text-[10px] text-slate-400">
                              {formatCurrencyIdr(getVehicleDailyIdr(v))}/hari · {v.id}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded bg-red-50 text-[#DC2626] font-mono text-[10px] font-bold">
                              {v.indorentCluster || 'MPV'}
                            </span>
                          </td>
                          {/* Direct Total Units Control */}
                          <td className="py-3 px-3">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(
                                    v,
                                    Math.max(0, inv.totalUnits - 1),
                                    Math.min(
                                      Math.max(0, inv.totalUnits - 1),
                                      inv.availableUnits
                                    )
                                  )
                                }
                                className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono font-bold flex items-center justify-center cursor-pointer"
                                title="Kurangi Total Unit"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min={0}
                                value={inv.totalUnits}
                                onChange={(e) => {
                                  const nextTotal = Math.max(0, Number(e.target.value));
                                  handleSetExactUnits(
                                    v,
                                    nextTotal,
                                    Math.min(nextTotal, inv.availableUnits)
                                  );
                                }}
                                aria-label={`Total unit ${v.brand} ${v.model}`}
                                className="w-14 px-1.5 py-1 text-center rounded border border-slate-300 font-mono font-bold text-slate-900"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(
                                    v,
                                    inv.totalUnits + 1,
                                    inv.availableUnits + 1
                                  )
                                }
                                className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono font-bold flex items-center justify-center cursor-pointer"
                                title="Tambah Total Unit"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          {/* Direct Available (Ready) Units Control */}
                          <td className="py-3 px-3">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(
                                    v,
                                    inv.totalUnits,
                                    Math.max(0, inv.availableUnits - 1)
                                  )
                                }
                                className="w-6 h-6 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-mono font-bold flex items-center justify-center cursor-pointer"
                                title="Kurangi Unit Ready"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min={0}
                                max={inv.totalUnits}
                                value={inv.availableUnits}
                                onChange={(e) => {
                                  const nextAvail = Math.max(0, Number(e.target.value));
                                  const nextTotal = Math.max(inv.totalUnits, nextAvail);
                                  handleSetExactUnits(v, nextTotal, nextAvail);
                                }}
                                aria-label={`Unit siap sewa ${v.brand} ${v.model}`}
                                className={`w-14 px-1.5 py-1 text-center rounded border font-mono font-bold ${
                                  inv.availableUnits > 0
                                    ? 'border-emerald-300 text-emerald-700 bg-emerald-50/40'
                                    : 'border-rose-300 text-rose-700 bg-rose-50/40'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(
                                    v,
                                    Math.max(inv.totalUnits, inv.availableUnits + 1),
                                    inv.availableUnits + 1
                                  )
                                }
                                className="w-6 h-6 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-mono font-bold flex items-center justify-center cursor-pointer"
                                title="Tambah Unit Ready"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-600">
                            {inv.rentedOrAssignedUnits} Unit
                          </td>
                          <td className="py-3 pl-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(v, inv.totalUnits, 0)
                                }
                                className="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-mono font-bold text-[10px] cursor-pointer"
                              >
                                Set Habis (0)
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(
                                    v,
                                    Math.max(1, inv.totalUnits),
                                    Math.max(1, inv.totalUnits)
                                  )
                                }
                                className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-mono font-bold text-[10px] cursor-pointer"
                              >
                                Semua Ready
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStartEditVehicle(v)}
                                className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[10px] cursor-pointer"
                              >
                                Edit Harga
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: KELOLA KATALOG MOBIL & HARGA (ADD / EDIT VEHICLE & PRICE) */}
        {activeTab === 'catalog' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Add / Edit Form */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#DC2626] font-bold block">
                    {editingVehicle && !isAddingNewVehicle
                      ? `EDIT MODEL: ${editingVehicle.id}`
                      : 'FORM TAMBAH MOBIL BARU'}
                  </span>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    {editingVehicle && !isAddingNewVehicle
                      ? `Edit ${editingVehicle.brand} ${editingVehicle.model}`
                      : lang === 'id'
                      ? 'Tambah Mobil & Harga Sewa Baru'
                      : 'Add New Vehicle & Pricing'}
                  </h2>
                </div>
                {editingVehicle && (
                  <button
                    type="button"
                    onClick={handleStartAddVehicle}
                    className="text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    + Buat Baru
                  </button>
                )}
              </div>

              <form onSubmit={handleVehicleFormSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Merek (Brand) *
                    </label>
                    <input
                      type="text"
                      required
                      value={vBrand}
                      onChange={(e) => setVBrand(e.target.value)}
                      placeholder="Contoh: Toyota"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Nama Model *
                    </label>
                    <input
                      type="text"
                      required
                      value={vModel}
                      onChange={(e) => setVModel(e.target.value)}
                      placeholder="Contoh: Innova Zenix Hybrid"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Klaster Katalog
                    </label>
                    <select
                      value={vCluster}
                      onChange={(e) =>
                        setVCluster(e.target.value as IndorentFleetCluster)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="MPV">MPV (3 Baris)</option>
                      <option value="SUV">SUV & Crossover</option>
                      <option value="Niaga">2 Baris & Hiace</option>
                      <option value="Luxury">VIP Luxury (+Driver)</option>
                      <option value="EV">EV (Listrik)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Tipe Bodi
                    </label>
                    <select
                      value={vCategory}
                      onChange={(e) =>
                        setVCategory(e.target.value as VehicleCategory)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="MPV">MPV</option>
                      <option value="SUV">SUV</option>
                      <option value="Premium / Luxury">Premium / Luxury</option>
                      <option value="Sedan">Sedan</option>
                      <option value="City Car">City Car</option>
                      <option value="Hatchback">Hatchback</option>
                      <option value="Commercial Vehicle">Commercial Vehicle</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Tahun
                    </label>
                    <input
                      type="number"
                      value={vYear}
                      onChange={(e) => setVYear(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    />
                  </div>
                </div>

                {/* Price Inputs in IDR */}
                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-red-50/70 border border-red-200">
                  <div>
                    <label className="block font-bold text-[#DC2626] mb-1">
                      Harga Sewa Harian (Rp) *
                    </label>
                    <input
                      type="number"
                      required
                      min={100000}
                      step={25000}
                      value={vDailyIdr}
                      onChange={(e) => setVDailyIdr(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-red-300 font-mono font-bold text-slate-900"
                    />
                    <span className="text-[10px] font-mono text-slate-500 mt-0.5 block">
                      Preview: {formatCurrencyIdr(vDailyIdr)} / hari
                    </span>
                  </div>
                  <div>
                    <label className="block font-bold text-[#DC2626] mb-1">
                      Harga Kontrak Bulanan (Rp) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1000000}
                      step={250000}
                      value={vMonthlyIdr}
                      onChange={(e) => setVMonthlyIdr(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-red-300 font-mono font-bold text-slate-900"
                    />
                    <span className="text-[10px] font-mono text-slate-500 mt-0.5 block">
                      Preview: {formatCurrencyIdr(vMonthlyIdr)} / bln
                    </span>
                  </div>
                </div>

                {/* Unit Counts */}
                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">
                      Total Unit Armada
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={vTotalUnits}
                      onChange={(e) => {
                        const nextTotal = Math.max(0, Number(e.target.value));
                        setVTotalUnits(nextTotal);
                        if (vAvailableUnits > nextTotal) {
                          setVAvailableUnits(nextTotal);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-emerald-800 mb-1">
                      Unit Siap Sewa (Ready)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={vTotalUnits}
                      value={vAvailableUnits}
                      onChange={(e) => {
                        const nextAvail = Math.max(0, Number(e.target.value));
                        setVAvailableUnits(nextAvail);
                        if (nextAvail > vTotalUnits) {
                          setVTotalUnits(nextAvail);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-emerald-300 font-mono font-bold text-emerald-700"
                    />
                  </div>
                </div>

                {/* Specs */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Transmisi
                    </label>
                    <select
                      value={vTransmission}
                      onChange={(e) =>
                        setVTransmission(e.target.value as TransmissionType)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="Automatic">Automatic</option>
                      <option value="Manual">Manual</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Bahan Bakar
                    </label>
                    <select
                      value={vFuel}
                      onChange={(e) => setVFuel(e.target.value as FuelType)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="Petrol">Petrol (Bensin)</option>
                      <option value="Diesel">Diesel</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Electric">Electric (EV)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Kursi (2 Baris ≤5, 3 Baris ≥7)
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={20}
                      value={vPassengers}
                      onChange={(e) => setVPassengers(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    />
                  </div>
                </div>

                {/* Image Poster Selector with all 25 VehicleGG*.jpg options */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Poster Katalog Kendaraan (VehicleGG)
                  </label>
                  <select
                    value={vImageUrl}
                    onChange={(e) => setVImageUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  >
                    <option value={GENERATED_IMAGES.innovaReborn}>Poster Toyota Innova Reborn (VehicleGG-20)</option>
                    <option value={GENERATED_IMAGES.innovaZenix}>Poster Toyota Innova Zenix (VehicleGG-4)</option>
                    <option value={GENERATED_IMAGES.brvN7x}>Poster Honda BR-V N7X (VehicleGG)</option>
                    <option value={GENERATED_IMAGES.xpanderUltimate}>Poster Mitsubishi Xpander Ultimate (VehicleGG-19)</option>
                    <option value={GENERATED_IMAGES.hrvSe}>Poster Honda HR-V SE (VehicleGG-22)</option>
                    <option value={GENERATED_IMAGES.fortunerGrSport}>Poster Toyota Fortuner GR Sport (VehicleGG-23)</option>
                    <option value={GENERATED_IMAGES.fortunerVrz}>Poster Toyota Fortuner VRZ / VNT (VehicleGG-21)</option>
                    <option value={GENERATED_IMAGES.newPajeroDakar}>Poster New Pajero Sport Dakar (VehicleGG-24)</option>
                    <option value={GENERATED_IMAGES.pajeroDakar}>Poster Pajero Sport Dakar (VehicleGG-1)</option>
                    <option value={GENERATED_IMAGES.alphardDriver}>Poster New Alphard + Driver (VehicleGG-2)</option>
                    <option value={GENERATED_IMAGES.hiaceCommuter}>Poster Hiace Commuter + Driver (VehicleGG-3)</option>
                    <option value={GENERATED_IMAGES.newAvanzaE}>Poster Toyota New Avanza E (VehicleGG-5)</option>
                    <option value={GENERATED_IMAGES.ertigaGx}>Poster Suzuki Ertiga GX (VehicleGG-6)</option>
                    <option value={GENERATED_IMAGES.avanzaG}>Poster Toyota Avanza G (VehicleGG-7)</option>
                    <option value={GENERATED_IMAGES.xeniaR}>Poster Daihatsu Xenia R / Sigra (VehicleGG-8)</option>
                    <option value={GENERATED_IMAGES.suzukiXl7}>Poster Suzuki XL7 / S-Presso (VehicleGG-9)</option>
                    <option value={GENERATED_IMAGES.newErtiga}>Poster All New Ertiga (VehicleGG-10)</option>
                    <option value={GENERATED_IMAGES.teriosX}>Poster Daihatsu Terios X (VehicleGG-11)</option>
                    <option value={GENERATED_IMAGES.newVelozCvt}>Poster Toyota Veloz CVT / Hybrid (VehicleGG-12)</option>
                    <option value={GENERATED_IMAGES.rushGrSport}>Poster Toyota Rush / Raize GR (VehicleGG-13)</option>
                    <option value={GENERATED_IMAGES.jazzRs}>Poster Honda Jazz RS (VehicleGG-14)</option>
                    <option value={GENERATED_IMAGES.brioRs}>Poster Honda Brio RS / Satya (VehicleGG-15)</option>
                    <option value={GENERATED_IMAGES.toyotaYaris}>Poster Toyota Yaris (VehicleGG-16)</option>
                    <option value={GENERATED_IMAGES.daihatsuAyla}>Poster Daihatsu New Ayla (VehicleGG-17)</option>
                    <option value={GENERATED_IMAGES.newAgya}>Poster Toyota New Agya (VehicleGG-18)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Deskripsi Unit (Bahasa Indonesia)
                  </label>
                  <textarea
                    rows={3}
                    value={vDescId}
                    onChange={(e) => setVDescId(e.target.value)}
                    placeholder="Jelaskan keunggulan unit untuk sewa lepas kunci / dengan supir..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {editingVehicle && !isAddingNewVehicle
                      ? 'Simpan Perubahan Katalog, Stok & Harga'
                      : '+ Tambahkan Mobil ke Katalog'}
                  </span>
                </button>
              </form>
            </div>

            {/* Right Column: Live Vehicle Catalog & Pricing Table */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    Daftar Katalog Mobil, Stok & Harga Aktif ({vehicles.length} Model)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Gunakan tombol <span className="font-bold text-emerald-700">- / + Ready</span> untuk ubah stok cepat, atau klik <span className="font-bold text-[#DC2626]">Edit Harga & Stok</span>.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#DC2626]" />
                    <span>Cek Beranda</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStartAddVehicle}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#090A0F] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-red-400" />
                    <span>Mobil Baru</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {vehicles.map((vehicle) => {
                  const inv = computeModelInventorySummary(
                    vehicle.id,
                    units,
                    vehicle
                  );
                  const isBeingEdited =
                    editingVehicle?.id === vehicle.id && !isAddingNewVehicle;
                  return (
                    <div
                      key={vehicle.id}
                      className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isBeingEdited
                          ? 'bg-red-50/60 border-[#DC2626] ring-1 ring-[#DC2626]/30'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={getVehiclePrimaryImage(vehicle)}
                          alt={`${vehicle.brand} ${vehicle.model}`}
                          className="w-16 h-20 object-contain bg-[#162840] rounded-lg border border-slate-200 shrink-0"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#090A0F] text-red-300 font-mono text-[10px] font-bold">
                              {vehicle.indorentCluster || 'MPV'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                                inv.availableUnits > 0
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {inv.availableUnits > 0
                                ? `Ready ${inv.availableUnits}/${inv.totalUnits} Unit`
                                : `Stok Habis (0/${inv.totalUnits})`}
                            </span>
                          </div>
                          <h3 className="font-serif-display text-base font-bold text-slate-900 mt-0.5">
                            {vehicle.brand} {vehicle.model}
                          </h3>
                          <div className="flex flex-wrap items-center gap-3 text-xs font-mono mt-0.5">
                            <span className="font-bold text-[#DC2626]">
                              {formatCurrencyIdr(getVehicleDailyIdr(vehicle))}/hari
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-600">
                              {formatCurrencyIdr(getVehicleMonthlyIdr(vehicle))}/bln
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                        {/* Inline Quick Stock Adjuster right in Catalog Tab */}
                        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200">
                          <span className="text-[10px] font-mono text-slate-500 mr-0.5">
                            Stok:
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleSetExactUnits(
                                vehicle,
                                inv.totalUnits,
                                Math.max(0, inv.availableUnits - 1)
                              )
                            }
                            title="Kurangi 1 Unit Ready"
                            className="w-6 h-6 rounded bg-white hover:bg-rose-50 border border-slate-200 text-slate-700 hover:text-rose-600 font-mono font-bold text-xs flex items-center justify-center cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-1.5 font-mono text-xs font-bold text-slate-900">
                            {inv.availableUnits}/{inv.totalUnits}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleSetExactUnits(
                                vehicle,
                                Math.max(inv.totalUnits, inv.availableUnits + 1),
                                inv.availableUnits + 1
                              )
                            }
                            title="Tambah 1 Unit Ready"
                            className="w-6 h-6 rounded bg-white hover:bg-emerald-50 border border-slate-200 text-slate-700 hover:text-emerald-600 font-mono font-bold text-xs flex items-center justify-center cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleStartEditVehicle(vehicle)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-[#DC2626] text-[#DC2626] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit Harga & Stok</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectVehicle(vehicle.id)}
                          title="Lihat Halaman Detail"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {vehicles.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteVehicle(vehicle.id);
                              showToast(
                                `Model ${vehicle.brand} ${vehicle.model} telah dihapus dari katalog.`
                              );
                            }}
                            title="Hapus dari katalog"
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: TAMBAH & KELOLA ARTIKEL NEWS */}
        {activeTab === 'news' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Add News Form */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#0284C7] font-bold block">
                  PUBLIKASI BERITA KORPORAT
                </span>
                <h2 className="font-serif-display text-xl font-bold text-slate-900 mt-0.5">
                  {lang === 'id'
                    ? 'Tambah Artikel News Baru'
                    : 'Publish New Corporate Article'}
                </h2>
              </div>

              <form onSubmit={handleCreateNewsSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Judul Artikel Berita *
                  </label>
                  <input
                    type="text"
                    required
                    value={newsTitleId}
                    onChange={(e) => setNewsTitleId(e.target.value)}
                    placeholder="Contoh: Ekspansi 200 Unit Toyota Innova Reborn untuk Klien Logistik"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#0284C7]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Kategori Berita
                    </label>
                    <select
                      value={newsCategory}
                      onChange={(e) =>
                        setNewsCategory(
                          e.target.value as NewsArticle['category']
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="Korporasi & Armada">Korporasi & Armada</option>
                      <option value="Inovasi & EV">Inovasi & EV</option>
                      <option value="Tips Operasional">Tips Operasional</option>
                      <option value="Ekspansi Layanan">Ekspansi Layanan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Penulis / Redaksi
                    </label>
                    <input
                      type="text"
                      value={newsAuthor}
                      onChange={(e) => setNewsAuthor(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Gambar Sampul Artikel
                  </label>
                  <select
                    value={newsImage}
                    onChange={(e) => setNewsImage(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  >
                    <option value={GENERATED_IMAGES.heroFleet}>
                      Armada Eksekutif Korporat
                    </option>
                    <option value={GENERATED_IMAGES.executiveMpv}>
                      Armada MPV Innova Reborn
                    </option>
                    <option value={GENERATED_IMAGES.premiumSuv}>
                      Armada SUV & Kendaraan Listrik EV
                    </option>
                    <option value={GENERATED_IMAGES.luxurySedan}>
                      Armada VIP Luxury Alphard & Sedan
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Ringkasan Singkat (Excerpt)
                  </label>
                  <textarea
                    rows={2}
                    value={newsExcerptId}
                    onChange={(e) => setNewsExcerptId(e.target.value)}
                    placeholder="Ringkasan singkat artikel yang tampil di kartu berita..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#0284C7]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Isi Artikel Lengkap *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={newsContentId}
                    onChange={(e) => setNewsContentId(e.target.value)}
                    placeholder="Tuliskan isi berita atau artikel lengkap di sini..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#0284C7]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publikasikan Artikel News</span>
                </button>
              </form>
            </div>

            {/* Right Column: Published News List */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    Daftar Artikel & Berita Terpublikasi ({newsArticles.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Artikel yang ditambahkan langsung tampil di halaman Berita dan Beranda.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
                >
                  <span>Buka Halaman Berita</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                {newsArticles.map((art) => (
                  <div
                    key={art.id}
                    className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <img
                        src={art.imageUrl}
                        alt={art.titleId}
                        className="w-20 h-14 object-cover rounded-lg border border-slate-200 shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2 text-[10px] font-mono">
                          <span className="px-2 py-0.5 rounded bg-sky-50 text-[#0284C7] font-bold">
                            {art.category}
                          </span>
                          <span className="text-slate-400">{art.publishedAt}</span>
                        </div>
                        <h3 className="font-serif-display text-base font-bold text-slate-900 mt-1">
                          {art.titleId}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {art.excerptId}
                        </p>
                      </div>
                    </div>

                    {newsArticles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteNewsArticle(art.id);
                          showToast(`Artikel "${art.titleId}" telah dihapus.`);
                        }}
                        className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 self-end sm:self-center cursor-pointer"
                        title="Hapus Artikel"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
