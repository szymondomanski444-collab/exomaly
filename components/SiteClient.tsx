'use client';

import { useEffect, useState } from 'react';
import type { BoardMember, Match, News, Partner, Player, PrivacySection, Social, Streamer, StarterLeagueData, StarterLeagueMatch, StarterLeagueTeam } from '@/lib/types';
import type { FaceitStats } from '@/lib/faceit';
import { SOCIAL_ICON_PATHS } from '@/lib/social-icons';

export interface SiteData {
  settings: Record<string, string>;
  players: Player[];
  faceitStats: Record<string, FaceitStats | null>;
  starterleague: StarterLeagueData;
  matches: Match[];
  featured: Match | null;
  news: News[];
  partners: Partner[];
  board: BoardMember[];
  streamers: Streamer[];
  socials: Social[];
  privacy: PrivacySection[];
}

const TABS = [
  ['start', 'Start'],
  ['sklad', 'Drużyny'],
  ['mecze', 'Rozgrywki'],
  ['starterleague', 'StarterLeague'],
  ['o-nas', 'O nas'],
  ['partnerzy', 'Partnerzy'],
  ['zarzad', 'Zarząd'],
  ['aktualnosci', 'Aktualności'],
  ['streamerzy', 'Nasi streamerzy'],
  ['polityka', 'Polityka prywatności'],
] as const;
type TabId = (typeof TABS)[number][0];

const LEAGUES = [
  ['all', 'Wszystkie'],
  ['starter', 'StarterLeague'],
  ['arrmy', 'ArrMy'],
  ['turnieje', 'Turnieje'],
] as const;

const card = 'flex flex-col rounded bg-surface-container border-2 border-outline shadow-comic p-gutter-lg gap-gutter-md';
const pill = 'px-gutter-md py-1.5 rounded-full border-2 font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap';
const pillOn = 'bg-primary border-outline text-on-primary shadow-comic-sm';
const pillOff = 'border-transparent bg-surface-container text-on-surface hover:bg-surface-container-low hover:border-outline';
const resultCls: Record<string, string> = {
  WIN: 'bg-success text-on-success',
  LOSS: 'bg-error text-on-error',
  DRAW: 'bg-secondary text-on-secondary',
};

const SOCIAL_ICONS: { match: RegExp; slug: string; color: string }[] = [
  { match: /^(x|x \/ twitter|twitter)$/i, slug: 'x', color: 'currentColor' },
  { match: /instagram/i, slug: 'instagram', color: '#E4405F' },
  { match: /tiktok/i, slug: 'tiktok', color: 'currentColor' },
  { match: /youtube/i, slug: 'youtube', color: '#FF0000' },
  { match: /discord/i, slug: 'discord', color: '#5865F2' },
  { match: /twitch/i, slug: 'twitch', color: '#9146FF' },
  { match: /facebook/i, slug: 'facebook', color: '#1877F2' },
];

function BrandIcon({ slug, color }: { slug: string; color: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill={color}>
      <path d={SOCIAL_ICON_PATHS[slug]} />
    </svg>
  );
}

function SocialIcon({ label }: { label: string }) {
  const icon = SOCIAL_ICONS.find((i) => i.match.test(label.trim()));
  if (!icon) return null;
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill={icon.color}>
      <path d={SOCIAL_ICON_PATHS[icon.slug]} />
    </svg>
  );
}

const isExomaly = (name: string) => /exomaly/i.test(name);

function TeamMini({ team }: { team: StarterLeagueTeam }) {
  return (
    <span className="inline-flex items-center gap-2 min-w-0">
      {team.logo && <img src={team.logo} alt="" loading="lazy" className="h-5 w-5 object-contain shrink-0" />}
      <span className="truncate">{team.name}</span>
    </span>
  );
}

