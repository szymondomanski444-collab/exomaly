import content from '@/data/content.json';
import users from '@/data/users.json';

export type Role = 'owner' | 'graphics';

export interface StoredUser {
  username: string;
  password_hash: string;
  role: Role;
  created: string;
}

/**
 * Magazyn oparty o repozytorium GitHub.
 * Odczyt: pliki data/*.json wbudowane w build (zero operacji zewnętrznych na stronie).
 * Zapis z panelu: commit do repo przez GitHub API (wymaga GITHUB_TOKEN); Vercel buduje nową wersję.
 * Po zapisie nowe dane są od razu widoczne w tej instancji, a w pozostałych po wdrożeniu.
 */
const BUNDLED: Record<string, unknown> = { content, users };

const REPO = process.env.GITHUB_REPO ?? 'szymondomanski444-collab/exomaly';
const BRANCH = process.env.GITHUB_BRANCH ?? 'main';

/**
 * Odczyt zawsze z repo (GitHub), żeby zmiany z panelu były widoczne od razu na każdej instancji.
 * Gdy GitHub nie odpowie, wraca do wersji wbudowanej w build.
 */
export async function readJson<T>(name: string, fallback: T): Promise<T> {
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/contents/data/${name}.json?ref=${BRANCH}`, {
        cache: 'no-store',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github.raw',
          'X-GitHub-Api-Version': '2022-11-28',
        },
      });
      if (res.ok) {
        const value = JSON.parse(await res.text()) as T | null;
        return (value ?? fallback) as T;
      }
    } catch {
      // spadamy do wersji wbudowanej poniżej
    }
  }
  const value = BUNDLED[name];
  return (value ?? fallback) as T;
}

async function github(path: string, init: RequestInit = {}): Promise<Response> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('Brak GITHUB_TOKEN w Vercelu — panel nie może zapisywać zmian.');
  return fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.headers ?? {}),
    },
  });
}

/** Tworzy lub podmienia plik w repo jednym commitem. */
export async function commitFile(path: string, body: Buffer | string, message: string): Promise<void> {
  const encoded = Buffer.from(body).toString('base64');
  for (let attempt = 0; attempt < 2; attempt++) {
    const current = await github(`${path}?ref=${BRANCH}`);
    const sha = current.ok ? ((await current.json()) as { sha?: string }).sha : undefined;
    const res = await github(path, {
      method: 'PUT',
      body: JSON.stringify({ message, branch: BRANCH, content: encoded, ...(sha ? { sha } : {}) }),
    });
    if (res.ok) return;
    if (res.status !== 409) throw new Error(`Zapis na GitHubie nie powiódł się (${res.status})`);
  }
  throw new Error('Zapis na GitHubie nie powiódł się: konflikt wersji, spróbuj ponownie');
}

export async function writeJson(name: string, data: unknown): Promise<void> {
  await commitFile(`data/${name}.json`, JSON.stringify(data, null, 2), `panel: zapis ${name}`);
}

/** Zapisuje zdjęcie w public/media i zwraca adres do użycia w stronie. */
export async function saveImage(filename: string, bytes: Buffer): Promise<string> {
  await commitFile(`public/media/${filename}`, bytes, `panel: zdjęcie ${filename}`);
  return `/media/${filename}`;
}
