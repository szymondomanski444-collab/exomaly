import { db } from './db';

export interface Rec {
  id: string;
  position: number;
  [key: string]: unknown;
}

function toRec(row: { id: unknown; position: unknown; data: unknown }): Rec {
  return {
    ...(row.data as Record<string, unknown>),
    id: String(row.id),
    position: Number(row.position),
  };
}

export async function listRecords<T extends object = Rec>(collection: string): Promise<T[]> {
  const sql = db();
  const rows = await sql`SELECT id, position, data FROM records WHERE collection = ${collection} ORDER BY position, id`;
  return rows.map((row) => toRec(row as never) as unknown as T);
}

export async function getRecord(collection: string, id: string): Promise<Rec | null> {
  const sql = db();
  const rows = await sql`SELECT id, position, data FROM records WHERE collection = ${collection} AND id = ${id}`;
  return rows[0] ? toRec(rows[0] as never) : null;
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
  const sql = db();
  await sql`
    INSERT INTO records (collection, id, position, data, updated_at)
    VALUES (${collection}, ${id}, ${position}, ${sql.json(data)}, now())
    ON CONFLICT (collection, id)
    DO UPDATE SET position = EXCLUDED.position, data = EXCLUDED.data, updated_at = now()
  `;
}

export async function deleteRecord(collection: string, id: string) {
  const sql = db();
  await sql`DELETE FROM records WHERE collection = ${collection} AND id = ${id}`;
}

export async function countRecords(collection: string): Promise<number> {
  const sql = db();
  const rows = await sql`SELECT count(*)::int AS n FROM records WHERE collection = ${collection}`;
  return Number(rows[0].n);
}
