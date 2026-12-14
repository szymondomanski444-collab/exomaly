import { del, list, put } from '@vercel/blob';

export type Role = 'owner' | 'graphics';

export interface StoredUser {
  username: string;
  password_hash: string;
  role: Role;
  created: string;
}

/**
 * Prosty magazyn JSON w Vercel Blob (wymaga BLOB_READ_WRITE_TOKEN).
 * Każdy zapis tworzy nowy plik z losowym sufiksem — dzięki temu odczyt nigdy
 * nie dostaje nieaktualnej wersji z cache CDN — a poprzednie wersje są usuwane.
 */
export async function readJson<T>(name: string, fallback: T): Promise<T> {
  const prefix = `exomaly/${name}-`;
  const { blobs } = await list({ prefix });
  const latest = blobs
    .filter((blob) => blob.pathname.startsWith(prefix) && blob.pathname.endsWith('.json'))
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())[0];
  if (!latest) return fallback;
  const res = await fetch(latest.url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Nie udało się odczytać danych: ${name}`);
  return (await res.json()) as T;
}

export async function writeJson(name: string, data: unknown): Promise<void> {
  const prefix = `exomaly/${name}-`;
  const { blobs: previous } = await list({ prefix });
  await put(`exomaly/${name}.json`, JSON.stringify(data), {
    access: 'public',
    addRandomSuffix: true,
    contentType: 'application/json',
  });
  const old = previous.filter((blob) => blob.pathname.startsWith(prefix)).map((blob) => blob.url);
  if (old.length > 0) await del(old);
}
