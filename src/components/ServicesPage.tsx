import React from 'react';
import { ArrowRight, Building2, CheckCircle2, MessageSquare, UserCheck } from 'lucide-react';
import { CONTACT_INFORMATION, SERVICES_DATA } from '../data/mobilityData';
import { PageRoute, ServiceItem, VehicleCategory } from '../types/mobility';

interface ServicesPageProps {
  services?: ServiceItem[];
  activeSegment: 'all' | 'corporate' | 'personal';
  onChangeSegment: (segment: 'all' | 'corporate' | 'personal') => void;
  onNavigate: (
    page: PageRoute,
    options?: {
      categoryFilter?: VehicleCategory | 'All';
      inquiryTab?: 'corporate' | 'personal';
      prefillVehicle?: string;
    }
  ) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  services = SERVICES_DATA,
  activeSegment,
  onChangeSegment,
  onNavigate,
}) => {
  const corporateServices = services.filter((s) => s.segment === 'corporate' || s.segment === 'both');
  const personalServices = services.filter((s) => s.segment === 'personal' || s.segment === 'both');

  const buildDirectWhatsAppServiceLink = (service: ServiceItem) => {
    const text = `Halo Admin Golden Gemilang Rentcar (PT. Golden Gemilang Transindo), saya ingin menanyakan layanan ${service.title} (${service.rentalOptions.join(', ')}).`;
    return `https://wa.me/${CONTACT_INFORMATION.whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="indorent-hero-bg text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-6 space-y-6">
          <p className="text-xs font-mono font-bold tracking-widest uppercase text-red-400">
            LAYANAN KAMI · GOLDEN GEMILANG RENTCAR
          </p>
          <h1
            className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            {activeSegment === 'corporate'
              ? 'Sewa Mobil Bulanan, Tahunan & Kontrak Corporate.'
              : activeSegment === 'personal'
              ? 'Sewa Mobil Lepas Kunci, Plus Supir & Antar Jemput Bandara.'
              : 'Layanan Sewa Mobil Lengkap: Lepas Kunci, +Supir, Bandara & Kontrak Corporate.'}
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            PT. Golden Gemilang Transindo melayani kebutuhan sewa harian/pertanggal, mingguan, bulanan, hingga kontrak tahunan perusahaan di Bekasi dan Jabodetabek.
          </p>

          {/* Interactive Segment Selector Tabs */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Filter Kategori Layanan"
              className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-white/10 rounded-xl border border-white/15"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeSegment === 'all'}
                onClick={() => onChangeSegment('all')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeSegment === 'all'
                    ? 'bg-[#DC2626] text-white'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                Semua Layanan ({services.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeSegment === 'personal'}
                onClick={() => onChangeSegment('personal')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeSegment === 'personal'
                    ? 'bg-[#DC2626] text-white'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                Lepas Kunci, +Supir, Bandara & Wisata ({personalServices.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeSegment === 'corporate'}
                onClick={() => onChangeSegment('corporate')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeSegment === 'corporate'
                    ? 'bg-[#DC2626] text-white'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                Sewa Bulanan, Tahunan & Corporate ({corporateServices.length})
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION A: PERSONAL, FAMILY, AIRPORT & TOUR RENTAL */}
      {(activeSegment === 'all' || activeSegment === 'personal') && (
        <section id="personal-rental-section" className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200/80">
          <div className="max-w-[1280px] mx-auto px-6 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest uppercase text-[#DC2626]">
                  <UserCheck className="w-4 h-4" />
                  <span>LAYANAN KELUARGA, EKONOMI, MEWAH & WISATA</span>
                </div>
                <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-slate-900">
                  Sewa Mobil Lepas Kunci, Dengan Supir, PP Bandara & Rombongan Wisata
                </h2>
                <p className="text-sm text-slate-600">
                  Tersedia pilihan mobil 2 baris, 3 baris, SUV, hingga New Alphard & Hiace Commuter + Driver.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('contact', { inquiryTab: 'personal' })}
                className="px-5 py-3 text-xs font-bold bg-[#DC2626] text-white rounded-full hover:bg-[#B91C1C] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer w-fit"
              >
                <span>Form Booking Sewa Harian / Mingguan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {personalServices.map((service) => (
                <article
                  key={service.id}
                  className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] w-full bg-[#162840] overflow-hidden">
                      <img
                        src={service.imageUrl}
                        alt={service.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="p-6 sm:p-8 space-y-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-bold text-[#DC2626]">
                          {service.numberIndex}.
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{service.rentalOptions.join(' · ')}</span>
                      </div>

                      <h3 className="font-serif-display text-2xl font-bold text-slate-900">
                        {service.title}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed">
                        {service.fullDescription}
                      </p>

                      <div className="pt-2 space-y-1">
                        <div className="text-xs font-bold text-slate-900">Target Pelanggan:</div>
                        <p className="text-xs text-slate-600">{service.targetCustomer}</p>
                      </div>

                      <div className="pt-2 space-y-2">
                        <div className="text-xs font-bold text-slate-900">Keunggulan Layanan:</div>
                        <ul className="space-y-1.5">
                          {service.benefits.map((benefit, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs text-slate-700"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 sm:px-8 py-4 bg-slate-50 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('contact', {
                          inquiryTab: 'personal',
                          prefillVehicle: service.title,
                        })
                      }
                      className="px-4 py-2 text-xs font-bold bg-[#DC2626] text-white rounded-full hover:bg-[#B91C1C] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{service.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <a
                      href={buildDirectWhatsAppServiceLink(service)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-[#DC2626] transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span>Chat WhatsApp Admin</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION B: CORPORATE, COMMERCIAL & LOGISTICS */}
      {(activeSegment === 'all' || activeSegment === 'corporate') && (
        <section
          id="corporate-solutions-section"
          className="py-16 lg:py-20 bg-white"
        >
          <div className="max-w-[1280px] mx-auto px-6 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest uppercase text-[#DC2626]">
                  <Building2 className="w-4 h-4" />
                  <span>LAYANAN CORPORATE, KOMERSIAL & LOGISTIK (B2B)</span>
                </div>
                <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-slate-900">
                  Sewa Bulanan, Kontrak Tahunan Corporate & Kendaraan Operasional
                </h2>
                <p className="text-sm text-slate-600">
                  Solusi pengadaan kendaraan operasional perusahaan di Bekasi, Cikarang, Karawang, dan Jabodetabek bersama PT. Golden Gemilang Transindo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('contact', { inquiryTab: 'corporate' })}
                className="px-5 py-3 text-xs font-bold bg-[#090A0F] text-white rounded-full hover:bg-slate-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer w-fit"
              >
                <span>Minta Penawaran Corporate</span>
                <ArrowRight className="w-3.5 h-3.5 text-red-400" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {corporateServices.map((service) => (
                <article
                  key={service.id}
                  className="bg-[#F8FAFC] border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] w-full bg-[#162840] overflow-hidden">
                      <img
                        src={service.imageUrl}
                        alt={service.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="p-6 sm:p-8 space-y-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-bold text-[#DC2626]">
                          {service.numberIndex}.
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Solusi B2B Corporate</span>
                        <span aria-hidden="true">·</span>
                        <span>{service.rentalOptions.join(' / ')}</span>
                      </div>

                      <h3 className="font-serif-display text-2xl font-bold text-slate-900">
                        {service.title}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed">
                        {service.fullDescription}
                      </p>

                      <div className="pt-2 space-y-1">
                        <div className="text-xs font-bold text-slate-900">Target Mitra:</div>
                        <p className="text-xs text-slate-600">{service.targetCustomer}</p>
                      </div>

                      <div className="pt-2 space-y-2">
                        <div className="text-xs font-bold text-slate-900">Keuntungan Kontrak:</div>
                        <ul className="space-y-1.5">
                          {service.benefits.map((benefit, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs text-slate-700"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 sm:px-8 py-4 bg-white border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('contact', {
                          inquiryTab: 'corporate',
                          prefillVehicle: service.title,
                        })
                      }
                      className="px-4 py-2 text-xs font-bold bg-[#090A0F] text-white rounded-full hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{service.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-red-400" />
                    </button>

                    <a
                      href={buildDirectWhatsAppServiceLink(service)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-[#DC2626] transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span>Konsultasi via WhatsApp</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
