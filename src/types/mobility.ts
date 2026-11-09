export type Language = 'id' | 'en';

export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'corporate-solutions'
  | 'personal-rental'
  | 'fleet'
  | 'vehicle-detail'
  | 'news'
  | 'partnership'
  | 'contact'
  | 'admin';

export type VehicleCategory =
  | 'City Car'
  | 'Hatchback'
  | 'Sedan'
  | 'MPV'
  | 'SUV'
  | 'Premium / Luxury'
  | 'Commercial Vehicle';

export type IndorentFleetCluster = 'MPV' | 'SUV' | 'Luxury' | 'EV' | 'Niaga';

export type TransmissionType = 'Automatic' | 'Manual';

export type FuelType = 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';

export type VehicleCatalogStatus = 'Available' | 'High Demand' | 'Corporate Priority';

export type UnitOperationalStatus = 'Active' | 'Standby' | 'Inspection';
export type UnitAvailabilityStatus = 'Available' | 'Reserved' | 'Unavailable';
export type UnitMaintenanceStatus = 'Optimal' | 'Scheduled Service' | 'In Maintenance';
export type UnitRentalStatus = 'Idle' | 'Rented (B2C)' | 'Assigned (B2B Contract)';

export interface RentalPackageOption {
  id: string;
  label: string;
  labelId?: string;
  durationLabel: string;
  pricePerPeriod: number;
  pricePerPeriodIdr?: number;
  currency: string;
  includesDriver: boolean;
  highlights: string[];
}

export interface VehicleSpecifications {
  engine: string;
  powerOutput: string;
  drivetrain: string;
  luggageCapacity: string;
  safetyFeatures: string[];
  cabinAmenities: string[];
  dimensions: string;
}

export interface VehicleModel {
  id: string;
  slug?: string;
  brand: string;
  model: string;
  year: number;
  category: VehicleCategory;
  indorentCluster?: IndorentFleetCluster;
  images: {
    url: string;
    caption: string;
  }[];
  transmission: TransmissionType;
  passengerCapacity: number;
  fuelType: FuelType;
  specifications: VehicleSpecifications;
  description: string;
  descriptionId?: string;
  narrativeParagraph2Id?: string;
  narrativeParagraph2En?: string;
  shortTaglineId?: string;
  shortTaglineEn?: string;
  suitableForId?: string[];
  suitableForEn?: string[];
  dailyBaseRate: number; // USD
  monthlyCorporateRate: number; // USD
  dailyRateIdr?: number; // IDR e.g. 850000
  monthlyRateIdr?: number; // IDR e.g. 14500000
  totalUnitsOverride?: number;
  availableUnitsOverride?: number;
  currency: string;
  rentalPackages: RentalPackageOption[];
  status: VehicleCatalogStatus;
  featured: boolean;
  idealFor: ('Corporate Fleet' | 'Executive Chauffeur' | 'Personal & Family' | 'Project Operations')[];
}

export interface VehicleUnit {
  unitId: string;
  modelId: string;
  licensePlateFull: string;
  operationalStatus: UnitOperationalStatus;
  availabilityStatus: UnitAvailabilityStatus;
  maintenanceStatus: UnitMaintenanceStatus;
  rentalStatus: UnitRentalStatus;
  assignedHub: string;
  odometerKm: number;
  nextServiceDate: string;
}

export interface ModelInventorySummary {
  modelId: string;
  totalUnits: number;
  availableUnits: number;
  rentedOrAssignedUnits: number;
  maintenanceUnits: number;
}

export interface NewsArticle {
  id: string;
  titleId: string;
  titleEn: string;
  category: 'Korporasi & Armada' | 'Inovasi & EV' | 'Tips Operasional' | 'Ekspansi Layanan';
  publishedAt: string;
  author: string;
  readTimeMinutes: number;
  imageUrl: string;
  excerptId: string;
  excerptEn: string;
  contentId: string;
  contentEn: string;
  featured?: boolean;
}

export interface VisitorDailyStat {
  dateLabel: string;
  visitors: number;
  pageViews: number;
  inquiries: number;
}

export interface VisitorLogEntry {
  id: string;
  timestamp: string;
  pageRoute: PageRoute;
  pageTitle: string;
  visitorSource: 'Pencarian Organik (Google)' | 'Akses Langsung' | 'Referral Korporat B2B' | 'Kampanye WhatsApp';
  deviceType: 'Desktop' | 'Mobile';
  cityLocation: string;
}

export interface ServiceOfficeLocation {
  id: string;
  roleId: 'Kantor Pusat' | 'Titik Layanan';
  roleEn: 'Head Office' | 'Service Point';
  city: string;
  regionGroup: 'Sumatera & Kepulauan' | 'Jawa & Bali' | 'Kalimantan' | 'Sulawesi';
  address: string;
  phone: string;
  email: string;
  lat: number;
  lng: number;
}

