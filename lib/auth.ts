import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from './db';
import { hashPassword, verifyPassword } from './password';

export type Role = 'owner' | 'graphics';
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

export async function checkLogin(username: string, password: string): Promise<Session | null> {
  const sql = db();
  const rows = await sql`SELECT username, password_hash, role FROM users WHERE username = ${username}`;
  const user = rows[0];
  if (!user || !verifyPassword(password, String(user.password_hash))) return null;
  return { username: String(user.username), role: user.role as Role };
}

export async function listUsers(): Promise<UserRow[]> {
  const sql = db();
  const rows = await sql`SELECT username, role, to_char(created_at, 'YYYY-MM-DD') AS created FROM users ORDER BY username`;
  return rows.map((row) => ({ username: String(row.username), role: row.role as Role, created: String(row.created) }));
}

export async function userExists(username: string): Promise<boolean> {
  const sql = db();
  const rows = await sql`SELECT 1 FROM users WHERE username = ${username}`;
  return rows.length > 0;
}

export async function createUser(username: string, password: string, role: Role) {
  const sql = db();
  await sql`INSERT INTO users (username, password_hash, role) VALUES (${username}, ${hashPassword(password)}, ${role})`;
}

export async function deleteUser(username: string) {
  const sql = db();
  await sql`DELETE FROM users WHERE username = ${username}`;
}

export async function setPassword(username: string, password: string) {
  const sql = db();
  await sql`UPDATE users SET password_hash = ${hashPassword(password)} WHERE username = ${username}`;
}
