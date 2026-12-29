import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { trackGaEvent } from '../../lib/analytics';

export function ContactFormCard() {
  const { t } = useLanguage();
  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (senderName.trim().length < 2) {
      setErrorMsg(t('Mohon isi nama lengkap Anda.', 'Please enter your full name.'));
      return;
    }
    if (senderContact.trim().length < 5) {
      setErrorMsg(
        t(
          'Mohon isi nomor WhatsApp atau email yang bisa dihubungi.',
          'Please enter a reachable WhatsApp number or email.'
        )
      );
      return;
    }
    if (message.trim().length < 8) {
      setErrorMsg(
        t(
          'Mohon tuliskan pesan Anda minimal 8 karakter.',
          'Please write a message of at least 8 characters.'
        )
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: senderName.trim(),
          senderContact: senderContact.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t('Gagal mengirim pesan.', 'Failed to send message.'));
      }
      setSuccessMsg(
        t(
          data.message || 'Pesan Anda sudah terkirim. Tim admin kami akan segera menghubungi Anda.',
          'Your message has been sent. Our admin team will contact you shortly.'
        )
      );
      trackGaEvent('generate_lead', {
        source: 'contact_form',
        subject: subject.trim() || 'general',
      });
      setSenderName('');
      setSenderContact('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : t(
              'Terjadi kendala saat mengirim pesan. Silakan coba lagi.',
              'An error occurred while sending your message. Please try again.'
            )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-sm">
      <h3 className="font-display font-bold text-xl text-[#252525]">
        {t('Kirim Pesan ke Tim Kami', 'Send a Message to Our Team')}
      </h3>
      <p className="mt-1.5 text-sm text-[#777777]">
        {t(
          'Sampaikan pertanyaan seputar armada, jadwal sewa, atau kerja sama perusahaan melalui formulir di bawah ini.',
          'Reach out regarding fleet availability, rental schedules, or corporate partnerships using the form below.'
        )}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="contact-name" className="block text-xs font-semibold text-[#252525] mb-1.5">
              {t('Nama Lengkap', 'Full Name')}
            </label>
            <input
              id="contact-name"
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder={t('Contoh: Budi Santoso', 'Example: John Doe')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] text-sm text-[#252525] placeholder:text-[#777777]/60 focus:outline-none focus:border-[#252525] transition-colors"
              required
            />
          </div>
          <div>
            <label htmlFor="contact-info" className="block text-xs font-semibold text-[#252525] mb-1.5">
              {t('No. WhatsApp / Email', 'WhatsApp / Email')}
            </label>
            <input
              id="contact-info"
              type="text"
              value={senderContact}
              onChange={(e) => setSenderContact(e.target.value)}
              placeholder={t('08xx atau nama@email.com', '08xx or name@email.com')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] text-sm text-[#252525] placeholder:text-[#777777]/60 focus:outline-none focus:border-[#252525] transition-colors"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#252525] mb-1.5">
            {t('Kebutuhan / Subjek (Opsional)', 'Inquiry / Subject (Optional)')}
          </label>
          <input
            id="contact-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t(
              'Misal: Sewa bulanan operasional perusahaan',
              'e.g. Monthly corporate operational rental'
            )}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] text-sm text-[#252525] placeholder:text-[#777777]/60 focus:outline-none focus:border-[#252525] transition-colors"
          />
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-xs font-semibold text-[#252525] mb-1.5">
            {t('Pesan', 'Message')}
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t(
              'Tuliskan rencana perjalanan, jenis mobil yang diminati, atau pertanyaan Anda...',
              'Share your trip details, preferred vehicle model, or questions...'
            )}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] text-sm text-[#252525] placeholder:text-[#777777]/60 focus:outline-none focus:border-[#252525] transition-colors resize-y"
            required
          />
        </div>

        {errorMsg && (
          <div role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-red-800">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div role="status" className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-medium text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D71920] hover:bg-[#B8141A] disabled:opacity-60 text-white text-sm font-semibold shadow-xs transition-all hover:shadow-md"
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="w-4 h-4" aria-hidden="true" />
          )}
          {submitting ? t('Mengirim...', 'Sending...') : t('Kirim Pesan', 'Send Message')}
        </button>
      </form>
    </div>
  );
}
