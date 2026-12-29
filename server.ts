import express from 'express';
import path from 'node:path';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import { z } from 'zod';
import { asc, desc, eq, and, ne, or } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';

import { db } from './src/db/index.ts';
import {
  activityLogs,
  clients,
  contactMessages,
  mediaAssets,
  newsArticles,
  passwordResetRequests,
  reviews,
  services,
  siteSettings,
  users,
  vehicles,
} from './src/db/schema.ts';
import {
  ensureDatabaseSeeded,
  getAdminOverview,
  getPublicSitePayload,
  getSiteSettingsDto,
  logAdminActivity,
  mapSiteSettingsRow,
} from './src/db/cmsQueries.ts';
import {
  requireAdministrator,
  requireAnyAdminMember,
  requireAuth,
  requireEditorOrAdmin,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  clearFailedLogins,
  createAdminSessionToken,
  getSessionTimeoutMinutes,
  hashPassword,
  isLoginRateLimited,
  parseCookieHeader,
  recordFailedLogin,
  serializeAdminSessionCookie,
  serializeClearAdminSessionCookie,
  verifyAdminSessionToken,
  verifyPassword,
  ADMIN_SESSION_COOKIE_NAME,
} from './src/lib/adminAuth.ts';
import {
  canChangeOwnRole,
  canDisableOrDemoteLastAdmin,
  canPublishNews,
  containsSystemSettingsKeys,
  getRolePermissions,
  normalizeNewsStatus,
  normalizeRole,
  resolveNewsActivityAction,
  summarizeChangedFields,
  type AppRole,
} from './src/lib/rbac.ts';
import { isSmtpConfigured, sendContactEmailToSuperAdmin } from './src/lib/mailer.ts';
import {
  clearGa4Cache,
  emptyGa4Conversions,
  emptyGa4Overview,
  emptyGa4Realtime,
  fetchGa4Conversions,
  fetchGa4Overview,
  fetchGa4Realtime,
  hasGa4ServiceAccountCredentials,
  isValidGaMeasurementId,
  isValidGaPropertyId,
  resolveGaDateRange,
} from './src/lib/ga4.ts';
import { clearGoogleReviewsCache, fetchGoogleMapsReviews } from './src/lib/googleReviews.ts';
import { generateGoldenAssistantReply } from './src/lib/gemini.ts';
import {
  buildAiCatalogPromptContext,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  buildSitemapXml,
  buildWhatsAppLink,
  extractMonogram,
  isSafeHttpOrRelativeUrl,
  normalizeWhatsAppDigits,
  sanitizeRating,
  sanitizeRichTextHtml,
  slugifyTitle,
  validateUploadFileMeta,
} from './src/utils/cmsLogic.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env['PORT'] || 3000);

app.set('trust proxy', 1);
app.use(express.json({ limit: '8mb' }));

const safeUrlSchema = z
  .string()
  .trim()
  .refine((val) => val === '' || isSafeHttpOrRelativeUrl(val), {
    message: 'URL gambar atau tautan tidak valid.',
  });

const vehicleSchema = z.object({
  name: z.string().trim().min(2, 'Nama kendaraan minimal 2 karakter.').max(120),
  category: z.string().trim().min(2, 'Kategori wajib diisi.').max(80),
  description: z.string().trim().max(400).optional().default(''),
  imageUrl: safeUrlSchema.refine((v) => v.length > 0, {
    message: 'Foto kendaraan wajib diunggah atau diisi.',
  }),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

const serviceSchema = z.object({
  title: z.string().trim().min(2, 'Judul layanan wajib diisi.').max(120),
  iconName: z.string().trim().min(1).max(60).optional().default('Car'),
  imageUrl: safeUrlSchema.optional().default(''),
  description: z.string().trim().min(4, 'Deskripsi layanan wajib diisi.').max(500),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

const clientSchema = z.object({
  companyName: z.string().trim().min(2, 'Nama perusahaan/instansi wajib diisi.').max(140),
  logoUrl: safeUrlSchema.optional().default(''),
  monogram: z.string().trim().max(6).optional().default(''),
  description: z.string().trim().max(320).optional().default(''),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

const reviewSchema = z.object({
  customerName: z.string().trim().min(2, 'Nama pelanggan wajib diisi.').max(120),
  customerRole: z.string().trim().max(120).optional().default(''),
  avatarUrl: safeUrlSchema.optional().default(''),
  rating: z.number().min(1).max(5).optional().default(5),
  reviewText: z.string().trim().min(5, 'Isi ulasan wajib diisi.').max(1000),
  reviewDate: z.string().trim().min(4).max(40),
  isVisible: z.boolean().optional().default(true),
  isSamplePlaceholder: z.boolean().optional().default(false),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
});

const newsSchema = z.object({
  title: z.string().trim().min(3, 'Judul berita wajib diisi.').max(200),
  slug: z.string().trim().max(120).optional().default(''),
  category: z.string().trim().min(2, 'Kategori berita wajib diisi.').max(80),
  excerpt: z.string().trim().min(5, 'Ringkasan berita wajib diisi.').max(450),
  contentHtml: z.string().trim().min(10, 'Isi berita wajib diisi.').max(30000),
  thumbnailUrl: safeUrlSchema.refine((v) => v.length > 0, {
    message: 'Thumbnail berita wajib diisi.',
  }),
  authorName: z.string().trim().max(100).optional().default('Tim Golden Gemilang'),
  publishedAt: z.string().trim().min(4).max(40),
  status: z.enum(['draft', 'published', 'archived']).optional().default('draft'),
  seoTitle: z.string().trim().max(200).optional().default(''),
  seoDescription: z.string().trim().max(320).optional().default(''),
});

const settingsSchema = z.object({
  brandName: z.string().trim().min(2).max(120).optional(),
  legalName: z.string().trim().max(160).optional(),
  tagline: z.string().trim().max(160).optional(),
  logoUrl: safeUrlSchema.optional(),
  faviconUrl: safeUrlSchema.optional(),
  heroHeadline: z.string().trim().min(4).max(240).optional(),
  heroSubheadline: z.string().trim().max(500).optional(),
  heroImageUrl: safeUrlSchema.optional(),
  heroPrimaryCta: z.string().trim().max(60).optional(),
  heroSecondaryCta: z.string().trim().max(60).optional(),
  profileImageUrl: safeUrlSchema.optional(),
  profileAbout: z.string().trim().max(2000).optional(),
  profileVision: z.string().trim().max(1000).optional(),
  profileMissions: z.array(z.string().trim().min(1).max(400)).max(12).optional(),
  profileCommitment: z.string().trim().max(1500).optional(),
  profileAdvantages: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        description: z.string().trim().max(400),
      })
    )
    .max(12)
    .optional(),
  profileExperience: z.string().trim().max(1200).optional(),
  stats: z
    .array(
      z.object({
        id: z.string().trim().max(60),
        value: z.string().trim().min(1).max(60),
        label: z.string().trim().min(1).max(100),
        note: z.string().trim().max(120).optional(),
      })
    )
    .max(8)
    .optional(),
  officeAddress: z.string().trim().max(300).optional(),
  garageAddress: z.string().trim().max(300).optional(),
  cityProvince: z.string().trim().max(160).optional(),
  postalCode: z.string().trim().max(20).optional(),
  phoneDisplay: z.string().trim().max(50).optional(),
  phoneDial: z.string().trim().max(40).optional(),
  whatsappNumber: z.string().trim().max(40).optional(),
  whatsappDisplay: z.string().trim().max(80).optional(),
  email: z.string().trim().email('Format email tidak valid.').optional(),
  operatingHours: z
    .array(
      z.object({
        days: z.string().trim().min(1).max(120),
        hours: z.string().trim().min(1).max(120),
      })
    )
    .max(10)
    .optional(),
  mapLat: z.number().min(-90).max(90).optional(),
  mapLng: z.number().min(-180).max(180).optional(),
  mapEmbedUrl: safeUrlSchema.optional(),
  googleMapsDirectionsUrl: safeUrlSchema.optional(),
  googleMapsReviewsUrl: safeUrlSchema.optional(),
  googleMapsPlaceId: z.string().trim().max(180).optional(),
  instagramUrl: safeUrlSchema.optional(),
  instagramHandle: z.string().trim().max(100).optional(),
  tiktokUrl: safeUrlSchema.optional(),
  tiktokHandle: z.string().trim().max(100).optional(),
  facebookUrl: safeUrlSchema.optional(),
  linkedinUrl: safeUrlSchema.optional(),
  seoTitle: z.string().trim().max(180).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  footerDescription: z.string().trim().max(500).optional(),
  copyrightText: z.string().trim().max(200).optional(),
  editorCanPublishNews: z.boolean().optional(),
});

const aiSettingsSchema = z.object({
  aiChatEnabled: z.boolean(),
  aiAssistantName: z.string().trim().min(2, 'Nama asisten minimal 2 karakter.').max(60),
  aiWelcomeMessage: z.string().trim().max(400).optional().default(''),
  aiCustomInstructions: z.string().trim().max(2000).optional().default(''),
});

const chatSchema = z.object({
  message: z.string().trim().min(1, 'Pesan tidak boleh kosong.').max(1500),
  lang: z.enum(['id', 'en']).optional().default('id'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().trim().max(2000),
      })
    )
    .max(20)
    .optional()
    .default([]),
});

const contactMessageSchema = z.object({
  senderName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.').max(120),
  senderContact: z.string().trim().min(5, 'Nomor WhatsApp atau email wajib diisi.').max(140),
  subject: z.string().trim().max(160).optional().default(''),
  message: z.string().trim().min(8, 'Isi pesan minimal 8 karakter.').max(2000),
});

const passwordLoginSchema = z.object({
  username: z.string().trim().min(3, 'Username minimal 3 karakter.').max(64),
  password: z.string().min(6, 'Password minimal 6 karakter.').max(128),
});

const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(3, 'Username atau email wajib diisi.').max(160),
  note: z.string().trim().max(400).optional().default(''),
});

