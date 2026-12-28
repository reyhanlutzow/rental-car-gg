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
  status: 'draft' | 'published';
  seoTitle: string;
  seoDescription: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ActivityLogDTO {
  id: number;
  actorEmail: string;
  action: string;
  entityType: string;
  entityTitle: string;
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

export type AdminRole = 'super_admin' | 'admin' | 'viewer';

export interface AdminUserDTO {
  id: number;
  uid: string;
  email: string;
  username: string | null;
  hasPassword: boolean;
  name: string;
  role: AdminRole;
  isPending: boolean;
  createdAt: string;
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
