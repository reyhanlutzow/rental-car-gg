import {
  CompanyProfile,
  ContactInformation,
  HeroStatItem,
  IndorentFleetCluster,
  NewsArticle,
  PartnerRecord,
  ServiceItem,
  ServiceOfficeLocation,
  TestimonialRecord,
  VehicleCategory,
  VehicleModel,
  VehicleUnit,
  VisitorDailyStat,
  VisitorLogEntry,
} from '../types/mobility';

const logoAsset = new URL('../assets/images/Logo.jpg', import.meta.url).href;
const vehicleGg0Asset = new URL('../assets/images/VehicleGG.jpg', import.meta.url).href;
const vehicleGg1Asset = new URL('../assets/images/VehicleGG-1.jpg', import.meta.url).href;
const vehicleGg2Asset = new URL('../assets/images/VehicleGG-2.jpg', import.meta.url).href;
const vehicleGg3Asset = new URL('../assets/images/VehicleGG-3.jpg', import.meta.url).href;
const vehicleGg4Asset = new URL('../assets/images/VehicleGG-4.jpg', import.meta.url).href;
const vehicleGg5Asset = new URL('../assets/images/VehicleGG-5.jpg', import.meta.url).href;
const vehicleGg6Asset = new URL('../assets/images/VehicleGG-6.jpg', import.meta.url).href;
const vehicleGg7Asset = new URL('../assets/images/VehicleGG-7.jpg', import.meta.url).href;
const vehicleGg8Asset = new URL('../assets/images/VehicleGG-8.jpg', import.meta.url).href;
const vehicleGg9Asset = new URL('../assets/images/VehicleGG-9.jpg', import.meta.url).href;
const vehicleGg10Asset = new URL('../assets/images/VehicleGG-10.jpg', import.meta.url).href;
const vehicleGg11Asset = new URL('../assets/images/VehicleGG-11.jpg', import.meta.url).href;
const vehicleGg12Asset = new URL('../assets/images/VehicleGG-12.jpg', import.meta.url).href;
const vehicleGg13Asset = new URL('../assets/images/VehicleGG-13.jpg', import.meta.url).href;
const vehicleGg14Asset = new URL('../assets/images/VehicleGG-14.jpg', import.meta.url).href;
const vehicleGg15Asset = new URL('../assets/images/VehicleGG-15.jpg', import.meta.url).href;
const vehicleGg16Asset = new URL('../assets/images/VehicleGG-16.jpg', import.meta.url).href;
const vehicleGg17Asset = new URL('../assets/images/VehicleGG-17.jpg', import.meta.url).href;
const vehicleGg18Asset = new URL('../assets/images/VehicleGG-18.jpg', import.meta.url).href;
const vehicleGg19Asset = new URL('../assets/images/VehicleGG-19.jpg', import.meta.url).href;
const vehicleGg20Asset = new URL('../assets/images/VehicleGG-20.jpg', import.meta.url).href;
const vehicleGg21Asset = new URL('../assets/images/VehicleGG-21.jpg', import.meta.url).href;
const vehicleGg22Asset = new URL('../assets/images/VehicleGG-22.jpg', import.meta.url).href;
const vehicleGg23Asset = new URL('../assets/images/VehicleGG-23.jpg', import.meta.url).href;
const vehicleGg24Asset = new URL('../assets/images/VehicleGG-24.jpg', import.meta.url).href;
const heroExecutiveFallbackAsset = new URL('../assets/images/hero_executive_fleet_1794130641710.jpg', import.meta.url).href;

export const GOLDEN_GEMILANG_LOGO: string = logoAsset;

export const GENERATED_IMAGES = {
  logo: logoAsset,
  heroFleet: vehicleGg20Asset,
  luxurySedan: vehicleGg2Asset,
  premiumSuv: vehicleGg23Asset,
  executiveMpv: vehicleGg4Asset,
  cityAndCommercial: vehicleGg3Asset,
  brvN7x: vehicleGg0Asset,
  pajeroDakar: vehicleGg1Asset,
  alphardDriver: vehicleGg2Asset,
  hiaceCommuter: vehicleGg3Asset,
  innovaZenix: vehicleGg4Asset,
  newAvanzaE: vehicleGg5Asset,
  ertigaGx: vehicleGg6Asset,
  avanzaG: vehicleGg7Asset,
  xeniaR: vehicleGg8Asset,
  suzukiXl7: vehicleGg9Asset,
  newErtiga: vehicleGg10Asset,
  teriosX: vehicleGg11Asset,
  newVelozCvt: vehicleGg12Asset,
  rushGrSport: vehicleGg13Asset,
  jazzRs: vehicleGg14Asset,
  brioRs: vehicleGg15Asset,
  toyotaYaris: vehicleGg16Asset,
  daihatsuAyla: vehicleGg17Asset,
  newAgya: vehicleGg18Asset,
  xpanderUltimate: vehicleGg19Asset,
  innovaReborn: vehicleGg20Asset,
  fortunerVrz: vehicleGg21Asset,
  hrvSe: vehicleGg22Asset,
  fortunerGrSport: vehicleGg23Asset,
  newPajeroDakar: vehicleGg24Asset,
} as const;

const LEGACY_ASSET_PATH_MAP: Record<string, string> = {
  '/src/assets/images/Logo.jpg': logoAsset,
  '/src/assets/images/VehicleGG.jpg': vehicleGg0Asset,
  '/src/assets/images/VehicleGG-1.jpg': vehicleGg1Asset,
  '/src/assets/images/VehicleGG-2.jpg': vehicleGg2Asset,
  '/src/assets/images/VehicleGG-3.jpg': vehicleGg3Asset,
  '/src/assets/images/VehicleGG-4.jpg': vehicleGg4Asset,
  '/src/assets/images/VehicleGG-5.jpg': vehicleGg5Asset,
  '/src/assets/images/VehicleGG-6.jpg': vehicleGg6Asset,
  '/src/assets/images/VehicleGG-7.jpg': vehicleGg7Asset,
  '/src/assets/images/VehicleGG-8.jpg': vehicleGg8Asset,
  '/src/assets/images/VehicleGG-9.jpg': vehicleGg9Asset,
  '/src/assets/images/VehicleGG-10.jpg': vehicleGg10Asset,
  '/src/assets/images/VehicleGG-11.jpg': vehicleGg11Asset,
  '/src/assets/images/VehicleGG-12.jpg': vehicleGg12Asset,
  '/src/assets/images/VehicleGG-13.jpg': vehicleGg13Asset,
  '/src/assets/images/VehicleGG-14.jpg': vehicleGg14Asset,
  '/src/assets/images/VehicleGG-15.jpg': vehicleGg15Asset,
  '/src/assets/images/VehicleGG-16.jpg': vehicleGg16Asset,
  '/src/assets/images/VehicleGG-17.jpg': vehicleGg17Asset,
  '/src/assets/images/VehicleGG-18.jpg': vehicleGg18Asset,
  '/src/assets/images/VehicleGG-19.jpg': vehicleGg19Asset,
  '/src/assets/images/VehicleGG-20.jpg': vehicleGg20Asset,
  '/src/assets/images/VehicleGG-21.jpg': vehicleGg21Asset,
  '/src/assets/images/VehicleGG-22.jpg': vehicleGg22Asset,
  '/src/assets/images/VehicleGG-23.jpg': vehicleGg23Asset,
  '/src/assets/images/VehicleGG-24.jpg': vehicleGg24Asset,
  '/src/assets/images/hero_executive_fleet_1794130641710.jpg': heroExecutiveFallbackAsset,
};

export function resolveAssetUrl(url?: string): string {
  if (!url) return vehicleGg20Asset;
  const trimmed = url.trim();
  return LEGACY_ASSET_PATH_MAP[trimmed] || trimmed;
}

export const VEHICLE_CATEGORIES: VehicleCategory[] = [
  'MPV',
  'SUV',
  'Premium / Luxury',
  'City Car',
  'Hatchback',
  'Commercial Vehicle',
  'Sedan',
];

