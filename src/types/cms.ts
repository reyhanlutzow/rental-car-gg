export interface SiteAdvantage {
  title: string;
  description: string;
}

export interface SiteStat {
  id: string;
  value: string;
  label: string;
  note?: string;
}

export interface OperatingHour {
  days: string;
  hours: string;
}

export interface SiteSettingsDTO {
  id: number;
  brandName: string;
  legalName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  profileImageUrl: string;
  profileAbout: string;
  profileVision: string;
  profileMissions: string[];
  profileCommitment: string;
  profileAdvantages: SiteAdvantage[];
  profileExperience: string;
  stats: SiteStat[];
  officeAddress: string;
  garageAddress: string;
  cityProvince: string;
  postalCode: string;
  phoneDisplay: string;
  phoneDial: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  email: string;
  operatingHours: OperatingHour[];
  mapLat: number;
  mapLng: number;
  mapEmbedUrl: string;
  googleMapsDirectionsUrl: string;
  googleMapsReviewsUrl?: string;
  googleMapsPlaceId?: string;
  gaMeasurementId?: string;
  instagramUrl: string;
  instagramHandle: string;
  tiktokUrl: string;
  tiktokHandle: string;
  facebookUrl: string;
  linkedinUrl: string;
  seoTitle: string;
  seoDescription: string;
  footerDescription: string;
  copyrightText: string;
  editorCanPublishNews?: boolean;
  aiChatEnabled?: boolean;
  aiAssistantName?: string;
  aiWelcomeMessage?: string;
  aiCustomInstructions?: string;
  updatedAt?: string;
}

export interface VehicleDTO {
  id: number;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceDTO {
  id: number;
  title: string;
  iconName: string;
  imageUrl: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ClientDTO {
  id: number;
  companyName: string;
  logoUrl: string;
  monogram: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReviewDTO {
  id: number;
  customerName: string;
  customerRole: string;
  avatarUrl: string;
  rating: number;
  reviewText: string;
  reviewDate: string;
  isVisible: boolean;
  isSamplePlaceholder: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface NewsArticleDTO {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  contentHtml: string;
  thumbnailUrl: string;
  authorName: string;
  publishedAt: string;
  status: 'draft' | 'published' | 'archived';
  seoTitle: string;
  seoDescription: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ActivityLogDTO {
  id: number;
  userId?: number | null;
  actorName?: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityTitle: string;
  changedData?: string;
  createdAt: string;
}

export interface PublicSitePayload {
  settings: SiteSettingsDTO;
  vehicles: VehicleDTO[];
  services: ServiceDTO[];
  clients: ClientDTO[];
  reviews: ReviewDTO[];
  news: NewsArticleDTO[];
}

export interface ContactMessageDTO {
  id: number;
  senderName: string;
  senderContact: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export type AdminRole = 'administrator' | 'editor' | 'viewer';

export interface AdminUserDTO {
  id: number;
  uid: string;
  email: string;
  username: string | null;
  hasPassword: boolean;
  name: string;
  role: AdminRole;
  isActive: boolean;
  isPending: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AiChatSettingsDTO {
  aiChatEnabled: boolean;
  aiAssistantName: string;
  aiWelcomeMessage: string;
  aiCustomInstructions: string;
  geminiKeyConfigured: boolean;
}

export interface PasswordResetRequestDTO {
  id: number;
  userId: number;
  identifier: string;
  requesterName: string;
  note: string;
  status: 'pending' | 'resolved' | 'rejected';
  resolvedBy: string;
  resolvedAt: string | null;
  createdAt: string;
}

export interface AdminOverviewDTO {
  totalVehicles: number;
  activeVehicles: number;
  totalNews: number;
  publishedNews: number;
  totalClients: number;
  totalReviews: number;
  totalServices: number;
  unreadMessages: number;
  pendingPasswordResets: number;
  recentActivities: ActivityLogDTO[];
}

export interface GoogleMapsReviewItem {
  authorName: string;
  authorUri: string;
  authorPhotoUri: string;
  rating: number;
  text: string;
  relativeTime: string;
  publishTime: string;
  googleMapsUri: string;
}

export interface GoogleMapsReviewsPayload {
  available: boolean;
  configured: boolean;
  quotaExceeded?: boolean;
  reason?: string;
  placeName?: string;
  rating?: number | null;
  userRatingCount?: number;
  reviewsUrl: string;
  writeReviewUrl?: string;
  reviews: GoogleMapsReviewItem[];
  fetchedAt?: string;
}

export type Ga4DatePreset = 'today' | 'yesterday' | '7d' | '28d' | '30d' | '90d' | 'custom';

export interface Ga4SettingsDTO {
  measurementId: string;
  propertyId: string;
  hasServiceAccountCredentials: boolean;
  status: 'connected' | 'missing_config' | 'missing_credentials' | 'error';
  statusMessage: string;
  lastSyncedAt: string | null;
}

export interface Ga4OverviewPayload {
  configured: boolean;
  dataSource: 'Google Analytics 4 Data API';
  propertyId?: string;
  range: { preset: Ga4DatePreset; startDate: string; endDate: string };
  fetchedAt: string;
  cached?: boolean;
  error?: string;
  summary: {
    totalUsers: number;
    activeUsers: number;
    newUsers: number;
    sessions: number;
    pageViews: number;
    engagementRate: number;
    avgEngagementDurationSec: number;
  };
  dailyTrend: Array<{
    date: string;
    label: string;
    activeUsers: number;
    pageViews: number;
    sessions: number;
  }>;
  trafficSources: Array<{
    channel: string;
    sessions: number;
    users: number;
  }>;
  deviceCategories: Array<{
    device: string;
    users: number;
    sessions: number;
  }>;
  geoDistribution: Array<{
    country: string;
    city: string;
    users: number;
    sessions: number;
  }>;
  topLandingPages: Array<{
    pagePath: string;
    sessions: number;
    users: number;
  }>;
  topPages: Array<{
    pagePath: string;
    pageTitle: string;
    pageViews: number;
    users: number;
  }>;
}

export interface Ga4ConversionsPayload {
  configured: boolean;
  dataSource: 'Google Analytics 4 Data API';
  range: { preset: Ga4DatePreset; startDate: string; endDate: string };
  fetchedAt: string;
  cached?: boolean;
  error?: string;
  totals: {
    sessions: number;
    clickWhatsapp: number;
    clickPhone: number;
    viewVehicle: number;
    clickVehicle: number;
    generateLead: number;
    aiChatStart: number;
    aiChatWhatsapp: number;
    leadConversionRate: number;
    inquiryInteractionRate: number;
  };
  events: Array<{
    eventName: string;
    eventCount: number;
    users: number;
  }>;
  topVehicles: Array<{
    vehicleName: string;
    views: number;
    clicks: number;
  }>;
}

export interface Ga4RealtimePayload {
  configured: boolean;
  dataSource: 'Google Analytics 4 Realtime API';
  fetchedAt: string;
  cached?: boolean;
  error?: string;
  activeUsers: number;
  byDevice: Array<{ device: string; activeUsers: number }>;
  topActivePages: Array<{ pageTitle: string; activeUsers: number }>;
  trafficSources: Array<{ source: string; activeUsers: number }>;
}