const inviteAdminSchema = z
  .object({
    authMethod: z.enum(['google', 'password']).optional().default('password'),
    email: z.string().trim().toLowerCase().email('Format email tidak valid.').max(160).optional().or(z.literal('')),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9._-]{3,40}$/, 'Username hanya boleh huruf kecil, angka, titik, garis bawah, atau strip (3-40 karakter).')
      .optional()
      .or(z.literal('')),
    password: z.string().min(8, 'Password minimal 8 karakter.').max(128).optional().or(z.literal('')),
    name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.').max(120),
    role: z.enum(['administrator', 'editor', 'viewer']).optional().default('editor'),
    isActive: z.boolean().optional().default(true),
  })
  .superRefine((val, ctx) => {
    if (val.authMethod === 'password') {
      if (!val.username) {
        ctx.addIssue({ code: 'custom', message: 'Username wajib diisi untuk akun login password.', path: ['username'] });
      }
      if (!val.password || val.password.length < 8) {
        ctx.addIssue({ code: 'custom', message: 'Password minimal 8 karakter.', path: ['password'] });
      }
    } else if (!val.email) {
      ctx.addIssue({ code: 'custom', message: 'Email Google wajib diisi.', path: ['email'] });
    }
  });

const updateAdminUserSchema = z.object({
  name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.').max(120).optional(),
  email: z.string().trim().toLowerCase().email('Format email tidak valid.').max(160).optional(),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{3,40}$/, 'Username hanya boleh huruf kecil, angka, titik, garis bawah, atau strip (3-40 karakter).')
    .optional(),
  role: z.enum(['administrator', 'editor', 'viewer']).optional(),
  isActive: z.boolean().optional(),
});

const statusUpdateSchema = z.object({
  isActive: z.boolean(),
});

const setPasswordSchema = z.object({
  newPassword: z.string().min(8, 'Password baru minimal 8 karakter.').max(128),
});

const changeOwnPasswordSchema = z.object({
  currentPassword: z.string().max(128).optional().default(''),
  newPassword: z.string().min(8, 'Password baru minimal 8 karakter.').max(128),
});

const gaSettingsSchema = z.object({
  measurementId: z
    .string()
    .trim()
    .max(32)
    .refine(isValidGaMeasurementId, {
      message: 'Format GA4 Measurement ID tidak valid (contoh: G-XXXXXXXXXX).',
    }),
  propertyId: z
    .string()
    .trim()
    .max(32)
    .refine(isValidGaPropertyId, {
      message: 'Format GA4 Property ID harus berupa angka (contoh: 123456789).',
    }),
});

const resolveResetSchema = z.object({
  action: z.enum(['resolve', 'reject']),
  newPassword: z.string().min(8, 'Password baru minimal 8 karakter.').max(128).optional().or(z.literal('')),
});

const roleUpdateSchema = z.object({
  role: z.enum(['administrator', 'editor', 'viewer']),
});

function parseIdParam(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

// ---------- SEO ROUTES ----------
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env['APP_URL'] || `${req.protocol}://${req.get('host')}`;
  const cleanBase = baseUrl.replace(/\/+$/, '');
  res
    .type('text/plain')
    .send(
      `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: ${cleanBase}/sitemap.xml\n`
    );
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    await ensureDatabaseSeeded();
    const published = await db
      .select({ slug: newsArticles.slug })
      .from(newsArticles)
      .where(eq(newsArticles.status, 'published'));
    const baseUrl = process.env['APP_URL'] || `${req.protocol}://${req.get('host')}`;
    const xml = buildSitemapXml(
      baseUrl,
      published.map((r) => r.slug)
    );
    res.type('application/xml').send(xml);
  } catch (error) {
    console.error('Failed to generate sitemap:', error);
    res.status(500).type('text/plain').send('Failed to generate sitemap');
  }
});

// ---------- PUBLIC MEDIA SERVING ----------
app.get('/api/media/:id', async (req, res) => {
  const id = req.params.id;
  if (!/^[a-zA-Z0-9-]+$/.test(id)) {
    res.status(400).json({ error: 'ID media tidak valid.' });
    return;
  }
  try {
    const rows = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);
    if (rows.length === 0) {
      res.status(404).json({ error: 'Gambar tidak ditemukan.' });
      return;
    }
    const asset = rows[0];
    const buffer = Buffer.from(asset.dataBase64, 'base64');
    res.setHeader('Content-Type', asset.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(buffer);
  } catch (error) {
    console.error('Failed to serve media asset:', error);
    res.status(500).json({ error: 'Gagal memuat gambar.' });
  }
});

// ---------- PUBLIC SITE API ----------
app.get('/api/public/site', async (_req, res) => {
  try {
    const payload = await getPublicSitePayload();
    res.setHeader('Cache-Control', 'no-store');
    res.json(payload);
  } catch (error) {
    console.error('GET /api/public/site failed:', error);
    res.status(500).json({ error: 'Gagal memuat data website. Silakan coba lagi.' });
  }
});

app.get('/api/public/news/:slug', async (req, res) => {
  const slug = req.params.slug.trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(slug)) {
    res.status(400).json({ error: 'URL berita tidak valid.' });
    return;
  }
  try {
    await ensureDatabaseSeeded();
    const [article] = await db
      .select()
      .from(newsArticles)
      .where(and(eq(newsArticles.slug, slug), eq(newsArticles.status, 'published')))
      .limit(1);
    if (!article) {
      res.status(404).json({ error: 'Berita tidak ditemukan.' });
      return;
    }
    const related = await db
      .select()
      .from(newsArticles)
      .where(and(eq(newsArticles.status, 'published'), ne(newsArticles.id, article.id)))
      .orderBy(desc(newsArticles.publishedAt))
      .limit(3);
    res.json({ article, related });
  } catch (error) {
    console.error('GET /api/public/news/:slug failed:', error);
    res.status(500).json({ error: 'Gagal memuat detail berita.' });
  }
});

// ---------- GOLDEN AI ASSISTANT ----------
app.post('/api/chat', async (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Pesan tidak valid.' });
    return;
  }

  try {
    await ensureDatabaseSeeded();
    const [settings, activeVehicles, activeServices] = await Promise.all([
      getSiteSettingsDto(),
      db
        .select({
          name: vehicles.name,
          category: vehicles.category,
          description: vehicles.description,
        })
        .from(vehicles)
        .where(eq(vehicles.isActive, true))
        .orderBy(asc(vehicles.displayOrder), asc(vehicles.id)),
      db
        .select({
          title: services.title,
          description: services.description,
        })
        .from(services)
        .where(eq(services.isActive, true))
        .orderBy(asc(services.displayOrder), asc(services.id)),
    ]);

    if (settings.aiChatEnabled === false) {
      res.status(503).json({
        error: 'Layanan chat asisten sedang dinonaktifkan sementara oleh Administrator. Silakan hubungi kami via WhatsApp.',
      });
      return;
    }

    const baseSystemInstruction = buildAiCatalogPromptContext({
      brandName: settings.brandName,
      legalName: settings.legalName,
      officeAddress: `${settings.officeAddress}, ${settings.cityProvince} ${settings.postalCode}`,
      whatsappDisplay: settings.whatsappDisplay,
      whatsappNumber: settings.whatsappNumber,
      email: settings.email,
      vehicles: activeVehicles,
      services: activeServices,
      profileAbout: settings.profileAbout,
    });

    const assistantName = settings.aiAssistantName || 'GG Agent';
    const customInstr = settings.aiCustomInstructions?.trim()
      ? `\n\nINSTRUKSI TAMBAHAN DARI ADMINISTRATOR:\n${settings.aiCustomInstructions.trim()}`
      : '';
    const identityLine = `\n\nNama asisten Anda adalah ${assistantName}.`;

    const systemInstruction =
      parsed.data.lang === 'en'
        ? `${baseSystemInstruction}${identityLine}${customInstr}\n\nIMPORTANT LANGUAGE RULE: Respond fluently and professionally in ENGLISH. Do not use em-dash symbols.`
        : `${baseSystemInstruction}${identityLine}${customInstr}`;

    const reply = await generateGoldenAssistantReply({
      systemInstruction,
      history: parsed.data.history,
      userMessage: parsed.data.message,
    });

    res.json({
      reply,
      whatsappUrl: buildWhatsAppLink(
        settings.whatsappNumber,
        parsed.data.lang === 'en'
          ? `Hello ${settings.brandName} Admin, I would like to inquire about car rental services.`
          : `Halo Admin ${settings.brandName}, saya ingin berkonsultasi mengenai kebutuhan sewa mobil.`
      ),
    });
  } catch (error) {
    console.error('POST /api/chat failed:', error);
    const message =
      error instanceof Error && error.message.includes('GEMINI_API_KEY')
        ? 'Layanan GG Agent sedang dalam penyiapan konfigurasi. Silakan hubungi tim kami melalui WhatsApp.'
        : 'Maaf, GG Agent sedang mengalami gangguan sementara. Silakan coba lagi atau hubungi kami via WhatsApp.';
    res.status(503).json({ error: message });
  }
});

// ---------- PUBLIC GOOGLE MAPS REVIEWS PROXY ----------
app.get('/api/public/google-reviews', async (_req, res) => {
  try {
    const settings = await getSiteSettingsDto();
    const payload = await fetchGoogleMapsReviews({
      placeId: settings.googleMapsPlaceId,
      brandName: settings.brandName,
      cityProvince: settings.cityProvince,
      reviewsUrl: settings.googleMapsReviewsUrl || 'https://share.google/yWnOZdo3DbFE8NlFh',
    });
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(payload);
  } catch (error) {
    console.error('GET /api/public/google-reviews failed:', error);
    res.status(500).json({
      available: false,
      configured: false,
      reviewsUrl: 'https://share.google/yWnOZdo3DbFE8NlFh',
      reviews: [],
      reason: 'Gagal memuat ulasan Google Maps.',
    });
  }
});