export const COMPANY_PROFILE: CompanyProfile = {
  brandName: 'GOLDEN GEMILANG RENTCAR',
  legalEntityNote: 'PT. GOLDEN GEMILANG TRANSINDO — Est. 2023 · Drive in Elegance',
  tagline: 'Drive in Elegance — Solusi Sewa Mobil Lepas Kunci, Plus Driver & Kontrak Corporate.',
  positioningStatement:
    'Penyedia layanan sewa mobil keluarga & ekonomi, mobil mewah VIP, komersial & logistik, serta armada wisata di Bekasi dan Jabodetabek.',
  overview:
    'PT. GOLDEN GEMILANG TRANSINDO (Golden Gemilang Rentcar) adalah perusahaan penyedia jasa sewa mobil dan transportasi terpercaya yang berdiri sejak tahun 2023 di Bekasi. Kami melayani sewa mobil lepas kunci, sewa mobil dengan supir profesional, antar jemput PP Bandara, serta sewa harian, mingguan, bulanan, hingga kontrak tahunan corporate.',
  background:
    'Berlokasi strategis di Panorama Bekasi Residence, Satriajaya, Tambun Utara, Bekasi Utara (Kantor Blok F8 No. 12A & Garasi Blok E7 No. 1), Golden Gemilang Rentcar menghadirkan puluhan pilihan unit 2 baris, 3 baris, SUV premium, hingga Luxury MPV dan Hiace Wisata dengan perawatan prima dan harga kompetitif mulai Rp 425.000/hari.',
  vision:
    'Menjadi mitra layanan transportasi dan rental mobil pilihan utama di Bekasi dan Jabodetabek yang mengutamakan kenyamanan ("Drive in Elegance"), keamanan unit, serta pelayanan ramah 24 jam.',
  missions: [
    'Menyediakan pilihan armada lengkap mulai dari mobil 2 baris ekonomis, MPV keluarga 3 baris, SUV tangguh, hingga mobil mewah VIP + Driver.',
    'Memberikan fleksibilitas layanan sewa mobil lepas kunci maupun dengan supir untuk kebutuhan harian, mingguan, bulanan, dan kontrak tahunan perusahaan.',
    'Menjamin kebersihan, kelaikan mesin, dan ketepatan waktu pengantaran unit maupun layanan antar-jemput PP Bandara.',
    'Menghadirkan harga sewa yang transparan dan bersahabat dengan respons cepat melalui tim Admin WhatsApp kami.',
  ],
  coreValues: [
    {
      code: '01',
      title: 'Drive in Elegance',
      description:
        'Setiap unit diserahkan dalam kondisi bersih, wangi, dan terawat secara berkala demi kenyamanan berkendara pelanggan.',
    },
    {
      code: '02',
      title: 'Fleksibel (Lepas Kunci & Plus Supir)',
      description:
        'Tersedia layanan sewa lepas kunci 24 jam yang praktis maupun paket lengkap dengan pengemudi berpengalaman.',
    },
    {
      code: '03',
      title: 'Harga Transparan & Bersahabat',
      description:
        'Tarif jelas mulai Rp 425rb/hari untuk mobil keluarga & city car hingga paket khusus bulanan dan tahunan corporate.',
    },
    {
      code: '04',
      title: 'Respons Cepat 3 Admin Siaga',
      description:
        'Didukung tim Staff Admin, Admin 1, dan Admin 2 yang siap melayani pemesanan serta konsultasi unit via WhatsApp dan telepon.',
    },
  ],
  businessFocus: [
    {
      segment: 'Keluarga, Ekonomi & Wisata (B2C)',
      title: 'Sewa Harian, Mingguan, Lepas Kunci & Antar Jemput Bandara',
      summary:
        'Pilihan lengkap mobil 2 baris (Brio, Agya, Jazz, Raize, HR-V) dan 3 baris (Avanza, Veloz, Xpander, BR-V, Innova Reborn, Zenix) serta Hiace & Alphard untuk wisata maupun acara keluarga.',
      deliverables: [
        'Sewa Mobil Lepas Kunci (Syarat Mudah & Proses Cepat)',
        'Sewa Mobil dengan Supir (Dalam & Luar Kota)',
        'Layanan Antar Jemput PP Bandara Soekarno-Hatta & Halim',
        'Rental Mobil Khusus Wisata & Rombongan (Hiace Commuter & Alphard)',
      ],
    },
    {
      segment: 'Kontrak Corporate, Mewah & Logistik (B2B)',
      title: 'Sewa Bulanan, Tahunan Corporate & Armada Operasional',
      summary:
        'Solusi pengadaan kendaraan operasional perusahaan, mobil dinas manajemen (Fortuner, Pajero Sport, Zenix Hybrid, Alphard), serta armada komersial dan logistik.',
      deliverables: [
        'Sewa Bulanan & Kontrak Tahunan Corporate dengan harga khusus',
        'Jaminan perawatan rutin dan unit pengganti operasional',
        'Penyediaan armada SUV 4x2 (Fortuner GR Sport, Pajero Dakar) & MPV Diesel',
        'Layanan faktur dan administrasi resmi PT. Golden Gemilang Transindo',
      ],
    },
  ],
  operationalCoverage: [
    {
      region: 'Kantor & Garasi Utama — Bekasi',
      hubCity: 'Panorama Bekasi Residence, Satriajaya, Tambun Utara, Bekasi Utara 17511',
      serviceScope: 'Kantor: Blok F8 No. 12A · Garasi: Blok E7 No. 1 · Siap Antar-Jemput Unit',
      supportHours: 'Layanan Booking & Bantuan 24 Jam',
    },
    {
      region: 'Jabodetabek & Bandara',
      hubCity: 'Bekasi, Jakarta, Depok, Tangerang, Bogor, Cikarang & Karawang',
      serviceScope: 'Sewa Lepas Kunci, Plus Supir, Kontrak Corporate & Antar Jemput PP Bandara',
      supportHours: 'Pengantaran Unit Tepat Waktu ke Lokasi Anda',
    },
    {
      region: 'Perjalanan Luar Kota & Wisata',
      hubCity: 'Jawa Barat, Jawa Tengah, Jawa Timur, Lampung & Bali',
      serviceScope: 'Charter Wisata Keluarga, Perjalanan Dinas & Event VIP dengan Driver',
      supportHours: 'Dukungan Armada Prima & Supir Berpengalaman',
    },
  ],
  advantages: [
    {
      id: 'adv-1',
      index: '01',
      title: 'Sewa Mobil Lepas Kunci & Plus Supir',
      description:
        'Bebas pilih berkendara mandiri (lepas kunci) atau duduk nyaman bersama supir profesional kami.',
      metricHighlight: 'Lepas Kunci / +Driver',
      isEditablePlaceholder: false,
    },
    {
      id: 'adv-2',
      index: '02',
      title: 'Katalog Lengkap 2 Baris, 3 Baris & VIP',
      description:
        'Tersedia lebih dari 25 tipe mobil mulai dari Brio, Agya, Avanza, Veloz, BR-V, Xpander, Innova, Fortuner, Pajero hingga Alphard & Hiace.',
      metricHighlight: 'Mulai Rp 425rb / Hari',
      isEditablePlaceholder: false,
    },
    {
      id: 'adv-3',
      index: '03',
      title: 'Antar Jemput PP Bandara',
      description:
        'Layanan penjemputan dan pengantaran tepat waktu ke Bandara Soekarno-Hatta maupun Halim Perdanakusuma.',
      metricHighlight: 'Tepat Waktu 24/7',
      isEditablePlaceholder: false,
    },
    {
      id: 'adv-4',
      index: '04',
      title: 'Harian, Mingguan, Bulanan & Corporate',
      description:
        'Durasi sewa fleksibel per tanggal/per hari, paket mingguan hemat, hingga kontrak tahunan untuk perusahaan.',
      metricHighlight: 'B2C & B2B Corporate',
      isEditablePlaceholder: false,
    },
    {
      id: 'adv-5',
      index: '05',
      title: 'Kantor & Garasi Resmi di Bekasi',
      description:
        'Berbadan hukum resmi PT. Golden Gemilang Transindo (Est. 2023) dengan kantor di Blok F8 No. 12A dan garasi di Blok E7 No. 1.',
      metricHighlight: 'Terpercaya Sejak 2023',
      isEditablePlaceholder: false,
    },
    {
      id: 'adv-6',
      index: '06',
      title: 'Unit Bersih, Terawat & Siap Jalan',
      description:
        'Setiap kendaraan melewati pengecekan mesin, AC, kaki-kaki, dan kebersihan interior sebelum diserahkan.',
      metricHighlight: 'Drive in Elegance',
      isEditablePlaceholder: false,
    },
  ],
  roadmap: [
    {
      phaseNumber: 'Layanan 01',
      title: 'Rental Mobil Keluarga & Ekonomi',
      status: 'Active in v1.0',
      capabilities: [
        'Mobil 2 Baris: Brio Satya, Brio RS, New Agya, Ayla, S-Presso, Raize GR, Jazz RS, Yaris',
        'Mobil 3 Baris Ekonomis: Avanza G, New Avanza E, Xenia R, Sigra, Ertiga GX, Livina X-Gear',
        'Tersedia paket sewa per hari / per tanggal maupun mingguan',
      ],
    },
    {
      phaseNumber: 'Layanan 02',
      title: 'Rental Mobil Menengah & SUV Tangguh',
      status: 'Active in v1.0',
      capabilities: [
        'MPV & Crossover: Veloz CVT, Veloz V Hybrid, BR-V N7X, Xpander Ultimate, XL7, Rush GR, Terios X, HR-V SE',
        'Medium MPV Favorit: Toyota Innova Reborn Diesel & Innova Zenix Hybrid',
        'Big SUV: Fortuner VNT, Fortuner VRZ, Fortuner GR Sport, Pajero Sport Dakar',
      ],
    },
    {
      phaseNumber: 'Layanan 03',
      title: 'Rental Mobil Mewah & Khusus Wisata',
      status: 'Active in v1.0',
      capabilities: [
        'Luxury VIP + Driver: Toyota New Alphard 2.5 G CVT untuk acara pernikahan, tamu VIP & direksi',
        'Armada Rombongan Wisata + Driver: Toyota Hiace Commuter berkapasitas besar',
        'Layanan Antar Jemput PP Bandara & drop-off luar kota',
      ],
    },
    {
      phaseNumber: 'Layanan 04',
      title: 'Kontrak Corporate, Komersial & Logistik',
      status: 'Active in v1.0',
      capabilities: [
        'Sewa mobil bulanan dan kontrak tahunan untuk operasional perusahaan',
        'Penyediaan kendaraan komersial, operasional lapangan, dan logistik',
        'Dukungan penuh tim PT. Golden Gemilang Transindo',
      ],
    },
  ],
};

