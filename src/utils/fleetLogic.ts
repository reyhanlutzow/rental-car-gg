import {
  CorporateInquiryPayload,
  FleetFilterState,
  Language,
  ModelInventorySummary,
  PersonalInquiryPayload,
  RentalInquiryInput,
  VehicleModel,
  VehicleUnit,
} from '../types/mobility';

/**
 * Computes physical inventory counts for a specific VehicleModel ID from the physical unit list,
 * while respecting optional administrator overrides on the VehicleModel (totalUnitsOverride / availableUnitsOverride).
 */
export function computeModelInventorySummary(
  modelId: string,
  units: VehicleUnit[],
  modelOverride?: Pick<VehicleModel, 'totalUnitsOverride' | 'availableUnitsOverride'>
): ModelInventorySummary {
  const modelUnits = units.filter((u) => u.modelId === modelId);
  const physicalTotal = modelUnits.length;
  const physicalAvailable = modelUnits.filter(
    (u) => u.availabilityStatus === 'Available' && u.maintenanceStatus === 'Optimal'
  ).length;
  const physicalMaintenance = modelUnits.filter(
    (u) => u.maintenanceStatus !== 'Optimal' || u.operationalStatus === 'Inspection'
  ).length;
  const physicalRented = modelUnits.filter((u) => u.rentalStatus !== 'Idle').length;

  if (
    modelOverride &&
    typeof modelOverride.totalUnitsOverride === 'number' &&
    modelOverride.totalUnitsOverride >= 0
  ) {
    const totalUnits = modelOverride.totalUnitsOverride;
    const availableUnits =
      typeof modelOverride.availableUnitsOverride === 'number'
        ? Math.min(totalUnits, Math.max(0, modelOverride.availableUnitsOverride))
        : Math.min(totalUnits, physicalAvailable);
    const remaining = Math.max(0, totalUnits - availableUnits);
    const maintenanceUnits = Math.min(remaining, physicalMaintenance);
    const rentedOrAssignedUnits = Math.max(0, remaining - maintenanceUnits);

    return {
      modelId,
      totalUnits,
      availableUnits,
      rentedOrAssignedUnits,
      maintenanceUnits,
    };
  }

  return {
    modelId,
    totalUnits: physicalTotal,
    availableUnits: physicalAvailable,
    rentedOrAssignedUnits: physicalRented,
    maintenanceUnits: physicalMaintenance,
  };
}

export interface FleetWideSummary {
  totalModels: number;
  totalUnits: number;
  availableUnits: number;
  rentedOrAssignedUnits: number;
  maintenanceUnits: number;
  byCluster: Record<string, { models: number; units: number; available: number }>;
}

/**
 * Computes fleet-wide unit totals across all models and clusters for the Admin Dashboard & Homepage metrics.
 */
export function computeFleetWideTotals(
  models: VehicleModel[],
  units: VehicleUnit[]
): FleetWideSummary {
  let totalUnits = 0;
  let availableUnits = 0;
  let rentedOrAssignedUnits = 0;
  let maintenanceUnits = 0;
  const byCluster: Record<string, { models: number; units: number; available: number }> = {
    MPV: { models: 0, units: 0, available: 0 },
    SUV: { models: 0, units: 0, available: 0 },
    Luxury: { models: 0, units: 0, available: 0 },
    EV: { models: 0, units: 0, available: 0 },
    Niaga: { models: 0, units: 0, available: 0 },
  };

  for (const model of models) {
    const summary = computeModelInventorySummary(model.id, units, model);
    totalUnits += summary.totalUnits;
    availableUnits += summary.availableUnits;
    rentedOrAssignedUnits += summary.rentedOrAssignedUnits;
    maintenanceUnits += summary.maintenanceUnits;

    const clusterKey = model.indorentCluster || 'MPV';
    if (!byCluster[clusterKey]) {
      byCluster[clusterKey] = { models: 0, units: 0, available: 0 };
    }
    byCluster[clusterKey].models += 1;
    byCluster[clusterKey].units += summary.totalUnits;
    byCluster[clusterKey].available += summary.availableUnits;
  }

  return {
    totalModels: models.length,
    totalUnits,
    availableUnits,
    rentedOrAssignedUnits,
    maintenanceUnits,
    byCluster,
  };
}

/**
 * Formats Indonesian Rupiah cleanly (e.g. Rp 950.000).
 */