// ---------- PUBLIC CONTACT MESSAGE FORM ----------
app.post('/api/public/contact', async (req, res) => {
  const parsed = contactMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data pesan tidak valid.' });
    return;
  }
  try {
    const [created] = await db
      .insert(contactMessages)
      .values({
        senderName: parsed.data.senderName,
        senderContact: parsed.data.senderContact,
        subject: parsed.data.subject || 'Pertanyaan Layanan',
        message: parsed.data.message,
      })
      .returning();

    // Auto-notify active Administrator via SMTP email (non-blocking fail-safe)
    void (async () => {
      try {
        const administrators = await db
          .select({ email: users.email })
          .from(users)
          .where(and(eq(users.role, 'administrator'), eq(users.isActive, true)))
          .limit(1);
        const adminEmail =
          process.env['ADMINISTRATOR_EMAIL']?.trim() ||
          process.env['SUPER_ADMIN_EMAIL']?.trim() ||
          administrators[0]?.email ||
          PROTECTED_OWNER_EMAIL;
        const result = await sendContactEmailToSuperAdmin({
          id: created.id,
          senderName: created.senderName,
          senderContact: created.senderContact,
          subject: created.subject,
          message: created.message,
          receivedAt: created.createdAt.toLocaleString('id-ID'),
          superAdminEmail: adminEmail,
        });
        if (!result.sent && result.reason === 'error') {
          console.error('Contact auto-email failed:', result.detail);
        }
      } catch (err) {
        console.error('Contact auto-email dispatch error:', err);
      }
    })();

    res.status(201).json({
      success: true,
      id: created.id,
      emailNotificationConfigured: isSmtpConfigured(),
      message: 'Pesan Anda sudah terkirim. Tim admin kami akan segera menindaklanjuti.',
    });
  } catch (error) {
    console.error('POST /api/public/contact failed:', error);
    res.status(500).json({ error: 'Gagal mengirim pesan. Silakan coba lagi atau hubungi WhatsApp.' });
  }
});

// ---------- AUTH ME & USERNAME/PASSWORD LOGIN ----------
app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    await ensureDatabaseSeeded();
    const [settingsRow] = await db
      .select({ editorCanPublishNews: siteSettings.editorCanPublishNews })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    const editorCanPublishNews = settingsRow?.editorCanPublishNews ?? true;
    res.json({
      user: {
        id: req.dbUser!.id,
        uid: req.dbUser!.uid,
        email: req.dbUser!.email,
        username: req.dbUser!.username,
        name: req.dbUser!.name,
        role: req.dbUser!.role,
        authMode: req.authMode || 'firebase',
      },
      sessionExpiresAt: req.sessionExpiresAt ?? null,
      sessionTimeoutMinutes: getSessionTimeoutMinutes(),
      permissions: getRolePermissions(req.dbUser!.role),
      editorCanPublishNews,
    });
  } catch (error) {
    console.error('GET /api/auth/me failed:', error);
    res.status(500).json({ error: 'Gagal memuat informasi sesi.' });
  }
});

app.post('/api/auth/logout', async (req, res) => {
  try {
    let token = '';
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice('Bearer '.length).trim();
    } else {
      const cookies = parseCookieHeader(req.headers.cookie);
      if (cookies[ADMIN_SESSION_COOKIE_NAME]) token = cookies[ADMIN_SESSION_COOKIE_NAME];
    }
    if (token.startsWith('gg.')) {
      const payload = verifyAdminSessionToken(token);
      if (payload) {
        const [u] = await db.select({ name: users.name }).from(users).where(eq(users.id, payload.userId)).limit(1);
        await logAdminActivity({
          userId: payload.userId,
          actorName: u?.name || payload.username,
          actorEmail: payload.username ? `@${payload.username}` : payload.email,
          action: 'Logout',
          entityType: 'Autentikasi',
          entityTitle: payload.username ? `@${payload.username}` : payload.email,
        });
      }
    }
  } catch {
    // non-fatal during logout
  }
  res.setHeader('Set-Cookie', serializeClearAdminSessionCookie());
  res.json({ success: true });
});

app.post('/api/auth/change-password', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const parsed = changeOwnPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Password baru minimal 8 karakter.',
    });
    return;
  }
  try {
    const [account] = await db
      .select()
      .from(users)
      .where(eq(users.id, req.dbUser!.id))
      .limit(1);
    if (!account) {
      res.status(404).json({ error: 'Akun tidak ditemukan.' });
      return;
    }

    if (account.passwordHash) {
      if (!parsed.data.currentPassword) {
        res.status(400).json({ error: 'Password saat ini wajib diisi.' });
        return;
      }
      const matches = await verifyPassword(parsed.data.currentPassword, account.passwordHash);
      if (!matches) {
        res.status(401).json({ error: 'Password saat ini tidak sesuai.' });
        return;
      }
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);
    await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, account.id));

    await logAdminActivity({
      userId: account.id,
      actorName: account.name,
      actorEmail: account.username ? `@${account.username}` : account.email,
      action: 'Mengganti password sendiri',
      entityType: 'Akun Admin',
      entityTitle: account.name || account.username || account.email,
    });

    res.json({
      success: true,
      message: 'Password akun Anda berhasil diperbarui.',
    });
  } catch (error) {
    console.error('POST /api/auth/change-password failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui password.' });
  }
});

app.post('/api/auth/password-login', async (req, res) => {
  const parsed = passwordLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Username dan password wajib diisi.' });
    return;
  }

  const normalizedUsername = parsed.data.username.toLowerCase();
  const rateKey = `${req.ip || 'unknown'}:${normalizedUsername}`;
  if (isLoginRateLimited(rateKey)) {
    res.status(429).json({
      error: 'Terlalu banyak percobaan gagal. Silakan tunggu 10 menit atau ajukan reset password ke Administrator.',
    });
    return;
  }

  try {
    const [account] = await db
      .select()
      .from(users)
      .where(eq(users.username, normalizedUsername))
      .limit(1);

    if (!account || !account.passwordHash) {
      recordFailedLogin(rateKey);
      res.status(401).json({ error: 'Username atau password tidak valid.' });
      return;
    }

    const ok = await verifyPassword(parsed.data.password, account.passwordHash);
    if (!ok) {
      recordFailedLogin(rateKey);
      res.status(401).json({ error: 'Username atau password tidak valid.' });
      return;
    }

    if (account.isActive === false) {
      res.status(403).json({
        error: 'Akun Anda sedang dinonaktifkan. Hubungi Administrator untuk mengaktifkan kembali.',
      });
      return;
    }

    const role = normalizeRole(account.role);
    clearFailedLogins(rateKey);

    await db
      .update(users)
      .set({ lastLoginAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, account.id));

    const { token, expiresAt, timeoutMinutes } = createAdminSessionToken({
      userId: account.id,
      uid: account.uid,
      username: account.username || normalizedUsername,
      email: account.email,
      role,
    });

    await logAdminActivity({
      userId: account.id,
      actorName: account.name,
      actorEmail: account.username ? `@${account.username}` : account.email,
      action: 'Login',
      entityType: 'Autentikasi',
      entityTitle: `${account.name} (${role})`,
    });

    const [settingsRow] = await db
      .select({ editorCanPublishNews: siteSettings.editorCanPublishNews })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);

    res.setHeader('Set-Cookie', serializeAdminSessionCookie(token, timeoutMinutes * 60));
    res.json({
      token,
      sessionExpiresAt: expiresAt,
      sessionTimeoutMinutes: timeoutMinutes,
      permissions: getRolePermissions(role),
      editorCanPublishNews: settingsRow?.editorCanPublishNews ?? true,
      user: {
        id: account.id,
        uid: account.uid,
        email: account.email,
        username: account.username,
        name: account.name,
        role,
        authMode: 'password',
      },
    });
  } catch (error) {
    console.error('POST /api/auth/password-login failed:', error);
    res.status(500).json({ error: 'Gagal memproses login.' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Masukkan username atau email.' });
    return;
  }

  const identifier = parsed.data.identifier.toLowerCase();
  const neutralReply = {
    success: true,
    message:
      'Jika akun ditemukan, permintaan reset password telah dikirim ke Administrator. Silakan tunggu konfirmasi.',
  };

  try {
    const matched = await db
      .select()
      .from(users)
      .where(or(eq(users.username, identifier), eq(users.email, identifier)))
      .limit(1);

    if (matched.length === 0) {
      res.json(neutralReply);
      return;
    }

    const account = matched[0];
    // Prevent duplicate pending spam for the same account
    const existingPending = await db
      .select({ id: passwordResetRequests.id })
      .from(passwordResetRequests)
      .where(and(eq(passwordResetRequests.userId, account.id), eq(passwordResetRequests.status, 'pending')))
      .limit(1);

    if (existingPending.length > 0) {
      await db
        .update(passwordResetRequests)
        .set({
          note: parsed.data.note || 'Permintaan ulang reset password.',
          createdAt: new Date(),
        })
        .where(eq(passwordResetRequests.id, existingPending[0].id));
    } else {
      await db.insert(passwordResetRequests).values({
        userId: account.id,
        identifier: account.username || account.email,
        requesterName: account.name,
        note: parsed.data.note,
        status: 'pending',
      });
    }

    await logAdminActivity({
      userId: account.id,
      actorName: account.name,
      actorEmail: account.username ? `@${account.username}` : account.email,
      action: 'Meminta reset password',
      entityType: 'Akun Admin',
      entityTitle: account.name || account.username || account.email,
    });

    res.json(neutralReply);
  } catch (error) {
    console.error('POST /api/auth/forgot-password failed:', error);
    res.status(500).json({ error: 'Gagal mengirim permintaan reset password.' });
  }
});

// ---------- ADMIN IMAGE UPLOAD (stored persistently in PostgreSQL) ----------
const uploadSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  mimeType: z.string().trim(),
  dataBase64: z.string().min(10),
});

app.post('/api/admin/upload', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const parsed = uploadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Format unggahan tidak valid.' });
    return;
  }

  const rawBase64 = parsed.data.dataBase64.replace(/^data:[^;]+;base64,/, '');
  const buffer = Buffer.from(rawBase64, 'base64');
  const check = validateUploadFileMeta(parsed.data.mimeType, buffer.byteLength);
  if (!check.valid) {
    res.status(400).json({ error: check.error });
    return;
  }

  try {
    const id = crypto.randomUUID();
    const safeName = parsed.data.filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
    await db.insert(mediaAssets).values({
      id,
      filename: safeName,
      mimeType: parsed.data.mimeType,
      sizeBytes: buffer.byteLength,
      dataBase64: rawBase64,
      uploadedByEmail: req.dbUser!.email,
    });
    res.status(201).json({
      id,
      url: `/api/media/${id}`,
      filename: safeName,
      sizeBytes: buffer.byteLength,
    });
  } catch (error) {
    console.error('Upload failed:', error);
    res.status(500).json({ error: 'Gagal menyimpan gambar ke server.' });
  }
});

