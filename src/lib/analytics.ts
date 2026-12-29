declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __ggGaInitializedId?: string;
  }
}

export type GaBusinessEvent =
  | 'click_whatsapp'
  | 'click_phone'
  | 'view_vehicle'
  | 'click_vehicle'
  | 'generate_lead'
  | 'ai_chat_start'
  | 'ai_chat_whatsapp';

const VALID_MEASUREMENT_ID = /^G-[A-Z0-9]{6,14}$/i;

export function initGa4Tracking(measurementId: string | undefined | null): boolean {
  if (typeof window === 'undefined') return false;
  const cleanId = (measurementId || '').trim().toUpperCase();
  if (!VALID_MEASUREMENT_ID.test(cleanId)) return false;
  if (window.__ggGaInitializedId === cleanId) return true;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  window.gtag('js', new Date());
  window.gtag('config', cleanId, {
    send_page_view: true,
    anonymize_ip: true,
  });

  if (!document.querySelector(`script[data-ga-id="${cleanId}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cleanId)}`;
    script.dataset['gaId'] = cleanId;
    document.head.appendChild(script);
  }

  window.__ggGaInitializedId = cleanId;
  return true;
}

export function trackPageView(path: string, title?: string): void {
  if (typeof window === 'undefined' || !window.gtag || !window.__ggGaInitializedId) return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title || document.title,
    page_location: window.location.href,
  });
}

export function trackGaEvent(
  eventName: GaBusinessEvent,
  params: Record<string, string | number | boolean | undefined> = {}
): void {
  if (typeof window === 'undefined' || !window.gtag || !window.__ggGaInitializedId) return;
  const cleanParams: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      cleanParams[key] = value;
    }
  }
  window.gtag('event', eventName, cleanParams);
}
