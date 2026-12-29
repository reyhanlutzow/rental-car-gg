import { asc, desc, eq, count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  activityLogs,
  clients,
  contactMessages,
  newsArticles,
  passwordResetRequests,
  reviews,
  services,
  siteSettings,
  vehicles,
} from './schema.ts';
import {
  DEFAULT_CLIENTS,
  DEFAULT_NEWS,
  DEFAULT_REVIEWS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_VEHICLES,
} from './seedData.ts';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  parseSafeJsonArray,
} from '../utils/cmsLogic.ts';
import type {
  AdminOverviewDTO,
  OperatingHour,
  SiteAdvantage,
  SiteSettingsDTO,
  SiteStat,
} from '../types/cms.ts';

let seedPromise: Promise<void> | null = null;

/**
 * Ensures initial seed data exists in PostgreSQL without overwriting any admin changes.
 * Executed lazily on first API request (never as a startup DB probe).
 */
export async function ensureDatabaseSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const existingSettings = await db
          .select({ id: siteSettings.id })
          .from(siteSettings)
          .where(eq(siteSettings.id, 1))
          .limit(1);

        if (existingSettings.length === 0) {
          await db.insert(siteSettings).values(DEFAULT_SITE_SETTINGS).onConflictDoNothing();
        }

        const [vCount] = await db.select({ value: count() }).from(vehicles);
        if (Number(vCount?.value ?? 0) === 0) {
          await db.insert(vehicles).values(DEFAULT_VEHICLES);
        }

        const [sCount] = await db.select({ value: count() }).from(services);
        if (Number(sCount?.value ?? 0) === 0) {
          await db.insert(services).values(DEFAULT_SERVICES);
        }

        const [cCount] = await db.select({ value: count() }).from(clients);
        if (Number(cCount?.value ?? 0) === 0) {
          await db.insert(clients).values(DEFAULT_CLIENTS);
        }

        const [rCount] = await db.select({ value: count() }).from(reviews);
        if (Number(rCount?.value ?? 0) === 0) {
          await db.insert(reviews).values(DEFAULT_REVIEWS);
        }

        const [nCount] = await db.select({ value: count() }).from(newsArticles);
        if (Number(nCount?.value ?? 0) === 0) {
          for (const article of DEFAULT_NEWS) {
            await db.insert(newsArticles).values(article).onConflictDoNothing();
          }
        }
      } catch (error) {
        // Reset promise so a future request can retry if transient issue occurred
        seedPromise = null;
        console.error('Database seed initialization error:', error);
        throw new Error('Gagal menyiapkan data awal database.', { cause: error });
      }
    })();
  }
  await seedPromise;
}

export function mapSiteSettingsRow(
  row: typeof siteSettings.$inferSelect
): SiteSettingsDTO {
  const defaultMissions = parseSafeJsonArray<string>(
    DEFAULT_SITE_SETTINGS.profileMissionsJson,
    []
  );
  const defaultAdvantages = parseSafeJsonArray<SiteAdvantage>(
    DEFAULT_SITE_SETTINGS.profileAdvantagesJson,
    []
  );
  const defaultStats = parseSafeJsonArray<SiteStat>(DEFAULT_SITE_SETTINGS.statsJson, []);
  const defaultHours = parseSafeJsonArray<OperatingHour>(
    DEFAULT_SITE_SETTINGS.operatingHoursJson,
    []
  );

  return {
    id: row.id,
    brandName: row.brandName,
    legalName: row.legalName,
    tagline: row.tagline,
    logoUrl: row.logoUrl,
    faviconUrl: row.faviconUrl,
    heroHeadline: row.heroHeadline,
    heroSubheadline: row.heroSubheadline,
    heroImageUrl: row.heroImageUrl,
    heroPrimaryCta: row.heroPrimaryCta,
    heroSecondaryCta: row.heroSecondaryCta,
    profileImageUrl: row.profileImageUrl,
    profileAbout: row.profileAbout,
    profileVision: row.profileVision,
    profileMissions: parseSafeJsonArray<string>(row.profileMissionsJson, defaultMissions),
    profileCommitment: row.profileCommitment,
    profileAdvantages: parseSafeJsonArray<SiteAdvantage>(
      row.profileAdvantagesJson,
      defaultAdvantages
    ),
    profileExperience: row.profileExperience,
    stats: parseSafeJsonArray<SiteStat>(row.statsJson, defaultStats),
    officeAddress: row.officeAddress,
    garageAddress: row.garageAddress,
    cityProvince: row.cityProvince,
    postalCode: row.postalCode,
    phoneDisplay: row.phoneDisplay,
    phoneDial: row.phoneDial,
    whatsappNumber: row.whatsappNumber,
    whatsappDisplay: row.whatsappDisplay,
    email: row.email,
    operatingHours: parseSafeJsonArray<OperatingHour>(row.operatingHoursJson, defaultHours),
    mapLat: row.mapLat,
    mapLng: row.mapLng,
    mapEmbedUrl: buildGoogleMapsEmbedUrl(row.mapLat, row.mapLng, row.mapEmbedUrl),
    googleMapsDirectionsUrl:
      row.googleMapsDirectionsUrl || buildGoogleMapsDirectionsUrl(row.mapLat, row.mapLng),
    googleMapsReviewsUrl:
      row.googleMapsReviewsUrl || 'https://share.google/yWnOZdo3DbFE8NlFh',
    googleMapsPlaceId: row.googleMapsPlaceId || '',
    gaMeasurementId: row.gaMeasurementId || '',
    instagramUrl: row.instagramUrl,
    instagramHandle: row.instagramHandle,
    tiktokUrl: row.tiktokUrl,
    tiktokHandle: row.tiktokHandle,
    facebookUrl: row.facebookUrl,
    linkedinUrl: row.linkedinUrl,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    footerDescription: row.footerDescription,
    copyrightText: row.copyrightText,
    editorCanPublishNews: row.editorCanPublishNews,
    aiChatEnabled: row.aiChatEnabled,
    aiAssistantName: row.aiAssistantName || 'GG Agent',
    aiWelcomeMessage: row.aiWelcomeMessage || '',
    aiCustomInstructions: row.aiCustomInstructions || '',
    updatedAt: row.updatedAt?.toISOString(),
  };
}

