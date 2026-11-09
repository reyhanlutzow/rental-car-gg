import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Users,
  Gauge,
  Fuel,
  Briefcase,
  MessageSquare,
  Phone,
  Wrench,
  Clock,
  RefreshCw,
  Home,
  FileCheck2,
  CarFront,
  Eye,
  EyeOff,
  MapPin,
} from 'lucide-react';
import {
  IndorentFleetCluster,
  Language,
  PageRoute,
  VehicleModel,
  VehicleUnit,
} from '../types/mobility';
import { CONTACT_INFORMATION } from '../data/mobilityData';
import {
  computeModelInventorySummary,
  formatCurrencyIdr,
  formatLicensePlateDisplay,
  getVehicleDailyIdr,
  getVehicleMonthlyIdr,
  getVehiclePrimaryImage,
} from '../utils/fleetLogic';

interface VehicleDetailPageProps {
  vehicle: VehicleModel;
  allVehicles: VehicleModel[];
  units: VehicleUnit[];
  lang: Language;
  onNavigate: (page: PageRoute) => void;
  onSelectVehicle: (vehicleId: string) => void;
  onInquireVehicle: (
    vehicleName: string,
    category: VehicleModel['category'],
    tab: 'corporate' | 'personal'
  ) => void;
}

export const VehicleDetailPage: React.FC<VehicleDetailPageProps> = ({
  vehicle,
  allVehicles,
  units,
  lang,
  onNavigate,
  onSelectVehicle,
  onInquireVehicle,
}) => {
  const [showAdminPlates, setShowAdminPlates] = useState(false);

  const inventorySummary = computeModelInventorySummary(vehicle.id, units, vehicle);
  const physicalUnits = units.filter((u) => u.modelId === vehicle.id);
  const clusterName: IndorentFleetCluster = vehicle.indorentCluster || 'MPV';
  const primaryImage = getVehiclePrimaryImage(vehicle);
  const dailyIdr = getVehicleDailyIdr(vehicle);
  const monthlyIdr = getVehicleMonthlyIdr(vehicle);

  const sameClusterVehicles = allVehicles.filter(
    (v) => v.id !== vehicle.id && (v.indorentCluster || 'MPV') === clusterName
  );
  const relatedVehicles =
    sameClusterVehicles.length >= 2
      ? sameClusterVehicles.slice(0, 4)
      : [
          ...sameClusterVehicles,
          ...allVehicles.filter(
            (v) => v.id !== vehicle.id && (v.indorentCluster || 'MPV') !== clusterName
          ),
        ].slice(0, 4);

  const includedServices = [
    {
      icon: CarFront,
      titleId: 'Bisa Lepas Kunci atau +Supir',
      titleEn: 'Self-Drive or With Driver',
      descId: 'Fleksibel memilih layanan lepas kunci 24 jam atau dengan pengemudi berpengalaman.',
      descEn: 'Choose convenient 24-hour self-drive or professional chauffeur service.',
    },
    {
      icon: Wrench,
      titleId: 'Unit Bersih, Wangi & Terawat',
      titleEn: 'Clean & Well-Maintained Unit',
      descId: 'Inspeksi rutin mesin, AC, dan kebersihan kabin di Garasi Blok E7 No. 1 Bekasi.',
      descEn: 'Routine mechanical and cabin inspection at our Block E7 No. 1 Bekasi garage.',
    },
    {
      icon: Clock,
      titleId: 'Layanan Siaga 24 Jam',
      titleEn: '24/7 Support & Booking',
      descId: 'Didukung 3 nomor Admin WhatsApp yang siap membantu kapan pun dibutuhkan.',
      descEn: 'Backed by 3 dedicated WhatsApp Admin lines ready round the clock.',
    },
    {
      icon: RefreshCw,
      titleId: 'Jaminan Unit Pengganti (Corporate)',
      titleEn: 'Replacement Vehicle SLA',
      descId: 'Ketersediaan unit pengganti apabila kendaraan kontrak menjalani perawatan berkala.',
      descEn: 'Standby replacement unit whenever a contracted vehicle requires servicing.',
    },
    {
      icon: Home,
      titleId: 'Siap Antar-Jemput Unit & PP Bandara',
      titleEn: 'Unit Delivery & Airport Transfer',
      descId: 'Melayani pengantaran unit ke lokasi Anda serta antar-jemput Bandara Soetta & Halim.',
      descEn: 'Door-to-door delivery in Bekasi/Jabodetabek and airport transfers.',
    },
    {
      icon: FileCheck2,
      titleId: 'Harian, Mingguan, Bulanan & Tahunan',
      titleEn: 'Daily, Weekly, Monthly & Annual',
      descId: 'Pilihan durasi sewa fleksibel untuk keluarga, wisata, maupun kontrak perusahaan.',
      descEn: 'Flexible rental durations for families, tours, and corporate contracts.',
    },
  ];

  const whatsappDirectUrl = `https://wa.me/${CONTACT_INFORMATION.whatsappNumber}?text=${encodeURIComponent(
    lang === 'id'
      ? `Halo Admin Golden Gemilang Rentcar, saya ingin menanyakan ketersediaan dan booking sewa mobil ${vehicle.brand} ${vehicle.model} (${formatCurrencyIdr(dailyIdr)}/hari).`
      : `Hello Golden Gemilang Rentcar Admin, I would like to inquire about renting the ${vehicle.brand} ${vehicle.model} (${formatCurrencyIdr(dailyIdr)}/day).`
  )}`;

  const suitabilityItems =
    (lang === 'id' ? vehicle.suitableForId : vehicle.suitableForEn) || [
      'Sewa mobil lepas kunci maupun dengan supir profesional',
      'Antar jemput PP Bandara Soekarno-Hatta & Halim',
      'Sewa harian, mingguan, bulanan & kontrak corporate',
    ];

  return (
    <div className="bg-white min-h-screen">
      {/* 1. GOLDEN GEMILANG OBSIDIAN & CRIMSON SPOTLIGHT HERO */}
      <section className="relative indorent-hero-bg text-white overflow-hidden pt-8 pb-16 lg:pt-12 lg:pb-20">
        <div className="absolute inset-0 indorent-grid-floor pointer-events-none opacity-60" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mb-8"
          >
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {lang === 'id' ? 'Beranda' : 'Home'}
            </button>
            <span className="text-slate-500">&gt;</span>
            <button
              type="button"
              onClick={() => onNavigate('fleet')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {lang === 'id' ? 'Katalog Armada' : 'Fleet Catalog'}
            </button>
            <span className="text-slate-500">&gt;</span>
            <span className="text-red-400 font-semibold">
              {vehicle.brand} {vehicle.model}
            </span>
          </nav>

          {/* Main Hero 2-Column Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-mono uppercase tracking-widest">
                <CarFront className="w-3.5 h-3.5 text-red-400" />
                <span>GOLDEN GEMILANG RENTCAR · {vehicle.category.toUpperCase()}</span>
              </div>

              <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[52px] font-bold leading-[1.1] tracking-tight">
                <span className="block text-[#EF4444] font-semibold">
                  {lang === 'id' ? 'Sewa Mobil' : 'Car Rental'}
                </span>
                <span className="block text-white mt-1">
                  {vehicle.brand} {vehicle.model}
                </span>
              </h1>

              <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-xl">
                {lang === 'id'
                  ? vehicle.shortTaglineId || vehicle.descriptionId || vehicle.description
                  : vehicle.shortTaglineEn || vehicle.description}
              </p>

              {/* Price & Live Stock Box */}
              <div className="p-5 rounded-2xl bg-white/5 border border-red-500/35 backdrop-blur-sm max-w-xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="block text-[10px] font-mono uppercase tracking-widest text-red-300">
                      {lang === 'id' ? 'HARGA SEWA PER HARI / PERTANGGAL' : 'DAILY RENTAL RATE'}
                    </span>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="font-mono text-2xl sm:text-3xl font-bold text-white">
                        {formatCurrencyIdr(dailyIdr)}
                      </span>
                      <span className="text-xs text-slate-300">
                        {lang === 'id' ? '/ hari' : '/ day'}
                      </span>
                    </div>
                  </div>
                  <div className="border-l border-white/15 pl-4">
                    <span className="block text-[10px] font-mono uppercase tracking-widest text-red-300">
                      {lang === 'id' ? 'ESTIMASI BULANAN / CORPORATE' : 'MONTHLY CORPORATE'}
                    </span>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="font-mono text-lg font-bold text-red-400">
                        {formatCurrencyIdr(monthlyIdr)}
                      </span>
                      <span className="text-xs text-slate-300">
                        {lang === 'id' ? '/ bln' : '/ mo'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    {lang === 'id'
                      ? `Tersedia ${inventorySummary.availableUnits} unit siap jalan dari total ${inventorySummary.totalUnits} unit`
                      : `${inventorySummary.availableUnits} units ready from ${inventorySummary.totalUnits} total fleet`}
                  </span>
                  <span className="font-mono text-[11px] text-red-300">
                    Garasi Blok E7 No. 1 Bekasi
                  </span>
                </div>
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-bold shadow-lg shadow-red-950/50 transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>
                    {lang === 'id'
                      ? 'Booking via WhatsApp Sekarang'
                      : 'Book via WhatsApp Now'}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() =>
                    onInquireVehicle(
                      `${vehicle.brand} ${vehicle.model}`,
                      vehicle.category,
                      'personal'
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-medium transition-all cursor-pointer"
                >
                  <span>{lang === 'id' ? 'Form Penawaran Resmi' : 'Formal Inquiry Form'}</span>
                  <ArrowRight className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>

            {/* Right Vehicle Poster Spotlight Column */}
            <div className="lg:col-span-5 relative flex flex-col items-center justify-center">
              <div className="relative w-full max-w-md mx-auto">
                <div className="absolute -inset-4 bg-red-600/20 blur-3xl rounded-full pointer-events-none" />

                <div className="relative rounded-2xl overflow-hidden border-2 border-red-500/40 shadow-2xl bg-[#162840]">
                  <img
                    src={primaryImage}
                    alt={`${vehicle.brand} ${vehicle.model}`}
                    className="w-full aspect-[4/5] object-contain"
                  />
                  <div className="p-3.5 bg-[#090A0F]/95 border-t border-white/10 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-white/10 text-[11px] font-mono text-red-300">
                      {vehicle.year} · {vehicle.transmission} · {vehicle.fuelType}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#DC2626] text-white text-[11px] font-semibold">
                      {vehicle.passengerCapacity} {lang === 'id' ? 'Kursi' : 'Seats'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Card "Ringkasan Sewa" Strip */}
          <div className="mt-12 pt-6">
            <span className="block text-xs font-medium text-slate-300 mb-3">
              {lang === 'id' ? 'Ringkasan layanan unit' : 'Rental summary'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-xl bg-white/5 border border-red-500/25 backdrop-blur-sm">
                <span className="block text-[10px] font-mono uppercase tracking-widest text-slate-400">
                  KATEGORI UNIT
                </span>
                <p className="text-base font-bold text-white mt-1">
                  {vehicle.category} ({vehicle.passengerCapacity} Kursi)
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-red-500/25 backdrop-blur-sm">
                <span className="block text-[10px] font-mono uppercase tracking-widest text-slate-400">
                  DURASI SEWA
                </span>
                <p className="text-base font-bold text-white mt-1">
                  Harian, Mingguan, Bulanan & Tahunan
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-red-500/25 backdrop-blur-sm">
                <span className="block text-[10px] font-mono uppercase tracking-widest text-slate-400">
                  OPSI LAYANAN
                </span>
                <p className="text-base font-bold text-white mt-1">
                  Lepas Kunci / Dengan Supir
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-red-500/25 backdrop-blur-sm">
                <span className="block text-[10px] font-mono uppercase tracking-widest text-slate-400">
                  LOKASI GARASI & KANTOR
                </span>
                <p className="text-base font-bold text-white mt-1">
                  Panorama Bekasi Residence
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECTION: TENTANG UNIT & SPESIFIKASI */}
      <section className="py-16 lg:py-24 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Narrative + Specs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#DC2626]">
                  TENTANG UNIT · GOLDEN GEMILANG RENTCAR
                </span>
                <span className="w-12 h-0.5 bg-[#DC2626]" />
              </div>

              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
                Drive in Elegance bersama{' '}
                <span className="text-[#DC2626] block sm:inline">
                  {vehicle.brand} {vehicle.model}
                </span>
              </h2>

              <div className="space-y-4 text-slate-600 text-base leading-relaxed">
                <p>
                  {lang === 'id'
                    ? vehicle.descriptionId || vehicle.description
                    : vehicle.description}
                </p>
                {(vehicle.narrativeParagraph2Id || vehicle.narrativeParagraph2En) && (
                  <p>
                    {lang === 'id'
                      ? vehicle.narrativeParagraph2Id || vehicle.narrativeParagraph2En
                      : vehicle.narrativeParagraph2En || vehicle.narrativeParagraph2Id}
                  </p>
                )}
              </div>

              {/* Technical Specifications Grid */}
              <div className="pt-4">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 mb-4">
                  SPESIFIKASI TEKNIS & KONFIGURASI UNIT
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
                    <Users className="w-4 h-4 text-[#DC2626] mb-1.5" />
                    <span className="block text-[11px] text-slate-400">Kapasitas</span>
                    <span className="font-bold text-sm text-slate-900">
                      {vehicle.passengerCapacity} Kursi
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
                    <Gauge className="w-4 h-4 text-[#DC2626] mb-1.5" />
                    <span className="block text-[11px] text-slate-400">Transmisi</span>
                    <span className="font-bold text-sm text-slate-900">
                      {vehicle.transmission}
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
                    <Fuel className="w-4 h-4 text-[#DC2626] mb-1.5" />
                    <span className="block text-[11px] text-slate-400">Bahan Bakar</span>
                    <span className="font-bold text-sm text-slate-900">
                      {vehicle.fuelType}
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
                    <Briefcase className="w-4 h-4 text-[#DC2626] mb-1.5" />
                    <span className="block text-[11px] text-slate-400">Mesin</span>
                    <span className="font-bold text-xs text-slate-900 line-clamp-2">
                      {vehicle.specifications.engine}
                    </span>
                  </div>
                </div>
              </div>

              {/* Key Features & Safety List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-5 rounded-xl bg-white border border-slate-200/90">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 mb-3">
                    KENYAMANAN KABIN & FASILITAS
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-600">
                    {vehicle.specifications.cabinAmenities.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-5 rounded-xl bg-white border border-slate-200/90">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 mb-3">
                    STANDAR KEAMANAN & GARASI
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-600">
                    {vehicle.specifications.safetyFeatures.map((safe) => (
                      <li key={safe} className="flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{safe}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Physical Unit Registry Preview */}
              {physicalUnits.length > 0 && (
                <div className="p-5 rounded-xl bg-white border border-slate-200/90">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#DC2626] font-bold block">
                        INVENTARIS UNIT GARASI BEKASI
                      </span>
                      <p className="text-xs text-slate-500">
                        Total stok terdaftar untuk tipe ini: {inventorySummary.totalUnits} unit ({inventorySummary.availableUnits} unit siap sewa)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAdminPlates(!showAdminPlates)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    >
                      {showAdminPlates ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Sembunyikan Nopol</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Tampilkan Nopol</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase">
                          <th className="py-2 pr-3">ID Unit</th>
                          <th className="py-2 px-3">No. Polisi</th>
                          <th className="py-2 px-3">Lokasi Garasi</th>
                          <th className="py-2 pl-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {physicalUnits.map((u) => (
                          <tr key={u.unitId}>
                            <td className="py-2 pr-3 font-mono font-bold text-slate-800">
                              {u.unitId}
                            </td>
                            <td className="py-2 px-3 font-mono text-slate-600">
                              {formatLicensePlateDisplay(u.licensePlateFull, showAdminPlates)}
                            </td>
                            <td className="py-2 px-3 text-slate-600">{u.assignedHub}</td>
                            <td className="py-2 pl-3">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold ${
                                  u.availabilityStatus === 'Available'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-amber-50 text-amber-700'
                                }`}
                              >
                                {u.availabilityStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Booking & Contact Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-[#090A0F] text-white p-6 sm:p-8 shadow-xl border border-red-500/30 space-y-6">
                <h3 className="font-serif-display text-xl sm:text-2xl font-bold text-white leading-snug">
                  Sewa {vehicle.brand} {vehicle.model} cocok untuk:
                </h3>

                <div className="space-y-3">
                  {suitabilityItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3.5 p-4 rounded-xl bg-white/8 border border-white/10"
                    >
                      <CheckCircle2 className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-100 leading-relaxed font-medium">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Framed Poster Preview */}
                <div className="rounded-2xl overflow-hidden bg-[#162840] p-2 border border-white/15">
                  <img
                    src={primaryImage}
                    alt={`${vehicle.brand} ${vehicle.model} poster`}
                    className="w-full aspect-[4/5] object-contain rounded-xl"
                  />
                </div>

                {/* Multi-Admin WhatsApp Buttons */}
                <div className="space-y-2.5">
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-xl bg-[#22A559] hover:bg-[#1B8A49] text-white text-xs sm:text-sm font-bold shadow-lg transition-all"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Chat WA Staff Admin (0852-8254-2696)</span>
                  </a>
                  <a
                    href={`https://wa.me/6282316410550?text=${encodeURIComponent(
                      `Halo Admin 1 Golden Gemilang Rentcar, saya ingin booking ${vehicle.brand} ${vehicle.model}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-all"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call / WA Admin 1 (0823-1641-0550)</span>
                  </a>
                  <a
                    href={`https://wa.me/62881012700268?text=${encodeURIComponent(
                      `Halo Admin 2 Golden Gemilang Rentcar, saya ingin booking ${vehicle.brand} ${vehicle.model}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200 text-xs font-semibold transition-all"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-red-400" />
                    <span>WA Admin 2 (0881-0127-00268)</span>
                  </a>
                </div>

                <div className="pt-3 border-t border-white/10 text-xs text-slate-400 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>
                    Panorama Bekasi Residence, Satriajaya, Tambun Utara, Bekasi Utara (Kantor Blok F8 No. 12A · Garasi Blok E7 No. 1)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SECTION: LAYANAN YANG MENYERTAI SEWA MOBIL */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#DC2626]">
                LAYANAN GOLDEN GEMILANG RENTCAR
              </span>
              <span className="w-12 h-0.5 bg-[#DC2626]" />
            </div>

            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              Keunggulan Sewa Mobil{' '}
              <span className="text-[#DC2626]">
                {vehicle.brand} {vehicle.model}
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {includedServices.map((srv) => {
              const IconComponent = srv.icon;
              return (
                <div
                  key={srv.titleId}
                  className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200/90 hover:border-red-300 transition-all space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-[#DC2626]">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif-display text-lg font-bold text-slate-900">
                    {lang === 'id' ? srv.titleId : srv.titleEn}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {lang === 'id' ? srv.descId : srv.descEn}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SECTION: PILIHAN ARMADA TERKAIT LAINNYA */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#DC2626]">
                  ARMADA LAINNYA
                </span>
                <span className="w-12 h-0.5 bg-[#DC2626]" />
              </div>
              <h2 className="font-serif-display text-3xl font-bold text-slate-900">
                Pilihan Mobil Lainnya di{' '}
                <span className="text-[#DC2626]">Golden Gemilang Rentcar</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('fleet')}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#DC2626] hover:underline cursor-pointer"
            >
              <span>Lihat Semua {allVehicles.length} Mobil</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedVehicles.map((rel) => (
              <div
                key={rel.id}
                className="group rounded-2xl bg-white border border-slate-200/90 hover:border-[#DC2626] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/5] bg-[#162840] overflow-hidden relative">
                    <img
                      src={getVehiclePrimaryImage(rel)}
                      alt={`${rel.brand} ${rel.model}`}
                      className="w-full h-full object-contain group-hover:scale-103 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#090A0F]/90 text-white font-mono text-[10px] font-bold uppercase border border-red-500/40">
                      {rel.category}
                    </span>
                  </div>
                  <div className="p-5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#DC2626] font-bold">
                      {rel.brand}
                    </span>
                    <h3 className="font-serif-display text-lg font-bold text-slate-900 mt-1">
                      {rel.brand} {rel.model}
                    </h3>
                    <p className="text-xs font-mono font-bold text-[#DC2626] mt-2">
                      {formatCurrencyIdr(getVehicleDailyIdr(rel))}{' '}
                      <span className="font-normal text-slate-400">/ hari</span>
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    aria-label={`View details for ${rel.brand} ${rel.model}`}
                    onClick={() => {
                      onSelectVehicle(rel.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] group-hover:translate-x-1 transition-transform cursor-pointer"
                  >
                    <span>Lihat detail</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
