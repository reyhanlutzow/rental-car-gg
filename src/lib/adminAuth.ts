import crypto from 'node:crypto';

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env['SESSION_SECRET'] || EPHEMERAL_SESSION_SECRET;
}

const SCRYPT_KEYLEN = 64;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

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

export function createAdminSessionToken(params: Omit<CustomSessionPayload, 'exp'>): string {
  const payload: CustomSessionPayload = {
    ...params,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `gg.${encoded}.${sig}`;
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
