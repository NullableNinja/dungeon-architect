# v0.6 Corporate Dark Fantasy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Re-present Dungeon Architect as an adult, deadpan-corporate dark fantasy game, with onboarding and auto-equip, keeping every mechanic, save and approved art.

**Architecture:**
- **Engine:** gains `equip.ts` (auto-equip), `CompanyState.prefs` and `CompanyState.seen` (additive, migrated in `save.repair`).
- **UI:** a new token stylesheet `v06.css` loaded last replaces the v04/v05 look. Shared primitives (`ui/paper.tsx`: Sheet, Stamp, Ledger, Drawer) carry the paperwork motifs.
- **Onboarding:** lives in `ui/help/` (handbook content, explainers, coach marks).

**Tech Stack:** React 19, TypeScript 5.9, Vite 8, Vitest 5; `@fontsource/anton` (latin subset) for display titles.

**Ruling (Tommy chose mockup A, design §12):** tokens, type and shapes follow §12 "Corporate Hell"; wherever this plan names §4.1–4.2 values or the serif, §12 wins. Task 7's Portfolio becomes the **home screen** (§12): the current dungeon's floor plan with tap-to-staff/upgrade drawers, a dungeon switcher, chips, and a horned OPEN FOR RAIDS button; the old list becomes "All dungeons".

**Spec:** `docs/superpowers/specs/2026-12-22-v06-corporate-dark-design.md`

## Global Constraints
- **Tokens:**
  - surfaces: `--ink-0 #12100f`, `--ink-1 #1b1816`, `--ink-2 #24201d`, `--rule #3a332d`, `--paper #e9dfcb`;
  - text: `--text #ece3d2`, `--text-dim #a89c88`;
  - accents: `--brass #c8a25a`, `--oxblood #8e2f2b`, `--verdigris #5e9c86`, `--arcane #7f74c9`.
- **Type and shape:**
  - titles in the serif, UI in `ui-sans-serif, system-ui, -apple-system, "Segoe UI"` with `font-variant-numeric: tabular-nums` for numbers;
  - no rounded fonts and no emoji in the interface;
  - radius 4–6 px on panels, 0 on sheets.
- **Motion:** interface motion 120–220 ms with no overshoot; game feel (dice, hits, souls, loot) keeps its physicality; honour `prefers-reduced-motion`.
- **Phone and access:** tap targets ≥ 44 px, body ≥ 14 px, WCAG AA contrast on ink, at 360–430 px width.
- **Keep:** every mechanic, the 4× battle beat rules (`beats.ts`) and the save format; changes are additive only.
- **Dependencies:** one font file only (subset ≤ 60 KB), nothing else heavy.

## Review Focus
- **An old save** (no `prefs` or `seen`) loads with auto-equip on, no stacked explainers, and an orientation offer → tested in Task 1 and Task 6.
- **Auto-equip mid-raid** must not move gear for the dungeon being raided → Task 1 refuses it during a raid.
- **A pinned "Keep my loadout" monster** is never touched by auto-equip → tested in Task 1.
- **Gold-find gear** on staff of the raided dungeon is not stripped → tested in Task 1.
- **The raid screen at 360×640** keeps the board visible (at least 45% of the viewport) with the company bar collapsed → browser check in Task 7.

---

### Task 1: Auto-equip engine
**Files:**
- Create: `src/v04/engine/equip.ts`
- Modify: `src/v04/engine/types.ts`, `src/v04/engine/company.ts`, `src/v04/engine/save.ts`, `src/v04/engine/raid.ts`
- Test: `tests/v06-equip.test.ts`