function createGoldenGemilangVehicle(params: {
  id: string;
  slug: string;
  brand: string;
  model: string;
  year: number;
  category: VehicleCategory;
  cluster: IndorentFleetCluster;
  imageUrl: string;
  dailyRateIdr: number;
  monthlyRateIdr?: number;
  transmission?: 'Automatic' | 'Manual';
  fuelType?: 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';
  passengers: number;
  rowTypeLabel: 'Mobil 2 Baris' | 'Mobil 3 Baris' | 'Mobil Family + Driver';
  includesDriverOnly?: boolean;
  featured?: boolean;
  totalUnits?: number;
  availableUnits?: number;
  shortDescId: string;
  engineSpec: string;
}): VehicleModel {
  const monthlyIdr = params.monthlyRateIdr || params.dailyRateIdr * 22;
  const dailyUsd = Math.max(25, Math.round(params.dailyRateIdr / 15500));
  const monthlyUsd = Math.max(350, Math.round(monthlyIdr / 15500));
  const totalU = params.totalUnits ?? 6;
  const availU = params.availableUnits ?? 4;

  return {
    id: params.id,
    slug: params.slug,
    brand: params.brand,
    model: params.model,
    year: params.year,
    category: params.category,
    indorentCluster: params.cluster,
    images: [
      {
        url: params.imageUrl,
        caption: `${params.brand} ${params.model} — Golden Gemilang Rentcar`,
      },
    ],
    transmission: params.transmission || 'Automatic',
    passengerCapacity: params.passengers,
    fuelType: params.fuelType || 'Petrol',
    specifications: {
      engine: params.engineSpec,
      powerOutput:
        params.fuelType === 'Diesel'
          ? 'Torsi Kuat & Irit BBM'
          : params.fuelType === 'Hybrid'
          ? 'Hybrid EV Mode Senyap & Efisien'
          : 'Responsif & Hemat Bahan Bakar',
      drivetrain: `${params.transmission || 'Automatic'} · ${params.rowTypeLabel}`,
      luggageCapacity:
        params.passengers >= 10
          ? 'Kabin Rombongan Wisata Lega'
          : params.passengers >= 7
          ? 'Kabin 3 Baris Fleksibel (3–4 Koper)'
          : 'Bagasi 2 Baris Praktis (2–3 Koper)',
      safetyFeatures: [
        'Dual SRS Airbags & Sabuk Pengaman Lengkap',
        'Sistem Pengereman ABS + EBD',
        'Sensor Parkir & Kamera Mundur',
        'Inspeksi Kelaikan Jalan Garasi Golden Gemilang',
      ],
      cabinAmenities: [
        'AC Dingin Merata & Kabin Wangi Bebas Asap Rokok',
        'Head Unit Touchscreen Bluetooth / USB Audio',
        'Charger Port Smartphone di Kabin',
        params.includesDriverOnly
          ? 'Termasuk Driver Profesional Berpengalaman'
          : 'Bisa Sewa Lepas Kunci atau Dengan Supir',
      ],
      dimensions: `${params.rowTypeLabel} · Kapasitas ${params.passengers} Penumpang`,
    },
    shortTaglineId: `${params.rowTypeLabel} · ${params.shortDescId}`,
    shortTaglineEn: `${params.rowTypeLabel} · ${params.shortDescId}`,
    descriptionId: `${params.brand} ${params.model} tersedia di Golden Gemilang Rentcar (PT. Golden Gemilang Transindo) dengan tarif sewa spesial Rp ${params.dailyRateIdr.toLocaleString('id-ID')} / hari. ${params.shortDescId}`,
    description: `${params.brand} ${params.model} available at Golden Gemilang Rentcar for IDR ${params.dailyRateIdr.toLocaleString('id-ID')} / day. ${params.shortDescId}`,
    narrativeParagraph2Id:
      'Tersedia untuk sewa harian/pertanggal, mingguan, bulanan, hingga kontrak tahunan corporate. Hubungi Admin WhatsApp kami di 0852-8254-2696, 0823-1641-0550, atau 0881-0127-00268 untuk booking cepat.',
    narrativeParagraph2En:
      'Available for daily, weekly, monthly, and corporate annual contracts at Panorama Bekasi Residence, Tambun Utara, Bekasi.',
    suitableForId: [
      params.includesDriverOnly
        ? 'Perjalanan keluarga VIP, wisata rombongan & acara khusus (+Driver)'
        : 'Sewa mobil lepas kunci maupun dengan supir profesional',
      'Antar jemput PP Bandara Soekarno-Hatta & Halim',
      'Sewa harian, mingguan, bulanan & kontrak corporate',
    ],
    suitableForEn: [
      params.includesDriverOnly
        ? 'VIP family trips, group tours & events (+Driver)'
        : 'Self-drive (Lepas Kunci) or with professional driver',
      'Airport transfer & Jabodetabek mobility',
      'Daily, weekly, monthly & corporate contracts',
    ],
    dailyBaseRate: dailyUsd,
    monthlyCorporateRate: monthlyUsd,
    dailyRateIdr: params.dailyRateIdr,
    monthlyRateIdr: monthlyIdr,
    totalUnitsOverride: totalU,
    availableUnitsOverride: availU,
    currency: 'IDR',
    rentalPackages: [
      {
        id: `pkg-${params.id}-daily`,
        label: params.includesDriverOnly
          ? 'Paket Sewa Harian + Driver'
          : 'Harga Sewa Per Hari / Pertanggal (Lepas Kunci / +Supir)',
        durationLabel: '/ Hari',
        pricePerPeriod: dailyUsd,
        pricePerPeriodIdr: params.dailyRateIdr,
        currency: 'IDR',
        includesDriver: Boolean(params.includesDriverOnly),
        highlights: [
          params.includesDriverOnly
            ? 'Sudah termasuk pengemudi berpengalaman'
            : 'Tersedia opsi Lepas Kunci atau +Supir',
          'Unit bersih, wangi & terawat di Garasi Blok E7 No. 1',
          'Siap antar-jemput area Bekasi, Bandara & Jabodetabek',
        ],
      },
      {
        id: `pkg-${params.id}-monthly`,
        label: 'Paket Sewa Bulanan / Kontrak Corporate',
        durationLabel: '/ Bulan',
        pricePerPeriod: monthlyUsd,
        pricePerPeriodIdr: monthlyIdr,
        currency: 'IDR',
        includesDriver: false,
        highlights: [
          'Harga spesial untuk sewa mingguan, bulanan & tahunan',
          'Termasuk perawatan berkala & dukungan unit pengganti',
          'Melayani kontrak resmi PT. Golden Gemilang Transindo',
        ],
      },
    ],
    status: 'Available',
    featured: Boolean(params.featured),
    idealFor: ['Personal & Family', 'Corporate Fleet', 'Executive Chauffeur', 'Project Operations'],
  };
}

/**
 * GOLDEN GEMILANG RENTCAR — COMPLETE VEHICLE CATALOG
 * Based on VehicleGG.jpg .. VehicleGG-24.jpg & Official Price List
 */
