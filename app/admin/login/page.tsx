import { loginAction } from '../actions';
import { inputCls, btnCls } from '@/lib/ui';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="min-h-screen flex items-center justify-center p-gutter-lg">
      <form action={loginAction} className="w-full max-w-sm flex flex-col gap-gutter-md rounded bg-surface-container border-2 border-outline shadow-comic p-gutter-lg">
        <h1 className="font-headline text-headline-md text-on-surface">Panel Exomaly</h1>
        {error && (
          <p className="font-body text-body-md text-on-surface bg-surface-container-high border-2 border-outline rounded-sm px-gutter-sm py-2">
            Nieprawidłowy login lub hasło.
          </p>
        )}
        <label className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm uppercase text-on-surface-variant">Login</span>
          <input name="username" required autoComplete="username" className={inputCls} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm uppercase text-on-surface-variant">Hasło</span>
          <input name="password" type="password" required autoComplete="current-password" className={inputCls} />
        </label>
        <button type="submit" className={btnCls}>Zaloguj</button>
      </form>
    </main>
  );
}
