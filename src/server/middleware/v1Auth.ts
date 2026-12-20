import type { NextFunction, Response } from 'express';
import { and, eq, isNull } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { permissions, rolePermissions, roles, users } from '../../db/schema.ts';
import { getOrCreateUser } from '../../db/users.ts';
import { adminAuth } from '../../lib/firebase-admin.ts';
import {
  type AuthRequest,
  type DbUserRecord,
  extractAuthToken,
} from '../../middleware/auth.ts';
import { verifyAccessToken } from '../utils/token.ts';

export interface V1AuthRequest extends AuthRequest {
  permissions?: string[];
  rawToken?: string;
}

async function resolveRolePermissions(roleCode: string): Promise<string[]> {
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

export async function requireV1Auth(
  req: V1AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = extractAuthToken(req);
  if (!token) {
    res.status(401).json({
      error: 'Autentikasi diperlukan. Silakan masuk terlebih dahulu.',
      code: 'UNAUTHORIZED',
    });
    return;
  }
  req.rawToken = token;

  try {
    let dbUser: DbUserRecord | undefined;

    if (token.startsWith('lmn.')) {
      const payload = verifyAccessToken(token);
      if (!payload) {
        res.status(401).json({
          error: 'Token sesi tidak valid atau kedaluwarsa.',
          code: 'UNAUTHORIZED',
        });
        return;
      }

      const [found] = await db
        .select()
        .from(users)
        .where(and(eq(users.id, payload.sub), isNull(users.deletedAt)))
        .limit(1);

      if (!found || !found.isActive) {
        res.status(401).json({
          error: 'Akun pengguna tidak aktif atau telah dihapus.',
          code: 'UNAUTHORIZED',
        });
        return;
      }
      dbUser = found;
    } else {
      const decoded = await adminAuth.verifyIdToken(token);
      req.user = decoded;
      const displayName =
        typeof decoded.name === 'string' && decoded.name.trim()
          ? decoded.name.trim()
          : (decoded.email ?? 'Pengguna LIMENA').split('@')[0];
      const resolved = await getOrCreateUser(
        decoded.uid,
        decoded.email ?? '',
        displayName,
      );
      if (!resolved.isActive || resolved.deletedAt) {
        res.status(401).json({
          error: 'Akun pengguna tidak aktif atau dinonaktifkan.',
          code: 'UNAUTHORIZED',
        });
        return;
      }
      dbUser = resolved;
    }

    req.dbUser = dbUser;
    req.permissions = await resolveRolePermissions(dbUser.role);
    next();
  } catch (err) {
    console.error('V1 auth error:', err);
    res.status(401).json({
      error: 'Sesi tidak valid atau kedaluwarsa. Silakan masuk kembali.',
      code: 'UNAUTHORIZED',
    });
  }
}

export function requireV1Role(allowedRoles: string[]) {
  return (req: V1AuthRequest, res: Response, next: NextFunction): void => {
    const role = req.dbUser?.role ?? 'USER';
    if (!allowedRoles.includes(role)) {
      res.status(403).json({
        error: 'Akses ditolak: peran Anda tidak memiliki izin untuk tindakan ini.',
        code: 'FORBIDDEN',
      });
      return;
    }
    next();
  };
}

export function requirePermission(permissionCode: string) {
  return (req: V1AuthRequest, res: Response, next: NextFunction): void => {
    const perms = req.permissions ?? [];
    if (!perms.includes(permissionCode)) {
      res.status(403).json({
        error: `Akses ditolak: peran "${req.dbUser?.role ?? 'USER'}" tidak memiliki hak akses "${permissionCode}".`,
        code: 'FORBIDDEN',
        requiredPermission: permissionCode,
      });
      return;
    }
    next();
  };
}