export const VEHICLE_MODELS: VehicleModel[] = [
  // ========================
  // UNGGULAN & 3 BARIS / SUV / MPV
  // ========================
  createGoldenGemilangVehicle({
    id: 'VM-TYT-INR-24',
    slug: 'toyota-innova-reborn',
    brand: 'Toyota',
    model: 'Innova Reborn G Diesel',
    year: 2024,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.innovaReborn,
    dailyRateIdr: 750000,
    monthlyRateIdr: 13500000,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    featured: true,
    totalUnits: 10,
    availableUnits: 7,
    shortDescId:
      'MPV Diesel 3 baris paling favorit untuk keluarga, perjalanan dinas luar kota, dan kontrak korporat.',
    engineSpec: '2.4L 2GD-FTV VNT Intercooler Turbo Diesel',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-ZNX-24',
    slug: 'toyota-innova-zenix-hybrid',
    brand: 'Toyota',
    model: 'Innova Zenix Hybrid',
    year: 2024,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.innovaZenix,
    dailyRateIdr: 1300000,
    monthlyRateIdr: 21000000,
    transmission: 'Automatic',
    fuelType: 'Hybrid',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    featured: true,
    totalUnits: 6,
    availableUnits: 5,
    shortDescId:
      'Generasi terbaru Innova Zenix Hybrid dengan kabin super nyaman, senyap, dan hemat BBM.',
    engineSpec: '2.0L M20A-FXS Hybrid Synergy Drive e-CVT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-HND-BRV-24',
    slug: 'honda-brv-n7x',
    brand: 'Honda',
    model: 'New BR-V N7X Edition',
    year: 2024,
    category: 'SUV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.brvN7x,
    dailyRateIdr: 600000,
    monthlyRateIdr: 10800000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    featured: true,
    totalUnits: 7,
    availableUnits: 5,
    shortDescId:
      'LSUV 3 baris edisi spesial N7X yang stylish, bertenaga i-VTEC, dan nyaman untuk keluarga.',
    engineSpec: '1.5L DOHC i-VTEC 121 PS CVT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-MTS-XPD-24',
    slug: 'mitsubishi-xpander-ultimate',
    brand: 'Mitsubishi',
    model: 'Xpander Ultimate',
    year: 2024,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.xpanderUltimate,
    dailyRateIdr: 600000,
    monthlyRateIdr: 10800000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    featured: true,
    totalUnits: 8,
    availableUnits: 6,
    shortDescId:
      'MPV 3 baris tipe tertinggi (Ultimate) dengan suspensi empuk dan kabin kedap suara.',
    engineSpec: '1.5L MIVEC DOHC 16-Valve CVT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-FTG-24',
    slug: 'toyota-fortuner-gr-sport',
    brand: 'Toyota',
    model: 'New Fortuner GR Sport 2.8 4x2',
    year: 2024,
    category: 'SUV',
    cluster: 'SUV',
    imageUrl: GENERATED_IMAGES.fortunerGrSport,
    dailyRateIdr: 1700000,
    monthlyRateIdr: 28000000,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    featured: true,
    totalUnits: 5,
    availableUnits: 4,
    shortDescId:
      'Big SUV kasta tertinggi GR Sport bermesin 2.8L Turbo Diesel yang gagah dan bertenaga.',
    engineSpec: '2.8L 1GD-FTV VNT Turbo Diesel 204 PS',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-MTS-NPJ-24',
    slug: 'new-pajero-sport-dakar',
    brand: 'Mitsubishi',
    model: 'New Pajero Sport Dakar 4x2',
    year: 2024,
    category: 'SUV',
    cluster: 'SUV',
    imageUrl: GENERATED_IMAGES.newPajeroDakar,
    dailyRateIdr: 1700000,
    monthlyRateIdr: 28000000,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    featured: true,
    totalUnits: 5,
    availableUnits: 4,
    shortDescId:
      'SUV premium New Pajero Sport Dakar dengan sunroof dan performa mesin diesel MIVEC.',
    engineSpec: '2.4L 4N15 MIVEC Turbocharged Diesel 8-Speed AT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-ALP-24',
    slug: 'toyota-new-alphard-driver',
    brand: 'Toyota',
    model: 'New Alphard 2.5 G CVT + Driver',
    year: 2024,
    category: 'Premium / Luxury',
    cluster: 'Luxury',
    imageUrl: GENERATED_IMAGES.alphardDriver,
    dailyRateIdr: 3000000,
    monthlyRateIdr: 52000000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil Family + Driver',
    includesDriverOnly: true,
    featured: true,
    totalUnits: 4,
    availableUnits: 3,
    shortDescId:
      'MPV Luxury VIP dengan Captain Seat mewah lengkap dengan layanan pengemudi profesional.',
    engineSpec: '2.5L 2AR-FE Dual VVT-i CVT Luxury Class',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-HIC-24',
    slug: 'toyota-hiace-commuter-driver',
    brand: 'Toyota',
    model: 'Hiace Commuter + Driver',
    year: 2024,
    category: 'Commercial Vehicle',
    cluster: 'Niaga',
    imageUrl: GENERATED_IMAGES.hiaceCommuter,
    dailyRateIdr: 2200000,
    monthlyRateIdr: 36000000,
    transmission: 'Manual',
    fuelType: 'Diesel',
    passengers: 15,
    rowTypeLabel: 'Mobil Family + Driver',
    includesDriverOnly: true,
    featured: true,
    totalUnits: 5,
    availableUnits: 4,
    shortDescId:
      'Minibus wisata dan rombongan keluarga berkapasitas 15 kursi lengkap dengan Driver berpengalaman.',
    engineSpec: '2.5L D-4D Common-Rail Turbo Diesel',
  }),

  // ========================
  // MOBIL 2 BARIS (CITY CAR / HATCHBACK / COMPACT SUV)
  // ========================
  createGoldenGemilangVehicle({
    id: 'VM-HND-BRS-24',
    slug: 'honda-brio-rs',
    brand: 'Honda',
    model: 'Brio RS CVT',
    year: 2024,
    category: 'City Car',
    cluster: 'EV',
    imageUrl: GENERATED_IMAGES.brioRs,
    dailyRateIdr: 450000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 5,
    rowTypeLabel: 'Mobil 2 Baris',
    featured: true,
    totalUnits: 8,
    availableUnits: 6,
    shortDescId:
      'City car sporty Honda Brio RS yang lincah, irit BBM, dan mudah dikendarai di perkotaan.',
    engineSpec: '1.2L i-VTEC 90 PS CVT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-HND-BST-24',
    slug: 'honda-brio-satya',
    brand: 'Honda',
    model: 'Brio Satya',
    year: 2024,
    category: 'City Car',
    cluster: 'EV',
    imageUrl: GENERATED_IMAGES.brioRs,
    dailyRateIdr: 450000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 5,
    rowTypeLabel: 'Mobil 2 Baris',
    totalUnits: 6,
    availableUnits: 5,
    shortDescId:
      'Mobil 2 baris favorit yang super hemat bahan bakar untuk mobilitas harian lepas kunci.',
    engineSpec: '1.2L i-VTEC 90 PS',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-AGY-24',
    slug: 'toyota-new-agya',
    brand: 'Toyota',
    model: 'New Agya GR / G',
    year: 2024,
    category: 'City Car',
    cluster: 'EV',
    imageUrl: GENERATED_IMAGES.newAgya,
    dailyRateIdr: 450000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 5,
    rowTypeLabel: 'Mobil 2 Baris',
    totalUnits: 7,
    availableUnits: 5,
    shortDescId:
      'City car modern berdesain agresif yang lincah dan ekonomis untuk kebutuhan harian.',
    engineSpec: '1.2L WA-VE Dual VVT-i',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-SZK-SPR-24',
    slug: 'suzuki-spresso-mt',
    brand: 'Suzuki',
    model: 'S-Presso MT',
    year: 2024,
    category: 'City Car',
    cluster: 'EV',
    imageUrl: GENERATED_IMAGES.daihatsuAyla,
    dailyRateIdr: 450000,
    transmission: 'Manual',
    fuelType: 'Petrol',
    passengers: 4,
    rowTypeLabel: 'Mobil 2 Baris',
    totalUnits: 5,
    availableUnits: 4,
    shortDescId:
      'Compact city car bergaya crossover dengan ground clearance tinggi dan konsumsi BBM sangat irit.',
    engineSpec: '1.0L K10C DualJet Manual',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-RZE-24',
    slug: 'toyota-raize-gr',
    brand: 'Toyota',
    model: 'Raize GR Sport',
    year: 2024,
    category: 'SUV',
    cluster: 'SUV',
    imageUrl: GENERATED_IMAGES.rushGrSport,
    dailyRateIdr: 450000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 5,
    rowTypeLabel: 'Mobil 2 Baris',
    totalUnits: 6,
    availableUnits: 4,
    shortDescId:
      'Compact SUV 2 baris bergaya sporty GR Sport dengan mesin turbo responsif.',
    engineSpec: '1.0L Turbo / 1.2L Dual VVT-i CVT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-HND-JZZ-24',
    slug: 'honda-jazz-rs',
    brand: 'Honda',
    model: 'Jazz RS',
    year: 2023,
    category: 'Hatchback',
    cluster: 'EV',
    imageUrl: GENERATED_IMAGES.jazzRs,
    dailyRateIdr: 450000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 5,
    rowTypeLabel: 'Mobil 2 Baris',
    totalUnits: 5,
    availableUnits: 4,
    shortDescId:
      'Hatchback legendaris Honda Jazz RS dengan kabin Ultra Seat luas dan performa bertenaga.',
    engineSpec: '1.5L SOHC i-VTEC 120 PS CVT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-DHT-AYL-24',
    slug: 'daihatsu-ayla',
    brand: 'Daihatsu',
    model: 'All New Ayla',
    year: 2024,
    category: 'City Car',
    cluster: 'EV',
    imageUrl: GENERATED_IMAGES.daihatsuAyla,
    dailyRateIdr: 425000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 5,
    rowTypeLabel: 'Mobil 2 Baris',
    totalUnits: 6,
    availableUnits: 5,
    shortDescId:
      'City car 2 baris generasi terbaru dengan harga sewa sangat terjangkau Rp 425rb/hari.',
    engineSpec: '1.2L WA-VE D-CVT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-YRS-24',
    slug: 'toyota-yaris',
    brand: 'Toyota',
    model: 'Yaris Heykers / GR',
    year: 2023,
    category: 'Hatchback',
    cluster: 'EV',
    imageUrl: GENERATED_IMAGES.toyotaYaris,
    dailyRateIdr: 550000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 5,
    rowTypeLabel: 'Mobil 2 Baris',
    totalUnits: 5,
    availableUnits: 4,
    shortDescId:
      'Hatchback nyaman dan stabil dengan fitur keselamatan lengkap untuk mobilitas perkotaan.',
    engineSpec: '1.5L 2NR-FE Dual VVT-i CVT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-HND-HRV-24',
    slug: 'honda-hrv-se',
    brand: 'Honda',
    model: 'New HR-V SE 1.5 CVT',
    year: 2024,
    category: 'SUV',
    cluster: 'SUV',
    imageUrl: GENERATED_IMAGES.hrvSe,
    dailyRateIdr: 850000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 5,
    rowTypeLabel: 'Mobil 2 Baris',
    featured: true,
    totalUnits: 6,
    availableUnits: 4,
    shortDescId:
      'Compact SUV premium dilengkapi panoramic glass roof, Honda SENSING, dan desain elegan.',
    engineSpec: '1.5L DOHC i-VTEC CVT + Honda SENSING',
  }),

  // ========================
  // MOBIL 3 BARIS LAINNYA (MPV & SUV LENGKAP)
  // ========================
  createGoldenGemilangVehicle({
    id: 'VM-TYT-VLH-24',
    slug: 'toyota-veloz-v-hybrid',
    brand: 'Toyota',
    model: 'Veloz V Hybrid / Q TSS',
    year: 2024,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.newVelozCvt,
    dailyRateIdr: 650000,
    transmission: 'Automatic',
    fuelType: 'Hybrid',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 6,
    availableUnits: 5,
    shortDescId:
      'MPV 3 baris modern dengan fitur keselamatan aktif dan kenyamanan kabin premium.',
    engineSpec: '1.5L Dual VVT-i / Hybrid CVT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-VLC-24',
    slug: 'toyota-new-veloz-cvt',
    brand: 'Toyota',
    model: 'New Veloz CVT',
    year: 2024,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.newVelozCvt,
    dailyRateIdr: 550000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 7,
    availableUnits: 5,
    shortDescId:
      'All New Toyota Veloz CVT berdesain elegan dengan electric parking brake dan kabin 7 kursi.',
    engineSpec: '1.5L 2NR-VE Dual VVT-i CVT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-VLO-23',
    slug: 'toyota-veloz-old',
    brand: 'Toyota',
    model: 'Veloz Old / Avanza Veloz',
    year: 2023,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.avanzaG,
    dailyRateIdr: 425000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 6,
    availableUnits: 5,
    shortDescId:
      'MPV 3 baris penggerak roda belakang yang tangguh dan ekonomis dengan harga Rp 425rb/hari.',
    engineSpec: '1.5L Dual VVT-i RWD',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-AVE-24',
    slug: 'toyota-new-avanza-e',
    brand: 'Toyota',
    model: 'New Avanza E',
    year: 2024,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.newAvanzaE,
    dailyRateIdr: 475000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 8,
    availableUnits: 6,
    shortDescId:
      'Toyota New Avanza generasi terbaru dengan ruang kaki lega dan konsumsi BBM irit.',
    engineSpec: '1.3L / 1.5L Dual VVT-i',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-AVG-23',
    slug: 'toyota-avanza-g',
    brand: 'Toyota',
    model: 'Avanza G',
    year: 2023,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.avanzaG,
    dailyRateIdr: 425000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 8,
    availableUnits: 6,
    shortDescId:
      'Mobil keluarga sejuta umat dengan biaya sewa hemat Rp 425rb/hari untuk harian & mingguan.',
    engineSpec: '1.3L Dual VVT-i',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-NSN-LVN-23',
    slug: 'nissan-livina-x-gear',
    brand: 'Nissan',
    model: 'Livina X-Gear',
    year: 2023,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.ertigaGx,
    dailyRateIdr: 450000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 5,
    availableUnits: 4,
    shortDescId:
      'MPV 3 baris dengan bantingan suspensi senyaman sedan untuk perjalanan keluarga.',
    engineSpec: '1.5L DOHC Twin VTC',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-DHT-SGR-24',
    slug: 'daihatsu-sigra',
    brand: 'Daihatsu',
    model: 'Sigra R Deluxe',
    year: 2024,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.xeniaR,
    dailyRateIdr: 450000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 7,
    availableUnits: 5,
    shortDescId:
      'MPV LCGC 3 baris 7-penumpang yang sangat irit bensin untuk perjalanan dalam kota.',
    engineSpec: '1.2L 3NR-VE Dual VVT-i',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-DHT-XNR-24',
    slug: 'daihatsu-xenia-r',
    brand: 'Daihatsu',
    model: 'All New Xenia R',
    year: 2024,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.xeniaR,
    dailyRateIdr: 425000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 7,
    availableUnits: 5,
    shortDescId:
      'All New Daihatsu Xenia R 3 baris dengan kabin modern dan tarif ekonomis Rp 425rb/hari.',
    engineSpec: '1.3L / 1.5L NR-VE Dual VVT-i',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-SZK-ERG-23',
    slug: 'suzuki-ertiga-gx',
    brand: 'Suzuki',
    model: 'Ertiga GX',
    year: 2023,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.ertigaGx,
    dailyRateIdr: 425000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 6,
    availableUnits: 5,
    shortDescId:
      'MPV 3 baris Suzuki Ertiga GX yang terkenal nyaman, stabil, dan sangat irit BBM.',
    engineSpec: '1.5L K15B DOHC VVT',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-SZK-NER-24',
    slug: 'suzuki-new-ertiga',
    brand: 'Suzuki',
    model: 'New Ertiga Hybrid / Dreza',
    year: 2024,
    category: 'MPV',
    cluster: 'MPV',
    imageUrl: GENERATED_IMAGES.newErtiga,
    dailyRateIdr: 475000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 6,
    availableUnits: 5,
    shortDescId:
      'All New Suzuki Ertiga dengan interior mewah dan AC double blower dingin merata.',
    engineSpec: '1.5L K15B Smart Hybrid',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-SZK-XL7-24',
    slug: 'suzuki-xl7',
    brand: 'Suzuki',
    model: 'XL7 Beta / Alpha',
    year: 2024,
    category: 'SUV',
    cluster: 'SUV',
    imageUrl: GENERATED_IMAGES.suzukiXl7,
    dailyRateIdr: 550000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 6,
    availableUnits: 5,
    shortDescId:
      'SUV 3 baris 7-penumpang berpenampilan gagah dengan roof rail dan ground clearance tinggi.',
    engineSpec: '1.5L K15B Smart Hybrid',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-DHT-TRS-24',
    slug: 'daihatsu-terios-x',
    brand: 'Daihatsu',
    model: 'New Terios X Deluxe',
    year: 2024,
    category: 'SUV',
    cluster: 'SUV',
    imageUrl: GENERATED_IMAGES.teriosX,
    dailyRateIdr: 500000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 6,
    availableUnits: 5,
    shortDescId:
      'SUV 3 baris berpenggerak roda belakang yang tangguh melewati berbagai kondisi jalan.',
    engineSpec: '1.5L 2NR-VE Dual VVT-i RWD',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-RSH-24',
    slug: 'toyota-rush-gr-sport',
    brand: 'Toyota',
    model: 'Rush GR Sport',
    year: 2024,
    category: 'SUV',
    cluster: 'SUV',
    imageUrl: GENERATED_IMAGES.rushGrSport,
    dailyRateIdr: 550000,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 7,
    availableUnits: 5,
    shortDescId:
      'LSUV 3 baris Toyota Rush GR Sport dengan 6 airbags dan ground clearance 220 mm.',
    engineSpec: '1.5L 2NR-VE Dual VVT-i RWD',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-FTV-23',
    slug: 'toyota-fortuner-vnt',
    brand: 'Toyota',
    model: 'Fortuner VNT Turbo',
    year: 2023,
    category: 'SUV',
    cluster: 'SUV',
    imageUrl: GENERATED_IMAGES.fortunerVrz,
    dailyRateIdr: 1500000,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 4,
    availableUnits: 3,
    shortDescId:
      'SUV ladder-frame bermesin VNT Turbo Diesel yang tangguh untuk perjalanan luar kota & proyek.',
    engineSpec: '2.5L 2KD-FTV VNT Intercooler Diesel',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-TYT-FVR-24',
    slug: 'toyota-fortuner-vrz',
    brand: 'Toyota',
    model: 'Fortuner VRZ TRD',
    year: 2024,
    category: 'SUV',
    cluster: 'SUV',
    imageUrl: GENERATED_IMAGES.fortunerVrz,
    dailyRateIdr: 1500000,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 5,
    availableUnits: 4,
    shortDescId:
      'SUV eksekutif Toyota Fortuner VRZ dengan jok kulit elektrik dan tampilan berwibawa.',
    engineSpec: '2.4L 2GD-FTV VNT Turbo Diesel',
  }),
  createGoldenGemilangVehicle({
    id: 'VM-MTS-PJD-23',
    slug: 'mitsubishi-pajero-sport-dakar',
    brand: 'Mitsubishi',
    model: 'Pajero Sport Dakar 4x2',
    year: 2023,
    category: 'SUV',
    cluster: 'SUV',
    imageUrl: GENERATED_IMAGES.pajeroDakar,
    dailyRateIdr: 1500000,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    passengers: 7,
    rowTypeLabel: 'Mobil 3 Baris',
    totalUnits: 5,
    availableUnits: 4,
    shortDescId:
      'Mitsubishi Pajero Sport Dakar 4x2 dengan tenaga 181 PS dan kenyamanan kelas atas.',
    engineSpec: '2.4L MIVEC Turbo Diesel 8-Speed AT',
  }),
];

