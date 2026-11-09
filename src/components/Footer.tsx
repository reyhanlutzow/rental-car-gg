import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  MessageSquare,
  ArrowUpRight,
  Clock,
  ShieldCheck,
  Headphones,
  Lock,
  X,
  Instagram,
  Video,
} from 'lucide-react';
import { Language, PageRoute } from '../types/mobility';
import { CONTACT_INFORMATION, GOLDEN_GEMILANG_LOGO } from '../data/mobilityData';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  lang: Language;
  onSelectCluster?: (cluster: 'MPV' | 'SUV' | 'Luxury' | 'EV' | 'Niaga') => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  lang,
  onSelectCluster,
}) => {
  const [helpWidgetOpen, setHelpWidgetOpen] = useState(false);

  const handleLink = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer className="bg-[#090A0F] text-slate-300 border-t border-red-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Brand & Description */}
            <div className="lg:col-span-4 space-y-5">
              <div className="flex items-center gap-3">
                <img
                  src={GOLDEN_GEMILANG_LOGO}
                  alt="Golden Gemilang Rentcar Logo"
                  className="h-12 w-auto object-contain rounded bg-black px-2 py-1 border border-red-500/30"
                />
                <div>
                  <span className="block font-display text-lg font-extrabold tracking-tight text-white leading-none">
                    GOLDEN <span className="text-[#DC2626]">GEMILANG</span>
                  </span>
                  <span className="block text-[10px] font-mono uppercase tracking-[0.16em] text-red-400 mt-1">
                    PT. Golden Gemilang Transindo · Est. 2023
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
                {lang === 'id'
                  ? 'Golden Gemilang Rentcar ("Drive in Elegance") melayani sewa mobil lepas kunci, sewa mobil dengan supir, antar jemput PP Bandara, serta sewa harian, mingguan, bulanan, dan kontrak tahunan corporate di Bekasi & Jabodetabek.'
                  : 'Golden Gemilang Rentcar ("Drive in Elegance") provides self-drive car rental, chauffeur services, airport transfers, and daily, weekly, monthly & corporate annual rentals across Bekasi & Jabodetabek.'}
              </p>

              {/* Social Media Links */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href="https://www.instagram.com/sewamobiltambun"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-semibold bg-white/8 hover:bg-[#DC2626] text-white rounded-lg border border-white/15 transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5 text-red-400" />
                  <span>@sewamobiltambun</span>
                </a>
                <a
                  href="https://www.tiktok.com/@sewamobiltambun2"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-semibold bg-white/8 hover:bg-[#DC2626] text-white rounded-lg border border-white/15 transition-colors"
                >
                  <Video className="w-3.5 h-3.5 text-red-400" />
                  <span>@sewamobiltambun2</span>
                </a>
              </div>

              <div className="pt-1 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${CONTACT_INFORMATION.whatsappNumber}?text=${encodeURIComponent(
                    lang === 'id'
                      ? 'Halo Admin Golden Gemilang Rentcar, saya ingin menanyakan ketersediaan unit sewa mobil.'
                      : 'Hello Golden Gemilang Rentcar Admin, I would like to inquire about car rental availability.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-display font-semibold uppercase tracking-wider bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-lg transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp Staff Admin</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* MENU NAVIGASI */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-red-400 font-semibold">
                {lang === 'id' ? 'Profil & Menu' : 'Navigation'}
              </h3>
              <ul className="space-y-2.5 text-sm">
                {[
                  { labelId: 'Beranda', labelEn: 'Home', route: 'home' as PageRoute },
                  { labelId: 'Profil Perusahaan', labelEn: 'Company Profile', route: 'about' as PageRoute },
                  { labelId: 'Layanan Sewa', labelEn: 'Our Services', route: 'services' as PageRoute },
                  { labelId: 'Katalog & Harga', labelEn: 'Fleet & Rates', route: 'fleet' as PageRoute },
                  { labelId: 'Portofolio & Pasar', labelEn: 'Portfolio', route: 'partnership' as PageRoute },
                  { labelId: 'Berita & Info', labelEn: 'News & Info', route: 'news' as PageRoute },
                  { labelId: 'Kontak & Peta', labelEn: 'Contact & Map', route: 'contact' as PageRoute },
                ].map((link) => (
                  <li key={link.route}>
                    <button
                      type="button"
                      onClick={() => handleLink(link.route)}
                      className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {lang === 'id' ? link.labelId : link.labelEn}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* LAYANAN & KATEGORI ARMADA */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-red-400 font-semibold">
                {lang === 'id' ? 'Layanan & Armada' : 'Services & Fleet'}
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('services')}
                    className="text-slate-400 hover:text-white transition-colors text-left cursor-pointer"
                  >
                    {lang === 'id' ? 'Sewa Mobil Lepas Kunci' : 'Self-Drive Car Rental'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('services')}
                    className="text-slate-400 hover:text-white transition-colors text-left cursor-pointer"
                  >
                    {lang === 'id' ? 'Sewa Mobil dengan Supir' : 'Rental with Driver'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('services')}
                    className="text-slate-400 hover:text-white transition-colors text-left cursor-pointer"
                  >
                    {lang === 'id' ? 'Antar Jemput PP Bandara' : 'Airport Transfer (PP)'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('services')}
                    className="text-slate-400 hover:text-white transition-colors text-left cursor-pointer"
                  >
                    {lang === 'id'
                      ? 'Harian, Mingguan, Bulanan & Corporate'
                      : 'Daily, Weekly, Monthly & Corporate'}
                  </button>
                </li>
                {(['MPV', 'SUV', 'Luxury', 'EV', 'Niaga'] as const).map((cluster) => (
                  <li key={cluster}>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectCluster) {
                          onSelectCluster(cluster);
                        } else {
                          handleLink('fleet');
                        }
                      }}
                      className="text-slate-400 hover:text-red-400 transition-colors text-left cursor-pointer"
                    >
                      {cluster === 'EV'
                        ? 'Mobil 2 Baris (Brio, Agya, Jazz, Ayla)'
                        : cluster === 'MPV'
                        ? 'Mobil 3 Baris MPV (Avanza, Veloz, Innova)'
                        : cluster === 'SUV'
                        ? 'SUV Tangguh (Fortuner, Pajero, HR-V)'
                        : cluster === 'Luxury'
                        ? 'Luxury VIP + Driver (New Alphard)'
                        : 'Wisata & Komersial (Hiace Commuter)'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* KONTAK, KANTOR & GARASI */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-red-400 font-semibold">
                {lang === 'id' ? 'Alamat & Kontak Resmi' : 'Address & Contacts'}
              </h3>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-white block">
                      Panorama Bekasi Residence
                    </span>
                    <span className="text-slate-400 block">
                      Satriajaya, Tambun Utara, Bekasi Utara 17511
                    </span>
                    <span className="text-red-300 font-mono block mt-1">
                      Kantor: Blok F8 No. 12A · Garasi: Blok E7 No. 1
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div className="space-y-1 font-mono">
                    <div>
                      <a
                        href="https://wa.me/6285282542696"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white hover:text-red-400 font-bold"
                      >
                        0852-8254-2696
                      </a>{' '}
                      <span className="text-slate-400">(Staff Admin WA)</span>
                    </div>
                    <div>
                      <a
                        href="https://wa.me/6282316410550"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white hover:text-red-400 font-bold"
                      >
                        0823-1641-0550
                      </a>{' '}
                      <span className="text-slate-400">(Admin 1 Call/WA)</span>
                    </div>
                    <div>
                      <a
                        href="https://wa.me/62881012700268"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white hover:text-red-400 font-bold"
                      >
                        0881-0127-00268
                      </a>{' '}
                      <span className="text-slate-400">(Admin 2 WA)</span>
                    </div>
                    <div>
                      <a
                        href="tel:+6281315558989"
                        className="text-slate-300 hover:text-red-400"
                      >
                        0813-1555-8989
                      </a>{' '}
                      <span className="text-slate-500">(Hotline)</span>
                    </div>
                  </div>
                </li>

                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-red-500 shrink-0" />
                  <a
                    href={`mailto:${CONTACT_INFORMATION.businessEmail}`}
                    className="hover:text-white transition-colors font-mono"
                  >
                    {CONTACT_INFORMATION.businessEmail}
                  </a>
                </li>

                <li className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <span>Layanan Booking & Serah Terima Unit Siaga 24 Jam</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-red-500" />
              <p>
                © {new Date().getFullYear()} PT. GOLDEN GEMILANG TRANSINDO (Golden Gemilang Rentcar · Est. 2023). Drive in Elegance.
              </p>
            </div>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => handleLink('fleet')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {lang === 'id' ? 'Katalog & Harga' : 'Vehicle Catalog'}
              </button>
              <button
                type="button"
                onClick={() => handleLink('contact')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {lang === 'id' ? 'Lokasi & Kontak' : 'Contact Us'}
              </button>
              <button
                type="button"
                onClick={() => handleLink('admin')}
                title="Akses Portal Internal (/admin)"
                className="inline-flex items-center gap-1 text-slate-500 hover:text-red-400 transition-colors font-mono text-[11px] cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                <span>/admin</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Right Help & Multi-Admin WhatsApp Concierge */}
      <div className="fixed bottom-5 right-5 z-40">
        {helpWidgetOpen && (
          <div className="mb-3 w-80 rounded-2xl bg-[#090A0F] text-white border border-red-500/40 shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 block">
                  GOLDEN GEMILANG RENTCAR · 24/7
                </span>
                <h4 className="font-display text-base font-bold text-white mt-0.5">
                  {lang === 'id' ? 'Hubungi Admin Booking Kami' : 'Contact Our Booking Admins'}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setHelpWidgetOpen(false)}
                aria-label="Close help widget"
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Pilih nomor Admin WhatsApp kami untuk tanya ketersediaan unit lepas kunci, plus supir, atau antar jemput bandara:
            </p>
            <div className="space-y-2">
              <a
                href="https://wa.me/6285282542696?text=Halo%20Staff%20Admin%20Golden%20Gemilang%20Rentcar%2C%20saya%20ingin%20booking%20sewa%20mobil."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-[#22A559] hover:bg-[#1B8A49] text-white text-xs font-bold transition-colors"
              >
                <span>Staff Admin (WA)</span>
                <span className="font-mono">0852-8254-2696</span>
              </a>
              <a
                href="https://wa.me/6282316410550?text=Halo%20Admin%201%20Golden%20Gemilang%20Rentcar%2C%20saya%20ingin%20tanya%20sewa%20mobil."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors"
              >
                <span>Admin 1 (Call & WA)</span>
                <span className="font-mono text-red-300">0823-1641-0550</span>
              </a>
              <a
                href="https://wa.me/62881012700268?text=Halo%20Admin%202%20Golden%20Gemilang%20Rentcar%2C%20saya%20ingin%20tanya%20sewa%20mobil."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors"
              >
                <span>Admin 2 (WA)</span>
                <span className="font-mono text-red-300">0881-0127-00268</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setHelpWidgetOpen(false);
                  handleLink('contact');
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>{lang === 'id' ? 'Buka Formulir & Lokasi Peta' : 'Open Form & Map'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setHelpWidgetOpen(!helpWidgetOpen)}
          className="inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-display font-bold shadow-xl border border-red-400/40 transition-all cursor-pointer"
        >
          <Headphones className="w-4 h-4" />
          <span>
            {lang === 'id' ? 'Chat WA Admin Golden Gemilang' : 'Chat Golden Gemilang Admin'}
          </span>
        </button>
      </div>
    </>
  );
};
