import crypto from 'node:crypto';

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env['SESSION_SECRET'] || EPHEMERAL_SESSION_SECRET;
}

const SCRYPT_KEYLEN = 64;

export function getSessionTimeoutMinutes(): number {
  const raw = Number(process.env['SESSION_TTL_MINUTES'] || '120');
  if (!Number.isFinite(raw)) return 120;
  return Math.min(1440, Math.max(5, Math.round(raw)));
}

export function getSessionTtlMs(): number {
  return getSessionTimeoutMinutes() * 60 * 1000;
}

export interface CustomSessionPayload {
  userId: number;
  uid: string;
  username: string;
  email: string;
  role: string;
  exp: number;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, SCRYPT_KEYLEN, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `scrypt:${salt}:${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string | null | undefined): Promise<boolean> {
  if (!storedHash || !password) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;

  try {
    const expected = Buffer.from(hexHash, 'hex');
    const derived = await new Promise<Buffer>((resolve, reject) => {
      crypto.scrypt(password, salt, expected.length, (err, key) => {
        if (err) reject(err);
        else resolve(key);
      });
    });
    if (expected.length !== derived.length) return false;
    return crypto.timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}

export function createAdminSessionToken(params: Omit<CustomSessionPayload, 'exp'>): {
  token: string;
  expiresAt: number;
  timeoutMinutes: number;
} {
  const timeoutMinutes = getSessionTimeoutMinutes();
  const expiresAt = Date.now() + timeoutMinutes * 60 * 1000;
  const payload: CustomSessionPayload = {
    ...params,
    exp: expiresAt,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return {
    token: `gg.${encoded}.${sig}`,
    expiresAt,
    timeoutMinutes,
  };
}

export function verifyAdminSessionToken(token: string): CustomSessionPayload | null {
  if (!token || !token.startsWith('gg.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as CustomSessionPayload;
    if (!decoded || typeof decoded.userId !== 'number' || typeof decoded.exp !== 'number') {
      return null;
    }
    if (Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

// Simple sliding-window rate limiter to protect username/password login against brute-force attempts
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;
const failedLoginBuckets = new Map<string, number[]>();

export function isLoginRateLimited(key: string): boolean {
  const now = Date.now();
  const attempts = (failedLoginBuckets.get(key) || []).filter((t) => now - t < LOGIN_WINDOW_MS);
  failedLoginBuckets.set(key, attempts);
  return attempts.length >= MAX_LOGIN_ATTEMPTS;
}

export function recordFailedLogin(key: string): void {
  const now = Date.now();
  const attempts = (failedLoginBuckets.get(key) || []).filter((t) => now - t < LOGIN_WINDOW_MS);
  attempts.push(now);
  failedLoginBuckets.set(key, attempts);
}

export function clearFailedLogins(key: string): void {
  failedLoginBuckets.delete(key);
}

export const ADMIN_SESSION_COOKIE_NAME = 'gg_admin_session';

export function getAdminSessionMaxAgeSeconds(): number {
  return Math.floor(getSessionTtlMs() / 1000);
}

export function parseCookieHeader(header: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      result[key] = rawVal;
    }
  }
  return result;
}

export function serializeAdminSessionCookie(token: string, maxAgeSeconds?: number): string {
  return [
    `${ADMIN_SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${maxAgeSeconds ?? getAdminSessionMaxAgeSeconds()}`,
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ].join('; ');
}

export function serializeClearAdminSessionCookie(): string {
  return [
    `${ADMIN_SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ].join('; ');
}

export function isCookieCsrfSafe(
  method: string,
  headers: {
    origin?: string;
    host?: string;
    xForwardedHost?: string;
    xRequestedWith?: string;
  }
): boolean {
  const upper = method.toUpperCase();
  if (upper === 'GET' || upper === 'HEAD' || upper === 'OPTIONS') {
    return true;
  }
  const hasCustomHeader = Boolean(headers.xRequestedWith && headers.xRequestedWith.trim().length > 0);
  const origin = headers.origin?.trim();
  const effectiveHost = (headers.xForwardedHost || headers.host || '').split(',')[0]?.trim().toLowerCase();

  if (origin && effectiveHost) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (originHost === effectiveHost) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
  return hasCustomHeader;
}