// ---------- ADMIN OVERVIEW ----------
app.get('/api/admin/overview', requireAnyAdminMember, async (_req, res) => {
  try {
    const overview = await getAdminOverview();
    res.json(overview);
  } catch (error) {
    console.error('GET /api/admin/overview failed:', error);
    res.status(500).json({ error: 'Gagal memuat ringkasan dashboard.' });
  }
});

// ---------- ADMIN SETTINGS / PROFILE / LOCATION ----------
app.get('/api/admin/settings', requireAnyAdminMember, async (req: AuthRequest, res) => {
  try {
    const settings = await getSiteSettingsDto();
    if (req.dbUser!.role !== 'administrator') {
      res.json({
        settings: {
          ...settings,
          aiCustomInstructions: undefined,
        },
      });
      return;
    }
    res.json({ settings });
  } catch (error) {
    console.error('GET /api/admin/settings failed:', error);
    res.status(500).json({ error: 'Gagal memuat pengaturan.' });
  }
});

app.put('/api/admin/settings', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const parsed = settingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data pengaturan tidak valid.' });
    return;
  }

  const submittedKeys = Object.keys(req.body || {});
  if (req.dbUser!.role === 'editor' && containsSystemSettingsKeys(submittedKeys)) {
    res.status(403).json({
      error: 'Editor tidak memiliki izin untuk mengubah konfigurasi sistem atau pengaturan website.',
    });
    return;
  }

  try {
    await ensureDatabaseSeeded();
    const [existingRow] = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    const data = parsed.data;
    const updatePayload: Partial<typeof siteSettings.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (data.brandName !== undefined) updatePayload.brandName = data.brandName;
    if (data.legalName !== undefined) updatePayload.legalName = data.legalName;
    if (data.tagline !== undefined) updatePayload.tagline = data.tagline;
    if (data.logoUrl !== undefined && data.logoUrl !== '') updatePayload.logoUrl = data.logoUrl;
    if (data.faviconUrl !== undefined && data.faviconUrl !== '') updatePayload.faviconUrl = data.faviconUrl;
    if (data.heroHeadline !== undefined) updatePayload.heroHeadline = data.heroHeadline;
    if (data.heroSubheadline !== undefined) updatePayload.heroSubheadline = data.heroSubheadline;
    if (data.heroImageUrl !== undefined && data.heroImageUrl !== '') updatePayload.heroImageUrl = data.heroImageUrl;
    if (data.heroPrimaryCta !== undefined) updatePayload.heroPrimaryCta = data.heroPrimaryCta;
    if (data.heroSecondaryCta !== undefined) updatePayload.heroSecondaryCta = data.heroSecondaryCta;
    if (data.profileImageUrl !== undefined && data.profileImageUrl !== '') updatePayload.profileImageUrl = data.profileImageUrl;
    if (data.profileAbout !== undefined) updatePayload.profileAbout = data.profileAbout;
    if (data.profileVision !== undefined) updatePayload.profileVision = data.profileVision;
    if (data.profileMissions !== undefined) updatePayload.profileMissionsJson = JSON.stringify(data.profileMissions);
    if (data.profileCommitment !== undefined) updatePayload.profileCommitment = data.profileCommitment;
    if (data.profileAdvantages !== undefined) updatePayload.profileAdvantagesJson = JSON.stringify(data.profileAdvantages);
    if (data.profileExperience !== undefined) updatePayload.profileExperience = data.profileExperience;
    if (data.stats !== undefined) updatePayload.statsJson = JSON.stringify(data.stats);
    if (data.officeAddress !== undefined) updatePayload.officeAddress = data.officeAddress;
    if (data.garageAddress !== undefined) updatePayload.garageAddress = data.garageAddress;
    if (data.cityProvince !== undefined) updatePayload.cityProvince = data.cityProvince;
    if (data.postalCode !== undefined) updatePayload.postalCode = data.postalCode;
    if (data.phoneDisplay !== undefined) updatePayload.phoneDisplay = data.phoneDisplay;
    if (data.phoneDial !== undefined) updatePayload.phoneDial = data.phoneDial;
    if (data.whatsappNumber !== undefined) {
      updatePayload.whatsappNumber = normalizeWhatsAppDigits(data.whatsappNumber);
    }
    if (data.whatsappDisplay !== undefined) updatePayload.whatsappDisplay = data.whatsappDisplay;
    if (data.email !== undefined) updatePayload.email = data.email;
    if (data.operatingHours !== undefined) updatePayload.operatingHoursJson = JSON.stringify(data.operatingHours);
    if (data.mapLat !== undefined) updatePayload.mapLat = data.mapLat;
    if (data.mapLng !== undefined) updatePayload.mapLng = data.mapLng;
    if (data.mapEmbedUrl !== undefined) {
      updatePayload.mapEmbedUrl = buildGoogleMapsEmbedUrl(
        data.mapLat ?? -6.2145,
        data.mapLng ?? 107.0625,
        data.mapEmbedUrl
      );
    } else if (data.mapLat !== undefined && data.mapLng !== undefined) {
      updatePayload.mapEmbedUrl = buildGoogleMapsEmbedUrl(data.mapLat, data.mapLng);
    }
    if (data.googleMapsDirectionsUrl !== undefined && data.googleMapsDirectionsUrl !== '') {
      updatePayload.googleMapsDirectionsUrl = data.googleMapsDirectionsUrl;
    } else if (data.mapLat !== undefined && data.mapLng !== undefined) {
      updatePayload.googleMapsDirectionsUrl = buildGoogleMapsDirectionsUrl(data.mapLat, data.mapLng);
    }
    if (data.googleMapsReviewsUrl !== undefined && data.googleMapsReviewsUrl !== '') {
      updatePayload.googleMapsReviewsUrl = data.googleMapsReviewsUrl;
    }
    if (data.googleMapsPlaceId !== undefined) {
      updatePayload.googleMapsPlaceId = data.googleMapsPlaceId;
      clearGoogleReviewsCache();
    }
    if (data.instagramUrl !== undefined) updatePayload.instagramUrl = data.instagramUrl;
    if (data.instagramHandle !== undefined) updatePayload.instagramHandle = data.instagramHandle;
    if (data.tiktokUrl !== undefined) updatePayload.tiktokUrl = data.tiktokUrl;
    if (data.tiktokHandle !== undefined) updatePayload.tiktokHandle = data.tiktokHandle;
    if (data.facebookUrl !== undefined) updatePayload.facebookUrl = data.facebookUrl;
    if (data.linkedinUrl !== undefined) updatePayload.linkedinUrl = data.linkedinUrl;
    if (data.seoTitle !== undefined) updatePayload.seoTitle = data.seoTitle;
    if (data.seoDescription !== undefined) updatePayload.seoDescription = data.seoDescription;
    if (data.footerDescription !== undefined) updatePayload.footerDescription = data.footerDescription;
    if (data.copyrightText !== undefined) updatePayload.copyrightText = data.copyrightText;
    if (data.editorCanPublishNews !== undefined) updatePayload.editorCanPublishNews = data.editorCanPublishNews;

    const [updated] = await db
      .update(siteSettings)
      .set(updatePayload)
      .where(eq(siteSettings.id, 1))
      .returning();

    const isSystem = containsSystemSettingsKeys(submittedKeys);
    const changed = existingRow
      ? summarizeChangedFields(
          existingRow as unknown as Record<string, unknown>,
          updated as unknown as Record<string, unknown>
        )
      : '';

    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Memperbarui',
      entityType: isSystem ? 'Pengaturan Website' : 'Profil / Lokasi',
      entityTitle: isSystem ? 'Konfigurasi Sistem Website' : 'Konten Profil atau Kontak',
      changedData: changed,
    });

    res.json({ settings: mapSiteSettingsRow(updated) });
  } catch (error) {
    console.error('PUT /api/admin/settings failed:', error);
    res.status(500).json({ error: 'Gagal menyimpan pengaturan website.' });
  }
});

// ---------- ADMIN AI CHAT SETTINGS (Administrator Only) ----------
app.get('/api/admin/ai-settings', requireAdministrator, async (_req, res) => {
  try {
    const settings = await getSiteSettingsDto();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      settings: {
        aiChatEnabled: settings.aiChatEnabled ?? true,
        aiAssistantName: settings.aiAssistantName || 'GG Agent',
        aiWelcomeMessage: settings.aiWelcomeMessage || '',
        aiCustomInstructions: settings.aiCustomInstructions || '',
        geminiKeyConfigured: Boolean(process.env['GEMINI_API_KEY']?.trim()),
      },
    });
  } catch (error) {
    console.error('GET /api/admin/ai-settings failed:', error);
    res.status(500).json({ error: 'Gagal memuat konfigurasi AI Chat.' });
  }
});

app.put('/api/admin/ai-settings', requireAdministrator, async (req: AuthRequest, res) => {
  const parsed = aiSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Konfigurasi AI Chat tidak valid.' });
    return;
  }
  try {
    await ensureDatabaseSeeded();
    const [before] = await db
      .select({
        aiChatEnabled: siteSettings.aiChatEnabled,
        aiAssistantName: siteSettings.aiAssistantName,
        aiWelcomeMessage: siteSettings.aiWelcomeMessage,
        aiCustomInstructions: siteSettings.aiCustomInstructions,
      })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);

    const [updated] = await db
      .update(siteSettings)
      .set({
        aiChatEnabled: parsed.data.aiChatEnabled,
        aiAssistantName: parsed.data.aiAssistantName,
        aiWelcomeMessage: parsed.data.aiWelcomeMessage,
        aiCustomInstructions: parsed.data.aiCustomInstructions,
        updatedAt: new Date(),
      })
      .where(eq(siteSettings.id, 1))
      .returning();

    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Mengubah konfigurasi',
      entityType: 'AI Chat Settings',
      entityTitle: updated.aiAssistantName,
      changedData: before
        ? summarizeChangedFields(before as Record<string, unknown>, {
            aiChatEnabled: updated.aiChatEnabled,
            aiAssistantName: updated.aiAssistantName,
            aiWelcomeMessage: updated.aiWelcomeMessage,
            aiCustomInstructions: updated.aiCustomInstructions,
          })
        : '',
    });

    res.json({
      settings: {
        aiChatEnabled: updated.aiChatEnabled,
        aiAssistantName: updated.aiAssistantName,
        aiWelcomeMessage: updated.aiWelcomeMessage,
        aiCustomInstructions: updated.aiCustomInstructions,
        geminiKeyConfigured: Boolean(process.env['GEMINI_API_KEY']?.trim()),
      },
    });
  } catch (error) {
    console.error('PUT /api/admin/ai-settings failed:', error);
    res.status(500).json({ error: 'Gagal menyimpan konfigurasi AI Chat.' });
  }
});

