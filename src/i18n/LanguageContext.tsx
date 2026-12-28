import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type AppLanguage = 'id' | 'en';

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  toggleLang: () => void;
  t: (idText: string, enText: string) => string;
  trServiceTitle: (title: string) => string;
  trServiceDesc: (title: string, desc: string) => string;
  trStatLabel: (label: string) => string;
  trStatNote: (note?: string) => string;
  trVehicleCategory: (category: string) => string;
  trVehicleDesc: (name: string, desc: string) => string;
  trHeroHeadline: (headline: string) => string;
  trHeroSubheadline: (sub: string) => string;
  trHeroCta: (cta: string) => string;
  trOperatingDay: (days: string) => string;
  trOperatingHour: (hours: string) => string;
  trNewsCategory: (cat: string) => string;
}

const STORAGE_KEY = 'gg_lang';

const SERVICE_TITLE_EN: Record<string, string> = {
  'Sewa Jangka Pendek dan Panjang (Harian, Mingguan, Bulanan)':
    'Short-Term & Long-Term Rental (Daily, Weekly, Monthly)',
  'Mobil Dinas Maupun Operasional Perusahaan':
    'Executive & Corporate Operational Vehicles',
  'Rental Mobil Khusus Wisata & Keluarga':
    'Tourism & Family Car Rental',
  'Sewa Mobil Lepas Kunci (Self-Drive)':
    'Self-Drive Car Rental',
  'Sewa Mobil dengan Supir (Plus Driver)':
    'Chauffeured Car Rental (Plus Driver)',
};

const SERVICE_DESC_EN: Record<string, string> = {
  'Sewa Jangka Pendek dan Panjang (Harian, Mingguan, Bulanan)':
    'Flexible rental durations ranging from daily trips to long-term monthly contracts.',
  'Mobil Dinas Maupun Operasional Perusahaan':
    'Dedicated fleet under PT legal entity supporting management and team operations.',
  'Rental Mobil Khusus Wisata & Keluarga':
    'Spacious and comfortable vehicles ideal for weekend trips, holidays, and group tours.',
  'Sewa Mobil Lepas Kunci (Self-Drive)':
    'Drive independently with clean, well-maintained units after simple verification.',
  'Sewa Mobil dengan Supir (Plus Driver)':
    'Stress-free travel accompanied by neat, courteous, and experienced local drivers.',
};

const STAT_LABEL_EN: Record<string, string> = {
  'Tahun Melayani': 'Years Serving',
  'Varian Armada': 'Fleet Models',
  'Pelanggan & Mitra': 'Clients & Partners',
  'Layanan Utama': 'Core Services',
  'Jam Siaga Admin': 'Admin Support Hours',
  'Armada Aktif': 'Active Fleet',
  'Pilihan Armada': 'Fleet Options',
  'Segmen Klien': 'Client Segments',
  'Beroperasi': 'Operating Since',
  'Cakupan Area': 'Service Coverage',
};

const STAT_NOTE_EN: Record<string, string> = {
  'Beroperasi sejak 2023': 'Operating since 2023',
  'City car hingga minibus': 'City cars to minibuses',
  'Pribadi & korporasi': 'Personal & corporate',
  'Fleksibel sesuai kebutuhan': 'Flexible packages',
  'Konsultasi via WhatsApp': 'WhatsApp consultation',
};

const CATEGORY_EN: Record<string, string> = {
  Semua: 'All',
  'City Car': 'City Car',
  MPV: 'MPV',
  SUV: 'SUV',
  Luxury: 'Luxury',
  Minibus: 'Minibus',
};

const OPERATING_DAY_EN: Record<string, string> = {
  'Layanan Konsultasi & WhatsApp': 'Consultation & WhatsApp Support',
  'Kantor Operasional': 'Operational Office',
  'Serah Terima Unit Garasi': 'Garage Vehicle Handover',
  'Senin - Minggu': 'Monday - Sunday',
};

const OPERATING_HOUR_EN: Record<string, string> = {
  'Setiap Hari · Siaga 24 Jam': 'Daily · 24-Hour Standby',
  'Senin - Minggu · 07.00 - 22.00 WIB': 'Mon - Sun · 07:00 - 22:00 WIB',
  'Sesuai Jadwal Reservasi (24 Jam)': 'By Reservation Schedule (24 Hours)',
};

const NEWS_CATEGORY_EN: Record<string, string> = {
  Semua: 'All',
  'Informasi Perusahaan': 'Company News',
  'Tips Perjalanan': 'Travel Tips',
  'Tips Otomotif': 'Automotive Tips',
};

