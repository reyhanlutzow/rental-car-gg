import { ExternalLink, Instagram } from 'lucide-react';
import type { SiteSettingsDTO } from '../../types/cms';
import { SmartImage } from './SmartImage';
import { useLanguage } from '../../i18n/LanguageContext';

interface SiteFooterProps {
  settings: SiteSettingsDTO;
  onNavigatePath: (path: string, sectionId?: string) => void;
  onOpenAdminLogin: () => void;
}

export function SiteFooter({
  settings,
  onNavigatePath,
  onOpenAdminLogin,
}: SiteFooterProps) {
  const { t } = useLanguage();
  return (
    <footer className="bg-[#252525] text-white border-t-4 border-[#D71920]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center bg-black rounded-lg px-3 py-2 h-12 sm:h-14 border border-white/10">
              <SmartImage
                src={settings.logoUrl}
                alt={`Logo ${settings.brandName}`}
                className="h-full w-auto max-w-[220px] object-contain"
              />
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed max-w-sm">
              {settings.footerDescription}
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display font-semibold text-sm text-white mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#D71920]" aria-hidden="true" />
              {t('Navigasi', 'Navigation')}
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/');
                  }}
                  className="hover:text-[#D71920] transition-colors"
                >
                  {t('Beranda', 'Home')}
                </a>
              </li>
              <li>
                <a
                  href="/profil"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/profil');
                  }}
                  className="hover:text-[#D71920] transition-colors"
                >
                  {t('Profil Perusahaan', 'Company Profile')}
                </a>
              </li>
              <li>
                <a
                  href="/#layanan"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/', 'layanan');
                  }}
                  className="hover:text-[#D71920] transition-colors"
                >
                  {t('Jasa dan Layanan', 'Rental Services')}
                </a>
              </li>
              <li>
                <a
                  href="/#katalog"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/', 'katalog');
                  }}
                  className="hover:text-[#D71920] transition-colors"
                >
                  {t('Armada Kami', 'Our Fleet')}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display font-semibold text-sm text-white mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#D71920]" aria-hidden="true" />
              {t('Informasi', 'Information')}
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <a
                  href="/profil#portofolio"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/profil', 'portofolio');
                  }}
                  className="hover:text-[#D71920] transition-colors"
                >
                  {t('Portofolio', 'Portfolio')}
                </a>
              </li>
              <li>
                <a
                  href="/profil#review"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/profil', 'review');
                  }}
                  className="hover:text-[#D71920] transition-colors"
                >
                  {t('Review', 'Reviews')}
                </a>
              </li>
              <li>
                <a
                  href="/berita"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/berita');
                  }}
                  className="hover:text-[#D71920] transition-colors"
                >
                  {t('Berita dan Artikel', 'News & Articles')}
                </a>
              </li>
              <li>
                <a
                  href="/#lokasi"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/', 'lokasi');
                  }}
                  className="hover:text-[#D71920] transition-colors"
                >
                  {t('Kontak & Lokasi', 'Contact & Location')}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <h3 className="font-display font-semibold text-sm text-white mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#D71920]" aria-hidden="true" />
              {t('Kontak & Alamat', 'Contact & Address')}
            </h3>
            <p className="text-sm text-neutral-300 leading-relaxed">
              {settings.officeAddress}, {settings.cityProvince} {settings.postalCode}
            </p>
            <p className="text-sm text-neutral-300 tabular-nums">
              {t('Telp / WA', 'Phone / WA')}: {settings.whatsappDisplay}
            </p>
            <p className="text-sm text-neutral-300">{settings.email}</p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-200 hover:text-[#D71920] transition-colors"
                >
                  <Instagram className="w-4 h-4" aria-hidden="true" />
                  {settings.instagramHandle || 'Instagram'}
                </a>
              )}
              {settings.tiktokUrl && (
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-200 hover:text-[#D71920] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  {settings.tiktokHandle || 'TikTok'}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>{settings.copyrightText}</p>
          <a
            href="/admin/login"
            onClick={(e) => {
              e.preventDefault();
              onOpenAdminLogin();
            }}
            className="text-neutral-300 hover:text-[#D71920] transition-colors whitespace-nowrap shrink-0"
          >
            {t('Portal Admin', 'Admin Portal')}
          </a>
        </div>
      </div>
    </footer>
  );
}
