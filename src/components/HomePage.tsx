import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CarFront,
  Wrench,
  Clock,
  MapPin,
  Phone,
  Sparkles,
  Calendar,
  MessageSquare,
  Plane,
  Users,
  Building2,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  HeroStatItem,
  Language,
  NewsArticle,
  PageRoute,
  PartnerRecord,
  ServiceItem,
  TransmissionType,
  VehicleModel,
  VehicleUnit,
} from '../types/mobility';
import {
  CONTACT_INFORMATION,
  GOLDEN_GEMILANG_LOGO,
  INITIAL_HERO_STATS,
  INITIAL_PARTNER_RECORDS,
  SERVICES_DATA,
  SERVICE_OFFICE_LOCATIONS,
} from '../data/mobilityData';
import {
  computeFleetWideTotals,
  computeModelInventorySummary,
  formatCurrencyIdr,
  getVehicleDailyIdr,
  getVehiclePrimaryImage,
} from '../utils/fleetLogic';

interface HomePageProps {
  vehicles: VehicleModel[];
  units: VehicleUnit[];
  newsArticles: NewsArticle[];
  heroStats?: HeroStatItem[];
  services?: ServiceItem[];
  partners?: PartnerRecord[];
  lang: Language;
  onNavigate: (page: PageRoute) => void;
  onSelectVehicle: (vehicleId: string) => void;
  onInquireContext: (tab: 'corporate' | 'personal', preferredVehicle?: string) => void;
}

/**
 * Animates numeric segments inside a stat string (e.g. "Est. 2023", "33 Tipe", "425rb", "24 Jam",
 * "148 Ready / 191 Total Unit") while preserving alphanumeric block codes like "Blok F8/12A" or "Blok E7/1".
 */
const AnimatedCounterText: React.FC<{ text: string; durationMs?: number }> = ({
  text,
  durationMs = 1100,
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Cubic ease-out for smooth deceleration
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      if (t < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      }
    };

    animationFrameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [text, durationMs]);

  // Tokenize string and animate numbers that are not part of a block/lot code (like F8/12A or E7/1)
  const animatedResult = text.replace(
    /(^|[^A-Za-z0-9/])(\d+)(?![A-Za-z0-9/]|\/\d)/g,
    (fullMatch, prefix: string, numStr: string, offset: number) => {
      // Also allow "425rb" or "450rb" where "rb" is currency suffix
      const targetNum = parseInt(numStr, 10);
      if (Number.isNaN(targetNum)) return fullMatch;
      // Avoid animating postal codes of 5 digits if desired, or animate them smoothly
      if (numStr.length === 5 && offset > 10) return fullMatch;
      const currentVal = Math.round(targetNum * progress);
      return `${prefix}${currentVal}`;
    }
  );

  // Also handle "<number>rb" or "<number>jt" patterns specifically (e.g., "425rb")
  const finalResult = animatedResult.replace(
    /\b(\d+)(rb|jt)\b/gi,
    (_match, numStr: string, suffix: string) => {
      const targetNum = parseInt(numStr, 10);
      if (Number.isNaN(targetNum)) return _match;
      const currentVal = Math.round(targetNum * progress);
      return `${currentVal}${suffix}`;
    }
  );

  return <>{finalResult}</>;
};

type SimpleCatalogCategory =
  | 'all'
  | '2-baris'
  | '3-baris-mpv'
  | 'suv'
  | 'family-driver';

type ServiceSubFilter =
  | 'all'
  | 'lepas-kunci'
  | 'plus-driver'
  | 'bandara-wisata'
  | 'corporate-logistik'
  | 'portfolio';

