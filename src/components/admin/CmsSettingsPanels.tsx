import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { SiteSettingsDTO } from '../../types/cms';
import { ImageUploadField } from './ImageUploadField';

async function saveSettingsPatch(patch: Partial<SiteSettingsDTO>) {
  const res = await authFetch('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(patch),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal menyimpan perubahan.');
  return data.settings as SiteSettingsDTO;
}

// ---------- PROFILE & HERO & STATS ----------
export function ProfileAdminPanel({
  settings,
  onReload,
  notify,
  readOnly = false,
}: {
  settings: SiteSettingsDTO;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
  readOnly?: boolean;
}) {
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSettingsPatch({
        heroHeadline: form.heroHeadline,
        heroSubheadline: form.heroSubheadline,
        heroImageUrl: form.heroImageUrl,
        heroPrimaryCta: form.heroPrimaryCta,
        heroSecondaryCta: form.heroSecondaryCta,
        profileImageUrl: form.profileImageUrl,
        profileAbout: form.profileAbout,
        profileVision: form.profileVision,
        profileMissions: form.profileMissions.filter((m) => m.trim()),
        profileCommitment: form.profileCommitment,
        profileAdvantages: form.profileAdvantages.filter((a) => a.title.trim()),
        profileExperience: form.profileExperience,
        stats: form.stats.filter((s) => s.value.trim() && s.label.trim()),
      });
      notify('Profil perusahaan dan statistik berhasil diperbarui.');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan profil.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="font-display font-bold text-xl text-[#252525]">Profile Perusahaan</h2>
        <p className="text-sm text-[#777777]">
          Ubah konten hero, profil perusahaan, visi & misi, keunggulan, serta statistik tanpa mengedit kode.
        </p>
      </div>

      <fieldset disabled={readOnly} className="space-y-6 disabled:opacity-80">
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h3 className="font-display font-semibold text-base text-[#252525]">Hero Section</h3>
        <div>
          <label className="block text-sm font-medium text-[#252525] mb-1">Headline</label>
          <input
            type="text"
            value={form.heroHeadline}
            onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#252525] mb-1">Subheadline</label>
          <textarea
            rows={2}
            value={form.heroSubheadline}
            onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <ImageUploadField
          label="Background Hero"
          value={form.heroImageUrl}
          onChange={(url) => setForm({ ...form, heroImageUrl: url })}
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h3 className="font-display font-semibold text-base text-[#252525]">Tentang, Visi & Misi</h3>
        <ImageUploadField
          label="Foto Armada Profil"
          value={form.profileImageUrl}
          onChange={(url) => setForm({ ...form, profileImageUrl: url })}
        />
        <div>
          <label className="block text-sm font-medium text-[#252525] mb-1">Tentang Perusahaan</label>
          <textarea
            rows={4}
            value={form.profileAbout}
            onChange={(e) => setForm({ ...form, profileAbout: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#252525] mb-1">Visi</label>
          <textarea
            rows={2}
            value={form.profileVision}
            onChange={(e) => setForm({ ...form, profileVision: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-[#252525]">Misi</label>
            <button
              type="button"
              onClick={() => setForm({ ...form, profileMissions: [...form.profileMissions, ''] })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#252525] hover:text-[#D71920]"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Misi
            </button>
          </div>
          {form.profileMissions.map((m, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={m}
                onChange={(e) => {
                  const next = [...form.profileMissions];
                  next[idx] = e.target.value;
                  setForm({ ...form, profileMissions: next });
                }}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="button"
                aria-label="Hapus misi"
                onClick={() =>
                  setForm({
                    ...form,
                    profileMissions: form.profileMissions.filter((_, i) => i !== idx),
                  })
                }
                className="p-2 text-red-600 rounded-lg border border-slate-200"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
        <div>
          <label className="block text-sm font-medium text-[#252525] mb-1">Komitmen Pelayanan</label>
          <textarea
            rows={3}
            value={form.profileCommitment}
            onChange={(e) => setForm({ ...form, profileCommitment: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#252525] mb-1">Pengalaman & Cakupan</label>
          <textarea
            rows={2}
            value={form.profileExperience}
            onChange={(e) => setForm({ ...form, profileExperience: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-base text-[#252525]">Statistik Perusahaan</h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                stats: [
                  ...form.stats,
                  { id: `stat-${Date.now()}`, value: '', label: '', note: '' },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#252525]"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Statistik
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {form.stats.map((stat, idx) => (
            <div key={stat.id} className="p-4 rounded-lg border border-slate-200 space-y-2.5 bg-[#F3F4F6]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#777777]">Statistik #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, stats: form.stats.filter((_, i) => i !== idx) })
                  }
                  className="text-red-600 text-xs"
                >
                  Hapus
                </button>
              </div>
              <input
                type="text"
                placeholder="Nilai (misal: 50+)"
                value={stat.value}
                onChange={(e) => {
                  const next = [...form.stats];
                  next[idx] = { ...stat, value: e.target.value };
                  setForm({ ...form, stats: next });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
              <input
                type="text"
                placeholder="Label (misal: Armada Aktif)"
                value={stat.label}
                onChange={(e) => {
                  const next = [...form.stats];
                  next[idx] = { ...stat, label: e.target.value };
                  setForm({ ...form, stats: next });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
              <input
                type="text"
                placeholder="Catatan singkat (opsional)"
                value={stat.note || ''}
                onChange={(e) => {
                  const next = [...form.stats];
                  next[idx] = { ...stat, note: e.target.value };
                  setForm({ ...form, stats: next });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      </fieldset>

      {!readOnly && (
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-lg bg-[#252525] hover:bg-[#383838] disabled:opacity-50 text-white text-sm font-semibold"
        >
          {saving ? 'Menyimpan...' : 'Simpan Profile Perusahaan'}
        </button>
      )}
    </form>
  );
}

// ---------- LOCATION & CONTACT ----------
export function LocationAdminPanel({
  settings,
  onReload,
  notify,
  readOnly = false,
}: {
  settings: SiteSettingsDTO;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
  readOnly?: boolean;
}) {
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSettingsPatch({
        officeAddress: form.officeAddress,
        garageAddress: form.garageAddress,
        cityProvince: form.cityProvince,
        postalCode: form.postalCode,
        phoneDisplay: form.phoneDisplay,
        phoneDial: form.phoneDial,
        whatsappNumber: form.whatsappNumber,
        whatsappDisplay: form.whatsappDisplay,
        email: form.email,
        operatingHours: form.operatingHours.filter((h) => h.days.trim()),
        mapLat: Number(form.mapLat),
        mapLng: Number(form.mapLng),
        mapEmbedUrl: form.mapEmbedUrl,
        googleMapsDirectionsUrl: form.googleMapsDirectionsUrl,
        googleMapsReviewsUrl: form.googleMapsReviewsUrl || '',
        googleMapsPlaceId: form.googleMapsPlaceId || '',
      });
      notify('Lokasi dan kontak berhasil diperbarui.');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan lokasi.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="font-display font-bold text-xl text-[#252525]">Lokasi dan Kontak</h2>
        <p className="text-sm text-[#777777]">Perbarui alamat kantor, koordinat Google Maps, dan kontak perusahaan.</p>
      </div>
      <fieldset disabled={readOnly} className="space-y-6 disabled:opacity-80">
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[#252525] mb-1">Alamat Kantor</label>
            <input type="text" value={form.officeAddress} onChange={(e) => setForm({ ...form, officeAddress: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[#252525] mb-1">Alamat Garasi (Opsional)</label>
            <input type="text" value={form.garageAddress} onChange={(e) => setForm({ ...form, garageAddress: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Kota & Provinsi</label>
            <input type="text" value={form.cityProvince} onChange={(e) => setForm({ ...form, cityProvince: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Kode Pos</label>
            <input type="text" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Nomor Telepon (Tampilan)</label>
            <input type="text" value={form.phoneDisplay} onChange={(e) => setForm({ ...form, phoneDisplay: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Nomor WhatsApp (Format 628...)</label>
            <input type="text" value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Label WhatsApp</label>
            <input type="text" value={form.whatsappDisplay} onChange={(e) => setForm({ ...form, whatsappDisplay: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Email Perusahaan</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Latitude</label>
            <input type="number" step="any" value={form.mapLat} onChange={(e) => setForm({ ...form, mapLat: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Longitude</label>
            <input type="number" step="any" value={form.mapLng} onChange={(e) => setForm({ ...form, mapLng: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[#252525] mb-1">URL Google Maps Embed</label>
            <input type="text" value={form.mapEmbedUrl} onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs font-mono" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">URL Ulasan Google Maps</label>
            <input
              type="text"
              value={form.googleMapsReviewsUrl || ''}
              onChange={(e) => setForm({ ...form, googleMapsReviewsUrl: e.target.value })}
              placeholder="https://share.google/yWnOZdo3DbFE8NlFh"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Google Maps Place ID (Opsional)</label>
            <input
              type="text"
              value={form.googleMapsPlaceId || ''}
              onChange={(e) => setForm({ ...form, googleMapsPlaceId: e.target.value })}
              placeholder="ChIJ..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs font-mono"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-[#252525]">Jam Operasional</label>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  operatingHours: [...form.operatingHours, { days: '', hours: '' }],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#252525] hover:text-[#D71920]"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Baris
            </button>
          </div>
          {form.operatingHours.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2 items-center">
              <input
                type="text"
                placeholder="Label / Hari (misal: Kantor Operasional)"
                value={item.days}
                onChange={(e) => {
                  const next = [...form.operatingHours];
                  next[idx] = { ...item, days: e.target.value };
                  setForm({ ...form, operatingHours: next });
                }}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                placeholder="Jam (misal: 07.00 - 22.00 WIB)"
                value={item.hours}
                onChange={(e) => {
                  const next = [...form.operatingHours];
                  next[idx] = { ...item, hours: e.target.value };
                  setForm({ ...form, operatingHours: next });
                }}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="button"
                aria-label="Hapus jam operasional"
                onClick={() =>
                  setForm({
                    ...form,
                    operatingHours: form.operatingHours.filter((_, i) => i !== idx),
                  })
                }
                className="p-2 text-red-600 rounded-lg border border-slate-200 hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      </fieldset>

      {!readOnly && (
        <button type="submit" disabled={saving} className="px-6 py-3 rounded-lg bg-[#252525] hover:bg-[#383838] disabled:opacity-50 text-white text-sm font-semibold">
          {saving ? 'Menyimpan...' : 'Simpan Lokasi & Kontak'}
        </button>
      )}
    </form>
  );
}

// ---------- GENERAL WEBSITE SETTINGS ----------
export function WebsiteSettingsAdminPanel({
  settings,
  onReload,
  notify,
}: {
  settings: SiteSettingsDTO;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSettingsPatch({
        brandName: form.brandName,
        legalName: form.legalName,
        tagline: form.tagline,
        logoUrl: form.logoUrl,
        faviconUrl: form.faviconUrl,
        instagramUrl: form.instagramUrl,
        instagramHandle: form.instagramHandle,
        tiktokUrl: form.tiktokUrl,
        tiktokHandle: form.tiktokHandle,
        facebookUrl: form.facebookUrl,
        linkedinUrl: form.linkedinUrl,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
        footerDescription: form.footerDescription,
        copyrightText: form.copyrightText,
        editorCanPublishNews: form.editorCanPublishNews !== false,
      });
      notify('Pengaturan website berhasil disimpan.');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="font-display font-bold text-xl text-[#252525]">Pengaturan Website</h2>
        <p className="text-sm text-[#777777]">Atur logo, favicon, media sosial, SEO global, dan teks footer.</p>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Nama Brand</label>
            <input type="text" value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Nama Legal Perusahaan</label>
            <input type="text" value={form.legalName} onChange={(e) => setForm({ ...form, legalName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
        </div>
        <ImageUploadField label="Logo Website" value={form.logoUrl} onChange={(url) => setForm({ ...form, logoUrl: url })} previewClass="w-40 h-14" />
        <ImageUploadField label="Favicon Website" value={form.faviconUrl} onChange={(url) => setForm({ ...form, faviconUrl: url })} previewClass="w-12 h-12" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Instagram URL</label>
            <input type="text" value={form.instagramUrl} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Instagram Handle</label>
            <input type="text" value={form.instagramHandle} onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">TikTok URL</label>
            <input type="text" value={form.tiktokUrl} onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">TikTok Handle</label>
            <input type="text" value={form.tiktokHandle} onChange={(e) => setForm({ ...form, tiktokHandle: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
        </div>
        <div className="space-y-4 pt-3 border-t border-slate-100">
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">SEO Title Website</label>
            <input type="text" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">SEO Meta Description</label>
            <textarea rows={2} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Deskripsi Footer</label>
            <textarea rows={2} value={form.footerDescription} onChange={(e) => setForm({ ...form, footerDescription: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Copyright Footer</label>
            <input type="text" value={form.copyrightText} onChange={(e) => setForm({ ...form, copyrightText: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div className="pt-4 border-t border-slate-100">
            <label className="flex items-start justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-[#F3F4F6] cursor-pointer">
              <div>
                <p className="font-display font-semibold text-sm text-[#252525]">
                  Izinkan Editor Mempublikasikan Berita Langsung
                </p>
                <p className="mt-0.5 text-xs text-[#777777]">
                  Jika dinonaktifkan, Editor hanya dapat menyimpan berita sebagai Draft atau Archived, dan publikasi hanya dapat dilakukan oleh Administrator.
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.editorCanPublishNews !== false}
                onChange={(e) => setForm({ ...form, editorCanPublishNews: e.target.checked })}
                className="w-5 h-5 mt-0.5 accent-[#D71920] shrink-0"
              />
            </label>
          </div>
        </div>
      </div>

      <button type="submit" disabled={saving} className="px-6 py-3 rounded-lg bg-[#252525] hover:bg-[#383838] disabled:opacity-50 text-white text-sm font-semibold">
        {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
      </button>
    </form>
  );
}
