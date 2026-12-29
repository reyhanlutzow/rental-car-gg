import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, MessageCircle, X } from 'lucide-react';
import type { VehicleDTO } from '../../types/cms';
import { buildWhatsAppLink } from '../../utils/cmsLogic';
import { SmartImage } from './SmartImage';
import { Reveal } from './MotionPrimitives';
import { useLanguage } from '../../i18n/LanguageContext';
import { trackGaEvent } from '../../lib/analytics';

interface VehicleCatalogCarouselProps {
  vehicles: VehicleDTO[];
  brandName: string;
  whatsappNumber: string;
}

const CATEGORY_ORDER = ['MPV', 'SUV', 'City Car', 'Luxury', 'Minibus'];

function normalizeCategoryGroup(category: string): string {
  const c = category.toLowerCase();
  if (c.includes('luxury') || c.includes('vip')) return 'Luxury';
  if (c.includes('city') || c.includes('hatchback') || c.includes('lcgc')) return 'City Car';
  if (c.includes('mpv')) return 'MPV';
  if (c.includes('suv') || c.includes('crossover')) return 'SUV';
  if (c.includes('minibus') || c.includes('bus') || c.includes('van') || c.includes('niaga')) {
    return 'Minibus';
  }
  return category.trim() || 'Lainnya';
}