const VEHICLE_DESC_EN: Record<string, string> = {
  'Suzuki Spresso MT':
    'Compact manual-transmission car that is fuel-efficient and practical for city streets.',
  'Toyota New Agya':
    'Agile hatchback with modern styling, ideal for daily activities and urban trips.',
  'Honda Brio Satya':
    'Compact, economical cabin with light handling for efficient everyday mobility.',
  'Honda Brio RS':
    'Sporty Brio trim offering a sharper look and added comfort for city driving.',
  'Honda Jazz RS':
    'Responsive hatchback with generous legroom and flexible cargo space for short and medium trips.',
  'Daihatsu Sigra':
    'Economical 7-passenger MPV with practical cabin space for everyday family needs.',
  'Toyota Veloz Old':
    'Reliable family MPV featuring comfortable suspension and a spacious passenger cabin.',
  'Nissan Livina X-Gear':
    'Combines sedan-like comfort with MPV versatility in a sleek crossover profile.',
  'Toyota Veloz V Hybrid':
    'Latest-generation hybrid MPV delivering high fuel efficiency and comprehensive safety features.',
  'Mitsubishi Xpander Ultimate':
    'Quiet cabin with smooth suspension for family journeys and intercity business visits.',
  'Toyota Innova Reborn':
    'Top choice for official duty, corporate operations, and long-distance travel.',
  'Toyota Innova Zenix Hybrid':
    'Modern hybrid MPV with a spacious, quiet cabin and upscale ride comfort.',
  'Toyota Raize GR':
    'Sporty compact SUV that feels agile for city commuting and weekend getaways.',
  'Honda BR-V N7X':
    'Modern 7-passenger SUV with high ground clearance and a practical interior.',
  'Honda HR-V SE 1.5 CVT':
    'Stylish SUV with a smooth CVT transmission, comfortable for business or personal trips.',
  'Toyota Fortuner VNT':
    'Rugged diesel SUV suited for site visits, hilly terrain, and intercity routes.',
  'Toyota Fortuner VRZ':
    'Bold SUV equipped with comfortable driving features for executive and long-distance needs.',
  'Toyota Fortuner GR Sport':
    'Flagship Fortuner trim delivering commanding presence for corporate guests and key agendas.',
  'Mitsubishi Pajero Sport Dakar':
    'Powerful SUV with composed stability for intercity travel and operational demands.',
  'New Mitsubishi Pajero Sport Dakar':
    'Updated Pajero Sport Dakar featuring a bolder exterior and modern cabin.',
  'NEW ALPHARD':
    'Executive-class luxury MPV for VIP transfers, directors, weddings, and special events.',
  'HIACE COMMUTER':
    'Comfortable group minibus ideal for family tours, corporate outings, and official trips.',
  'Toyota Avanza':
    'Efficient 3-row family vehicle, agile for both urban commuting and out-of-town travel.',
  'Isuzu Elf':
    'High-capacity passenger van built for group travel, outings, and event transportation.',
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  const setLang = useCallback((next: AppLanguage) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'id' ? 'en' : 'id');
  }, [lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<LanguageContextValue>(() => {
    const t = (idText: string, enText: string) => (lang === 'en' ? enText : idText);

    return {
      lang,
      setLang,
      toggleLang,
      t,
      trServiceTitle: (title) => (lang === 'en' ? SERVICE_TITLE_EN[title] || title : title),
      trServiceDesc: (title, desc) =>
        lang === 'en' ? SERVICE_DESC_EN[title] || desc : desc,
      trStatLabel: (label) => (lang === 'en' ? STAT_LABEL_EN[label] || label : label),
      trStatNote: (note) => (lang === 'en' && note ? STAT_NOTE_EN[note] || note : note || ''),
      trVehicleCategory: (cat) => (lang === 'en' ? CATEGORY_EN[cat] || cat : cat),
      trVehicleDesc: (name, desc) => {
        if (lang !== 'en') return desc;
        return VEHICLE_DESC_EN[name] || desc;
      },
      trHeroHeadline: (headline) => {
        if (lang !== 'en') return headline;
        if (headline.includes('Solusi Transportasi Terpercaya')) {
          return 'Trusted Transportation Solutions for Every Journey';
        }
        return headline;
      },
      trHeroSubheadline: (sub) => {
        if (lang !== 'en') return sub;
        if (sub.includes('Golden Gemilang Rent Car')) {
          return 'Golden Gemilang Rent Car delivers comfortable, safe, and timely car rental services for personal, family, and corporate mobility.';
        }
        return sub;
      },
      trHeroCta: (cta) => {
        if (lang !== 'en') return cta;
        if (cta === 'Lihat Armada') return 'Explore Fleet';
        if (cta === 'Hubungi Kami') return 'Contact Us';
        return cta;
      },
      trOperatingDay: (days) => (lang === 'en' ? OPERATING_DAY_EN[days] || days : days),
      trOperatingHour: (hours) => (lang === 'en' ? OPERATING_HOUR_EN[hours] || hours : hours),
      trNewsCategory: (cat) => (lang === 'en' ? NEWS_CATEGORY_EN[cat] || cat : cat),
    };
  }, [lang, setLang, toggleLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}

export function LanguageSwitchButton({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage();
  return (
    <div
      role="group"
      aria-label={lang === 'id' ? 'Pilih bahasa' : 'Select language'}
      className={`inline-flex items-center rounded-lg border border-[#E5E7EB] bg-[#F3F4F6] p-0.5 shrink-0 ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
    >
      <button
        type="button"
        onClick={() => setLang('id')}
        aria-pressed={lang === 'id'}
        className={`px-2 py-1 rounded-md font-semibold transition-all ${
          lang === 'id'
            ? 'bg-white text-[#252525] shadow-xs'
            : 'text-[#777777] hover:text-[#252525]'
        }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`px-2 py-1 rounded-md font-semibold transition-all ${
          lang === 'en'
            ? 'bg-[#D71920] text-white shadow-xs'
            : 'text-[#777777] hover:text-[#252525]'
        }`}
      >
        EN
      </button>
    </div>
  );
}