/**
 * PHYSICAL VEHICLE UNITS (Garasi Blok E7 No. 1, Panorama Bekasi Residence)
 */
export const PHYSICAL_VEHICLE_UNITS: VehicleUnit[] = [
  {
    unitId: 'VH-GG-001',
    modelId: 'VM-TYT-INR-24',
    licensePlateFull: 'B 1824 KZY',
    operationalStatus: 'Active',
    availabilityStatus: 'Available',
    maintenanceStatus: 'Optimal',
    rentalStatus: 'Idle',
    assignedHub: 'Garasi Bekasi (Blok E7 No. 1)',
    odometerKm: 18420,
    nextServiceDate: '2026-12-10',
  },
  {
    unitId: 'VH-GG-002',
    modelId: 'VM-TYT-INR-24',
    licensePlateFull: 'B 2491 KZX',
    operationalStatus: 'Active',
    availabilityStatus: 'Available',
    maintenanceStatus: 'Optimal',
    rentalStatus: 'Idle',
    assignedHub: 'Kantor Bekasi (Blok F8 No. 12A)',
    odometerKm: 21500,
    nextServiceDate: '2026-12-18',
  },
  {
    unitId: 'VH-GG-003',
    modelId: 'VM-TYT-ZNX-24',
    licensePlateFull: 'B 1089 KZN',
    operationalStatus: 'Active',
    availabilityStatus: 'Available',
    maintenanceStatus: 'Optimal',
    rentalStatus: 'Idle',
    assignedHub: 'Garasi Bekasi (Blok E7 No. 1)',
    odometerKm: 9850,
    nextServiceDate: '2027-01-05',
  },
  {
    unitId: 'VH-GG-004',
    modelId: 'VM-HND-BRV-24',
    licensePlateFull: 'B 1945 KZB',
    operationalStatus: 'Active',
    availabilityStatus: 'Available',
    maintenanceStatus: 'Optimal',
    rentalStatus: 'Idle',
    assignedHub: 'Garasi Bekasi (Blok E7 No. 1)',
    odometerKm: 11200,
    nextServiceDate: '2026-12-22',
  },
  {
    unitId: 'VH-GG-005',
    modelId: 'VM-MTS-XPD-24',
    licensePlateFull: 'B 2108 KZM',
    operationalStatus: 'Active',
    availabilityStatus: 'Available',
    maintenanceStatus: 'Optimal',
    rentalStatus: 'Idle',
    assignedHub: 'Garasi Bekasi (Blok E7 No. 1)',
    odometerKm: 14300,
    nextServiceDate: '2026-12-14',
  },
  {
    unitId: 'VH-GG-006',
    modelId: 'VM-TYT-FTG-24',
    licensePlateFull: 'B 1177 KZF',
    operationalStatus: 'Active',
    availabilityStatus: 'Available',
    maintenanceStatus: 'Optimal',
    rentalStatus: 'Idle',
    assignedHub: 'Kantor Bekasi (Blok F8 No. 12A)',
    odometerKm: 12900,
    nextServiceDate: '2027-01-12',
  },
  {
    unitId: 'VH-GG-007',
    modelId: 'VM-MTS-NPJ-24',
    licensePlateFull: 'B 1500 KZP',
    operationalStatus: 'Active',
    availabilityStatus: 'Available',
    maintenanceStatus: 'Optimal',
    rentalStatus: 'Idle',
    assignedHub: 'Garasi Bekasi (Blok E7 No. 1)',
    odometerKm: 15100,
    nextServiceDate: '2027-01-08',
  },
  {
    unitId: 'VH-GG-008',
    modelId: 'VM-TYT-ALP-24',
    licensePlateFull: 'B 8899 GGT',
    operationalStatus: 'Active',
    availabilityStatus: 'Available',
    maintenanceStatus: 'Optimal',
    rentalStatus: 'Idle',
    assignedHub: 'Kantor Bekasi (Blok F8 No. 12A)',
    odometerKm: 8400,
    nextServiceDate: '2027-01-20',
  },
  {
    unitId: 'VH-GG-009',
    modelId: 'VM-TYT-HIC-24',
    licensePlateFull: 'B 7201 GGH',
    operationalStatus: 'Active',
    availabilityStatus: 'Available',
    maintenanceStatus: 'Optimal',
    rentalStatus: 'Idle',
    assignedHub: 'Garasi Bekasi (Blok E7 No. 1)',
    odometerKm: 28400,
    nextServiceDate: '2026-12-05',
  },
  {
    unitId: 'VH-GG-010',
    modelId: 'VM-HND-BRS-24',
    licensePlateFull: 'B 1450 KZR',
    operationalStatus: 'Active',
    availabilityStatus: 'Available',
    maintenanceStatus: 'Optimal',
    rentalStatus: 'Idle',
    assignedHub: 'Garasi Bekasi (Blok E7 No. 1)',
    odometerKm: 16200,
    nextServiceDate: '2026-12-28',
  },
];

