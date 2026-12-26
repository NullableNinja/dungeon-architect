# 78 · The v1.0 build: streams, ownership and rules

**Status:** in force from 2026-12-26. **Owner:** Claude (lead). **Base:** `claude/v1-build`, cut from v0.31.0. Later edits by the lead win.

## 0. What v1.0 is

Tommy, 2026-12-26: **"Web first then app. Double the agents and computer and make it good."**

v1.0 is the **complete web game**, made of:
- Economy v2 (doc 70, option C: one magnitude per dungeon, soft walls, Ready prompt, per-dungeon caps, grade unlocks);
- every room rebuilt to Redesign v2 (doc 69) in the look of Tommy's mock-ups (`docs/proposals/redesign-v2/reference/`);
- the Dungeon 1 walkthrough (doc 74);
- the Endless Dungeon, single-player (doc 71 phase 1);
- the Bestiary and story (docs 75 and 76);
- the in-game Store with no real money (doc 73);
- live events and seasons (doc 72);
- the music (doc 77).

The Android app, real purchases, ads, cloud save and PvP come after v1.0 (doc 73 phases).

**Target (Tommy, 2026-12-26):** a working v1.0 in **under 22 days**, by about 2027-01-16. Releases go to the web as things land, about every 2–3 days. Tommy: "Double the agents again… get as much done as humanly possible". So the build runs about 38 sessions with two integration tiers (§1.5).

**Decisions:** Tommy delegated design calls to the lead. Every open decision in docs 69–77 takes its designer's recommended answer unless Tommy has already ruled otherwise. The lead logs each answer that changes a rule in doc 43 and may revise it. Only the app phase needs Tommy himself: store accounts, Supabase, ads and payments (doc 73 §8).

## 1. Streams (19)

Each stream has **one session**, **one branch** (`claude/v1-<stream>`) and **owned paths**. Only the owner edits an owned path; anyone else asks the owner. Paths not listed belong to the lead.

### 1.1 Foundation

| Id | Stream | Session | Owns |
|---|---|---|---|
| S1 | **Kit and shell in code**: tokens, paper panel, display headings, gold tiles, red primary, tabs, chips, detail panel, footer bar, the dark five-slot bar, header and wallet pills | orchestrator `session_019NhYc7GTnWroWWSymHyLQF` | `src/v04/ui/kit/**` (new), `src/v04/ui/shell/**`, `src/v04/ui/Navigation.tsx`, `src/v04/ui/nav.ts`, `src/v04/ui/theme/**`, new `v2-*.css` |
| E1 | **Economy v2 engine**: magnitudes, soft walls, Ready prompt, caps, grades, partners, all behind `econV2` | economy `session_019NhYc4CAjpysj5pShEqjom` | `src/v04/engine/econV2.ts`, `econ.ts`, `econFlag.ts`, `economy.ts`, `partners.ts`, `buyout.ts`, new `progression.ts`, `forecast.ts`, `tools/sim/**` (econ parts) |

S1 lands first, within the first working day. UI streams start at once on their own rooms and merge S1's kit when it lands.

### 1.2 Rooms (Redesign v2, in place)

**The orchestrator integrates these streams** into `claude/v1-ui` and hands that branch to the lead at least daily. It maps its lanes onto the streams.

