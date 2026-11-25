# Bug Snack Bar — design notes

## What the MVP is

A portrait mobile clicker/cooking hybrid: read a bug’s order, choose the matching
snack, hold the prep station, serve the right customer, build a combo, spend the
crumbs, and fill a twelve-card recipe journal.

The build is a prototype with local-only save data. It is intentionally
single-biome, single-counter and serverless.

## Core loop

```
Customer arrives
  → order bubble shows a recipe
Player selects recipe
  → presses and holds prep station
Progress fills (speed upgrade applies)
  → ready snack card appears
Player taps a customer
  → matching order: crumbs, combo, recipe card, happy bug
  → wrong order: no tip, combo reset, sad bug
Empty seat spawns a new customer
```

## Design decisions

### One prep station, explicit recipe selection

The brief describes a single prep station while allowing multiple customer
orders. Making the station auto-target a customer would remove the matching
decision. Instead, the recipe tray is an explicit selection step, and the
station prepares the selected recipe. The matching customer is highlighted when
the food is ready.

### Hold-to-prep only

All foods use the MVP hold interaction. `Food.futureAction` records the intended
post-MVP interaction (mash, pour, fold, roll, timed tap, plate). The progress
ring, speed upgrade and release-early pause behaviour are all built around the
single interaction.

### Eight recipe items

The roster requires Sap Drop for the cicada and no food for the adult luna moth.
Rather than leave two of twelve species unservable, those are two special
recipes. Six core foods remain the main prep archetypes.

- Aphid Mash
- Flower Nectar
- Leaf Wrap
- Dung Ball
- Fruit Mash
- Sugar Drop
- Sap Drop (special)
- Resting Leaf (special no-food order)

### Two capacity upgrades, max three seats

The intended cap is three concurrent customers. Starting at one seat, two
purchases (100 and 300 crumbs) reach the cap. The third 900-crumb entry from the
brief would create a fourth seat, so it is intentionally omitted.

### Mystery pool can reveal locked species

Mystery Customers are a gacha/education moment. They may feature a species that
has not yet appeared in the regular rotation, including a rare early card. The
correct food must be unlocked, so the puzzle is always answerable.

### Friendly failure

Wrong food costs the combo and the snack, not health or currency. Customers who
time out leave but do not reset the combo. The game is meant to be explorable,
not punishing.

### Pause when not serving

Leaving the Counter tab or opening a Mystery modal pauses the combo timer and
customer patience. This avoids background time-outs in a mobile browser and
keeps the game fair during a gacha interruption.

## Progression

| Serves | Unlocks |
| --- | --- |
| 0 | Ladybug, Monarch, Honeybee; Aphid Mash, Flower Nectar |
| 10 | Monarch Caterpillar, Dung Beetle; Leaf Wrap, Dung Ball |
| 25 | Fruit Fly, Ant; Fruit Mash, Sugar Drop |
| 50 | Praying Mantis, Cicada; Sap Drop |
| 100 | Firefly, Luna Moth; Resting Leaf |
| 150 | Bumblebee |

The first three customers are always Ladybugs. This gives a predictable
tutorial: pick Aphid Mash, hold, serve.

## Combo and economy

- Combo window: 8 seconds, reset by a correct serve.
- Multipliers: 1× (0–4), 1.5× (5–9), 2× (10–19), 3× (20+).
- Reward: `round((5 + multiplier × 2) × bug tip × (1 + 0.2 × tips level))`.
- Mystery: 25–100 crumbs on a correct answer, 5 on a wrong answer.
- No currency loss on a wrong serve.

## Mystery odds and pity

- 60% common, 30% uncommon, 10% rare.
- A rare is guaranteed by the 10th draw at worst.
- `pity` counts mysteries since the last rare; the modal exposes the remaining
  count so the system feels transparent.
- The pool filters by unlocked food, not by normal customer unlock, so rare
  species can appear early.

## Accessibility

- All interactive controls are 40–54 px tall and have explicit accessibility
  labels.
- The collection communicates locked status with text, a lock icon and a faint
  silhouette, not only colour.
- Combo and patience bars have accessible progress values.
- Illustrations carry species names when they convey content; decorative copies
  are hidden from screen readers.
- Sound is optional and can be muted from the header; haptics are native only.

## Art direction

Warm honey and meadow greens, cream paper, hand-built flat vector illustrations,
thick cocoa outlines and offset shadows. The UI deliberately feels closer to a
picture-book menu board than a generic mobile dashboard.

## Deferred

- multiple biomes and new menus
- real scan integration
- cloud save and accounts
- seasonal customers
- unique prep mini-games
- haptics tuning per device
