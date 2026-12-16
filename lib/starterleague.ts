import type { StarterLeagueData, StarterLeagueMatch, StarterLeagueTeam } from '@/lib/types';

// Dokumentacja: https://starterleague.pl/api-partnerskie (wymaga logowania).
// Token trzymamy tylko w zmiennej środowiskowej STARTERLEAGUE_API_TOKEN na serwerze.
const BASE = 'https://starterleague.pl/api/partners';
const EMPTY: StarterLeagueData = { standings: [], matches: [] };

interface ApiTeam {
  id: number;
  name: string;
  logo?: string;
}

interface ApiMatch {
  id: number;
  division: string;
  matchDate: string;
  matchTime: string;
  bestOf: number;
  team1: ApiTeam;
  team2: ApiTeam;
  score?: { team1: number; team2: number };
  seriesScore?: { team1: number; team2: number };
  winnerTeamId?: number | null;
}

interface ApiStandings {
  divisions: {
    division: string;
    table: {
      rank: number;
      team: ApiTeam;
      matchesPlayed: number;
      wins: number;
      losses: number;
      roundDifference: number;
      points: number;
    }[];
  }[];
}

async function slGet<T>(path: string, revalidate: number): Promise<T | null> {
  const token = process.env.STARTERLEAGUE_API_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function isExomalyMatch(m: ApiMatch): boolean {
  return /exomaly/i.test(m.team1.name) || /exomaly/i.test(m.team2.name);
}

function toTeam(t: ApiTeam): StarterLeagueTeam {
  return { id: t.id, name: t.name, logo: t.logo ?? '' };
}

function toMatch(m: ApiMatch, status: StarterLeagueMatch['status']): StarterLeagueMatch {
  const s = status === 'live' ? m.seriesScore : status === 'finished' ? m.score : undefined;
  return {
    id: m.id,
    division: m.division,
    date: m.matchDate,
    time: m.matchTime ? m.matchTime.slice(0, 5) : '',
    bestOf: m.bestOf,
    team1: toTeam(m.team1),
    team2: toTeam(m.team2),
    score: s ? `${s.team1} : ${s.team2}` : '',
    winnerId: m.winnerTeamId ?? null,
    status,
  };
}

interface ApiPage {
  items: ApiMatch[];
  pagination?: { totalPages?: number };
}

const MAX_PAGES = 15;

// Pobiera kolejne strony listy meczów (cała liga ma wiele stron, a Exomaly bywa dalej).
async function slGetAllPages(path: string, revalidate: number): Promise<ApiMatch[]> {
  const first = await slGet<ApiPage>(`${path}?page=1`, revalidate);
  if (!first) return [];
  const total = Math.min(first.pagination?.totalPages ?? 1, MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, total - 1) }, (_, i) =>
      slGet<ApiPage>(`${path}?page=${i + 2}`, revalidate),
    ),
  );
  return [first, ...rest].flatMap((p) => p?.items ?? []);
}

export async function getStarterLeagueData(): Promise<StarterLeagueData> {
  const [standings, live, upcoming, history] = await Promise.all([
    slGet<ApiStandings>('/standings', 300),
    slGet<{ items: ApiMatch[] }>('/matches/live', 15),
    slGetAllPages('/matches/upcoming', 120),
    slGetAllPages('/matches/history', 300),
  ]);

  if (!standings && !live && !upcoming.length && !history.length) return EMPTY;

  return {
    standings: (standings?.divisions ?? [])
      .filter((d) => d.table.some((r) => /exomaly/i.test(r.team.name)))
      .map((d) => ({
      division: d.division,
      rows: d.table.map((r) => ({
        rank: r.rank,
        team: toTeam(r.team),
        played: r.matchesPlayed,
        wins: r.wins,
        losses: r.losses,
        diff: r.roundDifference,
        points: r.points,
      })),
    })),
    matches: [
      ...(live?.items ?? []).filter(isExomalyMatch).map((m) => toMatch(m, 'live')),
      ...upcoming.filter(isExomalyMatch).map((m) => toMatch(m, 'upcoming')),
      ...history.filter(isExomalyMatch).map((m) => toMatch(m, 'finished')),
    ],
  };
}