// ---------- ADMIN ACTIVITY LOGS (Append-Only Read, Administrator Only) ----------
app.get('/api/admin/activity-logs', requireAdministrator, async (req, res) => {
  try {
    const rawLimit = Number(req.query['limit'] || '100');
    const limit = Number.isFinite(rawLimit) ? Math.min(300, Math.max(10, Math.round(rawLimit))) : 100;
    const rawUserId = typeof req.query['userId'] === 'string' ? Number(req.query['userId']) : null;
    const moduleFilter = typeof req.query['module'] === 'string' ? req.query['module'].trim() : '';
    const actionFilter = typeof req.query['action'] === 'string' ? req.query['action'].trim() : '';

    const conditions = [];
    if (rawUserId && Number.isInteger(rawUserId) && rawUserId > 0) {
      conditions.push(eq(activityLogs.userId, rawUserId));
    }
    if (moduleFilter) {
      conditions.push(eq(activityLogs.entityType, moduleFilter));
    }
    if (actionFilter) {
      conditions.push(eq(activityLogs.action, actionFilter));
    }

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(activityLogs)
            .where(and(...conditions))
            .orderBy(desc(activityLogs.createdAt), desc(activityLogs.id))
            .limit(limit)
        : await db
            .select()
            .from(activityLogs)
            .orderBy(desc(activityLogs.createdAt), desc(activityLogs.id))
            .limit(limit);

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      logs: rows.map((l) => ({
        id: l.id,
        userId: l.userId,
        actorName: l.actorName,
        actorEmail: l.actorEmail,
        action: l.action,
        entityType: l.entityType,
        entityTitle: l.entityTitle,
        changedData: l.changedData,
        createdAt: l.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('GET /api/admin/activity-logs failed:', error);
    res.status(500).json({ error: 'Gagal memuat riwayat aktivitas.' });
  }
});

// ---------- ADMIN VEHICLES CRUD ----------
app.get('/api/admin/vehicles', requireAnyAdminMember, async (_req, res) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(vehicles)
      .orderBy(asc(vehicles.displayOrder), asc(vehicles.id));
    res.json({ vehicles: rows });
  } catch (error) {
    console.error('GET /api/admin/vehicles failed:', error);
    res.status(500).json({ error: 'Gagal memuat daftar kendaraan.' });
  }
});

app.post('/api/admin/vehicles', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const parsed = vehicleSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data kendaraan tidak valid.' });
    return;
  }
  try {
    const [created] = await db.insert(vehicles).values(parsed.data).returning();
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menambahkan',
      entityType: 'Kendaraan',
      entityTitle: created.name,
    });
    res.status(201).json({ vehicle: created });
  } catch (error) {
    console.error('POST /api/admin/vehicles failed:', error);
    res.status(500).json({ error: 'Gagal menambahkan kendaraan.' });
  }
});

app.put('/api/admin/vehicles/:id', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID kendaraan tidak valid.' });
    return;
  }
  const parsed = vehicleSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data kendaraan tidak valid.' });
    return;
  }
  try {
    const [before] = await db.select().from(vehicles).where(eq(vehicles.id, id)).limit(1);
    const [updated] = await db
      .update(vehicles)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(vehicles.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Kendaraan tidak ditemukan.' });
      return;
    }
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Mengubah',
      entityType: 'Kendaraan',
      entityTitle: updated.name,
      changedData: before
        ? summarizeChangedFields(
            before as unknown as Record<string, unknown>,
            updated as unknown as Record<string, unknown>
          )
        : '',
    });
    res.json({ vehicle: updated });
  } catch (error) {
    console.error('PUT /api/admin/vehicles/:id failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui kendaraan.' });
  }
});

app.delete('/api/admin/vehicles/:id', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID kendaraan tidak valid.' });
    return;
  }
  try {
    const [deleted] = await db.delete(vehicles).where(eq(vehicles.id, id)).returning();
    if (!deleted) {
      res.status(404).json({ error: 'Kendaraan tidak ditemukan.' });
      return;
    }
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menghapus',
      entityType: 'Kendaraan',
      entityTitle: deleted.name,
    });
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/vehicles/:id failed:', error);
    res.status(500).json({ error: 'Gagal menghapus kendaraan.' });
  }
});

// ---------- ADMIN SERVICES CRUD ----------
app.get('/api/admin/services', requireAnyAdminMember, async (_req, res) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(services)
      .orderBy(asc(services.displayOrder), asc(services.id));
    res.json({ services: rows });
  } catch (error) {
    console.error('GET /api/admin/services failed:', error);
    res.status(500).json({ error: 'Gagal memuat daftar layanan.' });
  }
});

app.post('/api/admin/services', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const parsed = serviceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data layanan tidak valid.' });
    return;
  }
  try {
    const [created] = await db.insert(services).values(parsed.data).returning();
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menambahkan',
      entityType: 'Layanan',
      entityTitle: created.title,
    });
    res.status(201).json({ service: created });
  } catch (error) {
    console.error('POST /api/admin/services failed:', error);
    res.status(500).json({ error: 'Gagal menambahkan layanan.' });
  }
});

app.put('/api/admin/services/:id', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID layanan tidak valid.' });
    return;
  }
  const parsed = serviceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data layanan tidak valid.' });
    return;
  }
  try {
    const [before] = await db.select().from(services).where(eq(services.id, id)).limit(1);
    const [updated] = await db
      .update(services)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(services.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Layanan tidak ditemukan.' });
      return;
    }
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Mengubah',
      entityType: 'Layanan',
      entityTitle: updated.title,
      changedData: before
        ? summarizeChangedFields(
            before as unknown as Record<string, unknown>,
            updated as unknown as Record<string, unknown>
          )
        : '',
    });
    res.json({ service: updated });
  } catch (error) {
    console.error('PUT /api/admin/services/:id failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui layanan.' });
  }
});

app.delete('/api/admin/services/:id', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID layanan tidak valid.' });
    return;
  }
  try {
    const [deleted] = await db.delete(services).where(eq(services.id, id)).returning();
    if (!deleted) {
      res.status(404).json({ error: 'Layanan tidak ditemukan.' });
      return;
    }
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menghapus',
      entityType: 'Layanan',
      entityTitle: deleted.title,
    });
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/services/:id failed:', error);
    res.status(500).json({ error: 'Gagal menghapus layanan.' });
  }
});

// ---------- ADMIN CLIENTS CRUD ----------
app.get('/api/admin/clients', requireAnyAdminMember, async (_req, res) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(clients)
      .orderBy(asc(clients.displayOrder), asc(clients.id));
    res.json({ clients: rows });
  } catch (error) {
    console.error('GET /api/admin/clients failed:', error);
    res.status(500).json({ error: 'Gagal memuat data klien.' });
  }
});

app.post('/api/admin/clients', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const parsed = clientSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data klien tidak valid.' });
    return;
  }
  try {
    const payload = {
      ...parsed.data,
      monogram: parsed.data.monogram || extractMonogram(parsed.data.companyName),
    };
    const [created] = await db.insert(clients).values(payload).returning();
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menambahkan',
      entityType: 'Klien',
      entityTitle: created.companyName,
    });
    res.status(201).json({ client: created });
  } catch (error) {
    console.error('POST /api/admin/clients failed:', error);
    res.status(500).json({ error: 'Gagal menambahkan klien.' });
  }
});

app.put('/api/admin/clients/:id', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID klien tidak valid.' });
    return;
  }
  const parsed = clientSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data klien tidak valid.' });
    return;
  }
  try {
    const [before] = await db.select().from(clients).where(eq(clients.id, id)).limit(1);
    const payload = {
      ...parsed.data,
      monogram: parsed.data.monogram || extractMonogram(parsed.data.companyName),
      updatedAt: new Date(),
    };
    const [updated] = await db
      .update(clients)
      .set(payload)
      .where(eq(clients.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Data klien tidak ditemukan.' });
      return;
    }
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Mengubah',
      entityType: 'Klien',
      entityTitle: updated.companyName,
      changedData: before
        ? summarizeChangedFields(
            before as unknown as Record<string, unknown>,
            updated as unknown as Record<string, unknown>
          )
        : '',
    });
    res.json({ client: updated });
  } catch (error) {
    console.error('PUT /api/admin/clients/:id failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui data klien.' });
  }
});

app.delete('/api/admin/clients/:id', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID klien tidak valid.' });
    return;
  }
  try {
    const [deleted] = await db.delete(clients).where(eq(clients.id, id)).returning();
    if (!deleted) {
      res.status(404).json({ error: 'Data klien tidak ditemukan.' });
      return;
    }
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menghapus',
      entityType: 'Klien',
      entityTitle: deleted.companyName,
    });
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/clients/:id failed:', error);
    res.status(500).json({ error: 'Gagal menghapus data klien.' });
  }
});

// ---------- ADMIN REVIEWS CRUD ----------
app.get('/api/admin/reviews', requireAnyAdminMember, async (_req, res) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(reviews)
      .orderBy(asc(reviews.displayOrder), desc(reviews.id));
    res.json({ reviews: rows });
  } catch (error) {
    console.error('GET /api/admin/reviews failed:', error);
    res.status(500).json({ error: 'Gagal memuat ulasan.' });
  }
});

app.post('/api/admin/reviews', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data ulasan tidak valid.' });
    return;
  }
  try {
    const payload = {
      ...parsed.data,
      rating: sanitizeRating(parsed.data.rating),
    };
    const [created] = await db.insert(reviews).values(payload).returning();
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menambahkan',
      entityType: 'Ulasan',
      entityTitle: created.customerName,
    });
    res.status(201).json({ review: created });
  } catch (error) {
    console.error('POST /api/admin/reviews failed:', error);
    res.status(500).json({ error: 'Gagal menambahkan ulasan.' });
  }
});

