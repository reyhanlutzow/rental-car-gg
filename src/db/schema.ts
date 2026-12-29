import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  username: text('username').unique(),
  passwordHash: text('password_hash'),
  name: text('name').notNull().default(''),
  role: text('role').notNull().default('viewer'), // 'administrator' | 'editor' | 'viewer'
  isActive: boolean('is_active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: integer('id').primaryKey().default(1),
  brandName: text('brand_name').notNull().default('Golden Gemilang Rent Car'),
  legalName: text('legal_name').notNull().default('PT. Golden Gemilang Transindo'),
  tagline: text('tagline').notNull().default('Drive in Elegance'),
  logoUrl: text('logo_url').notNull().default('/assets/aistudio/Logo_5592afad.jpg'),
  faviconUrl: text('favicon_url').notNull().default('/assets/aistudio/Logo_5592afad.jpg'),

  heroHeadline: text('hero_headline').notNull(),
  heroSubheadline: text('hero_subheadline').notNull(),
  heroImageUrl: text('hero_image_url').notNull(),
  heroPrimaryCta: text('hero_primary_cta').notNull().default('Lihat Armada'),
  heroSecondaryCta: text('hero_secondary_cta').notNull().default('Hubungi Kami'),

  profileImageUrl: text('profile_image_url').notNull(),
  profileAbout: text('profile_about').notNull(),
  profileVision: text('profile_vision').notNull(),
  profileMissionsJson: text('profile_missions_json').notNull(),
  profileCommitment: text('profile_commitment').notNull(),
  profileAdvantagesJson: text('profile_advantages_json').notNull(),
  profileExperience: text('profile_experience').notNull(),
  statsJson: text('stats_json').notNull(),

  officeAddress: text('office_address').notNull(),
  garageAddress: text('garage_address').notNull().default(''),
  cityProvince: text('city_province').notNull(),
  postalCode: text('postal_code').notNull().default('17511'),
  phoneDisplay: text('phone_display').notNull(),
  phoneDial: text('phone_dial').notNull(),
  whatsappNumber: text('whatsapp_number').notNull(),
  whatsappDisplay: text('whatsapp_display').notNull(),
  email: text('email').notNull(),
  operatingHoursJson: text('operating_hours_json').notNull(),
  mapLat: doublePrecision('map_lat').notNull().default(-6.2145),
  mapLng: doublePrecision('map_lng').notNull().default(107.0625),
  mapEmbedUrl: text('map_embed_url').notNull(),
  googleMapsDirectionsUrl: text('google_maps_directions_url').notNull(),
  googleMapsReviewsUrl: text('google_maps_reviews_url')
    .notNull()
    .default('https://share.google/yWnOZdo3DbFE8NlFh'),
  googleMapsPlaceId: text('google_maps_place_id').notNull().default(''),

  gaMeasurementId: text('ga_measurement_id').notNull().default(''),
  gaPropertyId: text('ga_property_id').notNull().default(''),
  gaLastSyncedAt: timestamp('ga_last_synced_at'),

  instagramUrl: text('instagram_url').notNull().default(''),
  instagramHandle: text('instagram_handle').notNull().default(''),
  tiktokUrl: text('tiktok_url').notNull().default(''),
  tiktokHandle: text('tiktok_handle').notNull().default(''),
  facebookUrl: text('facebook_url').notNull().default(''),
  linkedinUrl: text('linkedin_url').notNull().default(''),

  seoTitle: text('seo_title').notNull(),
  seoDescription: text('seo_description').notNull(),
  footerDescription: text('footer_description').notNull(),
  copyrightText: text('copyright_text').notNull(),

  editorCanPublishNews: boolean('editor_can_publish_news').notNull().default(true),
  aiChatEnabled: boolean('ai_chat_enabled').notNull().default(true),
  aiAssistantName: text('ai_assistant_name').notNull().default('GG Agent'),
  aiWelcomeMessage: text('ai_welcome_message').notNull().default(''),
  aiCustomInstructions: text('ai_custom_instructions').notNull().default(''),

  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const vehicles = pgTable('vehicles', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull().default(''),
  imageUrl: text('image_url').notNull(),
  displayOrder: integer('display_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  iconName: text('icon_name').notNull().default('Car'),
  imageUrl: text('image_url').notNull().default(''),
  description: text('description').notNull(),
  displayOrder: integer('display_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const clients = pgTable('clients', {
  id: serial('id').primaryKey(),
  companyName: text('company_name').notNull(),
  logoUrl: text('logo_url').notNull().default(''),
  monogram: text('monogram').notNull().default('CL'),
  description: text('description').notNull().default(''),
  displayOrder: integer('display_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  customerName: text('customer_name').notNull(),
  customerRole: text('customer_role').notNull().default(''),
  avatarUrl: text('avatar_url').notNull().default(''),
  rating: integer('rating').notNull().default(5),
  reviewText: text('review_text').notNull(),
  reviewDate: text('review_date').notNull(),
  isVisible: boolean('is_visible').notNull().default(true),
  isSamplePlaceholder: boolean('is_sample_placeholder').notNull().default(false),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const newsArticles = pgTable('news_articles', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  excerpt: text('excerpt').notNull(),
  contentHtml: text('content_html').notNull(),
  thumbnailUrl: text('thumbnail_url').notNull(),
  authorName: text('author_name').notNull().default('Tim Golden Gemilang'),
  publishedAt: text('published_at').notNull(),
  status: text('status').notNull().default('published'), // 'draft' | 'published' | 'archived'
  seoTitle: text('seo_title').notNull().default(''),
  seoDescription: text('seo_description').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const activityLogs = pgTable('activity_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id'),
  actorName: text('actor_name').notNull().default(''),
  actorEmail: text('actor_email').notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityTitle: text('entity_title').notNull(),
  changedData: text('changed_data').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const mediaAssets = pgTable('media_assets', {
  id: text('id').primaryKey(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  dataBase64: text('data_base64').notNull(),
  uploadedByEmail: text('uploaded_by_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  senderName: text('sender_name').notNull(),
  senderContact: text('sender_contact').notNull(),
  subject: text('subject').notNull().default(''),
  message: text('message').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const passwordResetRequests = pgTable('password_reset_requests', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  identifier: text('identifier').notNull(),
  requesterName: text('requester_name').notNull().default(''),
  note: text('note').notNull().default(''),
  status: text('status').notNull().default('pending'), // 'pending' | 'resolved' | 'rejected'
  resolvedBy: text('resolved_by').notNull().default(''),
  resolvedAt: timestamp('resolved_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
