import extracted from './seed/extracted.json';

const ex = extracted as {
  players: Record<string, string>[];
  streamerImages: Record<string, string>;
};

/** Dane startowe — to, co było na oryginalnej stronie. Wszystko potem edytujesz w panelu. */
export const SEED_SETTINGS: Record<string, string> = {
  heroDescription:
    'Polska organizacja Counter-Strike 2. Precyzja na serwerze, pięciu zawodników głównego składu oraz akademia budująca kolejną generację talentów.',
  liveUrl: 'https://twitch.tv/starterleague',
  contactEmail: 'kontakt@exomaly.gg',
  rosterMainMeta: 'SEZON 2026 · RANKING HLTV #28',
  rosterAcademyMeta: 'SEZON 2026 · LIGA ESEA MAIN',
  aboutLabel: 'O NAS · WARSZAWA',
  aboutTitle: 'Organizacja zbudowana pod wynik.',
  aboutBody:
    'Exomaly powstało w Warszawie w 2024 roku z myślą o stabilnym rozwoju polskich graczy Counter-Strike 2. Zapewniamy pełne zaplecze analityczne, regularne bootcampy i ścieżkę awansu z akademii do pierwszego składu.',
  stat1Value: '68%',
  stat1Label: 'Winrate w ostatnich 3 miesiącach',
  stat2Value: '#28',
  stat2Label: 'Pozycja w rankingu HLTV EU',
  stat3Value: '4',
  stat3Label: 'Finały LAN w sezonie 2026',
  copyright: '© 2027 Exomaly',
  featuredMatchId: '',
};

