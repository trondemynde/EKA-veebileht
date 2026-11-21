# Kuhu kadusid mummud?

**Eesti haruldaste putukate kleepsu- ja avastusrakendus.** Kaheksa liiki, kaheksa QR-koodi, üks A4 kleepsuleht ja taskusuurune looduskogu.

Built with **React Native + Expo**, running on iOS, Android and the web.

<p align="center"><img src="docs/logo-preview.png" width="42%" alt="Mummud logo" /></p>

<p align="center">
  <img src="docs/preview-home.png" width="32%" alt="Avaleht ja välitöö kaart" />
  <img src="docs/preview-game.png" width="32%" alt="Välitöö" />
  <img src="docs/preview-game-setup.png" width="32%" alt="Välitöö taustavalik" />
</p>

<p align="center">
  <img src="docs/preview-auth.png" width="23%" alt="Sisselogimine" />
  <img src="docs/preview-collection.png" width="23%" alt="Kogu" />
  <img src="docs/preview-detail.png" width="23%" alt="Liigi leht" />
  <img src="docs/preview-map.png" width="23%" alt="Leiualade kaart" />
</p>

## Mis see on?

Physical stickers carry an illustrated insect and a QR code. Scanning a sticker
with the app unlocks that species in a Pokédex-style collection, reveals its
story, and places its generalised sighting area on a map of Estonia. The app is
in Estonian, uses a playful field-notebook visual language, and is designed to
make rare-species conservation feel tangible.

### Features

- **Auth** — email/password signup, login, persistent session, demo account.
- **QR scanner** — `expo-camera` on iOS/Android, `jsQR` + camera on the web,
  manual code entry, permission-denied states and a torch on native.
- **Välitöö (field game)** — a Pokémon GO-style collecting mode. Open the live
  camera or choose a forest, meadow or paper backdrop. Layered paper specimens
  drift in a 2.5D parallax scene, drag to look around, tap a specimen to swing
  the net and add it to the same collection. Bonus woodland creatures (spider,
  mayfly, stag beetle) can be observed but are not collected.
- **Catch reveal** — animated new-species reveal with confetti, haptics and a
  graceful “already collected” variant. Duplicate scans are kept in history but
  not counted twice in the collection.
- **Collection** — 8 species, progress tracker, locked silhouettes, filters by
  collected state, habitat and search, plus three sort modes.
- **Species detail** — original vector illustration, Estonian + Latin name,
  red-list status, story, threat, ways to help, fun fact, speech synthesis,
  facts grid and a location mini-map.
- **Map** — custom SVG map on web, `react-native-maps` on native, generalised
  sightings, collected/locked filters, user location with permission, selected
  area preview and link to the species page.
- **Stickers** — in-app sticker sheet with QR images and a printable A4 sheet
  with eight cut-out stickers.
- **Polish** — empty/loading/error states, accessibility labels on all
  interactive elements and illustrations, 44 px+ touch targets, responsive
  phone-first layout with a centred app shell on desktop.
- **i18n-ready** — Estonian copy plus a typed dictionary and `t()` helper in
  `src/i18n/index.ts` for adding locales.

## Quick start

Requirements: **Node.js 22.12+** and npm. No native toolchain is required for
the web demo.

```bash
npm install
npm run dev
```

This starts Expo on **http://localhost:8081**. The local demo backend is used by
default, so you can test the entire journey without configuring a database.

### Demo path (about 60 seconds)

1. On the login screen press **Proovi demokontoga**.
   Demo account: `demo@mummud.ee` / `mummud123`.
2. You land on **Avaleht** with 2/8 species already collected.
3. Open **Kogu** to see the collection.
4. Open **Kaart** and tap a pin; the preview card links to the species page.
5. Press the red **Skaneeri** button in the tab bar.
6. Enter `MUMM-01` and press **Kontrolli koodi**.
7. Watch the new-species reveal, then open the species.
8. Back in **Skaneeri**, try the same code again to see duplicate handling.
9. **Profiil → Kleebised ja testkoodid → Ava prinditav leht** for the A4 sheet.
10. For the field game, go to **Avaleht → Välitöö**, choose **Mets** (or allow
    the camera) and tap a specimen. Try dragging the scene to see the parallax;
    tap the small `?` specimen to read a bonus wildlife note.

