/**
 * Definicje treści, które panel admina edytuje. Każda kolekcja ma pola;
 * formularze w panelu generują się z tej listy.
 */
export type FieldType = 'text' | 'textarea' | 'url' | 'image' | 'select' | 'number' | 'member';

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  options?: readonly string[];
  /** Dla typu „member”: z której kolekcji wybieramy rekord. */
  collection?: string;
  required?: boolean;
  help?: string;
}

export interface CollectionDef {
  label: string;
  singleton?: boolean;
  titleField: string;
  fields: readonly Field[];
}

const position: Field = { name: 'position', label: 'Kolejność (mniejsza liczba = wyżej)', type: 'number' };
const leagues = ['starter', 'arrmy', 'turnieje'] as const;

export const COLLECTIONS: Record<string, CollectionDef> = {
  players: {
    label: 'Zawodnicy',
    titleField: 'nick',
    fields: [
      { name: 'group', label: 'Skład', type: 'select', options: ['main', 'academy'], required: true },
      { name: 'nick', label: 'Nick', type: 'text', required: true },
      { name: 'name', label: 'Imię i nazwisko', type: 'text' },
      { name: 'role', label: 'Rola (np. IGL, AWP)', type: 'text' },
      { name: 'image', label: 'Zdjęcie', type: 'image' },
      { name: 'rating', label: 'Rating', type: 'text' },
      { name: 'adr', label: 'ADR', type: 'text' },
      { name: 'hs', label: 'HS%', type: 'text' },
      { name: 'maps', label: 'Ulubione mapy', type: 'text' },
      { name: 'gear', label: 'Sprzęt i ustawienia', type: 'text' },
      { name: 'steamUrl', label: 'Link do Steam (profil)', type: 'url', help: 'np. https://steamcommunity.com/id/nick' },
      { name: 'faceitUrl', label: 'Link do FACEIT (profil)', type: 'url', help: 'np. https://www.faceit.com/pl/players/nick' },
      position,
    ],
  },
  matches: {
    label: 'Mecze',
    titleField: 'title',
    fields: [
      { name: 'title', label: 'Mecz (np. Exomaly vs 9INE)', type: 'text', required: true },
      { name: 'league', label: 'Rozgrywki', type: 'select', options: leagues },
      { name: 'description', label: 'Opis (np. StarterLeague · Faza Grupowa)', type: 'text' },
      { name: 'status', label: 'Status', type: 'select', options: ['upcoming', 'finished'], required: true },
      { name: 'datetime', label: 'Data i godzina (tekst, dla meczów nadchodzących)', type: 'text' },
      { name: 'format', label: 'Format', type: 'select', options: ['BO1', 'BO3', 'BO5'] },
      { name: 'result', label: 'Wynik (dla zakończonych)', type: 'select', options: ['', 'WIN', 'LOSS', 'DRAW'] },
      { name: 'score', label: 'Wynik liczbowy (np. 2 : 0)', type: 'text' },
      { name: 'footnote', label: 'Stopka (np. MVP, mapy, nazwa transmisji)', type: 'text' },
      { name: 'streamUrl', label: 'Link do transmisji', type: 'url' },
      position,
    ],
  },
  news: {
    label: 'Aktualności',
    titleField: 'title',
    fields: [
      { name: 'title', label: 'Tytuł', type: 'text', required: true },
      { name: 'category', label: 'Kategoria (np. TURNIEJ)', type: 'text' },
      { name: 'date', label: 'Data (np. 12.12.2026)', type: 'text' },
      { name: 'body', label: 'Treść', type: 'textarea' },
      { name: 'tag', label: 'Stopka (np. REKRUTACJA)', type: 'text' },
      position,
    ],
  },
  partners: {
    label: 'Partnerzy',
    titleField: 'name',
    fields: [
      { name: 'name', label: 'Nazwa partnera', type: 'text', required: true },
      { name: 'image', label: 'Logo / zdjęcie', type: 'image' },
      { name: 'link', label: 'Strona partnera (link)', type: 'url', help: 'np. https://kronos.pl — kliknięcie w kartę otworzy tę stronę' },
      { name: 'tag', label: 'Opis w jednej linii (np. PERYFERIA PRO)', type: 'text' },
      position,
    ],
  },
  board: {
    label: 'Zarząd i sztab',
    titleField: 'name',
    fields: [
      { name: 'name', label: 'Imię i nazwisko', type: 'text', required: true },
      { name: 'role', label: 'Stanowisko (np. CEO)', type: 'text' },
      { name: 'badge', label: 'Etykieta (np. SPORTS)', type: 'text' },
      { name: 'description', label: 'Opis obowiązków', type: 'textarea' },
      { name: 'footer', label: 'Stopka (np. ZAŁOŻYCIEL · WARSZAWA)', type: 'text' },
      { name: 'reportsTo', label: 'Podlega pod', type: 'member', collection: 'board', help: 'Osoba wyżej w drzewie. Zostaw puste dla osoby na samej górze.' },
      position,
    ],
  },
  streamers: {
    label: 'Nasi streamerzy',
    titleField: 'name',
    fields: [
      { name: 'name', label: 'Nazwa', type: 'text', required: true },
      { name: 'image', label: 'Zdjęcie', type: 'image' },
      { name: 'badge', label: 'Etykieta platform (np. TWITCH · LIVE)', type: 'text' },
      { name: 'meta', label: 'Dodatek (np. 3200+ ELO)', type: 'text' },
      { name: 'description', label: 'Opis', type: 'textarea' },
      { name: 'linkLabel', label: 'Tekst linku (np. TWITCH.TV/XKUBA_CS)', type: 'text' },
      { name: 'link', label: 'Link', type: 'url' },
      position,
    ],
  },
  socials: {
    label: 'Social media',
    titleField: 'label',
    fields: [
      { name: 'label', label: 'Nazwa (np. Discord)', type: 'text', required: true },
      { name: 'url', label: 'Adres', type: 'url', required: true },
      position,
    ],
  },
  privacy: {
    label: 'Polityka prywatności',
    titleField: 'title',
    fields: [
      { name: 'label', label: 'Etykieta (np. 01 · ADMINISTRATOR)', type: 'text' },
      { name: 'title', label: 'Tytuł', type: 'text', required: true },
      { name: 'body', label: 'Treść', type: 'textarea' },
      position,
    ],
  },
  settings: {
    label: 'Ustawienia strony',
    singleton: true,
    titleField: 'heroDescription',
    fields: [
      { name: 'heroDescription', label: 'Opis na stronie głównej', type: 'textarea' },
      { name: 'liveUrl', label: 'Link do transmisji na żywo', type: 'url' },
      { name: 'contactEmail', label: 'E-mail kontaktowy', type: 'text' },
      { name: 'rosterMainMeta', label: 'Podpis głównego składu', type: 'text' },
      { name: 'rosterAcademyMeta', label: 'Podpis akademii', type: 'text' },
      { name: 'aboutLabel', label: 'O nas: etykieta', type: 'text' },
      { name: 'aboutTitle', label: 'O nas: tytuł', type: 'text' },
      { name: 'aboutBody', label: 'O nas: treść', type: 'textarea' },
      { name: 'stat1Value', label: 'Statystyka 1: wartość', type: 'text' },
      { name: 'stat1Label', label: 'Statystyka 1: opis', type: 'text' },
      { name: 'stat2Value', label: 'Statystyka 2: wartość', type: 'text' },
      { name: 'stat2Label', label: 'Statystyka 2: opis', type: 'text' },
      { name: 'stat3Value', label: 'Statystyka 3: wartość', type: 'text' },
      { name: 'stat3Label', label: 'Statystyka 3: opis', type: 'text' },
      { name: 'copyright', label: 'Stopka: prawa autorskie', type: 'text' },
    ],
  },
};

export type CollectionKey = string;

export function isCollection(value: string): boolean {
  return Object.prototype.hasOwnProperty.call(COLLECTIONS, value);
}
