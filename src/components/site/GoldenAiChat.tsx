import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MessageCircle, Send, X } from 'lucide-react';
import type { SiteSettingsDTO } from '../../types/cms';
import { buildWhatsAppLink, stripEmDashes } from '../../utils/cmsLogic';
import { useLanguage } from '../../i18n/LanguageContext';
import { trackGaEvent } from '../../lib/analytics';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  time: string;
  isError?: boolean;
}

const STARTER_PROMPTS_ID = [
  'Saya butuh mobil untuk keluarga 6 orang.',
  'Layanan apa saja yang tersedia untuk perusahaan?',
  'Tips memilih mobil sesuai perjalanan jauh atau dekat.',
];

const STARTER_PROMPTS_EN = [
  'I need a car for a family of 6.',
  'What services are available for companies?',
  'Tips for choosing a car for short or long trips.',
];

function nowTimeLabel(lang: 'id' | 'en') {
  return new Date().toLocaleTimeString(lang === 'en' ? 'en-US' : 'id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function GGAgentEmblem({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#181818" />
      <path
        d="M8 21.5C13.2 14.8 20.5 11.8 29.5 12.6C24.2 13.7 18.8 16.2 14.4 20.5H8V21.5Z"
        fill="#D71920"
      />
      <path
        d="M11 26.5C16.2 21.2 22.8 19.6 32 21.2C26.5 22.6 20.2 24.8 15 28.2L11 26.5Z"
        fill="#FFFFFF"
      />
      <circle cx="31.5" cy="27.5" r="2.2" fill="#D71920" />
    </svg>
  );
}

