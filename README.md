# Exomaly — strona drużyny CS2 z panelem admina

Next.js (App Router) + Tailwind, dane w pliku JSON w Vercel Blob, hosting na Vercelu.

## Uruchomienie lokalnie

```bash
npm install
cp .env.example .env.local   # uzupełnij BLOB_READ_WRITE_TOKEN, SESSION_SECRET, OWNER_PASSWORD
npm run db:init              # zapisuje dane startowe i konto „sajkowy” w Blob
npm run dev
```

Strona: http://localhost:3000 · Panel: http://localhost:3000/admin

## Wdrożenie na Vercel

1. Importuj repozytorium w Vercelu.
2. Dodaj magazyn: **Storage → Create → Blob** (zmienna `BLOB_READ_WRITE_TOKEN` ustawi się sama). Tu leżą treść strony, konta i zdjęcia.
3. W **Settings → Environment Variables** ustaw `SESSION_SECRET` (min. 16 znaków) i `OWNER_PASSWORD` (min. 8 znaków).
4. Uruchom `npm run db:init` lokalnie z tymi samymi zmiennymi (np. po `npx vercel env pull .env.local`).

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
