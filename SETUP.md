# Recommendly — Setup

## 1. Supabase

1. Vytvor projekt na [supabase.com](https://supabase.com)
2. Choď do **SQL Editor** a spusti celý obsah `supabase/schema.sql`
   - Pri existujúcej databáze spusti namiesto toho migrácie zo `supabase/migrations/` (001 → 005, v poradí)
3. Vytvor **Storage bucket** `avatars` (public) — pre profilové fotky:
   - Policy INSERT/UPDATE/DELETE pre `authenticated`, kde prvý segment cesty = `auth.uid()`
   - Policy SELECT pre `anon` (verejné čítanie)
4. Skopíruj URL a anon key z **Project Settings → API**

## 2. TMDB (filmy & seriály)

1. Registruj sa na [themoviedb.org](https://www.themoviedb.org)
2. Choď do Account Settings → API → vytvor API key (v3 auth)

## 3. .env.local

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
TMDB_API_KEY=abc123...          # server-only, NIE NEXT_PUBLIC
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 4. Spustenie

```bash
npm run dev
```

## Štruktúra

| Route | Popis |
|-------|-------|
| `/` | Landing page |
| `/auth/login` | Prihlásenie |
| `/auth/register` | Registrácia |
| `/onboarding` | Quick questions po registrácii (žánre, bio) |
| `/dashboard` | Prehľad zoznamov (chránené) |
| `/dashboard/list/[id]` | Detail zoznamu s odporúčaniami |
| `/dashboard/settings` | Nastavenia profilu a účtu |
| `/u/[username]` | Verejný profil |
| `/r/[token]` | Verejný formulár pre odporúčanie |
| `/privacy`, `/terms` | Právne stránky |
| `/api/search` | Vyhľadávanie metadát (TMDB / OpenLibrary / iTunes), rate-limited |
| `/api/check-username` | Kontrola dostupnosti username, rate-limited |
| `/api/recommend` | Odoslanie odporúčania (anonymné), rate-limited |

## Poznámky k bezpečnosti

- `profiles` tabuľka nie je verejne čitateľná — verejné čítanie ide cez view `public_profiles` (skrýva `birth_date`, `gender`)
- Anonymné inserty odporúčaní sú obmedzené RLS (`status='new'`, bez ratingu) a rate-limitom 5/min
- Mazanie účtu cez SQL funkciu `delete_user()` (security definer, maže len vlastný účet)
