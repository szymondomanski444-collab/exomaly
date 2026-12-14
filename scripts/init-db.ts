/**
 * Wgrywa dane startowe do Vercel Blob (tylko gdy treści jeszcze nie ma)
 * i ustawia konto właściciela „sajkowy” z hasłem z OWNER_PASSWORD.
 *
 * Uruchomienie: npm run db:init   (z ustawionym BLOB_READ_WRITE_TOKEN i OWNER_PASSWORD)
 */
import { randomUUID } from 'crypto';
import { hashPassword } from '../lib/password';
import type { Rec } from '../lib/content';
import { readJson, writeJson, type StoredUser } from '../lib/store';
import { SEED, SEED_SETTINGS } from './seed-data';

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error('Ustaw BLOB_READ_WRITE_TOKEN');

  const existing = await readJson<Record<string, Rec[]>>('content', {});
  if (Object.keys(existing).length === 0) {
    const content: Record<string, Rec[]> = {};
    for (const [collection, items] of Object.entries(SEED)) {
      content[collection] = items.map((item, i) => ({ ...item, id: randomUUID(), position: i }));
    }
    content.settings = [{ ...SEED_SETTINGS, id: 'site', position: 0 }];
    await writeJson('content', content);
    console.log('Dodano dane startowe.');
  } else {
    console.log('Treść już istnieje — pomijam dane startowe.');
  }

  const ownerPassword = process.env.OWNER_PASSWORD;
  if (ownerPassword) {
    if (ownerPassword.length < 8) throw new Error('OWNER_PASSWORD musi mieć min. 8 znaków');
    const users = await readJson<StoredUser[]>('users', []);
    const owner: StoredUser = {
      username: 'sajkowy',
      password_hash: hashPassword(ownerPassword),
      role: 'owner',
      created: new Date().toISOString().slice(0, 10),
    };
    const rest = users.filter((user) => user.username !== owner.username);
    await writeJson('users', [owner, ...rest]);
    console.log('Konto właściciela „sajkowy” gotowe.');
  } else {
    console.log('Brak OWNER_PASSWORD — konta nie utworzono.');
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
