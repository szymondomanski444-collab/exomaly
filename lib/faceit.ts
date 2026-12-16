const BASE = 'https://open.faceit.com/data/v4';

/** Wyciąga SteamID64 z linku w formacie steamcommunity.com/profiles/… (linki /id/ nie zawierają tego ID). */
export function steamId64FromUrl(url: string): string | null {
  const match = url.match(/steamcommunity\.com\/profiles\/(\d{17})/i);
  return match ? match[1] : null;
}

/**
 * Szuka konta FACEIT po SteamID64 (gra CS2). Zwraca link do profilu albo null.
 * Bez FACEIT_API_KEY, przy błędzie albo braku konta nic nie robi — zapis zawodnika się nie wysypie.
 */
export async function findFaceitProfile(steamId64: string): Promise<string | null> {
  const key = process.env.FACEIT_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`${BASE}/players?game=cs2&game_player_id=${steamId64}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { faceit_url?: string; nickname?: string };
    if (data.faceit_url) return data.faceit_url.replace('{lang}', 'pl');
    return data.nickname ? `https://www.faceit.com/pl/players/${data.nickname}` : null;
  } catch {
    return null;
  }
}

export interface FaceitStats {
  elo: string;
  level: string;
  matches: string;
  winRate: string;
  kd: string;
  hs: string;
}

/** Wyciąga nick z linku typu faceit.com/pl/players/nick. */
function nicknameFromUrl(url: string): string | null {
  const match = url.match(/faceit\.com\/(?:[a-z]{2}\/)?players\/([^/?#]+)/i);
  return match ? decodeURIComponent(match[1]) : null;
}

async function faceitGet<T>(path: string): Promise<T | null> {
  const key = process.env.FACEIT_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: { Authorization: `Bearer ${key}` },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Statystyki CS2 z FACEIT dla linku do profilu. Null, gdy brak klucza albo danych. */
export async function getFaceitStats(faceitUrl: string): Promise<FaceitStats | null> {
  const nickname = nicknameFromUrl(faceitUrl);
  if (!nickname) return null;

  const player = await faceitGet<{ player_id?: string; games?: { cs2?: { faceit_elo?: number; skill_level?: number } } }>(
    `/players?nickname=${encodeURIComponent(nickname)}&game=cs2`,
  );
  if (!player?.player_id) return null;

  const stats = await faceitGet<{ lifetime?: Record<string, string | number> }>(
    `/players/${player.player_id}/stats/cs2`,
  );
  const lifetime = stats?.lifetime ?? {};
  const pick = (key: string) => (lifetime[key] != null && lifetime[key] !== '' ? String(lifetime[key]) : '');
  const cs2 = player.games?.cs2;

  return {
    elo: cs2?.faceit_elo != null ? String(cs2.faceit_elo) : '',
    level: cs2?.skill_level != null ? String(cs2.skill_level) : '',
    matches: pick('Matches'),
    winRate: pick('Win Rate %') ? `${pick('Win Rate %')}%` : '',
    kd: pick('Average K/D Ratio'),
    hs: pick('Average Headshots %') ? `${pick('Average Headshots %')}%` : '',
  };
}
