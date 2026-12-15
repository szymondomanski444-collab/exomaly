import { del, get, list, put } from '@vercel/blob';

export type Role = 'owner' | 'graphics';

export interface StoredUser {
  username: string;
  password_hash: string;
  role: Role;
  created: string;
}

/**
 * Prosty magazyn JSON w prywatnym Vercel Blob (wymaga BLOB_READ_WRITE_TOKEN).
 * Każdy zapis tworzy nowy plik z losowym sufiksem, a poprzednie wersje są usuwane.
 * Odczyt idzie przez serwer, więc treść i konta nie są publicznie dostępne.
 */
export async function readJson<T>(name: string, fallback: T): Promise<T> {
  const prefix = `exomaly/${name}-`;
  const { blobs } = await list({ prefix });
  const latest = blobs
    .filter((blob) => blob.pathname.startsWith(prefix) && blob.pathname.endsWith('.json'))
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())[0];
  if (!latest) return fallback;
  const result = await get(latest.url, { access: 'private', useCache: false });
  if (!result || result.statusCode !== 200) throw new Error(`Nie udało się odczytać danych: ${name}`);
  return JSON.parse(await new Response(result.stream).text()) as T;
}

export async function writeJson(name: string, data: unknown): Promise<void> {
  const prefix = `exomaly/${name}-`;
  const { blobs: previous } = await list({ prefix });
  await put(`exomaly/${name}.json`, JSON.stringify(data), {
    access: 'private',
    addRandomSuffix: true,
    contentType: 'application/json',
  });
  const old = previous.filter((blob) => blob.pathname.startsWith(prefix)).map((blob) => blob.url);
  if (old.length > 0) await del(old);
}