function LeagueMatch({ m }: { m: StarterLeagueMatch }) {
  const highlight = isExomaly(m.team1.name) || isExomaly(m.team2.name);
  return (
    <li className={`rounded border-2 border-outline p-gutter-sm flex flex-col gap-1 ${highlight ? 'bg-secondary text-on-secondary' : 'bg-surface-container-low'}`}>
      <span className="font-mono text-mono-sm opacity-80">
        {m.status === 'live' ? 'NA ŻYWO' : `${m.date} · ${m.time}`} · {m.division} · BO{m.bestOf}
      </span>
      <div className="flex items-center justify-between gap-gutter-sm font-body text-body-md">
        <span className={`flex-1 min-w-0 ${m.winnerId === m.team1.id ? 'font-bold' : ''}`}><TeamMini team={m.team1} /></span>
        <span className="font-headline tabular-nums shrink-0">{m.score || 'vs'}</span>
        <span className={`flex-1 min-w-0 flex justify-end ${m.winnerId === m.team2.id ? 'font-bold' : ''}`}><TeamMini team={m.team2} /></span>
      </div>
    </li>
  );
}

function PartnerCardBody({ x }: { x: Partner }) {
  return (
    <>
      <div className="aspect-[4/3] bg-surface-container-high border-b-2 border-outline flex items-center justify-center overflow-hidden">
        {x.image ? (
          <img src={x.image} alt={x.name} className="w-full h-full object-contain p-gutter-md" />
        ) : (
          <span className="font-headline text-headline-sm text-on-surface-variant">{x.name.slice(0, 2)}</span>
        )}
      </div>
      <div className="p-gutter-lg flex flex-col gap-gutter-xs">
        <h3 className="font-headline text-headline-sm text-on-surface">{x.name}</h3>
        {x.tag && <p className="font-mono text-mono-sm text-on-surface-variant">{x.tag}</p>}
      </div>
    </>
  );
}

function BoardCard({ member }: { member: BoardMember }) {
  return (
    <article className={`${card} w-full max-w-sm`}>
      <div className="flex items-start justify-between gap-gutter-sm">
        <div>
          <h3 className="font-headline text-headline-sm text-on-surface">{member.name}</h3>
          {member.role && <p className="font-mono text-mono-sm text-on-surface-variant mt-1">{member.role}</p>}
          {member.description && <p className="font-body text-body-md text-on-surface-variant mt-2">{member.description}</p>}
        </div>
        {member.badge && <span className="font-mono text-mono-sm text-on-secondary bg-secondary px-2 py-0.5 rounded-sm border-2 border-outline shrink-0">{member.badge}</span>}
      </div>
      {member.footer && (
        <footer className="pt-gutter-sm border-t-2 border-outline">
          <span className="font-mono text-mono-sm text-on-surface-variant">{member.footer}</span>
        </footer>
      )}
    </article>
  );
}

function BoardNode({ member, childrenOf, nested }: { member: BoardMember; childrenOf: (id: string) => BoardMember[]; nested: boolean }) {
  const kids = childrenOf(member.id);
  return (
    <li className="flex flex-col items-center">
      {nested && <div className="w-0.5 h-6 bg-outline" aria-hidden="true" />}
      <BoardCard member={member} />
      {kids.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-x-gutter-lg w-full">
          {kids.length > 1 && (
            <li aria-hidden="true" className="w-full flex justify-center pt-0">
              <div className="w-3/4 h-0.5 bg-outline" />
            </li>
          )}
          {kids.map((kid) => (
            <BoardNode key={kid.id} member={kid} childrenOf={childrenOf} nested />
          ))}
        </ul>
      )}
    </li>
  );
}

