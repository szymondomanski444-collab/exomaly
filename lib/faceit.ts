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
