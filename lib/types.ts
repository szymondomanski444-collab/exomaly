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

export interface StarterLeagueRow {
  position: number;
  team: string;
  played: number;
  wins: number;
  losses: number;
  points: number;
}

export interface StarterLeagueMatch {
  id: string;
  datetime: string;
  home: string;
  away: string;
  score: string;
  status: 'upcoming' | 'live' | 'finished';
}

export interface StarterLeagueData {
  table: StarterLeagueRow[];
  matches: StarterLeagueMatch[];
}
