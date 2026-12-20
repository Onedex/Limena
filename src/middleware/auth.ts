import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { and, eq, isNull } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  permissions,
  rolePermissions,
  roles,
  users,
} from '../db/schema.ts';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateUser } from '../db/users.ts';
import { verifyAccessToken } from '../server/utils/token.ts';

export interface DbUserRecord {
  id: number;
  uid: string;
  email: string;
  name: string;
  role: string;
  phone: string | null;
  bio: string | null;
  bankAccount: string | null;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUserRecord;
  permissions?: string[];
}

export async function resolveUserPermissionsByRole(
  roleCode: string,
): Promise<string[]> {
  try {
    const rows = await db
      .select({ code: permissions.code })
      .from(rolePermissions)
      .innerJoin(roles, eq(rolePermissions.roleId, roles.id))
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(eq(roles.code, roleCode));
    return rows.map((r) => r.code);
  } catch {
    return [];
  }
}

export function extractAuthToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice('Bearer '.length).trim();
    if (bearer) return bearer;
  }

  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const parts = cookieHeader.split(';');
    for (const part of parts) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const name = part.slice(0, idx).trim();
      if (name === 'limena_session') {
        try {
          return decodeURIComponent(part.slice(idx + 1).trim());
        } catch {
          return part.slice(idx + 1).trim();
        }
      }
    }
  }
  return null;
}

async function resolveDbUserFromToken(token: string): Promise<{
  dbUser: DbUserRecord;
  firebaseDecoded?: DecodedIdToken;
} | null> {
  if (token.startsWith('lmn.')) {
    const payload = verifyAccessToken(token);
    if (!payload) return null;
    const [found] = await db
      .select()
      .from(users)
      .where(and(eq(users.id, payload.sub), isNull(users.deletedAt)))
      .limit(1);

    if (!found || !found.isActive) return null;
    return { dbUser: found };
  }

  const decoded = await adminAuth.verifyIdToken(token);
  const displayName =
    typeof decoded.name === 'string' && decoded.name.trim()
      ? decoded.name.trim()
      : (decoded.email ?? 'Pengguna LIMENA').split('@')[0];
  const dbUser = await getOrCreateUser(
    decoded.uid,
    decoded.email ?? '',
    displayName,
  );
  return { dbUser, firebaseDecoded: decoded };
}

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const token = extractAuthToken(req);
  if (!token) {
    next();
    return;
  }
  try {
    const resolved = await resolveDbUserFromToken(token);
    if (resolved) {
      req.dbUser = resolved.dbUser;
      req.user = resolved.firebaseDecoded;
      req.permissions = await resolveUserPermissionsByRole(resolved.dbUser.role);
    }
  } catch {
    // Ignore invalid/expired token on optional session check
  }
  next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const token = extractAuthToken(req);
  if (!token) {
    res.status(401).json({ error: 'Akses ditolak: Token autentikasi tidak ditemukan.' });
    return;
  }

  try {
    const resolved = await resolveDbUserFromToken(token);
    if (!resolved) {
      res.status(401).json({ error: 'Sesi tidak valid atau kedaluwarsa. Silakan masuk kembali.' });
      return;
    }
    req.dbUser = resolved.dbUser;
    req.user = resolved.firebaseDecoded;
    req.permissions = await resolveUserPermissionsByRole(resolved.dbUser.role);
    next();
  } catch (error) {
    console.error('Error verifying auth token:', error);
    res.status(401).json({ error: 'Sesi tidak valid atau kedaluwarsa. Silakan masuk kembali.' });
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const role = req.dbUser?.role ?? 'USER';
    if (!allowedRoles.includes(role)) {
      res.status(403).json({
        error: 'Akses terbatas: Anda tidak memiliki hak akses untuk tindakan ini.',
      });
      return;
    }
    next();
  };
};

export const requirePermission = (permissionCode: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const perms = req.permissions ?? [];
    if (!perms.includes(permissionCode)) {
      res.status(403).json({
        error: `Akses ditolak: peran "${req.dbUser?.role ?? 'USER'}" tidak memiliki izin "${permissionCode}".`,
        code: 'FORBIDDEN_PERMISSION',
        requiredPermission: permissionCode,
      });
      return;
    }
    next();
  };
};

export const requireAnyAdminPermission = () => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const perms = req.permissions ?? [];
    if (perms.length === 0) {
      res.status(403).json({
        error: 'Akses ditolak: akun Anda belum memiliki izin operasional admin.',
        code: 'FORBIDDEN_ADMIN',
      });
      return;
    }
    next();
  };
};
