import { requireOwner, listUsers } from '@/lib/auth';
import { btnCls, cardCls, dangerBtnCls, inputCls } from '@/lib/ui';
import { createUserAction, deleteUserAction, setPasswordAction } from '../actions';

const ERRORS: Record<string, string> = {
  login: 'Login: 2–32 znaki, małe litery, cyfry, „_” lub „-”.',
  haslo: 'Hasło musi mieć min. 8 znaków.',
  istnieje: 'Konto o takim loginie już istnieje.',
  self: 'Nie możesz usunąć własnego konta.',
};

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string; deleted?: string }>;
}) {
  const me = await requireOwner();
  const sp = await searchParams;
  const users = await listUsers();

  return (
    <main className="mx-auto max-w-4xl p-gutter-lg flex flex-col gap-gutter-lg">
      <h1 className="font-headline text-headline-lg text-on-surface">Konta</h1>

      {sp.error && (
        <p className="font-body text-body-md border-2 border-outline rounded-sm px-gutter-sm py-2 bg-surface-container-high">
          {ERRORS[sp.error] ?? 'Coś poszło nie tak.'}
        </p>
      )}
      {sp.saved && <p className="font-mono text-mono-sm text-on-surface">Zapisano.</p>}
      {sp.deleted && <p className="font-mono text-mono-sm text-on-surface">Usunięto konto.</p>}

      <section className={`${cardCls} flex flex-col gap-gutter-md`}>
        <h2 className="font-headline text-headline-sm text-on-surface">Dodaj konto</h2>
        <form action={createUserAction} className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-sm items-end">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm uppercase text-on-surface-variant">Login</span>
            <input name="username" required className={inputCls} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm uppercase text-on-surface-variant">Hasło (min. 8)</span>
            <input name="password" type="password" required minLength={8} className={inputCls} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm uppercase text-on-surface-variant">Rola</span>
            <select name="role" className={inputCls} defaultValue="graphics">
              <option value="graphics">Grafiki wyników (tylko Narzędzia)</option>
              <option value="owner">Właściciel (pełny dostęp)</option>
            </select>
          </label>
          <button type="submit" className={btnCls}>Dodaj</button>
        </form>
      </section>

      <ul className="flex flex-col gap-gutter-sm">
        {users.map((u) => (
          <li key={u.username} className={`${cardCls} p-gutter-md flex flex-col gap-gutter-sm`}>
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-headline text-headline-sm text-on-surface">{u.username}</span>
                <span className="font-mono text-mono-sm text-on-surface bg-secondary text-on-secondary px-2 py-0.5 rounded-sm border-2 border-outline">
                  {u.role === 'owner' ? 'właściciel' : 'grafiki wyników'}
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant">od {u.created}</span>
              </div>
              {u.username !== me.username && (
                <form action={deleteUserAction.bind(null, u.username)}>
                  <button type="submit" className={dangerBtnCls}>Usuń konto</button>
                </form>
              )}
            </div>
            <form action={setPasswordAction.bind(null, u.username)} className="flex flex-wrap items-center gap-gutter-sm">
              <input name="password" type="password" minLength={8} placeholder="Nowe hasło (min. 8)" required className={`${inputCls} max-w-xs`} />
              <button type="submit" className={btnCls}>Zmień hasło</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
