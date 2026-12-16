import SiteClient from '@/components/SiteClient';
import { getSettings, listRecords } from '@/lib/content';
import type { BoardMember, Match, News, Partner, Player, PrivacySection, Social, Streamer } from '@/lib/types';
import { getFaceitStats, type FaceitStats } from '@/lib/faceit';
import { getStarterLeagueData } from '@/lib/starterleague';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [settings, players, matches, news, partners, board, streamers, socials, privacy] = await Promise.all([
    getSettings(),
    listRecords<Player>('players'),
    listRecords<Match>('matches'),
    listRecords<News>('news'),
    listRecords<Partner>('partners'),
    listRecords<BoardMember>('board'),
    listRecords<Streamer>('streamers'),
    listRecords<Social>('socials'),
    listRecords<PrivacySection>('privacy'),
  ]);

  const featured =
    matches.find((m) => m.id === settings.featuredMatchId) ??
    matches.find((m) => m.status === 'finished') ??
    null;

  const faceitStats: Record<string, FaceitStats | null> = {};
  await Promise.all(
    players.map(async (player) => {
      faceitStats[player.id] = player.faceitUrl ? await getFaceitStats(player.faceitUrl) : null;
    }),
  );

  const starterleague = await getStarterLeagueData();

  return (
    <SiteClient
      starterleague={starterleague}
      faceitStats={faceitStats}
      settings={settings}
      players={players}
      matches={matches}
      featured={featured}
      news={news}
      partners={partners}
      board={board}
      streamers={streamers}
      socials={socials}
      privacy={privacy}
    />
  );
}