export async function getSiteSettingsDto(): Promise<SiteSettingsDTO> {
  await ensureDatabaseSeeded();
  try {
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    if (rows.length === 0) {
      throw new Error('Site settings row missing');
    }
    return mapSiteSettingsRow(rows[0]);
  } catch (error) {
    console.error('Failed to read site settings:', error);
    throw new Error('Gagal memuat pengaturan website.', { cause: error });
  }
}

export async function getPublicSitePayload() {
  await ensureDatabaseSeeded();
  try {
    const [settingsRows, activeVehicles, activeServices, activeClients, visibleReviews, publishedNews] =
      await Promise.all([
        db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1),
        db
          .select()
          .from(vehicles)
          .where(eq(vehicles.isActive, true))
          .orderBy(asc(vehicles.displayOrder), asc(vehicles.id)),
        db
          .select()
          .from(services)
          .where(eq(services.isActive, true))
          .orderBy(asc(services.displayOrder), asc(services.id)),
        db
          .select()
          .from(clients)
          .where(eq(clients.isActive, true))
          .orderBy(asc(clients.displayOrder), asc(clients.id)),
        db
          .select()
          .from(reviews)
          .where(eq(reviews.isVisible, true))
          .orderBy(asc(reviews.displayOrder), desc(reviews.id)),
        db
          .select()
          .from(newsArticles)
          .where(eq(newsArticles.status, 'published'))
          .orderBy(desc(newsArticles.publishedAt), desc(newsArticles.id)),
      ]);

    const settings = mapSiteSettingsRow(settingsRows[0]);
    // Strip internal AI prompt instructions & admin policy from public payload
    const publicSettings: SiteSettingsDTO = {
      ...settings,
      aiCustomInstructions: undefined,
      editorCanPublishNews: undefined,
    };
    return {
      settings: publicSettings,
      vehicles: activeVehicles,
      services: activeServices,
      clients: activeClients,
      reviews: visibleReviews,
      news: publishedNews.map((n) => ({
        ...n,
        status: (n.status === 'draft'
          ? 'draft'
          : n.status === 'archived'
          ? 'archived'
          : 'published') as 'draft' | 'published' | 'archived',
      })),
    };
  } catch (error) {
    console.error('Failed to fetch public site payload:', error);
    throw new Error('Gagal memuat data website.', { cause: error });
  }
}

export async function getAdminOverview(): Promise<AdminOverviewDTO> {
  await ensureDatabaseSeeded();
  try {
    const [
      totalV,
      activeV,
      totalN,
      pubN,
      totalC,
      totalR,
      totalS,
      unreadM,
      pendingResets,
      logs,
    ] = await Promise.all([
      db.select({ value: count() }).from(vehicles),
      db.select({ value: count() }).from(vehicles).where(eq(vehicles.isActive, true)),
      db.select({ value: count() }).from(newsArticles),
      db.select({ value: count() }).from(newsArticles).where(eq(newsArticles.status, 'published')),
      db.select({ value: count() }).from(clients),
      db.select({ value: count() }).from(reviews),
      db.select({ value: count() }).from(services),
      db.select({ value: count() }).from(contactMessages).where(eq(contactMessages.isRead, false)),
      db.select({ value: count() }).from(passwordResetRequests).where(eq(passwordResetRequests.status, 'pending')),
      db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).limit(12),
    ]);

    return {
      totalVehicles: Number(totalV[0]?.value ?? 0),
      activeVehicles: Number(activeV[0]?.value ?? 0),
      totalNews: Number(totalN[0]?.value ?? 0),
      publishedNews: Number(pubN[0]?.value ?? 0),
      totalClients: Number(totalC[0]?.value ?? 0),
      totalReviews: Number(totalR[0]?.value ?? 0),
      totalServices: Number(totalS[0]?.value ?? 0),
      unreadMessages: Number(unreadM[0]?.value ?? 0),
      pendingPasswordResets: Number(pendingResets[0]?.value ?? 0),
      recentActivities: logs.map((l) => ({
        ...l,
        createdAt: l.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    console.error('Failed to compute admin overview:', error);
    throw new Error('Gagal memuat ringkasan dashboard.', { cause: error });
  }
}

export async function logAdminActivity(params: {
  userId?: number | null;
  actorName?: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityTitle: string;
  changedData?: string;
}) {
  try {
    await db.insert(activityLogs).values({
      userId: params.userId ?? null,
      actorName: (params.actorName || '').slice(0, 120),
      actorEmail: params.actorEmail,
      action: params.action,
      entityType: params.entityType,
      entityTitle: params.entityTitle.slice(0, 160),
      changedData: (params.changedData || '').slice(0, 1000),
    });
  } catch (error) {
    console.error('Failed to write activity log:', error);
  }
}
