import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  UserCheck,
} from 'lucide-react';
import {
  CONTACT_INFORMATION,
  VEHICLE_CATEGORIES,
  VEHICLE_MODELS,
} from '../data/mobilityData';
import {
  CorporateInquiryPayload,
  PersonalInquiryPayload,
  SubmittedInquiryRecord,
  VehicleCategory,
} from '../types/mobility';
import {
  buildMailtoInquiryUrl,
  buildWhatsAppInquiryUrl,
  formatCurrencyIdr,
  formatInquiryMessageBody,
  getVehicleDailyIdr,
  validateCorporateInquiry,
  validatePersonalInquiry,
} from '../utils/fleetLogic';

interface ContactPageProps {
  initialTab?: 'corporate' | 'personal';
  prefillVehicle?: string;
  submittedInquiries: SubmittedInquiryRecord[];
  onRecordInquiry: (record: SubmittedInquiryRecord) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  initialTab = 'personal',
  prefillVehicle = '',
  submittedInquiries,
  onRecordInquiry,
}) => {
  const [activeTab, setActiveTab] = useState<'corporate' | 'personal'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Corporate Form State
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [corpPhone, setCorpPhone] = useState('');
  const [vehicleCategory, setVehicleCategory] = useState<
    VehicleCategory | 'Mixed Corporate Fleet'
  >('MPV');
  const [estimatedQuantity, setEstimatedQuantity] = useState<number>(3);
  const [rentalDuration, setRentalDuration] = useState('Kontrak Sewa Bulanan / Tahunan Corporate');
  const [additionalRequirements, setAdditionalRequirements] = useState(
    prefillVehicle ? `Unit diminati: ${prefillVehicle}` : ''
  );
  const [corpErrors, setCorpErrors] = useState<Record<string, string>>({});

  // Personal Form State
  const [customerName, setCustomerName] = useState('');
  const [persPhone, setPersPhone] = useState('');
  const [persEmail, setPersEmail] = useState('');
  const [preferredVehicle, setPreferredVehicle] = useState(
    prefillVehicle ||
      `${VEHICLE_MODELS[0].brand} ${VEHICLE_MODELS[0].model} — ${formatCurrencyIdr(
        getVehicleDailyIdr(VEHICLE_MODELS[0])
      )}/hari`
  );
  const [rentalPeriod, setRentalPeriod] = useState('2 Hari (Lepas Kunci / Harian)');
  const [rentalType, setRentalType] = useState<PersonalInquiryPayload['rentalType']>(
    'Self-Drive Rental'
  );
  const [additionalInformation, setAdditionalInformation] = useState('');
  const [persErrors, setPersErrors] = useState<Record<string, string>>({});

  const [lastSubmitted, setLastSubmitted] = useState<SubmittedInquiryRecord | null>(null);

  useEffect(() => {
    if (prefillVehicle) {
      setPreferredVehicle(prefillVehicle);
      setAdditionalRequirements(`Unit / layanan yang diminati: ${prefillVehicle}`);
    }
  }, [prefillVehicle]);

  const handleCorporateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: CorporateInquiryPayload = {
      type: 'corporate',
      companyName,
      contactPerson,
      businessEmail,
      phoneNumber: corpPhone,
      vehicleCategory,
      estimatedQuantity: Number(estimatedQuantity),
      rentalDuration,
      additionalRequirements,
    };

    const validation = validateCorporateInquiry(payload);
    if (!validation.valid) {
      setCorpErrors(validation.errors);
      return;
    }

    setCorpErrors({});
    const record: SubmittedInquiryRecord = {
      inquiryId: `INQ-B2B-${100 + submittedInquiries.length + 1}`,
      createdAtIso: new Date().toISOString(),
      payload,
      whatsappUrl: buildWhatsAppInquiryUrl(CONTACT_INFORMATION.whatsappNumber, payload),
      mailtoUrl: buildMailtoInquiryUrl(CONTACT_INFORMATION.businessEmail, payload),
    };

    onRecordInquiry(record);
    setLastSubmitted(record);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handlePersonalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: PersonalInquiryPayload = {
      type: 'personal',
      customerName,
      phoneNumber: persPhone,
      email: persEmail,
      preferredVehicle,
      rentalPeriod,
      rentalType,
      additionalInformation,
    };

    const validation = validatePersonalInquiry(payload);
    if (!validation.valid) {
      setPersErrors(validation.errors);
      return;
    }

    setPersErrors({});
    const record: SubmittedInquiryRecord = {
      inquiryId: `INQ-B2C-${200 + submittedInquiries.length + 1}`,
      createdAtIso: new Date().toISOString(),
      payload,
      whatsappUrl: buildWhatsAppInquiryUrl(CONTACT_INFORMATION.whatsappNumber, payload),
      mailtoUrl: buildMailtoInquiryUrl(CONTACT_INFORMATION.fleetDeskEmail, payload),
    };

    onRecordInquiry(record);
    setLastSubmitted(record);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="indorent-hero-bg text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-6 space-y-4">
          <p className="text-xs font-mono font-bold tracking-widest uppercase text-red-400">
            HUBUNGI KAMI · GOLDEN GEMILANG RENTCAR BEKASI
          </p>
          <h1
            className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Booking Sewa Mobil & Konsultasi Kontrak bersama{' '}
            <span className="text-[#EF4444]">Tim Admin Kami</span>
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Isi formulir di bawah untuk mengirim pesan booking otomatis ke WhatsApp atau Email resmi{' '}
            <span className="text-white font-semibold">{CONTACT_INFORMATION.headquartersName}</span>, atau hubungi langsung nomor Admin kami.
          </p>
        </div>
      </section>

      {/* Main Content Split */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Dual Inquiry Flows */}
          <div className="lg:col-span-7 space-y-8">
            {/* Inquiry Type Switcher */}
            <div className="space-y-3">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#DC2626]">
                PILIH JENIS PEMESANAN / PENAWARAN
              </div>
              <div
                role="tablist"
                aria-label="Inquiry Type Selector"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 bg-slate-100 border border-slate-200 rounded-xl"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'personal'}
                  onClick={() => {
                    setActiveTab('personal');
                    setLastSubmitted(null);
                  }}
                  className={`py-3 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    activeTab === 'personal'
                      ? 'bg-[#DC2626] text-white shadow-xs'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Sewa Harian / Lepas Kunci / +Supir (B2C)</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'corporate'}
                  onClick={() => {
                    setActiveTab('corporate');
                    setLastSubmitted(null);
                  }}
                  className={`py-3 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    activeTab === 'corporate'
                      ? 'bg-[#DC2626] text-white shadow-xs'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>Sewa Bulanan / Kontrak Corporate (B2B)</span>
                </button>
              </div>
            </div>

            {/* Confirmation Banner when Submitted */}
            {lastSubmitted && (
              <div
                role="status"
                aria-live="polite"
                className="bg-[#090A0F] text-white rounded-2xl p-6 space-y-4 border border-red-500/40"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold text-red-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Pesan Booking Siap Dikirim · Ref {lastSubmitted.inquiryId}</span>
                    </div>
                    <h3 className="font-serif-display text-lg font-bold text-white">
                      Klik Tombol WhatsApp atau Email di Bawah untuk Mengirim ke Admin
                    </h3>
                  </div>
                </div>

                <pre className="bg-white/5 border border-white/10 rounded-xl p-4 text-xs text-slate-200 whitespace-pre-wrap font-mono leading-relaxed">
                  {formatInquiryMessageBody(lastSubmitted.payload)}
                </pre>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={lastSubmitted.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 text-xs font-bold bg-[#DC2626] text-white rounded-full hover:bg-[#B91C1C] transition-colors inline-flex items-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Kirim via WhatsApp Sekarang</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <a
                    href={lastSubmitted.mailtoUrl}
                    className="px-5 py-2.5 text-xs font-bold bg-white/10 text-white border border-white/25 rounded-full hover:bg-white/20 transition-colors inline-flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Kirim via Email ({CONTACT_INFORMATION.businessEmail})</span>
                  </a>
                </div>
              </div>
            )}

            {/* CORPORATE INQUIRY FORM */}
            {activeTab === 'corporate' ? (
              <form
                onSubmit={handleCorporateSubmit}
                noValidate
                className="bg-[#F8FAFC] border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6"
              >
                <div className="space-y-1 border-b border-slate-200 pb-4">
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    Formulir Penawaran Sewa Mobil Corporate / Bulanan / Tahunan
                  </h2>
                  <p className="text-xs text-slate-600">
                    Untuk kontrak pengadaan mobil operasional perusahaan, komersial, dan logistik di PT. Golden Gemilang Transindo.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="corp-company-name"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Nama Perusahaan *
                    </label>
                    <input
                      id="corp-company-name"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Contoh: PT Maju Jaya Bekasi"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                    {corpErrors.companyName && (
                      <p className="mt-1 text-xs text-red-600 font-medium">
                        {corpErrors.companyName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="corp-contact-person"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Nama PIC & Jabatan *
                    </label>
                    <input
                      id="corp-contact-person"
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Contoh: Hendra Kusuma — GA / Procurement"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                    {corpErrors.contactPerson && (
                      <p className="mt-1 text-xs text-red-600 font-medium">
                        {corpErrors.contactPerson}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="corp-business-email"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Email Perusahaan *
                    </label>
                    <input
                      id="corp-business-email"
                      type="email"
                      value={businessEmail}
                      onChange={(e) => setBusinessEmail(e.target.value)}
                      placeholder="nama@perusahaan.co.id"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                    {corpErrors.businessEmail && (
                      <p className="mt-1 text-xs text-red-600 font-medium">
                        {corpErrors.businessEmail}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="corp-phone"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Nomor Telepon / WhatsApp *
                    </label>
                    <input
                      id="corp-phone"
                      type="tel"
                      value={corpPhone}
                      onChange={(e) => setCorpPhone(e.target.value)}
                      placeholder="0812-3456-7890"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                    {corpErrors.phoneNumber && (
                      <p className="mt-1 text-xs text-red-600 font-medium">
                        {corpErrors.phoneNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="corp-category"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Kategori Kendaraan *
                    </label>
                    <select
                      id="corp-category"
                      value={vehicleCategory}
                      onChange={(e) =>
                        setVehicleCategory(
                          e.target.value as VehicleCategory | 'Mixed Corporate Fleet'
                        )
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    >
                      <option value="Mixed Corporate Fleet">Kombinasi Armada Corporate</option>
                      {VEHICLE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="corp-quantity"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Estimasi Jumlah Unit *
                    </label>
                    <input
                      id="corp-quantity"
                      type="number"
                      min={1}
                      max={500}
                      value={estimatedQuantity}
                      onChange={(e) => setEstimatedQuantity(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 font-mono"
                    />
                    {corpErrors.estimatedQuantity && (
                      <p className="mt-1 text-xs text-red-600 font-medium">
                        {corpErrors.estimatedQuantity}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="corp-duration"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Durasi Kontrak Sewa *
                    </label>
                    <select
                      id="corp-duration"
                      value={rentalDuration}
                      onChange={(e) => setRentalDuration(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    >
                      <option value="Kontrak Sewa Bulanan / Tahunan Corporate">
                        Kontrak Sewa Bulanan / Tahunan Corporate
                      </option>
                      <option value="Sewa Bulanan (1 - 6 Bulan)">
                        Sewa Bulanan (1 - 6 Bulan)
                      </option>
                      <option value="Kontrak Tahunan (12 Bulan)">
                        Kontrak Tahunan (12 Bulan)
                      </option>
                      <option value="Kontrak Multi-Tahun (24 - 36 Bulan)">
                        Kontrak Multi-Tahun (24 - 36 Bulan)
                      </option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="corp-requirements"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Catatan Kebutuhan Unit (Tipe Mobil, Lepas Kunci / +Supir, Lokasi Pengantaran)
                    </label>
                    <textarea
                      id="corp-requirements"
                      rows={3}
                      value={additionalRequirements}
                      onChange={(e) => setAdditionalRequirements(e.target.value)}
                      placeholder="Tuliskan tipe mobil yang diinginkan (misal Innova Reborn, Fortuner, Avanza) dan lokasi..."
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 text-xs font-bold bg-[#DC2626] text-white rounded-xl hover:bg-[#B91C1C] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Buat Pesan Penawaran Corporate & WhatsApp</span>
                </button>
              </form>
            ) : (
              /* PERSONAL INQUIRY FORM */
              <form
                onSubmit={handlePersonalSubmit}
                noValidate
                className="bg-[#F8FAFC] border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6"
              >
                <div className="space-y-1 border-b border-slate-200 pb-4">
                  <h2 className="font-serif-display text-xl font-bold text-slate-900">
                    Formulir Booking Sewa Mobil Harian / Mingguan / Bulanan
                  </h2>
                  <p className="text-xs text-slate-600">
                    Pilih mobil 2 baris, 3 baris, SUV, atau Family + Driver (Alphard & Hiace) sesuai kebutuhan Anda.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="pers-customer-name"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Nama Lengkap Penyewa *
                    </label>
                    <input
                      id="pers-customer-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Contoh: Budi Pratama"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                    {persErrors.customerName && (
                      <p className="mt-1 text-xs text-red-600 font-medium">
                        {persErrors.customerName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="pers-phone"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Nomor Telepon / WhatsApp *
                    </label>
                    <input
                      id="pers-phone"
                      type="tel"
                      value={persPhone}
                      onChange={(e) => setPersPhone(e.target.value)}
                      placeholder="0812-9876-5432"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                    {persErrors.phoneNumber && (
                      <p className="mt-1 text-xs text-red-600 font-medium">
                        {persErrors.phoneNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="pers-email"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Alamat Email (Opsional)
                    </label>
                    <input
                      id="pers-email"
                      type="email"
                      value={persEmail}
                      onChange={(e) => setPersEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                    {persErrors.email && (
                      <p className="mt-1 text-xs text-red-600 font-medium">{persErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="pers-vehicle"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Pilih Mobil & Harga Harian *
                    </label>
                    <select
                      id="pers-vehicle"
                      value={preferredVehicle}
                      onChange={(e) => setPreferredVehicle(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    >
                      {VEHICLE_MODELS.map((v) => {
                        const label = `${v.brand} ${v.model} — ${formatCurrencyIdr(
                          getVehicleDailyIdr(v)
                        )}/hari`;
                        return (
                          <option key={v.id} value={label}>
                            {label}
                          </option>
                        );
                      })}
                      {prefillVehicle &&
                        !VEHICLE_MODELS.some((v) =>
                          prefillVehicle.includes(v.model)
                        ) && <option value={prefillVehicle}>{prefillVehicle}</option>}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="pers-period"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Tanggal / Durasi Sewa *
                    </label>
                    <input
                      id="pers-period"
                      type="text"
                      value={rentalPeriod}
                      onChange={(e) => setRentalPeriod(e.target.value)}
                      placeholder="Contoh: 3 Hari (15 Nov - 17 Nov)"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                    {persErrors.rentalPeriod && (
                      <p className="mt-1 text-xs text-red-600 font-medium">
                        {persErrors.rentalPeriod}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="pers-type"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Jenis Layanan Sewa *
                    </label>
                    <select
                      id="pers-type"
                      value={rentalType}
                      onChange={(e) =>
                        setRentalType(e.target.value as PersonalInquiryPayload['rentalType'])
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    >
                      <option value="Self-Drive Rental">Sewa Mobil Lepas Kunci</option>
                      <option value="Rental with Professional Driver">
                        Sewa Mobil dengan Supir (+Driver)
                      </option>
                      <option value="Airport & Executive Transfer">
                        Antar Jemput PP Bandara
                      </option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="pers-info"
                      className="block text-xs font-semibold text-slate-900 mb-1.5"
                    >
                      Lokasi Pengambilan / Pengantaran & Catatan Tambahan
                    </label>
                    <textarea
                      id="pers-info"
                      rows={3}
                      value={additionalInformation}
                      onChange={(e) => setAdditionalInformation(e.target.value)}
                      placeholder="Contoh: Ambil di Garasi Blok E7 No. 1 atau diantar ke rumah/Bandara..."
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 text-xs font-bold bg-[#DC2626] text-white rounded-xl hover:bg-[#B91C1C] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Buat Pesan Booking & Hubungi WhatsApp Admin</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Official Golden Gemilang Contact Details & Bekasi Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#090A0F] text-white rounded-2xl p-6 sm:p-8 space-y-6 border border-red-500/30">
              <div className="space-y-1">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-red-400">
                  KONTAK & ALAMAT RESMI
                </div>
                <h2 className="font-serif-display text-xl font-bold text-white">
                  {CONTACT_INFORMATION.headquartersName}
                </h2>
              </div>

              <ul className="space-y-4 text-xs sm:text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-red-400 shrink-0 mt-1" />
                  <div>
                    <div className="font-bold text-white">Alamat Kantor & Garasi (Kode Pos 17511)</div>
                    <p className="text-slate-300 mt-0.5">
                      {CONTACT_INFORMATION.streetAddress}, {CONTACT_INFORMATION.districtCity}{' '}
                      {CONTACT_INFORMATION.postalCode}
                    </p>
                    <p className="text-red-300 font-semibold mt-1">
                      • {CONTACT_INFORMATION.officeAddressDetail}
                    </p>
                    <p className="text-emerald-300 font-semibold">
                      • {CONTACT_INFORMATION.garageAddressDetail}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-red-400 shrink-0 mt-1" />
                  <div className="space-y-1.5 w-full">
                    <div className="font-bold text-white">Daftar Nomor Admin WhatsApp & Telepon</div>
                    {(CONTACT_INFORMATION.adminContacts || []).map((adm) => (
                      <div
                        key={adm.whatsappNumber}
                        className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white/5 border border-white/10"
                      >
                        <div>
                          <span className="text-[11px] text-slate-400 block">{adm.label}</span>
                          <span className="font-mono font-bold text-white text-xs">
                            {adm.phoneDisplay}
                          </span>
                        </div>
                        <a
                          href={`https://wa.me/${adm.whatsappNumber}?text=Halo%20${encodeURIComponent(
                            adm.label
                          )}%20Golden%20Gemilang%20Rentcar%2C%20saya%20ingin%20tanya%20sewa%20mobil.`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-bold"
                        >
                          Chat WA
                        </a>
                      </div>
                    ))}
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-red-400 shrink-0 mt-1" />
                  <div>
                    <div className="font-bold text-white">Email Resmi</div>
                    <a
                      href={`mailto:${CONTACT_INFORMATION.businessEmail}`}
                      className="text-red-300 hover:underline block mt-0.5 font-mono"
                    >
                      {CONTACT_INFORMATION.businessEmail}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Instagram className="w-4 h-4 text-red-400 shrink-0 mt-1" />
                  <div>
                    <div className="font-bold text-white">Sosial Media Resmi</div>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      <a
                        href="https://www.instagram.com/sewamobiltambun"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-red-600 text-xs font-mono text-white transition-colors"
                      >
                        IG: @sewamobiltambun
                      </a>
                      <a
                        href="https://www.tiktok.com/@sewamobiltambun2"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-red-600 text-xs font-mono text-white transition-colors"
                      >
                        TikTok: @sewamobiltambun2
                      </a>
                    </div>
                  </div>
                </li>
              </ul>

              <div className="pt-5 border-t border-white/15 space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-red-400">
                  <Clock className="w-4 h-4" />
                  <span>JAM LAYANAN OPERASIONAL</span>
                </div>
                <div className="space-y-2 text-xs">
                  {CONTACT_INFORMATION.operatingHours.map((item) => (
                    <div key={item.days} className="flex items-center justify-between gap-2">
                      <span className="text-slate-300">{item.days}</span>
                      <span className="font-mono font-semibold text-white">{item.hours}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Bekasi Map Integration */}
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">
                    Peta Lokasi — Panorama Bekasi Residence, Tambun Utara
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Kantor Blok F8 No. 12A · Garasi Blok E7 No. 1 · Kode Pos 17511
                  </p>
                </div>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Panorama+Bekasi+Residence+Satriajaya+Tambun+Utara+Bekasi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#DC2626] hover:underline inline-flex items-center gap-1"
                >
                  <span>Buka Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="aspect-[16/10] w-full bg-slate-200">
                <iframe
                  title="Peta Lokasi Golden Gemilang Rentcar Bekasi"
                  src={CONTACT_INFORMATION.mapEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