**Interfaces:**
- Produces: `MonsterInstance.keepLoadout?: boolean`.
- Produces: `CompanyState.prefs: { autoEquip: boolean }`, default `true` in `newCompany` and in `repair` when missing.
- Produces: `itemScore(c: CompanyState, monster: MonsterInstance, itemUid: string, goldMatters: boolean): number`, using spec §11.3: HP/4 + main stat + def/2 + res/2 + spd/2; crit/critdmg/dodge as `points × main/20`; gold-find as `goldfind × main/25` when `goldMatters`, else ×0.01.
- Produces: `autoEquip(c: CompanyState): { company: CompanyState; changes: { uid: string; slot: Slot; from?: string; to: string }[] }`. It throws "Auto-equip is paused while a raid is in progress." when `c.raid`.
  - Order:
    1. frontier dungeon: Heart, mid, mini, then rooms by tile index;
    2. other dungeons, newest to oldest;
    3. the break room.
  - Each monster takes the best free item per slot, skipping `keepLoadout`. Items worn by pinned monsters are unavailable.
- Produces: `RaidOutcome.issued?: number`. `finishRaid` runs `autoEquip` after loot when `prefs.autoEquip`, and records the count of changes.

- [ ] **Step 1:** write failing tests:
  - the best weapon goes to the Heart monster before a minion-room monster;
  - a pinned monster's gear is unchanged;
  - a gold-find trinket stays on staff of the frontier dungeon when it is that monster's best trinket;
  - throws during a raid;
  - an old save without `prefs` decodes with `prefs.autoEquip === true`;
  - after a won raid with `prefs.autoEquip`, looted gear is worn and `lastOutcome.issued > 0`.
