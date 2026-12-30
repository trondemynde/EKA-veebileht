# Kuhu kadusid mummud? × Bug Snack Bar

**One field journal, twelve Estonian insects, and a snack bar full of hungry bugs.**

The original **Kuhu kadusid mummud?** collection app is back — same name, the
original roster minus Soo-tähniksinitiib, now twelve species with five new
hand-drawn additions. The Bug Snack Bar lives inside the same app and uses the
insects you find in the field.

<p align="center">
  <img src="docs/integrated-home.png" width="32%" alt="Kuhu kadusid mummud? home screen with the Bug Snack Bar entry card" />
  <img src="docs/integrated-scan.png" width="32%" alt="Scanning a sticker and opening the snack bar" />
  <img src="docs/integrated-bar.png" width="32%" alt="A collected field species visiting the snack bar as a VIP" />
</p>

## The two halves

### 1. The field journal — the original app

- **Twelve real species** — the original seven rare species plus five new
  hand-drawn additions, with Estonian and Latin names, red-list status, stories,
  threats, ways to help and fun facts.
- **Hand-drawn species art** — twelve supplied illustrations replace the old
  vector art.
- **QR sticker scanner** — native camera, web camera + `jsQR`, manual code
  entry, torch on native and a twelve-species printable A4 sticker sheet.
- **Shareable QR links** — every new QR points to
  `https://eka-veebileht.vercel.app/?bug=09`; a normal phone camera opens a
  public species page without requiring login.
- **Collection** — progress by insect group, locked silhouettes, filters,
  search and three sort modes.
- **Map** — generalised sighting areas across Estonia, with collected/locked
  filters and species previews.
- **Species detail** — full story, facts, help actions, speech synthesis and a
  location mini-map.
- **Stickers** — the printable A4 sheet and sheet preview; clickable scanner
  test codes are limited to the admin and demo accounts.
- **Demo account** — local `demo@mummud.ee` / `mummud123`; hosted
  `demo@kuhukadusidmummud.site` / `MummudDemo123!`, seeded with 2/12 species
  and allowed to use the clickable scanner test codes. The hosted account setup
  is in [`supabase/set-demo.sql`](supabase/set-demo.sql).

The five new field species are **Pääsusaba**, **Põhja-kannikesetäpik**,
**Põllu-liivikas**, **Puidumesilane** and **Ristikukimalane**.

### 2. Bug Snack Bar — the game inside the journal

- Take orders from **11 bug customers**, prep their favourite snacks and keep
  the honey combo alive.
- **Tap to Mix** — tap the jar three times to prep a snack (two taps from Faster
  Prep level 3). Finish quickly for a **Hot Mix** and +4 bonus crumbs; slow taps
  still finish safely, so a presentation never gets stuck on a failed hold.
- **7 of the 11 customers are the original field species.** They are the VIPs.
  A rare bug can only walk into the bar after you have collected it.
- **Bug Snack Bar cloud sync** — in Supabase mode, progress loads from
  `public.game_saves` for the signed-in account and saves back after every
  serve, upgrade, tutorial step, sound toggle or field-VIP link. Local demo
  accounts still use the device save; guest preview still saves nothing.
- **Estonian by default, English on demand** — the field journal, all twelve
  species stories and Bug Snack Bar default to Estonian. Choose **English**
  under **Profiil → KEELED**. That is the single language switch for the whole
  app: the game has no separate language control and follows the same saved
  preference automatically.
- **4 bar regulars** keep the counter busy while you are out looking:
  caterpillar, dung beetle, ant and luna moth.
- Combo multipliers, 8 snack recipes, three upgrade tracks, mystery customers
  with visible pity, and an 11-card recipe journal.

![Bug Snack Bar in Estonian](docs/game-estonian.png)

![Bug Snack Bar in English with Tap to Mix](docs/game-english.png)

![The shared language setting under Keeled](docs/main-language-english.png)

<p align="center">
  <img src="docs/integrated-collection.png" width="32%" alt="The twelve-species field collection" />
  <img src="docs/integrated-journal.png" width="32%" alt="The snack bar recipe journal with field VIP cards" />
</p>

## How the two halves connect

