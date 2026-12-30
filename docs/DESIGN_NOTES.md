# Kuhu kadusid mummud? × Bug Snack Bar — design notes

## Product shape

The app is one field journal with two connected modes:

1. **Kogu / Skaneeri** — the expanded twelve-species collection app.
2. **Bug Snack Bar** — a full-screen cooking/clicker game opened from the home
   screen and from every new-species reveal.

The field journal remains the source of truth for the collection. The bar is a
guest mode: it has its own Counter / Upgrades / Journal tabs and exits with the
back arrow.

## Canonical roster

The bundled collection contains the original **7 rare Estonian species** plus
five new hand-drawn species. All twelve use the supplied illustrations. The
admin can add custom species, which extend the same Kogu; the bundled seed can
always be restored from the admin.

- 7 field VIPs: eremiitpõrnikas, väike-punalamesklane, nõmme-tähniksinitiib,
  suur-kuldtiib, mustlaik-apollo, rohe-vesihobu, männisinelane.
- 4 regulars: caterpillar, dung beetle, ant, luna moth.

The bundled Kogu has 12 species; admin-created species extend it. The bar journal
shows 11 customer cards for the bundled roster. VIP cards are labelled **VIP**
in the journal; regular cards are not.

## Link rules

`App.tsx` hydrates the bar and calls `syncFieldCollection(uniqueInsectIds(scans))`
whenever the account-scoped collection is ready or changes.

QR links use `https://eka-veebileht.vercel.app/?bug=09`. `App.tsx` reads
`?bug`/`?code` before the auth gate and renders `SharedBugScreen`, so a normal
phone camera can open a public species page without an account. The in-app
scanner still extracts the code from the URL; the public page's **Ava Mummud**
button clears the query and returns to the app/login. Old `MUMMUD:MUMM-09`
stickers remain scanner-compatible.

For each newly collected VIP:

- the customer is added to the bar's spawn pool;
- the recipe card unlocks without needing a serve;
- the species is added to the Mystery pool with **2× weight**;
- a one-time **75 crumb** welcome reward is granted;
- the bar shows a “New VIP at the snack bar!” announcement.

For every currently collected VIP: **+5% crumbs per species** on every serve
(max +35%). The current count and percentage are shown on the Upgrades screen
and in the Journal hero.

If a species is removed (demo reset, sign-out, account switch), it is removed
from the current VIP pool and its recipe card is relocked. The one-time welcome
rewards are tracked separately in `linkedVipIds`, so they cannot be farmed by
logging in and out.

## Bar progression

| Serves | Regular customers | Foods |
| --- | --- | --- |
| 0 | Caterpillar | Aphid Mash, Flower Nectar, Leaf Wrap, Fruit Mash, Sap Drop |
| 10 | Ant, Dung Beetle | Sugar Drop, Dung Ball, Resting Leaf |
| 25 | Luna Moth | — |

Field VIPs do not use a serve threshold. They appear as soon as they are
collected, but the spawner filters them out while they are uncollected.

All **8 snacks** are used:

| Customer | Snack |
| --- | --- |
| Eremiitpõrnikas | Fruit Mash |
| Väike-punalamesklane | Aphid Mash |
| Nõmme-tähniksinitiib | Flower Nectar |
| Suur-kuldtiib | Flower Nectar |
| Mustlaik-apollo | Flower Nectar |
| Rohe-vesihobu | Aphid Mash |
| Männisinelane | Sap Drop |
| Caterpillar | Leaf Wrap |
| Dung Beetle | Dung Ball |
| Ant | Sugar Drop |
| Luna Moth | Resting Leaf |

The first three customers are always caterpillars with Leaf Wrap. The player
selects the recipe explicitly and taps the single prep station: three taps fill
the jar, or two once Faster Prep reaches level 3. Finishing from the first tap
inside the Hot Mix window (1.6 s, +0.3 s per Faster Prep level) pays +4 crumbs.
Missing the window only skips the bonus; the jar still finishes. Matching
customers are highlighted when the snack is ready. Holding a pointer down does
not advance prep, and the game root disables text selection for web
presentations.

## Economy and gacha

- Combo: 1× (0–4), 1.5× (5–9), 2× (10–19), 3× (20+), 8-second window.
- Reward: `round((5 + combo × 2) × bug tip × (1 + 0.2 × tips) × field bonus)`,
  plus 4 crumbs when the served snack is a Hot Mix.
- Mystery: 25–100 crumbs correct, 5 wrong; visible pity; rare guaranteed by
  the 10th draw.
- Mystery rarity: 60% common, 30% uncommon, 10% rare. The rare pool always has
  the regular luna moth, and expands with collected VIPs.
- Capacity caps at 3 seats (two purchases, 100 and 300 crumbs).

## Navigation

- Field tabs: **Avaleht · Kogu · Skaneeri · Kaart · Profiil**.
- Stack screens: **Species**, **Stickers**, **Bar**, **Admin**.
- Bar tabs: **Counter · Upgrades · Journal**.
- The field tab bar hides while the bar is focused; the bar header arrow returns
  to the field journal.

## Visual language

- Field journal: original Mummud mark, cream paper, forest green, gold and red,
  Fraunces display type, Space Grotesk body type.
- Bar: honey/leaf/cocoa palette, Fredoka display type, Mummud logo mark.
- The bar is intentionally a sub-brand inside the journal, not a replacement.
- Field species use the supplied hand-drawn illustrations. Bar regulars use the
  playful cartoon set.

