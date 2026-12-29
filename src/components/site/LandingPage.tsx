import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import type { PublicSitePayload } from '../../types/cms';
import {
  buildGoogleMapsDirectionsUrl,
  buildWhatsAppLink,
  formatIndonesianDate,
} from '../../utils/cmsLogic';
import { SmartImage } from './SmartImage';
import { ServiceIcon } from './IconMapper';
import { VehicleCatalogCarousel } from './VehicleCatalogCarousel';
import { Reveal, StatsBannerCard } from './MotionPrimitives';
import { PortfolioReviewsSection } from './PortfolioReviewsSection';
import { ContactFormCard } from './ContactFormCard';
import { SiteFooter } from './SiteFooter';
import { useLanguage } from '../../i18n/LanguageContext';
import { trackGaEvent } from '../../lib/analytics';

const BRIGHT_HERO_FALLBACK = '/src/assets/images/hero_bright_corporate_1798448336920.jpg';
const LEGACY_DARK_HERO = '/src/assets/images/hero_golden_fleet_1798443916671.jpg';

interface LandingPageProps {
  data: PublicSitePayload;
  onNavigatePath: (path: string, sectionId?: string) => void;
  onOpenNewsSlug: (slug: string) => void;
  onOpenAdminLogin: () => void;
}

export function LandingPage({
  data,
  onNavigatePath,
  onOpenNewsSlug,
  onOpenAdminLogin,
}: LandingPageProps) {
  const { settings, vehicles, services, clients, reviews, news } = data;
  const {
    t,
    trHeroHeadline,
    trHeroSubheadline,
    trHeroCta,
    trServiceTitle,
    trServiceDesc,
    trNewsCategory,
    trOperatingDay,
    trOperatingHour,
  } = useLanguage();

  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    t(
      `Halo ${settings.brandName}, saya ingin bertanya mengenai layanan sewa mobil.`,
      `Hello ${settings.brandName}, I would like to ask about your car rental services.`
    )
  );
  const directionsUrl =
    settings.googleMapsDirectionsUrl ||
    buildGoogleMapsDirectionsUrl(settings.mapLat, settings.mapLng);

  const displayHeroImage =
    !settings.heroImageUrl || settings.heroImageUrl === LEGACY_DARK_HERO
      ? BRIGHT_HERO_FALLBACK
      : settings.heroImageUrl;

  const topRowServices = services.slice(0, 3);
  const bottomRowServices = services.slice(3);

  const cleanHoursLabel = (label: string) =>
    label
      .replace(/\s*\(Blok\s+F8\s+No\.\s*12A\)/gi, '')
      .replace(/\s*\(Blok\s+E7\s+No\.\s*1\)/gi, '')
      .trim();

  const cleanAddress = (addr: string) =>
    addr
      .replace(/,?\s*Blok\s+F8\s+No\.\s*12A/gi, '')
      .replace(/,?\s*Blok\s+E7\s+No\.\s*1/gi, '')
      .trim();

  return (
    <div className="animate-page-enter">
      {/* A. HERO SECTION */}
      <section
        id="home"
        className="relative bg-gradient-to-b from-[#FFFFFF] via-[#FFFFFF] to-[#F3F4F6] border-b border-[#E5E7EB]/80 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920]">
                {settings.legalName}
              </div>

              <h1 className="font-display font-bold text-[#252525] text-3xl sm:text-4xl lg:text-[2.85rem] xl:text-[3.1rem] leading-[1.14] tracking-tight text-balance">
                {trHeroHeadline(settings.heroHeadline)}
              </h1>

              <p className="text-base sm:text-lg text-[#777777] leading-relaxed max-w-xl">
                {trHeroSubheadline(settings.heroSubheadline)}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href="#katalog"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-[#D71920] hover:bg-[#B8141A] text-white font-display font-semibold text-sm sm:text-base shadow-sm hover:shadow-md transition-all whitespace-nowrap shrink-0"
                >
                  {trHeroCta(settings.heroPrimaryCta || 'Lihat Armada')}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="/profil"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/profil');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg border border-[#252525]/25 hover:border-[#252525] bg-[#FFFFFF] text-[#252525] font-display font-semibold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0"
                >
                  {t('Profil Perusahaan', 'Company Profile')}
                </a>
              </div>

              {settings.tagline && (
                <p className="text-xs font-medium text-[#777777] pt-1">
                  {settings.brandName} · {settings.tagline}
                </p>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden bg-[#F3F4F6] border border-[#E5E7EB] shadow-xl aspect-[4/3] transition-transform duration-500 hover:scale-[1.01]">
                <SmartImage
                  src={displayHeroImage}
                  alt={settings.brandName}
                  loading="eager"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* Animated Statistics Banner Card (card-ne.png style) */}
          <div className="mt-12 lg:mt-16">
            <StatsBannerCard stats={settings.stats} />
          </div>
        </div>
      </section>

      {/* B. LAYANAN SEWA MOBIL KAMI (layanan.png style: 3 top cards + 2 wider centered bottom cards) */}
      <section id="layanan" className="py-16 lg:py-22 bg-[#F3F4F6] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-10">
              <div className="flex items-center gap-4 mb-2">
                <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-[#D71920] whitespace-nowrap">
                  {t('Layanan Sewa Mobil Kami', 'Our Car Rental Services')}
                </p>
                <span className="h-[1px] w-24 sm:w-40 bg-[#D71920]/40" aria-hidden="true" />
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#252525] tracking-tight">
                {t(
                  'Solusi Sewa Fleksibel Sesuai Kebutuhan Anda',
                  'Flexible Rental Solutions Tailored to Your Needs'
                )}
              </h2>
            </div>
          </Reveal>

          <div className="space-y-5">
            {/* Top Row: 3 Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {topRowServices.map((service, idx) => (
                <Reveal key={service.id} delayMs={idx * 70}>
                  <article className="group relative rounded-2xl overflow-hidden aspect-[16/10] sm:aspect-[16/10] bg-[#252525] shadow-md hover:shadow-xl transition-all duration-300">
                    {service.imageUrl && (
                      <SmartImage
                        src={service.imageUrl}
                        alt={trServiceTitle(service.title)}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#161616]/90 via-[#161616]/45 to-[#161616]/15 transition-opacity group-hover:opacity-95"
                    />
                    <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between">
                      <div className="w-11 h-11 rounded-xl bg-[#FFFFFF] text-[#D71920] shadow-sm flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                        <ServiceIcon name={service.iconName} className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-lg sm:text-xl text-white leading-snug">
                          {trServiceTitle(service.title)}
                        </h3>
                        <p className="mt-1.5 text-xs sm:text-sm text-neutral-200 leading-relaxed line-clamp-2">
                          {trServiceDesc(service.title, service.description)}
                        </p>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            {/* Bottom Row: 2 Centered Cards */}
            {bottomRowServices.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:flex lg:justify-center gap-5">
                {bottomRowServices.map((service, idx) => (
                  <Reveal
                    key={service.id}
                    delayMs={(idx + 3) * 70}
                    className="lg:w-[34%]"
                  >
                    <article className="group relative rounded-2xl overflow-hidden aspect-[16/10] bg-[#252525] shadow-md hover:shadow-xl transition-all duration-300">
                      {service.imageUrl && (
                        <SmartImage
                          src={service.imageUrl}
                          alt={trServiceTitle(service.title)}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#161616]/90 via-[#161616]/45 to-[#161616]/15 transition-opacity group-hover:opacity-95"
                      />
                      <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between">
                        <div className="w-11 h-11 rounded-xl bg-[#FFFFFF] text-[#D71920] shadow-sm flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                          <ServiceIcon name={service.iconName} className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-lg sm:text-xl text-white leading-snug">
                            {trServiceTitle(service.title)}
                          </h3>
                          <p className="mt-1.5 text-xs sm:text-sm text-neutral-200 leading-relaxed line-clamp-2">
                            {trServiceDesc(service.title, service.description)}
                          </p>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* C. KATALOG KENDARAAN (scrnrcrd.mp4 interactive showcase) */}
      <VehicleCatalogCarousel
        vehicles={vehicles}
        brandName={settings.brandName}
        whatsappNumber={settings.whatsappNumber}
      />

      {/* D. PORTOFOLIO & REVIEW */}
      <PortfolioReviewsSection clients={clients} reviews={reviews} logoOnly />

      {/* E. BERITA & ARTIKEL PREVIEW */}
      <section id="berita" className="py-16 lg:py-22 bg-[#FFFFFF] border-t border-[#E5E7EB] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920] mb-2">
                  {t('Berita & Artikel', 'News & Articles')}
                </p>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#252525] tracking-tight text-balance">
                  {t(
                    'Informasi Perusahaan, Tips Otomotif & Perjalanan',
                    'Company Updates, Automotive & Travel Tips'
                  )}
                </h2>
              </div>
              <a
                href="/berita"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePath('/berita');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D71920] hover:text-[#B8141A] whitespace-nowrap shrink-0"
              >
                {t('Lihat Semua Artikel', 'View All Articles')}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          {news.length === 0 ? (
            <div className="py-12 text-center bg-[#F3F4F6] rounded-xl border border-[#E5E7EB]">
              <p className="text-sm text-[#777777]">
                {t(
                  'Belum ada berita yang dipublikasikan. Kelola berita melalui Dashboard Admin.',
                  'No published news yet. Manage articles via the Admin Dashboard.'
                )}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {news.slice(0, 3).map((article, idx) => (
                <Reveal key={article.id} delayMs={idx * 70}>
                  <article className="group h-full bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-[#D71920]/60 hover:shadow-md hover:-translate-y-0.5">
                    <div>
                      <a
                        href={`/berita/${article.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenNewsSlug(article.slug);
                        }}
                        className="block aspect-[16/10] overflow-hidden bg-[#F3F4F6]"
                      >
                        <SmartImage
                          src={article.thumbnailUrl}
                          alt={article.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </a>
                      <div className="p-6">
                        <p className="text-xs text-[#777777] mb-2.5">
                          <span className="font-semibold text-[#D71920]">
                            {trNewsCategory(article.category)}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{formatIndonesianDate(article.publishedAt)}</span>
                        </p>
                        <h3 className="font-display font-bold text-lg text-[#252525] leading-snug">
                          <a
                            href={`/berita/${article.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              onOpenNewsSlug(article.slug);
                            }}
                            className="hover:text-[#D71920] transition-colors"
                          >
                            {article.title}
                          </a>
                        </h3>
                        <p className="mt-2.5 text-sm text-[#777777] leading-relaxed line-clamp-3">
                          {article.excerpt}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 pb-6">
                      <a
                        href={`/berita/${article.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenNewsSlug(article.slug);
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#252525] hover:text-[#D71920] transition-colors"
                      >
                        {t('Baca Selengkapnya', 'Read More')}
                        <ArrowRight className="w-4 h-4 text-[#D71920]" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* F. KONTAK & LOKASI (with Contact Form + Updated Heading/Labels) */}
      <section id="lokasi" className="py-16 lg:py-22 bg-[#F3F4F6] border-t border-[#E5E7EB] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920] mb-2">
                {t('Lokasi & Kontak', 'Location & Contact')}
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#252525] tracking-tight text-balance">
                {t(
                  'Kunjungi Garasi Kami atau Hubungi Tim Admin',
                  'Visit Our Garage or Reach Our Team'
                )}
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Form Kirim Pesan */}
            <div className="lg:col-span-6">
              <ContactFormCard />
            </div>

            {/* Right: Contact Info Cards + Action Buttons */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] p-5 flex items-start gap-3.5 shadow-xs">
                <MapPin className="w-5 h-5 text-[#D71920] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="font-display font-semibold text-sm text-[#252525]">
                    {t('Alamat Garasi & Kantor', 'Garage & Office Address')}
                  </h3>
                  <p className="mt-1 text-sm text-[#777777] leading-relaxed">
                    {cleanAddress(settings.officeAddress)}, {settings.cityProvince} {settings.postalCode}
                  </p>
                </div>
              </div>

              <div className="bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] p-5 flex items-start gap-3.5 shadow-xs">
                <Clock className="w-5 h-5 text-[#D71920] mt-0.5 shrink-0" aria-hidden="true" />
                <div className="w-full">
                  <h3 className="font-display font-semibold text-sm text-[#252525] mb-2">
                    {t('Jam Operasional', 'Operating Hours')}
                  </h3>
                  <div className="space-y-1.5">
                    {settings.operatingHours.map((item, idx) => (
                      <div key={idx} className="text-sm text-[#777777]">
                        <span className="font-medium text-[#252525]">
                          {trOperatingDay(cleanHoursLabel(item.days))}:
                        </span>{' '}
                        {trOperatingHour(item.hours)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <a
                  href={`tel:${settings.phoneDial}`}
                  onClick={() => trackGaEvent('click_phone', { source: 'home_location' })}
                  className="flex items-center gap-3 p-4 rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#D71920] shadow-xs transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#D71920] shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs text-[#777777]">{t('Telepon', 'Phone')}</p>
                    <p className="text-sm font-semibold text-[#252525] truncate tabular-nums">
                      {settings.phoneDisplay}
                    </p>
                  </div>
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackGaEvent('click_whatsapp', { source: 'home_location_card' })}
                  className="flex items-center gap-3 p-4 rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#D71920] shadow-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#D71920] shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs text-[#777777]">WhatsApp</p>
                    <p className="text-sm font-semibold text-[#252525] truncate tabular-nums">
                      {settings.whatsappDisplay}
                    </p>
                  </div>
                </a>
              </div>

              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-3 p-4 rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#D71920] shadow-xs transition-colors"
              >
                <Mail className="w-4 h-4 text-[#D71920] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs text-[#777777]">{t('Email Perusahaan', 'Company Email')}</p>
                  <p className="text-sm font-semibold text-[#252525] truncate">
                    {settings.email}
                  </p>
                </div>
              </a>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D71920] hover:bg-[#B8141A] text-white text-sm font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0"
                >
                  <Navigation className="w-4 h-4" aria-hidden="true" />
                  {t('Lokasi', 'Location')}
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackGaEvent('click_whatsapp', { source: 'home_location_cta' })}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#FFFFFF] border border-[#252525]/25 hover:border-[#252525] text-[#252525] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4 text-[#D71920]" aria-hidden="true" />
                  {t('Konsultasi WhatsApp', 'WhatsApp Consultation')}
                </a>
              </div>
            </div>
          </div>

          {/* Wide Google Maps Embed */}
          <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#FFFFFF] shadow-sm h-[340px] lg:h-[380px]">
            <iframe
              title={`Peta Lokasi ${settings.brandName}`}
              src={settings.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      <SiteFooter
        settings={settings}
        onNavigatePath={onNavigatePath}
        onOpenAdminLogin={onOpenAdminLogin}
      />
    </div>
  );
}
