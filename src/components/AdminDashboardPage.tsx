import React, { useState } from 'react';
import {
  Users,
  CarFront,
  Newspaper,
  DollarSign,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Eye,
  TrendingUp,
  Activity,
  RotateCcw,
  Save,
  X,
  ArrowUpRight,
  Layers,
  LogOut,
  Globe,
  ShieldCheck,
  ExternalLink,
  Briefcase,
  Wrench,
  BarChart3,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { AdminAuthSession } from './AdminLoginPage';
import {
  FuelType,
  HeroStatItem,
  IndorentFleetCluster,
  Language,
  NewsArticle,
  PageRoute,
  PartnerRecord,
  ServiceItem,
  ServiceSubCategory,
  TransmissionType,
  VehicleCategory,
  VehicleModel,
  VehicleUnit,
  VisitorDailyStat,
  VisitorLogEntry,
} from '../types/mobility';
import {
  GENERATED_IMAGES,
  INITIAL_HERO_STATS,
  INITIAL_PARTNER_RECORDS,
  SERVICES_DATA,
} from '../data/mobilityData';
import {
  computeFleetWideTotals,
  computeModelInventorySummary,
  formatCurrencyIdr,
  getVehicleDailyIdr,
  getVehicleMonthlyIdr,
  getVehiclePrimaryImage,
} from '../utils/fleetLogic';

interface AdminDashboardPageProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  adminSession: AdminAuthSession;
  onLogout: () => void;
  vehicles: VehicleModel[];
  units: VehicleUnit[];
  newsArticles: NewsArticle[];
  heroStats?: HeroStatItem[];
  services?: ServiceItem[];
  partners?: PartnerRecord[];
  visitorStats: VisitorDailyStat[];
  visitorLogs: VisitorLogEntry[];
  onSaveVehicle: (vehicle: VehicleModel, isNew: boolean) => void;
  onDeleteVehicle: (vehicleId: string) => void;
  onSaveHeroStats?: (nextStats: HeroStatItem[]) => void;
  onSaveService?: (service: ServiceItem, isNew: boolean) => void;
  onDeleteService?: (serviceId: string) => void;
  onSavePartner?: (partner: PartnerRecord, isNew: boolean) => void;
  onDeletePartner?: (partnerId: string) => void;
  onAddNewsArticle: (article: NewsArticle) => void;
  onDeleteNewsArticle: (articleId: string) => void;
  onSimulateVisitor: () => void;
  onResetDefaultData: () => void;
  onSelectVehicle: (vehicleId: string) => void;
  onNavigate: (page: PageRoute) => void;
}