export type ServiceSubCategory =
  | 'lepas-kunci'
  | 'plus-driver'
  | 'bandara-wisata'
  | 'corporate-logistik';

export interface HeroStatItem {
  id: string;
  valueText: string;
  labelId: string;
  labelEn: string;
  accentColor: 'red' | 'white' | 'emerald';
  bindToLiveFleet?: boolean;
}

export interface ServiceItem {
  id: string;
  segment: 'corporate' | 'personal' | 'both';
  subCategory?: ServiceSubCategory;
  numberIndex: string;
  title: string;
  titleId?: string;
  shortDescription: string;
  shortDescriptionId?: string;
  fullDescription: string;
  fullDescriptionId?: string;
  targetCustomer: string;
  targetCustomerId?: string;
  benefits: string[];
  benefitsId?: string[];
  rentalOptions: string[];
  relevantCategories: VehicleCategory[];
  imageUrl: string;
  ctaLabel: string;
  ctaLabelId?: string;
  featuredOnHome: boolean;
}

export interface PartnerRecord {
  id: string;
  companyName: string;
  monogram: string;
  industryCategory:
    | 'Financial & Banking'
    | 'Energy & Infrastructure'
    | 'Technology & Telecommunications'
    | 'Hospitality & Aviation'
    | 'Manufacturing & Logistics';
  collaborationTitle: string;
  collaborationDescription: string;
  projectHighlight: string;
  fleetScaleSummary: string;
  engagementPeriod: string;
  isPlaceholderTemplate?: boolean;
}

export interface TestimonialRecord {
  id: string;
  clientDivision: string;
  industrySector: string;
  summaryStatement: string;
  fleetScope: string;
  verificationNote: string;
}

export interface CompanyAdvantage {
  id: string;
  index: string;
  title: string;
  titleId?: string;
  description: string;
  descriptionId?: string;
  metricHighlight: string;
  isEditablePlaceholder: boolean;
}

export interface RoadmapPhase {
  phaseNumber: string;
  title: string;
  status: 'Active in v1.0' | 'Architecture Ready (Phase 2)' | 'Schema Prepared (Phase 3)' | 'Roadmap Planned (Phase 4)';
  capabilities: string[];
}

export interface CompanyProfile {
  brandName: string;
  legalEntityNote: string;
  tagline: string;
  positioningStatement: string;
  overview: string;
  background: string;
  vision: string;
  missions: string[];
  coreValues: {
    code: string;
    title: string;
    description: string;
  }[];
  businessFocus: {
    segment: string;
    title: string;
    summary: string;
    deliverables: string[];
  }[];
  operationalCoverage: {
    region: string;
    hubCity: string;
    serviceScope: string;
    supportHours: string;
  }[];
  advantages: CompanyAdvantage[];
  roadmap: RoadmapPhase[];
}

export interface ContactInformation {
  headquartersName: string;
  streetAddress: string;
  officeAddressDetail?: string;
  garageAddressDetail?: string;
  districtCity: string;
  postalCode: string;
  country: string;
  businessEmail: string;
  fleetDeskEmail: string;
  phoneDisplay: string;
  phoneDial: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  adminContacts?: {
    label: string;
    phoneDisplay: string;
    whatsappNumber: string;
    type: string;
  }[];
  socialMedia?: {
    instagramHandle: string;
    instagramUrl: string;
    tiktokHandle: string;
    tiktokUrl: string;
  };
  operatingHours: {
    days: string;
    hours: string;
  }[];
  mapEmbedUrl: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface CorporateInquiryPayload {
  type: 'corporate';
  companyName: string;
  contactPerson: string;
  businessEmail: string;
  phoneNumber: string;
  vehicleCategory: VehicleCategory | 'Mixed Corporate Fleet';
  estimatedQuantity: number;
  rentalDuration: string;
  additionalRequirements: string;
}

export interface PersonalInquiryPayload {
  type: 'personal';
  customerName: string;
  phoneNumber: string;
  email?: string;
  preferredVehicle: string;
  rentalPeriod: string;
  rentalType: 'Self-Drive Rental' | 'Rental with Professional Driver' | 'Airport & Executive Transfer';
  additionalInformation: string;
}

export type RentalInquiryInput = CorporateInquiryPayload | PersonalInquiryPayload;

export interface SubmittedInquiryRecord {
  inquiryId: string;
  createdAtIso: string;
  payload: RentalInquiryInput;
  whatsappUrl: string;
  mailtoUrl: string;
}

export interface FleetFilterState {
  searchQuery: string;
  category: VehicleCategory | 'All';
  cluster?: 'All' | IndorentFleetCluster;
  transmission: TransmissionType | 'All';
  minPassengers: number;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'capacity-desc' | 'year-desc';
}

