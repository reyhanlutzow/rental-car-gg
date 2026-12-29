import { useEffect, useState } from 'react';
import { ExternalLink, Loader2, MapPin, Star } from 'lucide-react';
import type { GoogleMapsReviewsPayload } from '../../types/cms';
import { useLanguage } from '../../i18n/LanguageContext';

interface GoogleMapsReviewsSectionProps {
  reviewsUrl?: string;
}

export function GoogleMapsReviewsSection({ reviewsUrl }: GoogleMapsReviewsSectionProps) {
  const { t } = useLanguage();
  const fallbackUrl = reviewsUrl || 'https://share.google/yWnOZdo3DbFE8NlFh';
  const [data, setData] = useState<GoogleMapsReviewsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/public/google-reviews')
      .then((res) => res.json())
      .then((json: GoogleMapsReviewsPayload) => {
        if (!active) return;
        setData(json);
        if (json.quotaExceeded) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      })
      .catch(() => {
        if (!active) return;
        setData({
          available: false,
          configured: false,
          reviewsUrl: fallbackUrl,
          reviews: [],
          reason: t(
            'Tidak dapat memuat ulasan Google Maps saat ini.',
            'Unable to load Google Maps reviews right now.'
          ),
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fallbackUrl, t]);

  const targetUrl = data?.reviewsUrl || fallbackUrl;

  return (
    <section
      id="ulasan-google-maps"
      data-testid="google-maps-reviews-section"
      className="py-14 bg-[#F3F4F6] border-t border-[#E5E7EB]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920] mb-1.5">
              {t('Ulasan Google Maps', 'Google Maps Reviews')}
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#252525] tracking-tight">
              {t('Penilaian Langsung dari Pelanggan di Google Maps', 'Direct Customer Ratings on Google Maps')}
            </h2>
            {data?.available && typeof data.rating === 'number' && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-sm">
                <span className="font-display font-bold text-lg text-[#252525] tabular-nums">
                  {data.rating.toFixed(1)}
                </span>
                <div className="flex items-center gap-0.5" aria-label={`Rating ${data.rating} dari 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(data.rating ?? 0)
                          ? 'text-[#D71920] fill-[#D71920]'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[#777777] tabular-nums">
                  ({data.userRatingCount ?? 0} {t('ulasan terverifikasi Google', 'Google reviews')})
                </span>
              </div>
            )}
          </div>

          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#D71920] hover:bg-[#B8141A] text-white text-sm font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            {t('Lihat Semua Ulasan Google Maps', 'View All Google Maps Reviews')}
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {loading ? (
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] py-12 flex items-center justify-center gap-2.5 text-sm text-[#777777]">
            <Loader2 className="w-4 h-4 animate-spin text-[#D71920]" />
            {t('Memuat ulasan terbaru dari Google Maps...', 'Loading latest reviews from Google Maps...')}
          </div>
        ) : data?.available && data.reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.reviews.map((review, idx) => (
              <article
                key={`${review.authorName}-${idx}`}
                className="bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] p-5 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5" aria-label={`Rating ${review.rating} dari 5`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < review.rating
                              ? 'text-[#D71920] fill-[#D71920]'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    {review.relativeTime && (
                      <span className="text-[11px] text-[#777777]">{review.relativeTime}</span>
                    )}
                  </div>
                  <p className="text-sm text-[#252525] leading-relaxed line-clamp-5">
                    {review.text}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {review.authorPhotoUri ? (
                      <img
                        src={review.authorPhotoUri}
                        alt={review.authorName}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover border border-[#E5E7EB] shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#252525] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {review.authorName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <a
                      href={review.authorUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#252525] hover:text-[#D71920] truncate"
                    >
                      {review.authorName}
                    </a>
                  </div>
                  <a
                    href={review.googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-medium text-[#777777] hover:text-[#D71920] shrink-0"
                  >
                    Google
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-display font-semibold text-base text-[#252525]">
                {t('Buka Ulasan Resmi di Google Maps', 'Open Official Google Maps Reviews')}
              </p>
              <p className="text-sm text-[#777777]">
                {data?.reason ||
                  t(
                    'Lihat rating dan testimoni pelanggan kami secara langsung di halaman Google Maps Golden Gemilang Rent Car.',
                    'View customer ratings and reviews directly on the Golden Gemilang Rent Car Google Maps page.'
                  )}
              </p>
            </div>
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#252525] text-[#252525] hover:bg-[#252525] hover:text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {t('Buka Google Maps', 'Open Google Maps')}
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}

        <p className="text-[11px] text-[#777777]">
          {t(
            'Sumber data ulasan: Google Maps Platform. Menampilkan ulasan resmi tanpa manipulasi atau data fiktif.',
            'Review source: Google Maps Platform. Displaying official reviews directly without fabricated data.'
          )}
        </p>
      </div>
    </section>
  );
}