app.put('/api/admin/reviews/:id', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID ulasan tidak valid.' });
    return;
  }
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data ulasan tidak valid.' });
    return;
  }
  try {
    const [before] = await db.select().from(reviews).where(eq(reviews.id, id)).limit(1);
    const payload = {
      ...parsed.data,
      rating: sanitizeRating(parsed.data.rating),
      updatedAt: new Date(),
    };
    const [updated] = await db
      .update(reviews)
      .set(payload)
      .where(eq(reviews.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Ulasan tidak ditemukan.' });
      return;
    }
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Mengubah',
      entityType: 'Ulasan',
      entityTitle: updated.customerName,
      changedData: before
        ? summarizeChangedFields(
            before as unknown as Record<string, unknown>,
            updated as unknown as Record<string, unknown>
          )
        : '',
    });
    res.json({ review: updated });
  } catch (error) {
    console.error('PUT /api/admin/reviews/:id failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui ulasan.' });
  }
});

app.delete('/api/admin/reviews/:id', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID ulasan tidak valid.' });
    return;
  }
  try {
    const [deleted] = await db.delete(reviews).where(eq(reviews.id, id)).returning();
    if (!deleted) {
      res.status(404).json({ error: 'Ulasan tidak ditemukan.' });
      return;
    }
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menghapus',
      entityType: 'Ulasan',
      entityTitle: deleted.customerName,
    });
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/reviews/:id failed:', error);
    res.status(500).json({ error: 'Gagal menghapus ulasan.' });
  }
});

// ---------- ADMIN NEWS CRUD ----------
app.get('/api/admin/news', requireAnyAdminMember, async (_req, res) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(newsArticles)
      .orderBy(desc(newsArticles.publishedAt), desc(newsArticles.id));
    res.json({
      news: rows.map((n) => ({
        ...n,
        status: normalizeNewsStatus(n.status),
      })),
    });
  } catch (error) {
    console.error('GET /api/admin/news failed:', error);
    res.status(500).json({ error: 'Gagal memuat daftar berita.' });
  }
});

app.post('/api/admin/news', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const parsed = newsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data berita tidak valid.' });
    return;
  }
  try {
    await ensureDatabaseSeeded();
    const [settingsRow] = await db
      .select({ editorCanPublishNews: siteSettings.editorCanPublishNews })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    const editorCanPublish = settingsRow?.editorCanPublishNews ?? true;
    const requestedStatus = normalizeNewsStatus(parsed.data.status);

    if (
      requestedStatus === 'published' &&
      !canPublishNews(req.dbUser!.role, editorCanPublish)
    ) {
      res.status(403).json({
        error: 'Administrator membatasi hak publikasi berita untuk Editor. Simpan berita sebagai Draft.',
      });
      return;
    }

    let finalSlug = slugifyTitle(parsed.data.slug || parsed.data.title);
    if (!finalSlug) finalSlug = `berita-${Date.now()}`;
    const existing = await db
      .select({ id: newsArticles.id })
      .from(newsArticles)
      .where(eq(newsArticles.slug, finalSlug))
      .limit(1);
    if (existing.length > 0) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
    }

    const [created] = await db
      .insert(newsArticles)
      .values({
        ...parsed.data,
        status: requestedStatus,
        slug: finalSlug,
        contentHtml: sanitizeRichTextHtml(parsed.data.contentHtml),
        seoTitle: parsed.data.seoTitle || `${parsed.data.title} | Golden Gemilang Rent Car`,
        seoDescription: parsed.data.seoDescription || parsed.data.excerpt,
      })
      .returning();

    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: resolveNewsActivityAction(null, requestedStatus, true),
      entityType: 'Berita',
      entityTitle: created.title,
      changedData: JSON.stringify({ status: requestedStatus }),
    });
    res.status(201).json({ article: { ...created, status: normalizeNewsStatus(created.status) } });
  } catch (error) {
    console.error('POST /api/admin/news failed:', error);
    res.status(500).json({ error: 'Gagal menyimpan berita.' });
  }
});

app.put('/api/admin/news/:id', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID berita tidak valid.' });
    return;
  }
  const parsed = newsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data berita tidak valid.' });
    return;
  }
  try {
    await ensureDatabaseSeeded();
    const [before] = await db.select().from(newsArticles).where(eq(newsArticles.id, id)).limit(1);
    if (!before) {
      res.status(404).json({ error: 'Berita tidak ditemukan.' });
      return;
    }

    const previousStatus = normalizeNewsStatus(before.status);
    const requestedStatus = normalizeNewsStatus(parsed.data.status);

    const [settingsRow] = await db
      .select({ editorCanPublishNews: siteSettings.editorCanPublishNews })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    const editorCanPublish = settingsRow?.editorCanPublishNews ?? true;

    if (
      previousStatus !== 'published' &&
      requestedStatus === 'published' &&
      !canPublishNews(req.dbUser!.role, editorCanPublish)
    ) {
      res.status(403).json({
        error: 'Administrator membatasi hak publikasi berita untuk Editor. Simpan berita sebagai Draft.',
      });
      return;
    }

    let finalSlug = slugifyTitle(parsed.data.slug || parsed.data.title);
    if (!finalSlug) finalSlug = `berita-${id}`;
    const conflict = await db
      .select({ id: newsArticles.id })
      .from(newsArticles)
      .where(and(eq(newsArticles.slug, finalSlug), ne(newsArticles.id, id)))
      .limit(1);
    if (conflict.length > 0) {
      finalSlug = `${finalSlug}-${id}`;
    }

    const [updated] = await db
      .update(newsArticles)
      .set({
        ...parsed.data,
        status: requestedStatus,
        slug: finalSlug,
        contentHtml: sanitizeRichTextHtml(parsed.data.contentHtml),
        seoTitle: parsed.data.seoTitle || `${parsed.data.title} | Golden Gemilang Rent Car`,
        seoDescription: parsed.data.seoDescription || parsed.data.excerpt,
        updatedAt: new Date(),
      })
      .where(eq(newsArticles.id, id))
      .returning();

    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: resolveNewsActivityAction(previousStatus, requestedStatus, false),
      entityType: 'Berita',
      entityTitle: updated.title,
      changedData: summarizeChangedFields(
        { title: before.title, category: before.category, status: previousStatus },
        { title: updated.title, category: updated.category, status: requestedStatus }
      ),
    });
    res.json({ article: { ...updated, status: normalizeNewsStatus(updated.status) } });
  } catch (error) {
    console.error('PUT /api/admin/news/:id failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui berita.' });
  }
});

app.delete('/api/admin/news/:id', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID berita tidak valid.' });
    return;
  }
  try {
    const [deleted] = await db
      .delete(newsArticles)
      .where(eq(newsArticles.id, id))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: 'Berita tidak ditemukan.' });
      return;
    }
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menghapus',
      entityType: 'Berita',
      entityTitle: deleted.title,
    });
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/news/:id failed:', error);
    res.status(500).json({ error: 'Gagal menghapus berita.' });
  }
});

// ---------- ADMIN GA4 SETTINGS (Administrator Only) & ANALYTICS (All Admin Members Read-Only) ----------
app.get('/api/admin/ga-settings', requireAdministrator, async (_req, res) => {
  try {
    await ensureDatabaseSeeded();
    const [row] = await db
      .select({
        gaMeasurementId: siteSettings.gaMeasurementId,
        gaPropertyId: siteSettings.gaPropertyId,
        gaLastSyncedAt: siteSettings.gaLastSyncedAt,
      })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);

    const measurementId = row?.gaMeasurementId || process.env['GA4_MEASUREMENT_ID']?.trim() || '';
    const propertyId = row?.gaPropertyId || process.env['GA4_PROPERTY_ID']?.trim() || '';
    const hasCreds = hasGa4ServiceAccountCredentials();

    let status: 'connected' | 'missing_config' | 'missing_credentials' | 'error' = 'missing_config';
    let statusMessage = 'Isi Measurement ID dan Property ID GA4 untuk mulai menghubungkan data.';
    if (!propertyId && !measurementId) {
      status = 'missing_config';
      statusMessage = 'GA4 Measurement ID dan Property ID belum diatur.';
    } else if (!propertyId) {
      status = 'missing_config';
      statusMessage = 'GA4 Property ID belum diatur. Laporan dashboard membutuhkan Property ID numerik.';
    } else if (!hasCreds) {
      status = 'missing_credentials';
      statusMessage =
        'Kredensial service account read-only (GA4_CLIENT_EMAIL & GA4_PRIVATE_KEY) belum diatur pada environment server.';
    } else {
      status = 'connected';
      statusMessage = 'Terkonfigurasi. Laporan ditarik langsung dari Google Analytics 4 Data API.';
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      settings: {
        measurementId,
        propertyId,
        hasServiceAccountCredentials: hasCreds,
        status,
        statusMessage,
        lastSyncedAt: row?.gaLastSyncedAt ? row.gaLastSyncedAt.toISOString() : null,
      },
    });
  } catch (error) {
    console.error('GET /api/admin/ga-settings failed:', error);
    res.status(500).json({ error: 'Gagal memuat konfigurasi Google Analytics.' });
  }
});

app.put('/api/admin/ga-settings', requireAdministrator, async (req: AuthRequest, res) => {
  const parsed = gaSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Konfigurasi GA4 tidak valid.',
    });
    return;
  }
  try {
    await ensureDatabaseSeeded();
    const measurementId = parsed.data.measurementId.toUpperCase();
    const propertyId = parsed.data.propertyId;
    await db
      .update(siteSettings)
      .set({
        gaMeasurementId: measurementId,
        gaPropertyId: propertyId,
        updatedAt: new Date(),
      })
      .where(eq(siteSettings.id, 1));
    clearGa4Cache();

    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Mengubah konfigurasi',
      entityType: 'Integrasi GA4',
      entityTitle: measurementId || propertyId || 'Konfigurasi dikosongkan',
      changedData: JSON.stringify({ measurementId, propertyId }),
    });

    res.json({
      success: true,
      measurementId,
      propertyId,
      hasServiceAccountCredentials: hasGa4ServiceAccountCredentials(),
    });
  } catch (error) {
    console.error('PUT /api/admin/ga-settings failed:', error);
    res.status(500).json({ error: 'Gagal menyimpan konfigurasi Google Analytics.' });
  }
});

