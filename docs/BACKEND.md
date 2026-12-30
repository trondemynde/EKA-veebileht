# Backend and data

The app ships with three interchangeable data modes. All implement the same
client interface (`src/lib/types.ts`), so screens never need to know which one is
active.

| Mode | When | Storage | Server required |
| --- | --- | --- | --- |
| Local demo | Default | `AsyncStorage` on the device/browser | No |
| Supabase | `EXPO_PUBLIC_SUPABASE_URL` + `EXPO_PUBLIC_SUPABASE_ANON_KEY` are set | Supabase Auth + Postgres | Yes (hosted) |
| REST (development option) | `EXPO_PUBLIC_API_URL` is set, Supabase not configured | `server/data.json` (dev) | Yes (local Node server) |

When both are configured, Supabase takes precedence over the legacy REST URL.
The mode badge on the login and profile screens reads **DEMO**, **CLOUD** or
**REST**.

## Hosted accounts (Supabase)

This is the production path for real accounts and the shared database. The
client adapter is `src/lib/supabaseBackend.ts`; the database setup is in
[`supabase/schema.sql`](../supabase/schema.sql) and
[`supabase/seed.sql`](../supabase/seed.sql).

### 1. Create and configure the project

1. Create a Supabase project.
2. In the SQL Editor, run `supabase/schema.sql`, then `supabase/seed.sql`.
   The seed file is generated from `src/data/species.ts`; regenerate it with
   `npm run seed:supabase` if the bundled species change.
3. Under **Authentication → Email Templates / Providers**, keep Email
   confirmation enabled. You can customise the confirmation email there.
4. Under **Authentication → URL Configuration**, set the Site URL and add
   redirect URLs for every origin that will receive confirmation links, for
   example `http://localhost:8081` and your Vercel production URL.
5. Copy the Project URL and the **publishable key** (the newer key beginning
   `sb_publishable_...`; the legacy anon public key also works) into `.env.local`:

   ```bash
   EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
   EXPO_PUBLIC_SITE_URL=http://localhost:8081
   ```

The `EXPO_PUBLIC_SUPABASE_ANON_KEY` variable name is kept for compatibility, but
it takes the publishable key. Do not use the secret key or service-role key in
any `EXPO_PUBLIC_*` variable, or commit either one; `.env.example` is the template.

Restart the dev server after changing env files (`npm run dev`). For Vercel, add
the same variables under Project Settings → Environment Variables and redeploy.

### 2. What is real now

- Supabase Auth email/password signup and login.
- Email confirmation: if the project requires it, `signUp` returns
  `needsEmailConfirmation` and the auth screen tells the user to check their
  inbox. Confirmation links return to `EXPO_PUBLIC_SITE_URL`.
- Profile rows are created by the `handle_new_user` trigger from the database.
- `scans` are account-scoped in Postgres. RLS restricts every user to their own
  rows, and the `recordScan`/`resetCollection` adapter uses the authenticated
  session rather than trusting the token passed by the screen.
- The species seed has all twelve current species, including Least Concern
  rows.
- The local demo-account button and "local demo" warnings are hidden in Supabase
  mode; regular accounts must sign up normally or use guest preview.
- Password recovery is wired: the login screen has a "forgot password" link,
  Supabase sends the reset email, recovery links open a new-password screen,
  and the user can cancel back to login. Recovery links use the same configured
  redirect URLs as email confirmation.
- Account deletion is wired to the `delete-account` Edge Function. Deploy it
  once per project:

  ```bash
  npx supabase login
  npx supabase link --project-ref YOUR_PROJECT_REF
  npx supabase functions deploy delete-account
  ```

  The function verifies the caller's access token and then uses the
  service-role key (available inside Supabase Edge Functions, never shipped to
  the browser) to delete only that user. Foreign-key cascades remove profiles,
  scans and game saves. **Status:** deployed and confirmed working. It refuses
  `app_metadata.role === 'demo'` so the shared tester account cannot be deleted.
- **Bug Snack Bar sync is wired in Supabase mode.** After authentication the
  client calls `loadGameSave` (`select state` from `game_saves` for the session
  user) and applies the same sanitising hydrate path as the local save. Every
  persisted game action queues `saveGameSave`, which upserts the snapshot for
  `auth.uid()` with a fresh `updated_at`. Saves are serialised in order; the
  last write wins. A missing row starts fresh, a failed load shows a retry screen
  in the bar, and signing out resets the in-memory game after letting queued
  saves finish with their captured token. Local demo keeps AsyncStorage; guests
  never save.
