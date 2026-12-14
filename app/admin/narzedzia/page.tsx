import { requireSession } from '@/lib/auth';
import { getSettings, listRecords } from '@/lib/content';
import type { Match } from '@/lib/types';
import { btnCls, cardCls, inputCls } from '@/lib/ui';
import { setFeaturedAction } from '../actions';

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ match?: string; saved?: string }>;
}) {
  await requireSession();
  const sp = await searchParams;
  const [matches, settings] = await Promise.all([listRecords<Match>('matches'), getSettings()]);
  const finished = matches.filter((m) => m.status === 'finished');
  const selected =
    finished.find((m) => m.id === sp.match) ??
    finished.find((m) => m.id === settings.featuredMatchId) ??
    finished[0] ??
    null;

  return (
    <main className="mx-auto max-w-4xl p-gutter-lg flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg text-on-surface">Narzędzia</h1>
        <p className="font-body text-body-md text-on-surface-variant">Grafika wyniku po meczu. „Zapisz na stronie” pokazuje ją jako ostatni mecz na stronie głównej.</p>
      </div>

      {sp.saved && <p className="font-mono text-mono-sm text-on-surface">Zapisano na stronie.</p>}

      {finished.length === 0 ? (
        <p className="font-body text-body-md text-on-surface-variant">Brak zakończonych meczów. Dodaj wynik w sekcji Mecze.</p>
      ) : (
        <>
          <form method="get" className="flex flex-wrap items-end gap-gutter-sm">
            <label className="flex flex-col gap-1 flex-1 min-w-[16rem]">
              <span className="font-mono text-mono-sm uppercase text-on-surface-variant">Mecz</span>
              <select name="match" defaultValue={selected?.id} className={inputCls}>
                {finished.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} · {m.result} {m.score}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className={btnCls}>Pokaż grafikę</button>
          </form>

          {selected && (
            <section className="rounded bg-surface-container border-[3px] border-outline shadow-comic-lg p-gutter-xl flex flex-col items-center gap-gutter-md text-center">
              <span className="font-mono text-mono-sm uppercase tracking-widest text-on-surface-variant">{selected.datetime}</span>
              <div className="flex w-full items-center justify-between gap-gutter-md">
                <span className="font-headline text-headline-md text-on-surface">Exomaly</span>
                <span className="font-display text-display-md-mobile md:text-display-md text-on-surface bg-surface-container-high px-gutter-lg py-1.5 rounded border-[3px] border-outline shadow-comic tabular-nums">
                  {selected.score}
                </span>
                <span className="font-headline text-headline-md text-on-surface-variant">{selected.title.replace(/^Exomaly vs\s*/i, '')}</span>
              </div>
              <span className={`font-mono text-mono-sm px-3 py-1 rounded-sm border-2 border-outline ${selected.result === 'LOSS' ? 'bg-error text-on-error' : 'bg-success text-on-success'}`}>
                {selected.result === 'WIN' ? 'ZWYCIĘSTWO' : selected.result === 'LOSS' ? 'PORAŻKA' : 'REMIS'}
              </span>
              <p className="font-body text-body-md text-on-surface-variant">{selected.description}</p>
              {selected.footnote && <p className="font-mono text-mono-sm text-on-surface">{selected.footnote}</p>}
            </section>
          )}

          {selected && (
            <form action={setFeaturedAction} className="flex flex-wrap items-center gap-gutter-sm">
              <input type="hidden" name="matchId" value={selected.id} />
              <button type="submit" className={btnCls}>Zapisz na stronie</button>
              <a href="/" target="_blank" rel="noopener noreferrer" className="font-label text-label-md text-on-surface underline">Podgląd strony</a>
            </form>
          )}
        </>
      )}

      <section className={`${cardCls} font-body text-body-md text-on-surface-variant`}>
        Aktualny mecz na stronie zmienia się tylko po kliknięciu „Zapisz na stronie”.
      </section>
    </main>
  );
}
