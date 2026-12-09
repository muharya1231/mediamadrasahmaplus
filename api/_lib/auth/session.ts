import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAdminClient } from '../supabase-admin';
import { readEnv } from '../env';
import type { AppEnv } from '../env';
import { isAdminAccountActive } from '../services/admin-account-service';
import { ApiError } from '../errors';

export const SESSION_COOKIE_NAME = 'mm_admin_session';
export const SESSION_TTL_SECONDS = 8 * 60 * 60;

export type AdminRole = 'super_admin' | 'admin';

export interface AdminIdentity {
  sub: string;
  role: AdminRole;
  sessionVersion: number;
}

export interface AdminSession {
  sub: string;
  role: AdminRole;
  sessionVersion: number;
  iat: number;
  exp: number;
  nonce: string;
}

export type SuperAdminSession = AdminSession & { role: 'super_admin' };

const ROOT_ADMIN_IDENTITY: AdminIdentity = {
  sub: 'root-admin',
  role: 'super_admin',
  sessionVersion: 0,
};

function sign(payload: string, secret: string): Buffer {
  return createHmac('sha256', secret).update(payload).digest();
}

export function createSessionToken(secret: string, nowSeconds?: number): string;
export function createSessionToken(
  secret: string,
  identity: AdminIdentity,
  nowSeconds?: number,
): string;
export function createSessionToken(
  secret: string,
  identityOrNow: AdminIdentity | number = ROOT_ADMIN_IDENTITY,
  nowSeconds = Math.floor(Date.now() / 1000),
): string {
  const identity = typeof identityOrNow === 'number' ? ROOT_ADMIN_IDENTITY : identityOrNow;
  const issuedAt = typeof identityOrNow === 'number' ? identityOrNow : nowSeconds;
  const session: AdminSession = {
    ...identity,
    iat: issuedAt,
    exp: issuedAt + SESSION_TTL_SECONDS,
    nonce: randomUUID(),
  };
  const encodedPayload = Buffer.from(JSON.stringify(session)).toString('base64url');
  const signature = sign(encodedPayload, secret).toString('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(
  token: string,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): AdminSession | null {
  const parts = token.split('.');
  if (parts.length !== 2 || !/^[A-Za-z0-9_-]+$/.test(parts[0]) || !/^[A-Za-z0-9_-]+$/.test(parts[1])) {
    return null;
  }

  const expected = sign(parts[0], secret);
  const supplied = Buffer.from(parts[1], 'base64url');
  if (supplied.byteLength !== expected.byteLength || !timingSafeEqual(supplied, expected)) {
    return null;
  }

  try {
    const payload: unknown = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    if (!payload || typeof payload !== 'object') return null;
    const session = payload as Partial<AdminSession>;
    if (
      typeof session.sub !== 'string' ||
      !(
        (session.role === 'super_admin' &&
          session.sub === 'root-admin' &&
          session.sessionVersion === 0) ||
        (session.role === 'admin' &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            session.sub,
          ) &&
          Number.isInteger(session.sessionVersion) &&
          (session.sessionVersion as number) > 0)
      ) ||
      !Number.isInteger(session.iat) ||
      !Number.isInteger(session.exp) ||
      typeof session.nonce !== 'string' ||
      session.nonce.length > 100 ||
      (session.iat as number) > nowSeconds + 60 ||
      (session.exp as number) <= nowSeconds ||
      (session.exp as number) <= (session.iat as number) ||
      (session.exp as number) - (session.iat as number) > SESSION_TTL_SECONDS
    ) {
      return null;
    }
    return session as AdminSession;
  } catch {
    return null;
  }
}

function readCookie(req: VercelRequest): string | null {
  const header = req.headers.cookie;
  if (typeof header !== 'string') return null;
  for (const pair of header.split(';')) {
    const separator = pair.indexOf('=');
    if (separator < 0 || pair.slice(0, separator).trim() !== SESSION_COOKIE_NAME) continue;
    return pair.slice(separator + 1).trim() || null;
  }
  return null;
}

export function setSessionCookie(res: VercelResponse, token: string, isProduction: boolean): void {
  const secure = isProduction ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_SECONDS}${secure}`,
  );
}

export function clearSessionCookie(res: VercelResponse, isProduction: boolean): void {
  const secure = isProduction ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`,
  );
}

export async function requireAdmin(
  req: VercelRequest,
  env: AppEnv = readEnv(),
): Promise<AdminSession> {
  const token = readCookie(req);
  if (!token) throw new ApiError(401, 'unauthenticated', 'Authentication required.');
  const session = verifySessionToken(token, env.sessionSecret);
  if (!session) throw new ApiError(401, 'unauthenticated', 'Authentication required.');
  if (session.role === 'admin') {
    const { data, error } = await getAdminClient()
      .from('admin_accounts')
      .select('is_active, session_version')
      .eq('id', session.sub)
      .maybeSingle();
    if (error) {
      throw new ApiError(
        503,
        'admin_auth_unavailable',
        'Admin authentication is temporarily unavailable.',
      );
    }
    if (!isAdminAccountActive(data, session.sessionVersion)) {
      throw new ApiError(401, 'unauthenticated', 'Authentication required.');
    }
  }
  return session;
}

export function assertSuperAdmin(session: AdminSession): SuperAdminSession {
  if (session.role !== 'super_admin') {
    throw new ApiError(403, 'forbidden', 'Super administrator access required.');
  }
  return { ...session, role: 'super_admin' };
}

export async function requireSuperAdmin(
  req: VercelRequest,
  env: AppEnv = readEnv(),
): Promise<SuperAdminSession> {
  return assertSuperAdmin(await requireAdmin(req, env));
}