/**
 * INITIAL NEWS & ARTICLES (Golden Gemilang Rentcar)
 */
export const INITIAL_NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'NEWS-01',
    titleId: 'Daftar Harga Terbaru Sewa Mobil 2 Baris & 3 Baris di Golden Gemilang Rentcar Bekasi',
    titleEn: 'Updated Daily Rental Rates for 2-Row & 3-Row Vehicles at Golden Gemilang Rentcar',
    category: 'Korporasi & Armada',
    publishedAt: '2026-11-08',
    author: 'Admin Golden Gemilang Transindo',
    readTimeMinutes: 3,
    imageUrl: GENERATED_IMAGES.innovaReborn,
    excerptId:
      'Nikmati tarif spesial sewa mobil 2 baris mulai Rp 425rb–450rb/hari (Brio, Agya, Raize, Jazz) dan 3 baris mulai Rp 425rb–750rb/hari di Tambun Utara, Bekasi.',
    excerptEn:
      'Enjoy special daily rates starting from IDR 425k/day for 2-row and 3-row family & corporate vehicles at Panorama Bekasi Residence.',
    contentId:
      'PT. Golden Gemilang Transindo (Golden Gemilang Rentcar) terus berkomitmen menghadirkan armada lengkap yang bersih dan terawat. Untuk kategori mobil 2 baris seperti Suzuki S-Presso, Toyota New Agya, Honda Brio Satya, Brio RS, Toyota Raize GR, dan Honda Jazz RS tersedia dengan harga Rp 450.000/hari. Sementara untuk kategori 3 baris tersedia Avanza, Xenia, Ertiga, Sigra, Livina, BR-V N7X, Xpander Ultimate, Innova Reborn, Innova Zenix Hybrid, hingga Fortuner GR Sport dan Pajero Sport Dakar.',
    contentEn:
      'PT. Golden Gemilang Transindo provides a complete lineup of 2-row city cars, 3-row family MPVs, rugged SUVs, and luxury chauffeur-driven vehicles in Bekasi and Jabodetabek.',
    featured: true,
  },
  {
    id: 'NEWS-02',
    titleId: 'Layanan Antar Jemput PP Bandara & Sewa Mobil + Driver New Alphard & Hiace Commuter',
    titleEn: 'Airport Transfer & Chauffeur-Driven New Alphard & Hiace Commuter Services',
    category: 'Ekspansi Layanan',
    publishedAt: '2026-11-01',
    author: 'Tim Operasional Golden Gemilang',
    readTimeMinutes: 4,
    imageUrl: GENERATED_IMAGES.alphardDriver,
    excerptId:
      'Butuh kendaraan mewah untuk acara pernikahan, tamu VIP, atau rombongan wisata keluarga? Tersedia New Alphard + Driver dan Hiace Commuter + Driver.',
    excerptEn:
      'Need VIP luxury transport or group tour vehicles? Book our Toyota New Alphard + Driver or Hiace Commuter + Driver packages.',
    contentId:
      'Selain melayani sewa mobil lepas kunci harian dan bulanan, Golden Gemilang Rentcar juga menyediakan layanan Mobil Family + Driver menggunakan Toyota New Alphard 2.5 G CVT dan Toyota Hiace Commuter. Sangat cocok untuk perjalanan wisata keluarga, rombongan kantor, pernikahan VIP, maupun layanan antar-jemput PP Bandara Soekarno-Hatta dan Halim Perdanakusuma.',
    contentEn:
      'In addition to self-drive daily and monthly rentals, Golden Gemilang Rentcar offers chauffeur-driven Toyota New Alphard and Hiace Commuter packages for family tours, VIP events, and airport transfers.',
    featured: true,
  },
  {
    id: 'NEWS-03',
    titleId: 'Tips Sewa Mobil Lepas Kunci Aman & Nyaman di Panorama Bekasi Residence Tambun Utara',
    titleEn: 'Tips for Hassle-Free Self-Drive Car Rental in Tambun Utara, Bekasi',
    category: 'Tips Operasional',
    publishedAt: '2026-10-20',
    author: 'Staff Admin Golden Gemilang',
    readTimeMinutes: 3,
    imageUrl: GENERATED_IMAGES.brvN7x,
    excerptId:
      'Kunjungi kantor kami di Blok F8 No. 12A atau garasi di Blok E7 No. 1 Panorama Bekasi Residence, atau hubungi WhatsApp Admin kami untuk booking instan.',
    excerptEn:
      'Visit our office at Block F8 No. 12A or garage at Block E7 No. 1 Panorama Bekasi Residence, or contact our WhatsApp admins for fast booking.',
    contentId:
      'Untuk kemudahan pemesanan sewa mobil lepas kunci maupun kontrak bulanan/tahunan corporate, pelanggan dapat langsung menghubungi Staff Admin (0852-8254-2696), Admin 1 (0823-1641-0550), atau Admin 2 (0881-0127-00268). Seluruh unit kami di Garasi Blok E7 No. 1 selalu melalui pengecekan kebersihan dan mesin sebelum diserahkan kepada penyewa.',
    contentEn:
      'For fast self-drive or corporate contract bookings, contact our admins directly via WhatsApp or visit our office and garage at Panorama Bekasi Residence, Satriajaya, Tambun Utara.',
    featured: false,
  },
];

export const INITIAL_VISITOR_DAILY_STATS: VisitorDailyStat[] = [
  { dateLabel: '02 Nov', visitors: 320, pageViews: 940, inquiries: 18 },
  { dateLabel: '03 Nov', visitors: 385, pageViews: 1120, inquiries: 22 },
  { dateLabel: '04 Nov', visitors: 440, pageViews: 1350, inquiries: 27 },
  { dateLabel: '05 Nov', visitors: 475, pageViews: 1480, inquiries: 29 },
  { dateLabel: '06 Nov', visitors: 530, pageViews: 1690, inquiries: 34 },
  { dateLabel: '07 Nov', visitors: 590, pageViews: 1840, inquiries: 39 },
  { dateLabel: 'Hari Ini', visitors: 645, pageViews: 2050, inquiries: 44 },
];

export const INITIAL_VISITOR_LOGS: VisitorLogEntry[] = [
  {
    id: 'VIS-901',
    timestamp: 'Baru saja',
    pageRoute: 'vehicle-detail',
    pageTitle: 'Sewa Mobil Toyota Innova Reborn G Diesel',
    visitorSource: 'Pencarian Organik (Google)',
    deviceType: 'Mobile',
    cityLocation: 'Tambun Utara, Bekasi',
  },
  {
    id: 'VIS-900',
    timestamp: '3 menit lalu',
    pageRoute: 'fleet',
    pageTitle: 'Katalog Harga Mobil 2 Baris & 3 Baris',
    visitorSource: 'Kampanye WhatsApp',
    deviceType: 'Mobile',
    cityLocation: 'Bekasi Utara',
  },
  {
    id: 'VIS-899',
    timestamp: '8 menit lalu',
    pageRoute: 'contact',
    pageTitle: 'Booking Lepas Kunci & Antar Jemput Bandara',
    visitorSource: 'Akses Langsung',
    deviceType: 'Desktop',
    cityLocation: 'Jakarta Timur',
  },
  {
    id: 'VIS-898',
    timestamp: '14 menit lalu',
    pageRoute: 'services',
    pageTitle: 'Layanan Sewa Harian, Mingguan, Bulanan & Corporate',
    visitorSource: 'Referral Korporat B2B',
    deviceType: 'Desktop',
    cityLocation: 'Cikarang',
  },
];

export const SERVICE_OFFICE_LOCATIONS: ServiceOfficeLocation[] = [
  {
    id: 'LOC-BKS-OFFICE',
    roleId: 'Kantor Pusat',
    roleEn: 'Head Office',
    city: 'Kantor Utama — Bekasi Utara',
    regionGroup: 'Jawa & Bali',
    address:
      'Panorama Bekasi Residence, Blok F8 No. 12A & Blok F10 No. 12A, Satriajaya, Tambun Utara, Bekasi Utara 17511',
    phone: '0852-8254-2696',
    email: 'gegerentcarbekasi@gmail.com',
    lat: -6.2145,
    lng: 107.0625,
  },
  {
    id: 'LOC-BKS-GARAGE',
    roleId: 'Titik Layanan',
    roleEn: 'Service Point',
    city: 'Garasi Armada — Tambun Utara',
    regionGroup: 'Jawa & Bali',
    address:
      'Panorama Bekasi Residence, Blok E7 No. 1, Satriajaya, Tambun Utara, Bekasi Utara, Kode Pos 17511',
    phone: '0823-1641-0550',
    email: 'gegerentcarbekasi@gmail.com',
    lat: -6.2148,
    lng: 107.0629,
  },
  {
    id: 'LOC-AIRPORT-JKT',
    roleId: 'Titik Layanan',
    roleEn: 'Service Point',
    city: 'Layanan Antar Jemput PP Bandara',
    regionGroup: 'Jawa & Bali',
    address:
      'Melayani Penjemputan & Pengantaran Bandara Soekarno-Hatta (CGK) & Bandara Halim Perdanakusuma (HLP)',
    phone: '0881-0127-00268',
    email: 'gegerentcarbekasi@gmail.com',
    lat: -6.1256,
    lng: 106.6558,
  },
];

