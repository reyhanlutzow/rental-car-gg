import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq, count, or } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import {
  ADMIN_SESSION_COOKIE_NAME,
  getSessionTimeoutMinutes,
  isCookieCsrfSafe,
  parseCookieHeader,
  verifyAdminSessionToken,
} from '../lib/adminAuth.ts';
import {
  isAdministrator,
  isEditorOrAdministrator,
  normalizeRole,
  type AppRole,
} from '../lib/rbac.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  authMode?: 'firebase' | 'password';
  authSource?: 'bearer' | 'cookie';
  sessionExpiresAt?: number;
  dbUser?: {
    id: number;
    uid: string;
    email: string;
    username: string | null;
    name: string;
    role: AppRole;
    isActive: boolean;
  };
}

export const INITIAL_ADMINISTRATOR_EMAILS = new Set(
  [
    'reyhan.lutzow@gmail.com',
    ...(process.env['ADMINISTRATOR_EMAILS'] || process.env['SUPER_ADMIN_EMAILS'] || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  ]
);

const INITIAL_EDITOR_EMAILS = new Set(
  [
    ...(process.env['EDITOR_EMAILS'] || process.env['ADMIN_EMAILS'] || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  ]
);

export async function syncUserAndRole(decoded: DecodedIdToken) {
  const uid = decoded.uid;
  const email = (decoded.email || '').toLowerCase();
  const name = decoded.name || decoded.email || 'Pengguna';

  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      let role = normalizeRole(existing[0].role);
      if (INITIAL_ADMINISTRATOR_EMAILS.has(email)) {
        role = 'administrator';
      } else if (INITIAL_EDITOR_EMAILS.has(email) && role === 'viewer') {
        role = 'editor';
      }
      const [updated] = await db
        .update(users)
        .set({ email, name, role, lastLoginAt: new Date(), updatedAt: new Date() })
        .where(eq(users.uid, uid))
        .returning();
      return { ...updated, role: normalizeRole(updated.role) };
    }

    // Link pre-registered account invited by email before first Google sign-in.
    if (email) {
      const pendingUid = `pending:${email}`;
      const pending = await db.select().from(users).where(eq(users.uid, pendingUid)).limit(1);
      if (pending.length > 0) {
        const nextRole: AppRole = INITIAL_ADMINISTRATOR_EMAILS.has(email)
          ? 'administrator'
          : normalizeRole(pending[0].role);
        const [linked] = await db
          .update(users)
          .set({ uid, email, name, role: nextRole, lastLoginAt: new Date(), updatedAt: new Date() })
          .where(eq(users.id, pending[0].id))
          .returning();
        return { ...linked, role: normalizeRole(linked.role) };
      }
    }

    // Bootstrap first signed-in account as administrator if no administrator exists yet.
    const adminCountRows = await db
      .select({ value: count() })
      .from(users)
      .where(or(eq(users.role, 'administrator'), eq(users.role, 'super_admin')));
    const hasAdmin = Number(adminCountRows[0]?.value ?? 0) > 0;
    const assignedRole: AppRole =
      INITIAL_ADMINISTRATOR_EMAILS.has(email) || !hasAdmin
        ? 'administrator'
        : INITIAL_EDITOR_EMAILS.has(email)
        ? 'editor'
        : 'viewer';

    const [created] = await db
      .insert(users)
      .values({ uid, email, name, role: assignedRole, isActive: true, lastLoginAt: new Date() })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, name, lastLoginAt: new Date(), updatedAt: new Date() },
      })
      .returning();
    return { ...created, role: normalizeRole(created.role) };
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
    res.status(401).json({
      code: 'SESSION_MISSING',
      error: 'Sesi tidak ditemukan. Silakan masuk terlebih dahulu.',
    });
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

  // 1. Custom username/password admin session token (signed HMAC-SHA256 with session TTL)
  if (token.startsWith('gg.')) {
    const payload = verifyAdminSessionToken(token);
    if (!payload) {
      res.status(401).json({
        code: 'SESSION_EXPIRED',
        error: 'Sesi Anda telah berakhir. Silakan login kembali.',
      });
      return;
    }
    try {
      const rows = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);
      if (rows.length === 0) {
        res.status(401).json({
          code: 'ACCOUNT_NOT_FOUND',
          error: 'Akun tidak lagi terdaftar.',
        });
        return;
      }
      const dbRow = rows[0];
      if (dbRow.isActive === false) {
        res.status(403).json({
          code: 'ACCOUNT_INACTIVE',
          error: 'Akun Anda sedang dinonaktifkan oleh Administrator.',
        });
        return;
      }
      req.authMode = 'password';
      req.authSource = source;
      req.sessionExpiresAt = payload.exp;
      req.dbUser = {
        id: dbRow.id,
        uid: dbRow.uid,
        email: dbRow.email,
        username: dbRow.username,
        name: dbRow.name,
        role: normalizeRole(dbRow.role),
        isActive: dbRow.isActive,
      };
      next();
      return;
    } catch (error) {
      console.error('Password session lookup failed:', error);
      res.status(500).json({ error: 'Gagal memverifikasi sesi akun.' });
      return;
    }
  }

  // 2. Firebase ID token (optional Google Sign-In)
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.authMode = 'firebase';
    req.authSource = source;
    const synced = await syncUserAndRole(decoded);
    if (synced.isActive === false) {
      res.status(403).json({
        code: 'ACCOUNT_INACTIVE',
        error: 'Akun Anda sedang dinonaktifkan oleh Administrator.',
      });
      return;
    }
    const expMs = typeof decoded.exp === 'number' ? decoded.exp * 1000 : Date.now() + getSessionTimeoutMinutes() * 60 * 1000;
    req.sessionExpiresAt = expMs;
    req.dbUser = {
      id: synced.id,
      uid: synced.uid,
      email: synced.email,
      username: synced.username,
      name: synced.name,
      role: normalizeRole(synced.role),
      isActive: synced.isActive,
    };
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({
      code: 'SESSION_EXPIRED',
      error: 'Sesi tidak valid atau telah berakhir. Silakan login kembali.',
    });
  }
};

export function requireRole(allowedRoles: AppRole[], errorMessage?: string) {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    await requireAuth(req, res, () => {
      if (!req.dbUser || !allowedRoles.includes(req.dbUser.role)) {
        res.status(403).json({
          error:
            errorMessage ||
            'Akses ditolak. Peran akun Anda tidak memiliki izin untuk tindakan ini.',
        });
        return;
      }
      next();
    });
  };
}

/** Read-only access for Administrator, Editor, and Viewer */
export const requireAnyAdminMember = requireRole(
  ['administrator', 'editor', 'viewer'],
  'Akses ditolak. Akun Anda tidak memiliki akses ke Admin Dashboard.'
);

/** Content management access for Administrator and Editor */
export const requireEditorOrAdmin = requireRole(
  ['administrator', 'editor'],
  'Akses ditolak. Akun Viewer hanya memiliki izin baca-saja (read-only).'
);

/** Full administrative access strictly for Administrator */
export const requireAdministrator = requireRole(
  ['administrator'],
  'Akses ditolak. Fitur ini khusus untuk Administrator.'
);

export { isAdministrator, isEditorOrAdministrator };
