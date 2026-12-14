import postgres from 'postgres';

type Sql = ReturnType<typeof postgres>;
let client: Sql | undefined;

/** Leniwie tworzy połączenie z bazą (nie przy imporcie, żeby build działał bez zmiennych). */
export function db(): Sql {
  if (!client) {
    const url = process.env.POSTGRES_URL ?? process.env.DATABASE_URL;
    if (!url) throw new Error('Brak POSTGRES_URL — podepnij bazę w Vercel lub ustaw zmienną w .env.local');
    client = postgres(url, {
      ssl: process.env.POSTGRES_SSL === 'false' ? false : 'require',
      max: 5,
    });
  }
  return client;
}
