# Backend and data

The app ships with two interchangeable data modes. Both implement the same
client interface (`src/lib/types.ts`), so screens never need to know which one is
active.

| Mode | When | Storage | Server required |
| --- | --- | --- | --- |
| Local demo | Default | `AsyncStorage` on the device/browser | No |
| REST | `EXPO_PUBLIC_API_URL` is set | `server/data.json` (dev) or Postgres/Supabase | Yes |

The mode is shown as **DEMO** or **REST** on the login and profile screens.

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
— thirteen species in the bundled demo.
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

Bundled illustrations are local PNG assets for twelve species
([`assets/species`](../assets/species)), with a vector fallback for
`soo-tahniksinitiib`. `image_url` remains nullable for deployments that want to
serve remote images instead.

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

## Optional Supabase / Postgres deployment

[`supabase/schema.sql`](../supabase/schema.sql) defines the same model for
Supabase:

- `profiles` with a denormalised `collection text[]`
- `insects` with red-list status, habitat and generalised coordinates
- `scans` as the event log
- a trigger that appends new species to `profiles.collection`
- row-level security so users can only read/write their own scans/profile
- a trigger that creates a profile after `auth.users` signup

Seed the bundled species with [`supabase/seed.sql`](../supabase/seed.sql). The
local/REST demo exposes all thirteen from `src/data/species.ts`; the optional
Supabase seed file should be extended with the newer rows before using that
deployment.

To use Supabase from the Expo client, set `EXPO_PUBLIC_SUPABASE_URL` and
`EXPO_PUBLIC_SUPABASE_ANON_KEY`, map the three tables to the
`Backend` interface in `src/lib/backend.ts`, and use Supabase Auth instead of
the included REST token flow. The screens and stores are already isolated from
the transport.

## Security and privacy notes

- Location is requested only when the user taps **Leia mind**.
- The user's coordinates are held in memory for the map session and are not
  written to the database or local storage.
- Sighting coordinates are intentionally generalised by `radiusKm`; exact
  locations are never shown.
- The demo uses local hashing. Production should use Supabase Auth or a real
  password-hashing service (Argon2/bcrypt with a server-side secret).
- CORS is open in the dev API for simplicity. Restrict it before deploying.
