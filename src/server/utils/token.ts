import crypto from 'node:crypto';

export interface AccessTokenPayload {
  sub: number;
  uid: string;
  email: string;
  role: string;
  jti: string;
  iat: number;
  exp: number;
}

const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32);
const REVOKED_JTI = new Map<string, number>();

function getSigningKey(): Buffer | string {
  const configured = process.env['AUTH_TOKEN_SECRET']?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  return EPHEMERAL_FALLBACK_KEY;
}

function encodeBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function decodeBase64Url(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
}

export function signAccessToken(
  user: { id: number; uid: string; email: string; role: string },
  ttlSeconds = 60 * 60 * 24,
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = encodeBase64Url(JSON.stringify({ alg: 'HS256', typ: 'LMN' }));
  const payload: AccessTokenPayload = {
    sub: user.id,
    uid: user.uid,
    email: user.email,
    role: user.role,
    jti: crypto.randomUUID(),
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  const encodedPayload = encodeBase64Url(JSON.stringify(payload));
  const signingInput = `${header}.${encodedPayload}`;
  const signature = encodeBase64Url(
    crypto.createHmac('sha256', getSigningKey()).update(signingInput).digest(),
  );
  return `lmn.${signingInput}.${signature}`;
}

export function verifyAccessToken(token: string): AccessTokenPayload | null {
  if (!token || !token.startsWith('lmn.')) return null;
  const raw = token.slice('lmn.'.length);
  const parts = raw.split('.');
  if (parts.length !== 3) return null;

  const [header, encodedPayload, providedSig] = parts;
  if (!header || !encodedPayload || !providedSig) return null;

  const signingInput = `${header}.${encodedPayload}`;
  const expectedSig = encodeBase64Url(
    crypto.createHmac('sha256', getSigningKey()).update(signingInput).digest(),
  );

  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(decodeBase64Url(encodedPayload)) as AccessTokenPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload.sub || !payload.exp || payload.exp < nowSec) {
      return null;
    }
    const revokedUntil = REVOKED_JTI.get(payload.jti);
    if (revokedUntil && revokedUntil > nowSec) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function revokeAccessToken(token: string): void {
  const payload = verifyAccessToken(token);
  if (payload?.jti) {
    REVOKED_JTI.set(payload.jti, payload.exp);
    const nowSec = Math.floor(Date.now() / 1000);
    for (const [jti, exp] of REVOKED_JTI.entries()) {
      if (exp <= nowSec) REVOKED_JTI.delete(jti);
    }
  }
}
