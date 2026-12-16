import { cache } from 'react';
import { SEED, SEED_SETTINGS } from '../scripts/seed-data';
import { readJson, writeJson } from './store';

export interface Rec {
  id: string;
  position: number;
  [key: string]: unknown;
}

/** Cała treść strony: kolekcja -> lista rekordów. */
type Content = Record<string, Rec[]>;

/** Dane startowe — tworzą się same przy pierwszym uruchomieniu, gdy w Blob nic jeszcze nie ma. */
function buildSeed(): Content {
  const content: Content = {};
  for (const [collection, items] of Object.entries(SEED)) {
    content[collection] = items.map((item, i) => ({ ...item, id: crypto.randomUUID(), position: i }));
  }
  content.settings = [{ ...SEED_SETTINGS, id: 'site', position: 0 }];
  return content;
}

// Cache na czas jednego żądania: strona czyta wiele kolekcji, a każde czytanie to operacja na Blob.
const readContent = cache(readContentUncached);

async function readContentUncached(): Promise<Content> {
  const stored = await readJson<Content | null>('content', null);
  if (stored) return stored;
  const seeded = buildSeed();
  await writeContent(seeded);
  return seeded;
}

async function writeContent(content: Content): Promise<void> {
  await writeJson('content', content);
}

function sortByPosition(items: Rec[]): Rec[] {
  return [...items].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
}

export async function listRecords<T extends object = Rec>(collection: string): Promise<T[]> {
  const content = await readContent();
  return sortByPosition(content[collection] ?? []) as unknown as T[];
}

export async function getRecord(collection: string, id: string): Promise<Rec | null> {
  const content = await readContent();
  return (content[collection] ?? []).find((rec) => rec.id === id) ?? null;
}

/** Ustawienia strony (singleton). Zwraca same pola tekstowe. */
export async function getSettings(): Promise<Record<string, string>> {
  const rec = await getRecord('settings', 'site');
  if (!rec) return {};
  const { id: _id, position: _position, ...rest } = rec;
  return Object.fromEntries(
    Object.entries(rest).map(([key, value]) => [key, value == null ? '' : String(value)]),
  );
}

export async function saveRecord(collection: string, id: string, position: number, data: Record<string, string>) {
  const content = await readContent();
  const items = content[collection] ?? [];
  const rec: Rec = { ...data, id, position };
  const index = items.findIndex((item) => item.id === id);
  if (index >= 0) items[index] = rec;
  else items.push(rec);
  content[collection] = items;
  await writeContent(content);
}

export async function deleteRecord(collection: string, id: string) {
  const content = await readContent();
  content[collection] = (content[collection] ?? []).filter((item) => item.id !== id);
  await writeContent(content);
}

export async function countRecords(collection: string): Promise<number> {
  const content = await readContent();
  return (content[collection] ?? []).length;
}
