import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppInquiryUrl,
  computeFleetWideTotals,
  computeModelInventorySummary,
  filterAndSortVehicles,
  formatCurrencyIdr,
  formatLicensePlateDisplay,
  getVehicleDailyIdr,
  validateCorporateInquiry,
  validatePersonalInquiry,
} from './fleetLogic';
import { PHYSICAL_VEHICLE_UNITS, VEHICLE_MODELS } from '../data/mobilityData';

test('computeModelInventorySummary accurately separates model catalog from physical unit states and respects admin overrides', () => {
  // Pure physical unit computation without override (Toyota Innova Reborn VM-TYT-INR-24 has 2 physical sample units in PHYSICAL_VEHICLE_UNITS)
  const summaryPhysical = computeModelInventorySummary('VM-TYT-INR-24', PHYSICAL_VEHICLE_UNITS);
  assert.equal(summaryPhysical.totalUnits, 2);
  assert.equal(summaryPhysical.availableUnits, 2);
  assert.equal(summaryPhysical.rentedOrAssignedUnits, 0);
  assert.equal(summaryPhysical.maintenanceUnits, 0);

  // Admin override computation (Toyota Innova Reborn VM-TYT-INR-24 has totalUnitsOverride: 10, availableUnitsOverride: 7)
  const innovaModel = VEHICLE_MODELS.find((m) => m.id === 'VM-TYT-INR-24');
  assert.ok(innovaModel);
  const summaryOverride = computeModelInventorySummary(
    'VM-TYT-INR-24',
    PHYSICAL_VEHICLE_UNITS,
    innovaModel
  );
  assert.equal(summaryOverride.totalUnits, 10);
  assert.equal(summaryOverride.availableUnits, 7);
});

test('computeFleetWideTotals aggregates total units across all catalog models and clusters', () => {
  const fleetTotals = computeFleetWideTotals(VEHICLE_MODELS, PHYSICAL_VEHICLE_UNITS);
  assert.equal(fleetTotals.totalModels, VEHICLE_MODELS.length);
  assert.equal(fleetTotals.totalUnits > 100, true);
  assert.equal(fleetTotals.byCluster.MPV.models >= 5, true);
  assert.equal(fleetTotals.byCluster.SUV.models >= 5, true);
  assert.equal(fleetTotals.byCluster.Luxury.models >= 1, true);
});

test('formatCurrencyIdr formats Indonesian Rupiah with dot thousands separators', () => {
  assert.equal(formatCurrencyIdr(950000), 'Rp 950.000');
  assert.equal(formatCurrencyIdr(14500000), 'Rp 14.500.000');
});

test('formatLicensePlateDisplay masks license plate unless admin mode is enabled', () => {
  const masked = formatLicensePlateDisplay('B 1041 AUR', false);
  assert.equal(masked, 'B 10•• •••');
  assert.equal(masked.includes('1041'), false);

  const unmasked = formatLicensePlateDisplay('B 1041 AUR', true);
  assert.equal(unmasked, 'B 1041 AUR');
});

test('filterAndSortVehicles filters by category, cluster, transmission, passenger capacity, and search query', () => {
  const mpvResults = filterAndSortVehicles(VEHICLE_MODELS, {
    searchQuery: 'Innova Reborn',
    category: 'All',
    cluster: 'MPV',
    transmission: 'All',
    minPassengers: 7,
    sortBy: 'featured',
  });
  assert.equal(mpvResults.length, 1);
  assert.equal(mpvResults[0].id, 'VM-TYT-INR-24');

  const sortedByPriceAsc = filterAndSortVehicles(VEHICLE_MODELS, {
    searchQuery: '',
    category: 'All',
    transmission: 'All',
    minPassengers: 0,
    sortBy: 'price-asc',
  });
  assert.equal(
    getVehicleDailyIdr(sortedByPriceAsc[0]) <=
      getVehicleDailyIdr(sortedByPriceAsc[sortedByPriceAsc.length - 1]),
    true
  );
});

test('validateCorporateInquiry rejects empty fields and invalid email/quantity, accepts valid input', () => {
  const invalidResult = validateCorporateInquiry({
    type: 'corporate',
    companyName: '',
    contactPerson: '',
    businessEmail: 'not-an-email',
    phoneNumber: '12',
    vehicleCategory: 'SUV',
    estimatedQuantity: 0,
    rentalDuration: '',
    additionalRequirements: '',
  });
  assert.equal(invalidResult.valid, false);
  assert.ok(invalidResult.errors.companyName);
  assert.ok(invalidResult.errors.businessEmail);
  assert.ok(invalidResult.errors.estimatedQuantity);

  const validResult = validateCorporateInquiry({
    type: 'corporate',
    companyName: 'PT Nusantara Energy',
    contactPerson: 'Budi Santoso',
    businessEmail: 'budi@nusantara-energy.co.id',
    phoneNumber: '+62 812 3456 7890',
    vehicleCategory: 'SUV',
    estimatedQuantity: 8,
    rentalDuration: '12 Months Corporate Contract',
    additionalRequirements: 'Include 2 standby units in Cikarang',
  });
  assert.equal(validResult.valid, true);
  assert.equal(Object.keys(validResult.errors).length, 0);
});

test('validatePersonalInquiry and buildWhatsAppInquiryUrl generate valid prefilled WhatsApp links', () => {
  const personalPayload = {
    type: 'personal' as const,
    customerName: 'Amanda Wijaya',
    phoneNumber: '+62 811 2233 4455',
    email: 'amanda@example.com',
    preferredVehicle: 'Toyota Innova Reborn 2.4 G Diesel',
    rentalPeriod: '3 Hari (15 Nov – 17 Nov 2026)',
    rentalType: 'Rental with Professional Driver' as const,
    additionalInformation: 'Penjemputan Bandara Soekarno-Hatta Terminal 3',
  };

  const validation = validatePersonalInquiry(personalPayload);
  assert.equal(validation.valid, true);

  const waUrl = buildWhatsAppInquiryUrl('628119889400', personalPayload);
  assert.equal(waUrl.startsWith('https://wa.me/628119889400?text='), true);
  assert.equal(decodeURIComponent(waUrl).includes('Amanda Wijaya'), true);
  assert.equal(decodeURIComponent(waUrl).includes('Toyota Innova Reborn 2.4 G Diesel'), true);
});