Prefer a clean start? **Profiil → Lähtesta demoandmed** wipes local accounts,
collections and scans.

### Run on a phone

```bash
npm start
```

Scan the QR code with **Expo Go** (Android/iOS) or run `npm run android` /
`npm run ios` with a local simulator. Camera scanning works in Expo Go. For a
standalone Android map build, add a Google Maps API key — Expo Go already
provides the map.

## Test QR codes

The printable sheet contains eight QR codes. They encode plain sticker codes:

`MUMM-01` … `MUMM-08`

The scanner accepts raw codes, lowercase, `MUMM-1`, URLs, deep links such as
`mummud://scan?code=MUMM-03`, species ids, and the legacy `KLEEPS-01` format.

<p align="center"><img src="docs/preview-sticker-sheet.png" width="60%" alt="A4 kleepsuleht" /></p>

Print the sheet from the app, or open:

- [`public/sticker-sheet.html`](public/sticker-sheet.html) (used by the in-app
  print button and copied into `dist/` by the web build)
- [`sticker-sheet.html`](sticker-sheet.html) (same sheet at repo root)

For a real setup, print at **A4 portrait, 100% scale, no margins**, cut on the
dashed lines and scan the QR from the physical sticker.

## Backend

Two modes share one client interface:

- **Demo (default)** — accounts, sessions and scans persist in `AsyncStorage`.
  A salted SHA-256 hash is used for the password. Intended only for the demo.
- **REST** — a dependency-free Node server in [`server/index.mjs`](server/index.mjs)
  with signup/login, token sessions, `/insects`, `/scans`, duplicate detection
  and reset. Storage is a JSON file for local development.

```bash
# terminal 1
npm run api

# terminal 2 (PowerShell)
$env:EXPO_PUBLIC_API_URL="http://localhost:8787"; npm run dev
```

The app shows **REST** instead of **DEMO** and keeps the session after a reload.
For a physical phone use the computer's LAN address instead of `localhost`.

The schema, endpoints, seed data and an optional Supabase/Postgres deployment
with row-level security are documented in **[docs/BACKEND.md](docs/BACKEND.md)**.
SQL migrations live in [`supabase/schema.sql`](supabase/schema.sql) and
[`supabase/seed.sql`](supabase/seed.sql).

## Adding a new insect

1. Add a `Species` object to [`src/data/species.ts`](src/data/species.ts) with a
   unique `id`, `number`, `code` (`MUMM-09`), names, story, status, habitat,
   colors and generalised `location`.
2. Add its illustration to `src/components/SpeciesArt.tsx` and register it in the
   `ART` map at the bottom of the file.
3. Add the ID to the `SpeciesId` union and set a `habitatGroup`.
4. Run `npm run stickers` to regenerate QR PNGs, the printable sheet and the
   app's static QR map.
5. The collection, map, detail page and REST `/insects` endpoint pick it up
   automatically. Search/filter counts and the map marker are derived from the
   data.
6. Update the hard-coded “8 kleepsu” marketing copy if the set size changes, and
   regenerate `supabase/seed.sql` if you use the optional Supabase variant.

## Scripts

```bash
npm run dev        # Expo web dev server (local demo backend)
npm start          # Expo dev server (iOS / Android / web)
npm run web        # same as dev
npm run android    # open on Android
npm run ios        # open on iOS (macOS)
npm run typecheck  # TypeScript
npm test           # QR parser + REST API integration tests
npm run api        # local REST backend on :8787
npm run stickers   # QR images, printable sheet, QR asset manifest
npm run map        # rebuild src/data/estoniaMap.ts from GeoJSON
npm run build      # static web export to dist/
npm run preview    # serve dist/ at http://localhost:4173
```

After `npm run build`, `npm run preview` serves the static export. Netlify and
Vercel configs are included.

## Project structure

