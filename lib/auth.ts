import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { del, get, list, put } from '@vercel/blob';
import { getSigningKey } from './security';

export const SESSION_COOKIE_NAME = 'safelink_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_OTP_ATTEMPTS = 5;

export interface AuthUser {
  id: string;
  name: string;
  email?: string;
  username?: string;
  phone?: string;
  authProvider?: 'local' | 'google';
  hasPassword?: boolean;
  createdAt: string;
  lastLoginAt?: string;
  lastTargetUrl?: string;
  signupDevice?: 'Mobile' | 'Desktop';
  signupCountry?: string;
}

interface StoredUserRecord extends AuthUser {
  passwordHash?: string;
  recoveryCodeHash?: string;
  blobPath?: string;
}

interface OtpChallengeRecord {
  email: string;
  purpose: 'login' | 'reset';
  codeHash: string;
  expiresAt: number;
  attempts: number;
}

const memoryUsers = new Map<string, StoredUserRecord>();
const memoryIndexes = new Map<string, string>();
const memoryOtps = new Map<string, OtpChallengeRecord>();

const isBlobConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

// --- Normalizers & Validators ---

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase().replace(/^@+/, '');
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9_.-]{3,30}$/.test(normalizeUsername(username));
}

export function normalizePhone(phone: string): string {
  const cleaned = phone.trim().replace(/[\s()-]/g, '');
  if (cleaned.startsWith('00')) {
    return '+' + cleaned.slice(2);
  }
  return cleaned;
}

export function isValidPhone(phone: string): boolean {
  return /^\+?[0-9]{7,16}$/.test(normalizePhone(phone));
}

