# Bug Snack Bar

**A tiny clicker game about serving real snacks to very real bugs.** Run the Meadow branch, learn what twelve species actually eat, keep the honey combo alive, and build a recipe journal.

Built with **React Native + Expo** for iOS, Android and the web.

![Bug Snack Bar counter](docs/preview-counter.png)

<p align="center">
  <img src="docs/preview-prep.png" width="23%" alt="Preparing a snack" />
  <img src="docs/preview-mystery.png" width="23%" alt="Mystery Customer" />
  <img src="docs/preview-journal.png" width="23%" alt="Recipe Journal" />
  <img src="docs/preview-upgrades.png" width="23%" alt="Upgrades" />
</p>

## The game

You run a one-counter snack bar in a meadow. Bug customers arrive with an order bubble. Pick the matching recipe from your tray, **hold** the prep station until the honey ring fills, then tap the right customer.

- **Correct serve** → crumbs, combo, recipe card progress and a happy bug.
- **Wrong serve** → no tip, combo resets, and a very disappointed bug.
- **Let a bug wait too long** → the seat empties (but your combo survives).
- **Mystery Customer** → three clues, three possible snacks, a 25–100 crumb reward and a chance at rare recipe cards.
- **Upgrade** → faster prep, better tips, or up to three customer seats.

### MVP features

- **12 real bug species** with real diets, Latin names, conservation status, fun facts and “why it matters”.
- **8 snack recipes** — six core foods plus Sap Drop and Resting Leaf, so every species can actually be served.
- **Hold-to-prep clicker loop** with a progress ring, combo timer and honey-jar meter.
- **Combo system** — 1×, 1.5×, 2×, 3× at 5, 10, 20 correct serves.
- **Crumbs economy** — base 5 + combo multiplier × 2, boosted by bug tip rates and upgrades.
- **3 upgrade tracks** — Faster Prep, Better Tips, More Seats.
- **Mystery Customer gacha** — 60% common / 30% uncommon / 10% rare, with a guaranteed rare at worst every 10 mysteries.
- **12-card Journal** — locked silhouettes, full recipe cards, preferred snack, diet, fun fact, status and serve count.
- **Local save** — automatic JSON persistence through AsyncStorage.
- **Onboarding** — a three-step illustrated tutorial plus contextual first-serve hints.
- **Audio and haptics** — tap, correct, wrong, combo, mystery and upgrade cues with a mute toggle.
- **Scan stub** — a “coming soon” camera button and a wired `scanBoost(speciesId)` hook that doubles a species’ Mystery Customer weight.

## Quick start

Requires **Node.js 22.12+** and npm.

```bash
npm install
npm run dev
```

Open **http://localhost:8081**.

```bash
npm start          # Expo dev server for iOS / Android / web
npm run web        # web only
npm run typecheck  # TypeScript
npm test           # 15 logic/data tests
npm run build      # static web export to dist/
```

### First 60 seconds

1. Read the three onboarding steps and tap **Open the snack bar**.
2. The first customer is always a Ladybug. Her order is **Aphid Mash**.
3. Pick Aphid Mash, press and hold the prep station until the ring fills.
4. Tap the Ladybug. Her card gets a green **SERVE** badge when your snack matches.
5. Serve three Ladybugs to finish the tutorial and unlock the wider meadow menu.
6. Every first correct serve adds a recipe card to the **Journal**.
7. The **Mystery** pill tells you how many serves remain until the next special customer.

### Reset

**Journal → Reset all progress** clears the local save and reopens the tutorial.
Save key: `bug-snack-bar.save.v1`.

## Screens

### Counter

The main loop. The meadow backdrop changes with the customer count; the stage holds one to three customer cards. The combo jar drains in real time, while prep, serving and customer patience pause when you leave the tab or open a modal.

![Counter](docs/preview-counter.png)

### Prep and serve

Match the order bubble. The matching customer is outlined in green and gets a **SERVE** badge as soon as the snack is ready. The recipe tray teases locked foods and their serve thresholds.

### Mystery Customer

Three clues, three snack options. Correct answers pay 25–100 crumbs and may unlock a rare recipe card early. Every tenth mystery at worst is a guaranteed rare.

![Mystery Customer](docs/preview-mystery.png)

### Upgrades

| Track | Effect | Max | Costs |
| --- | --- | --- | --- |
| Faster Prep | −10% prep time per level | 5 | 50, 100, 200, 400, 800 |
| Better Tips | +20% crumbs per level | 5 | 75, 150, 300, 600, 1200 |
| More Seats | +1 customer seat per level | 2 | 100, 300 |

The seat track caps at three seats, so it has two purchases.

![Upgrades](docs/preview-upgrades.png)

### Journal

Twelve cards. Locked cards use a faint silhouette and a lock; unlocked cards show the original vector illustration, the real diet, a fun fact and the conservation status.

![Journal](docs/preview-journal.png)

![Recipe card](docs/preview-recipe.png)

## Tech

| Area | Choice |
| --- | --- |
| Runtime | React Native 0.88 + Expo SDK 58 |
| Language | TypeScript |
| Navigation | React Navigation bottom tabs |
| State | Zustand (game store) |
| Persistence | AsyncStorage (JSON) |
| Animation | React Native `Animated` |
| Art | Hand-built `react-native-svg` illustrations |
| Audio | `expo-audio` + generated WAV SFX |
| Haptics | `expo-haptics` |
| Fonts | Fredoka + Space Grotesk via `@expo-google-fonts` |
| Tests | Node test runner + `tsx` |