app.get('/api/admin/analytics/overview', requireAnyAdminMember, async (req, res) => {
  const range = resolveGaDateRange(
    typeof req.query['preset'] === 'string' ? req.query['preset'] : '30d',
    typeof req.query['startDate'] === 'string' ? req.query['startDate'] : undefined,
    typeof req.query['endDate'] === 'string' ? req.query['endDate'] : undefined
  );
  try {
    await ensureDatabaseSeeded();
    const [row] = await db
      .select({ gaPropertyId: siteSettings.gaPropertyId })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    const propertyId = row?.gaPropertyId || process.env['GA4_PROPERTY_ID']?.trim() || '';
    if (!propertyId || !hasGa4ServiceAccountCredentials()) {
      res.setHeader('Cache-Control', 'no-store');
      res.json(
        emptyGa4Overview(
          range,
          !propertyId
            ? 'GA4 Property ID belum dikonfigurasi oleh Administrator.'
            : 'Kredensial service account GA4 (GA4_CLIENT_EMAIL & GA4_PRIVATE_KEY) belum diatur di environment server.'
        )
      );
      return;
    }

    const payload = await fetchGa4Overview(propertyId, range);
    if (!payload.cached) {
      await db
        .update(siteSettings)
        .set({ gaLastSyncedAt: new Date() })
        .where(eq(siteSettings.id, 1));
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json(payload);
  } catch (error) {
    console.error('GET /api/admin/analytics/overview failed:', error);
    res.status(502).json(
      emptyGa4Overview(
        range,
        error instanceof Error ? error.message : 'Gagal menarik laporan dari GA4 Data API.'
      )
    );
  }
});

app.get('/api/admin/analytics/conversions', requireAnyAdminMember, async (req, res) => {
  const range = resolveGaDateRange(
    typeof req.query['preset'] === 'string' ? req.query['preset'] : '30d',
    typeof req.query['startDate'] === 'string' ? req.query['startDate'] : undefined,
    typeof req.query['endDate'] === 'string' ? req.query['endDate'] : undefined
  );
  try {
    await ensureDatabaseSeeded();
    const [row] = await db
      .select({ gaPropertyId: siteSettings.gaPropertyId })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    const propertyId = row?.gaPropertyId || process.env['GA4_PROPERTY_ID']?.trim() || '';
    if (!propertyId || !hasGa4ServiceAccountCredentials()) {
      res.setHeader('Cache-Control', 'no-store');
      res.json(
        emptyGa4Conversions(
          range,
          !propertyId
            ? 'GA4 Property ID belum dikonfigurasi.'
            : 'Kredensial service account GA4 belum diatur di environment server.'
        )
      );
      return;
    }

    const payload = await fetchGa4Conversions(propertyId, range);
    res.setHeader('Cache-Control', 'no-store');
    res.json(payload);
  } catch (error) {
    console.error('GET /api/admin/analytics/conversions failed:', error);
    res.status(502).json(
      emptyGa4Conversions(
        range,
        error instanceof Error ? error.message : 'Gagal menarik data konversi dari GA4.'
      )
    );
  }
});

app.get('/api/admin/analytics/realtime', requireAnyAdminMember, async (_req, res) => {
  try {
    await ensureDatabaseSeeded();
    const [row] = await db
      .select({ gaPropertyId: siteSettings.gaPropertyId })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    const propertyId = row?.gaPropertyId || process.env['GA4_PROPERTY_ID']?.trim() || '';
    if (!propertyId || !hasGa4ServiceAccountCredentials()) {
      res.setHeader('Cache-Control', 'no-store');
      res.json(
        emptyGa4Realtime(
          !propertyId
            ? 'GA4 Property ID belum dikonfigurasi.'
            : 'Kredensial service account GA4 belum diatur di environment server.'
        )
      );
      return;
    }

    const payload = await fetchGa4Realtime(propertyId);
    res.setHeader('Cache-Control', 'no-store');
    res.json(payload);
  } catch (error) {
    console.error('GET /api/admin/analytics/realtime failed:', error);
    res.status(502).json(
      emptyGa4Realtime(
        error instanceof Error ? error.message : 'Gagal menarik data realtime dari GA4.'
      )
    );
  }
});

// ---------- ADMIN CONTACT MESSAGES (INBOX) ----------
app.get('/api/admin/messages', requireEditorOrAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt), desc(contactMessages.id));
    res.json({
      emailNotificationConfigured: isSmtpConfigured(),
      messages: rows.map((m) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('GET /api/admin/messages failed:', error);
    res.status(500).json({ error: 'Gagal memuat pesan masuk.' });
  }
});

app.patch('/api/admin/messages/:id/read', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID pesan tidak valid.' });
    return;
  }
  const isRead = req.body?.isRead !== false;
  try {
    const [updated] = await db
      .update(contactMessages)
      .set({ isRead })
      .where(eq(contactMessages.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Pesan tidak ditemukan.' });
      return;
    }
    res.json({ message: { ...updated, createdAt: updated.createdAt.toISOString() } });
  } catch (error) {
    console.error('PATCH /api/admin/messages/:id/read failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui status pesan.' });
  }
});

app.delete('/api/admin/messages/:id', requireEditorOrAdmin, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID pesan tidak valid.' });
    return;
  }
  try {
    const [deleted] = await db
      .delete(contactMessages)
      .where(eq(contactMessages.id, id))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: 'Pesan tidak ditemukan.' });
      return;
    }
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menghapus',
      entityType: 'Pesan',
      entityTitle: deleted.senderName,
    });
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/messages/:id failed:', error);
    res.status(500).json({ error: 'Gagal menghapus pesan.' });
  }
});

// ---------- ADMIN MANAGEMENT & PASSWORD RESET REQUESTS (Administrator Only) ----------
const PROTECTED_OWNER_EMAIL = 'reyhan.lutzow@gmail.com';

function mapAdminUserResponse(u: typeof users.$inferSelect) {
  return {
    id: u.id,
    uid: u.uid,
    email: u.email,
    username: u.username ?? null,
    hasPassword: Boolean(u.passwordHash),
    name: u.name,
    role: normalizeRole(u.role) as AppRole,
    isActive: u.isActive !== false,
    isPending: u.uid.startsWith('pending:'),
    lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
    createdAt: u.createdAt.toISOString(),
  };
}

async function countActiveAdministrators(): Promise<number> {
  const all = await db.select({ role: users.role, isActive: users.isActive }).from(users);
  return all.filter((u) => normalizeRole(u.role) === 'administrator' && u.isActive !== false).length;
}

app.get('/api/admin/users', requireAdministrator, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(users)
      .orderBy(asc(users.role), asc(users.email));
    res.json({
      users: rows.map(mapAdminUserResponse),
    });
  } catch (error) {
    console.error('GET /api/admin/users failed:', error);
    res.status(500).json({ error: 'Gagal memuat daftar akun pengguna.' });
  }
});

app.post('/api/admin/users', requireAdministrator, async (req: AuthRequest, res) => {
  const parsed = inviteAdminSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data akun tidak valid.' });
    return;
  }

  try {
    if (parsed.data.authMethod === 'password') {
      const username = parsed.data.username!.toLowerCase();
      const existingUsername = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.username, username))
        .limit(1);
      if (existingUsername.length > 0) {
        res.status(409).json({ error: 'Username sudah digunakan oleh akun lain.' });
        return;
      }
      const passwordHash = await hashPassword(parsed.data.password!);
      const fallbackEmail = parsed.data.email || `${username}@local.gg`;
      const [created] = await db
        .insert(users)
        .values({
          uid: `local:${username}:${crypto.randomUUID()}`,
          email: fallbackEmail,
          username,
          passwordHash,
          name: parsed.data.name,
          role: parsed.data.role,
          isActive: parsed.data.isActive !== false,
        })
        .returning();

      await logAdminActivity({
        userId: req.dbUser!.id,
        actorName: req.dbUser!.name,
        actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
        action: 'Menambahkan user',
        entityType: 'Admin Management',
        entityTitle: `@${username} (${parsed.data.role})`,
        changedData: JSON.stringify({ role: parsed.data.role, isActive: created.isActive }),
      });

      res.status(201).json({ user: mapAdminUserResponse(created) });
      return;
    }

    const email = parsed.data.email!.toLowerCase();
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      if (existing[0].id === req.dbUser!.id && normalizeRole(existing[0].role) !== parsed.data.role) {
        res.status(400).json({ error: 'Anda tidak dapat mengubah peran akun Anda sendiri.' });
        return;
      }
      const [updated] = await db
        .update(users)
        .set({
          name: parsed.data.name || existing[0].name,
          role: parsed.data.role,
          isActive: parsed.data.isActive !== false,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existing[0].id))
        .returning();
      await logAdminActivity({
        userId: req.dbUser!.id,
        actorName: req.dbUser!.name,
        actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
        action: 'Mengubah user',
        entityType: 'Admin Management',
        entityTitle: updated.email,
        changedData: JSON.stringify({ role: updated.role, isActive: updated.isActive }),
      });
      res.json({ user: mapAdminUserResponse(updated) });
      return;
    }

    const [created] = await db
      .insert(users)
      .values({
        uid: `pending:${email}`,
        email,
        name: parsed.data.name,
        role: parsed.data.role,
        isActive: parsed.data.isActive !== false,
      })
      .returning();

    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menambahkan user',
      entityType: 'Admin Management',
      entityTitle: `${created.email} (${created.role})`,
      changedData: JSON.stringify({ role: created.role, isActive: created.isActive }),
    });

    res.status(201).json({ user: mapAdminUserResponse(created) });
  } catch (error) {
    console.error('POST /api/admin/users failed:', error);
    res.status(500).json({ error: 'Gagal mendaftarkan akun pengguna.' });
  }
});

