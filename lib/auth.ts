import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { hashPassword, verifyPassword } from './password';
import { readJson, writeJson, type Role, type StoredUser } from './store';

export type { Role };
export interface Session {
  username: string;
  role: Role;
}

const COOKIE = 'exo_session';
const WEEK_MS = 7 * 24 * 3600 * 1000;

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 16) throw new Error('Ustaw SESSION_SECRET (min. 16 znaków)');
  return value;
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('hex');
}

export function createToken(session: Session): string {
  const payload = `${session.username}|${session.role}|${Date.now() + WEEK_MS}`;
  return Buffer.from(`${payload}|${sign(payload)}`).toString('base64url');
}

export function parseToken(token: string): Session | null {
  try {
    const parts = Buffer.from(token, 'base64url').toString('utf8').split('|');
    if (parts.length !== 4) return null;
    const [username, role, expires, signature] = parts;
    const expected = Buffer.from(sign(`${username}|${role}|${expires}`));
    const actual = Buffer.from(signature);
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    if (Number(expires) < Date.now()) return null;
    if (role !== 'owner' && role !== 'graphics') return null;
    return { username, role };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? parseToken(token) : null;
}

export async function startSession(session: Session) {
  (await cookies()).set(COOKIE, createToken(session), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: WEEK_MS / 1000,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect('/admin/login');
  return session;
}

/** Konto grafiki wyników widzi tylko sekcję Narzędzia. */
export async function requireOwner(): Promise<Session> {
  const session = await requireSession();
  if (session.role !== 'owner') redirect('/admin/narzedzia');
  return session;
}

export interface UserRow {
  username: string;
  role: Role;
  created: string;
}

export function isValidUsername(value: string): boolean {
  return /^[a-z0-9_-]{2,32}$/.test(value);
}

/** Przy pierwszym uruchomieniu zakłada konto „sajkowy” z hasłem z OWNER_PASSWORD. */
async function readUsers(): Promise<StoredUser[]> {
  const stored = await readJson<StoredUser[] | null>('users', null);
  if (stored) return stored;
  const password = process.env.OWNER_PASSWORD;
  const users: StoredUser[] =
    password && password.length >= 8
      ? [{ username: 'sajkowy', password_hash: hashPassword(password), role: 'owner', created: new Date().toISOString().slice(0, 10) }]
      : [];
  if (users.length > 0) await writeUsers(users);
  return users;
}

async function writeUsers(users: StoredUser[]): Promise<void> {
  await writeJson('users', users);
}

export async function checkLogin(username: string, password: string): Promise<Session | null> {
  const user = (await readUsers()).find((item) => item.username === username);
  if (!user || !verifyPassword(password, user.password_hash)) return null;
  return { username: user.username, role: user.role };
}

export async function listUsers(): Promise<UserRow[]> {
  const users = await readUsers();
  return users
    .map((user) => ({ username: user.username, role: user.role, created: user.created }))
    .sort((a, b) => a.username.localeCompare(b.username));
}

export async function userExists(username: string): Promise<boolean> {
  return (await readUsers()).some((user) => user.username === username);
}

export async function createUser(username: string, password: string, role: Role) {
  const users = await readUsers();
  if (users.some((user) => user.username === username)) throw new Error('Taka nazwa już istnieje');
  users.push({
    username,
    password_hash: hashPassword(password),
    role,
    created: new Date().toISOString().slice(0, 10),
  });
  await writeUsers(users);
}

export async function deleteUser(username: string) {
  const users = await readUsers();
  await writeUsers(users.filter((user) => user.username !== username));
}

export async function setPassword(username: string, password: string) {
  const users = await readUsers();
  const user = users.find((item) => item.username === username);
  if (!user) throw new Error('Nie ma takiego konta');
  user.password_hash = hashPassword(password);
  await writeUsers(users);
}
