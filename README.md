# Exomaly — strona drużyny CS2 z panelem admina

Next.js (App Router) + Tailwind, dane w Postgresie, hosting na Vercelu.

## Uruchomienie lokalnie

```bash
npm install
cp .env.example .env.local   # uzupełnij POSTGRES_URL, SESSION_SECRET, OWNER_PASSWORD
npm run db:init              # tworzy tabele, dane startowe i konto „sajkowy”
npm run dev
```

Strona: http://localhost:3000 · Panel: http://localhost:3000/admin

## Wdrożenie na Vercel

1. Importuj repozytorium w Vercelu.
2. Dodaj bazę: **Storage → Create → Neon Postgres** (zmienna `POSTGRES_URL` ustawi się sama).
3. W **Settings → Environment Variables** ustaw `SESSION_SECRET` (min. 16 znaków) i `OWNER_PASSWORD` (min. 8 znaków).
4. Opcjonalnie: **Storage → Blob**, żeby wgrywać zdjęcia z panelu (ustawi `BLOB_READ_WRITE_TOKEN`).
5. Uruchom `npm run db:init` lokalnie z tymi samymi zmiennymi, albo podaj `POSTGRES_URL` w `.env.local` i uruchom ponownie.

## Role w panelu

- **Właściciel** (np. `sajkowy`): pełny dostęp do wszystkich treści, kont i Narzędzi.
- **Grafiki wyników**: widzi tylko Narzędzia (grafika wyniku po meczu), przycisk „Zapisz na stronie” i „Podgląd”.

Konta dodaje i usuwa właściciel w sekcji **Konta**.

## Gdzie co edytujesz

Każda sekcja strony ma swój wpis w panelu: zawodnicy, mecze, aktualności, partnerzy, zarząd, streamerzy, social media, polityka prywatności i ustawienia strony (hero, „O nas”, statystyki, stopka). Definicje pól są w `lib/schema.ts`.

## Ograniczenia

- Nagłówki sekcji (np. „Partnerzy oficjalni”) są w kodzie, nie w panelu.
- Ikony social media są w kodzie i nie zmieniają się z panelu (widać nazwy).
- Zdjęcia zawodników i streamerów startowo wskazują na linki Google z oryginalnej strony. Lepiej wgrać własne pliki w panelu.
