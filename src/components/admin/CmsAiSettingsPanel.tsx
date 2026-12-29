import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Bot, CheckCircle2, AlertCircle, Loader2, Save } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { AiChatSettingsDTO } from '../../types/cms';

interface CmsAiSettingsPanelProps {
  onSettingsChanged: () => Promise<void> | void;
  notify: (msg: string, isError?: boolean) => void;
}

export function CmsAiSettingsPanel({ onSettingsChanged, notify }: CmsAiSettingsPanelProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<AiChatSettingsDTO>({
    aiChatEnabled: true,
    aiAssistantName: 'GG Agent',
    aiWelcomeMessage: '',
    aiCustomInstructions: '',
    geminiKeyConfigured: false,
  });

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/admin/ai-settings');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memuat konfigurasi AI Chat.');
      setForm(data.settings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat konfigurasi AI Chat.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await authFetch('/api/admin/ai-settings', {
        method: 'PUT',
        body: JSON.stringify({
          aiChatEnabled: form.aiChatEnabled,
          aiAssistantName: form.aiAssistantName.trim() || 'GG Agent',
          aiWelcomeMessage: form.aiWelcomeMessage,
          aiCustomInstructions: form.aiCustomInstructions,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan konfigurasi AI Chat.');
      setForm(data.settings);
      notify('Konfigurasi AI Chat berhasil diperbarui.');
      await onSettingsChanged();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan konfigurasi AI Chat.';
      setError(msg);
      notify(msg, true);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 py-16 flex items-center justify-center gap-2.5 text-sm text-[#777777]">
        <Loader2 className="w-5 h-5 animate-spin text-[#D71920]" />
        Memuat pengaturan AI Chat...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#D71920]/10 text-[#D71920] flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-[#252525]">AI Chat Settings</h2>
            <p className="mt-1 text-sm text-[#777777]">
              Atur asisten percakapan yang tampil di website publik. Hanya dapat diakses oleh Administrator.
            </p>
          </div>
        </div>

        {form.geminiKeyConfigured ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            Koneksi Server Siap
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold shrink-0">
            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Koneksi Server Belum Diatur
          </span>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        <label className="flex items-start justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-[#F3F4F6] cursor-pointer">
          <div>
            <p className="font-display font-semibold text-sm text-[#252525]">
              Aktifkan Widget AI Chat di Website
            </p>
            <p className="mt-0.5 text-xs text-[#777777]">
              Jika dinonaktifkan, widget chat tidak ditampilkan dan endpoint percakapan server otomatis ditutup.
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.aiChatEnabled}
            onChange={(e) => setForm({ ...form, aiChatEnabled: e.target.checked })}
            className="w-5 h-5 mt-0.5 accent-[#D71920] shrink-0"
          />
        </label>

        <div>
          <label htmlFor="ai-assistant-name" className="block text-sm font-medium text-[#252525] mb-1.5">
            Nama Asisten
          </label>
          <input
            id="ai-assistant-name"
            type="text"
            required
            maxLength={60}
            value={form.aiAssistantName}
            onChange={(e) => setForm({ ...form, aiAssistantName: e.target.value })}
            placeholder="GG Agent"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-[#252525] focus:outline-none focus:border-[#252525]"
          />
        </div>

        <div>
          <label htmlFor="ai-welcome-msg" className="block text-sm font-medium text-[#252525] mb-1.5">
            Pesan Sapaan Awal (Opsional)
          </label>
          <textarea
            id="ai-welcome-msg"
            rows={3}
            maxLength={500}
            value={form.aiWelcomeMessage}
            onChange={(e) => setForm({ ...form, aiWelcomeMessage: e.target.value })}
            placeholder="Kosongkan untuk memakai pesan sapaan bawaan dalam Bahasa Indonesia dan Inggris."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-[#252525] focus:outline-none focus:border-[#252525]"
          />
        </div>

        <div>
          <label htmlFor="ai-custom-instructions" className="block text-sm font-medium text-[#252525] mb-1.5">
            Instruksi Khusus Asisten (Hanya Server)
          </label>
          <textarea
            id="ai-custom-instructions"
            rows={5}
            maxLength={2000}
            value={form.aiCustomInstructions}
            onChange={(e) => setForm({ ...form, aiCustomInstructions: e.target.value })}
            placeholder="Contoh: Fokuskan jawaban pada layanan sewa korporasi dan arahkan pertanyaan harga pasti ke tim WhatsApp resmi."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-[#252525] focus:outline-none focus:border-[#252525]"
          />
          <p className="mt-1.5 text-xs text-[#777777]">
            Instruksi ini disimpan aman di server dan tidak pernah dikirimkan ke halaman publik.
          </p>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D71920] hover:bg-[#B8141A] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan AI'}
          </button>
        </div>
      </div>
    </form>
  );
}
