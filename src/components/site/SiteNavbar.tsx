import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Car,
  ChevronDown,
  Menu,
  MessageCircle,
  Newspaper,
  Star,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { buildWhatsAppLink } from '../../utils/cmsLogic';
import type { SiteSettingsDTO } from '../../types/cms';
import { SmartImage } from './SmartImage';
import { LanguageSwitchButton, useLanguage } from '../../i18n/LanguageContext';
import { trackGaEvent } from '../../lib/analytics';

interface SiteNavbarProps {
  settings: SiteSettingsDTO;
  currentPath: string;
  onNavigatePath: (path: string, sectionId?: string) => void;
}

type DropdownKey = 'tentang' | 'layanan' | null;

export function SiteNavbar({ settings, currentPath, onNavigatePath }: SiteNavbarProps) {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileExpanded, setMobileExpanded] = useState<DropdownKey>('tentang');
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    t(
      `Halo ${settings.brandName}, saya ingin berkonsultasi mengenai layanan rental mobil.`,
      `Hello ${settings.brandName}, I would like to inquire about your car rental services.`
    )
  );

  const navigateAndClose = (path: string, sectionId?: string) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    onNavigatePath(path, sectionId);
  };

  const isHome = currentPath === '/';
  const isAboutActive =
    currentPath.startsWith('/profil') || currentPath.startsWith('/berita');

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-40 w-full transition-all duration-300 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E5E7EB] ${
        scrolled || !isHome ? 'shadow-sm' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[76px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Original Brand Logo */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateAndClose('/');
          }}
          aria-label={settings.brandName}
          className="inline-flex items-center shrink-0 bg-black rounded-lg px-2.5 py-1.5 h-10 sm:h-11 lg:h-12 transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920]"
        >
          <SmartImage
            src={settings.logoUrl}
            alt={`Logo ${settings.brandName}`}
            className="h-full w-auto max-w-[160px] sm:max-w-[190px] object-contain"
            loading="eager"
          />
        </a>

        {/* Desktop Minimal Aesthetic Navigation with Collapse & Expand Dropdowns */}
        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-2 xl:gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose('/');
            }}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              isHome
                ? 'text-[#D71920] bg-[#D71920]/6'
                : 'text-[#252525] hover:text-[#D71920] hover:bg-[#F3F4F6]'
            }`}
          >
            {t('Beranda', 'Home')}
          </a>

          {/* Tentang Kami Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('tentang')}
            onMouseLeave={() => setOpenDropdown((cur) => (cur === 'tentang' ? null : cur))}
          >
            <button
              type="button"
              aria-expanded={openDropdown === 'tentang'}
              onClick={() =>
                setOpenDropdown((prev) => (prev === 'tentang' ? null : 'tentang'))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                openDropdown === 'tentang' || isAboutActive
                  ? 'text-[#D71920] bg-[#D71920]/6'
                  : 'text-[#252525] hover:text-[#D71920] hover:bg-[#F3F4F6]'
              }`}
            >
              {t('Tentang Kami', 'About Us')}
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  openDropdown === 'tentang' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openDropdown === 'tentang' && (
              <div className="absolute left-0 top-full pt-2 w-64 z-50">
                <div className="animate-dropdown-reveal bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] shadow-xl p-2 space-y-0.5">
                  <a
                    href="/profil"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/profil');
                    }}
                    className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F3F4F6] group transition-colors"
                  >
                    <Building2 className="w-4 h-4 text-[#D71920] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#252525] group-hover:text-[#D71920]">
                        {t('Profil Perusahaan', 'Company Profile')}
                      </p>
                      <p className="text-xs text-[#777777]">
                        {t('Tentang, visi misi, dan legalitas', 'About us, vision, mission & legal entity')}
                      </p>
                    </div>
                  </a>
                  <a
                    href="/profil#portofolio"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/profil', 'portofolio');
                    }}
                    className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F3F4F6] group transition-colors"
                  >
                    <Users className="w-4 h-4 text-[#D71920] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#252525] group-hover:text-[#D71920]">
                        {t('Portofolio', 'Portfolio')}
                      </p>
                      <p className="text-xs text-[#777777]">{t('Mitra dan klien kami', 'Our partners and clients')}</p>
                    </div>
                  </a>
                  <a
                    href="/profil#review"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/profil', 'review');
                    }}
                    className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F3F4F6] group transition-colors"
                  >
                    <Star className="w-4 h-4 text-[#D71920] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#252525] group-hover:text-[#D71920]">
                        {t('Review', 'Reviews')}
                      </p>
                      <p className="text-xs text-[#777777]">{t('Ulasan pelanggan kami', 'Customer testimonials')}</p>
                    </div>
                  </a>
                  <a
                    href="/berita"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/berita');
                    }}
                    className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F3F4F6] group transition-colors"
                  >
                    <Newspaper className="w-4 h-4 text-[#D71920] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#252525] group-hover:text-[#D71920]">
                        {t('Berita dan Artikel', 'News & Articles')}
                      </p>
                      <p className="text-xs text-[#777777]">{t('Kabar dan tips perjalanan', 'Company updates & travel tips')}</p>
                    </div>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Layanan Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('layanan')}
            onMouseLeave={() => setOpenDropdown((cur) => (cur === 'layanan' ? null : cur))}
          >
            <button
              type="button"
              aria-expanded={openDropdown === 'layanan'}
              onClick={() =>
                setOpenDropdown((prev) => (prev === 'layanan' ? null : 'layanan'))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                openDropdown === 'layanan'
                  ? 'text-[#D71920] bg-[#D71920]/6'
                  : 'text-[#252525] hover:text-[#D71920] hover:bg-[#F3F4F6]'
              }`}
            >
              {t('Layanan', 'Services')}
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  openDropdown === 'layanan' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openDropdown === 'layanan' && (
              <div className="absolute left-0 top-full pt-2 w-64 z-50">
                <div className="animate-dropdown-reveal bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] shadow-xl p-2 space-y-0.5">
                  <a
                    href="/#katalog"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/', 'katalog');
                    }}
                    className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F3F4F6] group transition-colors"
                  >
                    <Car className="w-4 h-4 text-[#D71920] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#252525] group-hover:text-[#D71920]">
                        {t('Armada Kami', 'Our Fleet')}
                      </p>
                      <p className="text-xs text-[#777777]">
                        {t('Pilihan unit City Car hingga Minibus', 'City Cars to Executive Minibuses')}
                      </p>
                    </div>
                  </a>
                  <a
                    href="/#layanan"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/', 'layanan');
                    }}
                    className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F3F4F6] group transition-colors"
                  >
                    <Wrench className="w-4 h-4 text-[#D71920] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#252525] group-hover:text-[#D71920]">
                        {t('Jasa dan Layanan', 'Rental Services')}
                      </p>
                      <p className="text-xs text-[#777777]">
                        {t('Harian, bulanan, supir & lepas kunci', 'Daily, monthly, chauffeur & self-drive')}
                      </p>
                    </div>
                  </a>
                </div>
              </div>
            )}
          </div>

          <a
            href="/#lokasi"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose('/', 'lokasi');
            }}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-[#252525] hover:text-[#D71920] hover:bg-[#F3F4F6] transition-colors whitespace-nowrap shrink-0"
          >
            {t('Kontak', 'Contact')}
          </a>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <LanguageSwitchButton compact />
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackGaEvent('click_whatsapp', { source: 'navbar_desktop' })}
            aria-label="WhatsApp Golden Gemilang Rent Car"
            title="WhatsApp"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E5E7EB] text-[#252525] hover:border-[#D71920] hover:text-[#D71920] transition-colors shrink-0"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href="/#lokasi"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose('/', 'lokasi');
            }}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#D71920] hover:bg-[#B8141A] text-white text-sm font-semibold shadow-xs transition-all hover:shadow-md whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] focus-visible:ring-offset-2"
          >
            {t('Hubungi Kami', 'Contact Us')}
          </a>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
          <LanguageSwitchButton compact />
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackGaEvent('click_whatsapp', { source: 'navbar_mobile' })}
            aria-label="WhatsApp"
            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E5E7EB] text-[#252525] hover:border-[#D71920] hover:text-[#D71920]"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t('Tutup menu navigasi', 'Close navigation menu') : t('Buka menu navigasi', 'Open navigation menu')}
            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E5E7EB] text-[#252525] hover:bg-[#F3F4F6] transition-colors"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer with Smooth Accordion Collapse & Expand */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E7EB] bg-[#FFFFFF] shadow-lg animate-dropdown-reveal">
          <nav
            aria-label="Navigasi mobile"
            className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateAndClose('/');
              }}
              className={`px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                isHome ? 'text-[#D71920] bg-[#D71920]/6' : 'text-[#252525] hover:bg-[#F3F4F6]'
              }`}
            >
              {t('Beranda', 'Home')}
            </a>

            {/* Mobile Accordion: Tentang Kami */}
            <div className="rounded-lg overflow-hidden">
              <button
                type="button"
                aria-expanded={mobileExpanded === 'tentang'}
                onClick={() =>
                  setMobileExpanded((prev) => (prev === 'tentang' ? null : 'tentang'))
                }
                className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold text-[#252525] hover:bg-[#F3F4F6] rounded-lg"
              >
                <span>{t('Tentang Kami', 'About Us')}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#777777] transition-transform duration-200 ${
                    mobileExpanded === 'tentang' ? 'rotate-180 text-[#D71920]' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-all duration-200 ease-out ${
                  mobileExpanded === 'tentang'
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden pl-4 pr-2 space-y-0.5">
                  <a
                    href="/profil"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/profil');
                    }}
                    className="block px-3 py-2 rounded-lg text-sm text-[#555555] hover:text-[#D71920] hover:bg-[#F3F4F6]"
                  >
                    {t('Profil Perusahaan', 'Company Profile')}
                  </a>
                  <a
                    href="/profil#portofolio"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/profil', 'portofolio');
                    }}
                    className="block px-3 py-2 rounded-lg text-sm text-[#555555] hover:text-[#D71920] hover:bg-[#F3F4F6]"
                  >
                    {t('Portofolio', 'Portfolio')}
                  </a>
                  <a
                    href="/profil#review"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/profil', 'review');
                    }}
                    className="block px-3 py-2 rounded-lg text-sm text-[#555555] hover:text-[#D71920] hover:bg-[#F3F4F6]"
                  >
                    {t('Review', 'Reviews')}
                  </a>
                  <a
                    href="/berita"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/berita');
                    }}
                    className="block px-3 py-2 rounded-lg text-sm text-[#555555] hover:text-[#D71920] hover:bg-[#F3F4F6]"
                  >
                    {t('Berita dan Artikel', 'News & Articles')}
                  </a>
                </div>
              </div>
            </div>

            {/* Mobile Accordion: Layanan */}
            <div className="rounded-lg overflow-hidden">
              <button
                type="button"
                aria-expanded={mobileExpanded === 'layanan'}
                onClick={() =>
                  setMobileExpanded((prev) => (prev === 'layanan' ? null : 'layanan'))
                }
                className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold text-[#252525] hover:bg-[#F3F4F6] rounded-lg"
              >
                <span>{t('Layanan', 'Services')}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#777777] transition-transform duration-200 ${
                    mobileExpanded === 'layanan' ? 'rotate-180 text-[#D71920]' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-all duration-200 ease-out ${
                  mobileExpanded === 'layanan'
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden pl-4 pr-2 space-y-0.5">
                  <a
                    href="/#katalog"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/', 'katalog');
                    }}
                    className="block px-3 py-2 rounded-lg text-sm text-[#555555] hover:text-[#D71920] hover:bg-[#F3F4F6]"
                  >
                    {t('Armada Kami', 'Our Fleet')}
                  </a>
                  <a
                    href="/#layanan"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('/', 'layanan');
                    }}
                    className="block px-3 py-2 rounded-lg text-sm text-[#555555] hover:text-[#D71920] hover:bg-[#F3F4F6]"
                  >
                    {t('Jasa dan Layanan', 'Rental Services')}
                  </a>
                </div>
              </div>
            </div>

            <a
              href="/#lokasi"
              onClick={(e) => {
                e.preventDefault();
                navigateAndClose('/', 'lokasi');
              }}
              className="px-3 py-2.5 rounded-lg text-sm font-semibold text-[#252525] hover:bg-[#F3F4F6] hover:text-[#D71920]"
            >
              {t('Kontak', 'Contact')}
            </a>

            <div className="pt-3 mt-2 border-t border-[#E5E7EB] flex flex-col sm:flex-row gap-2.5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackGaEvent('click_whatsapp', { source: 'navbar_drawer' })}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5E7EB] text-[#252525] text-sm font-semibold hover:bg-[#F3F4F6]"
              >
                <MessageCircle className="w-4 h-4 text-[#D71920]" aria-hidden="true" />
                {t('Chat WhatsApp', 'WhatsApp Chat')}
              </a>
              <a
                href="/#lokasi"
                onClick={(e) => {
                  e.preventDefault();
                  navigateAndClose('/', 'lokasi');
                }}
                className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#D71920] text-white text-sm font-semibold hover:bg-[#B8141A]"
              >
                {t('Hubungi Kami', 'Contact Us')}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