export const INITIAL_HERO_STATS: HeroStatItem[] = [
  {
    id: 'HS-01',
    valueText: 'Est. 2023',
    labelId: 'PT. Golden Gemilang Transindo',
    labelEn: 'PT. Golden Gemilang Transindo',
    accentColor: 'red',
    bindToLiveFleet: false,
  },
  {
    id: 'HS-02',
    valueText: '33 Tipe',
    labelId: '148 Ready / 191 Total Unit',
    labelEn: '148 Ready / 191 Total Units',
    accentColor: 'white',
    bindToLiveFleet: true,
  },
  {
    id: 'HS-03',
    valueText: '425rb',
    labelId: 'Harga Mulai Per Hari/Tanggal',
    labelEn: 'Starting Daily Rate',
    accentColor: 'red',
    bindToLiveFleet: false,
  },
  {
    id: 'HS-04',
    valueText: 'Blok F8/12A',
    labelId: 'Kantor Panorama Bekasi Residence',
    labelEn: 'Office at Panorama Bekasi Residence',
    accentColor: 'white',
    bindToLiveFleet: false,
  },
  {
    id: 'HS-05',
    valueText: 'Blok E7/1',
    labelId: 'Garasi Utama Tambun Utara 17511',
    labelEn: 'Main Garage Tambun Utara 17511',
    accentColor: 'white',
    bindToLiveFleet: false,
  },
  {
    id: 'HS-06',
    valueText: '24 Jam',
    labelId: 'Layanan Lepas Kunci, +Supir & Bandara',
    labelEn: 'Self-Drive, +Driver & Airport Service',
    accentColor: 'red',
    bindToLiveFleet: false,
  },
];

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'srv-pers-selfdrive',
    segment: 'personal',
    subCategory: 'lepas-kunci',
    numberIndex: '01',
    title: 'Sewa Mobil Lepas Kunci (Self-Drive)',
    shortDescription:
      'Sewa mobil lepas kunci 24 jam dengan pilihan unit 2 baris & 3 baris terlengkap mulai Rp 425.000/hari.',
    fullDescription:
      'Nikmati kebebasan dan privasi berkendara bersama keluarga atau rekan kerja. Tersedia pilihan mobil 2 baris (Brio, Agya, Ayla, S-Presso, Raize, Jazz, Yaris, HR-V) dan mobil 3 baris (Avanza, Xenia, Sigra, Ertiga, Livina, Veloz, BR-V, Xpander, Innova, Fortuner, Pajero) dalam kondisi bersih dan terawat.',
    targetCustomer: 'Rental Mobil Keluarga, Ekonomi & Mobilitas Pribadi',
    benefits: [
      'Harga hemat mulai Rp 425rb/hari (2 baris & 3 baris)',
      'Proses booking cepat melalui WhatsApp Admin',
      'Unit terawat di Garasi Blok E7 No. 1 Panorama Bekasi Residence',
    ],
    rentalOptions: ['Sewa Per Hari / Pertanggal', 'Paket Mingguan', 'Paket Bulanan'],
    relevantCategories: ['City Car', 'Hatchback', 'MPV', 'SUV'],
    imageUrl: GENERATED_IMAGES.brioRs,
    ctaLabel: 'Booking Lepas Kunci via WA',
    featuredOnHome: true,
  },
  {
    id: 'srv-pers-withdriver',
    segment: 'personal',
    subCategory: 'plus-driver',
    numberIndex: '02',
    title: 'Sewa Mobil dengan Supir (Plus Driver)',
    shortDescription:
      'Perjalanan nyaman bebas lelah dengan dukungan supir berpengalaman, ramah, dan hafal rute.',
    fullDescription:
      'Cocok untuk perjalanan keluarga, wisata luar kota, kunjungan bisnis, maupun acara pernikahan. Tersedia paket mobil + driver termasuk untuk armada khusus Toyota New Alphard 2.5 G CVT dan Toyota Hiace Commuter.',
    targetCustomer: 'Keluarga, Tamu VIP & Wisatawan Dalam/Luar Kota',
    benefits: [
      'Supir sopan, tepat waktu, dan berpengalaman rute dalam & luar kota',
      'Tersedia unit MPV, SUV, hingga New Alphard & Hiace Commuter + Driver',
      'Perjalanan aman dan nyaman sesuai moto "Drive in Elegance"',
    ],
    rentalOptions: ['Paket Harian + Supir', 'Perjalanan Luar Kota', 'Mobil Family + Driver'],
    relevantCategories: ['MPV', 'SUV', 'Premium / Luxury', 'Commercial Vehicle'],
    imageUrl: GENERATED_IMAGES.innovaZenix,
    ctaLabel: 'Pesan Mobil + Supir',
    featuredOnHome: true,
  },
  {
    id: 'srv-pers-airport',
    segment: 'personal',
    subCategory: 'bandara-wisata',
    numberIndex: '03',
    title: 'Antar Jemput PP Bandara (Airport Transfer)',
    shortDescription:
      'Layanan antar-jemput tepat waktu dari Bekasi & Jabodetabek ke Bandara Soekarno-Hatta & Halim PP.',
    fullDescription:
      'Tak perlu khawatir ketinggalan jadwal penerbangan. Tim pengemudi Golden Gemilang Rentcar siap menjemput Anda tepat waktu di rumah, kantor, atau langsung di terminal kedatangan bandara.',
    targetCustomer: 'Penumpang Bandara, Keluarga & Tamu Bisnis',
    benefits: [
      'Siaga penjemputan 24 jam sesuai jadwal penerbangan Anda',
      'Kabin luas untuk penumpang beserta koper bagasi',
      'Tarif transparan untuk sekali jalan (drop-off) maupun pulang-pergi (PP)',
    ],
    rentalOptions: ['Drop-Off Bandara', 'Penjemputan Bandara', 'Antar Jemput PP Bandara'],
    relevantCategories: ['MPV', 'SUV', 'Premium / Luxury', 'Commercial Vehicle'],
    imageUrl: GENERATED_IMAGES.xpanderUltimate,
    ctaLabel: 'Pesan Antar Jemput Bandara',
    featuredOnHome: true,
  },
  {
    id: 'srv-pers-tour',
    segment: 'personal',
    subCategory: 'bandara-wisata',
    numberIndex: '04',
    title: 'Rental Mobil Khusus Wisata & Keluarga',
    shortDescription:
      'Armada Hiace Commuter, Innova Reborn, Zenix & SUV untuk liburan keluarga dan rombongan wisata.',
    fullDescription:
      'Rencanakan liburan bersama keluarga besar atau rekan kantor menggunakan armada wisata kami. Tersedia Toyota Hiace Commuter + Driver untuk rombongan hingga 15 penumpang maupun MPV dan SUV keluarga.',
    targetCustomer: 'Rombongan Wisata, Keluarga Besar & Acara Ziarah/Gathering',
    benefits: [
      'Kabin ber-AC dingin dengan kursi nyaman untuk perjalanan jauh',
      'Pilihan Hiace Commuter + Driver (Rp 2,2jt/hari) & New Alphard + Driver (Rp 3jt/hari)',
      'Fleksibel untuk destinasi wisata Jawa Barat, Anyer, Puncak, Bandung & luar kota',
    ],
    rentalOptions: ['Charter Wisata Harian', 'Paket Akhir Pekan', 'Rombongan Hiace + Driver'],
    relevantCategories: ['Commercial Vehicle', 'MPV', 'SUV', 'Premium / Luxury'],
    imageUrl: GENERATED_IMAGES.hiaceCommuter,
    ctaLabel: 'Tanyakan Paket Wisata',
    featuredOnHome: true,
  },
  {
    id: 'srv-corp-fleet',
    segment: 'corporate',
    subCategory: 'corporate-logistik',
    numberIndex: '01',
    title: 'Sewa Harian, Mingguan, Bulanan & Kontrak Corporate',
    shortDescription:
      'Layanan sewa kendaraan jangka pendek hingga kontrak tahunan untuk operasional perusahaan dan instansi.',
    fullDescription:
      'PT. Golden Gemilang Transindo melayani pengadaan mobil operasional perusahaan dengan skema sewa harian, mingguan, bulanan, maupun kontrak tahunan corporate. Membantu efisiensi biaya operasional perusahaan Anda dengan unit yang selalu prima.',
    targetCustomer: 'Perusahaan Swasta, Kawasan Industri Bekasi/Cikarang & Instansi',
    benefits: [
      'Skema durasi sangat fleksibel: Harian, Mingguan, Bulanan & Tahunan',
      'Jaminan perawatan berkala dan kesiapan unit pengganti',
      'Legalitas perusahaan resmi PT. Golden Gemilang Transindo (Est. 2023)',
    ],
    rentalOptions: ['Sewa Bulanan Corporate', 'Kontrak Tahunan Corporate', 'Sewa Harian/Mingguan Dinas'],
    relevantCategories: ['MPV', 'SUV', 'City Car', 'Premium / Luxury', 'Commercial Vehicle'],
    imageUrl: GENERATED_IMAGES.innovaReborn,
    ctaLabel: 'Ajukan Penawaran Corporate',
    featuredOnHome: true,
  },
  {
    id: 'srv-corp-luxury',
    segment: 'corporate',
    subCategory: 'plus-driver',
    numberIndex: '02',
    title: 'Rental Mobil Mewah & VIP Eksekutif',
    shortDescription:
      'Penyediaan New Alphard, Fortuner GR Sport, Pajero Sport Dakar & Innova Zenix Hybrid untuk direksi dan tamu VIP.',
    fullDescription:
      'Hadirkan kesan elegan ("Drive in Elegance") bagi jajaran direksi, tamu kehormatan, maupun acara pernikahan dan event spesial dengan koleksi SUV premium dan Luxury MPV kami.',
    targetCustomer: 'Direksi Perusahaan, Tamu VIP, Event Organizer & Wedding',
    benefits: [
      'Unit tahun muda dengan tampilan gagah dan interior mewah',
      'Pilihan Fortuner GR Sport, New Pajero Dakar, Zenix Hybrid & New Alphard',
      'Tersedia lengkap dengan layanan pengemudi profesional',
    ],
    rentalOptions: ['Sewa VIP Harian + Driver', 'Kontrak Mobil Direksi', 'Paket Wedding & Event'],
    relevantCategories: ['Premium / Luxury', 'SUV', 'MPV'],
    imageUrl: GENERATED_IMAGES.fortunerGrSport,
    ctaLabel: 'Pesan Armada Mewah VIP',
    featuredOnHome: true,
  },
  {
    id: 'srv-corp-logistics',
    segment: 'corporate',
    subCategory: 'corporate-logistik',
    numberIndex: '03',
    title: 'Rental Mobil Komersil, Operasional & Logistik',
    shortDescription:
      'Dukungan kendaraan transportasi, komersial, dan mobilitas tim lapangan untuk proyek & logistik.',
    fullDescription:
      'Mendukung kelancaran transportasi karyawan, pengiriman dokumen/barang, serta operasional proyek di kawasan industri Bekasi, Tambun, Cikarang, dan Jabodetabek.',
    targetCustomer: 'Perusahaan Logistik, Kontraktor, Manufaktur & UMKM',
    benefits: [
      'Armada tangguh siap kerja untuk rute dalam kota maupun antarkota',
      'Perawatan rutin ditangani oleh tim mekanik garasi kami',
      'Harga kompetitif untuk sewa kolektif beberapa unit',
    ],
    rentalOptions: ['Kontrak Operasional Bulanan', 'Sewa Kendaraan Komersial', 'Transportasi Tim Proyek'],
    relevantCategories: ['MPV', 'SUV', 'Commercial Vehicle'],
    imageUrl: GENERATED_IMAGES.pajeroDakar,
    ctaLabel: 'Konsultasi Armada Komersil',
    featuredOnHome: false,
  },
];

