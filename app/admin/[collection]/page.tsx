import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireOwner } from '@/lib/auth';
import { listRecords, type Rec } from '@/lib/content';
import { COLLECTIONS, isCollection } from '@/lib/schema';
import { btnCls, cardCls, dangerBtnCls, ghostBtnCls } from '@/lib/ui';
import { deleteRecordAction } from '../actions';

export default async function CollectionList({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  await requireOwner();
  const { collection } = await params;
  const sp = await searchParams;
  if (!isCollection(collection)) notFound();

  const def = COLLECTIONS[collection];
  if (def.singleton) redirect(`/admin/${collection}/site`);

  const rows = await listRecords<Rec>(collection);

  return (
    <main className="mx-auto max-w-5xl p-gutter-lg flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <h1 className="font-headline text-headline-lg text-on-surface">{def.label}</h1>
        <Link href={`/admin/${collection}/new`} className={btnCls}>+ Dodaj</Link>
      </div>

      {sp.saved && <p className="font-mono text-mono-sm text-on-surface">Zapisano.</p>}
      {sp.deleted && <p className="font-mono text-mono-sm text-on-surface">Usunięto.</p>}

      {rows.length === 0 && <p className="font-body text-body-md text-on-surface-variant">Brak pozycji. Dodaj pierwszą.</p>}

      <ul className="flex flex-col gap-gutter-sm">
        {rows.map((row) => (
          <li key={row.id} className={`${cardCls} p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md`}>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-on-surface-variant">#{row.position}</span>
              <span className="font-headline text-headline-sm text-on-surface">{String(row[def.titleField] ?? '—')}</span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <Link href={`/admin/${collection}/${row.id}`} className={ghostBtnCls}>Edytuj</Link>
              <form action={deleteRecordAction.bind(null, collection, row.id)}>
                <button type="submit" className={dangerBtnCls}>Usuń</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
