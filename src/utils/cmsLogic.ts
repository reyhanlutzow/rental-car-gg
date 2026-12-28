/**
 * Pure utility functions for Golden Gemilang Rent Car CMS.
 * Decoupled from DOM/React so they can be unit-tested via `node:test`.
 */

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 96);
}

export function isSafeHttpOrRelativeUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    // Disallow protocol-relative URLs like "//evil.com"
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppLink(phone: string, prefillText?: string): string {
  const digits = normalizeWhatsAppDigits(phone);
  if (!digits) return '#lokasi';
  const base = `https://wa.me/${digits}`;
  if (prefillText && prefillText.trim()) {
    return `${base}?text=${encodeURIComponent(prefillText.trim())}`;
  }
  return base;
}

export function buildGoogleMapsDirectionsUrl(lat: number, lng: number): string {
  const safeLat = Number.isFinite(lat) ? lat : -6.2145;
  const safeLng = Number.isFinite(lng) ? lng : 107.0625;
  return `https://www.google.com/maps/dir/?api=1&destination=${safeLat},${safeLng}`;
}

export function buildGoogleMapsEmbedUrl(lat: number, lng: number, customUrl?: string): string {
  if (customUrl && customUrl.trim()) {
    const trimmed = customUrl.trim();
    if (isSafeHttpOrRelativeUrl(trimmed)) {
      try {
        const parsed = new URL(trimmed);
        if (
          parsed.hostname === 'www.google.com' ||
          parsed.hostname === 'maps.google.com' ||
          parsed.hostname === 'www.openstreetmap.org'
        ) {
          return trimmed;
        }
      } catch {
        // ignore invalid URL
      }
    }
  }
  const safeLat = Number.isFinite(lat) ? lat : -6.2145;
  const safeLng = Number.isFinite(lng) ? lng : 107.0625;
  return `https://maps.google.com/maps?q=${safeLat},${safeLng}&z=15&output=embed`;
}

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function sanitizeRating(rating: number): number {
  if (!Number.isFinite(rating)) return 5;
  return Math.max(1, Math.min(5, Math.round(rating)));
}

