import Link from 'next/link';
import type { ReactNode } from 'react';
import { getSession } from '@/lib/auth';
import { COLLECTIONS } from '@/lib/schema';
import { btnCls, ghostBtnCls } from '@/lib/ui';
import { logoutAction, publishAction } from './actions';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) return <div className="min-h-screen">{children}</div>;

  const owner = session.role === 'owner';

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body">
      <header className="sticky top-0 z-30 border-b-2 border-outline bg-surface-container px-gutter-lg py-gutter-sm flex flex-wrap items-center gap-gutter-md">
        <span className="font-headline text-headline-sm">EXOMALY · PANEL</span>
        <span className="font-mono text-mono-sm text-on-surface-variant">
          {session.username} · {owner ? 'właściciel' : 'grafiki wyników'}
        </span>
        <nav className="flex flex-wrap items-center gap-gutter-xs ml-auto">
          {owner && (
            <>
              <Link className={ghostBtnCls} href="/admin">Pulpit</Link>
              {Object.entries(COLLECTIONS).map(([key, def]) => (
                <Link key={key} className={ghostBtnCls} href={def.singleton ? `/admin/${key}/site` : `/admin/${key}`}>
                  {def.label}
                </Link>
              ))}
              <Link className={ghostBtnCls} href="/admin/users">Konta</Link>
            </>
          )}
          <Link className={ghostBtnCls} href="/admin/narzedzia">Narzędzia</Link>
          <form action={publishAction}>
            <button type="submit" className={btnCls}>Zapisz na stronie</button>
          </form>
          <a className={ghostBtnCls} href="/" target="_blank" rel="noopener noreferrer">Podgląd</a>
          <form action={logoutAction}>
            <button type="submit" className={ghostBtnCls}>Wyloguj</button>
          </form>
        </nav>
      </header>
      {children}
    </div>
  );
}