```text
App.tsx                     Font loading, auth gate, web app shell
app.json                    Expo name, icons, permissions, plugins
src/
  components/               Design-system UI, species art, map, scanner, reveal
  data/
    species.ts              8 species, the canonical seed content
    estoniaMap.ts           Generated map outline + projection helpers
    qrAssets.ts             Generated QR image manifest
  i18n/                     Estonian dictionary and t() helper
  lib/
    authStore.ts            Zustand auth store + hydrated session
    collectionStore.ts      Scans, collection mutations
    backend.ts              Local/REST selection
    localBackend.ts         AsyncStorage implementation
    restBackend.ts          REST client
    qr.ts                   Tolerant QR/deep-link parser
    useCollectionSummary.ts Derived collection selectors + date helpers
  navigation/               Bottom tabs, native stack, custom tab bar
  screens/                  Auth, Home, Collection, Detail, Scan, Map, Profile,
                            Stickers, Game
  theme/                    Colors, type scale, spacing, shadows
  data/game.ts              Field-game sprites, backgrounds and bonus creatures
  components/Game*.tsx      Camera backdrop, 2.5D critter, field backdrop
server/index.mjs            Demo REST API (JSON storage, token sessions)
scripts/
  generate-stickers.mjs     QR PNGs + printable A4 sheet (SSR illustrations)
  generate-map.mjs          GeoJSON → branded SVG paths
supabase/                   Optional Postgres schema and seed SQL
tests/                      QR parser and REST end-to-end tests
public/                     Print sheet, QR PNGs, print fonts
assets/                     App icons, splash, QR images
legacy-web/                 Earlier Vite prototype, preserved outside the build
```

## Technical decisions

**Why Expo / React Native?** One TypeScript codebase covers iOS, Android and the
web demo, and Expo supplies maintained camera, location, font, haptics and
speech modules with sensible permission handling. It is the fastest path from a
physical-sticker idea to a testable app on a real phone.

**State:** Zustand keeps auth and collection state small, explicit and testable.
The backend interface is transport-agnostic, so swapping the demo store for
Supabase does not touch the screens.

**QR:** `expo-camera` handles native barcode scanning. On the web, where barcode
support varies, the app uses `getUserMedia` + `jsQR` and falls back to manual
code entry. The scanner is always usable even when the camera is denied.

**Map:** The web build uses a custom, offline SVG map of Estonia projected from
public GeoJSON — no tile server, no API key, no network dependency, and a visual
language that matches the sticker album. Native builds use `react-native-maps`
with the same markers, selected radius and user-location dot.

**Välitöö:** The field game uses the real camera where available and falls back
to three hand-built backdrops. The creatures are 2D assets placed in a layered
perspective scene with drag parallax, depth-dependent scale, shadows and gentle
idle motion. Catches go through the same `recordScan(..., 'game')` path as QR
scans, so the collection, progress and backend stay in sync.

**Data:** All eight species, vector illustrations and stories are original project
content. The six ink nature drawings used by the field game were supplied for
this project and processed into transparent, tinted sprites. Locations are
deliberately generalised. The red-list statuses are educational context, not an
official conservation record.

## Accessibility

- Every illustration has an accessible name when it conveys content; decorative
  copies are hidden from assistive technology.
- Interactive controls are at least 42–52 px tall and carry Estonian
  `accessibilityLabel`s.
- The collection communicates locked/unlocked state in text, not colour alone.
- Progress bars and rings expose `accessibilityValue`.
- Motion is decorative; the core flow remains usable without animation.
- Text and UI colours target readable contrast on the warm paper palette.

## Limitations

- The demo backend is device-local and not suitable for real accounts.
- The bundled REST server stores data in a JSON file and uses simple bearer
  tokens; use the Supabase schema for production.
- The web build cannot access a camera over plain HTTP on a LAN address; use
  localhost or HTTPS.
- Native map tiles/provider availability depends on the platform and a Google
  Maps key for standalone Android builds.
- Sighting areas are educational approximations, not live observations.

## Credits

- Species text and illustrations: original content for this project, informed by
  the Estonian Red List and eElurikkus. The ink field-game drawings were supplied
  for the project and adapted into transparent sprites.
- Logo: supplied as `assets/brand/logo1.svg`, adapted here for the in-app mark,
  app icon, adaptive icon, splash screen and favicon.- Map outline: [georgique/world-geojson](https://github.com/georgique/world-geojson) (ISC).
- Typefaces: [Fraunces](https://fonts.google.com/specimen/Fraunces) and
  [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) via
  `@expo-google-fonts`.
- Icons: Ionicons via `@expo/vector-icons`.

Demo project for EKA, 2026.