export function extractMonogram(companyName: string): string {
  const words = companyName
    .replace(/\b(PT|CV|TBK|UD)\.?\s+/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'GG';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ''}${words[1][0] ?? ''}`.toUpperCase();
}

export function parseSafeJsonArray<T>(raw: string | null | undefined, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function validateUploadFileMeta(mimeType: string, sizeBytes: number): {
  valid: boolean;
  error?: string;
} {
  const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
  const maxBytes = 5 * 1024 * 1024;
  if (!allowed.has(mimeType)) {
    return {
      valid: false,
      error: 'Format gambar harus JPG, PNG, atau WebP.',
    };
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > maxBytes) {
    return {
      valid: false,
      error: 'Ukuran file maksimal 5 MB.',
    };
  }
  return { valid: true };
}

/**
 * Strips potentially unsafe HTML tags/attributes while keeping basic rich text formatting.
 * Used both on server write and before safe React block parsing.
 */
export function sanitizeRichTextHtml(input: string): string {
  let output = String(input || '');
  // Remove script, style, iframe, object, embed blocks completely
  output = output.replace(/<(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '');
  output = output.replace(/<(script|style|iframe|object|embed)[^>]*\/?>/gi, '');
  // Remove inline event handlers (on*)
  output = output.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Remove javascript: or data: URIs inside href/src
  output = output.replace(/(href|src)\s*=\s*["']\s*(?:javascript|data):[^"']*["']/gi, '$1="#"');
  return output.trim();
}

export interface RichTextBlock {
  type: 'h2' | 'h3' | 'p' | 'ul' | 'ol' | 'blockquote';
  text?: string;
  items?: string[];
}

function decodeBasicEntities(s: string): string {
  return s
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function stripTags(html: string): string {
  return decodeBasicEntities(html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
}

/**
 * Parses safe rich text HTML into structured blocks so React can render news bodies
 * declaratively without dangerouslySetInnerHTML.
 */
export function parseRichTextToBlocks(rawHtml: string): RichTextBlock[] {
  const clean = sanitizeRichTextHtml(rawHtml);
  if (!clean) return [];

  const blocks: RichTextBlock[] = [];
  const blockRegex = /<(h2|h3|p|ul|ol|blockquote)[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  let lastIndex = 0;

  while ((match = blockRegex.exec(clean)) !== null) {
    if (match.index > lastIndex) {
      const gapText = stripTags(clean.slice(lastIndex, match.index));
      if (gapText) blocks.push({ type: 'p', text: gapText });
    }
    const tag = match[1].toLowerCase() as RichTextBlock['type'];
    const inner = match[2];
    if (tag === 'ul' || tag === 'ol') {
      const items: string[] = [];
      const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
      let liMatch: RegExpExecArray | null;
      while ((liMatch = liRegex.exec(inner)) !== null) {
        const text = stripTags(liMatch[1]);
        if (text) items.push(text);
      }
      if (items.length > 0) blocks.push({ type: tag, items });
    } else {
      const text = stripTags(inner);
      if (text) blocks.push({ type: tag, text });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < clean.length) {
    const trailing = clean
      .slice(lastIndex)
      .split(/\n{2,}/)
      .map((chunk) => stripTags(chunk))
      .filter(Boolean);
    for (const chunk of trailing) {
      blocks.push({ type: 'p', text: chunk });
    }
  }

  if (blocks.length === 0) {
    const fallbackParagraphs = clean
      .split(/\n+/)
      .map((line) => stripTags(line))
      .filter(Boolean);
    for (const text of fallbackParagraphs) {
      blocks.push({ type: 'p', text });
    }
  }

  return blocks;
}

export interface ParsedStatValue {
  prefix: string;
  number: number | null;
  suffix: string;
  useThousandsDot: boolean;
  decimals: number;
}

export function parseAnimatedStatValue(raw: string): ParsedStatValue {
  const trimmed = String(raw || '').trim();
  const match = trimmed.match(/^([^\d]*)(\d[\d.,]*)(.*)$/);
  if (!match) {
    return { prefix: '', number: null, suffix: trimmed, useThousandsDot: false, decimals: 0 };
  }
  const [, prefix, numRaw, suffix] = match;
  // Detect Indonesian dot thousands format like "30.000" or "1.500"
  const isIndonesianThousands = /^\d{1,3}(\.\d{3})+$/.test(numRaw);
  if (isIndonesianThousands) {
    const parsed = Number(numRaw.replace(/\./g, ''));
    return {
      prefix,
      number: Number.isFinite(parsed) ? parsed : null,
      suffix,
      useThousandsDot: true,
      decimals: 0,
    };
  }
  const normalized = numRaw.replace(',', '.');
  const parsed = Number(normalized);
  const decimalMatch = normalized.match(/\.(\d+)$/);
  return {
    prefix,
    number: Number.isFinite(parsed) ? parsed : null,
    suffix,
    useThousandsDot: false,
    decimals: decimalMatch ? decimalMatch[1].length : 0,
  };
}

export function formatAnimatedStatNumber(current: number, meta: ParsedStatValue): string {
  if (meta.number === null) return meta.suffix;
  if (meta.useThousandsDot) {
    return Math.round(current).toLocaleString('id-ID');
  }
  if (meta.decimals > 0) {
    return current.toFixed(meta.decimals).replace('.', ',');
  }
  return String(Math.round(current));
}

export function stripEmDashes(input: string): string {
  return String(input || '')
    .replace(/\s*—\s*/g, ', ')
    .replace(/,\s*,/g, ',')
    .trim();
}

export function buildSitemapXml(baseUrl: string, slugs: string[]): string {
  const safeBase = baseUrl.replace(/\/+$/, '');
  const urls = [
    { loc: `${safeBase}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${safeBase}/profil`, priority: '0.9', changefreq: 'monthly' },
    { loc: `${safeBase}/berita`, priority: '0.9', changefreq: 'weekly' },
    ...slugs
      .filter((s) => /^[a-z0-9-]+$/i.test(s))
      .map((slug) => ({
        loc: `${safeBase}/berita/${slug}`,
        priority: '0.8',
        changefreq: 'monthly',
      })),
  ];

  const items = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

export function buildAiCatalogPromptContext(params: {
  brandName: string;
  legalName: string;
  officeAddress: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  email: string;
  vehicles: { name: string; category: string; description: string }[];
  services: { title: string; description: string }[];
  profileAbout: string;
}): string {
  const waLink = buildWhatsAppLink(params.whatsappNumber);
  const vehicleLines = params.vehicles.length
    ? params.vehicles
        .map(
          (v, i) =>
            `${i + 1}. ${v.name} (Kategori: ${v.category})${v.description ? `: ${v.description}` : ''}`
        )
        .join('\n')
    : 'Belum ada data armada aktif.';

  const serviceLines = params.services.length
    ? params.services.map((s, i) => `${i + 1}. ${s.title}: ${s.description}`).join('\n')
    : 'Belum ada data layanan aktif.';

  return [
    `Anda adalah "GG Agent", asisten pelanggan resmi untuk ${params.brandName} (${params.legalName}).`,
    'Bahasa utama Anda adalah Bahasa Indonesia yang sopan, hangat, natural seperti staf customer service berpengalaman, ringkas, dan jelas.',
    'Jangan gunakan simbol em-dash dalam jawaban Anda.',
    '',
    'TENTANG PERUSAHAAN:',
    params.profileAbout,
    `Alamat: ${params.officeAddress}`,
    `Email: ${params.email}`,
    `WhatsApp Resmi: ${params.whatsappDisplay} (${waLink})`,
    '',
    'KATALOG ARMADA SAAT INI (TANPA HARGA):',
    vehicleLines,
    '',
    'LAYANAN RESMI:',
    serviceLines,
    '',
    'ATURAN KETAT:',
    '1. Gunakan informasi katalog dan layanan terbaru di atas untuk merekomendasikan jenis kendaraan sesuai kebutuhan pelanggan (jumlah penumpang, perjalanan dalam kota atau luar kota, wisata keluarga, dinas, atau operasional perusahaan).',
    '2. Bantu pelanggan memilih mobil yang tepat untuk perjalanan jarak dekat maupun jarak jauh, serta jawab pertanyaan umum seputar layanan sewa mobil.',
    '3. DILARANG mengarang harga sewa, promo, tarif lepas kunci atau supir, status ketersediaan unit secara real-time, maupun syarat perusahaan yang tidak tercantum di atas.',
    `4. Jika pelanggan menanyakan harga, ketersediaan unit spesifik, pemesanan, atau penawaran kontrak perusahaan, sampaikan dengan sopan bahwa tim kami siap membantu melalui WhatsApp resmi (${waLink}).`,
    '5. Jika pertanyaan berada di luar konteks rental mobil, perjalanan, atau Golden Gemilang Rent Car, jawab dengan sopan bahwa Anda fokus membantu seputar pilihan armada dan layanan transportasi kami.',
    '6. Jaga jawaban tetap natural, rapi, dan ringkas (sekitar 2 sampai 5 kalimat atau poin singkat bila perlu).',
  ].join('\n');
}