### Why Expo instead of Unity?

The brief recommended Unity 2D, but the project already ships through Expo and the working demo has to run in this environment on iOS, Android and the web. The MVP is UI-and-timing driven rather than physics- or sprite-engine driven, so React Native is a better fit for this iteration: one TypeScript codebase, an instantly testable browser build, and no native toolchain requirement. The data and logic are isolated enough to port if the product later moves to Unity.

### Spec resolutions

- **8 recipes, not 6.** The 12-species roster requires Sap Drop for the cicada and a no-food order for the adult luna moth. Those are implemented as two special recipes. All recipes use the same MVP hold-to-prep interaction; `Food.futureAction` preserves the intended future mini-action.
- **Capacity capped at 3.** The capacity upgrade has two levels (1 → 2 → 3 seats) so the “up to 3 customers” requirement wins over the third 900-crumb cost entry.
- **Pity is visible.** The Mystery modal shows the guaranteed-rare counter so the drop table does not feel arbitrary.
- **Mystery can reveal locked species early.** A rare card can arrive before that species’ normal serve unlock. Rarity is about the gacha pool, not the regular customer rotation.

More detail: [docs/DESIGN_NOTES.md](docs/DESIGN_NOTES.md).

## Project structure

```text
App.tsx                     App shell, fonts, hydration, web frame
app.json                    Expo config, icons, splash
src/
  components/               UI, brands, bug/food art, game widgets, modals
    BugArt.tsx              12 original vector bug illustrations
    FoodIcon.tsx            8 original snack illustrations
    MeadowBackdrop.tsx      Meadow scene
    CustomerCard.tsx        Order bubble, patience, happy/sad states
    PrepStation.tsx         Recipe tray + hold-to-fill interaction
    ComboJar.tsx            Honey jar combo meter
    MysteryModal.tsx        Clues, 3 choices, result card, pity
    OnboardingModal.tsx     3-step tutorial
    GameHeader, TabBar, ToastHost, AnnouncementBanner, UI
  screens/                  Counter, Upgrades, Journal (recipe cards + detail modal)
  game/
    data.ts                 12 bugs, 8 foods, 3 upgrades, constants
    types.ts                Pure data types
    logic.ts                Economy, combo, unlock, gacha, formatting
    store.ts                Zustand game state, spawning, persistence
    sfx.ts                  Audio layer
  navigation/               Bottom tabs
  screens/                  Counter, Upgrades, Journal
  theme/                    Palette, type scale, shadows
  lib/                      Toast store
assets/
  icon.png, splash-icon.png, adaptive-icon.png, favicon.png
  sfx/                      6 generated WAV cues
docs/                       Screenshots + design notes
tests/                      Data and logic tests
```

## Game systems

- **Customer spawner:** weighted toward recently unlocked species, avoids the same bug when possible, respects unlocked food, and fills seats up to capacity.
- **Prep:** hold-to-fill progress is local to the station; releasing early pauses, it does not reset. Prep time is applied live from the speed upgrade.
- **Serve validation:** compares the ready food id to the customer’s preferred food. A wrong serve consumes the snack, breaks combo and makes the bug sad.
- **Combo:** 8-second window, frozen while the Counter tab is unfocused or a modal is open.
- **Persistence:** every progression event writes a compact JSON snapshot. Customers, active combo and currently prepared food are session state and are not persisted.
- **Education:** every bug card is sourced from the same data object used by the game, so the text cannot drift from the mechanic.

## Save data

```json
{
  "version": 1,
  "crumbs": 86,
  "serves": 12,
  "wrongServes": 0,
  "upgrades": { "speed": 1, "tips": 0, "capacity": 1 },
  "recipes": { "ladybug": { "unlocked": true, "served": 5 } },
  "servesUntilMystery": 8,
  "mysteriesSeen": 2,
  "pity": 1,
  "tutorialSeen": true,
  "soundOn": true,
  "maxCombo": 7,
  "mysteriesSolved": 1,
  "scanBoosts": {}
}
```

## Testing

```bash
npm test
```

The 15 tests cover:

- seed-data integrity and food/unlock consistency
- combo thresholds and reward formula
- prep-time and upgrade math
- seat capacity cap
- unlock schedules
- customer spawn validity
- Mystery rarity odds and pity
- rare candidates before normal unlock
- three-choice option generation
- reward bounds and number formatting

The web build and the full interaction flow were also exercised in a browser:
onboarding → prep → serve → combo → Mystery Customer → Journal detail → upgrade purchase → reset.

## Deploying the web build

```bash
npm run build
npx serve dist
```

`netlify.toml` and `vercel.json` are included. The app is a single-page static build.

## Scope and next steps

Intentionally out of MVP scope:

- multiple biomes
- real camera scanning (stub wired)
- social features
- monetisation
- seasonal events
- cloud save

The scan stub calls the store’s `scanBoost(bugId)` which increases that species’ Mystery Customer weight by 2× when a future scanner is connected.

## Credits

- Game design, writing, illustration and code: original project work for EKA, 2026.
- Bug facts informed by general entomology sources and conservation status categories (LC / VU / EN).
- Fonts: [Fredoka](https://fonts.google.com/specimen/Fredoka) and [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk).
- Icons: Ionicons.