function normalizeRecoveryCode(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function userBlobPathById(id: string): string {
  return `users/${id}.json`;
}

function legacyUserBlobPathByEmail(email: string): string {
  return `users/${sha256(normalizeEmail(email))}.json`;
}

function indexBlobPath(kind: 'email' | 'username' | 'phone', normalizedValue: string): string {
  return `user-index/${kind}/${sha256(normalizedValue)}.json`;
}

function otpBlobPath(email: string, purpose: 'login' | 'reset'): string {
  return `otp/${purpose}-${sha256(normalizeEmail(email))}.json`;
}

function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(secret: string, storedHash?: string): boolean {
  if (!storedHash) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(secret, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function generateBackupRecoveryCode(): string {
  const raw = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `SL-${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}

function toPublicUser(record: StoredUserRecord): AuthUser {
  const { passwordHash, recoveryCodeHash: _r, blobPath: _b, ...rest } = record;
  return {
    ...rest,
    hasPassword: Boolean(passwordHash),
  };
}

// --- Blob JSON helpers ---

async function getBlobJson<T>(path: string): Promise<T | null> {
  if (!isBlobConfigured()) return null;
  try {
    const res = await get(path, { access: 'private', useCache: false });
    if (res && res.statusCode === 200) {
      const text = await new Response(res.stream).text();
      return JSON.parse(text) as T;
    }
  } catch {
    return null;
  }
  return null;
}

async function putBlobJson(path: string, data: unknown): Promise<void> {
  if (!isBlobConfigured()) return;
  await put(path, JSON.stringify(data), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
  });
}

async function deleteBlobQuietly(path: string): Promise<void> {
  if (!isBlobConfigured()) return;
  try {
    await del(path);
  } catch {
    // ignore missing blob
  }
}

async function readIndexPointer(kind: 'email' | 'username' | 'phone', normalizedValue: string): Promise<string | null> {
  const key = indexBlobPath(kind, normalizedValue);
  if (isBlobConfigured()) {
    const idx = await getBlobJson<{ path?: string }>(key);
    return idx?.path || null;
  }
  return memoryIndexes.get(key) || null;
}

async function writeIndexPointer(
  kind: 'email' | 'username' | 'phone',
  normalizedValue: string,
  userPath: string
): Promise<void> {
  const key = indexBlobPath(kind, normalizedValue);
  if (isBlobConfigured()) {
    await putBlobJson(key, { path: userPath });
  } else {
    memoryIndexes.set(key, userPath);
  }
}

async function deleteIndexPointer(kind: 'email' | 'username' | 'phone', normalizedValue: string): Promise<void> {
  const key = indexBlobPath(kind, normalizedValue);
  if (isBlobConfigured()) {
    await deleteBlobQuietly(key);
  } else {
    memoryIndexes.delete(key);
  }
}

async function readUserByPath(path: string): Promise<StoredUserRecord | null> {
  if (isBlobConfigured()) {
    const record = await getBlobJson<StoredUserRecord>(path);
    return record ? { ...record, blobPath: path } : null;
  }
  const record = memoryUsers.get(path);
  return record ? { ...record, blobPath: path } : null;
}

async function writeUserRecord(record: StoredUserRecord): Promise<void> {
  const path = record.blobPath || userBlobPathById(record.id);
  const stored: StoredUserRecord = { ...record };
  delete stored.blobPath;

  if (isBlobConfigured()) {
    await putBlobJson(path, stored);
  } else {
    memoryUsers.set(path, stored);
  }

  const writes: Promise<void>[] = [];
  if (stored.email) writes.push(writeIndexPointer('email', normalizeEmail(stored.email), path));
  if (stored.username) writes.push(writeIndexPointer('username', normalizeUsername(stored.username), path));
  if (stored.phone) writes.push(writeIndexPointer('phone', normalizePhone(stored.phone), path));
  await Promise.all(writes);
}

async function findUserByKind(
  kind: 'email' | 'username' | 'phone',
  rawValue: string
): Promise<StoredUserRecord | null> {
  const normalized =
    kind === 'email'
      ? normalizeEmail(rawValue)
      : kind === 'username'
        ? normalizeUsername(rawValue)
        : normalizePhone(rawValue);
  if (!normalized) return null;

  const indexedPath = await readIndexPointer(kind, normalized);
  if (indexedPath) {
    const rec = await readUserByPath(indexedPath);
    if (rec) return rec;
  }

  // Backward compatibility for pre-index users stored by email hash
  if (kind === 'email') {
    const legacy = await readUserByPath(legacyUserBlobPathByEmail(normalized));
    if (legacy) return legacy;
  }

  // Scan fallback if an unindexed record matches
  const all = await readAllStoredUsers();
  const match = all.find((u) => {
    if (kind === 'email' && u.email) return normalizeEmail(u.email) === normalized;
    if (kind === 'username' && u.username) return normalizeUsername(u.username) === normalized;
    if (kind === 'phone' && u.phone) return normalizePhone(u.phone) === normalized;
    return false;
  });
  return match || null;
}

export async function findUserByIdentifier(identifier: string): Promise<StoredUserRecord | null> {
  const trimmed = identifier.trim();
  if (!trimmed) return null;

  if (trimmed.includes('@') && !trimmed.startsWith('@')) {
    return findUserByKind('email', trimmed);
  }
  if (isValidPhone(trimmed)) {
    const byPhone = await findUserByKind('phone', trimmed);
    if (byPhone) return byPhone;
  }
  return findUserByKind('username', trimmed);
}

async function findUserById(userId: string): Promise<StoredUserRecord | null> {
  if (!userId) return null;
  const direct = await readUserByPath(userBlobPathById(userId));
  if (direct) return direct;
  const all = await readAllStoredUsers();
  return all.find((u) => u.id === userId) || null;
}

async function readAllStoredUsers(): Promise<StoredUserRecord[]> {
  if (isBlobConfigured()) {
    try {
      const res = await list({ prefix: 'users/', limit: 500 });
      const items = await Promise.all(
        res.blobs.map((b) => readUserByPath(b.pathname))
      );
      return items.filter((u): u is StoredUserRecord => u !== null);
    } catch {
      return [];
    }
  }
  return Array.from(memoryUsers.entries()).map(([path, rec]) => ({ ...rec, blobPath: path }));
}

// --- Public Auth Operations ---

export interface RegisterUserInput {
  name: string;
  email?: string;
  username?: string;
  phone?: string;
  password: string;
  meta?: { device?: 'Mobile' | 'Desktop'; country?: string };
}

export async function registerUser(
  input: RegisterUserInput
): Promise<{ user: AuthUser; recoveryCode: string }> {
  const email = input.email ? normalizeEmail(input.email) : undefined;
  const username = input.username ? normalizeUsername(input.username) : undefined;
  const phone = input.phone ? normalizePhone(input.phone) : undefined;

  if (!email && !username && !phone) {
    throw new Error('MISSING_IDENTIFIER');
  }

  if (email) {
    const existingEmail = await findUserByKind('email', email);
    if (existingEmail) throw new Error('USER_EMAIL_EXISTS');
  }
  if (username) {
    if (!isValidUsername(username)) throw new Error('INVALID_USERNAME');
    const existingUsername = await findUserByKind('username', username);
    if (existingUsername) throw new Error('USERNAME_EXISTS');
  }
  if (phone) {
    if (!isValidPhone(phone)) throw new Error('INVALID_PHONE');
    const existingPhone = await findUserByKind('phone', phone);
    if (existingPhone) throw new Error('PHONE_EXISTS');
  }

  const now = new Date().toISOString();
  const id = crypto.randomBytes(8).toString('hex');
  const recoveryCode = generateBackupRecoveryCode();

  const record: StoredUserRecord = {
    id,
    name: input.name.trim(),
    ...(email ? { email } : {}),
    ...(username ? { username } : {}),
    ...(phone ? { phone } : {}),
    authProvider: 'local',
    passwordHash: hashSecret(input.password),
    recoveryCodeHash: hashSecret(normalizeRecoveryCode(recoveryCode)),
    createdAt: now,
    lastLoginAt: now,
    signupDevice: input.meta?.device,
    signupCountry: input.meta?.country,
    blobPath: userBlobPathById(id),
  };

  await writeUserRecord(record);
  return { user: toPublicUser(record), recoveryCode };
}

export async function authenticateUser(
  identifier: string,
  password: string
): Promise<AuthUser | null> {
  const record = await findUserByIdentifier(identifier);
  if (!record || !record.passwordHash || !verifySecret(password, record.passwordHash)) {
    return null;
  }
  record.lastLoginAt = new Date().toISOString();
  await writeUserRecord(record).catch(() => {});
  return toPublicUser(record);
}

export async function signInOrCreateGoogleUser(input: {
  email: string;
  name: string;
  device?: 'Mobile' | 'Desktop';
  country?: string;
}): Promise<AuthUser> {
  const normalizedEmail = normalizeEmail(input.email);
  const existing = await findUserByKind('email', normalizedEmail);
  const now = new Date().toISOString();

  if (existing) {
    existing.lastLoginAt = now;
    if (!existing.name && input.name) existing.name = input.name.trim();
    await writeUserRecord(existing).catch(() => {});
    return toPublicUser(existing);
  }

  const id = crypto.randomBytes(8).toString('hex');
  const record: StoredUserRecord = {
    id,
    name: input.name.trim() || normalizedEmail.split('@')[0],
    email: normalizedEmail,
    authProvider: 'google',
    createdAt: now,
    lastLoginAt: now,
    signupDevice: input.device,
    signupCountry: input.country,
    blobPath: userBlobPathById(id),
  };

  await writeUserRecord(record);
  return toPublicUser(record);
}

export async function updateUserProfile(
  userId: string,
  updates: { name?: string; email?: string; username?: string; phone?: string }
): Promise<AuthUser> {
  const record = await findUserById(userId);
  if (!record) throw new Error('USER_NOT_FOUND');

  const nextName = updates.name !== undefined ? updates.name.trim() : record.name;
  const nextEmail =
    updates.email !== undefined
      ? updates.email.trim()
        ? normalizeEmail(updates.email)
        : undefined
      : record.email;
  const nextUsername =
    updates.username !== undefined
      ? updates.username.trim()
        ? normalizeUsername(updates.username)
        : undefined
      : record.username;
  const nextPhone =
    updates.phone !== undefined
      ? updates.phone.trim()
        ? normalizePhone(updates.phone)
        : undefined
      : record.phone;

  if (!nextEmail && !nextUsername && !nextPhone) {
    throw new Error('MISSING_IDENTIFIER');
  }

  if (nextEmail && nextEmail !== (record.email ? normalizeEmail(record.email) : undefined)) {
    const conflict = await findUserByKind('email', nextEmail);
    if (conflict && conflict.id !== record.id) throw new Error('USER_EMAIL_EXISTS');
  }

  if (nextUsername) {
    if (!isValidUsername(nextUsername)) throw new Error('INVALID_USERNAME');
    if (nextUsername !== (record.username ? normalizeUsername(record.username) : undefined)) {
      const conflict = await findUserByKind('username', nextUsername);
      if (conflict && conflict.id !== record.id) throw new Error('USERNAME_EXISTS');
    }
  }

  if (nextPhone) {
    if (!isValidPhone(nextPhone)) throw new Error('INVALID_PHONE');
    if (nextPhone !== (record.phone ? normalizePhone(record.phone) : undefined)) {
      const conflict = await findUserByKind('phone', nextPhone);
      if (conflict && conflict.id !== record.id) throw new Error('PHONE_EXISTS');
    }
  }

  // Delete obsolete index pointers if identifiers changed or cleared
  if (record.email && normalizeEmail(record.email) !== nextEmail) {
    await deleteIndexPointer('email', normalizeEmail(record.email));
  }
  if (record.username && normalizeUsername(record.username) !== nextUsername) {
    await deleteIndexPointer('username', normalizeUsername(record.username));
  }
  if (record.phone && normalizePhone(record.phone) !== nextPhone) {
    await deleteIndexPointer('phone', normalizePhone(record.phone));
  }

  record.name = nextName;
  record.email = nextEmail;
  record.username = nextUsername;
  record.phone = nextPhone;

  await writeUserRecord(record);
  return toPublicUser(record);
}

export async function changeUserPassword(
  userId: string,
  currentPassword: string | undefined,
  newPassword: string
): Promise<void> {
  const record = await findUserById(userId);
  if (!record) throw new Error('USER_NOT_FOUND');

  if (record.passwordHash) {
    if (!currentPassword || !verifySecret(currentPassword, record.passwordHash)) {
      throw new Error('INVALID_CURRENT_PASSWORD');
    }
  }

  record.passwordHash = hashSecret(newPassword);
  await writeUserRecord(record);
}

export async function regenerateRecoveryCode(userId: string): Promise<string> {
  const record = await findUserById(userId);
  if (!record) throw new Error('USER_NOT_FOUND');

  const recoveryCode = generateBackupRecoveryCode();
  record.recoveryCodeHash = hashSecret(normalizeRecoveryCode(recoveryCode));
  await writeUserRecord(record);
  return recoveryCode;
}

export async function resetPasswordWithRecoveryCode(
  identifier: string,
  recoveryCode: string,
  newPassword: string
): Promise<{ user: AuthUser; newRecoveryCode: string }> {
  const record = await findUserByIdentifier(identifier);
  if (!record || !record.recoveryCodeHash) {
    throw new Error('INVALID_RECOVERY');
  }

  const normalizedCode = normalizeRecoveryCode(recoveryCode);
  if (!normalizedCode || !verifySecret(normalizedCode, record.recoveryCodeHash)) {
    throw new Error('INVALID_RECOVERY');
  }

  const newRecoveryCode = generateBackupRecoveryCode();
  record.passwordHash = hashSecret(newPassword);
  record.recoveryCodeHash = hashSecret(normalizeRecoveryCode(newRecoveryCode));
  record.lastLoginAt = new Date().toISOString();
  await writeUserRecord(record);

  return { user: toPublicUser(record), newRecoveryCode };
}

// --- Email OTP Challenges (Vercel Blob) ---

export async function createEmailOtpChallenge(
  email: string,
  purpose: 'login' | 'reset'
): Promise<string> {
  const normalized = normalizeEmail(email);
  if (purpose === 'reset') {
    const existing = await findUserByKind('email', normalized);
    if (!existing) throw new Error('USER_NOT_FOUND');
  }

  const code = String(crypto.randomInt(100000, 999999));
  const challenge: OtpChallengeRecord = {
    email: normalized,
    purpose,
    codeHash: hashSecret(code),
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
  };

  const path = otpBlobPath(normalized, purpose);
  if (isBlobConfigured()) {
    await putBlobJson(path, challenge);
  } else {
    memoryOtps.set(path, challenge);
  }
  return code;
}

export async function verifyEmailOtpChallenge(
  email: string,
  code: string,
  purpose: 'login' | 'reset'
): Promise<boolean> {
  const normalized = normalizeEmail(email);
  const path = otpBlobPath(normalized, purpose);
  const challenge = isBlobConfigured()
    ? await getBlobJson<OtpChallengeRecord>(path)
    : memoryOtps.get(path) || null;

  if (!challenge || Date.now() > challenge.expiresAt || challenge.attempts >= MAX_OTP_ATTEMPTS) {
    if (challenge) {
      if (isBlobConfigured()) await deleteBlobQuietly(path);
      else memoryOtps.delete(path);
    }
    return false;
  }

  if (!verifySecret(code.trim(), challenge.codeHash)) {
    challenge.attempts += 1;
    if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
      if (isBlobConfigured()) await deleteBlobQuietly(path);
      else memoryOtps.delete(path);
    } else if (isBlobConfigured()) {
      await putBlobJson(path, challenge);
    } else {
      memoryOtps.set(path, challenge);
    }
    return false;
  }

  if (isBlobConfigured()) await deleteBlobQuietly(path);
  else memoryOtps.delete(path);
  return true;
}

export async function signInOrCreateOtpUser(input: {
  email: string;
  device?: 'Mobile' | 'Desktop';
  country?: string;
}): Promise<AuthUser> {
  const normalizedEmail = normalizeEmail(input.email);
  const existing = await findUserByKind('email', normalizedEmail);
  const now = new Date().toISOString();

  if (existing) {
    existing.lastLoginAt = now;
    await writeUserRecord(existing).catch(() => {});
    return toPublicUser(existing);
  }

  const id = crypto.randomBytes(8).toString('hex');
  const record: StoredUserRecord = {
    id,
    name: normalizedEmail.split('@')[0],
    email: normalizedEmail,
    authProvider: 'local',
    createdAt: now,
    lastLoginAt: now,
    signupDevice: input.device,
    signupCountry: input.country,
    blobPath: userBlobPathById(id),
  };

  await writeUserRecord(record);
  return toPublicUser(record);
}

export async function resetPasswordWithVerifiedOtp(
  email: string,
  newPassword: string
): Promise<AuthUser> {
  const record = await findUserByKind('email', email);
  if (!record) throw new Error('USER_NOT_FOUND');

  record.passwordHash = hashSecret(newPassword);
  record.lastLoginAt = new Date().toISOString();
  await writeUserRecord(record);
  return toPublicUser(record);
}

/**
 * Lists all registered users (admin-only; never exposes password or recovery hashes).
 */
export async function listAllUsers(): Promise<AuthUser[]> {
  const all = await readAllStoredUsers();
  return all
    .map(toPublicUser)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Saves the logged-in user's latest target URL preference on their account profile.
 */
export async function saveUserTargetUrl(userIdOrEmail: string, targetUrl: string): Promise<void> {
  const byId = await findUserById(userIdOrEmail);
  const record = byId || (await findUserByIdentifier(userIdOrEmail));
  if (!record) return;
  record.lastTargetUrl = targetUrl;
  await writeUserRecord(record);
}

// --- Session Cookie Token (Stateless HMAC-SHA256) ---

export function createSessionToken(user: AuthUser): string {
  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    username: user.username,
    phone: user.phone,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string
): { id: string; name: string; email?: string; username?: string; phone?: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, providedSig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSigningKey())
      .update(encoded)
      .digest('base64url');

    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
    if ((!parsed.id && !parsed.email) || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }

    return {
      id: String(parsed.id || ''),
      name: String(parsed.name || ''),
      email: parsed.email ? String(parsed.email) : undefined,
      username: parsed.username ? String(parsed.username) : undefined,
      phone: parsed.phone ? String(parsed.phone) : undefined,
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;
    const verified = verifySessionToken(rawToken);
    if (!verified) return null;

    const record =
      (verified.id ? await findUserById(verified.id) : null) ||
      (verified.email ? await findUserByKind('email', verified.email) : null);

    if (!record) {
      return {
        id: verified.id,
        name: verified.name,
        email: verified.email,
        username: verified.username,
        phone: verified.phone,
        createdAt: new Date().toISOString(),
      };
    }
    return toPublicUser(record);
  } catch {
    return null;
  }
}

export function setSessionCookie(res: NextResponse, user: AuthUser): void {
  res.cookies.set(SESSION_COOKIE_NAME, createSessionToken(user), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 30 * 24 * 60 * 60,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}
