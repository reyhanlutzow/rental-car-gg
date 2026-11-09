import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
  CarFront,
  Wrench,
  Clock,
  RefreshCw,
  MapPin,
  Phone,
  Sparkles,
  Calendar,
  MessageSquare,
  Plane,
  Users,
  Building2,
} from 'lucide-react';
import {
  IndorentFleetCluster,
  Language,
  NewsArticle,
  PageRoute,
  VehicleModel,
  VehicleUnit,
} from '../types/mobility';
import {
  CONTACT_INFORMATION,
  GENERATED_IMAGES,
  GOLDEN_GEMILANG_LOGO,
  INITIAL_PARTNER_RECORDS,
  SERVICES_DATA,
  SERVICE_OFFICE_LOCATIONS,
} from '../data/mobilityData';
import {
  computeFleetWideTotals,
  computeModelInventorySummary,
  formatCurrencyIdr,
  getVehicleDailyIdr,
  getVehicleMonthlyIdr,
  getVehiclePrimaryImage,
} from '../utils/fleetLogic';

interface HomePageProps {
  vehicles: VehicleModel[];
  units: VehicleUnit[];
  newsArticles: NewsArticle[];
  lang: Language;
  onNavigate: (page: PageRoute) => void;
  onSelectVehicle: (vehicleId: string) => void;
  onInquireContext: (tab: 'corporate' | 'personal', preferredVehicle?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  vehicles,
  units,
  newsArticles,
  lang,
  onNavigate,
  onSelectVehicle,
  onInquireContext,
}) => {
  const [selectedCluster, setSelectedCluster] = useState<'All' | IndorentFleetCluster>('All');
  const [selectedShowcaseId, setSelectedShowcaseId] = useState<string>('VM-TYT-INR-24');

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

  const heroSpotlightVehicle =
    vehicles.find((v) => v.id === 'VM-TYT-INR-24') || vehicles[0];
  const heroSpotlightInventory = heroSpotlightVehicle
    ? computeModelInventorySummary(
        heroSpotlightVehicle.id,
        units,
        heroSpotlightVehicle
      )
    : { totalUnits: 0, availableUnits: 0, rentedOrAssignedUnits: 0, maintenanceUnits: 0 };

  const clusterVehicles =
    selectedCluster === 'All'
      ? vehicles
      : vehicles.filter((v) => (v.indorentCluster || 'MPV') === selectedCluster);

  const activeShowcaseVehicle =
    clusterVehicles.find((v) => v.id === selectedShowcaseId) ||
    clusterVehicles[0] ||
    vehicles[0];

  const activeShowcaseInventory = activeShowcaseVehicle
    ? computeModelInventorySummary(
        activeShowcaseVehicle.id,
        units,
        activeShowcaseVehicle
      )
    : { totalUnits: 0, availableUnits: 0, rentedOrAssignedUnits: 0, maintenanceUnits: 0 };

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

          {/* 6-METRIC GOLDEN GEMILANG PROFILE BAR */}
          <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            <div>
              <span className="font-serif-display text-2xl sm:text-3xl font-bold text-red-400 block">
                Est. 2023
              </span>
              <span className="text-xs text-slate-300 mt-1 block">
                PT. Golden Gemilang Transindo
              </span>
            </div>
            <div>
              <span className="font-serif-display text-2xl sm:text-3xl font-bold text-white block">
                {vehicles.length} Tipe
              </span>
              <span className="text-xs text-emerald-400 font-semibold mt-1 block">
                {fleetTotals.availableUnits} Ready / {fleetTotals.totalUnits} Total Unit
              </span>
            </div>
            <div>
              <span className="font-serif-display text-2xl sm:text-3xl font-bold text-red-400 block">
                425rb
              </span>
              <span className="text-xs text-slate-300 mt-1 block">
                Harga Mulai Per Hari/Tanggal
              </span>
            </div>
            <div>
              <span className="font-serif-display text-2xl sm:text-3xl font-bold text-white block">
                Blok F8/12A
              </span>
              <span className="text-xs text-slate-300 mt-1 block">
                Kantor Panorama Bekasi Residence
              </span>
            </div>
            <div>
              <span className="font-serif-display text-2xl sm:text-3xl font-bold text-white block">
                Blok E7/1
              </span>
              <span className="text-xs text-slate-300 mt-1 block">
                Garasi Utama Tambun Utara 17511
              </span>
            </div>
            <div>
              <span className="font-serif-display text-2xl sm:text-3xl font-bold text-red-400 block">
                24 Jam
              </span>
              <span className="text-xs text-slate-300 mt-1 block">
                Layanan Lepas Kunci, +Supir & Bandara
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* B. OFFICIAL PRICE LIST & LIVE STOCK TABLE (2 BARIS, 3 BARIS & FAMILY + DRIVER) */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#DC2626]">
                  DAFTAR HARGA & STOK UNIT LIVE · GOLDEN GEMILANG RENTCAR
                </span>
                <span className="w-12 h-0.5 bg-[#DC2626]" />
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-slate-900">
                Harga Sewa & Stok Unit <span className="text-[#DC2626]">2 Baris, 3 Baris & Family + Driver</span>
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl">
                Tarif sewa per hari / pertanggal beserta ketersediaan stok unit terkini ({fleetTotals.availableUnits} unit siap jalan dari {fleetTotals.totalUnits} total armada). Tersedia harga khusus sewa mingguan, bulanan, dan kontrak tahunan corporate.
              </p>
            </div>

            <a
              href={`https://wa.me/${CONTACT_INFORMATION.whatsappNumber}?text=${encodeURIComponent(
                'Halo Admin Golden Gemilang Rentcar, saya ingin tanya ketersediaan unit sesuai daftar harga di website.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold shadow-sm transition-colors w-fit"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Tanya Diskon Mingguan / Bulanan</span>
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 5 Cols: Mobil 2 Baris + Mobil Family + Driver */}
            <div className="lg:col-span-5 space-y-6">
              {/* Card 1: HARGA MOBIL 2 BARIS (LIVE FROM VEHICLES STATE) */}
              <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-[#090A0F] text-white flex items-center justify-between border-b border-red-500/30">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 block">
                      KATEGORI CITY CAR & COMPACT ({vehicles2Baris.length} TIPE)
                    </span>
                    <h3 className="font-serif-display text-lg font-bold">
                      Harga Mobil 2 Baris (Per Day / Pertanggal)
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-[#DC2626] text-white font-mono text-xs font-bold">
                    2 Baris
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {vehicles2Baris.map((v) => {
                    const inv = computeModelInventorySummary(v.id, units, v);
                    const dailyIdr = getVehicleDailyIdr(v);
                    return (
                      <div
                        key={v.id}
                        className="px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-red-50/40 transition-colors"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {v.brand} {v.model}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                inv.availableUnits > 0
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {inv.availableUnits > 0
                                ? `Ready ${inv.availableUnits}/${inv.totalUnits} Unit`
                                : `Penuh (0/${inv.totalUnits} Unit)`}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {v.transmission} · {v.passengerCapacity} Kursi
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="text-right">
                            <span className="font-mono text-sm font-bold text-[#DC2626] block">
                              {formatCurrencyIdr(dailyIdr)}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              / hari
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectVehicle(v.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#DC2626] text-slate-700 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Detail
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Card 2: MOBIL FAMILY + DRIVER (ALPHARD & HIACE - LIVE FROM VEHICLES STATE) */}
              <div className="rounded-2xl bg-[#090A0F] text-white border border-red-500/40 shadow-md overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-[#DC2626] to-[#991B1B] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-red-100 block">
                      VIP LUXURY & ROMBONGAN WISATA ({vehiclesFamilyDriver.length} TIPE)
                    </span>
                    <h3 className="font-serif-display text-lg font-bold text-white">
                      Mobil Family + Driver
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-black/30 text-white font-mono text-xs font-bold">
                    +Driver
                  </span>
                </div>
                <div className="p-5 space-y-4">
                  {vehiclesFamilyDriver.map((v) => {
                    const inv = computeModelInventorySummary(v.id, units, v);
                    const dailyIdr = getVehicleDailyIdr(v);
                    return (
                      <div
                        key={v.id}
                        className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center gap-4"
                      >
                        <img
                          src={getVehiclePrimaryImage(v)}
                          alt={`${v.brand} ${v.model}`}
                          className="w-20 h-24 object-contain bg-[#162840] rounded-lg border border-white/15 shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-serif-display text-base font-bold text-white">
                              {v.brand} {v.model}
                            </h4>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                inv.availableUnits > 0
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                              }`}
                            >
                              {inv.availableUnits > 0
                                ? `Ready ${inv.availableUnits}/${inv.totalUnits} Unit`
                                : `Penuh (0/${inv.totalUnits})`}
                            </span>
                          </div>
                          <p className="text-xs font-mono font-bold text-red-400">
                            {formatCurrencyIdr(dailyIdr)} / hari
                          </p>
                          <p className="text-xs text-slate-300 line-clamp-2">
                            {v.descriptionId || v.description}
                          </p>
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() => onSelectVehicle(v.id)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-red-400 hover:text-red-300 cursor-pointer"
                            >
                              <span>Lihat Unit & Booking</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 7 Cols: HARGA MOBIL 3 BARIS PERDAY/PERTANGGAL (LIVE FROM VEHICLES STATE) */}
            <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-[#090A0F] text-white flex items-center justify-between border-b border-red-500/30">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 block">
                    MPV KELUARGA, CROSSOVER & PREMIUM SUV ({vehicles3Baris.length} TIPE)
                  </span>
                  <h3 className="font-serif-display text-lg font-bold">
                    Harga Mobil 3 Baris (Per Day / Pertanggal)
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded bg-[#DC2626] text-white font-mono text-xs font-bold">
                  3 Baris & SUV
                </span>
              </div>

              {(() => {
                const half = Math.ceil(vehicles3Baris.length / 2);
                const leftCol = vehicles3Baris.slice(0, half);
                const rightCol = vehicles3Baris.slice(half);
                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                    <div className="divide-y divide-slate-100">
                      {leftCol.map((v) => {
                        const inv = computeModelInventorySummary(v.id, units, v);
                        const dailyIdr = getVehicleDailyIdr(v);
                        return (
                          <div
                            key={v.id}
                            className="px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-red-50/40 transition-colors"
                          >
                            <div>
                              <p className="text-sm font-bold text-slate-900">
                                {v.brand} {v.model}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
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
                            <div className="flex items-center gap-2 shrink-0">
                              <div className="text-right">
                                <span className="font-mono text-sm font-bold text-[#DC2626] block">
                                  {formatCurrencyIdr(dailyIdr)}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  / hari
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => onSelectVehicle(v.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#DC2626] text-slate-700 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                              >
                                Detail
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="divide-y divide-slate-100">
                      {rightCol.map((v) => {
                        const inv = computeModelInventorySummary(v.id, units, v);
                        const dailyIdr = getVehicleDailyIdr(v);
                        return (
                          <div
                            key={v.id}
                            className="px-5 py-3.5 flex items-center justify-between gap-2 hover:bg-red-50/40 transition-colors"
                          >
                            <div>
                              <p className="text-sm font-bold text-slate-900">
                                {v.brand} {v.model}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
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
                            <div className="flex items-center gap-2 shrink-0">
                              <div className="text-right">
                                <span className="font-mono text-sm font-bold text-[#DC2626] block">
                                  {formatCurrencyIdr(dailyIdr)}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  / hari
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => onSelectVehicle(v.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#DC2626] text-slate-700 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                              >
                                Detail
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                <span>
                  Seluruh harga & jumlah stok unit di atas terhubung langsung secara real-time dengan sistem manajemen armada Golden Gemilang Rentcar.
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('fleet')}
                  className="font-bold text-[#DC2626] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>Buka Semua {vehicles.length} Poster Katalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. VISUAL PRODUCT CATALOG ("KATALOG PRODUK & ARMADA KAMI" BASED ON VehicleGG*.jpg) */}
      <section className="py-16 lg:py-24 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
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
            </div>

            {/* Cluster Filter Tabs */}
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter Kategori Armada"
            >
              {(
                [
                  { key: 'All', label: `Semua Unit (${vehicles.length})` },
                  { key: 'MPV', label: 'Mobil 3 Baris (MPV)' },
                  { key: 'SUV', label: 'SUV & Crossover' },
                  { key: 'Niaga', label: 'Mobil 2 Baris & Hiace' },
                  { key: 'Luxury', label: 'VIP Alphard + Driver' },
                ] as { key: 'All' | IndorentFleetCluster; label: string }[]
              ).map((tab) => {
                const active = selectedCluster === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedCluster(tab.key);
                      const first =
                        tab.key === 'All'
                          ? vehicles[0]
                          : vehicles.find((v) => (v.indorentCluster || 'MPV') === tab.key);
                      if (first) setSelectedShowcaseId(first.id);
                    }}
                    className={`px-4 py-2.5 rounded-full text-xs font-display font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      active
                        ? 'bg-[#DC2626] text-white shadow-md'
                        : 'bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-[#DC2626] border border-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Model Pills inside selected Cluster */}
          <div className="flex flex-wrap items-center gap-2">
            {clusterVehicles.map((v) => {
              const isSelected = activeShowcaseVehicle?.id === v.id;
              const pillInv = computeModelInventorySummary(v.id, units, v);
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedShowcaseId(v.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#090A0F] text-white border border-red-500 shadow-xs'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <span>
                    {v.brand} {v.model}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                      pillInv.availableUnits > 0
                        ? isSelected
                          ? 'bg-emerald-500/30 text-emerald-300'
                          : 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {pillInv.availableUnits}/{pillInv.totalUnits}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Showcase Spotlight Card */}
          {activeShowcaseVehicle && (
            <div className="rounded-3xl bg-white border border-slate-200 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 bg-[#090A0F] relative p-6 sm:p-8 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-red-600/25 border border-red-500/40 text-red-300 font-mono text-xs font-bold uppercase">
                    {activeShowcaseVehicle.category}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-mono font-bold ${
                      activeShowcaseInventory.availableUnits > 0
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {activeShowcaseInventory.availableUnits > 0
                      ? `Ready ${activeShowcaseInventory.availableUnits} / ${activeShowcaseInventory.totalUnits} Unit`
                      : `Stok Penuh (0 / ${activeShowcaseInventory.totalUnits} Unit)`}
                  </span>
                </div>

                <div className="my-5 rounded-2xl overflow-hidden border border-white/15 bg-[#162840] shadow-xl">
                  <img
                    src={getVehiclePrimaryImage(activeShowcaseVehicle)}
                    alt={`${activeShowcaseVehicle.brand} ${activeShowcaseVehicle.model}`}
                    className="w-full aspect-[4/5] object-contain"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 text-center pt-2 border-t border-white/10">
                  <div>
                    <span className="block text-[10px] font-mono uppercase text-slate-400">
                      KAPASITAS
                    </span>
                    <span className="text-sm font-bold text-white">
                      {activeShowcaseVehicle.passengerCapacity} Kursi
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-mono uppercase text-slate-400">
                      TRANSMISI
                    </span>
                    <span className="text-sm font-bold text-white">
                      {activeShowcaseVehicle.transmission}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-mono uppercase text-slate-400">
                      BBM
                    </span>
                    <span className="text-sm font-bold text-white">
                      {activeShowcaseVehicle.fuelType}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-[#DC2626] font-bold">
                    GOLDEN GEMILANG RENTCAR · BEKASI
                  </span>
                  <h3 className="font-serif-display text-3xl font-bold text-slate-900">
                    {activeShowcaseVehicle.brand} {activeShowcaseVehicle.model}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {lang === 'id'
                      ? activeShowcaseVehicle.descriptionId || activeShowcaseVehicle.description
                      : activeShowcaseVehicle.description}
                  </p>

                  {/* Pricing & Stock Box */}
                  <div className="p-5 rounded-2xl bg-red-50/60 border border-red-100 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500">
                        HARGA SEWA PER HARI / PERTANGGAL
                      </span>
                      <span className="font-mono text-2xl sm:text-3xl font-bold text-[#DC2626]">
                        {formatCurrencyIdr(getVehicleDailyIdr(activeShowcaseVehicle))}
                      </span>
                      <span className="text-xs text-slate-600"> / hari</span>
                    </div>
                    <div className="border-l border-red-200 pl-4">
                      <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500">
                        PAKET SEWA BULANAN / CORPORATE
                      </span>
                      <span className="font-mono text-lg font-bold text-slate-900">
                        {formatCurrencyIdr(getVehicleMonthlyIdr(activeShowcaseVehicle))}
                      </span>
                      <span className="text-xs text-slate-500"> / bln</span>
                    </div>
                    <div className="border-l border-red-200 pl-4">
                      <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500">
                        STATUS STOK GARASI
                      </span>
                      <span
                        className={`font-mono text-sm font-bold ${
                          activeShowcaseInventory.availableUnits > 0
                            ? 'text-emerald-700'
                            : 'text-rose-600'
                        }`}
                      >
                        {activeShowcaseInventory.availableUnits} Siap /{' '}
                        {activeShowcaseInventory.totalUnits} Total Unit
                      </span>
                    </div>
                  </div>

                  {/* Suitability highlights */}
                  <div className="space-y-2 pt-1">
                    {((lang === 'id'
                      ? activeShowcaseVehicle.suitableForId
                      : activeShowcaseVehicle.suitableForEn) || []
                    ).map((bullet, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    aria-label={`View details for ${activeShowcaseVehicle.brand} ${activeShowcaseVehicle.model}`}
                    onClick={() => {
                      onSelectVehicle(activeShowcaseVehicle.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                  >
                    <span>Lihat Detail & Spesifikasi</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={`https://wa.me/${CONTACT_INFORMATION.whatsappNumber}?text=${encodeURIComponent(
                      `Halo Admin Golden Gemilang Rentcar, saya ingin booking mobil ${activeShowcaseVehicle.brand} ${activeShowcaseVehicle.model} (${formatCurrencyIdr(
                        getVehicleDailyIdr(activeShowcaseVehicle)
                      )}/hari).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#090A0F] hover:bg-slate-800 text-white text-xs font-bold transition-all"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-red-400" />
                    <span>Chat WhatsApp Admin</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Grid Preview of All Catalog Vehicles */}
          <div className="pt-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-slate-900">
                  Katalog Lengkap Armada Golden Gemilang Rentcar ({clusterVehicles.length} Tipe)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Menampilkan harga sewa harian dan jumlah stok unit siap jalan terkini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('fleet')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
              >
                <span>Buka Filter Katalog ({vehicles.length} Mobil)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {clusterVehicles.map((v) => {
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
                        <h4 className="font-serif-display text-lg font-bold text-slate-900 line-clamp-1">
                          {v.brand} {v.model}
                        </h4>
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
          </div>
        </div>
      </section>

      {/* D. JENIS LAYANAN & KEUNGGULAN GOLDEN GEMILANG RENTCAR */}
      <section className="py-16 lg:py-24 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="space-y-10">
            <div className="max-w-3xl space-y-3">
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SERVICES_DATA.map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#DC2626] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/4] bg-[#162840] overflow-hidden relative">
                      <img
                        src={srv.imageUrl}
                        alt={srv.title}
                        className="w-full h-full object-contain"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#090A0F]/90 text-red-400 font-mono text-[10px] font-bold uppercase border border-red-500/30">
                        {srv.segment === 'corporate' ? 'CORPORATE & LOGISTIK' : 'KELUARGA, VIP & WISATA'}
                      </span>
                    </div>
                    <div className="p-6 space-y-2.5">
                      <h3 className="font-serif-display text-xl font-bold text-slate-900">
                        {srv.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {srv.shortDescription}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onNavigate('services')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                    >
                      <span>Pelajari Selengkapnya</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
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
          {/* Target Pasar Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {INITIAL_PARTNER_RECORDS.map((partner) => (
              <div
                key={partner.id}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-red-300 shadow-2xs space-y-1.5"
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