- The in-app admin panel and `Admin` route were removed. The species catalog
  remains the bundled catalog in `src/data/species.ts` (plus any older local
  catalog already on a device); it is not yet read from Supabase `insects`.

### 3. Local checks and live status

Without Supabase env variables the app still boots in local demo mode, so the
presentation build and the existing browser flows keep working. `npm run check`
covers typechecking, unit tests and the local modes. It also runs the Supabase
schema and seed against embedded Postgres (PGlite), including profile triggers
and row-level-security isolation between two accounts.

The live project has been checked for: 12 seeded species, cloud-mode login UI,
signup -> email confirmation -> authenticated home, a hosted scan row, reload
persistence, logout, wrong-password handling, login, and anonymous scan access
being rejected with 401. Live game-save checks: first-save creation, sound
toggle persistence, remote-change reload, real serve persistence and load-error
retry. Account deletion is deployed and working.

### 4. Email, CAPTCHA and launch checks

On 30 Dec 2026 the email flows were re-checked against the live Supabase project
through the app served at `http://localhost:8081` (same Auth project, custom
SMTP and redirect target), using a temporary inbox:

- Signup sent **Confirm your email address** from
  `no-reply@kuhukadusidmummud.site`; the link signed the new account in.
- **Unustasid parooli?** sent **Reset your password** from the same sender; the
  link opened the new-password screen, saved the new password, and login with it
  succeeded.
- Resend's DNS is in place for `kuhukadusidmummud.site`: DKIM TXT at
  `resend._domainkey`, and a `send` CNAME to `send.forge.rmta.net` with MX and
  SPF. Successful delivery confirms Resend accepts the `.site` sender. There is
  currently **no DMARC TXT** record; add one (start with `p=none`) for better
  deliverability.

**Production URL:** `https://www.kuhukadusidmummud.site` is public; the old
`https://eka-veebileht.vercel.app/` redirects (308) to it. The email flows above
were verified on localhost against the live project; repeat them once on the
production domain after the hCaptcha deployment.

## CAPTCHA and rate limits

CAPTCHA uses **hCaptcha** on the web auth screen:

- Set `EXPO_PUBLIC_HCAPTCHA_SITE_KEY` in `.env.local` and in Vercel, then
  redeploy. Without the key the widget is hidden. The current site key is the
  UUID `200e8d0a-d6ac-4b02-b58c-14542744ac8c` from hCaptcha Sites.
  `EXPO_PUBLIC_TURNSTILE_SITE_KEY` is read as a temporary fallback while existing
  Vercel projects rename the variable.
- In Supabase Dashboard → Authentication → **Bot and Abuse Protection / CAPTCHA**,
  enable CAPTCHA, choose **hCaptcha**, and paste the hCaptcha **secret key** from
  the hCaptcha Settings page. The previous Cloudflare Turnstile configuration
  rejected the hCaptcha UUID with **400020, invalid sitekey**.
- In hCaptcha → Sites → your site, allow `www.kuhukadusidmummud.site` (and
  `localhost` for local testing) if domain allowlisting is enabled. Enable
  CAPTCHA in Supabase only after the client site key is deployed, otherwise auth
  requests fail with `captcha_failed`.
- The widget token is passed to `signInWithPassword`, `signUp` and
  `resetPasswordForEmail`; it is reset after each attempt and expiry. The
  `captcha_failed` error is mapped to the localized auth message.
- Local widget test pair: site key `10000000-ffff-ffff-ffff-000000000001`,
  secret `0x0000000000000000000000000000000000000000` (always-pass, never use in
  production). The real hCaptcha site key warns "localhost detected" when used at
  localhost; test with the real key on `www.kuhukadusidmummud.site`.
- The web widget is in `src/components/AuthCaptcha.web.tsx`. Native builds use
  a no-op (`AuthCaptcha.tsx`) and therefore need a native-supported CAPTCHA
  integration before CAPTCHA is enabled for native auth.

Suggested starting point for **Authentication → Rate Limits** (confirm the
current values in the dashboard; limits are project-specific):

- **Emails per hour:** 100 for launch (raise above the custom-SMTP starting
  limit of 30 only as far as your Resend plan and expected traffic need).
