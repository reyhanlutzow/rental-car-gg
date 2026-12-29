import type { GoogleMapsReviewItem, GoogleMapsReviewsPayload } from '../types/cms.ts';

const GMP_SOLUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';
const REVIEWS_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour cache to respect quota
const FAILURE_LATCH_TTL_MS = 10 * 60 * 1000; // Halt/latch on 429/403/400 without retrying

interface CacheBucket {
  expiresAt: number;
  payload: GoogleMapsReviewsPayload;
}

const reviewsCache = new Map<string, CacheBucket>();

interface PlacesReviewRaw {
  rating?: number;
  relativePublishTimeDescription?: string;
  publishTime?: string;
  text?: { text?: string };
  originalText?: { text?: string };
  googleMapsUri?: string;
  authorAttribution?: {
    displayName?: string;
    uri?: string;
    photoUri?: string;
  };
}

interface PlacesDetailsRaw {
  id?: string;
  displayName?: { text?: string };
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  googleMapsLinks?: {
    reviewsUri?: string;
    writeAReviewUri?: string;
  };
  reviews?: PlacesReviewRaw[];
}

function mapPlaceReviews(place: PlacesDetailsRaw, fallbackUrl: string): GoogleMapsReviewsPayload {
  const mapped: GoogleMapsReviewItem[] = (place.reviews || [])
    .slice(0, 6)
    .map((r) => ({
      authorName: r.authorAttribution?.displayName || 'Pengguna Google',
      authorUri: r.authorAttribution?.uri || fallbackUrl,
      authorPhotoUri: r.authorAttribution?.photoUri || '',
      rating: typeof r.rating === 'number' ? Math.max(1, Math.min(5, Math.round(r.rating))) : 5,
      text: r.text?.text || r.originalText?.text || '',
      relativeTime: r.relativePublishTimeDescription || '',
      publishTime: r.publishTime || '',
      googleMapsUri: r.googleMapsUri || place.googleMapsLinks?.reviewsUri || place.googleMapsUri || fallbackUrl,
    }))
    .filter((r) => r.text.trim().length > 0 || r.rating > 0);

  return {
    available: mapped.length > 0 || typeof place.rating === 'number',
    configured: true,
    placeName: place.displayName?.text || 'Golden Gemilang Rent Car',
    rating: typeof place.rating === 'number' ? place.rating : null,
    userRatingCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : 0,
    reviewsUrl: place.googleMapsLinks?.reviewsUri || place.googleMapsUri || fallbackUrl,
    writeReviewUrl: place.googleMapsLinks?.writeAReviewUri || fallbackUrl,
    reviews: mapped,
    fetchedAt: new Date().toISOString(),
  };
}

export function clearGoogleReviewsCache(): void {
  reviewsCache.clear();
}

export async function fetchGoogleMapsReviews(options: {
  placeId?: string;
  brandName: string;
  cityProvince: string;
  reviewsUrl: string;
}): Promise<GoogleMapsReviewsPayload> {
  const apiKey =
    process.env['GOOGLE_MAPS_API_KEY']?.trim() ||
    process.env['VITE_GOOGLE_MAPS_API_KEY']?.trim() ||
    '';
  const fallbackUrl = options.reviewsUrl?.trim() || 'https://share.google/yWnOZdo3DbFE8NlFh';

  if (!apiKey) {
    return {
      available: false,
      configured: false,
      reason: 'Google Maps API key belum tersedia pada server.',
      reviewsUrl: fallbackUrl,
      reviews: [],
    };
  }

  const cacheKey = `${options.placeId || 'search'}:${options.brandName}:${options.cityProvince}`;
  const cached = reviewsCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.payload;
  }

  try {
    let place: PlacesDetailsRaw | undefined;

    if (options.placeId && options.placeId.trim()) {
      const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(
        options.placeId.trim()
      )}?languageCode=id`;
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'id,displayName,rating,userRatingCount,reviews,googleMapsUri,googleMapsLinks.reviewsUri,googleMapsLinks.writeAReviewUri',
          'X-Goog-Maps-Solution-ID': GMP_SOLUTION_ID,
        },
      });

      if (!res.ok) {
        const errBody = await res.text();
        const quotaExceeded = res.status === 429 || errBody.includes('RESOURCE_EXHAUSTED');
        const payload: GoogleMapsReviewsPayload = {
          available: false,
          configured: true,
          quotaExceeded,
          reason: quotaExceeded
            ? 'Kuota Google Maps Platform telah tercapai.'
            : `Ulasan Google Maps belum dapat dimuat (${res.status}).`,
          reviewsUrl: fallbackUrl,
          reviews: [],
          fetchedAt: new Date().toISOString(),
        };
        if (res.status === 429 || res.status === 403 || res.status === 400) {
          reviewsCache.set(cacheKey, { expiresAt: Date.now() + FAILURE_LATCH_TTL_MS, payload });
        }
        return payload;
      }

      place = (await res.json()) as PlacesDetailsRaw;
    } else {
      const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.rating,places.userRatingCount,places.reviews,places.googleMapsUri,places.googleMapsLinks.reviewsUri,places.googleMapsLinks.writeAReviewUri',
          'X-Goog-Maps-Solution-ID': GMP_SOLUTION_ID,
        },
        body: JSON.stringify({
          textQuery: `${options.brandName} ${options.cityProvince}`.trim(),
          languageCode: 'id',
          maxResultCount: 1,
        }),
      });

      if (!res.ok) {
        const errBody = await res.text();
        const quotaExceeded = res.status === 429 || errBody.includes('RESOURCE_EXHAUSTED');
        const payload: GoogleMapsReviewsPayload = {
          available: false,
          configured: true,
          quotaExceeded,
          reason: quotaExceeded
            ? 'Kuota Google Maps Platform telah tercapai.'
            : `Ulasan Google Maps belum dapat dimuat (${res.status}).`,
          reviewsUrl: fallbackUrl,
          reviews: [],
          fetchedAt: new Date().toISOString(),
        };
        if (res.status === 429 || res.status === 403 || res.status === 400) {
          reviewsCache.set(cacheKey, { expiresAt: Date.now() + FAILURE_LATCH_TTL_MS, payload });
        }
        return payload;
      }

      const data = (await res.json()) as { places?: PlacesDetailsRaw[] };
      place = data.places?.[0];
    }

    if (!place) {
      const payload: GoogleMapsReviewsPayload = {
        available: false,
        configured: true,
        reason: 'Profil Google Maps belum ditemukan otomatis. Anda dapat membuka tautan ulasan langsung.',
        reviewsUrl: fallbackUrl,
        reviews: [],
        fetchedAt: new Date().toISOString(),
      };
      reviewsCache.set(cacheKey, { expiresAt: Date.now() + FAILURE_LATCH_TTL_MS, payload });
      return payload;
    }

    const mapped = mapPlaceReviews(place, fallbackUrl);
    reviewsCache.set(cacheKey, { expiresAt: Date.now() + REVIEWS_CACHE_TTL_MS, payload: mapped });
    return mapped;
  } catch (error) {
    console.error('Google Maps reviews fetch error:', error);
    return {
      available: false,
      configured: true,
      reason: 'Tidak dapat terhubung ke layanan ulasan Google Maps saat ini.',
      reviewsUrl: fallbackUrl,
      reviews: [],
      fetchedAt: new Date().toISOString(),
    };
  }
}
