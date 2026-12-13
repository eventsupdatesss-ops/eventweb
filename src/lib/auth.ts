// src/lib/auth.ts
// Signed Session Management for Vendor & Admin Portals (with Supabase Auth support)

import crypto from 'crypto';
import { cookies } from 'next/headers';

export type PortalRole = 'vendor' | 'organizer' | 'admin';

export interface SessionUser {
  userId: string;
  email: string;
  phone?: string;
  name: string;
  role: PortalRole;
  exp: number;
}

const COOKIE_NAME = 'eu_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'event-updates-dev-session-secret-2026'
  );
}

function signPayload(encoded: string): string {
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(encoded)
    .digest('base64url');
}

export function encodeSessionToken(user: Omit<SessionUser, 'exp'>): string {
  const payload: SessionUser = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function decodeSessionToken(token: string | undefined | null): SessionUser | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, providedSig] = token.split('.');
  if (!encoded || !providedSig) return null;

  const expectedSig = signPayload(encoded);
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionUser;
    if (!parsed.role || (!parsed.email && !parsed.phone) || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return decodeSessionToken(token);
}

export async function setSessionCookie(user: Omit<SessionUser, 'exp'>): Promise<void> {
  const cookieStore = await cookies();
  const token = encodeSessionToken(user);
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export const AUTHORIZED_ADMIN_EMAILS = [
  'events.updatesss@gmail.com',
  'sasvanthu.g.2006@gmail.com',
  'monigavs07@gmail.com',
] as const;

export function isAuthorizedAdminEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const envList = (process.env.ADMIN_ACCESS_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const envPrimary = (process.env.ADMIN_ACCESS_EMAIL || '').trim().toLowerCase();
  const allowed = new Set<string>([
    ...AUTHORIZED_ADMIN_EMAILS,
    ...envList,
    ...(envPrimary ? [envPrimary] : []),
  ]);
  return allowed.has(normalized);
}

export function getAdminCredentials() {
  return {
    email: (process.env.ADMIN_ACCESS_EMAIL || 'admin@event.updates').toLowerCase(),
    password: process.env.ADMIN_ACCESS_PASSWORD || 'eventupdates-admin',
  };
}

export function maskAadharNumber(aadhar: string): string {
  const digits = aadhar.replace(/\D/g, '');
  if (digits.length < 4) return 'XXXX-XXXX-XXXX';
  return `XXXX-XXXX-${digits.slice(-4)}`;
}

