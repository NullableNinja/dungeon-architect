# 92 · Building levels: how things unlock

Approved by Tommy on 2026-12-27 ("Do you think the buildings should level up and that's how we unlock things?" … "Implement it"). Preview-only behind `buildingLevels: P` until Tommy switches it live. Saves are fresh from save epoch 2, so this ships without a migration of old progress.

## The rule

**Every department opens at a level of one of the six Town buildings.** A building's level is the only unlock rule the player has to learn. Dungeon clears, the acts and the walkthrough never open a department directly any more. They decide **when a building may level up** (its requirement). The card on the Town street shows the level and the next unlock: "Monster Mixer · Lv 2 → Lv 3 opens Rare recruits".

- One source of truth: `FEATURE_UNLOCKS` keeps its feature list. With the switch on, each feature's rule becomes `{ kind: 'building', building, level }`, and the old rule is ignored.
- A level-up costs gold and needs a requirement (usually the deepest Head Office clear). Cheap levels finish at once. Later levels take an idle timer, and at most one building can upgrade at a time.
- Five levels per building in v1, each with a meaningful unlock and no filler levels. More levels can come later, after the Dungeon 10+ content.
- The Tavern's existence is still governed by the acts (Act 1 keeps it closed until the HQ Dungeon 3 clear). Once open, its level decides what's inside.

## The table (v1; Q2 tunes costs and timers)

Costs follow the dungeon economy (Dungeon 1 deals in hundreds to thousands, Dungeon 2 in tens of thousands, and so on), so each level lands roughly when its requirement is met. "Clear N" means the deepest Head Office dungeon cleared is at least N.

| Building | Lv 1 (start) | Lv 2 | Lv 3 | Lv 4 | Lv 5 |
|---|---|---|---|---|---|
| **Dungeons** | Raids, staffing, supervisors | Trap building, Floor plan shapes, Workplace Incidents · Clear 1 · 500 g, instant | Battle stances, Arrange posts · Clear 3 · 60K g, 15 min | Room levels · Clear 4 · 2.5M g, 1 h | Remodel, Divisions · Clear 5 · 120M g, 4 h |
| **Monster Mixer** | Hiring (commons) | Trial shifts (Temp Agency), Mergers · Clear 2 · 8K g, instant | Rare recruits, Careers · Clear 3 · 90K g, 15 min | Epic recruits, Hiring Contracts · Clear 4 · 3M g, 1 h | Legendary by merging · Clear 6 · 400M g, 4 h |
| **Tavern** | Heroes (opens per the acts) | Competitor Analysis (Site Visits), ladder classes 1–2 · Clear 3 · 50K g, 15 min | Case Files, ladder classes 3–5, hero roster +2 · Clear 4 · 2M g, 1 h | Ladder classes 6–8, roster +2 · Clear 6 · 300M g, 2 h | Ladder classes 9–10 · Clear 8 · 20B g, 4 h |
| **Blacksmith** | Gear (auto-equip) | Treasury, The Forge · Clear 1 · 400 g, instant | Gear tier 3 in Treasury chests · Clear 3 · 70K g, 15 min | Gear tier 4 · Clear 5 · 80M g, 1 h | Item Audits (past the Forge cap) · Clear 7 · 5B g, 4 h |
| **Head Office** | Rank, Daily Briefing | Red Tape, Branch Offices · Clear 2 · 10K g, instant | Strategy Board · Clear 3 · 80K g, 15 min | Board of Directors · Clear 4 · 3M g, 1 h | Investor Buyout · Clear (buyout dungeon) · 150M g, 4 h |
| **Notice Board** | The Board's letters | Board Meetings (sealed envelopes) · Clear 3 · 40K g, instant | Live events, when the event switch is on · Clear 4 · 1.5M g, 15 min | Event contracts · Clear 5 · 60M g, 1 h | Prestige notices · Clear 7 · 3B g, 2 h |

Notes:
- Features that are `explainOnly` today (Floor plan shapes, Branch Offices, Arrange posts, The Town) stay usable from the start. Their level only decides when their memo explains them, as now.
- `merging` keeps its duplicates nudge as the memo moment, but the department opens at Mixer Lv 2.
- Recruit tiers (Tommy's rules) map onto Mixer levels: commons are always available, rare and epic open at Lv 3 and Lv 4, legendary by merging at Lv 5. Legendary from gems, and mythic and absurd from events only, don't change.
- Ladder classes map onto Tavern levels, with Tavern Lv 5 giving all 10 classes.

## How it feels

- **Town card:** a level pip ("Lv 2") on the building's sign, plus one line: the next unlock and its cost, or the requirement still missing ("Lv 3 needs Dungeon 3 cleared"). A ready level-up shows its price as the card's one-tap action, so it follows the one-red-primary rule.
- **Building page:** an "Expand" section at the top with the level track (1–5, unlocks named at each step), the cost, the timer and the Upgrade button. While it's upgrading: a countdown, and "Finish now" for gems at the standard gem-skip price.
- **GO:** nextTask offers "Expand the <building> → Lv N: <unlock>" when it's affordable and its requirement is met. It ranks below loss, Risky and resume, and above free power. Once a level finishes, the existing "New department opened" memo fires for each feature it opened.
- **Walkthrough:** teaches the first expansion (Blacksmith Lv 2 at the Dungeon 1 clear: "The Forge is open").
- **Art:** each facade gets three visual stages (Lv 1–2, Lv 3–4, Lv 5), commissioned from ChatGPT. Until they land, a stage shows the current facade plus a level badge.

## Engine contract

- Save slice `buildings: Record<HubId, { level: 1..5; upgrading?: { to: number; doneAt: number } }>`, created at level 1 by `newPlayerCompany`. It's absent on a pre-switch save and read as level 1 everywhere (fresh saves only, from epoch 2).
- `buildingLevel(c, id)`, `nextBuildingLevel(c, id)` → `{ level, unlocks: FeatureId[], cost, requires, timerMs } | null`, `canUpgradeBuilding(c, id, now)` → `{ ok } | { ok: false, reason }`, `startBuildingUpgrade(c, id, now)`, and `finishBuildingUpgrades(c, now)`, which runs inside the existing tick or catch-up.
- `unlocks.ts`: a new `UnlockRule` kind, `{ kind: 'building'; building: HubId; level: number }`. With `buildingLevels` on, `isUnlocked` reads the table above. With it off, behaviour is byte-for-byte unchanged (tested).
- The table lives in `src/v04/content/buildings/levels.json` (lazy where possible), with costs as numbers so Q2 can tune them.

## Ownership (doc 78 streams)

| Piece | Owner |
|---|---|
| Engine: slice, actions, unlock rule kind, table, tests | H1 |
| GO task + memo hook | H1 |
| Town card pip and next-unlock line | S7 |
| "Expand" section component, used on all six building pages | K1 (component), each page owner places it (S2 Dungeons, S3 Mixer, S5 Tavern and Head Office, S7 Notice Board, Blacksmith via K1) |
| Walkthrough step | E6 |
| Cost and timer tuning; guards (no stall, each level lands within ~1.5× of its requirement's arrival) | Q2 |
| Facade stages art | ChatGPT, integrated by A1 |
| Switch `buildingLevels: P`, integration | I2 → DEMO-1 |
