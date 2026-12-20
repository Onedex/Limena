import crypto from 'node:crypto';
import type { Request } from 'express';
import { and, eq, isNull } from 'drizzle-orm';
import { getServerConfig } from '../../config/env.ts';
import { db } from '../../db/index.ts';
import { users } from '../../db/schema.ts';
import { ensureSeeded } from '../../db/seed.ts';
import { AppError, UnauthorizedError } from '../../lib/errors.ts';
import { recordAuditLog } from '../middleware/security.ts';
import { hashPassword, verifyPassword } from '../utils/password.ts';
import { revokeAccessToken, signAccessToken } from '../utils/token.ts';

export function sanitizePublicUser(user: typeof users.$inferSelect) {
  return {
    id: user.id,
    uuid: user.uuid,
    uid: user.uid,
    email: user.email,
    name: user.name,
    role: user.role,
    phone: user.phone,
    bio: user.bio,
    bankAccount: user.bankAccount,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function registerLocalUser(
  input: {
    email: string;
    password: string;
    name: string;
    phone?: string | null;
  },
  req?: Request,
) {
  await ensureSeeded();
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await db
    .select()
    .from(users)
    .where(and(eq(users.email, normalizedEmail), isNull(users.deletedAt)))
    .limit(1);

  if (existing[0]) {
    throw new AppError(
      'Alamat email ini sudah terdaftar. Silakan masuk menggunakan kata sandi Anda.',
      409,
      'EMAIL_ALREADY_EXISTS',
    );
  }

  const passwordHash = await hashPassword(input.password);
  const config = getServerConfig();
  const role = normalizedEmail === config.primaryAdminEmail ? 'ADMIN' : 'USER';
  const uid = `local-${crypto.randomUUID()}`;

  const [created] = await db
    .insert(users)
    .values({
      uid,
      email: normalizedEmail,
      name: input.name.trim(),
      phone: input.phone?.trim() || null,
      passwordHash,
      role,
      isActive: true,
    })
    .returning();

  const token = signAccessToken(created);

  await recordAuditLog({
    actorUserId: created.id,
    action: 'AUTH_REGISTER',
    entityType: 'USER',
    entityId: created.id,
    req,
    metadata: { email: created.email, role: created.role },
  });

  return {
    token,
    tokenType: 'Bearer',
    user: sanitizePublicUser(created),
  };
}

export async function loginLocalUser(
  input: { email: string; password: string },
  req?: Request,
) {
  await ensureSeeded();
  const normalizedEmail = input.email.trim().toLowerCase();
  const [found] = await db
    .select()
    .from(users)
    .where(and(eq(users.email, normalizedEmail), isNull(users.deletedAt)))
    .limit(1);

  if (!found || !found.passwordHash) {
    throw new UnauthorizedError('Email atau kata sandi tidak sesuai.');
  }

  if (!found.isActive) {
    throw new AppError('Akun pengguna dinonaktifkan.', 403, 'ACCOUNT_DISABLED');
  }

  const valid = await verifyPassword(input.password, found.passwordHash);
  if (!valid) {
    throw new UnauthorizedError('Email atau kata sandi tidak sesuai.');
  }

  const token = signAccessToken(found);

  await recordAuditLog({
    actorUserId: found.id,
    action: 'AUTH_LOGIN',
    entityType: 'USER',
    entityId: found.id,
    req,
    metadata: { email: found.email },
  });

  return {
    token,
    tokenType: 'Bearer',
    user: sanitizePublicUser(found),
  };
}

export async function logoutLocalSession(
  rawToken: string | undefined,
  actorUserId: number,
  req?: Request,
): Promise<void> {
  if (rawToken?.startsWith('lmn.')) {
    revokeAccessToken(rawToken);
  }
  await recordAuditLog({
    actorUserId,
    action: 'AUTH_LOGOUT',
    entityType: 'USER',
    entityId: actorUserId,
    req,
  });
}