export const INITIAL_PARTNER_RECORDS: PartnerRecord[] = [
  {
    id: 'PR-GGT-01',
    companyName: 'Rental Mobil Keluarga & Ekonomi (B2C)',
    monogram: 'KE',
    industryCategory: 'Hospitality & Aviation',
    collaborationTitle: 'Layanan Sewa Lepas Kunci 2 Baris & 3 Baris Harian / Mingguan',
    collaborationDescription:
      'Penyediaan unit City Car (Brio, Agya, Ayla, Jazz, Raize) dan MPV Keluarga (Avanza, Xenia, Ertiga, Sigra, Livina, Veloz, BR-V, Xpander) untuk warga Bekasi dan sekitarnya.',
    projectHighlight: 'Tarif Hemat Mulai Rp 425.000/Hari · Unit Bersih & Wangi',
    fleetScaleSummary: 'Armada 2 Baris & 3 Baris Lengkap',
    engagementPeriod: 'Sewa Harian, Mingguan & Bulanan',
    isPlaceholderTemplate: false,
  },
  {
    id: 'PR-GGT-02',
    companyName: 'Perusahaan & Kawasan Industri Bekasi – Cikarang (B2B)',
    monogram: 'KI',
    industryCategory: 'Manufacturing & Logistics',
    collaborationTitle: 'Kontrak Sewa Mobil Operasional Bulanan & Tahunan Corporate',
    collaborationDescription:
      'Penyediaan Toyota Innova Reborn Diesel, Innova Zenix Hybrid, Avanza, dan Xpander untuk mobilitas staf serta manajemen perusahaan.',
    projectHighlight: 'Dukungan Perawatan Berkala & Unit Pengganti Siaga',
    fleetScaleSummary: 'Innova Reborn, Zenix Hybrid & MPV Operasional',
    engagementPeriod: 'Kontrak Bulanan & Tahunan Corporate',
    isPlaceholderTemplate: false,
  },
  {
    id: 'PR-GGT-03',
    companyName: 'Layanan Tamu VIP, Wedding & Eksekutif',
    monogram: 'VP',
    industryCategory: 'Financial & Banking',
    collaborationTitle: 'Rental Mobil Mewah New Alphard, Fortuner GR Sport & Pajero Dakar',
    collaborationDescription:
      'Layanan sewa mobil mewah lengkap dengan pengemudi berpengalaman untuk penjemputan tamu VIP, acara pernikahan, dan perjalanan dinas direksi.',
    projectHighlight: 'Standar "Drive in Elegance" dengan Driver Profesional',
    fleetScaleSummary: 'New Alphard 2.5 G, Fortuner GR Sport & Pajero Dakar',
    engagementPeriod: 'Charter Harian VIP & Kontrak Eksekutif',
    isPlaceholderTemplate: false,
  },
  {
    id: 'PR-GGT-04',
    companyName: 'Perjalanan Wisata Keluarga & Antar Jemput Bandara',
    monogram: 'WB',
    industryCategory: 'Energy & Infrastructure',
    collaborationTitle: 'Armada Wisata Hiace Commuter + Driver & Airport Transfer 24 Jam',
    collaborationDescription:
      'Melayani antar-jemput PP Bandara Soekarno-Hatta / Halim serta perjalanan wisata rombongan keluarga dan kantor ke berbagai destinasi.',
    projectHighlight: 'Penjemputan Tepat Waktu & Kabin Rombongan Nyaman',
    fleetScaleSummary: 'Toyota Hiace Commuter + Driver & MPV Keluarga',
    engagementPeriod: 'Layanan Antar Jemput PP & Paket Wisata',
    isPlaceholderTemplate: false,
  },
];

export const PORTFOLIO_TESTIMONIAL_TEMPLATES: TestimonialRecord[] = [
  {
    id: 'TM-GG-01',
    clientDivision: 'Pelanggan Sewa Lepas Kunci & Keluarga',
    industrySector: 'Tambun Utara, Bekasi',
    summaryStatement:
      'Proses sewa mobil lepas kunci di Golden Gemilang Rentcar sangat cepat, adminnya ramah, dan unit Honda BR-V N7X maupun Innova Reborn selalu bersih serta wangi saat diambil di garasi Panorama Bekasi Residence.',
    fleetScope: 'Sewa Harian & Mingguan Mobil 3 Baris',
    verificationNote: 'Pelanggan Terverifikasi — Golden Gemilang Rentcar',
  },
  {
    id: 'TM-GG-02',
    clientDivision: 'Mitra Kontrak Operasional Corporate & Wisata',
    industrySector: 'Bekasi & Jabodetabek',
    summaryStatement:
      'Sangat terbantu dengan layanan antar jemput PP Bandara dan sewa bulanan corporate dari PT. Golden Gemilang Transindo. Pilihan unitnya lengkap dari Avanza, Fortuner GR Sport hingga New Alphard + Driver.',
    fleetScope: 'Sewa Bulanan Corporate & Antar Jemput Bandara',
    verificationNote: 'Mitra Korporat — PT. Golden Gemilang Transindo',
  },
];

export const CONTACT_INFORMATION: ContactInformation = {
  headquartersName: 'PT. GOLDEN GEMILANG TRANSINDO (Golden Gemilang Rentcar)',
  streetAddress:
    'Panorama Bekasi Residence, Satriajaya, Tambun Utara, Bekasi Utara (Kantor: Blok F8 No. 12A · Garasi: Blok E7 No. 1)',
  officeAddressDetail: 'Blok F8 No. 12A & Blok F10 No. 12A, Panorama Bekasi Residence',
  garageAddressDetail: 'Blok E7 No. 1, Panorama Bekasi Residence',
  districtCity: 'Satriajaya, Tambun Utara, Bekasi Utara — Jawa Barat',
  postalCode: '17511',
  country: 'Indonesia',
  businessEmail: 'gegerentcarbekasi@gmail.com',
  fleetDeskEmail: 'gegerentcarbekasi@gmail.com',
  phoneDisplay: '0852-8254-2696',
  phoneDial: '+6285282542696',
  whatsappNumber: '6285282542696',
  whatsappDisplay: '0852-8254-2696 (Staff Admin)',
  adminContacts: [
    {
      label: 'Staff Admin (WA)',
      phoneDisplay: '0852-8254-2696',
      whatsappNumber: '6285282542696',
      type: 'WhatsApp',
    },
    {
      label: 'Admin 1 (Call & WA)',
      phoneDisplay: '0823-1641-0550',
      whatsappNumber: '6282316410550',
      type: 'Call & WhatsApp',
    },
    {
      label: 'Admin 2 (WA)',
      phoneDisplay: '0881-0127-00268',
      whatsappNumber: '62881012700268',
      type: 'WhatsApp',
    },
    {
      label: 'Hotline Kontak',
      phoneDisplay: '0813-1555-8989',
      whatsappNumber: '6281315558989',
      type: 'Call & WhatsApp',
    },
  ],
  socialMedia: {
    instagramHandle: '@sewamobiltambun',
    instagramUrl: 'https://www.instagram.com/sewamobiltambun',
    tiktokHandle: '@sewamobiltambun2',
    tiktokUrl: 'https://www.tiktok.com/@sewamobiltambun2',
  },
  operatingHours: [
    { days: 'Layanan Booking & Bantuan WhatsApp', hours: 'Siaga 24 Jam / Setiap Hari' },
    { days: 'Kantor (Blok F8 No. 12A)', hours: 'Senin – Minggu · 07:00 – 22:00 WIB' },
    { days: 'Garasi (Blok E7 No. 1)', hours: 'Serah Terima & Antar Jemput Unit 24 Jam' },
  ],
  mapEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=107.0480%2C-6.2240%2C107.0770%2C-6.2050&layer=mapnik&marker=-6.2145%2C107.0625',
  coordinates: {
    lat: -6.2145,
    lng: 107.0625,
  },
};
