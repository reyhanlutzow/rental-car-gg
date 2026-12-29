import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isCookieCsrfSafe,
  parseCookieHeader,
  serializeAdminSessionCookie,
  serializeClearAdminSessionCookie,
} from '../src/lib/adminAuth.ts';
import {
  computeConversionMetrics,
  formatGaDateLabel,
  isValidGaMeasurementId,
  isValidGaPropertyId,
  resolveGaDateRange,
} from '../src/lib/ga4.ts';
import {
  buildContactNotificationContent,
  escapeHtml,
  isSmtpConfigured,
} from '../src/lib/mailer.ts';

test('GA4 Measurement ID and Property ID validation', () => {
  assert.equal(isValidGaMeasurementId(''), true);
  assert.equal(isValidGaMeasurementId('G-ABCD123456'), true);
  assert.equal(isValidGaMeasurementId('g-xyz98765'), true);
  assert.equal(isValidGaMeasurementId('UA-12345-1'), false);
  assert.equal(isValidGaMeasurementId('G-12'), false);

  assert.equal(isValidGaPropertyId(''), true);
  assert.equal(isValidGaPropertyId('123456789'), true);
  assert.equal(isValidGaPropertyId('12345'), false);
  assert.equal(isValidGaPropertyId('abc123456'), false);
});

test('GA4 date range resolver handles presets and custom ranges', () => {
  const fixedNow = new Date('2026-12-20T10:00:00Z');
  assert.deepEqual(resolveGaDateRange('today', undefined, undefined, fixedNow), {
    preset: 'today',
    startDate: '2026-12-20',
    endDate: '2026-12-20',
  });
  assert.deepEqual(resolveGaDateRange('yesterday', undefined, undefined, fixedNow), {
    preset: 'yesterday',
    startDate: '2026-12-19',
    endDate: '2026-12-19',
  });
  assert.deepEqual(resolveGaDateRange('7d', undefined, undefined, fixedNow), {
    preset: '7d',
    startDate: '2026-12-14',
    endDate: '2026-12-20',
  });
  assert.deepEqual(resolveGaDateRange('28d', undefined, undefined, fixedNow), {
    preset: '28d',
    startDate: '2026-11-23',
    endDate: '2026-12-20',
  });
  assert.deepEqual(resolveGaDateRange('custom', '2026-12-01', '2026-12-10', fixedNow), {
    preset: 'custom',
    startDate: '2026-12-01',
    endDate: '2026-12-10',
  });
  // Inverted custom range falls back to 30d
  const fallback = resolveGaDateRange('custom', '2026-12-15', '2026-12-01', fixedNow);
  assert.equal(fallback.preset, '30d');
});

test('GA4 date label formatting', () => {
  assert.equal(formatGaDateLabel('20261205'), '5 Des');
  assert.equal(formatGaDateLabel('20260112'), '12 Jan');
  assert.equal(formatGaDateLabel('bad-input'), 'bad-input');
});

test('GA4 conversion metrics keep leads distinct from click interactions', () => {
  const metrics = computeConversionMetrics(200, {
    click_whatsapp: 18,
    click_phone: 4,
    view_vehicle: 90,
    click_vehicle: 25,
    generate_lead: 10,
    ai_chat_start: 12,
    ai_chat_whatsapp: 3,
  });
  assert.equal(metrics.clickWhatsapp, 18);
  assert.equal(metrics.generateLead, 10);
  assert.equal(metrics.leadConversionRate, 5); // 10/200 = 5%
  assert.equal(metrics.inquiryInteractionRate, 17.5); // (18+4+10+3)/200 = 17.5%
  assert.equal(computeConversionMetrics(0, { generate_lead: 3 }).leadConversionRate, 0);
});

test('Mailer HTML escaping and notification payload generation', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  assert.equal(isSmtpConfigured({}), false);
  assert.equal(
    isSmtpConfigured({ SMTP_HOST: 'smtp.example.com', SMTP_USER: 'u', SMTP_PASS: 'p' }),
    true
  );

  const built = buildContactNotificationContent({
    id: 42,
    senderName: 'Budi <Test>',
    senderContact: '08123456789',
    subject: 'Sewa Bulanan',
    message: 'Halo <b>tim</b>',
    receivedAt: '28 Des 2026',
    superAdminEmail: 'admin@example.com',
  });
  assert.ok(built.subject.includes('Sewa Bulanan'));
  assert.ok(built.html.includes('Budi &lt;Test&gt;'));
  assert.ok(!built.html.includes('<b>tim</b>'));
});

test('Admin session cookie serialization, parsing, and CSRF guard', () => {
  const cookie = serializeAdminSessionCookie('gg.abc.def');
  assert.ok(cookie.includes('HttpOnly'));
  assert.ok(cookie.includes('Secure'));
  assert.ok(cookie.includes('SameSite=None'));
  assert.ok(cookie.includes('Partitioned'));

  const cleared = serializeClearAdminSessionCookie();
  assert.ok(cleared.includes('Max-Age=0'));

  const parsed = parseCookieHeader('foo=bar; gg_admin_session=gg.abc.def%3D');
  assert.equal(parsed['foo'], 'bar');
  assert.equal(parsed['gg_admin_session'], 'gg.abc.def=');

  assert.equal(isCookieCsrfSafe('GET', {}), true);
  assert.equal(
    isCookieCsrfSafe('POST', {
      origin: 'https://example.com',
      host: 'example.com',
    }),
    true
  );
  assert.equal(
    isCookieCsrfSafe('POST', {
      origin: 'https://evil.example',
      host: 'example.com',
    }),
    false
  );
  assert.equal(
    isCookieCsrfSafe('DELETE', {
      xRequestedWith: 'fetch',
    }),
    true
  );
  assert.equal(isCookieCsrfSafe('POST', {}), false);
});