export function VehicleCatalogCarousel({
  vehicles,
  brandName,
  whatsappNumber,
}: VehicleCatalogCarouselProps) {
  const { t, trVehicleCategory, trVehicleDesc } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('MPV');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [slideDir, setSlideDir] = useState<'next' | 'prev'>('next');
  const [animKey, setAnimKey] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const touchStartXRef = useRef<number | null>(null);

  const filterTabs = useMemo(() => {
    const present = new Set<string>();
    vehicles.forEach((v) => present.add(normalizeCategoryGroup(v.category)));
    const ordered = CATEGORY_ORDER.filter((cat) => present.has(cat));
    const extras = Array.from(present).filter((cat) => !CATEGORY_ORDER.includes(cat));
    return ['Semua', ...ordered, ...extras];
  }, [vehicles]);

  // Ensure initial category exists when DB data loads
  useEffect(() => {
    if (!filterTabs.includes(selectedCategory)) {
      setSelectedCategory(filterTabs.includes('MPV') ? 'MPV' : filterTabs[0] || 'Semua');
    }
  }, [filterTabs, selectedCategory]);

  const filteredVehicles = useMemo(() => {
    if (selectedCategory === 'Semua') return vehicles;
    return vehicles.filter((v) => normalizeCategoryGroup(v.category) === selectedCategory);
  }, [vehicles, selectedCategory]);

  const safeIndex =
    filteredVehicles.length > 0 ? Math.min(activeIndex, filteredVehicles.length - 1) : 0;
  const activeVehicle = filteredVehicles[safeIndex] ?? null;

  useEffect(() => {
    if (!activeVehicle) return;
    trackGaEvent('view_vehicle', {
      vehicle_name: activeVehicle.name,
      vehicle_category: activeVehicle.category,
    });
  }, [activeVehicle]);

  const selectCategory = (cat: string) => {
    if (cat === selectedCategory) return;
    setSelectedCategory(cat);
    setActiveIndex(0);
    setSlideDir('next');
    setAnimKey((k) => k + 1);
  };

  const selectIndex = useCallback(
    (nextIdx: number, direction?: 'next' | 'prev') => {
      if (filteredVehicles.length === 0) return;
      const wrapped =
        ((nextIdx % filteredVehicles.length) + filteredVehicles.length) %
        filteredVehicles.length;
      if (wrapped === safeIndex && !direction) return;
      setSlideDir(direction ?? (wrapped > safeIndex ? 'next' : 'prev'));
      setActiveIndex(wrapped);
      setAnimKey((k) => k + 1);
    },
    [filteredVehicles.length, safeIndex]
  );

  const handleStep = useCallback(
    (dir: 'next' | 'prev') => {
      selectIndex(dir === 'next' ? safeIndex + 1 : safeIndex - 1, dir);
    },
    [safeIndex, selectIndex]
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowRight') handleStep('next');
      else if (e.key === 'ArrowLeft') handleStep('prev');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, handleStep]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    if (startX === null) return;
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const diff = endX - startX;
    if (Math.abs(diff) > 40) {
      handleStep(diff < 0 ? 'next' : 'prev');
    }
  };

  return (
    <section
      id="katalog"
      data-testid="vehicle-catalog-section"
      className="py-16 lg:py-22 bg-[#FFFFFF] border-y border-[#E5E7EB]/80 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920] mb-2">
                {t('Katalog Kendaraan', 'Vehicle Catalog')}
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#252525] tracking-tight text-balance">
                {t('Pilihan Armada Profesional Kami', 'Our Professional Fleet Selection')}
              </h2>
              <p className="mt-2 text-sm text-[#777777]">
                {t(
                  'Cari kategori untuk menjelajahi pilihan armada.',
                  'Browse categories to explore our fleet.'
                )}
              </p>
            </div>
            <p className="text-xs font-mono text-[#777777] tabular-nums shrink-0">
              {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(filteredVehicles.length).padStart(2, '0')} {t('unit', 'units')}
            </p>
          </div>
        </Reveal>

        {/* Interactive Category Tabs (scrnrcrd.mp4 style) */}
        <div
          role="tablist"
          aria-label={t('Filter kategori armada', 'Filter fleet categories')}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-5"
        >
          {filterTabs.map((tab) => {
            const active = selectedCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectCategory(tab)}
                className={`px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ${
                  active
                    ? 'bg-[#D71920] text-white shadow-sm'
                    : 'bg-[#F3F4F6] text-[#252525] border border-[#E5E7EB] hover:border-[#252525]'
                }`}
              >
                {trVehicleCategory(tab)}
              </button>
            );
          })}
        </div>

        {!activeVehicle ? (
          <div className="py-16 text-center bg-[#F3F4F6] rounded-2xl border border-[#E5E7EB]">
            <p className="text-sm text-[#777777]">
              {t(
                'Belum ada kendaraan aktif pada kategori ini.',
                'No active vehicles in this category yet.'
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Featured Animated Showcase Stage - NO PRICES, NO BOOKING FORM */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative rounded-2xl bg-[#F3F4F6] border border-[#E5E7EB] overflow-hidden shadow-sm"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                {/* Main Animated Vehicle Image */}
                <div className="lg:col-span-8 relative aspect-[16/9] max-h-[420px] w-full bg-[#F3F4F6] overflow-hidden">
                  <div
                    key={`${activeVehicle.id}-${animKey}`}
                    className={`w-full h-full ${
                      slideDir === 'next' ? 'animate-vehicle-next' : 'animate-vehicle-prev'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        trackGaEvent('click_vehicle', {
                          vehicle_name: activeVehicle.name,
                          vehicle_category: activeVehicle.category,
                          source: 'stage_lightbox',
                        });
                        setLightboxOpen(true);
                      }}
                      aria-label={`Lihat pratinjau ${activeVehicle.name}`}
                      className="group relative w-full h-full block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920]"
                    >
                      <SmartImage
                        src={activeVehicle.imageUrl}
                        alt={activeVehicle.name}
                        loading="eager"
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <span className="hidden sm:inline-flex items-center gap-1.5 absolute top-4 right-4 bg-[#FFFFFF]/90 text-[#252525] border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-xs font-semibold shadow-xs opacity-0 group-hover:opacity-100 transition-opacity">
                        <Expand className="w-3.5 h-3.5 text-[#D71920]" />
                        {t('Perbesar', 'Zoom')}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Stage Info & Circular Controls */}
                <div className="lg:col-span-4 p-4 sm:p-7 lg:p-8 flex flex-col justify-between gap-3 sm:gap-5 bg-[#FFFFFF] lg:h-full border-t lg:border-t-0 lg:border-l border-[#E5E7EB]">
                  <div
                    key={`info-${activeVehicle.id}-${animKey}`}
                    className="animate-page-enter"
                  >
                    <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920]">
                      {trVehicleCategory(activeVehicle.category)}
                    </p>
                    <h3
                      data-testid="active-vehicle-name"
                      className="mt-1 font-display font-bold text-xl sm:text-3xl text-[#252525] leading-tight"
                    >
                      {activeVehicle.name}
                    </h3>
                    {activeVehicle.description && (
                      <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-[#777777] leading-relaxed line-clamp-2 sm:line-clamp-none">
                        {trVehicleDesc(activeVehicle.name, activeVehicle.description)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 sm:pt-4 border-t border-[#E5E7EB]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStep('prev')}
                        aria-label={t('Kendaraan sebelumnya', 'Previous vehicle')}
                        className="w-10 h-10 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] hover:bg-[#D71920] hover:border-[#D71920] hover:text-white text-[#252525] inline-flex items-center justify-center transition-all shadow-xs"
                      >
                        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStep('next')}
                        aria-label={t('Kendaraan berikutnya', 'Next vehicle')}
                        className="w-10 h-10 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] hover:bg-[#D71920] hover:border-[#D71920] hover:text-white text-[#252525] inline-flex items-center justify-center transition-all shadow-xs"
                      >
                        <ChevronRight className="w-5 h-5" aria-hidden="true" />
                      </button>
                    </div>

                    <a
                      href={buildWhatsAppLink(
                        whatsappNumber,
                        t(
                          `Halo ${brandName}, saya ingin menanyakan informasi mengenai unit ${activeVehicle.name}.`,
                          `Hello ${brandName}, I would like to ask about the ${activeVehicle.name}.`
                        )
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackGaEvent('click_whatsapp', {
                          source: 'vehicle_catalog',
                          vehicle_name: activeVehicle.name,
                        })
                      }
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D71920] hover:bg-[#B8141A] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shadow-xs"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      {t('Tanya Unit', 'Ask About Unit')}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Thumbnail Selector Grid (3-col mobile like scrnrcrd.mp4, 4-col tablet, 6-col desktop) */}
            <div
              data-testid="vehicle-thumbnail-grid"
              className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5"
            >
              {filteredVehicles.map((vehicle, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={vehicle.id}
                    type="button"
                    data-testid="vehicle-thumb-card"
                    aria-pressed={isSelected}
                    onClick={() => {
                      trackGaEvent('click_vehicle', {
                        vehicle_name: vehicle.name,
                        vehicle_category: vehicle.category,
                        source: 'thumbnail_grid',
                      });
                      selectIndex(idx);
                    }}
                    className={`group rounded-xl overflow-hidden text-left transition-all duration-200 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] ${
                      isSelected
                        ? 'bg-[#FFFFFF] border-[#D71920] ring-2 ring-[#D71920]/25 shadow-md -translate-y-0.5'
                        : 'bg-[#F3F4F6] border-[#E5E7EB] hover:bg-[#FFFFFF] hover:border-[#252525]/40 hover:shadow-xs'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#E5E7EB]/40">
                      <SmartImage
                        src={vehicle.imageUrl}
                        alt={vehicle.name}
                        className={`w-full h-full object-cover transition-transform duration-300 ${
                          isSelected ? 'scale-105' : 'group-hover:scale-105'
                        }`}
                      />
                    </div>
                    <div className="p-2 sm:p-2.5">
                      <p
                        className={`font-display font-semibold text-[11px] sm:text-xs leading-snug line-clamp-2 ${
                          isSelected ? 'text-[#D71920]' : 'text-[#252525]'
                        }`}
                      >
                        {vehicle.name}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#777777] text-center sm:text-left pt-1">
              {t(
                'Butuh unit dalam jumlah banyak atau tipe tertentu? Tim kami siap menyesuaikan dengan kebutuhan perjalanan Anda.',
                'Need multiple units or a specific model? Our team is ready to tailor options to your trip requirements.'
              )}
            </p>
          </div>
        )}
      </div>

      {/* Quick-View Lightbox Modal */}
      {lightboxOpen && activeVehicle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail ${activeVehicle.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#252525]/65 backdrop-blur-xs animate-dropdown-reveal"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl bg-[#FFFFFF] rounded-2xl overflow-hidden shadow-2xl border border-[#E5E7EB]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Tutup pratinjau kendaraan"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-lg bg-[#FFFFFF]/95 hover:bg-[#D71920] hover:text-white text-[#252525] border border-[#E5E7EB] inline-flex items-center justify-center shadow-xs transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-7 relative aspect-[4/3] md:aspect-auto md:min-h-[340px] bg-[#F3F4F6]">
                <SmartImage
                  src={activeVehicle.imageUrl}
                  alt={activeVehicle.name}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
                {filteredVehicles.length > 1 && (
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleStep('prev')}
                      aria-label="Kendaraan sebelumnya"
                      className="w-9 h-9 rounded-full bg-[#FFFFFF]/95 hover:bg-[#D71920] hover:text-white text-[#252525] border border-[#E5E7EB] inline-flex items-center justify-center shadow-xs transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStep('next')}
                      aria-label="Kendaraan berikutnya"
                      className="w-9 h-9 rounded-full bg-[#FFFFFF]/95 hover:bg-[#D71920] hover:text-white text-[#252525] border border-[#E5E7EB] inline-flex items-center justify-center shadow-xs transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <div className="md:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D71920] mb-1.5">
                    {trVehicleCategory(activeVehicle.category)}
                  </p>
                  <h3 className="font-display font-bold text-2xl text-[#252525]">
                    {activeVehicle.name}
                  </h3>
                  {activeVehicle.description && (
                    <p className="mt-3 text-sm text-[#777777] leading-relaxed">
                      {trVehicleDesc(activeVehicle.name, activeVehicle.description)}
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <p className="text-xs text-[#777777]">
                    {t(
                      'Hubungi tim admin untuk mengecek ketersediaan unit dan informasi sewa.',
                      'Contact our admin team to check unit availability and rental details.'
                    )}
                  </p>
                  <a
                    href={buildWhatsAppLink(
                      whatsappNumber,
                      t(
                        `Halo ${brandName}, saya ingin bertanya mengenai unit ${activeVehicle.name}.`,
                        `Hello ${brandName}, I would like to ask about the ${activeVehicle.name}.`
                      )
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackGaEvent('click_whatsapp', {
                        source: 'vehicle_lightbox',
                        vehicle_name: activeVehicle.name,
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#D71920] hover:bg-[#B8141A] text-white text-sm font-semibold transition-colors shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    {t('Tanya via WhatsApp', 'Ask via WhatsApp')}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
