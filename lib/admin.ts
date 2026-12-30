import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getSigningKey } from './security';

const COOKIE_NAME = 'safelink_admin_session';
const SESSION_SECONDS = 12 * 60 * 60;

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_USERNAME?.trim() && process.env.ADMIN_PASSWORD);
}

function safeEqual(a: string, b: string): boolean {
  const hash = (value: string) => crypto.createHash('sha256').update(value).digest();
  return crypto.timingSafeEqual(hash(a), hash(b));
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  if (!isAdminConfigured()) return false;
  const userOk = safeEqual(username.trim(), process.env.ADMIN_USERNAME!.trim());
  const passwordOk = safeEqual(password, process.env.ADMIN_PASSWORD!);
  return userOk && passwordOk;
}

/** The password is part of the key, so changing it signs out every session. */
function sign(payload: string): string {
  return crypto
    .createHmac('sha256', getSigningKey())
    .update(`admin:${process.env.ADMIN_PASSWORD}:${payload}`)
    .digest('base64url');
}

export function setAdminCookie(res: NextResponse): void {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  writeCookie(res, `${expires}.${sign(expires)}`, SESSION_SECONDS);
}

export function clearAdminCookie(res: NextResponse): void {
  writeCookie(res, '', 0);
}

function writeCookie(res: NextResponse, value: string, maxAge: number): void {
  res.cookies.set(COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  });
}

export async function isAdmin(): Promise<boolean> {
  if (!isAdminConfigured()) return false;
  const [expires, signature] = ((await cookies()).get(COOKIE_NAME)?.value || '').split('.');
  if (!expires || !signature || !safeEqual(signature, sign(expires))) return false;
  return Number(expires) > Date.now();
}

/** Runs an admin API handler only for a signed-in admin, and reports failures as JSON. */
export async function withAdmin(handler: () => Promise<NextResponse>): Promise<NextResponse> {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'আবার লগইন করুন।' }, { status: 401 });
  }
  try {
    const res = await handler();
    res.headers.set('Cache-Control', 'no-store');
    return res;
  } catch (err) {
    console.error('Admin API error:', err);
    return NextResponse.json({ error: 'সার্ভারে সমস্যা হয়েছে। পরিবর্তন সেভ হয়নি।' }, { status: 500 });
  }
}
