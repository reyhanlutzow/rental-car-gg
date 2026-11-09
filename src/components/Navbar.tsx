import React, { useState } from 'react';
import {
  PhoneCall,
  Menu,
  X,
  ArrowUpRight,
  Globe,
  MapPin,
} from 'lucide-react';
import { Language, PageRoute } from '../types/mobility';
import { CONTACT_INFORMATION, GOLDEN_GEMILANG_LOGO } from '../data/mobilityData';

interface NavbarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  lang: Language;
  onToggleLang: (lang: Language) => void;
  totalUnitsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  lang,
  onToggleLang,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { labelId: string; labelEn: string; route: PageRoute }[] = [
    { labelId: 'Beranda', labelEn: 'Home', route: 'home' },
    { labelId: 'Tentang Kami', labelEn: 'Profile', route: 'about' },
    { labelId: 'Layanan', labelEn: 'Services', route: 'services' },
    { labelId: 'Katalog & Harga', labelEn: 'Fleet & Rates', route: 'fleet' },
    { labelId: 'Portofolio', labelEn: 'Portfolio', route: 'partnership' },
    { labelId: 'Berita', labelEn: 'News', route: 'news' },
    { labelId: 'Kontak & Lokasi', labelEn: 'Contact', route: 'contact' },
  ];

  const handleNavClick = (route: PageRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#090A0F]/95 backdrop-blur-md border-b border-red-500/20 text-white transition-all">
      {/* Top Info Bar — Contacts, Location & Language Switcher */}
      <div className="bg-[#050609] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
            <a
              href={`https://wa.me/${CONTACT_INFORMATION.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-red-400 hover:text-white font-medium transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span className="font-mono font-semibold text-white">
                0852-8254-2696
              </span>
              <span className="text-slate-400 text-[11px] hidden sm:inline">
                (Staff Admin WA)
              </span>
            </a>
            <span className="hidden md:inline-block text-slate-700" aria-hidden="true">
              ·
            </span>
            <a
              href="tel:+6282316410550"
              className="hidden md:inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors whitespace-nowrap font-mono text-[11px]"
            >
              <span>0823-1641-0550 (Admin 1)</span>
            </a>
            <span className="hidden lg:inline-block text-slate-700" aria-hidden="true">
              ·
            </span>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-slate-300 whitespace-nowrap">
              <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span>Panorama Bekasi Residence, Tambun Utara, Bekasi</span>
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://www.instagram.com/sewamobiltambun"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-block text-[11px] font-mono text-slate-300 hover:text-red-400 transition-colors"
            >
              IG: @sewamobiltambun
            </a>
            <div
              className="inline-flex items-center bg-white/5 border border-white/15 rounded p-0.5"
              role="group"
              aria-label="Pilih Bahasa / Select Language"
            >
              <Globe className="w-3 h-3 text-red-500 ml-1.5 mr-1" />
              <button
                type="button"
                onClick={() => onToggleLang('id')}
                aria-label="Bahasa Indonesia"
                className={`px-2 py-0.5 text-[11px] font-mono font-bold rounded transition-colors cursor-pointer ${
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
                aria-label="English Language"
                className={`px-2 py-0.5 text-[11px] font-mono font-bold rounded transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#DC2626] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-4">
          {/* Brand Identity with Logo.jpg */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 text-left group focus:outline-none cursor-pointer shrink-0"
          >
            <img
              src={GOLDEN_GEMILANG_LOGO}
              alt="Logo Golden Gemilang Rentcar"
              className="h-11 w-auto object-contain rounded bg-black px-1.5 py-0.5 border border-red-500/30"
            />
            <div className="hidden sm:block">
              <span className="block font-display text-base font-extrabold tracking-tight text-white leading-none">
                GOLDEN <span className="text-[#DC2626]">GEMILANG</span>
              </span>
              <span className="block text-[10px] font-mono uppercase tracking-[0.16em] text-slate-300 mt-1">
                PT. Golden Gemilang Transindo
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Main Navigation"
          >
            {navItems.map((item) => {
              const isActive =
                activePage === item.route ||
                (item.route === 'fleet' && activePage === 'vehicle-detail') ||
                (item.route === 'services' &&
                  (activePage === 'corporate-solutions' ||
                    activePage === 'personal-rental'));
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  className={`relative px-3.5 py-2 text-sm font-medium transition-colors rounded-md cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-red-400 font-semibold bg-white/5'
                      : 'text-slate-200 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {lang === 'id' ? item.labelId : item.labelEn}
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#DC2626] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop Primary CTA */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg transition-all shadow-sm cursor-pointer whitespace-nowrap"
            >
              <span>{lang === 'id' ? 'Booking Sekarang' : 'Book Now'}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 text-slate-200 hover:text-white focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#090A0F] border-t border-white/10 px-4 pt-3 pb-6 space-y-2 shadow-2xl">
          {navItems.map((item) => {
            const isActive =
              activePage === item.route ||
              (item.route === 'fleet' && activePage === 'vehicle-detail');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNavClick(item.route)}
                className={`w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-[#DC2626]/20 text-red-400 border-l-2 border-[#DC2626]'
                    : 'text-slate-200 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span>{lang === 'id' ? item.labelId : item.labelEn}</span>
              </button>
            );
          })}

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#DC2626] rounded-lg"
            >
              <span>{lang === 'id' ? 'Booking & Penawaran Sewa' : 'Book & Get a Quote'}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
