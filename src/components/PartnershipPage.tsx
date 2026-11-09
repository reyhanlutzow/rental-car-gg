import React, { useState } from 'react';
import { ArrowRight, Building2, CheckCircle2, Plus, ShieldCheck } from 'lucide-react';
import { PORTFOLIO_TESTIMONIAL_TEMPLATES } from '../data/mobilityData';
import { PageRoute, PartnerRecord } from '../types/mobility';

interface PartnershipPageProps {
  partners: PartnerRecord[];
  onAddPartner: (partner: PartnerRecord) => void;
  onNavigate: (page: PageRoute, options?: { inquiryTab?: 'corporate' | 'personal' }) => void;
}

const INDUSTRY_CATEGORIES: (PartnerRecord['industryCategory'] | 'All')[] = [
  'All',
  'Financial & Banking',
  'Energy & Infrastructure',
  'Technology & Telecommunications',
  'Hospitality & Aviation',
  'Manufacturing & Logistics',
];

export const PartnershipPage: React.FC<PartnershipPageProps> = ({
  partners,
  onAddPartner,
  onNavigate,
}) => {
  const [selectedIndustry, setSelectedIndustry] =
    useState<PartnerRecord['industryCategory'] | 'All'>('All');
  const [showAddForm, setShowAddForm] = useState(false);

  const [companyName, setCompanyName] = useState('');
  const [industryCategory, setIndustryCategory] =
    useState<PartnerRecord['industryCategory']>('Manufacturing & Logistics');
  const [collaborationTitle, setCollaborationTitle] = useState('');
  const [collaborationDescription, setCollaborationDescription] = useState('');
  const [projectHighlight, setProjectHighlight] = useState('');
  const [fleetScaleSummary, setFleetScaleSummary] = useState('');
  const [engagementPeriod, setEngagementPeriod] = useState('Kontrak Sewa Harian / Bulanan / Tahunan');
  const [formError, setFormError] = useState('');

  const filteredPartners =
    selectedIndustry === 'All'
      ? partners
      : partners.filter((p) => p.industryCategory === selectedIndustry);

  const handleCreatePartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !collaborationTitle.trim() || !collaborationDescription.trim()) {
      setFormError('Mohon lengkapi Nama Mitra/Segmen, Judul Kerjasama, dan Deskripsi.');
      return;
    }

    const words = companyName.trim().split(/\s+/);
    const monogram =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : companyName.trim().slice(0, 2).toUpperCase();

    const newPartner: PartnerRecord = {
      id: `GG-PRT-0${partners.length + 1}`,
      companyName: companyName.trim(),
      monogram,
      industryCategory,
      collaborationTitle: collaborationTitle.trim(),
      collaborationDescription: collaborationDescription.trim(),
      projectHighlight:
        projectHighlight.trim() || 'Layanan Sewa Mobil Golden Gemilang Transindo',
      fleetScaleSummary: fleetScaleSummary.trim() || 'Armada 2 Baris / 3 Baris / SUV',
      engagementPeriod: engagementPeriod.trim() || 'Kontrak Corporate & Harian',
      isPlaceholderTemplate: false,
    };

    onAddPartner(newPartner);
    setCompanyName('');
    setCollaborationTitle('');
    setCollaborationDescription('');
    setProjectHighlight('');
    setFleetScaleSummary('');
    setFormError('');
    setShowAddForm(false);
  };

  return (
    <div className="bg-white">
      {/* Page Hero */}
      <section className="indorent-hero-bg text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4 max-w-3xl">
            <p className="text-xs font-mono font-bold tracking-widest uppercase text-red-400">
              PORTOFOLIO & TARGET PASAR · PT. GOLDEN GEMILANG TRANSINDO
            </p>
            <h1
              className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Target Pasar & Mitra Layanan{' '}
              <span className="text-[#EF4444]">Golden Gemilang Rentcar</span>
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              Melayani 4 segmen utama: Rental Mobil Keluarga dan Ekonomi, Rental Mobil Mewah VIP, Rental Mobil Komersil dan Logistik, serta Rental Mobil Khusus Wisata & Antar Jemput Bandara.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              aria-expanded={showAddForm}
              className="px-4 py-2.5 text-xs font-bold bg-white/10 text-red-300 border border-red-500/40 rounded-full hover:bg-white/15 transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddForm ? 'Tutup Form Portofolio' : 'Tambah Data Mitra'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact', { inquiryTab: 'corporate' })}
              className="px-5 py-2.5 text-xs font-bold bg-[#DC2626] text-white rounded-full hover:bg-[#B91C1C] transition-colors cursor-pointer"
            >
              Ajukan Kerjasama Corporate
            </button>
          </div>
        </div>
      </section>

      {/* CMS-Ready Partner Entry Form */}
      {showAddForm && (
        <section className="py-10 bg-[#F8FAFC] border-b border-slate-300">
          <div className="max-w-[1280px] mx-auto px-6">
            <form
              onSubmit={handleCreatePartner}
              className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
            >
              <div className="space-y-1">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#DC2626]">
                  TAMBAH PORTOFOLIO MITRA BARU
                </div>
                <h2 className="font-serif-display text-lg font-bold text-slate-900">
                  Tambahkan Catatan Kemitraan / Portofolio Layanan
                </h2>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="partner-company-name"
                    className="block text-xs font-semibold text-slate-900 mb-1"
                  >
                    Nama Mitra / Segmen Pelanggan *
                  </label>
                  <input
                    id="partner-company-name"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Contoh: PT Kawasan Industri Bekasi"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label
                    htmlFor="partner-industry-select"
                    className="block text-xs font-semibold text-slate-900 mb-1"
                  >
                    Kategori Industri *
                  </label>
                  <select
                    id="partner-industry-select"
                    value={industryCategory}
                    onChange={(e) =>
                      setIndustryCategory(e.target.value as PartnerRecord['industryCategory'])
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                  >
                    {INDUSTRY_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="partner-collab-title"
                    className="block text-xs font-semibold text-slate-900 mb-1"
                  >
                    Judul Program Layanan *
                  </label>
                  <input
                    id="partner-collab-title"
                    type="text"
                    value={collaborationTitle}
                    onChange={(e) => setCollaborationTitle(e.target.value)}
                    placeholder="Contoh: Kontrak Sewa Tahunan Innova Reborn"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="partner-collab-desc"
                    className="block text-xs font-semibold text-slate-900 mb-1"
                  >
                    Deskripsi Layanan *
                  </label>
                  <input
                    id="partner-collab-desc"
                    type="text"
                    value={collaborationDescription}
                    onChange={(e) => setCollaborationDescription(e.target.value)}
                    placeholder="Jelaskan unit yang digunakan dan cakupan layanan..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label
                    htmlFor="partner-fleet-scale"
                    className="block text-xs font-semibold text-slate-900 mb-1"
                  >
                    Ringkasan Unit Armada
                  </label>
                  <input
                    id="partner-fleet-scale"
                    type="text"
                    value={fleetScaleSummary}
                    onChange={(e) => setFleetScaleSummary(e.target.value)}
                    placeholder="Contoh: 5 Unit Innova Reborn & 2 Fortuner"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-[#DC2626] text-white rounded-lg hover:bg-[#B91C1C] cursor-pointer"
                >
                  Simpan Portofolio
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      {/* Partner Directory */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-serif-display text-2xl font-bold text-slate-900">
                Target Pasar & Segmen Pelanggan Utama ({filteredPartners.length})
              </h2>
              <p className="text-xs text-slate-500">
                Klik kategori di bawah untuk memfilter segmen layanan Golden Gemilang Rentcar.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter Partners by Industry Sector"
              className="flex flex-wrap items-center gap-1.5"
            >
              {INDUSTRY_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedIndustry(category)}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                    selectedIndustry === category
                      ? 'bg-[#DC2626] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-red-50'
                  }`}
                >
                  {category === 'All' ? 'Semua Segmen' : category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredPartners.map((partner) => (
              <article
                key={partner.id}
                className="bg-[#F8FAFC] border border-slate-200/90 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-[#090A0F] text-red-400 border border-red-500/40 font-display font-bold text-base flex items-center justify-center shrink-0">
                        {partner.monogram}
                      </div>
                      <div>
                        <div className="text-xs text-[#DC2626] font-mono font-bold">
                          {partner.industryCategory} ·{' '}
                          <span className="text-slate-400">{partner.id}</span>
                        </div>
                        <h3 className="font-serif-display text-xl font-bold text-slate-900">
                          {partner.companyName}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-200/80">
                    <div className="text-sm font-bold text-slate-900">
                      {partner.collaborationTitle}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {partner.collaborationDescription}
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200/80 rounded-xl p-4 space-y-2">
                    <div className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-900">Keunggulan: </span>
                        {partner.projectHighlight}
                      </div>
                    </div>
                    <div className="flex items-start gap-2 text-xs text-slate-700">
                      <Building2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-900">Pilihan Unit: </span>
                        {partner.fleetScaleSummary} · {partner.engagementPeriod}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>PT. Golden Gemilang Transindo</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact', { inquiryTab: 'corporate' })}
                    className="font-bold text-[#DC2626] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Tanya Paket Ini</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Client Endorsement Structure */}
      <section className="py-16 bg-[#F8FAFC]">
        <div className="max-w-[1280px] mx-auto px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#DC2626]">
              <ShieldCheck className="w-4 h-4" />
              <span>ULASAN & KEPUASAN PELANGGAN</span>
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-slate-900">
              Testimoni Layanan Golden Gemilang Rentcar
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PORTFOLIO_TESTIMONIAL_TEMPLATES.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3"
              >
                <div className="text-xs text-[#DC2626] font-mono font-bold">
                  {item.industrySector} · {item.fleetScope}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{item.summaryStatement}</p>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-bold text-slate-900">{item.clientDivision}</span>
                  <span>{item.verificationNote}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