type AdminTab =
  | 'overview'
  | 'hero-stats'
  | 'units'
  | 'catalog'
  | 'services'
  | 'portfolio'
  | 'news';

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  lang,
  onToggleLang,
  adminSession,
  onLogout,
  vehicles,
  units,
  newsArticles,
  heroStats = INITIAL_HERO_STATS,
  services = SERVICES_DATA,
  partners = INITIAL_PARTNER_RECORDS,
  visitorStats,
  visitorLogs,
  onSaveVehicle,
  onDeleteVehicle,
  onSaveHeroStats,
  onSaveService,
  onDeleteService,
  onSavePartner,
  onDeletePartner,
  onAddNewsArticle,
  onDeleteNewsArticle,
  onSimulateVisitor,
  onResetDefaultData,
  onSelectVehicle,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Vehicle Form State
  const [editingVehicle, setEditingVehicle] = useState<VehicleModel | null>(null);
  const [isAddingNewVehicle, setIsAddingNewVehicle] = useState(false);

  // Vehicle Form Fields
  const [vBrand, setVBrand] = useState('Toyota');
  const [vModel, setVModel] = useState('');
  const [vYear, setVYear] = useState(2025);
  const [vCluster, setVCluster] = useState<IndorentFleetCluster>('MPV');
  const [vCategory, setVCategory] = useState<VehicleCategory>('MPV');
  const [vTransmission, setVTransmission] = useState<TransmissionType>('Automatic');
  const [vFuel, setVFuel] = useState<FuelType>('Diesel');
  const [vPassengers, setVPassengers] = useState(7);
  const [vDailyIdr, setVDailyIdr] = useState(950000);
  const [vMonthlyIdr, setVMonthlyIdr] = useState(14500000);
  const [vTotalUnits, setVTotalUnits] = useState(25);
  const [vAvailableUnits, setVAvailableUnits] = useState(12);
  const [vDescId, setVDescId] = useState('');
  const [vImageUrl, setVImageUrl] = useState<string>(GENERATED_IMAGES.innovaReborn);

  // Hero Stat Form State (Statistik & Komposisi Angka Beranda)
  const [editingStatId, setEditingStatId] = useState<string | null>(null);
  const [statValueText, setStatValueText] = useState('');
  const [statLabelId, setStatLabelId] = useState('');
  const [statAccentColor, setStatAccentColor] = useState<'red' | 'white' | 'emerald'>('red');
  const [statBindLive, setStatBindLive] = useState(false);

  // Service Form State (Kelola Layanan)
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isAddingNewService, setIsAddingNewService] = useState(true);
  const [srvTitle, setSrvTitle] = useState('');
  const [srvSegment, setSrvSegment] = useState<'personal' | 'corporate' | 'both'>('personal');
  const [srvSubCategory, setSrvSubCategory] = useState<ServiceSubCategory>('lepas-kunci');
  const [srvNumberIndex, setSrvNumberIndex] = useState('05');
  const [srvShortDesc, setSrvShortDesc] = useState('');
  const [srvFullDesc, setSrvFullDesc] = useState('');
  const [srvTargetCustomer, setSrvTargetCustomer] = useState('');
  const [srvBenefitsText, setSrvBenefitsText] = useState('');
  const [srvOptionsText, setSrvOptionsText] = useState('Sewa Harian, Paket Mingguan, Paket Bulanan');
  const [srvCtaLabel, setSrvCtaLabel] = useState('Booking Layanan via WA');
  const [srvImageUrl, setSrvImageUrl] = useState<string>(GENERATED_IMAGES.innovaReborn);

  // Portfolio / Partner Form State (Kelola Portofolio)
  const [editingPartner, setEditingPartner] = useState<PartnerRecord | null>(null);
  const [isAddingNewPartner, setIsAddingNewPartner] = useState(true);
  const [prtCompanyName, setPrtCompanyName] = useState('');
  const [prtMonogram, setPrtMonogram] = useState('');
  const [prtIndustry, setPrtIndustry] =
    useState<PartnerRecord['industryCategory']>('Manufacturing & Logistics');
  const [prtCollabTitle, setPrtCollabTitle] = useState('');
  const [prtCollabDesc, setPrtCollabDesc] = useState('');
  const [prtHighlight, setPrtHighlight] = useState('');
  const [prtFleetScale, setPrtFleetScale] = useState('');
  const [prtPeriod, setPrtPeriod] = useState('Kontrak Bulanan & Tahunan Corporate');

  // News Form State
  const [newsTitleId, setNewsTitleId] = useState('');
  const [newsCategory, setNewsCategory] =
    useState<NewsArticle['category']>('Korporasi & Armada');
  const [newsAuthor, setNewsAuthor] = useState('Tim Manajemen Armada');
  const [newsExcerptId, setNewsExcerptId] = useState('');
  const [newsContentId, setNewsContentId] = useState('');
  const [newsImage, setNewsImage] = useState<string>(GENERATED_IMAGES.heroFleet);

  const fleetTotals = computeFleetWideTotals(vehicles, units);

  // Visitor KPI computations
  const total7DayVisitors = visitorStats.reduce((acc, s) => acc + s.visitors, 0);
  const total7DayPageViews = visitorStats.reduce((acc, s) => acc + s.pageViews, 0);
  const todayVisitors =
    visitorStats.length > 0 ? visitorStats[visitorStats.length - 1].visitors : 0;
  const maxDailyVisitors = Math.max(...visitorStats.map((s) => s.visitors), 1);

  const showToast = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => {
      setStatusBanner(null);
    }, 4000);
  };

  // Start adding new vehicle
  const handleStartAddVehicle = () => {
    setIsAddingNewVehicle(true);
    setEditingVehicle(null);
    setVBrand('Toyota');
    setVModel('');
    setVYear(2025);
    setVCluster('MPV');
    setVCategory('MPV');
    setVTransmission('Automatic');
    setVFuel('Petrol');
    setVPassengers(7);
    setVDailyIdr(1100000);
    setVMonthlyIdr(16500000);
    setVTotalUnits(20);
    setVAvailableUnits(15);
    setVDescId(
      'Unit armada korporat generasi terbaru dengan efisiensi bahan bakar optimal dan dukungan layanan darurat 24 jam.'
    );
    setVImageUrl(GENERATED_IMAGES.innovaReborn);
    setActiveTab('catalog');
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  // Start editing existing vehicle
  const handleStartEditVehicle = (vehicle: VehicleModel) => {
    const inv = computeModelInventorySummary(vehicle.id, units, vehicle);
    setIsAddingNewVehicle(false);
    setEditingVehicle(vehicle);
    setVBrand(vehicle.brand);
    setVModel(vehicle.model);
    setVYear(vehicle.year);
    setVCluster(vehicle.indorentCluster || 'MPV');
    setVCategory(vehicle.category);
    setVTransmission(vehicle.transmission);
    setVFuel(vehicle.fuelType);
    setVPassengers(vehicle.passengerCapacity);
    setVDailyIdr(getVehicleDailyIdr(vehicle));
    setVMonthlyIdr(getVehicleMonthlyIdr(vehicle));
    setVTotalUnits(inv.totalUnits);
    setVAvailableUnits(inv.availableUnits);
    setVDescId(vehicle.descriptionId || vehicle.description);
    setVImageUrl(getVehiclePrimaryImage(vehicle));
    setActiveTab('catalog');
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  const handleVehicleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vBrand.trim() || !vModel.trim()) return;

    const dailyUsd = Math.max(25, Math.round(vDailyIdr / 15500));
    const monthlyUsd = Math.max(400, Math.round(vMonthlyIdr / 15500));

    if (editingVehicle && !isAddingNewVehicle) {
      const safeTotal = Math.max(0, Number(vTotalUnits));
      const safeAvail = Math.min(safeTotal, Math.max(0, Number(vAvailableUnits)));
      const updated: VehicleModel = {
        ...editingVehicle,
        brand: vBrand.trim(),
        model: vModel.trim(),
        year: Number(vYear) || 2025,
        indorentCluster: vCluster,
        category: vCategory,
        transmission: vTransmission,
        fuelType: vFuel,
        passengerCapacity: Number(vPassengers) || 5,
        dailyRateIdr: Number(vDailyIdr) || 500000,
        monthlyRateIdr: Number(vMonthlyIdr) || 8000000,
        dailyBaseRate: dailyUsd,
        monthlyCorporateRate: monthlyUsd,
        totalUnitsOverride: safeTotal,
        availableUnitsOverride: safeAvail,
        status: safeAvail > 0 ? 'Available' : 'High Demand',
        descriptionId: vDescId.trim() || editingVehicle.descriptionId || editingVehicle.description,
        description: vDescId.trim() || editingVehicle.description,
        images: [
          {
            url: vImageUrl,
            caption: `${vBrand.trim()} ${vModel.trim()}`,
          },
          ...(editingVehicle.images?.slice(1) || []),
        ],
      };
      onSaveVehicle(updated, false);
      setEditingVehicle(updated);
      showToast(
        lang === 'id'
          ? `Tersimpan ke Katalog Depan: ${updated.brand} ${updated.model} — ${formatCurrencyIdr(updated.dailyRateIdr)}/hari · Stok ${safeAvail}/${safeTotal} Unit.`
          : `Saved to Public Catalog: ${updated.brand} ${updated.model} (${safeAvail}/${safeTotal} Units).`
      );
    } else {
      const newId = `VM-${vBrand.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-3)}`;
      const safeTotal = Math.max(0, Number(vTotalUnits));
      const safeAvail = Math.min(safeTotal, Math.max(0, Number(vAvailableUnits)));
      const created: VehicleModel = {
        id: newId,
        slug: `${vBrand.toLowerCase()}-${vModel.toLowerCase().replace(/\s+/g, '-')}`,
        brand: vBrand.trim(),
        model: vModel.trim(),
        year: Number(vYear) || 2025,
        category: vCategory,
        indorentCluster: vCluster,
        images: [
          {
            url: vImageUrl,
            caption: `${vBrand.trim()} ${vModel.trim()}`,
          },
          {
            url: GENERATED_IMAGES.heroFleet,
            caption: `${vBrand.trim()} ${vModel.trim()} Fleet`,
          },
        ],
        transmission: vTransmission,
        fuelType: vFuel,
        passengerCapacity: Number(vPassengers) || 7,
        specifications: {
          engine: vFuel === 'Electric' ? 'Permanent Magnet Synchronous EV Motor' : '2.0L DOHC Dual VVT-i',
          powerOutput: '170 PS / 250 Nm',
          drivetrain: 'Automatic Transmission · FWD/RWD',
          luggageCapacity: '4 Large Suitcases',
          safetyFeatures: [
            'ABS + EBD + Brake Assist',
            'Vehicle Stability Control (VSC)',
            'SRS Airbags & ISOFIX',
            'Rear Parking Camera & Sensors',
          ],
          cabinAmenities: [
            'Dual Zone Automatic Climate Control',
            'Apple CarPlay & Android Auto Head Unit',
            'Ergonomic Executive Cabin Seating',
            'GPS Fleet Telemetry Ready',
          ],
          dimensions: '4.750 mm × 1.830 mm × 1.795 mm',
        },
        shortTaglineId: `Pilihan sewa mobil ${vCluster} ${vBrand.trim()} ${vModel.trim()} untuk keluarga, wisata, dan operasional perusahaan.`,
        shortTaglineEn: `Reliable ${vCluster} corporate and personal rental solution: ${vBrand.trim()} ${vModel.trim()}.`,
        descriptionId:
          vDescId.trim() ||
          `Sewa mobil ${vBrand.trim()} ${vModel.trim()} memberikan kenyamanan dan efisiensi optimal bagi kebutuhan mobilitas Anda.`,
        description:
          vDescId.trim() ||
          `${vBrand.trim()} ${vModel.trim()} delivers dependable corporate and executive mobility.`,
        narrativeParagraph2Id:
          'Setiap kontrak sewa dilengkapi perawatan berkala, unit bersih terawat di Garasi Blok E7 No. 1 Bekasi, serta layanan darurat 24 jam.',
        narrativeParagraph2En:
          'Every rental contract includes scheduled maintenance, clean garage-inspected units, and 24/7 emergency support.',
        suitableForId: [
          'Sewa mobil lepas kunci maupun dengan supir profesional',
          'Antar jemput PP Bandara Soekarno-Hatta & Halim',
          'Sewa harian, mingguan, bulanan & kontrak corporate',
        ],
        suitableForEn: [
          'Self-drive or chauffeur-driven rental',
          'Airport transfer (Soekarno-Hatta & Halim)',
          'Daily, weekly, monthly & corporate annual contracts',
        ],
        dailyBaseRate: dailyUsd,
        monthlyCorporateRate: monthlyUsd,
        dailyRateIdr: Number(vDailyIdr) || 450000,
        monthlyRateIdr: Number(vMonthlyIdr) || 8500000,
        totalUnitsOverride: safeTotal,
        availableUnitsOverride: safeAvail,
        currency: 'IDR',
        rentalPackages: [
          {
            id: `pkg-${newId}-1`,
            label: 'Sewa Mobil Bulanan / Kontrak Corporate',
            durationLabel: '/ Bulan',
            pricePerPeriod: monthlyUsd,
            pricePerPeriodIdr: Number(vMonthlyIdr),
            currency: 'IDR',
            includesDriver: false,
            highlights: [
              'Perawatan Berkala & Suku Cadang',
              'Kendaraan Pengganti (Replacement SLA)',
              'Perpanjangan STNK & Administrasi Pajak',
            ],
          },
          {
            id: `pkg-${newId}-2`,
            label: 'Sewa Harian / Pertanggal',
            durationLabel: '/ Hari',
            pricePerPeriod: dailyUsd,
            pricePerPeriodIdr: Number(vDailyIdr),
            currency: 'IDR',
            includesDriver: true,
            highlights: [
              'Bisa Lepas Kunci / Dengan Supir',
              'Layanan Siaga 24 Jam',
              'Unit Siap Pakai & Bersih',
            ],
          },
        ],
        status: safeAvail > 0 ? 'Available' : 'High Demand',
        featured: true,
        idealFor: ['Corporate Fleet', 'Personal & Family'],
      };

      onSaveVehicle(created, true);
      setIsAddingNewVehicle(false);
      setEditingVehicle(created);
      showToast(
        lang === 'id'
          ? `Berhasil menambahkan mobil baru "${created.brand} ${created.model}" ke katalog publik!`
          : `Added new vehicle "${created.brand} ${created.model}" to the catalog!`
      );
    }
  };

  // Set exact unit stock (Available & Total) and immediately persist to front-end catalog
  const handleSetExactUnits = (
    vehicle: VehicleModel,
    rawTotal: number,
    rawAvailable: number
  ) => {
    const nextTotal = Math.max(0, Math.round(rawTotal));
    const nextAvail = Math.min(nextTotal, Math.max(0, Math.round(rawAvailable)));
    const updated: VehicleModel = {
      ...vehicle,
      totalUnitsOverride: nextTotal,
      availableUnitsOverride: nextAvail,
      status: nextAvail > 0 ? 'Available' : 'High Demand',
    };
    onSaveVehicle(updated, false);
    if (editingVehicle?.id === vehicle.id) {
      setEditingVehicle(updated);
      setVTotalUnits(nextTotal);
      setVAvailableUnits(nextAvail);
    }
    showToast(
      lang === 'id'
        ? `Stok ${vehicle.brand} ${vehicle.model} langsung diperbarui di Katalog Depan: ${nextAvail} siap sewa dari ${nextTotal} total unit.`
        : `Updated unit stock for ${vehicle.brand} ${vehicle.model}: ${nextAvail}/${nextTotal} units.`
    );
  };

  // Hero Stats Handlers (Statistik & Komposisi Beranda)
  const handleStartEditStat = (stat: HeroStatItem) => {
    setEditingStatId(stat.id);
    setStatValueText(stat.valueText);
    setStatLabelId(stat.labelId);
    setStatAccentColor(stat.accentColor);
    setStatBindLive(Boolean(stat.bindToLiveFleet));
  };

  const handleStartAddStat = () => {
    setEditingStatId(null);
    setStatValueText('');
    setStatLabelId('');
    setStatAccentColor('red');
    setStatBindLive(false);
  };

  const handleHeroStatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveHeroStats) return;
    if (!statValueText.trim() && !statBindLive) return;

    if (editingStatId) {
      const next = heroStats.map((item) =>
        item.id === editingStatId
          ? {
              ...item,
              valueText: statValueText.trim() || `${vehicles.length} Tipe`,
              labelId: statLabelId.trim(),
              labelEn: statLabelId.trim(),
              accentColor: statAccentColor,
              bindToLiveFleet: statBindLive,
            }
          : item
      );
      onSaveHeroStats(next);
      showToast('Statistik Beranda berhasil diperbarui dan langsung tampil dengan animasi motion counter!');
    } else {
      const created: HeroStatItem = {
        id: `HS-${Date.now().toString().slice(-4)}`,
        valueText: statValueText.trim() || `${vehicles.length} Tipe`,
        labelId: statLabelId.trim() || 'Informasi Layanan Golden Gemilang',
        labelEn: statLabelId.trim() || 'Golden Gemilang Service Metric',
        accentColor: statAccentColor,
        bindToLiveFleet: statBindLive,
      };
      onSaveHeroStats([...heroStats, created]);
      setEditingStatId(created.id);
      showToast(`Item statistik baru "${created.valueText}" ditambahkan ke komposisi Beranda!`);
    }
  };

  const handleMoveStat = (index: number, direction: -1 | 1) => {
    if (!onSaveHeroStats) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= heroStats.length) return;
    const reordered = [...heroStats];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    onSaveHeroStats(reordered);
    showToast('Urutan komposisi angka Beranda berhasil diperbarui!');
  };

  const handleDeleteStat = (statId: string) => {
    if (!onSaveHeroStats || heroStats.length <= 1) return;
    const next = heroStats.filter((s) => s.id !== statId);
    onSaveHeroStats(next);
    if (editingStatId === statId) {
      handleStartAddStat();
    }
    showToast('Item statistik Beranda telah dihapus.');
  };

  // Service Management Handlers (Kelola Layanan)
  const handleStartAddService = () => {
    setIsAddingNewService(true);
    setEditingService(null);
    setSrvTitle('');
    setSrvSegment('personal');
    setSrvSubCategory('lepas-kunci');
    setSrvNumberIndex(`0${services.length + 1}`);
    setSrvShortDesc('');
    setSrvFullDesc('');
    setSrvTargetCustomer('Pelanggan Keluarga, Wisata & Operasional Perusahaan');
    setSrvBenefitsText(
      'Unit bersih & wangi siap jalan\nProses booking cepat via WhatsApp Admin\nSiaga layanan darurat 24 jam'
    );
    setSrvOptionsText('Sewa Harian / Pertanggal, Paket Mingguan, Paket Bulanan');
    setSrvCtaLabel('Pesan Layanan via WA');
    setSrvImageUrl(GENERATED_IMAGES.innovaReborn);
  };

  const handleStartEditService = (srv: ServiceItem) => {
    setIsAddingNewService(false);
    setEditingService(srv);
    setSrvTitle(srv.title);
    setSrvSegment(srv.segment);
    setSrvSubCategory(srv.subCategory || 'lepas-kunci');
    setSrvNumberIndex(srv.numberIndex);
    setSrvShortDesc(srv.shortDescription);
    setSrvFullDesc(srv.fullDescription);
    setSrvTargetCustomer(srv.targetCustomer);
    setSrvBenefitsText(srv.benefits.join('\n'));
    setSrvOptionsText(srv.rentalOptions.join(', '));
    setSrvCtaLabel(srv.ctaLabel);
    setSrvImageUrl(srv.imageUrl);
  };

  const handleServiceFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveService || !srvTitle.trim()) return;

    const benefitsList = srvBenefitsText
      .split('\n')
      .map((b) => b.trim())
      .filter(Boolean);
    const optionsList = srvOptionsText
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    if (editingService && !isAddingNewService) {
      const updated: ServiceItem = {
        ...editingService,
        title: srvTitle.trim(),
        segment: srvSegment,
        subCategory: srvSubCategory,
        numberIndex: srvNumberIndex.trim() || '01',
        shortDescription: srvShortDesc.trim() || srvFullDesc.trim().slice(0, 140),
        fullDescription: srvFullDesc.trim() || srvShortDesc.trim(),
        targetCustomer: srvTargetCustomer.trim() || 'Pelanggan Personal & Corporate',
        benefits: benefitsList.length > 0 ? benefitsList : editingService.benefits,
        rentalOptions: optionsList.length > 0 ? optionsList : editingService.rentalOptions,
        ctaLabel: srvCtaLabel.trim() || 'Booking via WhatsApp',
        imageUrl: srvImageUrl,
      };
      onSaveService(updated, false);
      setEditingService(updated);
      showToast(`Layanan "${updated.title}" berhasil diperbarui di Beranda & Halaman Layanan!`);
    } else {
      const created: ServiceItem = {
        id: `srv-${Date.now().toString().slice(-4)}`,
        title: srvTitle.trim(),
        segment: srvSegment,
        subCategory: srvSubCategory,
        numberIndex: srvNumberIndex.trim() || `0${services.length + 1}`,
        shortDescription: srvShortDesc.trim() || srvFullDesc.trim().slice(0, 140),
        fullDescription: srvFullDesc.trim() || srvShortDesc.trim(),
        targetCustomer: srvTargetCustomer.trim() || 'Pelanggan Personal & Corporate',
        benefits:
          benefitsList.length > 0
            ? benefitsList
            : [
                'Unit terawat di Garasi Blok E7 No. 1 Panorama Bekasi Residence',
                'Dukungan Admin WhatsApp 24 Jam',
              ],
        rentalOptions:
          optionsList.length > 0
            ? optionsList
            : ['Sewa Harian', 'Paket Mingguan', 'Kontrak Bulanan'],
        relevantCategories: ['MPV', 'SUV', 'City Car'],
        imageUrl: srvImageUrl,
        ctaLabel: srvCtaLabel.trim() || 'Booking via WhatsApp',
        featuredOnHome: true,
      };
      onSaveService(created, true);
      setIsAddingNewService(false);
      setEditingService(created);
      showToast(`Layanan baru "${created.title}" berhasil ditambahkan!`);
    }
  };

  // Portfolio / Partner Management Handlers (Kelola Portofolio)
  const handleStartAddPartner = () => {
    setIsAddingNewPartner(true);
    setEditingPartner(null);
    setPrtCompanyName('');
    setPrtMonogram('');
    setPrtIndustry('Manufacturing & Logistics');
    setPrtCollabTitle('');
    setPrtCollabDesc('');
    setPrtHighlight('Dukungan Perawatan Berkala & Unit Pengganti Siaga 24 Jam');
    setPrtFleetScale('Innova Reborn, Avanza & SUV Operasional');
    setPrtPeriod('Kontrak Bulanan & Tahunan Corporate');
  };

  const handleStartEditPartner = (partner: PartnerRecord) => {
    setIsAddingNewPartner(false);
    setEditingPartner(partner);
    setPrtCompanyName(partner.companyName);
    setPrtMonogram(partner.monogram);
    setPrtIndustry(partner.industryCategory);
    setPrtCollabTitle(partner.collaborationTitle);
    setPrtCollabDesc(partner.collaborationDescription);
    setPrtHighlight(partner.projectHighlight);
    setPrtFleetScale(partner.fleetScaleSummary);
    setPrtPeriod(partner.engagementPeriod);
  };

  const handlePartnerFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSavePartner || !prtCompanyName.trim()) return;

    const autoMonogram =
      prtMonogram.trim().toUpperCase().slice(0, 3) ||
      prtCompanyName
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2) ||
      'GG';

    if (editingPartner && !isAddingNewPartner) {
      const updated: PartnerRecord = {
        ...editingPartner,
        companyName: prtCompanyName.trim(),
        monogram: autoMonogram,
        industryCategory: prtIndustry,
        collaborationTitle: prtCollabTitle.trim() || 'Layanan Sewa Armada Operasional & Keluarga',
        collaborationDescription:
          prtCollabDesc.trim() || editingPartner.collaborationDescription,
        projectHighlight: prtHighlight.trim() || editingPartner.projectHighlight,
        fleetScaleSummary: prtFleetScale.trim() || editingPartner.fleetScaleSummary,
        engagementPeriod: prtPeriod.trim() || editingPartner.engagementPeriod,
      };
      onSavePartner(updated, false);
      setEditingPartner(updated);
      showToast(`Portofolio "${updated.companyName}" berhasil diperbarui!`);
    } else {
      const created: PartnerRecord = {
        id: `PR-GGT-${Date.now().toString().slice(-3)}`,
        companyName: prtCompanyName.trim(),
        monogram: autoMonogram,
        industryCategory: prtIndustry,
        collaborationTitle:
          prtCollabTitle.trim() || 'Kerja Sama Sewa Kendaraan & Transportasi',
        collaborationDescription:
          prtCollabDesc.trim() ||
          'Penyediaan armada mobil bersih dan terawat dari PT. Golden Gemilang Transindo untuk menunjang mobilitas pelanggan.',
        projectHighlight:
          prtHighlight.trim() || 'Layanan Siaga 24 Jam & Unit Terawat',
        fleetScaleSummary:
          prtFleetScale.trim() || 'Armada 2 Baris, 3 Baris & VIP + Driver',
        engagementPeriod: prtPeriod.trim() || 'Sewa Harian, Bulanan & Kontrak Corporate',
        isPlaceholderTemplate: false,
      };
      onSavePartner(created, true);
      setIsAddingNewPartner(false);
      setEditingPartner(created);
      showToast(`Portofolio baru "${created.companyName}" berhasil ditambahkan!`);
    }
  };

  // Handle News Article Creation
  const handleCreateNewsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitleId.trim() || !newsContentId.trim()) return;

    const newArticle: NewsArticle = {
      id: `NEWS-${Date.now().toString().slice(-4)}`,
      titleId: newsTitleId.trim(),
      titleEn: newsTitleId.trim(),
      category: newsCategory,
      publishedAt: new Date().toISOString().slice(0, 10),
      author: newsAuthor.trim() || 'Redaksi Golden Gemilang Rentcar',
      readTimeMinutes: Math.max(2, Math.ceil(newsContentId.length / 400)),
      imageUrl: newsImage,
      excerptId:
        newsExcerptId.trim() || newsContentId.trim().slice(0, 160) + '...',
      excerptEn:
        newsExcerptId.trim() || newsContentId.trim().slice(0, 160) + '...',
      contentId: newsContentId.trim(),
      contentEn: newsContentId.trim(),
      featured: true,
    };

    onAddNewsArticle(newArticle);
    setNewsTitleId('');
    setNewsExcerptId('');
    setNewsContentId('');
    showToast(
      lang === 'id'
        ? `Artikel berita "${newArticle.titleId}" berhasil dipublikasikan!`
        : `Published news article "${newArticle.titleId}"!`
    );
  };

  return (
    <div className="bg-[#F1F5F9] min-h-screen pb-20">
      {/* Dedicated Standalone Admin Workspace Topbar (No Public Navbar) */}
      <header className="sticky top-0 z-50 bg-[#050609] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand & Admin Path Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={GENERATED_IMAGES.logo}
              alt="Logo Golden Gemilang Rentcar"
              className="w-9 h-9 rounded-lg object-cover border border-red-500/40 shrink-0"
            />
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="font-display font-bold tracking-tight text-white whitespace-nowrap">
                GOLDEN GEMILANG <span className="text-[#EF4444]">RENTCAR</span>
              </span>
              <span className="text-slate-600" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-xs text-red-400 whitespace-nowrap">
                admin
              </span>
              <span className="hidden md:inline-block text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-300 truncate">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="font-semibold text-white">{adminSession.name}</span>
                <span className="text-slate-400">({adminSession.email})</span>
              </span>
            </div>
          </div>

          {/* Zone 2: Workspace Actions, Language Switcher, Public Preview & Logout */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="inline-flex items-center bg-white/5 border border-white/15 rounded-md p-0.5"
              role="group"
              aria-label="Pilih Bahasa / Select Language"
            >
              <Globe className="w-3.5 h-3.5 text-red-400 ml-1.5 mr-1" />
              <button
                type="button"
                onClick={() => onToggleLang('id')}
                className={`px-2 py-0.5 text-xs font-mono font-bold rounded transition-colors cursor-pointer ${
                  lang === 'id'
                    ? 'bg-[#DC2626] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`px-2 py-0.5 text-xs font-mono font-bold rounded transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#DC2626] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-medium text-slate-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden sm:inline">
                {lang === 'id' ? 'Lihat Website Publik' : 'View Public Website'}
              </span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Keluar (Logout)' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Top Admin Header Bar */}
      <div className="bg-[#090A0F] text-white border-b border-red-500/20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-red-400 mb-2">
                <Activity className="w-3.5 h-3.5" />
                <span>PT. GOLDEN GEMILANG TRANSINDO · EXECUTIVE ADMIN PORTAL</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300">
                  {lang === 'id'
                    ? `Masuk pukul ${adminSession.loginAt}`
                    : `Signed in at ${adminSession.loginAt}`}
                </span>
              </div>
              <h1 className="font-serif-display text-3xl sm:text-4xl font-bold">
                {lang === 'id'
                  ? 'Dashboard Admin & Manajemen Katalog Golden Gemilang'
                  : 'Admin Dashboard & Fleet Operations'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {lang === 'id'
                  ? 'Kelola komposisi angka Beranda, stok unit, katalog mobil & harga, jenis layanan, portofolio mitra, hingga artikel berita secara real-time.'
                  : 'Manage homepage stats, fleet stock, vehicle catalog & pricing, services, portfolio, and news articles in real time.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onSimulateVisitor}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>
                  {lang === 'id' ? '+ Simulasikan Pengunjung' : '+ Simulate Visitor'}
                </span>
              </button>
              <button
                type="button"
                onClick={onResetDefaultData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium border border-white/15 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'Reset Data Default' : 'Reset Demo Data'}</span>
              </button>
            </div>
          </div>

          {/* 4 Top-Level KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            <div className="p-5 rounded-2xl bg-[#12141D] border border-red-500/25 flex items-start justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-red-400 block">
                  1. PENGUNJUNG WEBSITE (7 HARI)
                </span>
                <span className="font-mono text-3xl font-bold text-white mt-1 block">
                  {total7DayVisitors.toLocaleString('id-ID')}
                </span>
                <span className="text-xs text-emerald-300 mt-1 block">
                  +{todayVisitors.toLocaleString('id-ID')} pengunjung hari ini ·{' '}
                  {total7DayPageViews.toLocaleString('id-ID')} views
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#12141D] border border-red-500/25 flex items-start justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-red-400 block">
                  2. TOTAL UNIT ARMADA
                </span>
                <span className="font-mono text-3xl font-bold text-white mt-1 block">
                  {fleetTotals.totalUnits.toLocaleString('id-ID')} Unit
                </span>
                <span className="text-xs text-emerald-300 mt-1 block">
                  {fleetTotals.availableUnits} tersedia · {fleetTotals.rentedOrAssignedUnits} disewa
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                <CarFront className="w-5 h-5" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#12141D] border border-red-500/25 flex items-start justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-red-400 block">
                  3. KATALOG MOBIL & HARGA
                </span>
                <span className="font-mono text-3xl font-bold text-white mt-1 block">
                  {vehicles.length} Tipe
                </span>
                <span className="text-xs text-slate-300 mt-1 block">
                  Mulai Rp 425rb - Rp 3,0jt / hari
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#12141D] border border-red-500/25 flex items-start justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-red-400 block">
                  4. LAYANAN & PORTOFOLIO
                </span>
                <span className="font-mono text-3xl font-bold text-white mt-1 block">
                  {services.length} Layanan · {partners.length} Mitra
                </span>
                <span className="text-xs text-red-300 mt-1 block">
                  {heroStats.length} Statistik Beranda Aktif
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* 7 Admin Module Navigation Tabs */}
          <div className="flex flex-wrap gap-2 mt-8" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'overview'
                  ? 'bg-[#DC2626] text-white shadow-md'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>1. Track Pengunjung</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'hero-stats'}
              onClick={() => setActiveTab('hero-stats')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'hero-stats'
                  ? 'bg-[#DC2626] text-white shadow-md'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>2. Angka & Komposisi Beranda ({heroStats.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'units'}
              onClick={() => setActiveTab('units')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'units'
                  ? 'bg-[#DC2626] text-white shadow-md'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>3. Stok Unit Armada ({fleetTotals.totalUnits})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'catalog'}
              onClick={() => setActiveTab('catalog')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'catalog'
                  ? 'bg-[#DC2626] text-white shadow-md'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              <CarFront className="w-4 h-4" />
              <span>4. Kelola Katalog & Harga ({vehicles.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'services'}
              onClick={() => setActiveTab('services')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'services'
                  ? 'bg-[#DC2626] text-white shadow-md'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span>5. Kelola Layanan ({services.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'portfolio'}
              onClick={() => setActiveTab('portfolio')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'portfolio'
                  ? 'bg-[#DC2626] text-white shadow-md'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>6. Kelola Portofolio ({partners.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'news'}
              onClick={() => setActiveTab('news')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'news'
                  ? 'bg-[#DC2626] text-white shadow-md'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              <Newspaper className="w-4 h-4" />
              <span>7. Kelola Berita ({newsArticles.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {statusBanner && (
          <div
            role="status"
            className="p-4 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-between shadow-md"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: TRACK PENGUNJUNG WEBSITE */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif-display text-xl font-bold text-slate-900">
                      Grafik Pengunjung Website (7 Hari Terakhir)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Data diperbarui otomatis setiap kali pengunjung membuka halaman.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSimulateVisitor}
                    className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-[#DC2626] text-xs font-bold cursor-pointer"
                  >
                    + Catat Kunjungan Baru
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-3 items-end h-52 pt-6 px-2 border-b border-slate-200">
                  {visitorStats.map((stat) => {
                    const heightPct = Math.max(
                      18,
                      Math.round((stat.visitors / maxDailyVisitors) * 100)
                    );
                    return (
                      <div
                        key={stat.dateLabel}
                        className="flex flex-col items-center justify-end h-full gap-2"
                      >
                        <span className="font-mono text-[11px] font-bold text-[#DC2626]">
                          {stat.visitors}
                        </span>
                        <div
                          className="w-full max-w-[42px] rounded-t-lg bg-gradient-to-t from-[#090A0F] to-[#DC2626] transition-all"
                          style={{ height: `${heightPct}%` }}
                          title={`${stat.dateLabel}: ${stat.visitors} pengunjung, ${stat.pageViews} pageviews`}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="grid grid-cols-7 gap-3 text-center text-[11px] font-mono text-slate-500">
                  {visitorStats.map((stat) => (
                    <div key={stat.dateLabel}>{stat.dateLabel}</div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-6">
                <div>
                  <h3 className="font-serif-display text-lg font-bold text-slate-900">
                    Halaman Paling Banyak Dikunjungi
                  </h3>
                  <div className="space-y-3 mt-4">
                    {[
                      {
                        page: '/rental-mobil/innova-reborn',
                        label: 'Sewa Mobil Toyota Innova Reborn',
                        pct: 42,
                        views: '2.840 views',
                      },
                      {
                        page: '/',
                        label: 'Beranda — Golden Gemilang Rentcar',
                        pct: 28,
                        views: '1.920 views',
                      },
                      {
                        page: '/armada',
                        label: 'Katalog Armada & Harga Lengkap',
                        pct: 18,
                        views: '1.210 views',
                      },
                      {
                        page: '/layanan',
                        label: 'Layanan Lepas Kunci, +Supir & Corporate',
                        pct: 12,
                        views: '815 views',
                      },
                    ].map((row) => (
                      <div key={row.page} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">
                            {row.label}
                          </span>
                          <span className="font-mono text-slate-500">
                            {row.views} ({row.pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-[#DC2626] rounded-full"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif-display text-lg font-bold text-slate-900">
                    Log Aktivitas Pengunjung Real-Time
                  </h3>
                  <p className="text-xs text-slate-500">
                    Menampilkan riwayat kunjungan halaman secara langsung.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-mono font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Tracking Aktif
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase">
                      <th className="py-2.5 pr-4">ID Sesi</th>
                      <th className="py-2.5 px-4">Waktu</th>
                      <th className="py-2.5 px-4">Halaman Dikunjungi</th>
                      <th className="py-2.5 px-4">Kota Asal</th>
                      <th className="py-2.5 px-4">Perangkat</th>
                      <th className="py-2.5 pl-4">Sumber</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visitorLogs.slice(0, 10).map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-4 font-mono font-bold text-slate-800">
                          {log.id}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-500">
                          {log.timestamp}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-[#DC2626]">
                          {log.pageTitle}
                        </td>
                        <td className="py-2.5 px-4 text-slate-700">{log.cityLocation}</td>
                        <td className="py-2.5 px-4 text-slate-600">{log.deviceType}</td>
                        <td className="py-2.5 pl-4">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px]">
                            {log.visitorSource}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: KELOLA ANGKA & KOMPOSISI STATISTIK BERANDA (HERO STATS) */}
        {activeTab === 'hero-stats' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Form Edit / Tambah Statistik Beranda */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#DC2626] font-bold block">
                    {editingStatId ? `EDIT ITEM STATISTIK: ${editingStatId}` : 'TAMBAH ANGKA BERANDA BARU'}
                  </span>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    {editingStatId
                      ? 'Ubah Angka / Label Statistik Beranda'
                      : 'Tambah Item Statistik Beranda'}
                  </h2>
                </div>
                {editingStatId && (
                  <button
                    type="button"
                    onClick={handleStartAddStat}
                    className="text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    + Item Baru
                  </button>
                )}
              </div>

              <form onSubmit={handleHeroStatSubmit} className="space-y-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="inline-flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={statBindLive}
                      onChange={(e) => setStatBindLive(e.target.checked)}
                      className="rounded text-[#DC2626] focus:ring-[#DC2626]"
                    />
                    <span>Hubungkan Otomatis ke Total Tipe & Stok Armada Live</span>
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Jika dicentang, angka akan otomatis menampilkan <strong>{vehicles.length} Tipe</strong> dan sub-label <strong>{fleetTotals.availableUnits} Ready / {fleetTotals.totalUnits} Total Unit</strong>.
                  </p>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Angka / Teks Utama (Motion Counter) *
                  </label>
                  <input
                    type="text"
                    required={!statBindLive}
                    disabled={statBindLive}
                    value={statBindLive ? `${vehicles.length} Tipe` : statValueText}
                    onChange={(e) => setStatValueText(e.target.value)}
                    placeholder="Contoh: Est. 2023, 425rb, Blok F8/12A, 24 Jam"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 font-bold focus:outline-none focus:border-[#DC2626] disabled:bg-slate-100"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Angka di dalam teks (seperti 2023, 425, 24) akan otomatis memiliki efek animasi Motion Counter saat Beranda dibuka.
                  </span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Keterangan / Sub-Label di Bawah Angka *
                  </label>
                  <input
                    type="text"
                    required={!statBindLive}
                    disabled={statBindLive}
                    value={
                      statBindLive
                        ? `${fleetTotals.availableUnits} Ready / ${fleetTotals.totalUnits} Total Unit`
                        : statLabelId
                    }
                    onChange={(e) => setStatLabelId(e.target.value)}
                    placeholder="Contoh: PT. Golden Gemilang Transindo"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626] disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Warna Aksen Angka Utama
                  </label>
                  <select
                    value={statAccentColor}
                    onChange={(e) =>
                      setStatAccentColor(e.target.value as 'red' | 'white' | 'emerald')
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  >
                    <option value="red">Merah Golden Gemilang (Red Accent)</option>
                    <option value="white">Putih Bersih (White)</option>
                    <option value="emerald">Hijau Emerald (Emerald)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {editingStatId
                      ? 'Simpan Perubahan Statistik Beranda'
                      : '+ Tambahkan ke Komposisi Beranda'}
                  </span>
                </button>
              </form>
            </div>

            {/* Right Column: Live Composition & Reorder List */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    Komposisi Angka Statistik Hero Beranda ({heroStats.length} Kolom)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Klik <strong>Edit</strong> untuk mengubah angka/teks, atau gunakan tombol panah untuk mengatur urutan komposisi tampilan di Beranda.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span>Preview Motion Counter di Beranda</span>
                </button>
              </div>

              {/* Live Dark Preview Banner */}
              <div className="p-5 rounded-2xl bg-[#090A0F] text-white border border-red-500/30 grid grid-cols-2 sm:grid-cols-3 gap-4">
                {heroStats.map((st) => {
                  const val = st.bindToLiveFleet ? `${vehicles.length} Tipe` : st.valueText;
                  const lbl = st.bindToLiveFleet
                    ? `${fleetTotals.availableUnits} Ready / ${fleetTotals.totalUnits} Total Unit`
                    : st.labelId;
                  return (
                    <div key={st.id} className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <span
                        className={`font-serif-display text-xl font-bold block ${
                          st.accentColor === 'red'
                            ? 'text-red-400'
                            : st.accentColor === 'emerald'
                            ? 'text-emerald-400'
                            : 'text-white'
                        }`}
                      >
                        {val}
                      </span>
                      <span
                        className={`text-[11px] mt-0.5 block ${
                          st.bindToLiveFleet ? 'text-emerald-400 font-semibold' : 'text-slate-300'
                        }`}
                      >
                        {lbl}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Editable Item List with Reorder Controls */}
              <div className="space-y-3">
                {heroStats.map((stat, idx) => {
                  const isEditing = editingStatId === stat.id;
                  return (
                    <div
                      key={stat.id}
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isEditing
                          ? 'bg-red-50/60 border-[#DC2626]'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-lg bg-[#090A0F] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-serif-display text-base font-bold text-slate-900">
                              {stat.bindToLiveFleet ? `${vehicles.length} Tipe (Live)` : stat.valueText}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[10px] text-slate-600">
                              Warna: {stat.accentColor}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            {stat.bindToLiveFleet
                              ? `${fleetTotals.availableUnits} Ready / ${fleetTotals.totalUnits} Total Unit`
                              : stat.labelId}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 self-end sm:self-center">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveStat(idx, -1)}
                          title="Geser ke Kiri / Atas"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === heroStats.length - 1}
                          onClick={() => handleMoveStat(idx, 1)}
                          title="Geser ke Kanan / Bawah"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEditStat(stat)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-[#DC2626] text-[#DC2626] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        {heroStats.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteStat(stat.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                            title="Hapus Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TOTAL UNIT & INVENTARIS ARMADA */}
        {activeTab === 'units' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {(['MPV', 'SUV', 'Luxury', 'EV', 'Niaga'] as IndorentFleetCluster[]).map(
                (cl) => {
                  const data = fleetTotals.byCluster[cl] || {
                    models: 0,
                    units: 0,
                    available: 0,
                  };
                  return (
                    <div
                      key={cl}
                      className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded bg-[#090A0F] text-red-400 font-mono text-xs font-bold">
                          {cl}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">
                          {data.models} Model
                        </span>
                      </div>
                      <p className="font-mono text-2xl font-bold text-slate-900">
                        {data.units} Unit
                      </p>
                      <p className="text-xs text-emerald-600 font-semibold">
                        {data.available} unit siap sewa
                      </p>
                    </div>
                  );
                }
              )}
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    Rincian Stok & Total Unit Armada per Tipe Mobil (Ready: {fleetTotals.availableUnits} / Total: {fleetTotals.totalUnits} Unit)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Ketik angka langsung atau gunakan tombol - / + untuk mengubah Total Unit maupun Unit Siap Sewa. Perubahan otomatis tersimpan ke Katalog Depan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('fleet')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Lihat Katalog Depan</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase">
                      <th className="py-3 pr-4">Model Kendaraan</th>
                      <th className="py-3 px-3">Kategori</th>
                      <th className="py-3 px-3">Total Unit Armada</th>
                      <th className="py-3 px-3">Unit Siap Sewa (Ready)</th>
                      <th className="py-3 px-3">Sedang Disewa</th>
                      <th className="py-3 pl-3">Aksi Cepat Stok</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {vehicles.map((v) => {
                      const inv = computeModelInventorySummary(v.id, units, v);
                      return (
                        <tr key={v.id} className="hover:bg-slate-50">
                          <td className="py-3 pr-4">
                            <div className="font-bold text-slate-900">
                              {v.brand} {v.model}
                            </div>
                            <div className="font-mono text-[10px] text-slate-400">
                              {formatCurrencyIdr(getVehicleDailyIdr(v))}/hari · {v.id}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded bg-red-50 text-[#DC2626] font-mono text-[10px] font-bold">
                              {v.indorentCluster || 'MPV'}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(
                                    v,
                                    Math.max(0, inv.totalUnits - 1),
                                    Math.min(
                                      Math.max(0, inv.totalUnits - 1),
                                      inv.availableUnits
                                    )
                                  )
                                }
                                className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono font-bold flex items-center justify-center cursor-pointer"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min={0}
                                value={inv.totalUnits}
                                onChange={(e) => {
                                  const nextTotal = Math.max(0, Number(e.target.value));
                                  handleSetExactUnits(
                                    v,
                                    nextTotal,
                                    Math.min(nextTotal, inv.availableUnits)
                                  );
                                }}
                                aria-label={`Total unit ${v.brand} ${v.model}`}
                                className="w-14 px-1.5 py-1 text-center rounded border border-slate-300 font-mono font-bold text-slate-900"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(
                                    v,
                                    inv.totalUnits + 1,
                                    inv.availableUnits + 1
                                  )
                                }
                                className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono font-bold flex items-center justify-center cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(
                                    v,
                                    inv.totalUnits,
                                    Math.max(0, inv.availableUnits - 1)
                                  )
                                }
                                className="w-6 h-6 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-mono font-bold flex items-center justify-center cursor-pointer"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min={0}
                                max={inv.totalUnits}
                                value={inv.availableUnits}
                                onChange={(e) => {
                                  const nextAvail = Math.max(0, Number(e.target.value));
                                  const nextTotal = Math.max(inv.totalUnits, nextAvail);
                                  handleSetExactUnits(v, nextTotal, nextAvail);
                                }}
                                aria-label={`Unit siap sewa ${v.brand} ${v.model}`}
                                className={`w-14 px-1.5 py-1 text-center rounded border font-mono font-bold ${
                                  inv.availableUnits > 0
                                    ? 'border-emerald-300 text-emerald-700 bg-emerald-50/40'
                                    : 'border-rose-300 text-rose-700 bg-rose-50/40'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(
                                    v,
                                    Math.max(inv.totalUnits, inv.availableUnits + 1),
                                    inv.availableUnits + 1
                                  )
                                }
                                className="w-6 h-6 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-mono font-bold flex items-center justify-center cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-600">
                            {inv.rentedOrAssignedUnits} Unit
                          </td>
                          <td className="py-3 pl-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(v, inv.totalUnits, 0)
                                }
                                className="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-mono font-bold text-[10px] cursor-pointer"
                              >
                                Set Habis (0)
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetExactUnits(
                                    v,
                                    Math.max(1, inv.totalUnits),
                                    Math.max(1, inv.totalUnits)
                                  )
                                }
                                className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-mono font-bold text-[10px] cursor-pointer"
                              >
                                Semua Ready
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStartEditVehicle(v)}
                                className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[10px] cursor-pointer"
                              >
                                Edit Harga
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: KELOLA KATALOG MOBIL & HARGA */}
        {activeTab === 'catalog' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#DC2626] font-bold block">
                    {editingVehicle && !isAddingNewVehicle
                      ? `EDIT MODEL: ${editingVehicle.id}`
                      : 'FORM TAMBAH MOBIL BARU'}
                  </span>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    {editingVehicle && !isAddingNewVehicle
                      ? `Edit ${editingVehicle.brand} ${editingVehicle.model}`
                      : 'Tambah Mobil & Harga Sewa Baru'}
                  </h2>
                </div>
                {editingVehicle && (
                  <button
                    type="button"
                    onClick={handleStartAddVehicle}
                    className="text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    + Buat Baru
                  </button>
                )}
              </div>

              <form onSubmit={handleVehicleFormSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Merek (Brand) *
                    </label>
                    <input
                      type="text"
                      required
                      value={vBrand}
                      onChange={(e) => setVBrand(e.target.value)}
                      placeholder="Contoh: Toyota"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Nama Model *
                    </label>
                    <input
                      type="text"
                      required
                      value={vModel}
                      onChange={(e) => setVModel(e.target.value)}
                      placeholder="Contoh: Innova Zenix Hybrid"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Klaster Katalog
                    </label>
                    <select
                      value={vCluster}
                      onChange={(e) =>
                        setVCluster(e.target.value as IndorentFleetCluster)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="MPV">MPV (3 Baris)</option>
                      <option value="SUV">SUV & Crossover</option>
                      <option value="Niaga">2 Baris & Hiace</option>
                      <option value="Luxury">VIP Luxury (+Driver)</option>
                      <option value="EV">EV (Listrik)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Tipe Bodi
                    </label>
                    <select
                      value={vCategory}
                      onChange={(e) =>
                        setVCategory(e.target.value as VehicleCategory)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="MPV">MPV</option>
                      <option value="SUV">SUV</option>
                      <option value="Premium / Luxury">Premium / Luxury</option>
                      <option value="Sedan">Sedan</option>
                      <option value="City Car">City Car</option>
                      <option value="Hatchback">Hatchback</option>
                      <option value="Commercial Vehicle">Commercial Vehicle</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Tahun
                    </label>
                    <input
                      type="number"
                      value={vYear}
                      onChange={(e) => setVYear(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-red-50/70 border border-red-200">
                  <div>
                    <label className="block font-bold text-[#DC2626] mb-1">
                      Harga Sewa Harian (Rp) *
                    </label>
                    <input
                      type="number"
                      required
                      min={100000}
                      step={25000}
                      value={vDailyIdr}
                      onChange={(e) => setVDailyIdr(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-red-300 font-mono font-bold text-slate-900"
                    />
                    <span className="text-[10px] font-mono text-slate-500 mt-0.5 block">
                      Preview: {formatCurrencyIdr(vDailyIdr)} / hari
                    </span>
                  </div>
                  <div>
                    <label className="block font-bold text-[#DC2626] mb-1">
                      Harga Kontrak Bulanan (Rp) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1000000}
                      step={250000}
                      value={vMonthlyIdr}
                      onChange={(e) => setVMonthlyIdr(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-red-300 font-mono font-bold text-slate-900"
                    />
                    <span className="text-[10px] font-mono text-slate-500 mt-0.5 block">
                      Preview: {formatCurrencyIdr(vMonthlyIdr)} / bln
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">
                      Total Unit Armada
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={vTotalUnits}
                      onChange={(e) => {
                        const nextTotal = Math.max(0, Number(e.target.value));
                        setVTotalUnits(nextTotal);
                        if (vAvailableUnits > nextTotal) {
                          setVAvailableUnits(nextTotal);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-emerald-800 mb-1">
                      Unit Siap Sewa (Ready)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={vTotalUnits}
                      value={vAvailableUnits}
                      onChange={(e) => {
                        const nextAvail = Math.max(0, Number(e.target.value));
                        setVAvailableUnits(nextAvail);
                        if (nextAvail > vTotalUnits) {
                          setVTotalUnits(nextAvail);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-emerald-300 font-mono font-bold text-emerald-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Transmisi
                    </label>
                    <select
                      value={vTransmission}
                      onChange={(e) =>
                        setVTransmission(e.target.value as TransmissionType)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="Automatic">Automatic</option>
                      <option value="Manual">Manual</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Bahan Bakar
                    </label>
                    <select
                      value={vFuel}
                      onChange={(e) => setVFuel(e.target.value as FuelType)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="Petrol">Petrol (Bensin)</option>
                      <option value="Diesel">Diesel</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Electric">Electric (EV)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Kursi (2 Baris ≤5, 3 Baris ≥7)
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={20}
                      value={vPassengers}
                      onChange={(e) => setVPassengers(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Poster Katalog Kendaraan (VehicleGG)
                  </label>
                  <select
                    value={vImageUrl}
                    onChange={(e) => setVImageUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  >
                    <option value={GENERATED_IMAGES.innovaReborn}>Poster Toyota Innova Reborn (VehicleGG-20)</option>
                    <option value={GENERATED_IMAGES.innovaZenix}>Poster Toyota Innova Zenix (VehicleGG-4)</option>
                    <option value={GENERATED_IMAGES.brvN7x}>Poster Honda BR-V N7X (VehicleGG)</option>
                    <option value={GENERATED_IMAGES.xpanderUltimate}>Poster Mitsubishi Xpander Ultimate (VehicleGG-19)</option>
                    <option value={GENERATED_IMAGES.hrvSe}>Poster Honda HR-V SE (VehicleGG-22)</option>
                    <option value={GENERATED_IMAGES.fortunerGrSport}>Poster Toyota Fortuner GR Sport (VehicleGG-23)</option>
                    <option value={GENERATED_IMAGES.fortunerVrz}>Poster Toyota Fortuner VRZ / VNT (VehicleGG-21)</option>
                    <option value={GENERATED_IMAGES.newPajeroDakar}>Poster New Pajero Sport Dakar (VehicleGG-24)</option>
                    <option value={GENERATED_IMAGES.pajeroDakar}>Poster Pajero Sport Dakar (VehicleGG-1)</option>
                    <option value={GENERATED_IMAGES.alphardDriver}>Poster New Alphard + Driver (VehicleGG-2)</option>
                    <option value={GENERATED_IMAGES.hiaceCommuter}>Poster Hiace Commuter + Driver (VehicleGG-3)</option>
                    <option value={GENERATED_IMAGES.newAvanzaE}>Poster Toyota New Avanza E (VehicleGG-5)</option>
                    <option value={GENERATED_IMAGES.ertigaGx}>Poster Suzuki Ertiga GX (VehicleGG-6)</option>
                    <option value={GENERATED_IMAGES.avanzaG}>Poster Toyota Avanza G (VehicleGG-7)</option>
                    <option value={GENERATED_IMAGES.xeniaR}>Poster Daihatsu Xenia R / Sigra (VehicleGG-8)</option>
                    <option value={GENERATED_IMAGES.suzukiXl7}>Poster Suzuki XL7 / S-Presso (VehicleGG-9)</option>
                    <option value={GENERATED_IMAGES.newErtiga}>Poster All New Ertiga (VehicleGG-10)</option>
                    <option value={GENERATED_IMAGES.teriosX}>Poster Daihatsu Terios X (VehicleGG-11)</option>
                    <option value={GENERATED_IMAGES.newVelozCvt}>Poster Toyota Veloz CVT / Hybrid (VehicleGG-12)</option>
                    <option value={GENERATED_IMAGES.rushGrSport}>Poster Toyota Rush / Raize GR (VehicleGG-13)</option>
                    <option value={GENERATED_IMAGES.jazzRs}>Poster Honda Jazz RS (VehicleGG-14)</option>
                    <option value={GENERATED_IMAGES.brioRs}>Poster Honda Brio RS / Satya (VehicleGG-15)</option>
                    <option value={GENERATED_IMAGES.toyotaYaris}>Poster Toyota Yaris (VehicleGG-16)</option>
                    <option value={GENERATED_IMAGES.daihatsuAyla}>Poster Daihatsu New Ayla (VehicleGG-17)</option>
                    <option value={GENERATED_IMAGES.newAgya}>Poster Toyota New Agya (VehicleGG-18)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Deskripsi Unit (Bahasa Indonesia)
                  </label>
                  <textarea
                    rows={3}
                    value={vDescId}
                    onChange={(e) => setVDescId(e.target.value)}
                    placeholder="Jelaskan keunggulan unit untuk sewa lepas kunci / dengan supir..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {editingVehicle && !isAddingNewVehicle
                      ? 'Simpan Perubahan Katalog, Stok & Harga'
                      : '+ Tambahkan Mobil ke Katalog'}
                  </span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    Daftar Katalog Mobil, Stok & Harga Aktif ({vehicles.length} Model)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Gunakan tombol <span className="font-bold text-emerald-700">- / + Ready</span> untuk ubah stok cepat, atau klik <span className="font-bold text-[#DC2626]">Edit Harga & Stok</span>.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#DC2626]" />
                    <span>Cek Beranda</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStartAddVehicle}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#090A0F] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-red-400" />
                    <span>Mobil Baru</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {vehicles.map((vehicle) => {
                  const inv = computeModelInventorySummary(
                    vehicle.id,
                    units,
                    vehicle
                  );
                  const isBeingEdited =
                    editingVehicle?.id === vehicle.id && !isAddingNewVehicle;
                  return (
                    <div
                      key={vehicle.id}
                      className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isBeingEdited
                          ? 'bg-red-50/60 border-[#DC2626] ring-1 ring-[#DC2626]/30'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={getVehiclePrimaryImage(vehicle)}
                          alt={`${vehicle.brand} ${vehicle.model}`}
                          className="w-16 h-20 object-contain bg-[#162840] rounded-lg border border-slate-200 shrink-0"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#090A0F] text-red-300 font-mono text-[10px] font-bold">
                              {vehicle.indorentCluster || 'MPV'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                                inv.availableUnits > 0
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {inv.availableUnits > 0
                                ? `Ready ${inv.availableUnits}/${inv.totalUnits} Unit`
                                : `Stok Habis (0/${inv.totalUnits})`}
                            </span>
                          </div>
                          <h3 className="font-serif-display text-base font-bold text-slate-900 mt-0.5">
                            {vehicle.brand} {vehicle.model}
                          </h3>
                          <div className="flex flex-wrap items-center gap-3 text-xs font-mono mt-0.5">
                            <span className="font-bold text-[#DC2626]">
                              {formatCurrencyIdr(getVehicleDailyIdr(vehicle))}/hari
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-600">
                              {formatCurrencyIdr(getVehicleMonthlyIdr(vehicle))}/bln
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200">
                          <span className="text-[10px] font-mono text-slate-500 mr-0.5">
                            Stok:
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleSetExactUnits(
                                vehicle,
                                inv.totalUnits,
                                Math.max(0, inv.availableUnits - 1)
                              )
                            }
                            className="w-6 h-6 rounded bg-white hover:bg-rose-50 border border-slate-200 text-slate-700 hover:text-rose-600 font-mono font-bold text-xs flex items-center justify-center cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-1.5 font-mono text-xs font-bold text-slate-900">
                            {inv.availableUnits}/{inv.totalUnits}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleSetExactUnits(
                                vehicle,
                                Math.max(inv.totalUnits, inv.availableUnits + 1),
                                inv.availableUnits + 1
                              )
                            }
                            className="w-6 h-6 rounded bg-white hover:bg-emerald-50 border border-slate-200 text-slate-700 hover:text-emerald-600 font-mono font-bold text-xs flex items-center justify-center cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleStartEditVehicle(vehicle)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-[#DC2626] text-[#DC2626] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit Harga & Stok</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectVehicle(vehicle.id)}
                          title="Lihat Halaman Detail"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {vehicles.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteVehicle(vehicle.id);
                              showToast(
                                `Model ${vehicle.brand} ${vehicle.model} telah dihapus dari katalog.`
                              );
                            }}
                            title="Hapus dari katalog"
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: KELOLA LAYANAN (ADD / EDIT / DELETE SERVICE ITEMS) */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Form */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#DC2626] font-bold block">
                    {editingService && !isAddingNewService
                      ? `EDIT LAYANAN: ${editingService.id}`
                      : 'TAMBAH LAYANAN BARU'}
                  </span>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    {editingService && !isAddingNewService
                      ? `Edit ${editingService.title}`
                      : 'Tambah Jenis Layanan Sewa Mobil'}
                  </h2>
                </div>
                {editingService && !isAddingNewService && (
                  <button
                    type="button"
                    onClick={handleStartAddService}
                    className="text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    + Layanan Baru
                  </button>
                )}
              </div>

              <form onSubmit={handleServiceFormSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nama / Judul Layanan *
                  </label>
                  <input
                    type="text"
                    required
                    value={srvTitle}
                    onChange={(e) => setSrvTitle(e.target.value)}
                    placeholder="Contoh: Sewa Mobil Lepas Kunci 24 Jam"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Segmen
                    </label>
                    <select
                      value={srvSegment}
                      onChange={(e) =>
                        setSrvSegment(
                          e.target.value as 'personal' | 'corporate' | 'both'
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="personal">Personal & Keluarga</option>
                      <option value="corporate">Corporate (B2B)</option>
                      <option value="both">Semua Segmen</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Filter Sub-Kategori Beranda
                    </label>
                    <select
                      value={srvSubCategory}
                      onChange={(e) =>
                        setSrvSubCategory(e.target.value as ServiceSubCategory)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="lepas-kunci">Lepas Kunci & Harian</option>
                      <option value="plus-driver">Dengan Supir & VIP</option>
                      <option value="bandara-wisata">PP Bandara & Wisata</option>
                      <option value="corporate-logistik">Bulanan & Corporate</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Nomor Urut
                    </label>
                    <input
                      type="text"
                      value={srvNumberIndex}
                      onChange={(e) => setSrvNumberIndex(e.target.value)}
                      placeholder="01"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Ringkasan Singkat (Tampil di Beranda) *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={srvShortDesc}
                    onChange={(e) => setSrvShortDesc(e.target.value)}
                    placeholder="Ringkasan layanan dalam 1-2 kalimat..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Deskripsi Lengkap (Halaman Layanan)
                  </label>
                  <textarea
                    rows={3}
                    value={srvFullDesc}
                    onChange={(e) => setSrvFullDesc(e.target.value)}
                    placeholder="Penjelasan lengkap cakupan layanan..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Target Pelanggan
                    </label>
                    <input
                      type="text"
                      value={srvTargetCustomer}
                      onChange={(e) => setSrvTargetCustomer(e.target.value)}
                      placeholder="Keluarga, Wisatawan & Perusahaan"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Label Tombol CTA
                    </label>
                    <input
                      type="text"
                      value={srvCtaLabel}
                      onChange={(e) => setSrvCtaLabel(e.target.value)}
                      placeholder="Booking via WA"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Opsi Paket Sewa (Pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={srvOptionsText}
                    onChange={(e) => setSrvOptionsText(e.target.value)}
                    placeholder="Sewa Harian, Paket Mingguan, Paket Bulanan"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Keunggulan Layanan (Satu baris per poin)
                  </label>
                  <textarea
                    rows={3}
                    value={srvBenefitsText}
                    onChange={(e) => setSrvBenefitsText(e.target.value)}
                    placeholder="Harga mulai Rp 425rb/hari&#10;Proses cepat via WhatsApp"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Poster Gambar Layanan
                  </label>
                  <select
                    value={srvImageUrl}
                    onChange={(e) => setSrvImageUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  >
                    <option value={GENERATED_IMAGES.brioRs}>Honda Brio RS (Lepas Kunci 2 Baris)</option>
                    <option value={GENERATED_IMAGES.innovaZenix}>Innova Zenix Hybrid (+Supir / Keluarga)</option>
                    <option value={GENERATED_IMAGES.xpanderUltimate}>Xpander Ultimate (Antar Jemput Bandara)</option>
                    <option value={GENERATED_IMAGES.hiaceCommuter}>Hiace Commuter + Driver (Wisata)</option>
                    <option value={GENERATED_IMAGES.innovaReborn}>Innova Reborn (Kontrak Corporate)</option>
                    <option value={GENERATED_IMAGES.fortunerGrSport}>Fortuner GR Sport (VIP Eksekutif)</option>
                    <option value={GENERATED_IMAGES.pajeroDakar}>Pajero Sport Dakar (Komersil & Logistik)</option>
                    <option value={GENERATED_IMAGES.alphardDriver}>New Alphard + Driver (Luxury VIP)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {editingService && !isAddingNewService
                      ? 'Simpan Perubahan Layanan'
                      : '+ Tambahkan Layanan Baru'}
                  </span>
                </button>
              </form>
            </div>

            {/* Right List */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    Daftar Layanan Aktif ({services.length} Layanan)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tampil di subsesi Layanan Beranda (dengan filter sub-kategori) serta di Halaman Layanan.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('services')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#DC2626]" />
                    <span>Buka Halaman Layanan</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStartAddService}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#090A0F] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-red-400" />
                    <span>Tambah Layanan</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {services.map((srv) => {
                  const isBeingEdited =
                    editingService?.id === srv.id && !isAddingNewService;
                  return (
                    <div
                      key={srv.id}
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isBeingEdited
                          ? 'bg-red-50/60 border-[#DC2626]'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <img
                          src={srv.imageUrl}
                          alt={srv.title}
                          className="w-16 h-16 object-contain bg-[#162840] rounded-lg border border-slate-200 shrink-0"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#090A0F] text-red-400 font-mono text-[10px] font-bold uppercase">
                              {srv.numberIndex} · {srv.segment}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-red-50 text-[#DC2626] font-mono text-[10px] font-bold">
                              Sub: {srv.subCategory || 'umum'}
                            </span>
                          </div>
                          <h3 className="font-serif-display text-base font-bold text-slate-900 mt-1">
                            {srv.title}
                          </h3>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                            {srv.shortDescription}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEditService(srv)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-[#DC2626] text-[#DC2626] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        {services.length > 1 && onDeleteService && (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteService(srv.id);
                              showToast(`Layanan "${srv.title}" telah dihapus.`);
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                            title="Hapus Layanan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: KELOLA PORTOFOLIO & MITRA (ADD / EDIT / DELETE PARTNER RECORDS) */}
        {activeTab === 'portfolio' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Form */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#DC2626] font-bold block">
                    {editingPartner && !isAddingNewPartner
                      ? `EDIT PORTOFOLIO: ${editingPartner.id}`
                      : 'TAMBAH PORTOFOLIO & MITRA BARU'}
                  </span>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    {editingPartner && !isAddingNewPartner
                      ? `Edit ${editingPartner.companyName}`
                      : 'Tambah Portofolio / Target Pasar'}
                  </h2>
                </div>
                {editingPartner && !isAddingNewPartner && (
                  <button
                    type="button"
                    onClick={handleStartAddPartner}
                    className="text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    + Portofolio Baru
                  </button>
                )}
              </div>

              <form onSubmit={handlePartnerFormSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">
                      Nama Mitra / Segmen Portofolio *
                    </label>
                    <input
                      type="text"
                      required
                      value={prtCompanyName}
                      onChange={(e) => setPrtCompanyName(e.target.value)}
                      placeholder="Contoh: Kawasan Industri Bekasi - Cikarang (B2B)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Inisial (2-3 Huruf)
                    </label>
                    <input
                      type="text"
                      maxLength={3}
                      value={prtMonogram}
                      onChange={(e) => setPrtMonogram(e.target.value)}
                      placeholder="KI"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 uppercase font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kategori Sektor / Industri
                  </label>
                  <select
                    value={prtIndustry}
                    onChange={(e) =>
                      setPrtIndustry(
                        e.target.value as PartnerRecord['industryCategory']
                      )
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  >
                    <option value="Manufacturing & Logistics">Manufacturing & Logistics</option>
                    <option value="Hospitality & Aviation">Hospitality & Aviation</option>
                    <option value="Financial & Banking">Financial & Banking</option>
                    <option value="Energy & Infrastructure">Energy & Infrastructure</option>
                    <option value="Technology & Telecommunications">Technology & Telecommunications</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Judul Kolaborasi / Layanan Portofolio *
                  </label>
                  <input
                    type="text"
                    required
                    value={prtCollabTitle}
                    onChange={(e) => setPrtCollabTitle(e.target.value)}
                    placeholder="Contoh: Kontrak Sewa Mobil Operasional Bulanan & Tahunan"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Deskripsi Portofolio *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={prtCollabDesc}
                    onChange={(e) => setPrtCollabDesc(e.target.value)}
                    placeholder="Jelaskan rincian layanan dan unit yang disediakan..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Highlight Keunggulan Proyek
                  </label>
                  <input
                    type="text"
                    value={prtHighlight}
                    onChange={(e) => setPrtHighlight(e.target.value)}
                    placeholder="Dukungan Perawatan Berkala & Unit Pengganti Siaga"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Unit Armada yang Digunakan
                    </label>
                    <input
                      type="text"
                      value={prtFleetScale}
                      onChange={(e) => setPrtFleetScale(e.target.value)}
                      placeholder="Innova Reborn, Zenix & MPV"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Skema Durasi Sewa
                    </label>
                    <input
                      type="text"
                      value={prtPeriod}
                      onChange={(e) => setPrtPeriod(e.target.value)}
                      placeholder="Kontrak Bulanan & Tahunan"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {editingPartner && !isAddingNewPartner
                      ? 'Simpan Perubahan Portofolio'
                      : '+ Tambahkan Portofolio Baru'}
                  </span>
                </button>
              </form>
            </div>

            {/* Right List */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    Daftar Portofolio & Segmen Mitra ({partners.length} Item)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tampil di halaman Portofolio dan di tab filter Portofolio pada Beranda.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('partnership')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#DC2626]" />
                    <span>Buka Halaman Portofolio</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStartAddPartner}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#090A0F] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-red-400" />
                    <span>Tambah Portofolio</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {partners.map((partner) => {
                  const isBeingEdited =
                    editingPartner?.id === partner.id && !isAddingNewPartner;
                  return (
                    <div
                      key={partner.id}
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isBeingEdited
                          ? 'bg-red-50/60 border-[#DC2626]'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 text-[#DC2626] font-mono text-sm font-bold flex items-center justify-center shrink-0">
                          {partner.monogram}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">
                              {partner.industryCategory}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">
                              {partner.engagementPeriod}
                            </span>
                          </div>
                          <h3 className="font-serif-display text-base font-bold text-slate-900 mt-1">
                            {partner.companyName}
                          </h3>
                          <p className="text-xs font-semibold text-[#DC2626]">
                            {partner.collaborationTitle}
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                            {partner.collaborationDescription}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEditPartner(partner)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-[#DC2626] text-[#DC2626] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        {partners.length > 1 && onDeletePartner && (
                          <button
                            type="button"
                            onClick={() => {
                              onDeletePartner(partner.id);
                              showToast(`Portofolio "${partner.companyName}" telah dihapus.`);
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                            title="Hapus Portofolio"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: TAMBAH & KELOLA ARTIKEL NEWS */}
        {activeTab === 'news' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#DC2626] font-bold block">
                  PUBLIKASI BERITA & PROMO
                </span>
                <h2 className="font-serif-display text-xl font-bold text-slate-900 mt-0.5">
                  Tambah Artikel News Baru
                </h2>
              </div>

              <form onSubmit={handleCreateNewsSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Judul Artikel Berita *
                  </label>
                  <input
                    type="text"
                    required
                    value={newsTitleId}
                    onChange={(e) => setNewsTitleId(e.target.value)}
                    placeholder="Contoh: Promo Sewa Mobil Lepas Kunci Akhir Pekan di Bekasi"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Kategori Berita
                    </label>
                    <select
                      value={newsCategory}
                      onChange={(e) =>
                        setNewsCategory(
                          e.target.value as NewsArticle['category']
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    >
                      <option value="Korporasi & Armada">Korporasi & Armada</option>
                      <option value="Inovasi & EV">Inovasi & EV</option>
                      <option value="Tips Operasional">Tips Operasional</option>
                      <option value="Ekspansi Layanan">Ekspansi Layanan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Penulis / Redaksi
                    </label>
                    <input
                      type="text"
                      value={newsAuthor}
                      onChange={(e) => setNewsAuthor(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Gambar Sampul Artikel
                  </label>
                  <select
                    value={newsImage}
                    onChange={(e) => setNewsImage(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  >
                    <option value={GENERATED_IMAGES.innovaReborn}>
                      Poster Toyota Innova Reborn
                    </option>
                    <option value={GENERATED_IMAGES.innovaZenix}>
                      Poster Toyota Innova Zenix Hybrid
                    </option>
                    <option value={GENERATED_IMAGES.fortunerGrSport}>
                      Poster Toyota Fortuner GR Sport
                    </option>
                    <option value={GENERATED_IMAGES.alphardDriver}>
                      Poster New Alphard + Driver
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Ringkasan Singkat (Excerpt)
                  </label>
                  <textarea
                    rows={2}
                    value={newsExcerptId}
                    onChange={(e) => setNewsExcerptId(e.target.value)}
                    placeholder="Ringkasan singkat artikel yang tampil di kartu berita..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Isi Artikel Lengkap *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={newsContentId}
                    onChange={(e) => setNewsContentId(e.target.value)}
                    placeholder="Tuliskan isi berita atau artikel lengkap di sini..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publikasikan Artikel News</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    Daftar Artikel & Berita Terpublikasi ({newsArticles.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Artikel yang ditambahkan langsung tampil di halaman Berita dan Beranda.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                >
                  <span>Buka Halaman Berita</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                {newsArticles.map((art) => (
                  <div
                    key={art.id}
                    className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <img
                        src={art.imageUrl}
                        alt={art.titleId}
                        className="w-20 h-14 object-cover rounded-lg border border-slate-200 shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2 text-[10px] font-mono">
                          <span className="px-2 py-0.5 rounded bg-red-50 text-[#DC2626] font-bold">
                            {art.category}
                          </span>
                          <span className="text-slate-400">{art.publishedAt}</span>
                        </div>
                        <h3 className="font-serif-display text-base font-bold text-slate-900 mt-1">
                          {art.titleId}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {art.excerptId}
                        </p>
                      </div>
                    </div>

                    {newsArticles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteNewsArticle(art.id);
                          showToast(`Artikel "${art.titleId}" telah dihapus.`);
                        }}
                        className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 self-end sm:self-center cursor-pointer"
                        title="Hapus Artikel"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