When a species is recorded — by QR or manual code — the app syncs the collection
into the snack bar:

| Field event | Effect in Bug Snack Bar |
| --- | --- |
| New species collected | Becomes a VIP customer and recipe card |
| New species collected | One-time **75 crumb** welcome bonus |
| New species collected | Mystery Customer odds for that species are **doubled** |
| Every collected field species | **+5% crumbs** on every serve (max +35%) |
| Species removed on demo reset | VIP status is removed; linked rewards stay claimed |

The flow is deliberately one-way: the field journal is the source of truth for
the collection, and the bar reads from it. The bar never invents a field record.

<p align="center">
  <img src="docs/integrated-upgrades.png" width="32%" alt="Field journal bonus in the bar upgrades screen" />
  <img src="docs/integrated-species.png" width="32%" alt="Species detail page" />
  <img src="docs/integrated-stickers.png" width="32%" alt="Printable sticker sheet with QR codes" />
</p>

## QR links

New stickers encode a real HTTPS link:

```
https://eka-veebileht.vercel.app/?bug=09
```

The numeric query is the short code; the app resolves `09` to `MUMM-09`.

- **Normal phone camera** → opens the public species page. No account is needed.
- **In-app scanner** → still parses `MUMM-09` from the URL and collects the bug.
- **Public page CTA** → **Ava Mummud** removes the query and opens the app/login.
- **Old stickers** → `MUMMUD:MUMM-09` remains accepted by the in-app scanner, but
  normal phone cameras cannot open the custom payload. Reprint them with the new
  link for the demo.
- **Retired code** → `MUMM-04` was Soo-tähniksinitiib. Existing codes stay stable,
  so the remaining twelve are numbered 01–03 and 05–13.

The printable sheet at `public/sticker-sheet.html` is a single A4 page with a
3 × 4 grid of the twelve supplied sticker artworks. Each artwork in
`assets/stickers/MUMM-XX.webp` is a transparent cutout of the original
illustration and has its QR code built in, so the sheet's cream paper shows
through instead of white boxes. Print at 100% with background graphics enabled.
`npm run stickers` regenerates the sheet and the QR assets below.

The separate URL QR files are still available in `public/qr/*.svg` for sharp
printing at other sizes. The public page is part of the same Expo web bundle and
needs no extra server route or rewrite — redeploy the latest commit to
`https://eka-veebileht.vercel.app/`. The public page reads the active local
catalog, so a QR for an admin-created species only resolves on a browser that
has that catalog; the bundled twelve work everywhere.

Every QR is available twice:

- `assets/qr/MUMM-XX.svg` — high-resolution vector master (1024 × 1024 intrinsic size)
- `public/qr/MUMM-XX.svg` — the same vector file served by the printable sheet
- `assets/qr/MUMM-XX.png` — fallback raster for tools that cannot read SVG

The SVGs use a four-module quiet zone, black modules on white and error
correction M. That is intentionally scan-friendly; the vector path itself is
resolution-independent.

![Public QR bug page](docs/shared-bug.png)

[Printable 12-sticker A4 sheet](docs/sticker-sheet-12.png)

## Local demo path (about 90 seconds)

The app starts in Estonian. Open **Profiil → KEELED** and choose **English** if
you prefer the English labels while following these steps; the game follows
that choice too.

1. In local demo mode, start the app and press **Proovi demokontoga**.
2. The home screen shows **2/12** collected and the new **Bug Snack Bar** card.
3. Open **Skaneeri**, type `MUMM-01` and press **Kontrolli koodi**.
4. In the reveal, press **See liik ootab sind baaris · Ava baar**.
5. Dismiss the onboarding. The bar already shows **225 crumbs**, **3/7 field
   VIPs** and a **New VIP** announcement.
6. Pick **Leaf Wrap**, tap the jar three times quickly for a **Hot Mix**, then
   tap the caterpillar.
7. Open **Journal** to see the field VIP cards and the four bar regulars.
8. Open **Upgrades** to see the **+15%** field-journal bonus.
9. Use the back arrow to return to the field journal.

## Content editing

The in-app admin panel and `Admin` route were **removed**. The clickable scanner
test codes remain limited to the shared demo account and the admin role
(`app_metadata.role = 'admin'` / `'demo'`).

