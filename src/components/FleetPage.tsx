import React, { useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Users,
  Gauge,
  Fuel,
  ArrowRight,
  RotateCcw,
  CarFront,
  MessageSquare,
} from 'lucide-react';
import {
  FleetFilterState,
  IndorentFleetCluster,
  Language,
  PageRoute,
  TransmissionType,
  VehicleCategory,
  VehicleModel,
  VehicleUnit,
} from '../types/mobility';
import { CONTACT_INFORMATION } from '../data/mobilityData';
import {
  computeFleetWideTotals,
  computeModelInventorySummary,
  filterAndSortVehicles,
  formatCurrencyIdr,
  getVehicleDailyIdr,
  getVehicleMonthlyIdr,
  getVehiclePrimaryImage,
} from '../utils/fleetLogic';

interface FleetPageProps {
  vehicles: VehicleModel[];
  units: VehicleUnit[];
  lang: Language;
  initialCluster?: 'All' | IndorentFleetCluster;
  onSelectVehicle: (vehicleId: string) => void;
  onNavigate: (page: PageRoute) => void;
  onInquireVehicle: (
    vehicleName: string,
    category: VehicleCategory,
    tab: 'corporate' | 'personal'
  ) => void;
}

export const FleetPage: React.FC<FleetPageProps> = ({
  vehicles,
  units,
  lang,
  initialCluster = 'All',
  onSelectVehicle,
  onInquireVehicle,
}) => {
  const [filters, setFilters] = useState<FleetFilterState>({
    searchQuery: '',
    category: 'All',
    cluster: initialCluster,
    transmission: 'All',
    minPassengers: 0,
    sortBy: 'featured',
  });

  const filteredVehicles = filterAndSortVehicles(vehicles, filters);
  const fleetTotals = computeFleetWideTotals(vehicles, units);

  const clusters: { key: 'All' | IndorentFleetCluster; labelId: string; labelEn: string }[] = [
    { key: 'All', labelId: 'Semua Unit (2 Baris, 3 Baris & VIP)', labelEn: 'All Vehicles' },
    { key: 'MPV', labelId: 'Mobil 3 Baris (MPV)', labelEn: '3-Row MPV' },
    { key: 'SUV', labelId: 'SUV & Crossover', labelEn: 'SUV & Crossover' },
    { key: 'Niaga', labelId: 'Mobil 2 Baris & Hiace Wisata', labelEn: '2-Row City Car & Hiace' },
    { key: 'Luxury', labelId: 'VIP New Alphard (+Driver)', labelEn: 'VIP Luxury (+Driver)' },
  ];

  const categories: ('All' | VehicleCategory)[] = [
    'All',
    'MPV',
    'SUV',
    'City Car',
    'Hatchback',
    'Premium / Luxury',
    'Commercial Vehicle',
  ];

  const handleReset = () => {
    setFilters({
      searchQuery: '',
      category: 'All',
      cluster: 'All',
      transmission: 'All',
      minPassengers: 0,
      sortBy: 'featured',
    });
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-20">
      {/* Obsidian & Crimson Red Header */}
      <section className="indorent-hero-bg text-white py-14 lg:py-20 relative overflow-hidden">
        <div className="absolute inset-0 indorent-grid-floor pointer-events-none opacity-50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-mono uppercase tracking-widest">
                <CarFront className="w-3.5 h-3.5 text-red-400" />
                <span>
                  {lang === 'id'
                    ? 'KATALOG PRODUK · GOLDEN GEMILANG RENTCAR'
                    : 'VEHICLE CATALOG · GOLDEN GEMILANG RENTCAR'}
                </span>
              </div>
              <h1 className="font-serif-display text-4xl sm:text-5xl font-bold tracking-tight">
                {lang === 'id' ? (
                  <>
                    Katalog Armada{' '}
                    <span className="text-[#EF4444]">2 Baris, 3 Baris & VIP</span>
                  </>
                ) : (
                  <>
                    Complete{' '}
                    <span className="text-[#EF4444]">Fleet & Price Catalog</span>
                  </>
                )}
              </h1>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {lang === 'id'
                  ? 'Pilih kendaraan sesuai kebutuhan Anda: mobil 2 baris irit BBM (Brio, Agya, S-Presso, Raize, Jazz), mobil 3 baris keluarga (Avanza, Veloz, BR-V, Xpander, Innova Reborn, Zenix), SUV (Fortuner, Pajero), hingga New Alphard & Hiace + Driver.'
                  : 'Browse our complete Bekasi & Jabodetabek fleet: 2-row city cars, 3-row family MPVs, rugged SUVs, and chauffeur-driven Alphard & Hiace.'}
              </p>
            </div>

            {/* Live Fleet Counter Card */}
            <div className="p-5 rounded-2xl bg-white/8 border border-red-500/35 backdrop-blur-sm flex items-center gap-6">
              <div>
                <span className="block text-[10px] font-mono uppercase tracking-widest text-red-300">
                  {lang === 'id' ? 'TOTAL UNIT ARMADA' : 'TOTAL FLEET UNITS'}
                </span>
                <span className="font-mono text-3xl font-bold text-white">
                  {fleetTotals.totalUnits.toLocaleString('id-ID')} Unit
                </span>
                <span className="block text-xs text-emerald-400 mt-0.5">
                  {fleetTotals.availableUnits}{' '}
                  {lang === 'id' ? 'unit siap jalan hari ini' : 'units ready today'}
                </span>
              </div>
            </div>
          </div>

          {/* Cluster Quick Tabs */}
          <div className="mt-10 flex flex-wrap gap-2">
            {clusters.map((cl) => {
              const active = (filters.cluster || 'All') === cl.key;
              return (
                <button
                  key={cl.key}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, cluster: cl.key }))}
                  className={`px-5 py-2.5 rounded-full text-xs font-display font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    active
                      ? 'bg-[#DC2626] text-white shadow-md'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20 border border-white/15'
                  }`}
                >
                  {lang === 'id' ? cl.labelId : cl.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filter Bar & Catalog Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10 space-y-8">
        <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-md space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search Input */}
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filters.searchQuery}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))
                }
                placeholder={
                  lang === 'id'
                    ? 'Cari Brio, Agya, Veloz, BR-V, Innova, Fortuner, Pajero, Alphard...'
                    : 'Search Brio, Agya, Veloz, Innova, Fortuner, Alphard...'
                }
                aria-label="Cari model kendaraan"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            {/* Detailed Category */}
            <div>
              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    category: e.target.value as 'All' | VehicleCategory,
                  }))
                }
                aria-label="Filter by vehicle category"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#DC2626]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All'
                      ? lang === 'id'
                        ? 'Semua Tipe Bodi'
                        : 'All Body Types'
                      : cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Transmission */}
            <div>
              <select
                value={filters.transmission}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    transmission: e.target.value as 'All' | TransmissionType,
                  }))
                }
                aria-label="Filter by transmission"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#DC2626]"
              >
                <option value="All">
                  {lang === 'id' ? 'Semua Transmisi' : 'All Transmissions'}
                </option>
                <option value="Automatic">Automatic (Matic)</option>
                <option value="Manual">Manual (MT)</option>
              </select>
            </div>

            {/* Sort By */}
            <div>
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    sortBy: e.target.value as FleetFilterState['sortBy'],
                  }))
                }
                aria-label="Sort vehicles by"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#DC2626]"
              >
                <option value="featured">
                  {lang === 'id' ? 'Unggulan Utama' : 'Featured First'}
                </option>
                <option value="price-asc">
                  {lang === 'id' ? 'Harga Sewa: Terendah (Mulai 425rb)' : 'Price: Low to High'}
                </option>
                <option value="price-desc">
                  {lang === 'id' ? 'Harga Sewa: Tertinggi' : 'Price: High to Low'}
                </option>
                <option value="capacity-desc">
                  {lang === 'id' ? 'Kapasitas Penumpang' : 'Passenger Capacity'}
                </option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#DC2626]" />
              <span>
                {lang === 'id'
                  ? `Menampilkan ${filteredVehicles.length} dari ${vehicles.length} tipe kendaraan Golden Gemilang Rentcar`
                  : `Showing ${filteredVehicles.length} of ${vehicles.length} vehicle models`}
              </span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{lang === 'id' ? 'Reset Filter' : 'Reset Filters'}</span>
            </button>
          </div>
        </div>

        {/* Vehicle Cards Grid (Displaying VehicleGG*.jpg Posters Cleanly) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVehicles.map((vehicle) => {
            const inv = computeModelInventorySummary(vehicle.id, units, vehicle);
            const dailyIdr = getVehicleDailyIdr(vehicle);
            return (
              <div
                key={vehicle.id}
                className="group rounded-2xl bg-white border border-slate-200/90 hover:border-[#DC2626] overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/5] bg-[#162840] relative overflow-hidden">
                    <img
                      src={getVehiclePrimaryImage(vehicle)}
                      alt={`${vehicle.brand} ${vehicle.model}`}
                      className="w-full h-full object-contain group-hover:scale-103 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-md bg-[#090A0F]/90 text-white border border-red-500/40 font-mono text-[10px] font-bold uppercase">
                        {vehicle.category}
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
                          : `Stok Penuh (0/${inv.totalUnits} Unit)`}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>{vehicle.brand}</span>
                      <span
                        className={`font-bold ${
                          inv.availableUnits > 0
                            ? 'text-emerald-600'
                            : 'text-rose-600'
                        }`}
                      >
                        {inv.availableUnits} Siap / {inv.totalUnits} Total Unit
                      </span>
                    </div>

                    <h2 className="font-serif-display text-2xl font-bold text-slate-900">
                      {vehicle.brand} {vehicle.model}
                    </h2>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {lang === 'id'
                        ? vehicle.descriptionId || vehicle.description
                        : vehicle.description}
                    </p>

                    {/* Specs Strip */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#DC2626]" />
                        <span>
                          {vehicle.passengerCapacity}{' '}
                          {lang === 'id' ? 'Kursi' : 'Seats'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-[#DC2626]" />
                        <span>{vehicle.transmission}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Fuel className="w-3.5 h-3.5 text-[#DC2626]" />
                        <span>{vehicle.fuelType}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 bg-[#F8FAFC] border-t border-slate-100 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="block text-[10px] font-mono uppercase text-slate-400">
                        {lang === 'id' ? 'HARGA PER HARI / TANGGAL' : 'DAILY RATE'}
                      </span>
                      <span className="font-mono text-lg font-bold text-[#DC2626]">
                        {formatCurrencyIdr(dailyIdr)}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {lang === 'id' ? ' / hari' : ' / day'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] font-mono uppercase text-slate-400">
                        {lang === 'id' ? 'SEWA BULANAN' : 'MONTHLY'}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-800">
                        {formatCurrencyIdr(getVehicleMonthlyIdr(vehicle))}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      aria-label={`View details for ${vehicle.brand} ${vehicle.model}`}
                      onClick={() => {
                        onSelectVehicle(vehicle.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>{lang === 'id' ? 'Lihat Detail' : 'View Details'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href={`https://wa.me/${CONTACT_INFORMATION.whatsappNumber}?text=${encodeURIComponent(
                        `Halo Admin Golden Gemilang Rentcar, saya ingin booking ${vehicle.brand} ${vehicle.model} (${formatCurrencyIdr(dailyIdr)}/hari).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#090A0F] hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-red-400" />
                      <span>Booking WA</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