## App language

Estonian is the default for the whole app. The field journal reads its English
copy through the source-string dictionary in `src/i18n/index.ts`; English
species stories, facts and conservation notes live in `src/data/speciesEn.ts`.
Bug Snack Bar keeps its English source dictionary in `src/bar/i18n.ts`, which
translates to Estonian. Both use the shared persisted language store in
`src/lib/languageStore.ts`.

The single selector is **Profiil → KEELED**, with a row for **Eesti** and
**English**. It is authoritative for the whole app; Bug Snack Bar reads the same
store through `useGameT` and has no separate language control, so changing the
settings switch updates the game automatically. The choice lives in
`mummud.language.v1`, survives reloads, and is kept across resets. When that key
is missing, an older game save's language choice is adopted once and copied to
the new key. Admin-edited or custom species keep their stored Estonian text in
English mode; all twelve bundled species have a complete English copy.

## Admin content editor

The field journal has a local CMS at **Profiil → SISU → Mummude haldus**.

- The bundled twelve are the seed catalog. Edits and new species are stored as a
  full `Species[]` snapshot under `mummud.species.catalog.v1`.
- `App.tsx` hydrates the catalog once. `useCollectionSummary`, Kogu, Skaneeri,
  species detail and Kaart all read the same store, so a saved bug is
  visible immediately and after reload.
- The form exposes the whole species model: identity, taxonomy/group, habitat,
  red-list status, copy, facts, measurements, diet, location, colours, audio URL
  and a picture. `statusLabel` and `statusShort` are derived from `STATUS_META`.
- A picture is picked with `expo-image-picker`, optionally resized with
  `expo-image-manipulator`, compressed and stored as a JPEG data URL. The
  `SpeciesVisual` component shows an uploaded photo when present, otherwise the
  bundled hand-drawn image; custom species without a photo use a placeholder.
- New codes are generated as `MUMM-09`, `MUMM-10`, … and checked for uniqueness.
  QR codes now encode the public bug URL
  (`https://eka-veebileht.vercel.app/?bug=09`); the scanner also accepts the
  old `MUMMUD:MUMM-09` payload for existing stickers. SVG masters are written to
  `assets/qr/` and `public/qr/` and the admin downloads SVG on web. The printable
  sheet now uses the twelve supplied sticker artworks (transparent WebP cutouts in
  `assets/stickers/`) in a 3 × 4 grid on the cream A4 page, with a small caption
  under each sticker. The in-app sticker sheet renders the URL QR for every
  catalog entry.
- The admin can delete species with an explicit confirmation. Deleting a
  snack-bar VIP removes it from the bar's available VIP list through the
  catalog-aware sync; the last remaining species is protected from deletion.
- The admin is deliberately local: the REST backend still validates scans
  against the bundled seed dataset. Custom species work with the default local
  backend. The catalog can be reset to the bundled twelve. It is a content editor,
  not a server-side admin role, and would need an auth gate for production.
- New species join the field journal. The snack bar's seven VIPs
  remain the curated original field roster because the game also needs food,
  tip and balance data; the admin does not silently invent game stats.

## Persistence

- Field collection: local demo backend by default, account-scoped. Optional REST
  API and Supabase schema are included.
- Catalog: `mummud.species.catalog.v1` stores the full species snapshot,
  including admin edits, additions, deletions and base64 photos.
- Demo auth/scans: `mummud.demo.db.v1`; current token:
  `mummud.demo.token.v1`.
- Bar: `AsyncStorage`, key `bug-snack-bar.save.v1`, device-local. Persists
  crumbs, serves, upgrades, recipes, mystery state, field VIPs, linked rewards
  and sound preference.
- Deleting a species removes it from the catalog and all catalog-driven views.
  Scan history stays in the demo DB but is filtered out; if the deleted species
  is a bar VIP, the catalog-aware sync removes it from the bar and relocks its
  recipe. Re-adding the same id can surface the old scan again.
- No backend is required to demo the whole product.

## Accessibility

- Every interactive control has an explicit accessibility label.
- Field collection locked states use text, lock icons and faint silhouettes, not
  colour alone.
- VIP cards are labelled “VIP” in text and in the customer card accessibility
  label.
- Progress bars and the mystery pity counter expose accessible values.
- The bar's 40–54 px controls and the field app's 44 px+ touch targets are
  retained.

## Verification notes

- 41 automated tests: 15 bar/roster/economy tests, 3 game-localization tests,
  4 main-app localization tests, 10 QR/parser tests, 2 REST API journey tests,
  4 Supabase adapter/recovery/seed tests and 3 embedded-Postgres
  schema/RLS/cascade tests.
- Supabase hosted mode is implemented but not live-tested here because no
  project env variables are configured in the workspace yet. The SQL schema,
  seed, triggers and RLS policies are exercised against PGlite in the test suite.
- Web production export and Android JS export both succeed.
- Browser flow verified end to end: demo login → QR scan → reveal → bar VIP →
  prep/serve → Journal → Upgrades → back. The removed field-catching mode leaves
  QR scanning and the collection intact.
- Guest preview verified: no-account entry from the auth screen, in-memory scan
  to 1/12, account-only controls hidden, refresh returns to login, and guest
  game taps never change the persisted game save.
- Physical iOS/Android device testing remains out of scope for this environment.
