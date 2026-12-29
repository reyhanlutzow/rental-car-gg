import { ArrowLeft, ArrowRight, CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react';
import type { PublicSitePayload } from '../../types/cms';
import { buildWhatsAppLink } from '../../utils/cmsLogic';
import { SmartImage } from './SmartImage';
import { Reveal, StatsBannerCard } from './MotionPrimitives';
import { PortfolioReviewsSection } from './PortfolioReviewsSection';
import { GoogleMapsReviewsSection } from './GoogleMapsReviewsSection';
import { SiteFooter } from './SiteFooter';
import { useLanguage } from '../../i18n/LanguageContext';
import { trackGaEvent } from '../../lib/analytics';

interface CompanyProfilePageProps {
  data: PublicSitePayload;
  onNavigatePath: (path: string, sectionId?: string) => void;
  onOpenAdminLogin: () => void;
}

export function CompanyProfilePage({
  data,
  onNavigatePath,
  onOpenAdminLogin,
}: CompanyProfilePageProps) {
  const { settings, clients, reviews } = data;
  const { t } = useLanguage();
  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    t(
      `Halo ${settings.brandName}, saya ingin mengetahui informasi lebih lanjut mengenai kerja sama dan profil perusahaan.`,
      `Hello ${settings.brandName}, I would like to learn more about partnerships and your company profile.`
    )
  );

  return (
    <div className="animate-page-enter bg-[#FFFFFF]">
      {/* Page Hero */}
      <section className="bg-gradient-to-b from-[#FFFFFF] to-[#F3F4F6] border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-18">
          <button
            type="button"
            onClick={() => onNavigatePath('/')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#777777] hover:text-[#D71920] mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {t('Kembali ke Beranda', 'Back to Home')}
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920]">
                {t('Profil Perusahaan', 'Company Profile')}
              </div>
              <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.65rem] text-[#252525] leading-[1.15] tracking-tight text-balance">
                {t(`Mengenal Lebih Dekat ${settings.brandName}`, `About ${settings.brandName}`)}
              </h1>
              <p className="text-base text-[#555555] leading-relaxed">
                {settings.profileAbout}
              </p>
              <p className="text-sm text-[#777777] leading-relaxed">
                {settings.profileExperience}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href="/#katalog"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/', 'katalog');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D71920] hover:bg-[#B8141A] text-white text-sm font-semibold shadow-xs transition-all"
                >
                  {t('Lihat Armada Kami', 'Explore Our Fleet')}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackGaEvent('click_whatsapp', { source: 'company_profile' })}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FFFFFF] border border-[#252525]/25 hover:border-[#252525] text-[#252525] text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#D71920]" aria-hidden="true" />
                  {t('Konsultasi WhatsApp', 'WhatsApp Consultation')}
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-lg aspect-[4/3] bg-[#FFFFFF]">
                <SmartImage
                  src={settings.profileImageUrl}
                  alt={`Armada ${settings.brandName}`}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Animated Stats Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <StatsBannerCard stats={settings.stats} />
      </section>

      {/* Visi, Misi & Komitmen */}
      <section className="py-16 lg:py-22 bg-[#FFFFFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 bg-[#F3F4F6] rounded-2xl border border-[#E5E7EB] p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920] mb-2">
                    {t('Visi Perusahaan', 'Our Vision')}
                  </p>
                  <h2 className="font-display font-bold text-2xl text-[#252525] leading-snug">
                    {t('Arah & Tujuan Kami', 'Our Direction & Purpose')}
                  </h2>
                  <p className="mt-4 text-sm sm:text-[15px] text-[#444444] leading-relaxed">
                    {settings.profileVision}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-[#E5E7EB] flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#D71920]/10 text-[#D71920] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#252525]">{t('Badan Hukum Resmi', 'Registered Legal Entity')}</p>
                    <p className="text-xs text-[#777777]">{settings.legalName}</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] p-7 sm:p-8 shadow-xs">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920] mb-2">
                  {t('Misi Perusahaan', 'Our Mission')}
                </p>
                <h2 className="font-display font-bold text-2xl text-[#252525] leading-snug">
                  {t('Langkah Kerja Sehari-Hari', 'How We Deliver Every Day')}
                </h2>
                <ul className="mt-5 space-y-3.5">
                  {settings.profileMissions.map((mission, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#444444] leading-relaxed">
                      <CheckCircle2
                        className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{mission}</span>
                    </li>
                  ))}
                </ul>

                {settings.profileCommitment && (
                  <div className="mt-7 pt-6 border-t border-[#E5E7EB]">
                    <h3 className="font-display font-semibold text-sm text-[#252525] mb-1.5">
                      {t('Komitmen Pelayanan', 'Service Commitment')}
                    </h3>
                    <p className="text-sm text-[#666666] leading-relaxed">
                      {settings.profileCommitment}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Reveal>

          {settings.profileAdvantages.length > 0 && (
            <Reveal delayMs={80}>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D71920] mb-2">
                  {t('Keunggulan Kami', 'Why Choose Us')}
                </p>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#252525] mb-6">
                  {t('Standar Kerja yang Kami Jaga', 'Standards We Uphold')}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {settings.profileAdvantages.map((adv, idx) => (
                    <article
                      key={idx}
                      className="rounded-xl border border-[#E5E7EB] bg-[#F3F4F6] p-6 hover:border-[#D71920]/60 hover:bg-[#FFFFFF] hover:shadow-md transition-all"
                    >
                      <span className="inline-block w-8 h-1 rounded-full bg-[#D71920] mb-4" aria-hidden="true" />
                      <h3 className="font-display font-bold text-base text-[#252525]">
                        {adv.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#666666] leading-relaxed">
                        {adv.description}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* Portofolio & Review on Separate Profile Page */}
      <div className="border-t border-[#E5E7EB]">
        <PortfolioReviewsSection
          clients={clients}
          reviews={reviews}
          showAllClients
        />
      </div>

      {/* Real Google Maps Reviews Section (Profile/Review page only) */}
      <GoogleMapsReviewsSection reviewsUrl={settings.googleMapsReviewsUrl} />

      <SiteFooter
        settings={settings}
        onNavigatePath={onNavigatePath}
        onOpenAdminLogin={onOpenAdminLogin}
      />
    </div>
  );
}
