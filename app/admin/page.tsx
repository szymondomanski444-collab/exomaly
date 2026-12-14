import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireSession } from '@/lib/auth';
import { countRecords } from '@/lib/content';
import { COLLECTIONS } from '@/lib/schema';
import { cardCls } from '@/lib/ui';

export default async function AdminHome() {
  const session = await requireSession();
  if (session.role !== 'owner') redirect('/admin/narzedzia');

  const keys = Object.keys(COLLECTIONS);
  const counts = await Promise.all(keys.map((key) => countRecords(key)));

  return (
    <main className="mx-auto max-w-6xl p-gutter-lg flex flex-col gap-gutter-lg">
      <h1 className="font-headline text-headline-lg text-on-surface">Pulpit</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        {keys.map((key, i) => {
          const def = COLLECTIONS[key];
          return (
            <Link key={key} href={def.singleton ? `/admin/${key}/site` : `/admin/${key}`} className={`${cardCls} flex flex-col gap-gutter-xs hover:-translate-y-0.5 transition-transform`}>
              <span className="font-headline text-headline-sm text-on-surface">{def.label}</span>
              <span className="font-mono text-mono-sm text-on-surface-variant">{def.singleton ? 'edycja' : `${counts[i]} pozycji`}</span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
