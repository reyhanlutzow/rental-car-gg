import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import type { ClientDTO, ReviewDTO } from '../../types/cms';
import { formatIndonesianDate } from '../../utils/cmsLogic';
import { SmartImage } from './SmartImage';
import { Reveal } from './MotionPrimitives';
import { useLanguage } from '../../i18n/LanguageContext';

interface PortfolioReviewsSectionProps {
  clients: ClientDTO[];
  reviews: ReviewDTO[];
  showAllClients?: boolean;
  logoOnly?: boolean;
}

export function PortfolioReviewsSection({
  clients,
  reviews,
  showAllClients = false,
  logoOnly = false,
}: PortfolioReviewsSectionProps) {
  const { t } = useLanguage();
  const clientRef = useRef<HTMLDivElement | null>(null);
  const reviewRef = useRef<HTMLDivElement | null>(null);

  const scrollTrack = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: 'left' | 'right'
  ) => {
    const el = ref.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.78));
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <section id="portofolio" className="py-16 lg:py-22 bg-[#FFFFFF] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920] mb-2">
                {t('Portofolio & Klien Kami', 'Portfolio & Our Clients')}
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#252525] tracking-tight text-balance">
                {t('Dipercaya Perusahaan, Instansi & Mitra', 'Trusted by Companies, Institutions & Partners')}
              </h2>
            </div>
            {(logoOnly ? clients.length > 3 : !showAllClients && clients.length > 4) && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollTrack(clientRef, 'left')}
                  aria-label={t('Geser portofolio klien ke kiri', 'Scroll client portfolio left')}
                  className="w-10 h-10 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] hover:border-[#252525] text-[#252525] inline-flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack(clientRef, 'right')}
                  aria-label={t('Geser portofolio klien ke kanan', 'Scroll client portfolio right')}
                  className="w-10 h-10 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] hover:border-[#252525] text-[#252525] inline-flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </Reveal>

        {clients.length === 0 ? (
          <div className="py-10 text-center bg-[#F3F4F6] rounded-xl border border-[#E5E7EB]">
            <p className="text-sm text-[#777777]">
              {t(
                'Data klien belum ditambahkan. Kelola melalui Dashboard Admin.',
                'Client data has not been added yet. Manage it via the Admin Dashboard.'
              )}
            </p>
          </div>
        ) : logoOnly ? (
          <div
            ref={clientRef}
            data-testid="home-clients-logo-carousel"
            className="flex flex-nowrap items-center gap-12 sm:gap-16 lg:gap-20 overflow-x-auto no-scrollbar snap-x snap-mandatory py-8 px-2"
          >
            {clients.map((client) => (
              <div
                key={client.id}
                title={client.companyName}
                className="snap-start shrink-0 h-24 sm:h-28 md:h-32 min-w-[180px] sm:min-w-[220px] flex items-center justify-center transition-transform duration-200 hover:scale-105"
              >
                {client.logoUrl ? (
                  <SmartImage
                    src={client.logoUrl}
                    alt={`Logo ${client.companyName}`}
                    className="max-h-20 sm:max-h-24 md:max-h-28 max-w-[200px] sm:max-w-[240px] w-auto object-contain"
                  />
                ) : (
                  <div
                    aria-label={client.companyName}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#F3F4F6] text-[#252525] font-display font-bold text-2xl sm:text-3xl tracking-wider flex items-center justify-center opacity-90"
                  >
                    {client.monogram || 'CL'}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div
            ref={clientRef}
            className={
              showAllClients
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'
                : 'grid grid-flow-col auto-cols-[minmax(240px,1fr)] lg:grid-flow-row lg:grid-cols-4 gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2'
            }
          >
            {clients.map((client) => (
              <article
                key={client.id}
                className="snap-start bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] hover:border-[#D71920]/60 hover:shadow-md hover:-translate-y-0.5 p-5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="h-11 flex items-center mb-3.5">
                    {client.logoUrl ? (
                      <SmartImage
                        src={client.logoUrl}
                        alt={`Logo ${client.companyName}`}
                        className="max-h-10 max-w-[130px] object-contain"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-[#F3F4F6] border border-[#E5E7EB] text-[#252525] font-display font-bold text-sm flex items-center justify-center tracking-wider">
                        {client.monogram || 'CL'}
                      </div>
                    )}
                  </div>
                  <h3 className="font-display font-semibold text-sm text-[#252525] leading-snug">
                    {client.companyName}
                  </h3>
                  {client.description && (
                    <p className="mt-1.5 text-xs text-[#777777] leading-relaxed">
                      {client.description}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Reviews Sub-Section */}
        <Reveal delayMs={80}>
          <div
            id="review"
            className="mt-14 rounded-2xl bg-[#F3F4F6] border border-[#E5E7EB] p-6 sm:p-8 lg:p-10 scroll-mt-24"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920] mb-1.5">
                  {t('Review & Ulasan Pelanggan', 'Customer Reviews')}
                </p>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-[#252525] tracking-tight">
                  {t('Apa Kata Pelanggan & Mitra Kami', 'What Our Clients & Partners Say')}
                </h3>
              </div>
              {reviews.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollTrack(reviewRef, 'left')}
                    aria-label={t('Geser ulasan ke kiri', 'Scroll reviews left')}
                    className="w-10 h-10 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] hover:border-[#252525] text-[#252525] inline-flex items-center justify-center transition-colors shadow-xs"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollTrack(reviewRef, 'right')}
                    aria-label={t('Geser ulasan ke kanan', 'Scroll reviews right')}
                    className="w-10 h-10 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] hover:border-[#252525] text-[#252525] inline-flex items-center justify-center transition-colors shadow-xs"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {reviews.length === 0 ? (
              <div className="py-10 text-center bg-[#FFFFFF] rounded-xl border border-[#E5E7EB]">
                <p className="text-sm text-[#777777]">
                  {t(
                    'Belum ada ulasan yang ditampilkan. Tambahkan melalui Dashboard Admin.',
                    'No reviews displayed yet. Add them via the Admin Dashboard.'
                  )}
                </p>
              </div>
            ) : (
              <div
                ref={reviewRef}
                className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-5 pb-2 no-scrollbar"
              >
                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="snap-start shrink-0 w-[86%] sm:w-[46%] lg:w-[calc(33.333%-14px)] bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] shadow-xs hover:shadow-md transition-all p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div
                        className="flex items-center gap-1 mb-3.5"
                        aria-label={t(`Rating ${review.rating} dari 5 bintang`, `Rated ${review.rating} out of 5 stars`)}
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? 'text-[#D71920] fill-[#D71920]'
                                : 'text-slate-200'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <p className="text-sm text-[#252525] leading-relaxed">
                        &ldquo;{review.reviewText}&rdquo;
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#E5E7EB] flex items-center gap-3">
                      {review.avatarUrl ? (
                        <SmartImage
                          src={review.avatarUrl}
                          alt={review.customerName}
                          className="w-9 h-9 rounded-full object-cover shrink-0 border border-[#E5E7EB]"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#252525] text-white font-display font-semibold text-xs flex items-center justify-center shrink-0">
                          {review.customerName.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-display font-semibold text-sm text-[#252525] truncate">
                          {review.customerName}
                        </p>
                        <p className="text-xs text-[#777777] truncate">
                          {review.customerRole ? `${review.customerRole} · ` : ''}
                          {formatIndonesianDate(review.reviewDate)}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