/** Drzewo zarządu: osoba bez „Podlega pod” jest na górze, pod nią ludzie, którzy jej podlegają. */
function BoardTree({ members }: { members: BoardMember[] }) {
  const ids = new Set(members.map((m) => m.id));
  const sorted = [...members].sort((a, b) => a.position - b.position);

  // Przełożony musi istnieć i nie może tworzyć pętli (A podlega B, B podlega A),
  // inaczej te osoby nigdy nie trafiłyby na drzewo.
  const parent = new Map<string, string | null>();
  for (const m of sorted) {
    parent.set(m.id, m.reportsTo && ids.has(m.reportsTo) && m.reportsTo !== m.id ? m.reportsTo : null);
  }
  for (const m of sorted) {
    const seen = new Set<string>([m.id]);
    let up = parent.get(m.id) ?? null;
    while (up) {
      if (seen.has(up)) {
        parent.set(m.id, null);
        break;
      }
      seen.add(up);
      up = parent.get(up) ?? null;
    }
  }

  const roots = sorted.filter((m) => !parent.get(m.id));
  const childrenOf = (id: string) => sorted.filter((m) => parent.get(m.id) === id);
  return (
    <ul className="flex flex-col items-center gap-gutter-xl w-full">
      {roots.map((root) => (
        <BoardNode key={root.id} member={root} childrenOf={childrenOf} nested={false} />
      ))}
    </ul>
  );
}