- **Signups / OTP / recovery per IP / 5 min:** keep the default or lower it
  (e.g. 10–30); CAPTCHA and per-user minimum interval stay enabled.
- **Token refreshes per IP / 5 min:** keep the default.
- **Verification per IP / 5 min:** keep the default.
- **Minimum interval per user:** 60 seconds is sufficient for signup and reset
  emails.

These values cannot be read with the publishable key; verify them in the
Supabase dashboard. Existing 429 responses are mapped to localized rate-limit
messages in the app.

## Roles and test codes

`AppUser.isAdmin` and `AppUser.isDemo` come from Supabase
`app_metadata.role`. `user_metadata` is user-editable and is never used for
authorization. The old **Mummude haldus** panel and `Admin` route were removed;
the role now only controls access to the clickable scanner test codes, as does
the `demo` role.

| Role | Clickable scanner test codes |
| --- | --- |
| regular account | hidden; only the printable sheet link |
| `demo` | visible |
| `admin` | visible |
| guest / local signup | hidden |

For local demo mode, the seeded `demo@mummud.ee` account sees test codes; local
signup accounts do not. There is no in-app content editor: direct edits to
`public.insects` do not yet affect the client catalog.

## Demo account and test codes

The login screen in Supabase mode has no demo-account button; testers log in
manually with a shared Supabase Auth account:

- Email: `demo@kuhukadusidmummud.site`
- Password: `MummudDemo123!`
- Role: `app_metadata.role = 'demo'`
- Initial collection: 2/12 (`mustlaik-apollo`, `rohe-vesihobu`)

These credentials are public and meant for testers. The account sees the
clickable **TESTKLEEPSUD** codes in **Skaneeri**. Regular accounts do not see
those test codes; they only get the printable sheet link. The account-deletion
link is hidden for the demo role, and the `delete-account` Edge Function refuses
`app_metadata.role === 'demo'`.

Setup is one-time:

1. Supabase Dashboard → **Authentication → Users → Add user**: create the email
   above with that password and enable **Auto Confirm User**.
2. SQL Editor → run [`supabase/set-demo.sql`](../supabase/set-demo.sql). It
   assigns the `demo` role, names the profile `Demokasutaja` and seeds the two
   initial scans. Re-running it does not duplicate those finds.
3. The tester can log in manually with those credentials.

For local demo mode, the **Proovi demokontoga** button signs in to
`demo@mummud.ee` / `mummud123`, which is both presenter admin and able to use
test codes. A regular local signup account can use neither.

## Guest preview

The auth screen offers **Jätka ilma kontota / Continue without an account** in
every backend mode. `authStore.enterGuest()` sets a `guest` status with no user
or token:

- Collection scans go through `collectionStore` into an in-memory `Scan[]`; no
  Supabase request is made.
- The bar starts from a fresh state and `persist()` skips writing while the
  status is `guest`, so guest progress cannot leak into a saved account or the
  local demo save.
- Leaving guest view discards the guest bar; the next local login loads the
  device save and the next Supabase login loads that account's cloud save.
  Reloading the page simply returns to the login screen with guest data gone.
- Scanner test codes, account deletion, demo reset, the privacy row's
  saved-to-account value and other account-only controls are hidden or marked
  **Ei salvestata**.

## Local demo mode

```bash
npm run dev
```

On first launch the local backend creates:

- demo user `demo@mummud.ee` / `mummud123`
- two pre-collected species, so the collection screen has something to show
- a local password hash (SHA-256 + random salt via `expo-crypto`)
- all later scans and accounts in `AsyncStorage` under `mummud.demo.db.v1`

Use **Profiil → Lähtesta demoandmed** to wipe local accounts, collections and scans.

> This is intentionally a demo. Passwords are hashed but the database lives on
> the device. Do not ship this mode as real authentication.

## REST mode

```bash
# terminal 1
npm run api

# terminal 2 — PowerShell
$env:EXPO_PUBLIC_API_URL="http://localhost:8787"; npm run dev
```

For a physical phone, replace `localhost` with the computer's LAN address
(`http://192.168.x.x:8787`) and make sure port 8787 is reachable. The API binds
to `0.0.0.0`.

The server writes to `server/data.json` by default. Override with `MUMMUD_DATA`
and the port with `PORT`.

### API

All JSON. Authenticated routes need `Authorization: Bearer <token>`.

