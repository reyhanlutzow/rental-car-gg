import { useMemo, useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { ClientDTO, ReviewDTO, ServiceDTO, VehicleDTO } from '../../types/cms';
import { extractMonogram, formatIndonesianDate } from '../../utils/cmsLogic';
import { SmartImage } from '../site/SmartImage';
import { SERVICE_ICON_OPTIONS, ServiceIcon } from '../site/IconMapper';
import { ImageUploadField } from './ImageUploadField';

// ---------- VEHICLES PANEL ----------
export function VehiclesAdminPanel({
  items,
  onReload,
  notify,
  readOnly = false,
}: {
  items: VehicleDTO[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
  readOnly?: boolean;
}) {
  const [editing, setEditing] = useState<Partial<VehicleDTO> | null>(null);
  const [saving, setSaving] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const categoryOptions = useMemo(() => {
    const base = ['MPV', 'SUV', 'City Car', 'Luxury', 'Minibus'];
    const set = new Set<string>(base);
    items.forEach((v) => {
      const c = (v.category || '').trim();
      if (c) set.add(c);
    });
    const current = (editing?.category || '').trim();
    if (current) set.add(current);
    return Array.from(set);
  }, [items, editing?.category]);

  const openNew = () => {
    setAddingCategory(false);
    setNewCategoryName('');
    setEditing({
      name: '',
      category: 'MPV',
      description: '',
      imageUrl: '',
      displayOrder: items.length + 1,
      isActive: true,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const finalCategory = addingCategory
      ? newCategoryName.trim()
      : (editing.category || '').trim();
    if (!finalCategory) {
      notify('Kategori kendaraan wajib dipilih atau ditambahkan.', true);
      return;
    }
    setSaving(true);
    try {
      const url = editing.id ? `/api/admin/vehicles/${editing.id}` : '/api/admin/vehicles';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({
          name: editing.name || '',
          category: finalCategory,
          description: editing.description || '',
          imageUrl: editing.imageUrl || '',
          displayOrder: Number(editing.displayOrder ?? 0),
          isActive: editing.isActive !== false,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan kendaraan.');
      notify(editing.id ? 'Kendaraan berhasil diperbarui.' : 'Kendaraan berhasil ditambahkan.');
      setEditing(null);
      setAddingCategory(false);
      setNewCategoryName('');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan kendaraan.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: VehicleDTO) => {
    if (!confirm(`Hapus kendaraan "${item.name}" dari katalog?`)) return;
    try {
      const res = await authFetch(`/api/admin/vehicles/${item.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menghapus kendaraan.');
      notify('Kendaraan berhasil dihapus.');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus kendaraan.', true);
    }
  };

  const handleToggleActive = async (item: VehicleDTO) => {
    try {
      const res = await authFetch(`/api/admin/vehicles/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...item, isActive: !item.isActive }),
      });
      if (!res.ok) throw new Error('Gagal mengubah status kendaraan.');
      notify(`Status "${item.name}" diperbarui.`);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengubah status.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#252525]">Katalog Kendaraan</h2>
          <p className="text-sm text-[#777777]">
            Ditampilkan sebagai carousel horizontal satu baris tanpa harga di halaman utama.
          </p>
        </div>
        {!readOnly && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#252525] hover:bg-[#383838] text-white text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 text-[#D71920]" />
            Tambah Kendaraan
          </button>
        )}
      </div>

      {!readOnly && editing && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-slate-200 p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display font-semibold text-base text-[#252525]">
              {editing.id ? 'Edit Kendaraan' : 'Tambah Kendaraan Baru'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} aria-label="Tutup form">
              <X className="w-5 h-5 text-slate-400 hover:text-[#252525]" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">
                Nama Mobil *
              </label>
              <input
                type="text"
                required
                value={editing.name || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="Contoh: Toyota Innova Zenix"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#252525]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">
                Kategori Kendaraan *
              </label>
              <select
                required={!addingCategory}
                value={addingCategory ? '__new__' : editing.category || 'MPV'}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__new__') {
                    setAddingCategory(true);
                    setNewCategoryName('');
                  } else {
                    setAddingCategory(false);
                    setNewCategoryName('');
                    setEditing({ ...editing, category: val });
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-[#252525] focus:outline-none focus:border-[#252525]"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__new__">+ Tambah Kategori Baru</option>
              </select>
              {addingCategory && (
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Masukkan nama kategori baru..."
                    className="flex-1 px-3.5 py-2 rounded-lg border border-[#D71920]/60 text-sm text-[#252525] focus:outline-none focus:border-[#D71920]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setAddingCategory(false);
                      setNewCategoryName('');
                    }}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-[#777777] hover:text-[#252525]"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">
              Deskripsi Singkat (Opsional)
            </label>
            <textarea
              rows={2}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#252525]"
            />
          </div>
          <ImageUploadField
            label="Foto Kendaraan"
            value={editing.imageUrl || ''}
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">
                Urutan Tampil
              </label>
              <input
                type="number"
                min={0}
                value={editing.displayOrder ?? 0}
                onChange={(e) =>
                  setEditing({ ...editing, displayOrder: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#252525]"
              />
            </div>
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#252525] sm:mt-6 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isActive !== false}
                onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                className="w-4 h-4 accent-[#252525]"
              />
              Aktif (tampil di katalog halaman utama)
            </label>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#252525] hover:bg-[#383838] disabled:opacity-50 text-white text-sm font-semibold"
            >
              {saving ? 'Menyimpan...' : 'Simpan Kendaraan'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-[#252525]"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F3F4F6] text-xs font-semibold text-[#777777]">
              <th className="py-3 px-4">Urutan</th>
              <th className="py-3 px-4">Kendaraan</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4">Status</th>
              {!readOnly && <th className="py-3 px-4 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-[#F3F4F6]/60">
                <td className="py-3 px-4 tabular-nums text-[#777777]">{item.displayOrder}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <SmartImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-16 h-11 rounded-md object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#252525]">{item.name}</p>
                      <p className="text-xs text-[#777777] truncate max-w-xs">
                        {item.description || '-'}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-[#252525]">{item.category}</td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => handleToggleActive(item)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold disabled:cursor-default ${
                      item.isActive ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {item.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {item.isActive ? 'Aktif' : 'Nonaktif'}
                  </button>
                </td>
                {!readOnly && (
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAddingCategory(false);
                          setNewCategoryName('');
                          setEditing(item);
                        }}
                        aria-label={`Edit ${item.name}`}
                        className="p-2 rounded-lg border border-slate-200 text-[#252525] hover:border-[#D71920]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        aria-label={`Hapus ${item.name}`}
                        className="p-2 rounded-lg border border-slate-200 text-red-600 hover:border-red-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------- SERVICES PANEL ----------
export function ServicesAdminPanel({
  items,
  onReload,
  notify,
  readOnly = false,
}: {
  items: ServiceDTO[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
  readOnly?: boolean;
}) {
  const [editing, setEditing] = useState<Partial<ServiceDTO> | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.id ? `/api/admin/services/${editing.id}` : '/api/admin/services';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({
          title: editing.title || '',
          iconName: editing.iconName || 'Car',
          imageUrl: editing.imageUrl || '',
          description: editing.description || '',
          displayOrder: Number(editing.displayOrder ?? 0),
          isActive: editing.isActive !== false,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan layanan.');
      notify('Layanan berhasil disimpan.');
      setEditing(null);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan layanan.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ServiceDTO) => {
    if (!confirm(`Hapus layanan "${item.title}"?`)) return;
    try {
      const res = await authFetch(`/api/admin/services/${item.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus layanan.');
      notify('Layanan dihapus.');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus layanan.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#252525]">Layanan Kami</h2>
          <p className="text-sm text-[#777777]">Kelola daftar layanan sewa mobil yang tampil di halaman utama.</p>
        </div>
        {!readOnly && (
          <button
            type="button"
            onClick={() =>
              setEditing({
                title: '',
                iconName: 'Car',
                imageUrl: '',
                description: '',
                displayOrder: items.length + 1,
                isActive: true,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#252525] hover:bg-[#383838] text-white text-sm font-semibold shrink-0"
          >
            <Plus className="w-4 h-4 text-[#D71920]" />
            Tambah Layanan
          </button>
        )}
      </div>

      {!readOnly && editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display font-semibold text-base text-[#252525]">
              {editing.id ? 'Edit Layanan' : 'Tambah Layanan Baru'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} aria-label="Tutup form">
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Judul Layanan *</label>
              <input
                type="text"
                required
                value={editing.title || ''}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Ikon</label>
              <select
                value={editing.iconName || 'Car'}
                onChange={(e) => setEditing({ ...editing, iconName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {SERVICE_ICON_OPTIONS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Deskripsi *</label>
            <textarea
              required
              rows={3}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <ImageUploadField
            label="Gambar Layanan (Opsional)"
            value={editing.imageUrl || ''}
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
          />
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Urutan</label>
              <input
                type="number"
                min={0}
                value={editing.displayOrder ?? 0}
                onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) })}
                className="w-28 px-3 py-2 rounded-lg border border-slate-300 text-sm tabular-nums"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-[#252525] mt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isActive !== false}
                onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                className="w-4 h-4 accent-[#252525]"
              />
              Aktif
            </label>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#252525] text-white text-sm font-semibold"
            >
              {saving ? 'Menyimpan...' : 'Simpan Layanan'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-[#252525] text-[#D71920] flex items-center justify-center shrink-0">
                <ServiceIcon name={item.iconName} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display font-semibold text-sm text-[#252525]">
                  {item.displayOrder}. {item.title}
                </p>
                <p className="mt-1 text-xs text-[#777777] leading-relaxed">{item.description}</p>
                <p className="mt-1.5 text-xs font-medium text-emerald-700">
                  {item.isActive ? 'Aktif' : 'Nonaktif'}
                </p>
              </div>
            </div>
            {!readOnly && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  aria-label={`Edit ${item.title}`}
                  className="p-2 rounded-lg border border-slate-200 text-[#252525]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  aria-label={`Hapus ${item.title}`}
                  className="p-2 rounded-lg border border-slate-200 text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- CLIENTS PANEL ----------
export function ClientsAdminPanel({
  items,
  onReload,
  notify,
  readOnly = false,
}: {
  items: ClientDTO[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
  readOnly?: boolean;
}) {
  const [editing, setEditing] = useState<Partial<ClientDTO> | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.id ? `/api/admin/clients/${editing.id}` : '/api/admin/clients';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({
          companyName: editing.companyName || '',
          logoUrl: editing.logoUrl || '',
          monogram: editing.monogram || extractMonogram(editing.companyName || 'CL'),
          description: editing.description || '',
          displayOrder: Number(editing.displayOrder ?? 0),
          isActive: editing.isActive !== false,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan data klien.');
      notify('Data klien berhasil disimpan.');
      setEditing(null);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan klien.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ClientDTO) => {
    if (!confirm(`Hapus klien "${item.companyName}"?`)) return;
    try {
      const res = await authFetch(`/api/admin/clients/${item.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus klien.');
      notify('Klien dihapus.');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus klien.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#252525]">Portofolio / Klien</h2>
          <p className="text-sm text-[#777777]">
            Gunakan logo perusahaan hanya apabila telah memiliki izin resmi dari klien terkait.
          </p>
        </div>
        {!readOnly && (
          <button
            type="button"
            onClick={() =>
              setEditing({
                companyName: '',
                logoUrl: '',
                monogram: '',
                description: '',
                displayOrder: items.length + 1,
                isActive: true,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#252525] text-white text-sm font-semibold shrink-0"
          >
            <Plus className="w-4 h-4 text-[#D71920]" />
            Tambah Klien
          </button>
        )}
      </div>

      {!readOnly && editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display font-semibold text-base text-[#252525]">
              {editing.id ? 'Edit Data Klien' : 'Tambah Klien Baru'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} aria-label="Tutup form">
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-[#252525] mb-1">
                Nama Perusahaan / Instansi *
              </label>
              <input
                type="text"
                required
                value={editing.companyName || ''}
                onChange={(e) => setEditing({ ...editing, companyName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">
                Inisial (Jika tanpa logo)
              </label>
              <input
                type="text"
                maxLength={4}
                value={editing.monogram || ''}
                onChange={(e) => setEditing({ ...editing, monogram: e.target.value.toUpperCase() })}
                placeholder="MB"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">
              Keterangan Singkat Kerja Sama
            </label>
            <textarea
              rows={2}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <ImageUploadField
            label="Logo Klien (Opsional)"
            value={editing.logoUrl || ''}
            onChange={(url) => setEditing({ ...editing, logoUrl: url })}
            previewClass="w-24 h-16"
          />
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Urutan Tampil</label>
              <input
                type="number"
                min={0}
                value={editing.displayOrder ?? 0}
                onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) })}
                className="w-28 px-3 py-2 rounded-lg border border-slate-300 text-sm tabular-nums"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-[#252525] mt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isActive !== false}
                onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                className="w-4 h-4 accent-[#252525]"
              />
              Tampilkan di website
            </label>
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-lg bg-[#252525] text-white text-sm font-semibold">
              {saving ? 'Menyimpan...' : 'Simpan Klien'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm">
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              {item.logoUrl ? (
                <SmartImage src={item.logoUrl} alt={item.companyName} className="w-12 h-12 rounded-lg object-contain border border-slate-200 shrink-0" />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-[#252525] text-[#FFFFFF] font-display font-bold text-sm flex items-center justify-center shrink-0">
                  {item.monogram || 'CL'}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-display font-semibold text-sm text-[#252525]">{item.companyName}</p>
                <p className="mt-1 text-xs text-[#777777]">{item.description || '-'}</p>
                <p className="mt-1 text-xs text-[#777777] tabular-nums">Urutan #{item.displayOrder} · {item.isActive ? 'Aktif' : 'Disembunyikan'}</p>
              </div>
            </div>
            {!readOnly && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button type="button" onClick={() => setEditing(item)} aria-label={`Edit ${item.companyName}`} className="p-2 rounded-lg border border-slate-200 text-[#252525]">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => handleDelete(item)} aria-label={`Hapus ${item.companyName}`} className="p-2 rounded-lg border border-slate-200 text-red-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- REVIEWS PANEL ----------
export function ReviewsAdminPanel({
  items,
  onReload,
  notify,
  readOnly = false,
}: {
  items: ReviewDTO[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
  readOnly?: boolean;
}) {
  const [editing, setEditing] = useState<Partial<ReviewDTO> | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.id ? `/api/admin/reviews/${editing.id}` : '/api/admin/reviews';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({
          customerName: editing.customerName || '',
          customerRole: editing.customerRole || '',
          avatarUrl: editing.avatarUrl || '',
          rating: Number(editing.rating ?? 5),
          reviewText: editing.reviewText || '',
          reviewDate: editing.reviewDate || new Date().toISOString().slice(0, 10),
          isVisible: editing.isVisible !== false,
          isSamplePlaceholder: Boolean(editing.isSamplePlaceholder),
          displayOrder: Number(editing.displayOrder ?? 0),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan ulasan.');
      notify('Ulasan pelanggan berhasil disimpan.');
      setEditing(null);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan ulasan.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ReviewDTO) => {
    if (!confirm(`Hapus ulasan dari "${item.customerName}"?`)) return;
    try {
      const res = await authFetch(`/api/admin/reviews/${item.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus ulasan.');
      notify('Ulasan dihapus.');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus ulasan.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#252525]">Review / Testimoni</h2>
          <p className="text-sm text-[#777777]">Ganti placeholder contoh dengan ulasan asli dari pelanggan Anda.</p>
        </div>
        {!readOnly && (
          <button
            type="button"
            onClick={() =>
              setEditing({
                customerName: '',
                customerRole: '',
                avatarUrl: '',
                rating: 5,
                reviewText: '',
                reviewDate: new Date().toISOString().slice(0, 10),
                isVisible: true,
                isSamplePlaceholder: false,
                displayOrder: items.length + 1,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#252525] text-white text-sm font-semibold shrink-0"
          >
            <Plus className="w-4 h-4 text-[#D71920]" />
            Tambah Ulasan
          </button>
        )}
      </div>

      {!readOnly && editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display font-semibold text-base text-[#252525]">
              {editing.id ? 'Edit Ulasan' : 'Tambah Ulasan Baru'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} aria-label="Tutup form">
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Nama Pelanggan *</label>
              <input
                type="text"
                required
                value={editing.customerName || ''}
                onChange={(e) => setEditing({ ...editing, customerName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Jabatan / Perusahaan</label>
              <input
                type="text"
                value={editing.customerRole || ''}
                onChange={(e) => setEditing({ ...editing, customerRole: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Tanggal Ulasan *</label>
              <input
                type="date"
                required
                value={editing.reviewDate || ''}
                onChange={(e) => setEditing({ ...editing, reviewDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Isi Ulasan *</label>
            <textarea
              required
              rows={3}
              value={editing.reviewText || ''}
              onChange={(e) => setEditing({ ...editing, reviewText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <ImageUploadField
            label="Foto Profil (Opsional)"
            value={editing.avatarUrl || ''}
            onChange={(url) => setEditing({ ...editing, avatarUrl: url })}
            previewClass="w-16 h-16 rounded-full"
          />
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Rating</label>
              <select
                value={editing.rating ?? 5}
                onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Bintang
                  </option>
                ))}
              </select>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-[#252525] mt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isVisible !== false}
                onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                className="w-4 h-4 accent-[#252525]"
              />
              Tampilkan di landing page
            </label>
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-lg bg-[#252525] text-white text-sm font-semibold">
              {saving ? 'Menyimpan...' : 'Simpan Ulasan'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm">
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-1 mb-1.5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className={`w-3.5 h-3.5 ${idx < item.rating ? 'text-[#D71920] fill-[#D71920]' : 'text-slate-300'}`} />
                ))}
                <span className="ml-2 text-xs text-[#777777]">
                  {formatIndonesianDate(item.reviewDate)} · {item.isVisible ? 'Tampil' : 'Disembunyikan'}
                </span>
              </div>
              <p className="font-display font-semibold text-sm text-[#252525]">
                {item.customerName}
                {item.customerRole ? `, ${item.customerRole}` : ''}
              </p>
              <p className="mt-1 text-sm text-[#777777] leading-relaxed">{item.reviewText}</p>
            </div>
            {!readOnly && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button type="button" onClick={() => setEditing(item)} aria-label={`Edit ulasan ${item.customerName}`} className="p-2 rounded-lg border border-slate-200 text-[#252525]">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => handleDelete(item)} aria-label={`Hapus ulasan ${item.customerName}`} className="p-2 rounded-lg border border-slate-200 text-red-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
