import { useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { NewsArticleDTO } from '../../types/cms';
import { formatIndonesianDate, slugifyTitle } from '../../utils/cmsLogic';
import { SmartImage } from '../site/SmartImage';
import { ImageUploadField } from './ImageUploadField';
import { RichTextEditor } from './RichTextEditor';

const NEWS_CATEGORIES = [
  'Informasi Perusahaan',
  'Update Armada',
  'Aktivitas Perusahaan',
  'Tips Otomotif',
  'Tips Perjalanan',
  'Informasi Layanan',
];

export function NewsAdminPanel({
  items,
  onReload,
  notify,
}: {
  items: NewsArticleDTO[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [editing, setEditing] = useState<Partial<NewsArticleDTO> | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.id ? `/api/admin/news/${editing.id}` : '/api/admin/news';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({
          title: editing.title || '',
          slug: editing.slug || slugifyTitle(editing.title || ''),
          category: editing.category || 'Informasi Perusahaan',
          excerpt: editing.excerpt || '',
          contentHtml: editing.contentHtml || '',
          thumbnailUrl: editing.thumbnailUrl || '',
          authorName: editing.authorName || 'Tim Golden Gemilang',
          publishedAt: editing.publishedAt || new Date().toISOString().slice(0, 10),
          status: editing.status === 'draft' ? 'draft' : 'published',
          seoTitle: editing.seoTitle || '',
          seoDescription: editing.seoDescription || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan berita.');
      notify(editing.id ? 'Berita berhasil diperbarui.' : 'Berita baru berhasil disimpan.');
      setEditing(null);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan berita.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: NewsArticleDTO) => {
    if (!confirm(`Hapus berita "${item.title}"?`)) return;
    try {
      const res = await authFetch(`/api/admin/news/${item.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus berita.');
      notify('Berita dihapus.');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus berita.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#252525]">Berita / News</h2>
          <p className="text-sm text-[#777777]">
            Tulis artikel dengan rich text editor, atur status Draft/Published, serta metadata SEO.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              slug: '',
              category: 'Informasi Perusahaan',
              excerpt: '',
              contentHtml: '<p>Tulis isi berita di sini...</p>',
              thumbnailUrl: '',
              authorName: 'Tim Golden Gemilang',
              publishedAt: new Date().toISOString().slice(0, 10),
              status: 'draft',
              seoTitle: '',
              seoDescription: '',
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#252525] text-white text-sm font-semibold shrink-0"
        >
          <Plus className="w-4 h-4 text-[#D71920]" />
          Tulis Berita
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display font-semibold text-base text-[#252525]">
              {editing.id ? 'Edit Berita' : 'Buat Berita Baru'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} aria-label="Tutup editor">
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-[#252525] mb-1">Judul Berita *</label>
              <input
                type="text"
                required
                value={editing.title || ''}
                onChange={(e) => {
                  const title = e.target.value;
                  setEditing({
                    ...editing,
                    title,
                    slug: editing.id ? editing.slug : slugifyTitle(title),
                  });
                }}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Slug URL SEO</label>
              <input
                type="text"
                value={editing.slug || ''}
                onChange={(e) => setEditing({ ...editing, slug: slugifyTitle(e.target.value) })}
                placeholder="judul-artikel-seo"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
              />
              <p className="mt-1 text-xs text-[#777777]">/berita/{editing.slug || 'slug-artikel'}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Kategori *</label>
              <select
                value={editing.category || 'Informasi Perusahaan'}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {NEWS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Tanggal Publikasi *</label>
              <input
                type="date"
                required
                value={editing.publishedAt || ''}
                onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Status Publikasi</label>
              <select
                value={editing.status || 'draft'}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value === 'published' ? 'published' : 'draft',
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <ImageUploadField
            label="Thumbnail Berita"
            value={editing.thumbnailUrl || ''}
            onChange={(url) => setEditing({ ...editing, thumbnailUrl: url })}
            required
          />

          <div>
            <label className="block text-sm font-medium text-[#252525] mb-1">Ringkasan Berita *</label>
            <textarea
              required
              rows={2}
              value={editing.excerpt || ''}
              onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <RichTextEditor
            label="Isi Berita *"
            value={editing.contentHtml || ''}
            onChange={(html) => setEditing({ ...editing, contentHtml: html })}
          />

          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">SEO Title</label>
              <input
                type="text"
                value={editing.seoTitle || ''}
                onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                placeholder="Otomatis dari judul jika dikosongkan"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#252525] mb-1">Penulis</label>
              <input
                type="text"
                value={editing.authorName || ''}
                onChange={(e) => setEditing({ ...editing, authorName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-[#252525] mb-1">Meta Description (SEO)</label>
              <textarea
                rows={2}
                value={editing.seoDescription || ''}
                onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                placeholder="Ringkasan untuk hasil pencarian Google (120–160 karakter)"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#252525] hover:bg-[#383838] disabled:opacity-50 text-white text-sm font-semibold"
            >
              {saving ? 'Menyimpan...' : 'Simpan Berita'}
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

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F3F4F6] text-xs font-semibold text-[#777777]">
              <th className="py-3 px-4">Artikel</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4">Tanggal</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-[#F3F4F6]/60">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <SmartImage
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="w-16 h-11 rounded-md object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#252525] line-clamp-1">{item.title}</p>
                      <p className="text-xs text-[#777777] font-mono truncate max-w-xs">
                        /berita/{item.slug}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-[#252525]">{item.category}</td>
                <td className="py-3 px-4 text-[#777777] whitespace-nowrap">
                  {formatIndonesianDate(item.publishedAt)}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`text-xs font-semibold ${
                      item.status === 'published' ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {item.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {item.status === 'published' && (
                      <a
                        href={`/berita/${item.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Lihat ${item.title}`}
                        className="p-2 rounded-lg border border-slate-200 text-[#777777] hover:text-[#252525]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