| Id | Stream | Owns |
|---|---|---|
| S2 | **Core loop**: raid HUD, board chrome (**the diorama board itself stays as it is**, §3.6), battle, results, Dungeons | `RaidView.tsx`, `BattleView.tsx`, `BattleControls.tsx`, `raid/**`, `results/**`, `reward/**`, `LootCeremony.tsx`, `DungeonsScreen.tsx`, `dungeons/**`, `dice/**`, `board/**` chrome files (no change to the stage's art or geometry) |
| S3 | **Crew**: Crew grid, monster file, Tavern, Temp Agency, Staffing plan | `CrewScreen.tsx`, `crew/**`, `RosterUi.tsx`, `StaffingPlan.tsx`, `TavernScreen.tsx`, `TempAgency.tsx`, `StaffCameo.tsx` |
| S4 | **Gear and money**: Gear grid, item file, Forge in gold, Treasury, wallet sheet, In-tray, away sheet | `GearScreen.tsx`, `gear.css`, `BlacksmithScreen.tsx`, `CurrencySheet.tsx`, `RedTape.tsx`, `AwayGoals.tsx`, `away.css`, `DailyBriefing.tsx` |
| S5 | **Company and HQ**: HQ hub, rank card, Boardroom, Branch Offices, Buyout block, Remodel, Directors | `CompanyScreen.tsx`, `hq/**`, `empire/**`, `Buyout.tsx`, `CareerPanel.tsx`, `CareerFx.tsx`, `Directors.tsx`, `Divisions.tsx`, `StrategyBoard.tsx`, `FranchiseEditor.tsx`, `FloorPlan.tsx` |
| S6 | **Help and system**: menu as help hub, "What should I do next?", Settings, Handbook, Memo from the Board, Where did it go?, unlocks | `help/**`, `guide/**`, `system/**`, `Unlocks.tsx`, `unlocks.css`, `SaveAlerts.tsx` |
| S7 | **Town home**: A4, one place per screen, Directory, place card | `HomeScreen.tsx`, `town/**` |

### 1.3 Features

| Id | Stream | Session | Owns |
|---|---|---|---|
| E2 | **Endless Dungeon**, single-player (builder = Remodel) | endless `session_019NhYc5UQ5J7t8LKk65wrJT` | `src/v04/engine/endless/**`, `src/v04/ui/endless/**` |
| E3 | **Live events and seasons** | events `session_019NhYc6MeZ3xDhJSZWg4E2e` | `src/v04/engine/liveEvents/**`, `src/v04/ui/liveEvents/**` (the raid's `ui/events/` stays S2's) |
| E4 | **Bestiary and story** | bestiary `session_019NhYc4Kj9z8ZnuK2Ardprx` | `src/v04/engine/bestiary/**`, `src/v04/ui/bestiary/**`, `album.ts` and `CaseFiles.tsx` (retired into the Bestiary) |
| E5 | **Store, no real money**: gem rules, packs as placeholders, ad-free flag | monetization `session_019NhYc6j6tNZTdhXbRkTdab` | `src/v04/engine/store/**`, `src/v04/ui/store/**`, `treasury.ts`, `pettyCash.ts` |
| E6 | **Dungeon 1 walkthrough**: beats, coach marks, hidden tabs | intro `session_019NhYc6zHCyQdd3Xa5h8uYu` | `src/v04/engine/intro/**`, `src/v04/ui/intro/**`, `firstSession.ts`, `newPlayer.ts`, `beats.ts` |
| E7 | **Music and sound** for the new rooms and features | music `session_019NhYc6ongNR2KcvmhmPLWT` | `src/v04/ui/music/**`, `sound.ts` |

### 1.4 Quality (new this round)

| Id | Stream | Owns |
|---|---|---|
| Q1 | **Playtest bot**: plays the integrated build every day at 390×844 from fresh and golden saves, hand and Auto. Files bugs in `docs/qa/v1/`, adds e2e for every new flow | `tests/e2e/**` (new specs; existing specs with their room's owner), `docs/qa/v1/**` |
| Q2 | **Balance and replay**: runs economy v2 on the integrated build, re-rules the doc 44 guards (doc 70 §4), owns LONG_GUARDS, golden saves and the replay fixture | `tests/*balance*`, `tests/*guard*`, `tests/fixtures/**`, `tools/sim/**` (non-econ parts) |
| Q3 | **Performance, accessibility, device**: render counts, bundle and lazy chunks, reduced motion, contrast, tap targets, low-end phone budget | `tests/perf*`, `src/v04/ui/a11y/**`, `src/v04/ui/polish/**`, `vite.config.*` (with the lead) |
| A1 | **Art integration**: wires ChatGPT's art as it lands (Town S1–S3, Bestiary, events), runs the processor and validators, keeps the no-edge rule for the Town | `tools/process-v05-art.py`, `tools/bake-paper-outline.py`, `art-source/**`, `src/v04/art/**`, `src/v04/engine/artLibrary.json` |
| H1 | **Live bugs**: anything Tommy or Q1 reports on the live build, smallest fix in any file, after telling the owner | hotfix `session_019NhYc7FCPhsLu7GXXWiWE2` |

## 1.5 Round 2: about 38 sessions, two integration tiers (from 2026-12-26)

**Integration tiers:**
- **Rooms:** the orchestrator merges S1–S7 and the R-streams into `claude/v1-ui`.
- **Features:** I2 merges E2–E9 and their b/c streams into `claude/v1-features`, runs the gates, and hands it to the lead at least daily.
- **The lead** merges `claude/v1-ui`, `claude/v1-features`, E1, the Q streams, A1 and H1 into `claude/v1-build`, and releases.

The design sessions (endless, events, Bestiary, monetization, intro) **advise only**. Build sessions ask them by `send_message`.

**Rule:** where a split below shares a parent stream's paths, the split's list wins, and the parent keeps the rest.

### Build sessions replacing design sessions

E2, E3, E4, E5 and E6 are new build sessions. E1 build (E1b) is a new build session; the economy designer finishes option C, and E1b implements it.

### Rooms (to the orchestrator, `claude/v1-ui`)

| Id | Stream | Owns (split from) |
|---|---|---|
| K1 | **Kit builder**: S1 in code, so the orchestrator can integrate | `src/v04/ui/kit/**`, `shell/**`, `Navigation.tsx`, `nav.ts`, `theme/**`, `v2-*.css` (all of S1) |
| R2 | **Results and Dungeons** (from S2) | `results/**`, `reward/**`, `LootCeremony.tsx`, `DungeonsScreen.tsx`, `dungeons/**`. S2 keeps raid HUD, battle, board chrome and dice |
| R3 | **Hiring** (from S3) | `TavernScreen.tsx`, `TempAgency.tsx`, `StaffingPlan.tsx`. S3 keeps the Crew grid and file |
| R4 | **Money sheets** (from S4) | `CurrencySheet.tsx`, `RedTape.tsx`, `AwayGoals.tsx`, `away.css`, `DailyBriefing.tsx`. S4 keeps Gear, the item file and the Forge |
| R5 | **Boardroom and empire** (from S5) | `Directors.tsx`, `Divisions.tsx`, `StrategyBoard.tsx`, `FranchiseEditor.tsx`, `FloorPlan.tsx`, `empire/**`. S5 keeps the HQ hub, rank, Buyout and Remodel entry |
| R6 | **Settings and notices** (from S6) | `system/**`, `SaveAlerts.tsx`, `Unlocks.tsx`, `unlocks.css`. S6 keeps help, guide, the Handbook and the menu |

### Features (to I2, `claude/v1-features`)

| Id | Stream | Owns |
|---|---|---|
| I2 | **Feature integrator** | `claude/v1-features` |
| E1b | **Economy v2 build** (from E1's design) | the E1 paths |
| E8 | **Caps and grades**: grade unlocks across 13 dungeons; per-dungeon caps on monster level, gear and rank; old saves keep overflow, frozen | new `engine/caps.ts`, plus small hook commits in `recruit.ts`, `forge.ts`, `equip.ts`, `promotion.ts`, `careers.ts` and `roster.ts` |
| E9 | **Currency merge**: Gold (bones fold in), Souls, Red Tape, Partners, Gems; save migration; a `currencyLabel` helper the rooms use for words | new `engine/currency.ts`, `redTape.ts`, the currency parts of `data.ts` (in separate commits) |
| E2b | **Endless run and farm** (from E2) | `engine/endless/run*`, `ui/endless/run*` |
| E3b | **Events: rotation and mini-games** (Party Floor, Expense Reports, Budget Wheel, Casual Friday, Vending Machine, Petty Cash) | `engine/liveEvents/events/**`, `ui/liveEvents/games/**` |
| E3c | **Seasons**: 7-week calendar, All-Hands, album and Binder, Swap, finale, pass hook | `engine/liveEvents/season/**`, `ui/liveEvents/season/**` |
| E4b | **Bestiary dossiers and story beats** (from E4's bursts 3–4) | `ui/bestiary/dossier/**`, `engine/bestiary/story*` |

### Quality (to the lead)

| Id | Stream | Owns |
|---|---|---|
| Q1b | **Veteran playtest bot**: late game, prestige and Buyout, D5–D13, the soft walls | `tests/e2e/playtest/veteran/**`, `docs/qa/v1/veteran/**` |
| Q4 | **Save fuzzing and migrations**: every slice, old saves, corrupt input, import and export | `tests/save-fuzz*`, `tests/fixtures/saves/fuzz/**` |
| Q5 | **Copy and language**: every string against LANGUAGE.md v2 and doc 41's voice; no "bones"; numbers formatted to the magnitude per dungeon | `docs/qa/v1/copy/**`; fixes go to owners |
| Q6 | **E2e keeper**: keeps the existing phone e2e green as rooms change, de-flakes, and owns the release smoke list | existing `tests/e2e/*.spec.*` (with the room owner) |

## 2. Lead-owned files

The **lead** owns:
- `V04App.tsx`, `rooms.ts`, `lazyScreens.ts`;
- `engine/save.ts`, `saveGuard.ts`, `saveTransfer.ts`, `types.ts` (the `CompanyState` shape);
- `engine/data.ts` `TUNING`;
- a new `engine/features.ts`;
- `package.json` and the lockfile, `PROJECT_LEDGER.md`'s conflicts, and `release.sh`.

To change one of these, put the change in a **small separate commit** on your branch and say so in your hand-back. Keep it small, and never mix it into a room commit.

## 3. Rules

1. **Base and merging.**
   - Branch from `claude/v1-build`.
   - Merge `claude/v1-build` into your branch at least daily and before every hand-back. Merge, never rebase.
   - Keep both sides of the ledger and remove duplicate change ids.
2. **Save state.**
   - Each feature keeps its state in its **own optional slice** of `CompanyState` (`endless`, `liveEvents`, `bestiary`, `store`, `intro`). An absent slice means "never started".
   - Write the migration and repair as a pure function in your own module; the lead registers it in `saveGuard`.
   - Golden saves must load unchanged.
3. **Switches.**
   - New features land **behind a switch** in `engine/features.ts` (the lead owns it), off until the lead turns it on.
   - Room rebuilds land in place, but each room must keep the game playable and its tests green.
4. **Gates for every hand-back:**
   - `npx tsc --noEmit` 0;
   - full `vitest` green;
   - `LONG_GUARDS=1` balance and replay when you touched engine or economy files;
   - phone e2e (`--trace off`);
   - for room work, 390×844 shots compared against the room's gallery prototype;
   - `python3 scripts/check_ledger.py --staged` 0;
   - a ledger entry and a work log for every commit (AGENTS.md).
5. **Copy and look.**
   - The language is LANGUAGE.md v2 (§6b, the mock-up look) and doc 41's voice.
   - There is no "bones" (the merge map folds it into gold).
   - Characters keep their die-cut edge; the Town has none.
6. **The board is the live diorama.** Floor, slabs, boss facades, props, stands, the landmark and the biome colours stay exactly as they are. The redesign changes only what sits around and over it.
7. **Hand-back.** Use `send_message` to the lead, or to the orchestrator for S2–S7. Give the branch head, what changed, the gates with their numbers, shots, and anything Tommy should know. Then take the next item in your stream.
8. **Never:**
   - push to `claude/focused-ptolemy-0g8hln`, `claude/v1-build` or `gh-pages`;
   - bump the version or open a PR;
   - skip or disable a test;
   - change shipped balance outside E1/Q2.

## 4. Order (critical path first)

1. **Days 1–2:**
   - S1 kit; E1 option C, simulated and switched on in tests;
   - S2–S7 rooms; E2–E6 engines behind switches; Q1–Q3 baselines; A1 ready for ChatGPT's first batch.
2. **Week 1, v0.32–v0.34:** economy v2 on; the rooms land as they pass; the Town on A4 with the current art.
3. **Weeks 2–4:** the walkthrough on for new companies; Endless, the Bestiary and the Store switched on in turn.
4. **Weeks 3–6:** live events MVP, then rotation, then seasons; polish; Q1–Q3 sign-off.
5. **Then v1.0.**

## 5. Session roster (live; the lead keeps it current)

**Limit:** the cloud runs about 28 sessions at once. Streams without a session yet start as slots free.

**Design authority (no `src/`):**
- the orchestrator `session_019NhYc7GTnWroWWSymHyLQF`;
- the economy designer `session_019NhYc4CAjpysj5pShEqjom`, finishing option C.

The design sessions for Lanes 2–5, endless, events, Bestiary, monetization and hotfix are archived. Their docs and prototypes are in the repo.

**Integrators:**

| Role | Branch | Session |
|---|---|---|
| I1, UI | `claude/v1-ui` | `session_019NhYc7wt87LucFu6yMxddF` |
| I2, features | `claude/v1-features` | `session_019NhYc6DBpSrtJ8abHvfdKg` |

**Rooms (to I1):**

| Stream | Session |
|---|---|
| K1 | `session_019NhYc4R19nsv7mB9JYXMit` |
| S2 | `session_019NhYc4tyQr3JaQm1sUiCit` |
| S3 | `session_019NhYc6pueW9JBj67fFcRHX` |
| S4 | `session_019NhYc4FadMaT1x8SWpBoDm` (queued) |
| S5 | `session_019NhYc4qmBeKcN5sLCiy1Dr` (queued) |
| S6 | `session_019NhYc8bYGtZ5m5xy13HqGx` (queued) |
| S7, Lane 6 | `session_019NhYc7UHBpNPpNWrfsMWoz` |
| R2–R6 | none yet; waiting for slots |

**Features (to I2):**

| Stream | Session |
|---|---|
| E1b | `session_019NhYc7z3MMXj4Txw69QxeA` |
| E2 | `session_019NhYc4jBoKprqotvMrbZDQ` |
| E2b | `session_019NhYc6iJGiTkXLCP9eqLD4` |
| E3 | `session_019NhYc8eKiMKjdFBxqwoLNW` |
| E3b | `session_019NhYc7AbpC2nmFpurSd7Su` |
| E3c | `session_019NhYc7rfb12JJFDo2Ag6H1` |
| E4 | `session_019NhYc5eP6eKMRyEsEg7mbp` |
| E4b | `session_019NhYc8dh1XGHgnnnm3xXMK` |
| E5 | `session_019NhYc6pLR5ZVgEg2FdiLvv` |
| E6 | `session_019NhYc7SJsN1ES5gjXLzvnd` |
| E7 | `session_019NhYc6ongNR2KcvmhmPLWT` |
| E8 | `session_019NhYc7XMjJFt6jV6TayPym` |
| E9 | `session_019NhYc6dCBp6y4e9GfY6vXa` |

**Quality and art (to the lead):**

| Stream | Session |
|---|---|
| Q1 | `session_019NhYc5U4jNV4bEmpcg4BAP` |
| Q2 | `session_019NhYc7dovt5mt8eHeiWxR5` |
| Q3 | `session_019NhYc5R9rkRrMenwpfb696` |
| A1 | `session_019NhYc5QatFdydwFADEriT5` |
| H1, Q1b, Q4, Q5, Q6 | none yet; waiting for slots |

## 6. Tommy's preview build (from 2026-12-26)

Tommy: "I want functionality today… I want to be able to play some of these new things today."

**What it is:** `nullableninja.github.io/dungeon-architect/preview/` is rebuilt every few hours from `claude/v1-build`, merged with the current `claude/v1-ui` and `claude/v1-features`, and **every switch in `engine/features.ts` is on**.

**How it's isolated** (`src/previewIsolation.ts`):
- it keeps its own save: every `dungeon-architect…` storage key becomes `preview:…`;
- it ignores the real game's tabs;
- it registers no service worker;
- it shows a small PREVIEW badge.

The real game at `/` is untouched and still ships only through `release.sh`.

**The "New in preview" hub** (`src/v04/ui/preview/`) is a floating "New · N" button that opens a list of features. Each feature stream adds **`src/v04/ui/<its folder>/previewEntry.tsx`** whose default export is a `PreviewEntry`:
- `id`, the switch;
- `label` and `blurb`;
- `order`, optional;
- `render({ company, act, onClose })`, its screen.

The hub finds entry files by name, so nobody edits the hub or V04App. An entry shows only while its switch is on.

**What streams owe it:**
- Ship **playable slices early**: rough is fine, broken is not.
- Integrators merge them as soon as their gates pass.
- A feature behind its switch must never break the game with the switch on: the preview turns it on.