- [ ] **Step 2:** run `npx vitest run tests/v06-equip.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3:** implement the Interfaces above.
- [ ] **Step 4:** run the test, then `npx vitest run`. Expected: all pass.
- [ ] **Step 5:** commit with a ledger entry and work log.

### Task 2: Tokens, font and base frame styles
**Files:**
- Create: `src/v04/ui/v06.css`
- Modify: `src/main.tsx` (import `@fontsource/cormorant-garamond/600.css` and `v06.css` after v05), `package.json`

**Interfaces:**
- Produces: CSS custom properties (Global Constraints) and utility classes: `.v6-title` (serif), `.v6-label` (small caps, letter-spaced), `.v6-num` (tabular), `.v6-btn` (flat ink, brass hairline), `.v6-btn-primary` (solid brass), `.v6-panel`, `.v6-rule`.
- Overrides: the v04/v05 surface classes (`.v4-app`, `.v4-header`, `.v4-tabs`, `.v4-primary`, `.v4-secondary`, `.v4-card`, `.v4-sheet`, `.v5-*` panels) re-pointed to the tokens.

- [ ] **Step 1:** add the dependency (`npm i @fontsource/cormorant-garamond`), write `v06.css` and import it.
- [ ] **Step 2:** `npm run build`. Expected: build OK, and the font asset is ≤ 60 KB (check `dist/assets/*.woff2` sizes).
- [ ] **Step 3:** browser screenshot of each tab at 390×844. Expected: no rounded font, no cream cards on ink screens, buttons flat.
- [ ] **Step 4:** commit.

### Task 3: Paperwork primitives
**Files:**
- Create: `src/v04/ui/paper.tsx`
- Test: `tests/v06-ui.test.tsx`

**Interfaces:**
- Produces:
  - `Sheet({ kind: 'report' | 'statement' | 'memo' | 'order' | 'letter' | 'cv', title, meta?: [string, string][], children })` (paper surface, header rule, meta table);
  - `Stamp({ text, tone: 'approved' | 'void' | 'pending' })`;
  - `Ledger({ rows: { label, value, tone? }[] })`;
  - `Drawer({ open, onClose, title, children })` (bottom sheet, 180 ms ease, scrim, Esc and scrim close).
- [ ] **Step 1:** failing static-render tests:
  - `Sheet` renders its title and meta pairs;
  - `Stamp` renders `data-tone`;
  - `Drawer` closed renders nothing.
- [ ] **Step 2:** run. Expected: FAIL.
- [ ] **Step 3:** implement.
- [ ] **Step 4:** run. Expected: PASS.
- [ ] **Step 5:** commit.

### Task 4: App frame and settings/help entry points
**Files:**
- Modify: `src/v04/ui/V04App.tsx`, `v06.css`

**Interfaces:**
- Consumes: `Drawer` from Task 3 and `HelpButton` from Task 6. Until Task 6 lands, `HelpButton` is stubbed as a button opening an empty drawer.
- Produces:
  - **Company bar:** rank badge, title in serif, gold and souls in tabular numbers, an alert dot (promotion ready, manager income > 0), a "?" button and a settings button. Tapping the rank goes to the Company tab.
  - **During a raid:** the bar collapses to a 28 px strip; gold and souls move into the raid strip (Task 5).
  - **Tabs:** flat icon and label, with brass underline for the active one.
- [ ] **Step 1:** implement; keep `V04App` save and ceremony logic untouched.
- [ ] **Step 2:** `npx vitest run tests/v04-ui.test.tsx`. Expected: PASS (update selectors only if class names changed).
- [ ] **Step 3:** browser check at 360×640, with and without a raid. Expected: the bar collapses during a raid.
- [ ] **Step 4:** commit.

### Task 5: Raid screen layout and paperwork moments
**Files:**
- Modify: `src/v04/ui/RaidView.tsx`, `src/v04/ui/DungeonsScreen.tsx` (Outcome), `v06.css`

**Interfaces:**
- Consumes: `Sheet`, `Stamp`, `Ledger`, `Drawer`.
- Produces:
  - **Layout:**
    - a top strip: party chip (portraits + total HP bar), alarm track, Here/Ahead, gold and souls;
    - tapping the party chip opens a Party drawer (hero cards, statuses, loot sack, skills);
    - a ticker line replaces `.v5-landing` popups;
    - the bottom action bar is Leave · ROLL · speed · an Autopilot pill that opens a drawer with the 4 modes and their hints.
  - **Paperwork:** the intro becomes `Sheet kind="report"` "Incident Report" (case no. `DA-<dungeon>-<raidNo>`, Purpose of visit, Threat assessment, Filed by: Front Desk).
  - **Overlays:** pick, build and memo become `Sheet` kinds `order`/`memo` with "Training Seminar" and "Work Order" headings; skill evolutions get a "Certified" `Stamp`.
  - **Outcome:** a `Sheet kind="statement"` "Quarterly Statement" `Ledger` with Raid pot, Loot sack + interest, Hero purses, Theft (negative), Assets acquired (gear list), Issued (auto-equip count), and a Stamp APPROVED (won) or WRITTEN OFF (lost).
- [ ] **Step 1:** update `tests/v04-ui.test.tsx`:
  - the raid screen contains "Incident Report" at turn 0, the 24 `.v5-node` tiles and "Roll";
  - the won outcome contains "Quarterly Statement" and "APPROVED".
- [ ] **Step 2:** run. Expected: FAIL.
- [ ] **Step 3:** implement.
- [ ] **Step 4:** run the UI tests and the full suite. Expected: PASS.
- [ ] **Step 5:** commit.

### Task 6: Onboarding — Handbook, explainers, guided first raid, glossary
**Files:**
- Create: `src/v04/ui/help/handbook.ts`, `src/v04/ui/help/Help.tsx`, `src/v04/ui/help/Coach.tsx`
- Modify: `src/v04/engine/company.ts` (`seen: string[]`, repaired to `[]`), the screens hosting "?" and explainers
- Test: `tests/v06-help.test.tsx`

**Interfaces:**
- Produces: `HANDBOOK: { id: HelpId; title: string; body: string; example: string }[]`, with HelpId in:
  - `raids`, `forks`, `alarm`, `stations`, `traps`, `cards`, `loot`, `managers`, `promotion`, `blacksmith`, `autopilot`, `tavern`, `crew`.
- Produces: `GLOSSARY: Record<string, string>` covering at least Overtime, Shatter, Ticket Booth, Loot sack, Fortify and Replay.
- Produces: `markSeen(c: CompanyState, id: string): CompanyState` (idempotent) and `hasSeen(c, id): boolean`.
- Produces:
  - `HelpButton({ topic: HelpId })`, which opens a Drawer with that handbook page plus a link to the full Handbook;
  - `Explainer({ id, company, act })`, which renders once when `!hasSeen`, as a one-card drawer with Got it → `markSeen`;
  - `Term({ word })`, a dotted-underline span that toggles a one-line popover.
- Produces: `Coach({ company, act })`, the guided first raid.
  - Active when `!hasSeen(c, 'orientation')` and (`c.counters.raids <= 1` or the player started it from the Handbook).
  - 7 steps keyed to raid stage and turn: intro, stations, roll, tiles, alarm, fork (when `stage === 'fork'`), outcome.
  - Each step is one line from the executive assistant, anchored over the control; tap anywhere to advance; Skip ends it and marks it seen.
- Existing saves: `repair` leaves `seen = []`. Explainers appear only on their own screen, one at a time (queue by screen). A one-time "Orientation available" card appears on the Dungeons screen when `counters.raids > 1 && !hasSeen('orientation-offer')`.
- [ ] **Step 1:** failing tests:
  - every HelpId has a page with non-empty body and example;
  - `markSeen` is idempotent and survives `decodeSave(encodeSave())`;
  - an old save shows the orientation offer and not the coach;
  - a new company at raid 1 renders the coach's first step text;
  - `Explainer` renders nothing once seen.
- [ ] **Step 2:** run. Expected: FAIL.
- [ ] **Step 3:** implement the interfaces, and place:
  - `HelpButton` in every screen header (Dungeons, Raid, Crew, Company, Blacksmith, Tavern);
  - Explainers: first fork (`forks`), first card shrine (`cards`), Blacksmith unlocked (`blacksmith`), first cleared dungeon (`managers`), rank 2 (soul tuning, in the `promotion` page);
  - `Term` on Overtime (the battle banner), Ticket Booth (lap ticker) and Loot sack (party drawer).
- [ ] **Step 4:** run. Expected: PASS.
- [ ] **Step 5:** commit.

### Task 7: Remaining screens and auto-equip UI
**Files:**
- Modify: `CrewScreen.tsx`, `CompanyScreen.tsx`, `BlacksmithScreen.tsx`, `TavernScreen.tsx`, `DungeonsScreen.tsx` (Portfolio, Stations, Build), `v06.css`

**Interfaces:**
- Consumes: `autoEquip`, `keepLoadout` and `prefs` from Task 1; `Sheet`, `Ledger` and `Drawer` from Task 3.
- Produces:
  - **Crew (Personnel Files):**
    - a header with "Auto-equip best gear" (calls `autoEquip`, shows a toast "N changes" with Undo restoring the previous `CompanyState`) and the "Auto-equip after each raid" toggle (`prefs.autoEquip`);
    - dense rows; a row opens a personnel-file Drawer (stats Ledger, Issued Equipment, post, "Keep my loadout" toggle).
  - **Company:** attributes as a Ledger table; promotion review as a checklist.
  - **Tavern:** candidates as `Sheet kind="cv"`.
  - **Blacksmith:** restyle only.
  - **Portfolio:** dungeon cards as asset sheets.
- [ ] **Step 1:** update the UI tests:
  - the Crew screen shows "Auto-equip best gear" and "Keep my loadout" in the drawer markup when open;
  - the Company screen shows a review checklist.
- [ ] **Step 2:** run. Expected: FAIL.
- [ ] **Step 3:** implement.
- [ ] **Step 4:** run the full suite. Expected: PASS.
- [ ] **Step 5:** browser pass at 360×640 and 390×844 over every tab, a raid, a fork, a battle at 4× and an outcome. Expected:
  - the board is ≥ 45% of the viewport during a raid;
  - no emoji visible;
  - no console errors.
- [ ] **Step 6:** commit.

### Task 8: Review, publish
- [ ] **Step 1:** a fresh whole-branch review (correctness plus spec §§3–8 compliance); fix findings test-first.
- [ ] **Step 2:** version 0.6.0; clean-worktree build and test; publish to gh-pages (guard exit codes checked); verify the live bundle and a phone playthrough; record ledger entries.