app.put('/api/admin/users/:id', requireAdministrator, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID akun tidak valid.' });
    return;
  }
  const parsed = updateAdminUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data akun tidak valid.' });
    return;
  }
  try {
    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) {
      res.status(404).json({ error: 'Akun tidak ditemukan.' });
      return;
    }
    const currentRole = normalizeRole(target.role);
    const nextRole = parsed.data.role ?? currentRole;
    const nextIsActive = parsed.data.isActive ?? target.isActive;

    const ownRoleCheck = canChangeOwnRole(req.dbUser!.id, target.id, currentRole, nextRole);
    if (!ownRoleCheck.allowed) {
      res.status(400).json({ error: ownRoleCheck.error });
      return;
    }

    const activeAdminCount = await countActiveAdministrators();
    const lastAdminCheck = canDisableOrDemoteLastAdmin({
      activeAdminCount,
      targetCurrentRole: currentRole,
      targetCurrentIsActive: target.isActive !== false,
      nextRole,
      nextIsActive,
    });
    if (!lastAdminCheck.allowed) {
      res.status(400).json({ error: lastAdminCheck.error });
      return;
    }

    if (parsed.data.username && parsed.data.username !== target.username) {
      const clash = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.username, parsed.data.username), ne(users.id, id)))
        .limit(1);
      if (clash.length > 0) {
        res.status(409).json({ error: 'Username sudah digunakan oleh akun lain.' });
        return;
      }
    }

    const [updated] = await db
      .update(users)
      .set({
        name: parsed.data.name ?? target.name,
        email: parsed.data.email ?? target.email,
        username: parsed.data.username ?? target.username,
        role: nextRole,
        isActive: nextIsActive,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();

    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: currentRole !== nextRole ? 'Mengubah peran' : 'Mengubah user',
      entityType: 'Admin Management',
      entityTitle: updated.username ? `@${updated.username}` : updated.email,
      changedData: summarizeChangedFields(
        { name: target.name, email: target.email, username: target.username, role: currentRole, isActive: target.isActive },
        { name: updated.name, email: updated.email, username: updated.username, role: nextRole, isActive: updated.isActive }
      ),
    });

    res.json({ user: mapAdminUserResponse(updated) });
  } catch (error) {
    console.error('PUT /api/admin/users/:id failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui akun pengguna.' });
  }
});

app.patch('/api/admin/users/:id/status', requireAdministrator, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID akun tidak valid.' });
    return;
  }
  const parsed = statusUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Status akun tidak valid.' });
    return;
  }
  try {
    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) {
      res.status(404).json({ error: 'Akun tidak ditemukan.' });
      return;
    }
    if (target.id === req.dbUser!.id && !parsed.data.isActive) {
      res.status(400).json({ error: 'Anda tidak dapat menonaktifkan akun Anda sendiri.' });
      return;
    }
    const activeAdminCount = await countActiveAdministrators();
    const lastAdminCheck = canDisableOrDemoteLastAdmin({
      activeAdminCount,
      targetCurrentRole: normalizeRole(target.role),
      targetCurrentIsActive: target.isActive !== false,
      nextIsActive: parsed.data.isActive,
    });
    if (!lastAdminCheck.allowed) {
      res.status(400).json({ error: lastAdminCheck.error });
      return;
    }
    const [updated] = await db
      .update(users)
      .set({ isActive: parsed.data.isActive, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: parsed.data.isActive ? 'Mengaktifkan user' : 'Menonaktifkan user',
      entityType: 'Admin Management',
      entityTitle: updated.username ? `@${updated.username}` : updated.email,
      changedData: JSON.stringify({ isActive: updated.isActive }),
    });
    res.json({ user: mapAdminUserResponse(updated) });
  } catch (error) {
    console.error('PATCH /api/admin/users/:id/status failed:', error);
    res.status(500).json({ error: 'Gagal mengubah status akun.' });
  }
});

app.patch('/api/admin/users/:id/password', requireAdministrator, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID akun tidak valid.' });
    return;
  }
  const parsed = setPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Password baru minimal 8 karakter.' });
    return;
  }
  try {
    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) {
      res.status(404).json({ error: 'Akun tidak ditemukan.' });
      return;
    }
    const passwordHash = await hashPassword(parsed.data.newPassword);
    const [updated] = await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();

    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Mereset password',
      entityType: 'Admin Management',
      entityTitle: updated.username ? `@${updated.username}` : updated.email,
    });

    res.json({ user: mapAdminUserResponse(updated) });
  } catch (error) {
    console.error('PATCH /api/admin/users/:id/password failed:', error);
    res.status(500).json({ error: 'Gagal memperbarui password akun.' });
  }
});

app.patch('/api/admin/users/:id/role', requireAdministrator, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID akun tidak valid.' });
    return;
  }
  const parsed = roleUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Peran tidak valid. Pilih Administrator, Editor, atau Viewer.' });
    return;
  }
  try {
    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) {
      res.status(404).json({ error: 'Akun tidak ditemukan.' });
      return;
    }
    const currentRole = normalizeRole(target.role);
    const ownRoleCheck = canChangeOwnRole(req.dbUser!.id, target.id, currentRole, parsed.data.role);
    if (!ownRoleCheck.allowed) {
      res.status(400).json({ error: ownRoleCheck.error });
      return;
    }
    const activeAdminCount = await countActiveAdministrators();
    const lastAdminCheck = canDisableOrDemoteLastAdmin({
      activeAdminCount,
      targetCurrentRole: currentRole,
      targetCurrentIsActive: target.isActive !== false,
      nextRole: parsed.data.role,
    });
    if (!lastAdminCheck.allowed) {
      res.status(400).json({ error: lastAdminCheck.error });
      return;
    }
    const [updated] = await db
      .update(users)
      .set({ role: parsed.data.role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Mengubah peran',
      entityType: 'Admin Management',
      entityTitle: `${updated.username ? `@${updated.username}` : updated.email} (${updated.role})`,
      changedData: JSON.stringify({ role: { from: currentRole, to: parsed.data.role } }),
    });
    res.json({ user: mapAdminUserResponse(updated) });
  } catch (error) {
    console.error('PATCH /api/admin/users/:id/role failed:', error);
    res.status(500).json({ error: 'Gagal mengubah peran akun.' });
  }
});

app.delete('/api/admin/users/:id', requireAdministrator, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID akun tidak valid.' });
    return;
  }
  try {
    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) {
      res.status(404).json({ error: 'Akun tidak ditemukan.' });
      return;
    }
    if (target.id === req.dbUser!.id) {
      res.status(400).json({ error: 'Anda tidak dapat menghapus akun yang sedang digunakan.' });
      return;
    }
    const activeAdminCount = await countActiveAdministrators();
    const lastAdminCheck = canDisableOrDemoteLastAdmin({
      activeAdminCount,
      targetCurrentRole: normalizeRole(target.role),
      targetCurrentIsActive: target.isActive !== false,
      isDelete: true,
    });
    if (!lastAdminCheck.allowed) {
      res.status(400).json({ error: lastAdminCheck.error });
      return;
    }
    const [deleted] = await db.delete(users).where(eq(users.id, id)).returning();
    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: 'Menghapus user',
      entityType: 'Admin Management',
      entityTitle: deleted.username ? `@${deleted.username}` : deleted.email,
    });
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/users/:id failed:', error);
    res.status(500).json({ error: 'Gagal menghapus akun.' });
  }
});

// ---------- PASSWORD RESET REQUESTS (Administrator Only) ----------
app.get('/api/admin/password-resets', requireAdministrator, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(passwordResetRequests)
      .orderBy(desc(passwordResetRequests.createdAt), desc(passwordResetRequests.id));
    res.json({
      requests: rows.map((r) => ({
        id: r.id,
        userId: r.userId,
        identifier: r.identifier,
        requesterName: r.requesterName,
        note: r.note,
        status: r.status as 'pending' | 'resolved' | 'rejected',
        resolvedBy: r.resolvedBy,
        resolvedAt: r.resolvedAt ? r.resolvedAt.toISOString() : null,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('GET /api/admin/password-resets failed:', error);
    res.status(500).json({ error: 'Gagal memuat permintaan reset password.' });
  }
});

app.post('/api/admin/password-resets/:id/resolve', requireAdministrator, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'ID permintaan tidak valid.' });
    return;
  }
  const parsed = resolveResetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data tidak valid.' });
    return;
  }

  try {
    const [requestRow] = await db
      .select()
      .from(passwordResetRequests)
      .where(eq(passwordResetRequests.id, id))
      .limit(1);
    if (!requestRow) {
      res.status(404).json({ error: 'Permintaan reset tidak ditemukan.' });
      return;
    }

    if (parsed.data.action === 'resolve') {
      if (!parsed.data.newPassword || parsed.data.newPassword.length < 8) {
        res.status(400).json({ error: 'Password baru minimal 8 karakter untuk menyetujui reset.' });
        return;
      }
      const passwordHash = await hashPassword(parsed.data.newPassword);
      await db
        .update(users)
        .set({ passwordHash, updatedAt: new Date() })
        .where(eq(users.id, requestRow.userId));
    }

    const nextStatus = parsed.data.action === 'resolve' ? 'resolved' : 'rejected';
    const [updated] = await db
      .update(passwordResetRequests)
      .set({
        status: nextStatus,
        resolvedBy: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
        resolvedAt: new Date(),
      })
      .where(eq(passwordResetRequests.id, id))
      .returning();

    await logAdminActivity({
      userId: req.dbUser!.id,
      actorName: req.dbUser!.name,
      actorEmail: req.dbUser!.username ? `@${req.dbUser!.username}` : req.dbUser!.email,
      action: nextStatus === 'resolved' ? 'Mereset password' : 'Menolak reset password',
      entityType: 'Admin Management',
      entityTitle: requestRow.identifier,
    });

    res.json({
      request: {
        ...updated,
        resolvedAt: updated.resolvedAt ? updated.resolvedAt.toISOString() : null,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('POST /api/admin/password-resets/:id/resolve failed:', error);
    res.status(500).json({ error: 'Gagal memproses permintaan reset password.' });
  }
});

async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      '/src/assets/images',
      express.static(path.resolve('src/assets/images'), { maxAge: '7d' })
    );
    const distDir = path.resolve('dist');
    app.use(express.static(distDir, { maxAge: '7d', index: false }));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Golden Gemilang Rent Car server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