The field catalog is still the bundled twelve-species catalog in
`src/data/species.ts` (plus any older locally saved catalog already on a
device). It is **not yet read from Supabase `public.insects`**, so adding a row
directly in the database will not make that species appear in the app until the
catalog is moved to Supabase. Local demo mode keeps the `demo@mummud.ee` /
`mummud123` presenter account; its demo codes are also visible to that account.


## Run

Requirements: **Node.js 22.12+** and npm. No native toolchain is needed for the
web demo.

```bash
npm install
npm run dev        # http://localhost:8081
npm run check      # typecheck + all tests
npm run build      # static web build in dist/
```

Useful commands:

```bash
npm run api          # legacy local REST API on :8787
npm run stickers     # regenerate QR SVG/PNG files and the printable sheet
npm run map          # regenerate the Estonia map paths
npm run seed:supabase  # regenerate supabase/seed.sql from src/data/species.ts
```

The app defaults to the local demo backend. To switch to real accounts and the
hosted Postgres collection, create a Supabase project, apply
`supabase/schema.sql` and `supabase/seed.sql`, then copy `.env.example` to
`.env.local` and fill in the project URL, anon key and site URL. Supabase is
selected automatically when those variables are present. Full steps and current
limitations are in [docs/BACKEND.md](docs/BACKEND.md#hosted-accounts-supabase).

## Account and database status

- **Guest preview:** the login screen also has **Jätka ilma kontota**. Guests
  can explore the journal, scan a sticker code into an in-memory collection and
  play Bug Snack Bar without an account. Nothing is written to Supabase or the
  device save; reloading or leaving guest view drops the progress. Test codes,
  account deletion and demo-reset controls are hidden.
- **Demo account:** testers log in manually in Supabase mode — there is no
  demo-account button there. Use `demo@kuhukadusidmummud.site` /
  `MummudDemo123!` (role `demo`). It starts with 2/12 specimens and can use the
  clickable scanner test codes. Create that Auth user once and run
  [`supabase/set-demo.sql`](supabase/set-demo.sql) to grant the role and seed its
  two finds. The local demo keeps its own **Proovi demokontoga** button for
  presentations.
- **Supabase mode:** real email/password accounts, email confirmation, password
  recovery, profiles, collection scans and **Bug Snack Bar saves** are stored in
  Supabase Postgres with row-level security. The local-demo warnings are hidden.
  Account deletion is deployed and working.
- **Still local in Supabase mode:** the species catalog remains the bundled
  twelve-species catalog (plus any older local catalog already on a device).
  Language preference stays in AsyncStorage. Local demo bar saves still use
  `bug-snack-bar.save.v1`.
- **Not yet production-ready:** hosting the species catalog server-side, enabling
  hCaptcha + its Supabase secret after the domain move, setting reviewed Auth
  rate limits, and the remaining public-launch work (analytics, monitoring,
  backups). The legal pages are in-app screens and should be reviewed before a
  public launch.

## Legal and privacy

The app has full Estonian and English **Privacy Policy** and **Terms of Use**
screens. They open without an account from the links at the bottom of the login
screen, and from **Profiil → Privaatsus / Kasutustingimused** when signed in.
Content lives in `src/lib/legalContent.ts` and renders through
`src/screens/LegalScreen.tsx`.

The text names the controller (Ronan Soot, Estonia, contact
`support@kuhukadusidmummud.site`), lists the data actually processed (account, scans, Bug
Snack Bar progress, email, CAPTCHA, technical logs), explains the legal bases,
processors, international transfers, retention and account deletion, and states
that **no analytics or advertising tools are currently used**. It also discloses
Resend email delivery and SPF/DKIM authentication, camera/location handling, and
the shared demo account. Update the controller constants if your legal identity
or contact details change, and have the text reviewed before launch.

## Architecture

```
src/                    Original field-journal app
  screens/              Home, Kogu, Skaneeri, Kaart, Profiil, liik
  components/           Original brand, species art, scanner, map
  data/species.ts       Bundled seed species (12) and the species schema
  lib/speciesCatalog.ts Runtime catalog: seed plus older local catalog state
  lib/                  Auth, collection, QR, local/REST/Supabase backend
  bar/                  Bug Snack Bar module
    game/               Roster, economy, gacha, persistence
    components/         Bar UI, bug/food art, prep station, Mystery modal
    screens/            Counter, Upgrades, Journal
    navigation/         Bar's own three-tab shell
src/screens/BarScreen.tsx   Hosts the bar inside the field journal
```

- **Collection:** account-scoped. Local demo or legacy REST by default; with
  Supabase env variables the account and scan history move to hosted Postgres.
- **Bar:** in Supabase mode, `public.game_saves` per signed-in user (load on
  login, upsert after each persisted game action). In local demo mode it uses
  AsyncStorage key `bug-snack-bar.save.v1`; guests never save.
- **Sync:** `App.tsx` hydrates the bar for the current account and calls
  `syncFieldCollection(...)` whenever the collection is ready or changes,
  filtered to species that still exist in the active catalog.
- **Brand:** the field journal keeps the original **Mummud** logo, paper/forest
  palette and Fraunces/Space Grotesk type. Bug Snack Bar keeps its honey/leaf
  palette and Fredoka type, and uses the Mummud logo at the top of the game.

## Storage

The default local demo stores everything in the browser. With Supabase
configured, accounts, collection scans and Bug Snack Bar saves live in Supabase
instead; the species catalog and language stay in local AsyncStorage. The
local-only keys are:

| Key | Contents |
| --- | --- |
| `mummud.species.catalog.v1` | The device's cached species catalog, including older local edits or uploaded photos if present. |
| `mummud.demo.db.v1` | Demo users, sessions and scan history; scans store only species ids. |
| `mummud.demo.token.v1` | The current demo session token. |
| `bug-snack-bar.save.v1` | Bar progression: crumbs, serves, upgrades, recipes, Mystery state, linked VIPs and field-collected ids. A legacy `language` field is read once for migration. |
| `mummud.language.v1` | The app-wide language choice (`et` or `en`) shared by the journal and Bug Snack Bar. |

Bundled artwork lives in `assets/species/`; generated QR SVG/PNG files live in
`assets/qr/` and are not written into the catalog.

Older locally cached catalogs are still read on that device; scan history for a
species missing from the active catalog is filtered out. The bundled twelve are
the canonical catalog, and there is no longer an in-app editor for changing it.

Reset actions: **Profiil → Lähtesta demoandmed** resets the local account, scans
and bar. Uploaded/older local catalog state is no longer editable in the app.
Browser storage limits (typically around 5 MB) are the practical ceiling for
any legacy photos saved there.


## Roster and recipes

| Field VIP | Preferred snack |
| --- | --- |
| Eremiitpõrnikas | Fruit Mash |
| Väike-punalamesklane | Aphid Mash |
| Nõmme-tähniksinitiib | Flower Nectar |
| Suur-kuldtiib | Flower Nectar |
| Mustlaik-apollo | Flower Nectar |
| Rohe-vesihobu | Aphid Mash |
| Männisinelane | Sap Drop |

| Bar regular | Preferred snack | Unlock |
| --- | --- | --- |
| Caterpillar | Leaf Wrap | tutorial |
| Ant | Sugar Drop | 10 serves |
| Dung Beetle | Dung Ball | 10 serves |
| Luna Moth | Resting Leaf | 25 serves |

All eight snacks are used. Capacity caps at three seats. The first three
customers are always caterpillars so the tutorial is predictable.

## Verification

- `npm run typecheck` passes.
- **41 tests** pass: 15 bar/roster/economy tests, 3 game-localization tests,
  4 main-app localization tests, 10 QR/parser tests, 2 REST API journey tests,
  4 Supabase adapter/recovery/seed tests and 3 embedded-Postgres
  schema/RLS/cascade tests.
- Embedded Postgres (PGlite) confirms the Supabase schema and seed apply, profile
  triggers fire, duplicate scans keep the collection unique, RLS hides other
  users' scans and a user cannot insert a scan for another account.
- Live Supabase project connected and checked: all 12 species are seeded; a new
  account showed the confirmation message, the email link signed it in, a scan
  wrote a row to the hosted `scans` table and survived reload, logout/wrong
  password/login kept the 1/12 collection, and an anonymous request for scans
  was rejected with 401.
- Account deletion is deployed and confirmed working.
- Live Supabase email flows checked on 30 Dec 2026 through the local app
  (`http://localhost:8081`, same Auth project and custom SMTP) with a temporary
  inbox: signup delivered **Confirm your email address** from
  `no-reply@kuhukadusidmummud.site` and the link signed the account in; password
  recovery delivered **Reset your password**, the link opened the new-password
  screen, and login with the new password succeeded. Resend DNS for the `.site`
  sender shows DKIM plus the `send` CNAME/MX/SPF; no DMARC record yet.
- Production is public at `https://www.kuhukadusidmummud.site`; the old
  `eka-veebileht.vercel.app` URL redirects there. Production email flows still
  need a final end-to-end pass after the hCaptcha deployment.
- CAPTCHA: hCaptcha widget wired into the web Supabase auth screen; it supplies a
  token when `EXPO_PUBLIC_HCAPTCHA_SITE_KEY` is set. The deployed Cloudflare
  Turnstile attempt failed because the configured value was an hCaptcha UUID
  (`200e8d0a-…`), which Cloudflare rejected as 400020 invalid sitekey. Supabase
  must be set to the **hCaptcha** provider with the matching secret.
- Live Bug Snack Bar sync checked on the hosted Supabase project: dismissing
  onboarding wrote the first `game_saves` row; toggling sound updated it;
  reloading restored the saved state; a remote state written as if by a second
  device showed up after reload; and a real serve (`serves 0 → 1`, crumbs
  `4321 → 4334`) was saved back. Loading failure shows a retry screen and
  recovers after retry.
- Verified legal pages in a browser: Privacy Policy and Terms of Use open from
  both the login footer and Profile, show controller/contact, SPF/DKIM and
  no-analytics disclosures, retention and account-deletion text, switch to
  English with the app language, and return correctly.
- Web production build succeeds.
- Android JavaScript bundle export succeeds.
- Verified in a real browser: login, demo collection, QR scan,
  reveal-to-bar link, VIP spawn, prep/serve, Journal, Upgrades, back
  navigation, Home VIP count and scan-to-bar reward.
- Verified scanner test-code access in the local demo: the demo account sees the
  clickable codes and clicking `MUMM-01` adds the species; a fresh regular
  account and guest only see the printable-sheet link. Supabase role mapping is
  unit-tested for regular, demo and admin accounts. The in-app admin panel and
  `Admin` route have been removed; local demo saves still persist through reload.
- Verified tap-to-mix in a browser: three taps fill the jar, quick taps earn
  and pay the Hot Mix bonus, slow taps finish without it, holding the mouse down
  no longer progresses prep, text selection stays empty, and Faster Prep level 3
  switches to two taps with a wider Hot Mix window.
- Verified the app-wide language switch in a browser: default Estonian, switch
  to English under **Keeled**, journal, species detail, map, scanner, stickers
  and public bug page in English, persistence after reload, and the game
  following the settings choice without its own language control.
- Physical iOS/Android device testing was not available in this environment.

## Design decisions

- **The bundled twelve-species collection is canonical.** The game adds four
  bar regulars while the bundled Kogu starts at exactly 12. The old local admin
  editor was removed; a shared catalog would need to be hosted in Supabase.
- **Rare game customers are gated by the collection.** This makes field work
  matter instead of turning the collection into a detached checklist.
- **The bar is a full-screen mode with its own three tabs.** It keeps its
  existing Counter / Upgrades / Journal navigation and exits with the back
  arrow, while the field journal keeps its original five tabs.
- **Language:** Estonian is the default everywhere. English is a first-class
  option for the field journal, bundled species stories and Bug Snack Bar,
  controlled by one persisted preference shared by both halves. Older
  locally-edited or custom species fall back to stored Estonian text.
- **Local-first.** No account or network is required for the demo; the REST and
  Supabase paths remain optional.

More detail in [docs/DESIGN_NOTES.md](docs/DESIGN_NOTES.md).