export const SEED: Record<string, Record<string, string>[]> = {
  players: ex.players,

  matches: [
    {
      league: 'starter', title: 'Exomaly vs 9INE', description: 'StarterLeague · Faza Grupowa',
      datetime: 'DZIŚ · 19:30 CET', format: 'BO3', status: 'upcoming', result: '', score: '',
      footnote: 'TWITCH.TV/STARTERLEAGUE', streamUrl: 'https://twitch.tv/starterleague',
    },
    {
      league: 'arrmy', title: 'Exomaly vs Sangal', description: 'ArrMy · Ćwierćfinał Play-Off',
      datetime: '17.12.2026 · 18:00 CET', format: 'BO3', status: 'upcoming', result: '', score: '',
      footnote: 'MAP POOL: MIRAGE / ANCIENT', streamUrl: '',
    },
    {
      league: 'turnieje', title: 'Exomaly vs Monte', description: 'Turnieje · BLAST RMR Open Qualifier',
      datetime: '20.12.2026 · 20:30 CET', format: 'BO1', status: 'upcoming', result: '', score: '',
      footnote: 'HLTV MATCHPAGE', streamUrl: '',
    },
    {
      league: 'starter', title: 'Exomaly vs Permitta', description: 'StarterLeague · Mirage 13:7, Nuke 13:9',
      datetime: '11.12.2026', format: 'BO3', status: 'finished', result: 'WIN', score: '2 : 0',
      footnote: 'MVP: VORTEX (1.42)', streamUrl: '',
    },
    {
      league: 'arrmy', title: 'Exomaly vs B8', description: 'ArrMy · Ancient 13:10, Inferno 13:11',
      datetime: '08.12.2026', format: 'BO3', status: 'finished', result: 'WIN', score: '2 : 1',
      footnote: 'MVP: M4T1 (1.31)', streamUrl: '',
    },
    {
      league: 'turnieje', title: 'Exomaly vs SAW', description: 'Turnieje · Elisa Invitational · Anubis 11:13, Dust2 9:13',
      datetime: '04.12.2026', format: 'BO1', status: 'finished', result: 'LOSS', score: '1 : 2',
      footnote: 'MVP: SNIPER (1.19)', streamUrl: '',
    },
  ],

  news: [
    {
      category: 'TURNIEJ', date: '12.12.2026', title: 'Awans do fazy pucharowej ESL Challenger',
      body: 'Po pewnym zwycięstwie 2:0 nad Permittą drużyna zapewniła sobie miejsce w ćwierćfinale.',
      tag: 'DYWIZJA CS2',
    },
    {
      category: 'AKADEMIA', date: '05.12.2026', title: 'Nabór do Exomaly Academy na sezon 2027',
      body: 'Otwieramy testy dla młodych zawodników z rankingiem powyżej 2800 ELO na platformie FACEIT.',
      tag: 'REKRUTACJA',
    },
    {
      category: 'BOOTCAMP', date: '28.11.2026', title: 'Zimowe zgrupowanie w Warszawie',
      body: 'Pięcioosobowy skład przygotowuje nową pulę taktyk na mapy Mirage, Nuke i Ancient.',
      tag: 'TRENING',
    },
  ],

  partners: [
    { name: 'KRONOS GEAR', tag: 'PERYFERIA PRO' },
    { name: 'NEXUS FIBER', tag: 'ŁĄCZE GAMINGOWE' },
    { name: 'VOLT LABS', tag: 'SUPLEMENTACJA' },
    { name: 'CORE GAMING', tag: 'ODZIEŻ MECZOWA' },
  ],

  board: [
    {
      name: 'Jakub Kowalczyk', role: 'CEO', badge: 'CEO',
      description: 'Kierunek strategiczny, rozwój marki oraz relacje biznesowe organizacji.',
      footer: 'ZAŁOŻYCIEL · WARSZAWA',
    },
    {
      name: 'Tomasz Zielonka', role: 'SPORTS', badge: 'SPORTS',
      description: 'Zarządzanie dywizją CS2, planowanie turniejowe oraz program Akademii.',
      footer: 'DYREKTOR SPORTOWY',
    },
    {
      name: 'Patrycja Nowakowska', role: 'BIZDEV', badge: 'BIZDEV',
      description: 'Współpraca ze sponsorami, akcje mediowe i obsługa partnerów.',
      footer: 'HEAD OF PARTNERSHIPS',
    },
  ],

  streamers: [
    {
      name: 'Kuba „xKuba”', image: ex.streamerImages['Kuba xKuba'] ?? '', badge: 'TWITCH · LIVE',
      meta: '3200+ ELO', description: 'Codzienne streamy z FACEIT oraz taktyczne analizy dem z turniejów CS2.',
      linkLabel: 'TWITCH.TV/XKUBA_CS', link: 'https://twitch.tv/xkuba_cs',
    },
    {
      name: 'Maja „majuu”', image: ex.streamerImages['Maja majuu'] ?? '', badge: 'TWITCH & YT',
      meta: 'WATCHPARTY', description: 'Oficjalne watchparty podczas meczów Exomaly, wywiady i kulisy bootcampów.',
      linkLabel: 'TWITCH.TV/MAJUU', link: 'https://twitch.tv/majuu',
    },
    {
      name: 'Dawid „dawi”', image: ex.streamerImages['Dawid dawi'] ?? '', badge: 'KICK & TIKTOK',
      meta: 'PORADNIKI', description: 'Poradniki granatów, skróty z turniejów oraz wspólne granie z widzami.',
      linkLabel: 'KICK.COM/DAWI_CS2', link: 'https://kick.com/dawi_cs2',
    },
  ],

  socials: [
    { label: 'X / Twitter', url: 'https://x.com' },
    { label: 'Instagram', url: 'https://instagram.com' },
    { label: 'TikTok', url: 'https://tiktok.com' },
    { label: 'YouTube', url: 'https://youtube.com' },
    { label: 'Discord', url: 'https://discord.com' },
  ],

  privacy: [
    {
      label: '01 · ADMINISTRATOR', title: 'Exomaly Esports Sp. z o.o.',
      body: 'Siedziba w Warszawie. Kontakt w sprawach ochrony danych osobowych: kontakt@exomaly.gg.',
    },
    {
      label: '02 · ZAKRES DANYCH', title: 'Kontakt i zgłoszenia',
      body: 'Przetwarzamy wyłącznie dane przekazane dobrowolnie w korespondencji e-mail oraz zgłoszeniach do Akademii.',
    },
    {
      label: '03 · PRAWA UŻYTKOWNIKA', title: 'Dostęp i usunięcie',
      body: 'Masz prawo do wglądu, sprostowania oraz żądania usunięcia swoich danych w dowolnym momencie.',
    },
  ],
};
