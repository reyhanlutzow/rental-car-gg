import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAiCatalogPromptContext,
  buildGoogleMapsDirectionsUrl,
  buildSitemapXml,
  buildWhatsAppLink,
  extractMonogram,
  formatAnimatedStatNumber,
  isSafeHttpOrRelativeUrl,
  normalizeWhatsAppDigits,
  parseAnimatedStatValue,
  parseRichTextToBlocks,
  sanitizeRating,
  sanitizeRichTextHtml,
  slugifyTitle,
  stripEmDashes,
  validateUploadFileMeta,
} from './cmsLogic';

test('slugifyTitle normalizes Indonesian titles to SEO slugs', () => {
  assert.equal(
    slugifyTitle('Tips Sewa Mobil Korporat di Bekasi & Jakarta!'),
    'tips-sewa-mobil-korporat-di-bekasi-jakarta'
  );
  assert.equal(slugifyTitle('  Toyota Innova Zenix — 2026  '), 'toyota-innova-zenix-2026');
});

test('isSafeHttpOrRelativeUrl rejects dangerous schemes', () => {
  assert.equal(isSafeHttpOrRelativeUrl('https://example.com/a.jpg'), true);
  assert.equal(isSafeHttpOrRelativeUrl('/api/media/abc'), true);
  assert.equal(isSafeHttpOrRelativeUrl('//evil.com/x.js'), false);
  assert.equal(isSafeHttpOrRelativeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpOrRelativeUrl('data:text/html,<script>alert(1)</script>'), false);
});

test('WhatsApp normalization and link generation', () => {
  assert.equal(normalizeWhatsAppDigits('0852-8254-2696'), '6285282542696');
  assert.equal(normalizeWhatsAppDigits('+62 823 1641 0550'), '6282316410550');
  assert.equal(
    buildWhatsAppLink('0852-8254-2696', 'Halo Admin'),
    'https://wa.me/6285282542696?text=Halo%20Admin'
  );
});

test('Google Maps directions URL uses valid coordinates', () => {
  assert.equal(
    buildGoogleMapsDirectionsUrl(-6.2145, 107.0625),
    'https://www.google.com/maps/dir/?api=1&destination=-6.2145,107.0625'
  );
});

test('sanitizeRating clamps values to 1..5', () => {
  assert.equal(sanitizeRating(10), 5);
  assert.equal(sanitizeRating(0), 1);
  assert.equal(sanitizeRating(4.2), 4);
});

test('extractMonogram ignores corporate prefixes', () => {
  assert.equal(extractMonogram('PT. Maju Bersama'), 'MB');
  assert.equal(extractMonogram('Nusantara'), 'NU');
});

test('validateUploadFileMeta enforces image MIME and 5MB cap', () => {
  assert.equal(validateUploadFileMeta('image/jpeg', 1024).valid, true);
  assert.equal(validateUploadFileMeta('image/svg+xml', 1024).valid, false);
  assert.equal(validateUploadFileMeta('image/png', 6 * 1024 * 1024).valid, false);
});

test('sanitizeRichTextHtml strips scripts and event handlers', () => {
  const dirty = '<p onclick="evil()">Aman</p><script>alert(1)</script><a href="javascript:bad()">Klik</a>';
  const clean = sanitizeRichTextHtml(dirty);
  assert.ok(!clean.includes('<script'));
  assert.ok(!clean.includes('onclick='));
  assert.ok(!clean.includes('javascript:'));
  assert.ok(clean.includes('<p>Aman</p>'));
});

test('parseRichTextToBlocks parses headings, paragraphs, and lists safely', () => {
  const blocks = parseRichTextToBlocks('<h2>Judul</h2><p>Paragraf satu.</p><ul><li>Item A</li><li>Item B</li></ul>');
  assert.equal(blocks.length, 3);
  assert.deepEqual(blocks[0], { type: 'h2', text: 'Judul' });
  assert.deepEqual(blocks[1], { type: 'p', text: 'Paragraf satu.' });
  assert.deepEqual(blocks[2], { type: 'ul', items: ['Item A', 'Item B'] });
});

test('buildSitemapXml outputs valid urlset with /profil, /berita, and slugs', () => {
  const xml = buildSitemapXml('https://goldengemilang.id/', ['artikel-satu', 'bad/slug']);
  assert.ok(xml.includes('<loc>https://goldengemilang.id/</loc>'));
  assert.ok(xml.includes('<loc>https://goldengemilang.id/profil</loc>'));
  assert.ok(xml.includes('<loc>https://goldengemilang.id/berita</loc>'));
  assert.ok(xml.includes('<loc>https://goldengemilang.id/berita/artikel-satu</loc>'));
  assert.ok(!xml.includes('bad/slug'));
});

test('parseAnimatedStatValue and formatAnimatedStatNumber support suffixes and Indonesian thousands', () => {
  const plusMeta = parseAnimatedStatValue('22+');
  assert.equal(plusMeta.number, 22);
  assert.equal(plusMeta.suffix, '+');
  assert.equal(formatAnimatedStatNumber(15.4, plusMeta), '15');

  const dotMeta = parseAnimatedStatValue('30.000+');
  assert.equal(dotMeta.number, 30000);
  assert.equal(dotMeta.useThousandsDot, true);
  assert.equal(formatAnimatedStatNumber(30000, dotMeta), '30.000');

  const textMeta = parseAnimatedStatValue('Lengkap');
  assert.equal(textMeta.number, null);
  assert.equal(textMeta.suffix, 'Lengkap');
});

test('stripEmDashes removes em-dash characters cleanly', () => {
  assert.equal(
    stripEmDashes('Golden Gemilang — Solusi transportasi — terpercaya.'),
    'Golden Gemilang, Solusi transportasi, terpercaya.'
  );
  assert.ok(!stripEmDashes('A — B').includes('—'));
});

test('buildAiCatalogPromptContext includes GG Agent persona, catalog without prices, and no em-dashes', () => {
  const prompt = buildAiCatalogPromptContext({
    brandName: 'Golden Gemilang Rent Car',
    legalName: 'PT. Golden Gemilang Transindo',
    officeAddress: 'Bekasi Utara',
    whatsappDisplay: '0852-8254-2696',
    whatsappNumber: '6285282542696',
    email: 'info@gg.id',
    vehicles: [{ name: 'Toyota Innova Zenix', category: 'MPV', description: 'Kabin luas 7 penumpang' }],
    services: [{ title: 'Sewa Bulanan', description: 'Kontrak operasional' }],
    profileAbout: 'Perusahaan rental mobil profesional.',
  });
  assert.ok(prompt.includes('GG Agent'));
  assert.ok(prompt.includes('Toyota Innova Zenix'));
  assert.ok(prompt.includes('DILARANG mengarang harga'));
  assert.ok(prompt.includes('https://wa.me/6285282542696'));
  assert.ok(!prompt.includes('—'));
});
