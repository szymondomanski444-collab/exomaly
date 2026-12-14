/**
 * Tworzy tabele, wgrywa dane startowe (tylko gdy baza jest pusta)
 * i ustawia konto właściciela „sajkowy” z hasłem z OWNER_PASSWORD.
 *
 * Uruchomienie: npm run db:init   (z ustawionym POSTGRES_URL i OWNER_PASSWORD)
 */
import { randomUUID } from 'crypto';
import postgres from 'postgres';
import { hashPassword } from '../lib/password';
import { SEED, SEED_SETTINGS } from './seed-data';

async function main() {
  const url = process.env.POSTGRES_URL;
  if (!url) throw new Error('Ustaw POSTGRES_URL');
  const sql = postgres(url, { ssl: process.env.POSTGRES_SSL === 'false' ? false : 'require', max: 1 });

  await sql`
    CREATE TABLE IF NOT EXISTS records (
      collection text NOT NULL,
      id text NOT NULL,
      position integer NOT NULL DEFAULT 0,
      data jsonb NOT NULL DEFAULT '{}'::jsonb,
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (collection, id)
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      username text PRIMARY KEY,
      password_hash text NOT NULL,
      role text NOT NULL CHECK (role IN ('owner', 'graphics')),
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  const [{ n }] = await sql`SELECT count(*)::int AS n FROM records`;
  if (Number(n) === 0) {
    for (const [collection, items] of Object.entries(SEED)) {
      for (let i = 0; i < items.length; i++) {
        await sql`
          INSERT INTO records (collection, id, position, data)
          VALUES (${collection}, ${randomUUID()}, ${i}, ${sql.json(items[i])})
        `;
      }
    }
    await sql`
      INSERT INTO records (collection, id, position, data)
      VALUES ('settings', 'site', 0, ${sql.json(SEED_SETTINGS)})
      ON CONFLICT DO NOTHING
    `;
    console.log('Dodano dane startowe.');
  } else {
    console.log('Baza ma już dane — pomijam dane startowe.');
  }

  const ownerPassword = process.env.OWNER_PASSWORD;
  if (ownerPassword) {
    if (ownerPassword.length < 8) throw new Error('OWNER_PASSWORD musi mieć min. 8 znaków');
    await sql`
      INSERT INTO users (username, password_hash, role)
      VALUES ('sajkowy', ${hashPassword(ownerPassword)}, 'owner')
      ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'owner'
    `;
    console.log('Konto właściciela „sajkowy” gotowe.');
  } else {
    console.log('Brak OWNER_PASSWORD — konta nie utworzono.');
  }

  await sql.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