export default function SiteClient(d: SiteData) {
  const [tab, setTab] = useState<TabId>('start');
  const [group, setGroup] = useState<'main' | 'academy'>('main');
  const [view, setView] = useState<'upcoming' | 'finished'>('upcoming');
  const [league, setLeague] = useState<string>('all');
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlayerId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const s = d.settings;
  const go = (t: TabId) => {
    setTab(t);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };
  const player = d.players.find((p) => p.id === playerId) ?? null;
  const roster = d.players.filter((p) => p.group === group);
  const matches = d.matches.filter((m) => m.status === view && (league === 'all' || m.league === league));
  const opponent = d.featured ? d.featured.title.replace(/^Exomaly vs\s*/i, '') : '—';
  const liveUrl = s.liveUrl || '#';

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="comic-rays absolute left-1/2 top-[48%] w-[240vmax] h-[240vmax]" />
      </div>

      <header className="sticky top-0 z-30 pt-gutter-md px-page-margin">
        <div className="max-w-7xl mx-auto rounded bg-surface-container border-2 border-outline shadow-comic px-gutter-md h-16 flex items-center justify-between gap-gutter-md">
          <button type="button" onClick={() => go('start')} className="flex items-center gap-gutter-sm shrink-0">
            <img src="/logo.png" alt="Logo Exomaly" className="w-8 h-8 rounded-sm border-2 border-outline bg-outline object-contain" />
            <span className="font-headline text-label-lg uppercase tracking-wide">EXOMALY</span>
          </button>

          <nav aria-label="Nawigacja główna" className="hidden lg:flex items-center gap-0.5">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => go(id)}
                aria-current={tab === id ? 'page' : undefined}
                className={`${pill} ${tab === id ? pillOn : 'border-transparent hover:bg-surface-container-low hover:border-outline text-on-surface'}`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <a href={liveUrl} target="_blank" rel="noopener noreferrer" aria-label="Transmisja" className="w-9 h-9 rounded-full bg-surface-container-low border-2 border-outline shadow-comic-sm flex items-center justify-center hover:bg-secondary">
              <span className="material-symbols-outlined text-title-md text-on-surface" aria-hidden="true">live_tv</span>
            </a>
            {s.contactEmail && (
              <a href={`mailto:${s.contactEmail}`} aria-label="Kontakt" className="w-9 h-9 rounded-full bg-primary border-2 border-outline shadow-comic-sm flex items-center justify-center hover:bg-secondary">
                <span className="material-symbols-outlined text-title-md text-on-primary" aria-hidden="true">mail</span>
              </a>
            )}
            <button type="button" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)} className="lg:hidden w-9 h-9 rounded-full bg-surface-container-low border-2 border-outline shadow-comic-sm flex items-center justify-center">
              <span className="material-symbols-outlined text-title-md text-on-surface" aria-hidden="true">{menuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav aria-label="Menu mobilne" className="lg:hidden max-w-7xl mx-auto mt-gutter-sm rounded bg-surface-container border-2 border-outline shadow-comic p-gutter-sm grid grid-cols-2 gap-gutter-xs">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" onClick={() => go(id)} className={`${pill} ${tab === id ? pillOn : pillOff}`}>
                {label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1 flex flex-col relative z-10">
        {tab === 'start' && (
          <section className="w-full max-w-7xl mx-auto px-page-margin py-gutter-md flex flex-col items-center text-center gap-gutter-md">
            <h1 className="font-hero text-display-lg-mobile md:text-display-poster uppercase text-on-surface comic-title-shadow comic-float select-none">
              EXOMALY
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">{s.heroDescription}</p>

            <div className="relative w-full max-w-lg mt-gutter-sm">
              <span className="comic-wiggle absolute -top-3 left-6 z-10 inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-secondary text-on-secondary border-2 border-outline shadow-comic-sm font-mono text-mono-sm uppercase tracking-wider">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">bolt</span>
                <span>OSTATNI MECZ</span>
              </span>
              <article className="w-full rounded-lg bg-surface-container border-[3px] border-outline shadow-comic-lg px-gutter-lg py-gutter-lg pt-gutter-xl flex items-center justify-between gap-gutter-md">
                <span className="font-headline text-headline-md text-on-surface">Exomaly</span>
                <span className="font-display text-headline-lg text-on-surface bg-surface-container-high px-gutter-lg py-1.5 rounded border-[3px] border-outline shadow-comic rotate-2 tabular-nums">
                  {d.featured?.score || '—'}
                </span>
                <span className="font-headline text-headline-md text-on-surface-variant">{opponent}</span>
              </article>
              {d.featured && (
                <p className="mt-gutter-sm font-mono text-mono-sm text-on-surface-variant">
                  {d.featured.result || '—'} · {d.featured.description}
                </p>
              )}
            </div>

            <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="mt-gutter-xs inline-flex items-center gap-gutter-sm px-gutter-xl py-3 rounded-full bg-primary border-2 border-outline shadow-comic font-label text-label-lg text-on-primary hover:bg-secondary hover:-translate-y-0.5 transition-all duration-state-change ease-state-change">
              <span className="material-symbols-outlined text-title-lg animate-pulse" aria-hidden="true">live_tv</span>
              <span>Oglądaj trwający mecz</span>
            </a>

            {d.socials.length > 0 && (
              <div className="mt-gutter-sm flex flex-col items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-on-surface-variant uppercase tracking-widest">SOCIAL MEDIA</span>
                <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                  {d.socials.map((x) => (
                    <a key={x.id} href={x.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-gutter-md py-1.5 rounded-full bg-surface-container border-2 border-outline shadow-comic-sm font-label text-label-md text-on-surface hover:bg-primary hover:text-on-primary hover:-translate-y-0.5 transition-all duration-state-change ease-state-change">
                      <SocialIcon label={x.label} />
                      <span>{x.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
            {d.partners.length > 0 && (
              <div className="w-full mt-gutter-lg flex flex-col items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-on-surface-variant uppercase tracking-widest">Nasi partnerzy</span>
                <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                  {d.partners.map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => setTab('partnerzy')}
                      className="inline-flex items-center gap-2 px-gutter-md py-1.5 rounded-full bg-surface-container border-2 border-outline shadow-comic-sm font-label text-label-md text-on-surface hover:bg-primary hover:text-on-primary hover:-translate-y-0.5 transition-all duration-state-change ease-state-change"
                    >
                      {x.image ? (
                        <img src={x.image} alt="" className="h-6 w-6 rounded-full object-contain bg-surface-container-high border-2 border-outline" />
                      ) : (
                        <span aria-hidden="true" className="h-6 w-6 rounded-full bg-surface-container-high border-2 border-outline flex items-center justify-center font-headline text-[10px] leading-none text-on-surface">{x.name.slice(0, 2)}</span>
                      )}
                      <span>{x.name}</span>
                      {x.tag && <span className="font-mono text-mono-sm text-on-surface-variant">{x.tag}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {tab === 'sklad' && (
          <section className="w-full max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-md">
                <h2 className="font-headline text-headline-lg text-on-surface">{group === 'main' ? 'Główny skład CS2' : 'Akademia CS2'}</h2>
                <div className="inline-flex items-center p-1 rounded-full bg-surface-container border-2 border-outline shadow-comic-sm gap-1">
                  {(['main', 'academy'] as const).map((g) => (
                    <button key={g} type="button" onClick={() => setGroup(g)} className={`${pill} ${group === g ? pillOn : 'border-transparent text-on-surface-variant'}`}>
                      {g === 'main' ? 'Główny skład' : 'Akademia'}
                    </button>
                  ))}
                </div>
              </div>
              <span className="font-mono text-mono-sm text-on-surface bg-secondary px-3 py-1 rounded-full border-2 border-outline shadow-comic-sm tabular-nums">
                {group === 'main' ? s.rosterMainMeta : s.rosterAcademyMeta}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-stretch">
              {roster.map((p) => (
                <button key={p.id} type="button" onClick={() => setPlayerId(p.id)} className="flex flex-col text-left h-full rounded bg-surface-container border-2 border-outline shadow-comic overflow-hidden hover:-translate-y-1 transition-transform duration-150">
                  <div className="aspect-[3/4] bg-primary border-b-2 border-outline overflow-hidden">
                    {p.image && <img src={p.image} alt={`${p.nick} — ${p.role}`} className="w-full h-full object-cover object-top grayscale contrast-125" />}
                  </div>
                  <div className="p-gutter-md flex flex-col justify-between gap-gutter-sm flex-1">
                    <div className="flex items-start justify-between gap-gutter-xs">
                      <div>
                        <h3 className="font-headline text-headline-sm text-on-surface">{p.nick}</h3>
                        <p className="font-body text-body-md text-on-surface-variant">{p.name}</p>
                      </div>
                      <span className="font-mono text-mono-sm text-on-secondary px-2 py-0.5 rounded-sm bg-secondary border-2 border-outline">{p.role}</span>
                    </div>
                    <div className="pt-gutter-sm border-t-2 border-outline flex items-center justify-between font-mono text-mono-sm tabular-nums">
                      <span className="text-on-surface-variant">RATING {p.rating}</span>
                      <span className="text-on-surface">{p.adr} ADR</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {tab === 'starterleague' && (
          <section className="w-full max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">StarterLeague</h2>
              <p className="font-body text-body-md text-on-surface-variant">Tabele dywizji i mecze ligi. Drużyna Exomaly jest wyróżniona.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-start">
              <div className="flex flex-col gap-gutter-lg">
                {d.starterleague.standings.length === 0 && (
                  <article className={card}>
                    <h3 className="font-headline text-headline-sm text-on-surface">Tabela</h3>
                    <p className="font-body text-body-md text-on-surface-variant">Tabela pojawi się wkrótce.</p>
                  </article>
                )}
                {d.starterleague.standings.map((st) => (
                  <article key={st.division} className={card}>
                    <h3 className="font-headline text-headline-sm text-on-surface">{st.division}</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left font-mono text-mono-sm text-on-surface">
                        <thead>
                          <tr className="text-on-surface-variant">
                            <th className="py-2 pr-2">#</th>
                            <th className="py-2 pr-2">Drużyna</th>
                            <th className="py-2 pr-2 text-right">M</th>
                            <th className="py-2 pr-2 text-right">W</th>
                            <th className="py-2 pr-2 text-right">L</th>
                            <th className="py-2 pr-2 text-right">+/-</th>
                            <th className="py-2 text-right">Pkt</th>
                          </tr>
                        </thead>
                        <tbody>
                          {st.rows.map((r) => (
                            <tr key={`${r.rank}-${r.team.id}`} className={`border-t-2 border-outline ${isExomaly(r.team.name) ? 'bg-secondary text-on-secondary' : ''}`}>
                              <td className="py-2 pr-2">{r.rank}</td>
                              <td className="py-2 pr-2 min-w-0"><TeamMini team={r.team} /></td>
                              <td className="py-2 pr-2 text-right">{r.played}</td>
                              <td className="py-2 pr-2 text-right">{r.wins}</td>
                              <td className="py-2 pr-2 text-right">{r.losses}</td>
                              <td className="py-2 pr-2 text-right">{r.diff > 0 ? `+${r.diff}` : r.diff}</td>
                              <td className="py-2 text-right font-bold">{r.points}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </article>
                ))}
              </div>
              <article className={card}>
                <h3 className="font-headline text-headline-sm text-on-surface">Mecze</h3>
                {d.starterleague.matches.length === 0 ? (
                  <p className="font-body text-body-md text-on-surface-variant">Mecze pojawią się wkrótce.</p>
                ) : (
                  <ul className="flex flex-col gap-gutter-sm">
                    {d.starterleague.matches.map((m) => (
                      <LeagueMatch key={`${m.status}-${m.id}`} m={m} />
                    ))}
                  </ul>
                )}
              </article>
            </div>
          </section>
        )}

        {tab === 'mecze' && (
          <section className="w-full max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-lg text-on-surface">Harmonogram i wyniki</h2>
                <p className="font-body text-body-md text-on-surface-variant">Oficjalne spotkania dywizji CS2 w ligach i turniejach.</p>
              </div>
              <div className="inline-flex items-center p-1 rounded-full bg-surface-container border-2 border-outline shadow-comic-sm gap-1">
                {(['upcoming', 'finished'] as const).map((v) => (
                  <button key={v} type="button" onClick={() => setView(v)} className={`${pill} px-gutter-lg py-2 ${view === v ? pillOn : 'border-transparent text-on-surface-variant'}`}>
                    {v === 'upcoming' ? 'Nadchodzące' : 'Ostatnie wyniki'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {LEAGUES.map(([id, label]) => (
                <button key={id} type="button" onClick={() => setLeague(id)} className={`${pill} ${league === id ? pillOn : pillOff}`}>
                  {label}
                </button>
              ))}
            </div>

            {(() => {
              const showPanel = league !== 'starter';
              const showApi = league === 'all' || league === 'starter';
              const apiMatches = d.starterleague.matches.filter((m) => (view === 'upcoming' ? m.status !== 'finished' : m.status === 'finished'));
              const panelList = showPanel ? matches : [];
              const apiList = showApi ? apiMatches : [];
              if (panelList.length === 0 && apiList.length === 0) {
                return <p className="font-body text-body-md text-on-surface-variant">Brak meczów w tej kategorii.</p>;
              }
              return (
                <ul className="flex flex-col gap-gutter-sm">
                  {panelList.map((m) => (
                    <li key={m.id} className="rounded bg-surface-container border-2 border-outline shadow-comic-sm p-gutter-md flex flex-col gap-1">
                      <span className="font-mono text-mono-sm text-on-surface-variant">{m.datetime} · {m.format}</span>
                      <span className="font-headline text-headline-sm text-on-surface">{m.title}</span>
                      {m.description && <span className="font-body text-body-md text-on-surface-variant">{m.description}</span>}
                      {m.score && <span className="font-mono text-mono-sm text-on-surface tabular-nums">{m.score}</span>}
                    </li>
                  ))}
                  {apiList.map((m) => (
                    <LeagueMatch key={`api-${m.status}-${m.id}`} m={m} />
                  ))}
                </ul>
              );
            })()}
          </section>
        )}

        {tab === 'zarzad' && (
          <section className="w-full max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">Zarząd i sztab</h2>
              <p className="font-body text-body-md text-on-surface-variant">Osoby odpowiedzialne za rozwój sportowy, operacje i partnerstwa Exomaly.</p>
            </div>
            <BoardTree members={d.board} />
          </section>
        )}

        {tab === 'aktualnosci' && (
          <section className="w-full max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">Aktualności</h2>
              <p className="font-body text-body-md text-on-surface-variant">Najnowsze komunikaty z życia organizacji i dywizji Counter-Strike 2.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {d.news.map((n) => (
                <article key={n.id} className={`${card} justify-between h-full`}>
                  <header className="flex items-center justify-between gap-gutter-sm">
                    {n.category && <span className="font-mono text-mono-sm text-on-secondary bg-secondary px-2.5 py-0.5 rounded-full border-2 border-outline">{n.category}</span>}
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">{n.date}</span>
                  </header>
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-headline text-headline-sm text-on-surface">{n.title}</h3>
                    <p className="font-body text-body-md text-on-surface-variant">{n.body}</p>
                  </div>
                  {n.tag && (
                    <footer className="pt-gutter-sm border-t-2 border-outline">
                      <span className="font-mono text-mono-sm text-on-surface-variant">{n.tag}</span>
                    </footer>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === 'partnerzy' && (
          <section className="w-full max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">Nasi partnerzy</h2>
              <p className="font-body text-body-md text-on-surface-variant">Firmy, które wspierają Exomaly.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {d.partners.map((x) => (
                <article key={x.id} className="flex flex-col h-full rounded bg-surface-container border-2 border-outline shadow-comic overflow-hidden hover:-translate-y-0.5 transition-transform duration-state-change ease-state-change">
                  {x.link ? (
                    <a href={x.link} target="_blank" rel="noopener noreferrer" className="flex flex-col h-full">
                      <PartnerCardBody x={x} />
                    </a>
                  ) : (
                    <PartnerCardBody x={x} />
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === 'streamerzy' && (
          <section className="w-full max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">Nasi streamerzy</h2>
              <p className="font-body text-body-md text-on-surface-variant">Twórcy i ambasadorzy transmitujący rozgrywki CS2 oraz życie organizacji.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {d.streamers.map((st) => (
                <article key={st.id} className="flex flex-col h-full rounded bg-surface-container border-2 border-outline shadow-comic overflow-hidden">
                  <div className="aspect-[4/3] bg-primary border-b-2 border-outline overflow-hidden">
                    {st.image && <img src={st.image} alt={st.name} className="w-full h-full object-cover object-top grayscale contrast-125" />}
                  </div>
                  <div className="p-gutter-lg flex flex-col justify-between gap-gutter-md flex-1">
                    <header className="flex items-center justify-between gap-gutter-sm">
                      {st.badge && <span className="font-mono text-mono-sm text-on-secondary bg-secondary px-2.5 py-0.5 rounded-full border-2 border-outline">{st.badge}</span>}
                      {st.meta && <span className="font-mono text-mono-sm text-on-surface-variant">{st.meta}</span>}
                    </header>
                    <div className="flex flex-col gap-gutter-xs">
                      <h3 className="font-headline text-headline-sm text-on-surface">{st.name}</h3>
                      <p className="font-body text-body-md text-on-surface-variant">{st.description}</p>
                    </div>
                    {st.link && (
                      <footer className="pt-gutter-sm border-t-2 border-outline">
                        <a href={st.link} target="_blank" rel="noopener noreferrer" className="font-mono text-mono-sm text-on-surface hover:underline">{st.linkLabel || st.link}</a>
                      </footer>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === 'polityka' && (
          <section className="w-full max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface">Polityka prywatności</h2>
              <p className="font-body text-body-md text-on-surface-variant">Zasady przetwarzania danych osobowych w serwisie Exomaly.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {d.privacy.map((p) => (
                <article key={p.id} className={`${card} h-full`}>
                  {p.label && <span className="font-mono text-mono-sm text-on-surface-variant">{p.label}</span>}
                  <h3 className="font-headline text-headline-sm text-on-surface">{p.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">{p.body}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer id="kontakt" className="border-t-2 border-outline bg-surface-container mt-auto">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <img src="/logo.png" alt="" className="w-7 h-7 rounded-sm border-2 border-outline bg-outline object-contain" />
            <span className="font-body text-body-md text-on-surface-variant">{s.copyright}</span>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-lg">
            {s.contactEmail && (
              <a href={`mailto:${s.contactEmail}`} className="font-mono text-mono-sm text-on-surface hover:underline">{s.contactEmail.toUpperCase()}</a>
            )}
            {TABS.map(([id, label]) => (
              <button key={id} type="button" onClick={() => go(id)} className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface uppercase">
                {label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {player && (
        <div role="dialog" aria-modal="true" aria-label={`Profil ${player.nick}`} onClick={() => setPlayerId(null)} className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/80">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl rounded-lg bg-surface-container border-[3px] border-outline shadow-comic-lg overflow-hidden comic-pop">
            <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b-2 border-outline bg-surface-container-low">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-on-secondary bg-secondary px-2.5 py-0.5 rounded-sm border-2 border-outline">{player.role}</span>
                <span className="font-mono text-mono-sm text-on-surface-variant uppercase">Profil zawodnika · CS2</span>
              </div>
              <button type="button" onClick={() => setPlayerId(null)} aria-label="Zamknij profil" className="w-8 h-8 rounded-full bg-primary text-on-primary border-2 border-outline shadow-comic-sm flex items-center justify-center hover:bg-secondary">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
              </button>
            </div>
            <div className="p-gutter-lg grid grid-cols-1 sm:grid-cols-12 gap-gutter-lg items-center">
              <div className="sm:col-span-5">
                <div className="aspect-[3/4] rounded border-2 border-outline shadow-comic overflow-hidden bg-surface-container-low">
                  {player.image && <img src={player.image} alt={`${player.nick} — ${player.role}`} className="w-full h-full object-cover object-top grayscale contrast-125" />}
                </div>
              </div>
              <div className="sm:col-span-7 flex flex-col gap-gutter-md">
                <div>
                  <h3 className="font-display text-display-md-mobile md:text-display-md text-on-surface">{player.nick}</h3>
                  <p className="font-body text-body-lg text-on-surface-variant">{player.name}</p>
                </div>
                {d.faceitStats[player.id] && (() => {
                  const fs = d.faceitStats[player.id];
                  return (
                    <div className="rounded bg-surface-container border-2 border-outline shadow-comic-sm p-gutter-md flex flex-col gap-gutter-md">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="inline-flex items-center gap-2 font-label text-label-md text-on-surface">
                          <BrandIcon slug="faceit" color="#FF5500" />
                          FACEIT · CS2
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-on-secondary border-2 border-outline shadow-comic-sm font-mono text-mono-sm uppercase">
                          LVL <span className="font-headline text-title-md leading-none">{fs?.level || '—'}</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
                        {[
                          ['ELO', fs?.elo],
                          ['MECZE', fs?.matches],
                          ['WIN %', fs?.winRate],
                          ['K/D', fs?.kd],
                          ['HS %', fs?.hs],
                        ].map(([label, value]) => (
                          <div key={label} className="rounded bg-surface-container-low border-2 border-outline px-gutter-sm py-2 flex flex-col">
                            <span className="font-mono text-mono-sm text-on-surface-variant">{label}</span>
                            <span className="font-headline text-title-md text-on-surface tabular-nums">{value || '—'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
                {(player.steamUrl || player.faceitUrl) && (
                  <div className="flex flex-wrap gap-gutter-sm">
                    {player.steamUrl && (
                      <a href={player.steamUrl} target="_blank" rel="noopener noreferrer" aria-label="Profil Steam" className="inline-flex items-center gap-2 px-gutter-md py-1.5 rounded-full bg-surface-container-low border-2 border-outline shadow-comic-sm font-label text-label-md text-on-surface hover:bg-primary hover:text-on-primary hover:-translate-y-0.5 transition-all duration-state-change ease-state-change">
                        <BrandIcon slug="steam" color="currentColor" />
                        Steam
                      </a>
                    )}
                    {player.faceitUrl && (
                      <a href={player.faceitUrl} target="_blank" rel="noopener noreferrer" aria-label="Profil FACEIT" className="inline-flex items-center gap-2 px-gutter-md py-1.5 rounded-full bg-surface-container-low border-2 border-outline shadow-comic-sm font-label text-label-md text-on-surface hover:bg-primary hover:text-on-primary hover:-translate-y-0.5 transition-all duration-state-change ease-state-change">
                        <BrandIcon slug="faceit" color="#FF5500" />
                        FACEIT
                      </a>
                    )}
                  </div>
                )}
                {player.gear && (
                  <div className="pt-gutter-sm border-t-2 border-outline flex flex-col gap-1">
                    <span className="font-mono text-mono-sm text-on-surface-variant uppercase">Sprzęt i ustawienia</span>
                    <p className="font-body text-body-md text-on-surface">{player.gear}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
