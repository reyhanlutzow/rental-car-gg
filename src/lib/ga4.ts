import { GoogleAuth } from 'google-auth-library';
import type {
  Ga4ConversionsPayload,
  Ga4DatePreset,
  Ga4OverviewPayload,
  Ga4RealtimePayload,
} from '../types/cms.ts';

const GA4_READONLY_SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';
const REPORT_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const REALTIME_CACHE_TTL_MS = 30 * 1000; // 30 seconds

interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

const reportCache = new Map<string, CacheEntry<unknown>>();

export function isValidGaMeasurementId(value: string): boolean {
  const trimmed = value.trim();
  return trimmed === '' || /^G-[A-Z0-9]{6,14}$/i.test(trimmed);
}

export function isValidGaPropertyId(value: string): boolean {
  const trimmed = value.trim();
  return trimmed === '' || /^\d{6,16}$/.test(trimmed);
}

export function hasGa4ServiceAccountCredentials(env: NodeJS.ProcessEnv = process.env): boolean {
  const email = env['GA4_CLIENT_EMAIL']?.trim();
  const key = env['GA4_PRIVATE_KEY']?.trim();
  return Boolean(email && key);
}

function getNormalizedPrivateKey(raw: string): string {
  return raw.replace(/\\n/g, '\n');
}

