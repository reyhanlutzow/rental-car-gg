import nodemailer from 'nodemailer';

export interface ContactEmailPayload {
  id: number;
  senderName: string;
  senderContact: string;
  subject: string;
  message: string;
  receivedAt: string;
  superAdminEmail: string;
}

export interface EmailSendResult {
  sent: boolean;
  reason?: 'unconfigured' | 'error';
  detail?: string;
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isSmtpConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(
    env['SMTP_HOST']?.trim() &&
      env['SMTP_USER']?.trim() &&
      env['SMTP_PASS']?.trim()
  );
}

export function buildContactNotificationContent(payload: ContactEmailPayload) {
  const safeSubject = payload.subject.trim() || 'Pertanyaan Layanan';
  const subject = `[Pesan Website] ${safeSubject} - ${payload.senderName}`.slice(0, 180);
  const text = [
    'Pesan baru masuk dari formulir kontak website Golden Gemilang Rent Car.',
    '',
    `ID Pesan: #${payload.id}`,
    `Waktu: ${payload.receivedAt}`,
    `Nama Pengirim: ${payload.senderName}`,
    `Kontak (WA/Email): ${payload.senderContact}`,
    `Subjek: ${safeSubject}`,
    '',
    'Isi Pesan:',
    payload.message,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; color: #252525; max-width: 600px; margin: 0 auto; border: 1px solid #E5E7EB; border-radius: 12px; overflow: hidden;">
      <div style="background: #252525; padding: 20px 24px; border-bottom: 3px solid #D71920;">
        <h2 style="margin: 0; color: #FFFFFF; font-size: 18px;">Pesan Baru Masuk - Golden Gemilang Rent Car</h2>
      </div>
      <div style="padding: 24px; background: #FFFFFF;">
        <p style="margin: 0 0 16px; color: #555555; font-size: 14px;">
          Ada pesan baru dari pengunjung melalui formulir kontak website.
        </p>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; color: #777777; width: 150px;">ID Pesan</td>
            <td style="padding: 8px 0; font-weight: bold;">#${escapeHtml(String(payload.id))}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #777777;">Nama Pengirim</td>
            <td style="padding: 8px 0; font-weight: bold;">${escapeHtml(payload.senderName)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #777777;">Kontak</td>
            <td style="padding: 8px 0;">${escapeHtml(payload.senderContact)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #777777;">Subjek</td>
            <td style="padding: 8px 0;">${escapeHtml(safeSubject)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #777777;">Waktu Diterima</td>
            <td style="padding: 8px 0;">${escapeHtml(payload.receivedAt)}</td>
          </tr>
        </table>
        <div style="margin-top: 18px; padding: 14px 16px; background: #F3F4F6; border-radius: 8px; white-space: pre-line; font-size: 14px; line-height: 1.6;">
          ${escapeHtml(payload.message)}
        </div>
      </div>
    </div>
  `.trim();

  return { subject, text, html };
}

export async function sendContactEmailToSuperAdmin(
  payload: ContactEmailPayload
): Promise<EmailSendResult> {
  if (!isSmtpConfigured()) {
    return {
      sent: false,
      reason: 'unconfigured',
      detail: 'SMTP belum dikonfigurasi pada environment server.',
    };
  }

  const host = process.env['SMTP_HOST']!.trim();
  const port = Number(process.env['SMTP_PORT'] || 587);
  const user = process.env['SMTP_USER']!.trim();
  const pass = process.env['SMTP_PASS']!.trim();
  const from = process.env['SMTP_FROM']?.trim() || user;
  const to = process.env['SUPER_ADMIN_EMAIL']?.trim() || payload.superAdminEmail;

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const content = buildContactNotificationContent(payload);
    await transporter.sendMail({
      from,
      to,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });

    return { sent: true };
  } catch (error) {
    console.error('Failed to send contact notification email:', error);
    return {
      sent: false,
      reason: 'error',
      detail: error instanceof Error ? error.message : 'Gagal mengirim email SMTP.',
    };
  }
}
