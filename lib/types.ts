export interface Player {
  id: string;
  position: number;
  group: 'main' | 'academy';
  nick: string;
  name: string;
  role: string;
  image: string;
  rating: string;
  adr: string;
  hs: string;
  maps: string;
  gear: string;
  steamUrl: string;
  faceitUrl: string;
}

export interface Match {
  id: string;
  position: number;
  league: 'starter' | 'arrmy' | 'turnieje';
  title: string;
  description: string;
  datetime: string;
  format: string;
  status: 'upcoming' | 'finished';
  result: '' | 'WIN' | 'LOSS' | 'DRAW';
  score: string;
  footnote: string;
  streamUrl: string;
}

export interface News {
  id: string;
  position: number;
  title: string;
  category: string;
  date: string;
  body: string;
  tag: string;
}

export interface Partner {
  id: string;
  position: number;
  name: string;
  tag: string;
  image: string;
  link: string;
}

export interface BoardMember {
  id: string;
  position: number;
  name: string;
  role: string;
  badge: string;
  description: string;
  footer: string;
  /** id osoby, pod którą podlega ta osoba (pusty = najwyżej w drzewie). */
  reportsTo: string;
}

export interface Streamer {
  id: string;
  position: number;
  name: string;
  image: string;
  badge: string;
  meta: string;
  description: string;
  linkLabel: string;
  link: string;
}

export interface Social {
  id: string;
  position: number;
  label: string;
  url: string;
}

export interface PrivacySection {
  id: string;
  position: number;
  label: string;
  title: string;
  body: string;
}

export interface StarterLeagueTeam {
  id: number;
  name: string;
  logo: string;
}

export interface StarterLeagueRow {
  rank: number;
  team: StarterLeagueTeam;
  played: number;
  wins: number;
  losses: number;
  diff: number;
  points: number;
}

export interface StarterLeagueStanding {
  division: string;
  rows: StarterLeagueRow[];
}

export interface StarterLeagueMatch {
  id: number;
  division: string;
  date: string;
  time: string;
  bestOf: number;
  team1: StarterLeagueTeam;
  team2: StarterLeagueTeam;
  score: string;
  winnerId: number | null;
  status: 'live' | 'upcoming' | 'finished';
}

export interface StarterLeagueData {
  standings: StarterLeagueStanding[];
  matches: StarterLeagueMatch[];
}
