import React from 'react';
import { ArrowRight, CheckCircle2, Compass, Globe2, Layers, Shield, MapPin, Phone } from 'lucide-react';
import { COMPANY_PROFILE, CONTACT_INFORMATION, GOLDEN_GEMILANG_LOGO } from '../data/mobilityData';
import { PageRoute } from '../types/mobility';

interface AboutPageProps {
  onNavigate: (page: PageRoute, options?: { inquiryTab?: 'corporate' | 'personal' }) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-white">
      {/* Page Header / Company Overview */}
      <section className="indorent-hero-bg text-white py-20 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-mono font-bold tracking-widest uppercase text-red-400">
              PROFIL PERUSAHAAN · EST. 2023 · BEKASI
            </p>
            <h1
              className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              PT. GOLDEN GEMILANG TRANSINDO —{' '}
              <span className="text-[#EF4444]">Golden Gemilang Rentcar</span>
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              {COMPANY_PROFILE.overview}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('contact', { inquiryTab: 'personal' })}
                className="px-6 py-3 text-xs font-bold bg-[#DC2626] text-white rounded-full hover:bg-[#B91C1C] transition-colors cursor-pointer"
              >
                Hubungi Admin Kami
              </button>
              <button
                type="button"
                onClick={() => onNavigate('fleet')}
                className="px-6 py-3 text-xs font-bold bg-white/10 text-white border border-white/20 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
              >
                Lihat Katalog & Harga Mobil
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="p-6 rounded-2xl bg-[#090A0F]/90 border border-red-500/40 shadow-2xl space-y-5">
              <div className="flex items-center gap-4">
                <img
                  src={GOLDEN_GEMILANG_LOGO}
                  alt="Logo PT. Golden Gemilang Transindo"
                  className="w-20 h-20 rounded-xl object-cover border border-red-500/50"
                />
                <div>
                  <span className="text-xs font-mono text-red-400 font-bold block">
                    IDENTITAS RESMI PERUSAHAAN
                  </span>
                  <h2 className="font-serif-display text-xl font-bold text-white">
                    PT. GOLDEN GEMILANG TRANSINDO
                  </h2>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Branding: Golden Gemilang Rentcar · Tahun Berdiri: 2023
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-white/10 text-xs text-slate-200">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Alamat Kantor & Garasi:</span>
                    <span>{CONTACT_INFORMATION.streetAddress}, {CONTACT_INFORMATION.districtCity} {CONTACT_INFORMATION.postalCode}</span>
                    <span className="block text-red-300 mt-0.5">
                      {CONTACT_INFORMATION.officeAddressDetail} · {CONTACT_INFORMATION.garageAddressDetail}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Kontak Admin & Email:</span>
                    <span>0852-8254-2696 · 0823-1641-0550 · 0881-0127-00268 · 0813-1555-8989</span>
                    <span className="block text-slate-400">{CONTACT_INFORMATION.businessEmail}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Company Background & Vision / Mission */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-mono font-bold tracking-widest uppercase text-[#DC2626]">
              01. LATAR BELAKANG PERUSAHAAN
            </p>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-slate-900">
              Mitra Sewa Mobil Keluarga, Mewah, Wisata & Corporate Sejak 2023.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {COMPANY_PROFILE.background}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dengan dukungan tim operasional berpengalaman di Kantor Blok F8 No. 12A dan Garasi Blok E7 No. 1 Panorama Bekasi Residence, kami memastikan setiap unit kendaraan siap melayani perjalanan pelanggan dengan aman, bersih, dan tepat waktu.
            </p>
          </div>

          <div className="lg:col-span-6 bg-[#F8FAFC] border border-slate-200/90 rounded-2xl p-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#DC2626]">
                <Compass className="w-4 h-4" />
                <span>02. VISI PERUSAHAAN</span>
              </div>
              <p className="font-serif-display text-lg font-bold text-slate-900 leading-snug">
                &ldquo;{COMPANY_PROFILE.vision}&rdquo;
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#DC2626]">
                03. MISI LAYANAN KAMI
              </div>
              <ul className="space-y-2.5">
                {COMPANY_PROFILE.missions.map((mission, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                    <span>{mission}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-mono font-bold tracking-widest uppercase text-[#DC2626]">
              04. NILAI UTAMA
            </p>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-slate-900">
              Komitmen Layanan Golden Gemilang Rentcar
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {COMPANY_PROFILE.coreValues.map((val) => (
              <div
                key={val.code}
                className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-3"
              >
                <div className="text-xs font-mono font-bold text-[#DC2626]">
                  Pilar {val.code}
                </div>
                <h3 className="font-serif-display text-lg font-bold text-slate-900">{val.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Business Focus (B2C & B2B) */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-mono font-bold tracking-widest uppercase text-[#DC2626]">
              05. FOKUS LAYANAN & TARGET PASAR
            </p>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-slate-900">
              Melayani Kebutuhan Rental Pribadi, Wisata & Kontrak Corporate
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {COMPANY_PROFILE.businessFocus.map((focus, index) => (
              <div
                key={focus.segment}
                className="bg-[#F8FAFC] border border-slate-200/90 rounded-2xl p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="text-xs font-mono font-bold text-[#DC2626]">{focus.segment}</div>
                  <h3 className="font-serif-display text-xl font-bold text-slate-900">{focus.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{focus.summary}</p>
                  <ul className="space-y-2 pt-2">
                    {focus.deliverables.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(index === 0 ? 'personal-rental' : 'corporate-solutions')
                    }
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    <span>Lihat Detail Layanan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Operational Coverage & Advantages */}
      <section className="py-20 bg-[#F8FAFC]">
        <div className="max-w-[1280px] mx-auto px-6 space-y-16">
          <div className="space-y-8">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest uppercase text-[#DC2626]">
                <Globe2 className="w-4 h-4" />
                <span>06. AREA LAYANAN & OPERASIONAL</span>
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-slate-900">
                Kantor & Garasi Bekasi serta Jangkauan Layanan
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {COMPANY_PROFILE.operationalCoverage.map((hub) => (
                <div
                  key={hub.region}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-3"
                >
                  <div className="text-xs font-mono font-bold text-[#DC2626]">{hub.region}</div>
                  <h3 className="font-serif-display text-base font-bold text-slate-900">{hub.hubCity}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{hub.serviceScope}</p>
                  <div className="pt-2 border-t border-slate-100 text-xs font-mono text-slate-500">
                    {hub.supportHours}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest uppercase text-[#DC2626]">
                <Shield className="w-4 h-4" />
                <span>07. KEUNGGULAN GOLDEN GEMILANG RENTCAR</span>
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-slate-900">
                Mengapa Pelanggan Mempercayakan Kebutuhan Mobil kepada Kami
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {COMPANY_PROFILE.advantages.map((adv) => (
                <div
                  key={adv.id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-2.5"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-bold text-[#DC2626]">{adv.index}.</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-700">{adv.metricHighlight}</span>
                  </div>
                  <h3 className="font-serif-display text-base font-bold text-slate-900">{adv.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {adv.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 08. Portofolio Kategori Produk */}
          <div className="space-y-8">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest uppercase text-[#DC2626]">
                <Layers className="w-4 h-4" />
                <span>08. LINI ARMADA LENGKAP</span>
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-slate-900">
                Klasifikasi Produk Sewa Mobil Kami
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {COMPANY_PROFILE.roadmap.map((phase) => (
                <div
                  key={phase.phaseNumber}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-[#DC2626]">
                        {phase.phaseNumber}
                      </span>
                      <span className="text-emerald-600 font-semibold">Tersedia</span>
                    </div>
                    <h3 className="font-serif-display text-base font-bold text-slate-900">{phase.title}</h3>
                    <ul className="space-y-2 text-xs text-slate-600">
                      {phase.capabilities.map((cap, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#DC2626] font-bold">·</span>
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