export function formatIsoDateUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function isValidIsoDate(raw: string | undefined): raw is string {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const parsed = new Date(`${raw}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && formatIsoDateUtc(parsed) === raw;
}

export function resolveGaDateRange(
  presetInput: string | undefined,
  customStart?: string,
  customEnd?: string,
  now: Date = new Date()
): { preset: Ga4DatePreset; startDate: string; endDate: string } {
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const shiftDays = (days: number) => {
    const d = new Date(todayUtc.getTime());
    d.setUTCDate(d.getUTCDate() - days);
    return formatIsoDateUtc(d);
  };

  const preset = (presetInput || '30d').toLowerCase() as Ga4DatePreset;
  switch (preset) {
    case 'today':
      return { preset: 'today', startDate: formatIsoDateUtc(todayUtc), endDate: formatIsoDateUtc(todayUtc) };
    case 'yesterday': {
      const y = shiftDays(1);
      return { preset: 'yesterday', startDate: y, endDate: y };
    }
    case '7d':
      return { preset: '7d', startDate: shiftDays(6), endDate: formatIsoDateUtc(todayUtc) };
    case '28d':
      return { preset: '28d', startDate: shiftDays(27), endDate: formatIsoDateUtc(todayUtc) };
    case '90d':
      return { preset: '90d', startDate: shiftDays(89), endDate: formatIsoDateUtc(todayUtc) };
    case 'custom': {
      if (isValidIsoDate(customStart) && isValidIsoDate(customEnd) && customStart <= customEnd) {
        return { preset: 'custom', startDate: customStart, endDate: customEnd };
      }
      return { preset: '30d', startDate: shiftDays(29), endDate: formatIsoDateUtc(todayUtc) };
    }
    case '30d':
    default:
      return { preset: '30d', startDate: shiftDays(29), endDate: formatIsoDateUtc(todayUtc) };
  }
}

export function formatGaDateLabel(rawYyyymmdd: string): string {
  if (!/^\d{8}$/.test(rawYyyymmdd)) return rawYyyymmdd;
  const year = rawYyyymmdd.slice(0, 4);
  const month = Number(rawYyyymmdd.slice(4, 6));
  const day = Number(rawYyyymmdd.slice(6, 8));
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const label = months[month - 1] || year;
  return `${day} ${label}`;
}

async function getGa4AccessToken(): Promise<string> {
  const clientEmail = process.env['GA4_CLIENT_EMAIL']?.trim();
  const privateKeyRaw = process.env['GA4_PRIVATE_KEY']?.trim();
  if (!clientEmail || !privateKeyRaw) {
    throw new Error('Kredensial service account GA4 belum diatur di environment server.');
  }

  const auth = new GoogleAuth({
    credentials: {
      client_email: clientEmail,
      private_key: getNormalizedPrivateKey(privateKeyRaw),
    },
    scopes: [GA4_READONLY_SCOPE],
  });
  const client = await auth.getClient();
  const tokenRes = await client.getAccessToken();
  const token = typeof tokenRes === 'string' ? tokenRes : tokenRes?.token;
  if (!token) {
    throw new Error('Gagal memperoleh access token Google Analytics.');
  }
  return token;
}

interface GaApiRow {
  dimensionValues?: Array<{ value?: string }>;
  metricValues?: Array<{ value?: string }>;
}

interface GaApiReportResponse {
  rows?: GaApiRow[];
  totals?: GaApiRow[];
}

function numVal(row: GaApiRow | undefined, idx: number): number {
  const v = Number(row?.metricValues?.[idx]?.value ?? 0);
  return Number.isFinite(v) ? v : 0;
}

function dimVal(row: GaApiRow | undefined, idx: number): string {
  return row?.dimensionValues?.[idx]?.value || '';
}

async function runGa4Report(
  propertyId: string,
  accessToken: string,
  body: Record<string, unknown>
): Promise<GaApiReportResponse> {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(propertyId)}:runReport`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GA4 Data API error (${res.status}): ${errText.slice(0, 300)}`);
  }
  return (await res.json()) as GaApiReportResponse;
}

async function runGa4RealtimeReport(
  propertyId: string,
  accessToken: string,
  body: Record<string, unknown>
): Promise<GaApiReportResponse> {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(propertyId)}:runRealtimeReport`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GA4 Realtime API error (${res.status}): ${errText.slice(0, 300)}`);
  }
  return (await res.json()) as GaApiReportResponse;
}

export function clearGa4Cache(): void {
  reportCache.clear();
}

export function emptyGa4Overview(
  range: { preset: Ga4DatePreset; startDate: string; endDate: string },
  error?: string
): Ga4OverviewPayload {
  return {
    configured: false,
    dataSource: 'Google Analytics 4 Data API',
    range,
    fetchedAt: new Date().toISOString(),
    error,
    summary: {
      totalUsers: 0,
      activeUsers: 0,
      newUsers: 0,
      sessions: 0,
      pageViews: 0,
      engagementRate: 0,
      avgEngagementDurationSec: 0,
    },
    dailyTrend: [],
    trafficSources: [],
    deviceCategories: [],
    geoDistribution: [],
    topLandingPages: [],
    topPages: [],
  };
}

export function emptyGa4Conversions(
  range: { preset: Ga4DatePreset; startDate: string; endDate: string },
  error?: string
): Ga4ConversionsPayload {
  return {
    configured: false,
    dataSource: 'Google Analytics 4 Data API',
    range,
    fetchedAt: new Date().toISOString(),
    error,
    totals: {
      sessions: 0,
      clickWhatsapp: 0,
      clickPhone: 0,
      viewVehicle: 0,
      clickVehicle: 0,
      generateLead: 0,
      aiChatStart: 0,
      aiChatWhatsapp: 0,
      leadConversionRate: 0,
      inquiryInteractionRate: 0,
    },
    events: [],
    topVehicles: [],
  };
}

export function emptyGa4Realtime(error?: string): Ga4RealtimePayload {
  return {
    configured: false,
    dataSource: 'Google Analytics 4 Realtime API',
    fetchedAt: new Date().toISOString(),
    error,
    activeUsers: 0,
    byDevice: [],
    topActivePages: [],
    trafficSources: [],
  };
}

export function computeConversionMetrics(
  sessions: number,
  eventCounts: Record<string, number>
) {
  const clickWhatsapp = eventCounts['click_whatsapp'] || 0;
  const clickPhone = eventCounts['click_phone'] || 0;
  const viewVehicle = eventCounts['view_vehicle'] || 0;
  const clickVehicle = eventCounts['click_vehicle'] || 0;
  const generateLead = eventCounts['generate_lead'] || 0;
  const aiChatStart = eventCounts['ai_chat_start'] || 0;
  const aiChatWhatsapp = eventCounts['ai_chat_whatsapp'] || 0;

  const totalInquiryActions = clickWhatsapp + clickPhone + generateLead + aiChatWhatsapp;
  const leadConversionRate = sessions > 0 ? Number(((generateLead / sessions) * 100).toFixed(2)) : 0;
  const inquiryInteractionRate =
    sessions > 0 ? Number(((totalInquiryActions / sessions) * 100).toFixed(2)) : 0;

  return {
    sessions,
    clickWhatsapp,
    clickPhone,
    viewVehicle,
    clickVehicle,
    generateLead,
    aiChatStart,
    aiChatWhatsapp,
    leadConversionRate,
    inquiryInteractionRate,
  };
}

export async function fetchGa4Overview(
  propertyId: string,
  range: { preset: Ga4DatePreset; startDate: string; endDate: string }
): Promise<Ga4OverviewPayload> {
  const cacheKey = `overview:${propertyId}:${range.startDate}:${range.endDate}`;
  const hit = reportCache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) {
    return { ...(hit.value as Ga4OverviewPayload), cached: true };
  }

  const accessToken = await getGa4AccessToken();
  const dateRanges = [{ startDate: range.startDate, endDate: range.endDate }];

  const [summaryRes, dailyRes, sourceRes, deviceRes, geoRes, landingRes, topPagesRes] =
    await Promise.all([
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        metrics: [
          { name: 'totalUsers' },
          { name: 'activeUsers' },
          { name: 'newUsers' },
          { name: 'sessions' },
          { name: 'screenPageViews' },
          { name: 'engagementRate' },
          { name: 'userEngagementDuration' },
        ],
      }),
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        dimensions: [{ name: 'date' }],
        metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }, { name: 'sessions' }],
        orderBys: [{ dimension: { dimensionName: 'date' } }],
      }),
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        dimensions: [{ name: 'sessionDefaultChannelGroup' }],
        metrics: [{ name: 'sessions' }, { name: 'activeUsers' }],
        orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
        limit: 8,
      }),
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        dimensions: [{ name: 'deviceCategory' }],
        metrics: [{ name: 'activeUsers' }, { name: 'sessions' }],
        orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
      }),
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        dimensions: [{ name: 'country' }, { name: 'city' }],
        metrics: [{ name: 'activeUsers' }, { name: 'sessions' }],
        orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
        limit: 10,
      }),
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        dimensions: [{ name: 'landingPagePlusQueryString' }],
        metrics: [{ name: 'sessions' }, { name: 'activeUsers' }],
        orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
        limit: 10,
      }),
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }],
        metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }],
        orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
        limit: 10,
      }),
    ]);

  const sRow = summaryRes.rows?.[0];
  const activeUsers = numVal(sRow, 1);
  const engagementDurationTotal = numVal(sRow, 6);

  const payload: Ga4OverviewPayload = {
    configured: true,
    dataSource: 'Google Analytics 4 Data API',
    propertyId,
    range,
    fetchedAt: new Date().toISOString(),
    summary: {
      totalUsers: numVal(sRow, 0),
      activeUsers,
      newUsers: numVal(sRow, 2),
      sessions: numVal(sRow, 3),
      pageViews: numVal(sRow, 4),
      engagementRate: Number((numVal(sRow, 5) * 100).toFixed(2)),
      avgEngagementDurationSec:
        activeUsers > 0 ? Math.round(engagementDurationTotal / activeUsers) : 0,
    },
    dailyTrend: (dailyRes.rows || []).map((row) => {
      const dateStr = dimVal(row, 0);
      return {
        date: dateStr,
        label: formatGaDateLabel(dateStr),
        activeUsers: numVal(row, 0),
        pageViews: numVal(row, 1),
        sessions: numVal(row, 2),
      };
    }),
    trafficSources: (sourceRes.rows || []).map((row) => ({
      channel: dimVal(row, 0) || 'Unassigned',
      sessions: numVal(row, 0),
      users: numVal(row, 1),
    })),
    deviceCategories: (deviceRes.rows || []).map((row) => ({
      device: dimVal(row, 0) || 'unknown',
      users: numVal(row, 0),
      sessions: numVal(row, 1),
    })),
    geoDistribution: (geoRes.rows || []).map((row) => ({
      country: dimVal(row, 0) || '-',
      city: dimVal(row, 1) || '-',
      users: numVal(row, 0),
      sessions: numVal(row, 1),
    })),
    topLandingPages: (landingRes.rows || []).map((row) => ({
      pagePath: dimVal(row, 0) || '/',
      sessions: numVal(row, 0),
      users: numVal(row, 1),
    })),
    topPages: (topPagesRes.rows || []).map((row) => ({
      pagePath: dimVal(row, 0) || '/',
      pageTitle: dimVal(row, 1) || '-',
      pageViews: numVal(row, 0),
      users: numVal(row, 1),
    })),
  };

  reportCache.set(cacheKey, { expiresAt: Date.now() + REPORT_CACHE_TTL_MS, value: payload });
  return payload;
}

const TRACKED_BUSINESS_EVENTS = [
  'click_whatsapp',
  'click_phone',
  'view_vehicle',
  'click_vehicle',
  'generate_lead',
  'ai_chat_start',
  'ai_chat_whatsapp',
];

export async function fetchGa4Conversions(
  propertyId: string,
  range: { preset: Ga4DatePreset; startDate: string; endDate: string }
): Promise<Ga4ConversionsPayload> {
  const cacheKey = `conversions:${propertyId}:${range.startDate}:${range.endDate}`;
  const hit = reportCache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) {
    return { ...(hit.value as Ga4ConversionsPayload), cached: true };
  }

  const accessToken = await getGa4AccessToken();
  const dateRanges = [{ startDate: range.startDate, endDate: range.endDate }];

  const [sessionsRes, eventsRes, vehicleRes] = await Promise.all([
    runGa4Report(propertyId, accessToken, {
      dateRanges,
      metrics: [{ name: 'sessions' }],
    }),
    runGa4Report(propertyId, accessToken, {
      dateRanges,
      dimensions: [{ name: 'eventName' }],
      metrics: [{ name: 'eventCount' }, { name: 'activeUsers' }],
      dimensionFilter: {
        filter: {
          fieldName: 'eventName',
          inListFilter: { values: TRACKED_BUSINESS_EVENTS },
        },
      },
      orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }],
    }),
    runGa4Report(propertyId, accessToken, {
      dateRanges,
      dimensions: [{ name: 'customEvent:vehicle_name' }, { name: 'eventName' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: {
          fieldName: 'eventName',
          inListFilter: { values: ['view_vehicle', 'click_vehicle'] },
        },
      },
      limit: 50,
    }).catch(() => ({ rows: [] } as GaApiReportResponse)),
  ]);

  const sessions = numVal(sessionsRes.rows?.[0], 0);
  const eventCounts: Record<string, number> = {};
  const events = (eventsRes.rows || []).map((row) => {
    const eventName = dimVal(row, 0);
    const eventCount = numVal(row, 0);
    eventCounts[eventName] = eventCount;
    return {
      eventName,
      eventCount,
      users: numVal(row, 1),
    };
  });

  const vehicleMap = new Map<string, { vehicleName: string; views: number; clicks: number }>();
  for (const row of vehicleRes.rows || []) {
    const name = dimVal(row, 0);
    const evt = dimVal(row, 1);
    const cnt = numVal(row, 0);
    if (!name || name === '(not set)') continue;
    const entry = vehicleMap.get(name) || { vehicleName: name, views: 0, clicks: 0 };
    if (evt === 'view_vehicle') entry.views += cnt;
    else if (evt === 'click_vehicle') entry.clicks += cnt;
    vehicleMap.set(name, entry);
  }
  const topVehicles = Array.from(vehicleMap.values())
    .sort((a, b) => b.views + b.clicks - (a.views + a.clicks))
    .slice(0, 10);

  const payload: Ga4ConversionsPayload = {
    configured: true,
    dataSource: 'Google Analytics 4 Data API',
    range,
    fetchedAt: new Date().toISOString(),
    totals: computeConversionMetrics(sessions, eventCounts),
    events,
    topVehicles,
  };

  reportCache.set(cacheKey, { expiresAt: Date.now() + REPORT_CACHE_TTL_MS, value: payload });
  return payload;
}

export async function fetchGa4Realtime(propertyId: string): Promise<Ga4RealtimePayload> {
  const cacheKey = `realtime:${propertyId}`;
  const hit = reportCache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) {
    return { ...(hit.value as Ga4RealtimePayload), cached: true };
  }

  const accessToken = await getGa4AccessToken();

  const [totalRes, deviceRes, pagesRes, sourceRes] = await Promise.all([
    runGa4RealtimeReport(propertyId, accessToken, {
      metrics: [{ name: 'activeUsers' }],
    }),
    runGa4RealtimeReport(propertyId, accessToken, {
      dimensions: [{ name: 'deviceCategory' }],
      metrics: [{ name: 'activeUsers' }],
    }),
    runGa4RealtimeReport(propertyId, accessToken, {
      dimensions: [{ name: 'unifiedScreenName' }],
      metrics: [{ name: 'activeUsers' }],
      limit: 10,
    }),
    runGa4RealtimeReport(propertyId, accessToken, {
      dimensions: [{ name: 'sessionSource' }],
      metrics: [{ name: 'activeUsers' }],
      limit: 8,
    }).catch(() => ({ rows: [] } as GaApiReportResponse)),
  ]);

  const payload: Ga4RealtimePayload = {
    configured: true,
    dataSource: 'Google Analytics 4 Realtime API',
    fetchedAt: new Date().toISOString(),
    activeUsers: numVal(totalRes.rows?.[0], 0),
    byDevice: (deviceRes.rows || []).map((row) => ({
      device: dimVal(row, 0) || 'unknown',
      activeUsers: numVal(row, 0),
    })),
    topActivePages: (pagesRes.rows || []).map((row) => ({
      pageTitle: dimVal(row, 0) || '-',
      activeUsers: numVal(row, 0),
    })),
    trafficSources: (sourceRes.rows || []).map((row) => ({
      source: dimVal(row, 0) || '(direct)',
      activeUsers: numVal(row, 0),
    })),
  };

  reportCache.set(cacheKey, { expiresAt: Date.now() + REALTIME_CACHE_TTL_MS, value: payload });
  return payload;
}