export const HomePage: React.FC<HomePageProps> = ({
  vehicles,
  units,
  newsArticles,
  heroStats = INITIAL_HERO_STATS,
  services = SERVICES_DATA,
  partners = INITIAL_PARTNER_RECORDS,
  lang,
  onNavigate,
  onSelectVehicle,
}) => {
  // Simple, clean catalog filter states for Section C
  const [catalogCategory, setCatalogCategory] = useState<SimpleCatalogCategory>('all');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogTransmission, setCatalogTransmission] = useState<'All' | TransmissionType>('All');
  const [onlyReadyUnits, setOnlyReadyUnits] = useState(false);
  const [showAllCatalogCards, setShowAllCatalogCards] = useState(false);

  // Sub-category filter state for Section D (Layanan & Portofolio)
  const [activeServiceFilter, setActiveServiceFilter] = useState<ServiceSubFilter>('all');

  const fleetTotals = computeFleetWideTotals(vehicles, units);

  // Dynamically derive 2 Baris, Family + Driver, and 3 Baris lists from live vehicles state
  const vehicles2Baris = vehicles.filter(
    (v) =>
      v.passengerCapacity <= 5 &&
      v.indorentCluster !== 'Luxury' &&
      v.category !== 'Premium / Luxury' &&
      v.category !== 'Commercial Vehicle'
  );

  const vehiclesFamilyDriver = vehicles.filter(
    (v) =>
      v.indorentCluster === 'Luxury' ||
      v.category === 'Premium / Luxury' ||
      v.category === 'Commercial Vehicle' ||
      v.passengerCapacity >= 10
  );

  const vehicles3Baris = vehicles.filter(
    (v) =>
      !vehicles2Baris.some((b2) => b2.id === v.id) &&
      !vehiclesFamilyDriver.some((fd) => fd.id === v.id)
  );

  // Highlighting only 3 representative products per category in Section B so it stays concise
  const highlight2Baris = vehicles2Baris.slice(0, 3);
  const highlight3Baris = vehicles3Baris.slice(0, 3);
  const highlightFamilyDriver = vehiclesFamilyDriver.slice(0, 3);

  const heroSpotlightVehicle =
    vehicles.find((v) => v.id === 'VM-TYT-INR-24') || vehicles[0];
  const heroSpotlightInventory = heroSpotlightVehicle
    ? computeModelInventorySummary(
        heroSpotlightVehicle.id,
        units,
        heroSpotlightVehicle
      )
    : { totalUnits: 0, availableUnits: 0, rentedOrAssignedUnits: 0, maintenanceUnits: 0 };

  // Filter vehicles for Section C (Galeri Katalog Armada Siap Jalan)
  const filteredCatalogVehicles = vehicles.filter((v) => {
    const inv = computeModelInventorySummary(v.id, units, v);

    if (catalogCategory === '2-baris' && !vehicles2Baris.some((b) => b.id === v.id)) {
      return false;
    }
    if (
      catalogCategory === '3-baris-mpv' &&
      !(
        vehicles3Baris.some((b) => b.id === v.id) &&
        (v.category === 'MPV' || v.indorentCluster === 'MPV')
      )
    ) {
      return false;
    }
    if (
      catalogCategory === 'suv' &&
      !(v.category === 'SUV' || v.indorentCluster === 'SUV')
    ) {
      return false;
    }
    if (
      catalogCategory === 'family-driver' &&
      !vehiclesFamilyDriver.some((fd) => fd.id === v.id)
    ) {
      return false;
    }

    if (catalogTransmission !== 'All' && v.transmission !== catalogTransmission) {
      return false;
    }

    if (onlyReadyUnits && inv.availableUnits <= 0) {
      return false;
    }

    if (catalogSearch.trim()) {
      const q = catalogSearch.trim().toLowerCase();
      const matchName = `${v.brand} ${v.model}`.toLowerCase().includes(q);
      const matchCat = v.category.toLowerCase().includes(q);
      if (!matchName && !matchCat) return false;
    }

    return true;
  });

  const visibleCatalogVehicles = showAllCatalogCards
    ? filteredCatalogVehicles
    : filteredCatalogVehicles.slice(0, 8);

  // Filter services for Section D (Layanan Sewa Mobil Lengkap)
  const filteredServices = services.filter((srv) => {
    if (activeServiceFilter === 'all') return true;
    if (activeServiceFilter === 'portfolio') return false;
    if (srv.subCategory) {
      return srv.subCategory === activeServiceFilter;
    }
    // Fallback inference for newly created services without explicit subCategory
    if (activeServiceFilter === 'corporate-logistik') {
      return srv.segment === 'corporate';
    }
    return srv.segment === 'personal' || srv.segment === 'both';
  });

  const supportServices = [
    {
      icon: CarFront,
      titleId: 'Sewa Mobil Lepas Kunci',
      titleEn: 'Self-Drive Rental (Lepas Kunci)',
      descId: 'Proses cepat & syarat mudah untuk sewa mobil 2 baris maupun 3 baris harian, mingguan, dan bulanan.',
      descEn: 'Fast approval for daily, weekly, and monthly self-drive rentals across Bekasi & Jabodetabek.',
    },
    {
      icon: Users,
      titleId: 'Sewa Mobil dengan Supir',
      titleEn: 'Rental with Professional Driver',
      descId: 'Didukung pengemudi berpengalaman, sopan, dan hafal rute dalam maupun luar kota.',
      descEn: 'Experienced, courteous chauffeurs for in-city and out-of-town trips.',
    },
    {
      icon: Plane,
      titleId: 'Antar Jemput PP Bandara',
      titleEn: 'Airport Transfer (PP Bandara)',
      descId: 'Layanan drop-off & pick-up tepat waktu ke Bandara Soekarno-Hatta dan Halim Perdanakusuma.',
      descEn: 'Punctual 24/7 pickup and drop-off for Soekarno-Hatta and Halim airports.',
    },
    {
      icon: Building2,
      titleId: 'Kontrak Harian, Mingguan, Bulanan & Tahunan Corporate',
      titleEn: 'Daily, Weekly, Monthly & Corporate Contracts',
      descId: 'Skema sewa fleksibel untuk individu maupun kontrak pengadaan kendaraan operasional perusahaan.',
      descEn: 'Flexible rental schemes for individuals and long-term corporate fleet contracts.',
    },
    {
      icon: Wrench,
      titleId: 'Unit Bersih & Terawat di Garasi Resmi',
      titleEn: 'Well-Maintained Units at Our Official Garage',
      descId: 'Seluruh unit di Garasi Blok E7 No. 1 Panorama Bekasi Residence selalu dicek mesin, AC, dan kebersihannya.',
      descEn: 'Every vehicle at our Block E7 No. 1 garage undergoes thorough mechanical and cabin sanitization checks.',
    },
    {
      icon: Clock,
      titleId: 'Layanan Siaga 24 Jam & Unit Pengganti',
      titleEn: '24/7 Admin Support & Replacement SLA',
      descId: '3 nomor Admin WhatsApp aktif siap melayani booking mendadak maupun bantuan darurat di perjalanan.',
      descEn: '3 dedicated WhatsApp Admin lines ready 24/7 for bookings and roadside assistance.',
    },
  ];

  return (
    <div className="bg-white">
      {/* A. GOLDEN GEMILANG RENTCAR — OBSIDIAN & CRIMSON RED HERO SECTION */}
      <section className="relative indorent-hero-bg text-white overflow-hidden pt-10 pb-16 lg:pt-14 lg:pb-22">
        <div className="absolute inset-0 indorent-grid-floor pointer-events-none opacity-55" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-mono uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5 text-red-400" />
                <span>PT. GOLDEN GEMILANG TRANSINDO · EST. 2023</span>
              </div>

              <div className="flex items-center gap-4">
                <img
                  src={GOLDEN_GEMILANG_LOGO}
                  alt="Logo Golden Gemilang Rentcar"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-red-500/60 shadow-xl shrink-0"
                />
                <div>
                  <span className="text-xs font-mono uppercase tracking-[0.2em] text-red-400 font-bold block">
                    DRIVE IN ELEGANCE · BEKASI & JABODETABEK
                  </span>
                  <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[52px] font-bold leading-[1.08] tracking-tight">
                    <span className="text-white">Golden Gemilang </span>
                    <span className="text-[#EF4444]">Rentcar</span>
                  </h1>
                </div>
              </div>

              <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl">
                {lang === 'id'
                  ? 'Solusi sewa mobil lepas kunci, sewa mobil dengan supir, antar jemput PP Bandara, serta sewa harian, mingguan, bulanan, dan kontrak tahunan corporate. Melayani rental mobil keluarga & ekonomi, mobil mewah VIP, komersial & logistik, hingga wisata.'
                  : 'Complete car rental solutions in Bekasi & Jabodetabek: Self-Drive (Lepas Kunci), With Driver, Airport Transfer, and Daily, Weekly, Monthly & Corporate Annual Contracts.'}
              </p>

              {/* Service Highlights Badges */}
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  'Sewa Mobil Lepas Kunci',
                  'Sewa Mobil + Supir',
                  'Antar Jemput PP Bandara',
                  'Harian / Mingguan / Bulanan / Corporate',
                  'Mulai Rp 425rb / Hari',
                ].map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 border border-white/15 text-slate-100 font-medium"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                    {badge}
                  </span>
                ))}
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href={`https://wa.me/${CONTACT_INFORMATION.whatsappNumber}?text=${encodeURIComponent(
                    'Halo Admin Golden Gemilang Rentcar, saya ingin menanyakan ketersediaan dan daftar harga sewa mobil.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-bold shadow-lg shadow-red-950/60 transition-all cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>
                    {lang === 'id'
                      ? 'Booking via WhatsApp (0852-8254-2696)'
                      : 'Book via WhatsApp (0852-8254-2696)'}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => onNavigate('fleet')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/25 text-white text-sm font-semibold transition-all cursor-pointer"
                >
                  <span>
                    {lang === 'id'
                      ? `Lihat Katalog (${vehicles.length} Mobil)`
                      : `Browse Catalog (${vehicles.length} Cars)`}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>

            {/* Hero Spotlight Vehicle Poster Card */}
            {heroSpotlightVehicle && (
              <div className="lg:col-span-5 relative">
                <div className="relative max-w-md mx-auto">
                  <div className="absolute -inset-4 bg-red-600/25 blur-3xl rounded-full pointer-events-none" />
                  <div className="relative rounded-2xl overflow-hidden border-2 border-red-500/40 shadow-2xl bg-[#162840]">
                    <img
                      src={getVehiclePrimaryImage(heroSpotlightVehicle)}
                      alt={`${heroSpotlightVehicle.brand} ${heroSpotlightVehicle.model} — Golden Gemilang Rentcar`}
                      className="w-full aspect-[4/5] object-contain bg-[#162840]"
                    />
                    <div className="absolute top-3 right-3">
                      <span
                        className={`px-3 py-1 rounded-full font-mono text-xs font-bold shadow-md ${
                          heroSpotlightInventory.availableUnits > 0
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {heroSpotlightInventory.availableUnits > 0
                          ? `Ready ${heroSpotlightInventory.availableUnits}/${heroSpotlightInventory.totalUnits} Unit`
                          : `Stok Penuh (0/${heroSpotlightInventory.totalUnits})`}
                      </span>
                    </div>
                    <div className="p-4 bg-[#090A0F]/95 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 block">
                          UNIT FAVORIT 3 BARIS · LEPAS KUNCI / +DRIVER
                        </span>
                        <p className="font-serif-display text-base font-bold text-white">
                          {heroSpotlightVehicle.brand} {heroSpotlightVehicle.model} —{' '}
                          {formatCurrencyIdr(getVehicleDailyIdr(heroSpotlightVehicle))}/hari
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectVehicle(heroSpotlightVehicle.id)}
                        className="px-4 py-2 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        {lang === 'id' ? 'Detail Unit →' : 'View Unit →'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* DYNAMIC HERO STATS BAR WITH MOTION COUNTER (Editable Composition in Admin Dashboard) */}
          <div
            className="mt-12 pt-8 border-t border-white/15 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6"
            data-testid="hero-stats-bar"
          >
            {heroStats.map((stat) => {
              const displayValue = stat.bindToLiveFleet
                ? `${vehicles.length} Tipe`
                : stat.valueText;
              const displayLabel = stat.bindToLiveFleet
                ? lang === 'id'
                  ? `${fleetTotals.availableUnits} Ready / ${fleetTotals.totalUnits} Total Unit`
                  : `${fleetTotals.availableUnits} Ready / ${fleetTotals.totalUnits} Total Units`
                : lang === 'id'
                ? stat.labelId
                : stat.labelEn || stat.labelId;

              const valueColorClass =
                stat.accentColor === 'red'
                  ? 'text-red-400'
                  : stat.accentColor === 'emerald'
                  ? 'text-emerald-400'
                  : 'text-white';

              const labelColorClass = stat.bindToLiveFleet
                ? 'text-emerald-400 font-semibold'
                : 'text-slate-300';

              return (
                <div
                  key={stat.id}
                  className="group transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <span
                    className={`font-serif-display text-2xl sm:text-3xl font-bold block tabular-nums ${valueColorClass}`}
                  >
                    <AnimatedCounterText text={displayValue} />
                  </span>
                  <span className={`text-xs mt-1 block tabular-nums ${labelColorClass}`}>
                    <AnimatedCounterText text={displayLabel} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* B. RINGKASAN / HIGHLIGHT HARGA SEWA & STOK UNIT (2-3 PRODUK PER KATEGORI) */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#DC2626]">
                  RINGKASAN HARGA & STOK UNIT LIVE · GOLDEN GEMILANG RENTCAR
                </span>
                <span className="w-12 h-0.5 bg-[#DC2626]" />
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-slate-900">
                Harga Sewa & Stok Unit{' '}
                <span className="text-[#DC2626]">2 Baris, 3 Baris & Family + Driver</span>
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl">
                Highlight unit populer dari masing-masing kategori beserta ketersediaan stok terkini ({fleetTotals.availableUnits} unit siap jalan dari {fleetTotals.totalUnits} total armada).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('fleet')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 text-xs font-bold transition-colors cursor-pointer"
              >
                <span>Lihat Daftar Harga Lengkap ({vehicles.length} Tipe)</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#DC2626]" />
              </button>
              <a
                href={`https://wa.me/${CONTACT_INFORMATION.whatsappNumber}?text=${encodeURIComponent(
                  'Halo Admin Golden Gemilang Rentcar, saya ingin tanya ketersediaan unit dan diskon sewa mingguan/bulanan.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold shadow-sm transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Tanya Diskon Mingguan / Bulanan</span>
              </a>
            </div>
          </div>

          {/* 3-Column Compact Highlight Cards (Max 3 Vehicles per Category) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* Highlight Column 1: Mobil 2 Baris */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between">
              <div>
                <div className="px-6 py-4 bg-[#090A0F] text-white flex items-center justify-between border-b border-red-500/30">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 block">
                      HIGHLIGHT {highlight2Baris.length} DARI {vehicles2Baris.length} TIPE
                    </span>
                    <h3 className="font-serif-display text-lg font-bold">
                      Mobil 2 Baris (City Car)
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-[#DC2626] text-white font-mono text-xs font-bold">
                    Mulai 450rb
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {highlight2Baris.map((v) => {
                    const inv = computeModelInventorySummary(v.id, units, v);
                    const dailyIdr = getVehicleDailyIdr(v);
                    return (
                      <div
                        key={v.id}
                        className="px-5 py-4 flex items-center justify-between gap-3 hover:bg-red-50/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={getVehiclePrimaryImage(v)}
                            alt={`${v.brand} ${v.model}`}
                            className="w-12 h-14 object-contain bg-[#162840] rounded-lg border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {v.brand} {v.model}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                  inv.availableUnits > 0
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                {inv.availableUnits > 0
                                  ? `Ready ${inv.availableUnits}/${inv.totalUnits} Unit`
                                  : `Penuh (0/${inv.totalUnits})`}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {v.transmission}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-mono text-sm font-bold text-[#DC2626] block">
                            {formatCurrencyIdr(dailyIdr)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectVehicle(v.id)}
                            className="text-[11px] font-bold text-slate-600 hover:text-[#DC2626] cursor-pointer"
                          >
                            Detail →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  +{Math.max(0, vehicles2Baris.length - highlight2Baris.length)} tipe 2 baris lainnya
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCatalogCategory('2-baris');
                    const el = document.getElementById('galeri-katalog-armada');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-xs font-bold text-[#DC2626] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Lihat Semua ({vehicles2Baris.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Highlight Column 2: Mobil 3 Baris & SUV */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between">
              <div>
                <div className="px-6 py-4 bg-[#090A0F] text-white flex items-center justify-between border-b border-red-500/30">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 block">
                      HIGHLIGHT {highlight3Baris.length} DARI {vehicles3Baris.length} TIPE
                    </span>
                    <h3 className="font-serif-display text-lg font-bold">
                      Mobil 3 Baris & SUV
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-[#DC2626] text-white font-mono text-xs font-bold">
                    Mulai 425rb
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {highlight3Baris.map((v) => {
                    const inv = computeModelInventorySummary(v.id, units, v);
                    const dailyIdr = getVehicleDailyIdr(v);
                    return (
                      <div
                        key={v.id}
                        className="px-5 py-4 flex items-center justify-between gap-3 hover:bg-red-50/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={getVehiclePrimaryImage(v)}
                            alt={`${v.brand} ${v.model}`}
                            className="w-12 h-14 object-contain bg-[#162840] rounded-lg border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {v.brand} {v.model}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                  inv.availableUnits > 0
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                {inv.availableUnits > 0
                                  ? `Ready ${inv.availableUnits}/${inv.totalUnits} Unit`
                                  : `Penuh (0/${inv.totalUnits})`}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {v.passengerCapacity} Kursi
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-mono text-sm font-bold text-[#DC2626] block">
                            {formatCurrencyIdr(dailyIdr)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectVehicle(v.id)}
                            className="text-[11px] font-bold text-slate-600 hover:text-[#DC2626] cursor-pointer"
                          >
                            Detail →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  +{Math.max(0, vehicles3Baris.length - highlight3Baris.length)} tipe 3 baris & SUV lainnya
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCatalogCategory('3-baris-mpv');
                    const el = document.getElementById('galeri-katalog-armada');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-xs font-bold text-[#DC2626] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Lihat Semua ({vehicles3Baris.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Highlight Column 3: Mobil Family + Driver */}
            <div className="rounded-2xl bg-[#090A0F] text-white border border-red-500/40 shadow-md overflow-hidden flex flex-col justify-between">
              <div>
                <div className="px-6 py-4 bg-gradient-to-r from-[#DC2626] to-[#991B1B] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-red-100 block">
                      VIP LUXURY & ROMBONGAN ({vehiclesFamilyDriver.length} TIPE)
                    </span>
                    <h3 className="font-serif-display text-lg font-bold text-white">
                      Mobil Family + Driver
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-black/30 text-white font-mono text-xs font-bold">
                    +Driver
                  </span>
                </div>

                <div className="divide-y divide-white/10">
                  {highlightFamilyDriver.map((v) => {
                    const inv = computeModelInventorySummary(v.id, units, v);
                    const dailyIdr = getVehicleDailyIdr(v);
                    return (
                      <div
                        key={v.id}
                        className="px-5 py-4 flex items-center justify-between gap-3 hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={getVehiclePrimaryImage(v)}
                            alt={`${v.brand} ${v.model}`}
                            className="w-12 h-14 object-contain bg-[#162840] rounded-lg border border-white/15 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white truncate">
                              {v.brand} {v.model}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                  inv.availableUnits > 0
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                }`}
                              >
                                {inv.availableUnits > 0
                                  ? `Ready ${inv.availableUnits}/${inv.totalUnits} Unit`
                                  : `Penuh (0/${inv.totalUnits})`}
                              </span>
                              <span className="text-[11px] text-slate-300">
                                {v.passengerCapacity} Kursi
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-mono text-sm font-bold text-red-400 block">
                            {formatCurrencyIdr(dailyIdr)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectVehicle(v.id)}
                            className="text-[11px] font-bold text-slate-300 hover:text-red-400 cursor-pointer"
                          >
                            Detail →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="px-5 py-3.5 bg-white/5 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-slate-300">
                  Termasuk layanan pengemudi profesional
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCatalogCategory('family-driver');
                    const el = document.getElementById('galeri-katalog-armada');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-xs font-bold text-red-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Lihat Unit +Driver</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. GALERI KATALOG ARMADA SIAP JALAN (SIMPLE, COMPLETE & USER-FRIENDLY FILTER) */}
      <section
        id="galeri-katalog-armada"
        className="py-16 lg:py-22 bg-white border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#DC2626]">
                  KATALOG PRODUK · GOLDEN GEMILANG RENTCAR
                </span>
                <span className="w-12 h-0.5 bg-[#DC2626]" />
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-slate-900">
                Galeri Katalog Armada{' '}
                <span className="text-[#DC2626]">Siap Jalan</span>
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl">
                Pilih kategori mobil, transmisi, atau cari tipe kendaraan favorit Anda secara praktis.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('fleet')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:underline cursor-pointer w-fit"
            >
              <span>Halaman Katalog Penuh & Perbandingan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Clean, Non-Cluttered Filter & Search Bar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/90 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Category Filter Tabs */}
              <div
                className="flex flex-wrap items-center gap-2"
                role="tablist"
                aria-label="Filter Kategori Armada"
              >
                {(
                  [
                    { key: 'all', label: `Semua Unit (${vehicles.length})` },
                    { key: '2-baris', label: `Mobil 2 Baris (${vehicles2Baris.length})` },
                    { key: '3-baris-mpv', label: 'Mobil 3 Baris (MPV)' },
                    { key: 'suv', label: 'SUV & Crossover' },
                    {
                      key: 'family-driver',
                      label: `VIP & Hiace + Driver (${vehiclesFamilyDriver.length})`,
                    },
                  ] as { key: SimpleCatalogCategory; label: string }[]
                ).map((tab) => {
                  const active = catalogCategory === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setCatalogCategory(tab.key);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#DC2626] text-white shadow-xs'
                          : 'bg-white text-slate-700 hover:bg-red-50 hover:text-[#DC2626] border border-slate-200/90'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Search + Transmission + Ready Toggle */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 sm:w-60 min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Cari mobil (Innova, Brio, Fortuner)..."
                    aria-label="Cari model mobil"
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>

                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-slate-200 text-xs">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1" />
                  {(['All', 'Automatic', 'Manual'] as const).map((tr) => (
                    <button
                      key={tr}
                      type="button"
                      onClick={() => setCatalogTransmission(tr)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        catalogTransmission === tr
                          ? 'bg-[#090A0F] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tr === 'All' ? 'Semua' : tr === 'Automatic' ? 'Matic' : 'Manual'}
                    </button>
                  ))}
                </div>

                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyReadyUnits}
                    onChange={(e) => setOnlyReadyUnits(e.target.checked)}
                    className="rounded text-[#DC2626] focus:ring-[#DC2626]"
                  />
                  <span>Stok Ready Saja</span>
                </label>
              </div>
            </div>
          </div>

          {/* Filtered Vehicle Grid */}
          {filteredCatalogVehicles.length === 0 ? (
            <div className="p-12 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <p className="font-serif-display text-lg font-bold text-slate-800">
                Tidak ada unit yang sesuai dengan filter pencarian Anda.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCatalogCategory('all');
                  setCatalogSearch('');
                  setCatalogTransmission('All');
                  setOnlyReadyUnits(false);
                }}
                className="px-4 py-2 rounded-full bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
              >
                Reset Filter Katalog
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {visibleCatalogVehicles.map((v) => {
                  const inv = computeModelInventorySummary(v.id, units, v);
                  return (
                    <div
                      key={v.id}
                      className="group rounded-2xl bg-white border border-slate-200/90 hover:border-[#DC2626] overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-[4/5] bg-[#162840] relative overflow-hidden">
                          <img
                            src={getVehiclePrimaryImage(v)}
                            alt={`${v.brand} ${v.model}`}
                            className="w-full h-full object-contain group-hover:scale-103 transition-transform duration-500"
                          />
                          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                            <span className="px-2.5 py-1 rounded-md bg-[#090A0F]/90 text-white font-mono text-[10px] font-bold uppercase border border-red-500/40">
                              {v.category}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-md text-white font-mono text-[10px] font-bold ${
                                inv.availableUnits > 0
                                  ? 'bg-emerald-600/95'
                                  : 'bg-rose-600/95'
                              }`}
                            >
                              {inv.availableUnits > 0
                                ? `Ready ${inv.availableUnits}/${inv.totalUnits} Unit`
                                : `Stok Penuh (0/${inv.totalUnits})`}
                            </span>
                          </div>
                        </div>

                        <div className="p-4 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                            <span>{v.brand}</span>
                            <span>
                              {v.transmission} · {v.passengerCapacity} Kursi
                            </span>
                          </div>
                          <h3 className="font-serif-display text-lg font-bold text-slate-900 line-clamp-1">
                            {v.brand} {v.model}
                          </h3>
                          <p className="text-xs text-slate-600 line-clamp-2">
                            {v.shortTaglineId || v.descriptionId}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="block text-[10px] font-mono uppercase text-slate-400">
                            PER HARI / TANGGAL
                          </span>
                          <span className="font-mono text-base font-bold text-[#DC2626]">
                            {formatCurrencyIdr(getVehicleDailyIdr(v))}
                          </span>
                        </div>

                        <button
                          type="button"
                          aria-label={`View details for ${v.brand} ${v.model}`}
                          onClick={() => {
                            onSelectVehicle(v.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-red-50 group-hover:bg-[#DC2626] text-[#DC2626] group-hover:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <span>Detail</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Clean Expand / Collapse Control so the catalog isn't overwhelming by default */}
              <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100">
                <span className="text-xs text-slate-500">
                  Menampilkan <strong>{visibleCatalogVehicles.length}</strong> dari{' '}
                  <strong>{filteredCatalogVehicles.length}</strong> tipe kendaraan sesuai filter.
                </span>

                <div className="flex flex-wrap items-center gap-3">
                  {filteredCatalogVehicles.length > 8 && (
                    <button
                      type="button"
                      onClick={() => setShowAllCatalogCards((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#090A0F] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      {showAllCatalogCards ? (
                        <>
                          <span>Ringkas Tampilan (8 Mobil)</span>
                          <ChevronUp className="w-4 h-4 text-red-400" />
                        </>
                      ) : (
                        <>
                          <span>Tampilkan Semua ({filteredCatalogVehicles.length} Mobil)</span>
                          <ChevronDown className="w-4 h-4 text-red-400" />
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate('fleet')}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <span>Buka Katalog Lengkap</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* D. JENIS LAYANAN & PORTOFOLIO DENGAN FILTER PER SUB-KATEGORI */}
      <section className="py-16 lg:py-24 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#DC2626]">
                    PORTOFOLIO & JENIS LAYANAN
                  </span>
                  <span className="w-12 h-0.5 bg-[#DC2626]" />
                </div>
                <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-slate-900">
                  Layanan Sewa Mobil Lengkap untuk{' '}
                  <span className="text-[#DC2626]">Keluarga, Wisata & Corporate</span>
                </h2>
                <p className="text-sm text-slate-600">
                  Pilih sub-kategori layanan atau portofolio mitra di bawah ini untuk melihat detail paket yang sesuai kebutuhan Anda.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onNavigate(activeServiceFilter === 'portfolio' ? 'partnership' : 'services')
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:underline cursor-pointer w-fit"
              >
                <span>
                  {activeServiceFilter === 'portfolio'
                    ? 'Halaman Portofolio Lengkap'
                    : 'Halaman Layanan Lengkap'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Sub-Category Filter Bar */}
            <div
              className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-white border border-slate-200/90 shadow-2xs"
              role="tablist"
              aria-label="Filter Sub-Kategori Layanan & Portofolio"
            >
              {(
                [
                  { key: 'all', label: `Semua Layanan (${services.length})` },
                  { key: 'lepas-kunci', label: 'Lepas Kunci & Harian' },
                  { key: 'plus-driver', label: 'Dengan Supir & VIP' },
                  { key: 'bandara-wisata', label: 'PP Bandara & Wisata' },
                  { key: 'corporate-logistik', label: 'Bulanan & Corporate' },
                  { key: 'portfolio', label: `Portofolio & Mitra (${partners.length})` },
                ] as { key: ServiceSubFilter; label: string }[]
              ).map((tab) => {
                const isActive = activeServiceFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveServiceFilter(tab.key)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#DC2626] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-red-50 hover:text-[#DC2626]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Filtered Content: Either Services Grid OR Portfolio Partner Cards */}
            {activeServiceFilter === 'portfolio' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {partners.map((partner) => (
                  <div
                    key={partner.id}
                    className="p-6 rounded-2xl bg-white border border-slate-200/90 hover:border-[#DC2626] shadow-xs transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center px-3 py-1 rounded-lg bg-red-50 font-mono text-xs font-bold text-[#DC2626]">
                          {partner.monogram} · {partner.industryCategory}
                        </span>
                        <span className="text-xs font-mono text-slate-500">
                          {partner.engagementPeriod}
                        </span>
                      </div>
                      <h3 className="font-serif-display text-xl font-bold text-slate-900">
                        {partner.companyName}
                      </h3>
                      <p className="text-xs font-bold text-[#DC2626]">
                        {partner.collaborationTitle}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {partner.collaborationDescription}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-700 font-semibold">
                        {partner.fleetScaleSummary}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate('partnership')}
                        className="font-bold text-[#DC2626] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Detail Portofolio</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredServices.map((srv) => (
                  <div
                    key={srv.id}
                    className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#DC2626] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-[#162840] overflow-hidden relative">
                        <img
                          src={srv.imageUrl}
                          alt={srv.title}
                          className="w-full h-full object-contain"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#090A0F]/90 text-red-400 font-mono text-[10px] font-bold uppercase border border-red-500/30">
                          {srv.segment === 'corporate'
                            ? 'CORPORATE & LOGISTIK'
                            : 'KELUARGA, VIP & WISATA'}
                        </span>
                      </div>
                      <div className="p-6 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-500">
                          <span className="font-bold text-[#DC2626]">{srv.numberIndex}.</span>
                          <span>{srv.rentalOptions.slice(0, 2).join(' · ')}</span>
                        </div>
                        <h3 className="font-serif-display text-xl font-bold text-slate-900">
                          {srv.title}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {srv.shortDescription}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => onNavigate('services')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                      >
                        <span>{srv.ctaLabel || 'Pelajari Selengkapnya'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <a
                        href={`https://wa.me/${CONTACT_INFORMATION.whatsappNumber}?text=${encodeURIComponent(
                          `Halo Admin Golden Gemilang Rentcar, saya ingin menanyakan layanan ${srv.title}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-slate-600 hover:text-[#DC2626]"
                      >
                        Chat WA
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 6 Support Pillars */}
          <div className="pt-8 border-t border-slate-200/80 space-y-8">
            <div className="max-w-2xl">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#DC2626]">
                MENGAPA MEMILIH KAMI
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Standar Layanan PT. Golden Gemilang Transindo
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {supportServices.map((item) => {
                const IconComp = item.icon;
                return (
                  <div
                    key={item.titleId}
                    className="p-6 rounded-2xl bg-white border border-slate-200/90 space-y-2.5 shadow-2xs"
                  >
                    <div className="w-10 h-10 rounded-xl bg-red-50 text-[#DC2626] flex items-center justify-center">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <h4 className="font-serif-display text-lg font-bold text-slate-900">
                      {lang === 'id' ? item.titleId : item.titleEn}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {lang === 'id' ? item.descId : item.descEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* E. LOKASI KANTOR (BLOK F8 NO. 12A), GARASI (BLOK E7 NO. 1) & MAPS BEKASI */}
      <section className="py-16 lg:py-24 bg-[#090A0F] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                    ALAMAT KANTOR & GARASI RESMI
                  </span>
                  <span className="w-12 h-0.5 bg-red-500" />
                </div>
                <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-white">
                  Panorama Bekasi Residence, Tambun Utara
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Kunjungi langsung kantor atau garasi kami di Satriajaya, Tambun Utara, Bekasi Utara (Kode Pos 17511), atau hubungi tim Admin WhatsApp kami untuk pengantaran unit langsung ke rumah/kantor Anda.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SERVICE_OFFICE_LOCATIONS.map((loc) => (
                  <div
                    key={loc.id}
                    className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-red-500/50 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-red-400 font-bold">
                        {loc.regionGroup}
                      </span>
                      <MapPin className="w-4 h-4 text-red-400" />
                    </div>
                    <h3 className="font-serif-display text-base font-bold text-white">
                      {loc.city}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {loc.address}
                    </p>
                    <p className="text-xs font-mono text-red-300 pt-1">{loc.phone}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Embedded Bekasi Google Maps */}
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#12141D] shadow-2xl">
                <div className="p-4 bg-white/5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Peta Lokasi Golden Gemilang Rentcar — Bekasi
                    </h3>
                    <p className="text-xs text-slate-400">
                      Panorama Bekasi Residence, Satriajaya, Tambun Utara, Bekasi Utara 17511
                    </p>
                  </div>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Panorama+Bekasi+Residence+Satriajaya+Tambun+Utara+Bekasi"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors"
                  >
                    Buka Google Maps
                  </a>
                </div>
                <div className="aspect-[16/11] w-full bg-slate-900">
                  <iframe
                    title="Peta Lokasi Golden Gemilang Rentcar Panorama Bekasi Residence"
                    src={CONTACT_INFORMATION.mapEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* F. BERITA & INFO PROMO TERBARU */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#DC2626]">
                  INFO & ARTIKEL
                </span>
                <span className="w-12 h-0.5 bg-[#DC2626]" />
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-slate-900">
                Berita & Info Layanan Terbaru
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('news')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
            >
              <span>Lihat Semua Artikel</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {newsArticles.slice(0, 3).map((article) => (
              <article
                key={article.id}
                className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/4] bg-[#162840] overflow-hidden relative">
                    <img
                      src={article.imageUrl}
                      alt={lang === 'id' ? article.titleId : article.titleEn}
                      className="w-full h-full object-contain"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#090A0F]/90 text-red-400 font-mono text-[10px] font-bold uppercase">
                      {article.category}
                    </span>
                  </div>
                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                      <Calendar className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span>{article.publishedAt}</span>
                      <span>·</span>
                      <span>{article.readTimeMinutes} min read</span>
                    </div>
                    <h3 className="font-serif-display text-lg font-bold text-slate-900 line-clamp-2">
                      {lang === 'id' ? article.titleId : article.titleEn}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {lang === 'id' ? article.excerptId : article.excerptEn}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onNavigate('news')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* G. TARGET PASAR & CLOSING CONTACT CTA */}
      <section className="py-16 lg:py-20 bg-gradient-to-b from-white to-red-50/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Dynamic Target Pasar / Portfolio Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {partners.slice(0, 4).map((partner) => (
              <div
                key={partner.id}
                onClick={() => onNavigate('partnership')}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-red-300 shadow-2xs space-y-1.5 cursor-pointer transition-all"
              >
                <span className="inline-block px-2.5 py-0.5 rounded bg-red-50 font-mono text-xs font-bold text-[#DC2626]">
                  {partner.monogram}
                </span>
                <span className="text-sm font-bold text-slate-900 block">
                  {partner.companyName}
                </span>
                <span className="text-xs text-slate-500 block">
                  {partner.fleetScaleSummary}
                </span>
              </div>
            ))}
          </div>

          {/* Closing Contact Banner */}
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-slate-900 leading-tight">
              Siap Booking Mobil di{' '}
              <span className="text-[#DC2626] block mt-1">
                Golden Gemilang Rentcar?
              </span>
            </h2>
            <p className="text-slate-600 text-base max-w-2xl mx-auto">
              Hubungi Staff Admin, Admin 1, atau Admin 2 kami via WhatsApp/Telepon untuk cek ketersediaan unit lepas kunci, sewa + supir, antar jemput PP Bandara, maupun kontrak bulanan/tahunan corporate.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <a
                href="https://wa.me/6285282542696?text=Halo%20Staff%20Admin%20Golden%20Gemilang%20Rentcar%2C%20saya%20ingin%20booking%20sewa%20mobil."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-bold shadow-lg transition-all"
              >
                <Phone className="w-4 h-4" />
                <span>WA Staff Admin: 0852-8254-2696</span>
              </a>
              <a
                href="https://wa.me/6282316410550?text=Halo%20Admin%201%20Golden%20Gemilang%20Rentcar%2C%20saya%20ingin%20tanya%20sewa%20mobil."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#090A0F] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-md transition-all"
              >
                <Phone className="w-4 h-4 text-red-400" />
                <span>Call/WA Admin 1: 0823-1641-0550</span>
              </a>
              <a
                href="https://wa.me/62881012700268?text=Halo%20Admin%202%20Golden%20Gemilang%20Rentcar%2C%20saya%20ingin%20tanya%20sewa%20mobil."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 text-xs sm:text-sm font-bold shadow-xs transition-all"
              >
                <Phone className="w-4 h-4 text-[#DC2626]" />
                <span>WA Admin 2: 0881-0127-00268</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
