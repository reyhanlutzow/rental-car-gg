import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq, count, or } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import {
  ADMIN_SESSION_COOKIE_NAME,
  isCookieCsrfSafe,
  parseCookieHeader,
  verifyAdminSessionToken,
} from '../lib/adminAuth.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  authMode?: 'firebase' | 'password';
  authSource?: 'bearer' | 'cookie';
  dbUser?: {
    id: number;
    uid: string;
    email: string;
    username: string | null;
    name: string;
    role: string;
  };
}

export const SUPER_ADMIN_EMAILS = new Set(
  [
    'reyhan.lutzow@gmail.com',
    ...(process.env['SUPER_ADMIN_EMAILS'] || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  ]
);

const INITIAL_ADMIN_EMAILS = new Set(
  [
    ...SUPER_ADMIN_EMAILS,
    ...(process.env['ADMIN_EMAILS'] || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  ]
);

export function isAdminRole(role: string | undefined | null): boolean {
  return role === 'admin' || role === 'super_admin';
}

export function isSuperAdminRole(role: string | undefined | null): boolean {
  return role === 'super_admin';
}

export async function syncUserAndRole(decoded: DecodedIdToken) {
  const uid = decoded.uid;
  const email = (decoded.email || '').toLowerCase();
  const name = decoded.name || decoded.email || 'Admin';

  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      let role = existing[0].role;
      if (SUPER_ADMIN_EMAILS.has(email)) {
        role = 'super_admin';
      } else if (INITIAL_ADMIN_EMAILS.has(email) && !isAdminRole(role)) {
        role = 'admin';
      }
      const [updated] = await db
        .update(users)
        .set({ email, name, role, updatedAt: new Date() })
        .where(eq(users.uid, uid))
        .returning();
      return updated;
    }

    // Link pre-registered admin/viewer account invited by email before first Google sign-in.
    if (email) {
      const pendingUid = `pending:${email}`;
      const pending = await db.select().from(users).where(eq(users.uid, pendingUid)).limit(1);
      if (pending.length > 0) {
        const nextRole = SUPER_ADMIN_EMAILS.has(email)
          ? 'super_admin'
          : INITIAL_ADMIN_EMAILS.has(email)
          ? 'admin'
          : pending[0].role;
        const [linked] = await db
          .update(users)
          .set({ uid, email, name, role: nextRole, updatedAt: new Date() })
          .where(eq(users.id, pending[0].id))
          .returning();
        return linked;
      }
    }

    // Check if there are any existing admins; if not, bootstrap the first signed-in user as super_admin.
    const adminCountRows = await db
      .select({ value: count() })
      .from(users)
      .where(or(eq(users.role, 'super_admin'), eq(users.role, 'admin')));
    const hasAdmin = Number(adminCountRows[0]?.value ?? 0) > 0;
    const assignedRole =
      SUPER_ADMIN_EMAILS.has(email) || !hasAdmin
        ? 'super_admin'
        : INITIAL_ADMIN_EMAILS.has(email)
        ? 'admin'
        : 'viewer';

    const [created] = await db
      .insert(users)
      .values({ uid, email, name, role: assignedRole })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, name, updatedAt: new Date() },
      })
      .returning();
    return created;
  } catch (error) {
    console.error('Database user sync failed:', error);
    throw new Error('Gagal memverifikasi akun pengguna.', { cause: error });
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  let token = '';
  let source: 'bearer' | 'cookie' = 'bearer';

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice('Bearer '.length).trim();
    source = 'bearer';
  } else {
    const cookies = parseCookieHeader(req.headers.cookie);
    if (cookies[ADMIN_SESSION_COOKIE_NAME]) {
      token = cookies[ADMIN_SESSION_COOKIE_NAME];
      source = 'cookie';
    }
  }

  if (!token) {
    res.status(401).json({ error: 'Sesi tidak ditemukan. Silakan masuk terlebih dahulu.' });
    return;
  }

  if (source === 'cookie') {
    const csrfOk = isCookieCsrfSafe(req.method, {
      origin: typeof req.headers.origin === 'string' ? req.headers.origin : undefined,
      host: typeof req.headers.host === 'string' ? req.headers.host : undefined,
      xForwardedHost:
        typeof req.headers['x-forwarded-host'] === 'string'
          ? req.headers['x-forwarded-host']
          : undefined,
      xRequestedWith:
        typeof req.headers['x-requested-with'] === 'string'
          ? req.headers['x-requested-with']
          : undefined,
    });
    if (!csrfOk) {
      res.status(403).json({ error: 'Permintaan lintas sumber ditolak.' });
      return;
    }
  }

  // 1. Custom username/password admin session token (signed HMAC-SHA256)
  if (token.startsWith('gg.')) {
    const payload = verifyAdminSessionToken(token);
    if (!payload) {
      res.status(401).json({ error: 'Sesi login username sudah berakhir. Silakan masuk kembali.' });
      return;
    }
    try {
      const rows = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);
      if (rows.length === 0) {
        res.status(401).json({ error: 'Akun admin tidak lagi terdaftar.' });
        return;
      }
      req.authMode = 'password';
      req.authSource = source;
      req.dbUser = rows[0];
      next();
      return;
    } catch (error) {
      console.error('Password session lookup failed:', error);
      res.status(500).json({ error: 'Gagal memverifikasi sesi akun.' });
      return;
    }
  }

  // 2. Firebase ID token (Google Sign-In for Super Admin / email admins)
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.authMode = 'firebase';
    req.authSource = source;
    req.dbUser = await syncUserAndRole(decoded);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Sesi tidak valid atau telah berakhir. Silakan masuk kembali.' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    if (!req.dbUser || !isAdminRole(req.dbUser.role)) {
      res.status(403).json({
        error: 'Akses ditolak. Akun Anda tidak memiliki hak akses Administrator.',
      });
      return;
    }
    next();
  });
};

export const requireSuperAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    if (!req.dbUser || !isSuperAdminRole(req.dbUser.role)) {
      res.status(403).json({
        error: 'Akses khusus Super Admin. Tindakan ini hanya dapat dilakukan oleh Super Admin.',
      });
      return;
    }
    next();
  });
};