export function GoldenAiChat({ settings }: { settings: SiteSettingsDTO }) {
  const { lang, t } = useLanguage();
  const assistantName = (settings.aiAssistantName || '').trim() || 'GG Agent';
  const customWelcome = (settings.aiWelcomeMessage || '').trim();
  const defaultWelcome =
    customWelcome ||
    (lang === 'en'
      ? `Hello, welcome to ${settings.brandName}. I am ${assistantName}. How can I assist you with our fleet options or car rental services?`
      : `Halo, selamat datang di ${settings.brandName}. Saya ${assistantName}. Ada yang bisa saya bantu seputar pilihan armada atau layanan sewa mobil kami?`);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      time: nowTimeLabel(lang),
      text: defaultWelcome,
    },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);
  const chatStartedRef = useRef(false);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [{ ...prev[0], text: defaultWelcome }]
        : prev
    );
  }, [defaultWelcome]);

  const starterPrompts = lang === 'en' ? STARTER_PROMPTS_EN : STARTER_PROMPTS_ID;

  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    t(
      `Halo Admin ${settings.brandName}, saya ingin konsultasi lebih lanjut atau pemesanan kendaraan.`,
      `Hello ${settings.brandName} Admin, I would like further consultation or to reserve a vehicle.`
    )
  );

  useEffect(() => {
    if (open && messages.length > 1) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || sending) return;

    if (!chatStartedRef.current) {
      chatStartedRef.current = true;
      trackGaEvent('ai_chat_start', { source: 'gg_agent' });
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      time: nowTimeLabel(lang),
    };
    const nextHistory = [...messages, userMsg]
      .filter((m) => !m.isError)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(0, -1),
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t('Gagal mendapatkan jawaban.', 'Failed to get a response.'));
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          time: nowTimeLabel(lang),
          text: stripEmDashes(data.reply),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          time: nowTimeLabel(lang),
          text:
            err instanceof Error
              ? err.message
              : t(
                  `Maaf, terjadi kendala saat menghubungi ${assistantName}. Silakan hubungi tim kami via WhatsApp.`,
                  `Sorry, there was an issue reaching ${assistantName}. Please contact our team via WhatsApp.`
                ),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  if (settings.aiChatEnabled === false) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <section
          aria-label={assistantName}
          className="animate-chat-pop mb-3 w-[calc(100vw-2.5rem)] max-w-[390px] h-[590px] max-h-[82vh] bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Elevated Executive Header */}
          <div className="bg-[#252525] px-5 py-4 flex items-center justify-between gap-3 shrink-0 border-b-2 border-[#D71920]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <GGAgentEmblem className="w-10 h-10 rounded-xl shadow-xs" />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#252525]"
                />
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-bold text-sm text-white truncate">
                  {assistantName}
                </h2>
                <p className="text-[11px] text-neutral-300 truncate">
                  {t('Online · Layanan Armada & Konsultasi', 'Online · Fleet & Rental Consultation')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t(`Tutup ${assistantName}`, `Close ${assistantName}`)}
              className="w-8 h-8 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 inline-flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#F3F4F6]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <GGAgentEmblem className="w-7 h-7 rounded-lg shrink-0 mb-0.5" />
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-[#D71920] text-white rounded-br-sm'
                      : msg.isError
                      ? 'bg-red-50 border border-red-200 text-red-900 rounded-bl-sm'
                      : 'bg-[#FFFFFF] border border-[#E5E7EB] text-[#252525] rounded-bl-sm'
                  }`}
                >
                  <p>{msg.text}</p>
                  <p
                    className={`mt-1 text-[10px] tabular-nums ${
                      msg.role === 'user' ? 'text-white/75 text-right' : 'text-[#777777]'
                    }`}
                  >
                    {msg.time}
                  </p>
                </div>
              </div>
            ))}

            {messages.length === 1 && !sending && (
              <div className="pt-1 space-y-1.5 pl-9">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                  {t('Pertanyaan cepat', 'Quick questions')}
                </p>
                <div className="flex flex-col gap-1.5">
                  {starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="group text-left text-xs font-medium text-[#252525] bg-[#FFFFFF] hover:border-[#D71920] hover:text-[#D71920] border border-[#E5E7EB] rounded-xl px-3.5 py-2 transition-all shadow-xs flex items-center justify-between gap-2"
                    >
                      <span>{prompt}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#777777] group-hover:text-[#D71920] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sending && (
              <div className="flex items-end gap-2 justify-start">
                <GGAgentEmblem className="w-7 h-7 rounded-lg shrink-0" />
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-3 shadow-xs">
                  <span className="typing-dot w-2 h-2 rounded-full bg-[#D71920]" />
                  <span
                    className="typing-dot w-2 h-2 rounded-full bg-[#D71920]"
                    style={{ animationDelay: '0.18s' }}
                  />
                  <span
                    className="typing-dot w-2 h-2 rounded-full bg-[#D71920]"
                    style={{ animationDelay: '0.36s' }}
                  />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* WhatsApp Handoff Bar */}
          <div className="px-4 py-2.5 bg-[#FFFFFF] border-t border-[#E5E7EB] flex items-center justify-between gap-2 text-xs">
            <span className="text-[#777777] truncate">
              {t('Butuh cek harga atau jadwal?', 'Need rates or availability?')}
            </span>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackGaEvent('ai_chat_whatsapp', { source: 'gg_agent' })}
              className="inline-flex items-center gap-1.5 font-semibold text-[#D71920] hover:text-[#B8141A] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              WhatsApp Admin
            </a>
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-[#FFFFFF] border-t border-[#E5E7EB] flex items-center gap-2"
          >
            <label htmlFor="gg-agent-input" className="sr-only">
              {t(`Tulis pertanyaan untuk ${assistantName}`, `Write a question for ${assistantName}`)}
            </label>
            <input
              id="gg-agent-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t(`Tulis pesan untuk ${assistantName}...`, `Write a message for ${assistantName}...`)}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F3F4F6] focus:bg-[#FFFFFF] text-sm text-[#252525] placeholder:text-[#777777]/70 focus:outline-none focus:border-[#252525] transition-colors"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label={t('Kirim pesan', 'Send message')}
              className="w-10 h-10 rounded-xl bg-[#D71920] hover:bg-[#B8141A] disabled:opacity-40 text-white inline-flex items-center justify-center transition-colors shrink-0 shadow-xs"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Launcher inspired by butuh.png */}
      <div className="flex items-center gap-3">
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="hidden sm:flex items-center gap-2.5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl px-4 py-2.5 shadow-lg hover:shadow-xl hover:border-[#D71920]/40 transition-all text-left group"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs font-bold text-[#252525] leading-tight">
                {t('Butuh bantuan?', 'Need help?')}
              </p>
              <p className="text-xs font-semibold text-[#D71920] flex items-center gap-1 leading-tight mt-0.5">
                {t(`Tanya ${assistantName}`, `Ask ${assistantName}`)}
                <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
              </p>
            </div>
          </button>
        )}

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? t(`Tutup ${assistantName}`, `Close ${assistantName}`) : t(`Buka ${assistantName}`, `Open ${assistantName}`)}
          className="relative w-14 h-14 rounded-full bg-[#D71920] hover:bg-[#B8141A] text-white shadow-xl flex items-center justify-center transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] focus-visible:ring-offset-2"
        >
          {open ? (
            <X className="w-6 h-6" aria-hidden="true" />
          ) : (
            <GGAgentEmblem className="w-10 h-10 rounded-full" />
          )}
          {!open && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center"
            >
              <MessageCircle className="w-2.5 h-2.5 text-white fill-white" />
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