| Method | Path | Body | Result |
| --- | --- | --- | --- |
| `GET` | `/health` | — | `{ ok, service, species }` |
| `GET` | `/insects` | — | `{ insects: [...] }` |
| `POST` | `/auth/signup` | `{ name, email, password }` | `{ token, user }` |
| `POST` | `/auth/login` | `{ email, password }` | `{ token, user }` |
| `POST` | `/auth/logout` | — | `{ ok: true }` |
| `GET` | `/me` | — | `{ user }` |
| `GET` | `/scans` | — | `{ scans }` (newest first) |
| `POST` | `/scans` | `{ insectId, source }` | `{ scan, duplicate, collectedCount }` |
| `DELETE` | `/scans` | — | `{ ok: true }` (reset own collection) |

`source` is one of `qr`, `manual`, `demo`. Duplicate scans are kept in history,
but the collection stores each species only once; the response says
`duplicate: true` and the UI shows the “Juba kogus!” variant of the reveal.

## Data model

### `users` / `profiles`

```json
{
  "id": "uuid",
  "email": "mari@example.ee",
  "name": "Mari Mets",
  "collection": ["mustlaik-apollo", "rohe-vesihobu"],
  "createdAt": "2026-04-12T09:00:00.000Z"
}
```

### `insects`

The app's canonical seed data is [`src/data/species.ts`](../src/data/species.ts)
— twelve species in the bundled demo.
The REST endpoint exposes a database-friendly shape:

```json
{
  "id": "mustlaik-apollo",
  "code": "MUMM-06",
  "number": "06",
  "name_et": "Mustlaik-apollo",
  "name_latin": "Parnassius mnemosyne",
  "description": "…",
  "group": "Liblikad",
  "status": "VU",
  "image_url": null,
  "audio_url": null,
  "habitat": "Puisniidud, metsaservad…",
  "location": {
    "label": "Lahemaa puisniidud",
    "county": "Lääne-Virumaa",
    "lat": 59.5,
    "lng": 25.9,
    "radius_km": 18
  }
}
```

Bundled illustrations are local PNG assets for all twelve species
([`assets/species`](../assets/species)). `image_url` remains nullable for
deployments that want to serve remote images instead.

### `scans`

```json
{
  "id": "uuid",
  "userId": "uuid",
  "insectId": "mustlaik-apollo",
  "timestamp": "2026-11-16T16:21:05.977Z",
  "source": "qr"
}
```

## Supabase data model notes

[`supabase/schema.sql`](../supabase/schema.sql) defines:

- `profiles` with a denormalised `collection text[]`
- `insects` with red-list status, habitat and generalised coordinates
- `scans` as the event log
- `game_saves` (owner-only JSONB state, used by the client in Supabase mode for
  the Bug Snack Bar save)
- triggers that add/remove species from `profiles.collection` as scans change
- RLS so users can read/write only their own scans, profile and game save
- a trigger that creates a profile after `auth.users` signup
- a backfill for auth users created before that trigger

[`supabase/seed.sql`](../supabase/seed.sql) is generated from
`src/data/species.ts` and includes all twelve current species. Run
`npm run seed:supabase` after editing the bundled species.

The Supabase client is selected in `src/lib/backend.ts` and implemented by
`src/lib/supabaseBackend.ts`; it uses the official
`@supabase/supabase-js` client and the anon key. The service-role key is not
used anywhere in the client.

## Security and privacy notes

- Location is requested only when the user taps **Leia mind**.
- The user's coordinates are held in memory for the map session and are not
  written to the database or local storage.
- Sighting coordinates are intentionally generalised by `radiusKm`; exact
  locations are never shown.
- The local demo uses local hashing and is not a production auth system.
  Production accounts use Supabase Auth; the legacy REST server should not be
  exposed publicly as-is.
- CORS is open in the legacy development REST API for simplicity. Restrict it
  before making that API public.
- Legal pages: `src/lib/legalContent.ts` contains the bilingual Privacy Policy
  and Terms of Use, rendered by `src/screens/LegalScreen.tsx`. They are reachable
  from the login footer and Profile. The controller name/contact are constants
  (`LEGAL_CONTROLLER`, `LEGAL_CONTACT_EMAIL`); verify them and have the text
  reviewed before launch. The policy currently states that no analytics or
  advertising tools are in use and describes the hCaptcha, Resend, Supabase and
  Vercel processing and the SPF/DKIM email setup.