export function formatCurrencyIdr(amount?: number): string {
  const rounded = Math.round(amount || 0);
  return `Rp ${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function getVehicleDailyIdr(vehicle: VehicleModel): number {
  return vehicle.dailyRateIdr ?? vehicle.dailyBaseRate * 15500;
}

export function getVehicleMonthlyIdr(vehicle: VehicleModel): number {
  return vehicle.monthlyRateIdr ?? vehicle.monthlyCorporateRate * 15500;
}

export function getVehiclePrimaryImage(vehicle: VehicleModel): string {
  return vehicle.images?.[0]?.url || '/src/assets/images/hero_executive_fleet_1794130641710.jpg';
}

/**
 * Formats vehicle price according to selected language (IDR for 'id', IDR or USD for 'en').
 */
export function formatVehicleRate(
  vehicle: VehicleModel,
  lang: Language,
  period: 'daily' | 'monthly' = 'daily'
): string {
  const dailyIdr = getVehicleDailyIdr(vehicle);
  const monthlyIdr = getVehicleMonthlyIdr(vehicle);
  if (period === 'monthly') {
    if (lang === 'id') {
      return formatCurrencyIdr(monthlyIdr);
    }
    return `${formatCurrencyIdr(monthlyIdr)} ($${vehicle.monthlyCorporateRate.toLocaleString()})`;
  }
  if (lang === 'id') {
    return formatCurrencyIdr(dailyIdr);
  }
  return `${formatCurrencyIdr(dailyIdr)} ($${vehicle.dailyBaseRate})`;
}

/**
 * Masks sensitive internal license plate numbers in the public catalog
 * unless explicitly enabled by the administrator preview toggle.
 * Example: "B 1041 AUR" -> "B 10•• •••"
 */
export function formatLicensePlateDisplay(
  fullPlate: string,
  exposeSensitiveAdminData: boolean
): string {
  const trimmed = fullPlate.trim();
  if (exposeSensitiveAdminData) {
    return trimmed;
  }
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    const prefix = parts[0];
    const digits = parts[1];
    const visibleDigits = digits.slice(0, 2);
    return `${prefix} ${visibleDigits}•• •••`;
  }
  return `${trimmed.slice(0, 3)}•••`;
}

/**
 * Filters and sorts catalog VehicleModels according to search query, category,
 * Indorent cluster, transmission, passenger capacity, and sort option.
 */
export function filterAndSortVehicles(
  models: VehicleModel[],
  filters: FleetFilterState
): VehicleModel[] {
  const normalizedQuery = filters.searchQuery.trim().toLowerCase();

  const filtered = models.filter((vehicle) => {
    if (normalizedQuery) {
      const searchableText = [
        vehicle.id,
        vehicle.brand,
        vehicle.model,
        vehicle.category,
        vehicle.indorentCluster || '',
        vehicle.fuelType,
        vehicle.description,
        vehicle.descriptionId || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!searchableText.includes(normalizedQuery)) {
        return false;
      }
    }

    if (filters.category !== 'All' && vehicle.category !== filters.category) {
      return false;
    }

    if (
      filters.cluster &&
      filters.cluster !== 'All' &&
      (vehicle.indorentCluster || 'MPV') !== filters.cluster
    ) {
      return false;
    }

    if (
      filters.transmission !== 'All' &&
      vehicle.transmission !== filters.transmission
    ) {
      return false;
    }

    if (
      filters.minPassengers > 0 &&
      vehicle.passengerCapacity < filters.minPassengers
    ) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const priceA = getVehicleDailyIdr(a);
    const priceB = getVehicleDailyIdr(b);
    switch (filters.sortBy) {
      case 'price-asc':
        return priceA - priceB;
      case 'price-desc':
        return priceB - priceA;
      case 'capacity-desc':
        return b.passengerCapacity - a.passengerCapacity || priceA - priceB;
      case 'year-desc':
        return b.year - a.year || priceA - priceB;
      case 'featured':
      default:
        if (a.featured !== b.featured) {
          return a.featured ? -1 : 1;
        }
        return priceA - priceB;
    }
  });

  return sorted;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s\-()]{6,20}$/;

export function validateCorporateInquiry(
  payload: CorporateInquiryPayload
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!payload.companyName.trim()) {
    errors.companyName = 'Nama perusahaan wajib diisi / Company name is required.';
  }
  if (!payload.contactPerson.trim()) {
    errors.contactPerson = 'Nama PIC wajib diisi / Contact person name is required.';
  }
  if (!payload.businessEmail.trim()) {
    errors.businessEmail = 'Email bisnis wajib diisi / Business email is required.';
  } else if (!EMAIL_REGEX.test(payload.businessEmail.trim())) {
    errors.businessEmail = 'Format email tidak valid / Please enter a valid business email.';
  }
  if (!payload.phoneNumber.trim()) {
    errors.phoneNumber = 'Nomor telepon/WhatsApp wajib diisi / Phone number is required.';
  } else if (!PHONE_REGEX.test(payload.phoneNumber.trim())) {
    errors.phoneNumber = 'Nomor telepon tidak valid (min 7 digit).';
  }
  if (!Number.isFinite(payload.estimatedQuantity) || payload.estimatedQuantity < 1) {
    errors.estimatedQuantity = 'Jumlah estimasi unit minimal 1 unit.';
  }
  if (!payload.rentalDuration.trim()) {
    errors.rentalDuration = 'Silakan pilih durasi sewa / Please select rental duration.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validatePersonalInquiry(
  payload: PersonalInquiryPayload
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!payload.customerName.trim()) {
    errors.customerName = 'Nama lengkap wajib diisi / Your full name is required.';
  }
  if (!payload.phoneNumber.trim()) {
    errors.phoneNumber = 'Nomor WhatsApp/Telepon wajib diisi.';
  } else if (!PHONE_REGEX.test(payload.phoneNumber.trim())) {
    errors.phoneNumber = 'Nomor telepon tidak valid (min 7 digit).';
  }
  if (payload.email && payload.email.trim() && !EMAIL_REGEX.test(payload.email.trim())) {
    errors.email = 'Format email tidak valid.';
  }
  if (!payload.preferredVehicle.trim()) {
    errors.preferredVehicle = 'Silakan pilih unit kendaraan.';
  }
  if (!payload.rentalPeriod.trim()) {
    errors.rentalPeriod = 'Silakan isi periode sewa.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Formats a prefilled message body for WhatsApp or Email based on the inquiry type.
 */
export function formatInquiryMessageBody(inquiry: RentalInquiryInput): string {
  if (inquiry.type === 'corporate') {
    return [
      'Halo Tim Admin Golden Gemilang Rentcar (PT. Golden Gemilang Transindo),',
      '',
      'Saya ingin mengajukan permintaan penawaran Sewa Mobil Corporate / Kontrak:',
      `• Nama Perusahaan: ${inquiry.companyName.trim()}`,
      `• Nama Kontak (PIC): ${inquiry.contactPerson.trim()}`,
      `• Email Bisnis: ${inquiry.businessEmail.trim()}`,
      `• Telepon / WhatsApp: ${inquiry.phoneNumber.trim()}`,
      `• Kategori Kendaraan: ${inquiry.vehicleCategory}`,
      `• Estimasi Jumlah Unit: ${inquiry.estimatedQuantity} unit`,
      `• Durasi Kontrak Sewa: ${inquiry.rentalDuration.trim()}`,
      `• Kebutuhan Tambahan: ${inquiry.additionalRequirements.trim() || 'Sesuai penawaran kontrak corporate'}`,
      '',
      'Mohon informasi ketersediaan unit dan penawaran harga sewa. Terima kasih.',
    ].join('\n');
  }

  return [
    'Halo Admin Golden Gemilang Rentcar (PT. Golden Gemilang Transindo),',
    '',
    'Saya ingin menanyakan ketersediaan Sewa Mobil:',
    `• Nama Pelanggan: ${inquiry.customerName.trim()}`,
    `• Telepon / WhatsApp: ${inquiry.phoneNumber.trim()}`,
    inquiry.email?.trim() ? `• Email: ${inquiry.email.trim()}` : null,
    `• Unit Kendaraan Pilihan: ${inquiry.preferredVehicle.trim()}`,
    `• Periode Sewa: ${inquiry.rentalPeriod.trim()}`,
    `• Skema Layanan: ${inquiry.rentalType}`,
    `• Catatan Tambahan: ${inquiry.additionalInformation.trim() || '-'}`,
    '',
    'Mohon informasi ketersediaan unit dan rincian harga sewa. Terima kasih.',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildWhatsAppInquiryUrl(
  whatsappNumber: string,
  inquiry: RentalInquiryInput
): string {
  const digitsOnly = whatsappNumber.replace(/\D/g, '');
  const message = formatInquiryMessageBody(inquiry);
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoInquiryUrl(
  targetEmail: string,
  inquiry: RentalInquiryInput
): string {
  const subject =
    inquiry.type === 'corporate'
      ? `Penawaran Sewa Mobil Korporat — ${inquiry.companyName.trim()} (${inquiry.estimatedQuantity} Unit)`
      : `Pertanyaan Sewa Mobil — ${inquiry.customerName.trim()} (${inquiry.preferredVehicle.trim()})`;
  const body = formatInquiryMessageBody(inquiry);
  return `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
