# ChatGPT work packages for today (v0.8): paste-ready prompts

**Date:** 2026-12-23 · **Base:** `claude/focused-ptolemy-0g8hln` @ c259332, v0.7.0 (the art stack #11–#25 is merged; doc 30 and the [ChatGPT queue](CHATGPT_QUEUE.md) are committed) · **For:** Tommy, to hand to ChatGPT/Codex · **Related:** [queue](CHATGPT_QUEUE.md) item 6, [resource list](25_CHATGPT_RESOURCE_LIST.md), [v0.7 request](29_V07_CHATGPT_REQUEST.md), [Paper Material art request](30_PAPER_MATERIAL_ART_REQUEST.md).

Tommy asked what ChatGPT can build **now**, while Claude's teams work on v0.8, to bring the release forward. This doc is item 6 of the ChatGPT queue. Each package below:
- owns only new files, or files that no Claude team is editing;
- gives the exact schema or exported API, so Claude can wire it in minutes;
- ends with the checks ChatGPT must run before it commits.

**How to use:**
- **Art first.** One ChatGPT session works through doc 30's batches (queue items 1–5). That is the longest-running work, and batch 1 is GO now.
- **Then the rest in parallel.** Paste **one box below per extra ChatGPT session**. These packages depend neither on each other nor on the art. Text packages take about 30–60 minutes; code packages take a few hours.

---

## 1. The packages, by value

**Already covered by doc 30 batch 1 (queue item 1, GO now), so they are not repeated here:**
- the 24 new monster types' `monsters.json` text (doc 30 §4.4);
- `roomNames.json` for WP-10 (doc 30 §4.5);
- the roster looks, in doc 30 batches 1, 2 and 4 (doc 30 supersedes the doc 29 batch plan for the art).

| # | Id | What | Branch | Owns (new files) | Why now |
|---|---|---|---|---|---|
| 1 | **T1** | Careers: 96 path names and flavour, grade lines, ceremony lines | `codex/v08-text-careers` | `src/v04/content/careers.json` | Every personnel file shows bare code names. In doc 30 it waits behind art batches 1–2 |
| 2 | **T2** | Daily Briefing: 60+ objective lines and briefing lines | `codex/v08-text-daily` | `src/v04/content/daily.json` | The Home briefing has no flavour at all. In doc 30 it waits for batch 4 |
| 3 | **T3** | Case Files: page titles, 15 Special Cases blurbs, album lines | `codex/v08-text-casefiles` | `src/v04/content/caseFiles.json` | The album pages are bare class names. In doc 30 it waits for batch 3 |
| 4 | **C1** | Paper sound pack (Web Audio), behind the Sound setting | `codex/v08-paper-sfx` | `src/v04/audio/**`, `tests/paper-sfx.test.ts`, `tools/sfx-audition.html` | Tommy: "right now it's too damn quiet". It pairs with the board-event pop-ups and the reward kit |
| 5 | **C2** | Golden save corpus and load test | `codex/v08-golden-saves` | `tests/fixtures/saves/**`, `tests/save-corpus.test.ts`, `tools/saves/**` | WP-01, WP-02 and C-2 all change saved state; old saves must keep loading |
| 6 | **C3** | Board attrition probe (independent QA of the WP-01 targets) | `codex/v08-attrition-probe` | `tools/sim/**` | WP-01's acceptance numbers need a committed, repeatable probe |
| 7 | **C4** | Playwright phone smoke tests | `codex/v08-e2e-smoke` | `tests/e2e/**` | One command to check every screen at 390×844 and 360×640 |
| 8 | **C5** | Share card for Franchise layout codes (optional; v0.9) | `codex/v09-share-card` | `src/v04/share/**`, `tests/share-card.test.ts` | Ready for when Remodel ships layout codes |

**Doc 30 overlap rule (T1–T3):** these three files are also listed as text in doc 30 batches 3 and 4.
- If a T package merges first, the doc 30 batch delivers **art only** and leaves that JSON alone.
- If the doc 30 batch delivered the file first, skip the T package.
- Doc 30's amendments apply either way:
  - careers use **Title** wording and never "promotion";
  - `daily.json` follows doc 29 §9.2.

Every text package also adds **`tests/content-gate.test.ts`** verbatim from [Appendix A](#appendix-a-testscontent-gatetestts-copy-verbatim) if it is not on its base yet. Identical files added on several branches merge cleanly. Doc 30's batch 1 text (`monsters.json`) benefits from the same gate.

**Already delivered, do not redo** (art stack, merged in 369c756):
- `directors.json` (all Director titles, bios, aura and ability text, and the seven event-line kinds);
- `talents.json`, `audit.json`, `buyout.json`, `divisions.json`;
- `handbook.json` (the v0.6 pages);
- the Director, company, biome, gear, trap, portrait, fx-loot and UI-kit art libraries.

---

## 2. Standing rules (every package; each box repeats the essentials)

- **Base and branch:** branch `codex/<topic>` from the latest `origin/claude/focused-ptolemy-0g8hln`. Fetch it again just before you commit. If it has moved, rebase, and reconcile `PROJECT_LEDGER.md` by change ID (keep every entry from both sides). One branch per package. Do not push to `claude/*` or `main`.
- **Records (AGENTS.md):** each commit must contain:
  - one new ledger entry appended at the **very end** of `PROJECT_LEDGER.md`, starting with the marker line `<!-- change: 20261223-codex-<topic>-001 -->`, then `### <id> — <type>: <summary>`, then Date/actor/task/branch, What, Evidence (the exact commands and their PASS or summary lines), and Next lines, like the latest entries;
  - `worklogs/codex/20261223-codex-<topic>-001.md` in the `worklogs/TEMPLATE.md` shape. It must contain the line `- Change ID: 20261223-codex-<topic>-001`.

  Put the change ID in the commit message.
- **Guard:** `python3 scripts/check_ledger.py --staged` must exit 0 before the commit, and `python3 scripts/check_ledger.py --commit HEAD` after it.
- **Scope check:** `git diff --name-only origin/claude/focused-ptolemy-0g8hln...HEAD` must list only the package's owned paths, the ledger and your work log.
- **Never touch** (Claude's teams are editing these right now):
  - `src/v04/engine/**` and `src/v04/ui/**`, including `help/*`, `reward/*` and every CSS file;
  - `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`;
  - existing tests;
  - any content file the package does not name.

  If the work seems to need one of them, stop and write the need in your work log and `NOTES` instead.
- **Ids are fixed:** copy every id from the code or doc 29. Never invent or rename one.
- **Voice:** deadpan corporate Hell, PG-13, original names only. Plain meaning first, joke second. Follow the v0.8 vocabulary (WP-14):
  - a rarity merge is a **Merger**;
  - a career grade is a **title**;
  - "promotion" means only the company rank.
- **Numbers:** flavour never states a number unless the schema gives a `{placeholder}`. The code prints the numbers.
- **Checks:** run every check the box lists and paste the summary lines into the ledger entry. "Tests pass" without the output is not evidence.

---

## 3. Text packages

### T1 · Careers (`careers.json`, new file)

````text
You are the writer for "Dungeon Architect" (repo NullableNinja/dungeon-architect): a corporation in Hell; its
monster employees have careers. Deadpan corporate jokes, PG-13. Read AGENTS.md, the last 5 PROJECT_LEDGER.md
entries and docs/33_CHATGPT_WORK_PACKAGES.md §2 first.

PACKAGE T1: careers.json.
BRANCH: codex/v08-text-careers. CHANGE ID: 20261223-codex-text-careers-001.
YOU OWN: src/v04/content/careers.json (new), tests/content-gate.test.ts (verbatim from docs/33 Appendix A if absent),
your ledger entry and work log. Touch nothing else.

SPEC: docs/29_V07_CHATGPT_REQUEST.md §7.3. It has the schema, and the table of all 32 monster types × their 3 path
ids, each with the effect the code applies. The loader and its hard limits are mergeCareers / CAREER_LIMITS in
src/v04/engine/content07.ts.
{ "schemaVersion": 1,
  "grades": [ { "index": 0..8, "title": "...", "line": "<≤ 100: shown when an employee reaches the grade>" } ],
  "paths": { "<monsterId>": { "<pathId>": { "name": "<≤ 28>", "flavor": "<≤ 90>" } × 3 } × 32 },
  "choose": ["<≥ 3 × ≤ 100: the 'choose a career path' card at Associate>"],
  "promotion": ["<≥ 3 × ≤ 90: a MERGER (three of a kind become one of the next rank)>"],
  "renewal": { "offer": ["<≥ 3 × ≤ 110>"], "ceremony": ["<≥ 3 × ≤ 110>"] } }
- grades: 9 entries. KEEP each title exactly as the code name (src/v04/engine/careers.ts CAREER_GRADES: Intern,
  Associate, Specialist, Senior Specialist, Lead, Principal, Distinguished, Legend; index 8 "Legendary Distinction"),
  because the Handbook prints those names from code. Write only the "line". These are career TITLES (doc 30 §6,
  WP-14): a line says "new title", never "promotion" or "promoted".
- paths: all 32 types (src/v04/engine/types.ts MONSTER_IDS) × exactly their 3 path ids from the §7.3 table. The name
  must fit the effect. The flavour never states numbers.
- Vocabulary: a career grade is a "title"; rarity merges are "Mergers"; "promotion" is only the company rank. Keep the
  key "promotion" in the JSON (the loader expects it) but write Merger lines.
- This text only: the badges, fx_career_01 and Case Files art stay in doc 30 batch 3. If src/v04/content/careers.json
  already exists on your base, stop and report: that batch delivered it.

CHECKS: npx vitest run tests/v07-careers.test.ts tests/content-gate.test.ts -> green (content-gate fails on any rejected
entry); python3 -c "import json;d=json.load(open('src/v04/content/careers.json'));assert len(d['paths'])==32 and all(len(v)==3 for v in d['paths'].values()) and len(d['grades'])==9;print('PASS: 32 types x 3 paths, 9 grades')";
python3 scripts/check_ledger.py --staged -> exit 0. Commit, push the branch.
````

**Claude, on merge:** nothing to wire (`text07.ts` reads it). Check a personnel file and the Associate path chooser at 390×844. If WP-14 renames the grade label to "Title", these lines already fit.

### T2 · Daily Shift Briefing (`daily.json`, new file)

````text
You are the writer for "Dungeon Architect" (repo NullableNinja/dungeon-architect): a corporation in Hell posts three
daily objectives on a briefing clipboard. Deadpan memo-from-management voice, PG-13. Read AGENTS.md, the last 5
PROJECT_LEDGER.md entries and docs/33_CHATGPT_WORK_PACKAGES.md §2 first.

PACKAGE T2: daily.json.
BRANCH: codex/v08-text-daily. CHANGE ID: 20261223-codex-text-daily-001.
YOU OWN: src/v04/content/daily.json (new), tests/content-gate.test.ts (verbatim from docs/33 Appendix A if absent),
your ledger entry and work log. Touch nothing else.

SPEC: docs/29_V07_CHATGPT_REQUEST.md §9.2. The loader is mergeDaily / objectiveVars in src/v04/engine/content07.ts.
{ "schemaVersion": 1,
  "objectives": { "down": [], "down_class": [], "win": [], "upgrade": [], "hire": [], "merge": [], "chest": [], "collect": [], "traps": [] },
  "briefing": { "headers": ["<≥ 5 × ≤ 60>"], "allDone": ["<≥ 3 × ≤ 90>"], "streak": ["<≥ 3 × ≤ 90; may use {days}>"] } }
- All 9 kinds (src/v04/engine/daily.ts OBJECTIVE_KINDS), at least 6 lines each (aim for 8) and at least 60 lines in all,
  each ≤ 90 (doc 29 §9.2; doc 30 §7.3 keeps it).
- Each line is a flavour subtitle under the plain objective (the code keeps the plain wording), so do not restate the
  task word for word. Example for "Down 12 heroes": "Accounts would like {n} fewer adventurers by close of business."
- Placeholders: {n} (the target) in every kind EXCEPT chest and collect; {class} (a hero class name) in down_class only;
  {days} in briefing.streak only. No other braces. The loader REJECTS a whole list for one stray brace.
- Targets, so lines read right for every value: down 6-20, down_class 2-5, win 1-3, upgrade 2-5, hire 1-2, merge 1-3,
  traps 3-8. "merge" means a Merger (three of a kind become one of the next rank).
- This text only: the Briefing art stays in doc 30 batch 4. If src/v04/content/daily.json already exists on your base,
  stop and report.

CHECKS: npx vitest run tests/v07-daily.test.ts tests/content-gate.test.ts -> green;
python3 -c "import json;o=json.load(open('src/v04/content/daily.json'))['objectives'];assert len(o)==9 and all(len(v)>=6 for v in o.values()) and sum(map(len,o.values()))>=60;print('PASS:',sum(map(len,o.values())),'objective lines')";
python3 scripts/check_ledger.py --staged -> exit 0. Commit, push the branch.
````

**Claude, on merge:** nothing to wire (`objectiveFlavor` and `briefingLine` in `text07.ts`). Check that WP-13's single-column briefing shows the subtitle under each card.

### T3 · Case Files album (`caseFiles.json`, new file)

````text
You are the writer for "Dungeon Architect" (repo NullableNinja/dungeon-architect): a corporation in Hell files a card
for every adventurer its monsters defeat, in a binder called Case Files. Deadpan HR-records voice, PG-13. Read
AGENTS.md, the last 5 PROJECT_LEDGER.md entries and docs/33_CHATGPT_WORK_PACKAGES.md §2 first.

PACKAGE T3: caseFiles.json.
BRANCH: codex/v08-text-casefiles. CHANGE ID: 20261223-codex-text-casefiles-001.
YOU OWN: src/v04/content/caseFiles.json (new), tests/content-gate.test.ts (verbatim from docs/33 Appendix A if absent),
your ledger entry and work log. Touch nothing else.

SPEC: docs/29_V07_CHATGPT_REQUEST.md §8.2 (schema and the exact 15 card ids). The loader is mergeCaseFiles /
CASE_LIMITS in src/v04/engine/content07.ts.
{ "schemaVersion": 1,
  "pages": [ { "id": "<knight|mage|cleric|rogue|ranger|barbarian|bard|paladin|special>", "title": "<≤ 28>", "subtitle": "<≤ 70>" } ],
  "cards": { "<card id>": { "blurb": "<≤ 120: the case-file summary>" } },
  "lines": { "pageComplete": ["<≥ 3 × ≤ 90>"], "shred": ["<≥ 3 × ≤ 90: spare copies shredded for gems>"], "filed": ["<≥ 3 × ≤ 60: a new card filed>"] } }
- pages: 9, in that order. Titles ≤ 28: the doc 29 example "Knights of Dubious Repute" is 30 characters and would
  be rejected.
- cards: exactly the 15 ids in §8.2 (12 story parties: read each party's members and gimmick in
  src/v04/content/parties.json "story"; 3 champions: src/v04/content/adventurers.json "champions"). Each blurb reads like
  a closed HR case on that party. Use the party's own names and joke. No numbers.
- This text only: the frames, binder, tabs and CASE CLOSED stamp stay in doc 30 batch 3. If
  src/v04/content/caseFiles.json already exists on your base, stop and report.

CHECKS: npx vitest run tests/v07-album.test.ts tests/content-gate.test.ts -> green;
python3 -c "import json;d=json.load(open('src/v04/content/caseFiles.json'));assert len(d['pages'])==9 and len(d['cards'])==15;print('PASS: 9 pages, 15 cards')";
python3 scripts/check_ledger.py --staged -> exit 0. Commit, push the branch.
````

**Claude, on merge:** nothing to wire (`albumPageTitle`, `caseFileBlurb` and `caseFilesLine` in `text07.ts`). Check the Case Files binder and a Special Cases card at 390×844.

---

## 4. Code packages (ChatGPT writes new modules and tests; Claude wires them in)

### C1 · Paper sound pack (`src/v04/audio/paperSfx.ts`)

The game already has sound. `src/v04/ui/sound.ts` synthesises 12 procedural effects with Web Audio (`tap`, `hit`, `crit`, `ko`, `heal`, `miss`, `coin`, `level`, `rankup`, `win`, `lose`, `card`). The Settings toggle mutes them (`setSoundEnabled`, saved in `dungeon-architect:v04:settings`). C1 adds the paper-and-office cues that the v0.8 reward moments (WP-06), the board-event pop-ups and the dice need. It does not edit `sound.ts`.

````text
You are a gameplay audio programmer for "Dungeon Architect" (repo NullableNinja/dungeon-architect): a React 19 +
TypeScript 5.9 (strict, noUncheckedIndexedAccess) + Vite mobile web game with a papercraft "Corporate Hell" look.
Read AGENTS.md, the last 5 PROJECT_LEDGER.md entries, docs/33_CHATGPT_WORK_PACKAGES.md §2 and
src/v04/ui/sound.ts (the existing 12 synthesised effects: match their loudness and style, do not edit the file).

PACKAGE C1: a procedural paper/office sound-effect module. No audio files, no dependencies.
BRANCH: codex/v08-paper-sfx. CHANGE ID: 20261223-codex-paper-sfx-001.
YOU OWN (new files only): src/v04/audio/paperSfx.ts, src/v04/audio/README.md, tests/paper-sfx.test.ts,
tools/sfx-audition.html, your ledger entry and work log. Never edit src/v04/ui/**, package.json or configs.

EXACT API (Claude wires it in with ~5 lines; keep these names and signatures):
  export const PAPER_SFX_IDS = ['dice_shake', 'dice_land', 'stamp', 'coin_tick', 'coin_shower', 'chest_open',
    'seal_crack', 'foil_flash', 'card_flip', 'merger_slam', 'page_turn', 'paper_rustle', 'trap_spring', 'campfire',
    'alarm_bell', 'xp_tick', 'claim', 'door_slam'] as const;
  export type PaperSfxId = typeof PAPER_SFX_IDS[number];
  export type SfxRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'absurd';
  export interface SfxOptions { volume?: number /* 0..1, default 1 */; rarity?: SfxRarity /* chest_open, foil_flash,
    seal_crack grow grander with rarity */; pitch?: number /* semitones, default 0, clamp ±12 */; seed?: number /* noise seed */ }
  /** Upper bound, in seconds, of each cue's scheduled sound (after `at`). */
  export const SFX_LENGTH: Readonly<Record<PaperSfxId, number>>;
  /** Minimum gap between two plays of a cue (ms), so count-ups can call coin_tick/xp_tick every frame safely. */
  export const SFX_MIN_GAP_MS: Readonly<Record<PaperSfxId, number>>;
  export const isPaperSfx: (id: string) => id is PaperSfxId;
  /** Schedule cue `id` on `ctx`, starting at ctx.currentTime + at (default 0), routed into `out`.
   *  Returns the cue length in seconds. Pure scheduling: no module state, no Math.random (a seeded PRNG
   *  such as mulberry32 fills noise buffers), never throws for a valid id. */
  export function scheduleSfx(ctx: BaseAudioContext, out: AudioNode, id: PaperSfxId, at?: number, opts?: SfxOptions): number;

RULES:
- Use ONLY createOscillator, createGain, createBiquadFilter, createBufferSource and createBuffer, plus AudioParam
  setValueAtTime / linearRampToValueAtTime / exponentialRampToValueAtTime. That covers old iOS Safari, and the test
  fake stays small. Stop every source by at + SFX_LENGTH[id].
- Peak gain of any node ≤ 0.25 × volume (sound.ts peaks around 0.1). volume 0 schedules nothing.
- Length ≤ 1.2 s, except chest_open (legendary/mythic/absurd ≤ 2.0 s) and alarm_bell ≤ 1.6 s.
- Character: dry paper and office. Dice = wooden die on a desk blotter; stamp = rubber stamp thunk plus ink; card_flip
  = cardstock flick; merger_slam = three cards slapped together plus a low thump; seal_crack = wax snap; foil_flash =
  short bright shimmer; campfire = soft crackle; alarm_bell = a brass desk/office bell, not a siren.

TEST tests/paper-sfx.test.ts (vitest, node environment). Write a FakeAudioContext that records every created node,
connect() and param automation call. Assert, for every id and for rarity common and legendary:
(a) at least 1 source started; (b) every source stopped at ≤ at + SFX_LENGTH[id] + 0.05; (c) the max scheduled
gain value ≤ 0.25 × volume; (d) scheduleSfx returns SFX_LENGTH-bounded values; (e) the same seed gives an identical
call log (determinism); (f) volume 0 starts no source; (g) PAPER_SFX_IDS has no duplicates and SFX_LENGTH /
SFX_MIN_GAP_MS have exactly those keys.

AUDITION PAGE tools/sfx-audition.html: one button per id plus a rarity select. It imports
/src/v04/audio/paperSfx.ts as a module. It works under `npm run dev` at http://localhost:5173/tools/sfx-audition.html
and is not part of the build.

CHECKS: npx vitest run tests/paper-sfx.test.ts -> green; npm run build -> exit 0 (typecheck + vite build); npm test ->
no new failures; python3 scripts/check_ledger.py --staged -> exit 0. Say in NOTES which cues you would tune further
by ear. Commit, push the branch.
````

**Claude, on merge (about 5 lines in `sound.ts`):**
1. Import `scheduleSfx`, `isPaperSfx` and `SFX_MIN_GAP_MS`.
2. Add `export function playPaper(id, opts)`. It gets `audio()` (which is already null while sound is off), throttles by `SFX_MIN_GAP_MS`, then calls `scheduleSfx(a, a.destination, id, 0, opts)`.
3. Call it from the WP-06 reward kit (chest, seal, foil, card flip, Merger, stamp, count-ups), the raid roll (`dice_shake`/`dice_land`), the board-event pop-ups (`trap_spring`, `campfire`, `alarm_bell`, `xp_tick`) and the claim buttons.
4. Smoke-test on a phone: the first sound plays only after a tap (the context is resumed on tap).

### C2 · Golden save corpus (`tests/fixtures/saves/`)

````text
You are the QA engineer for "Dungeon Architect" (repo NullableNinja/dungeon-architect; React + TypeScript strict +
Vite + vitest). Read AGENTS.md, the last 5 PROJECT_LEDGER.md entries, docs/33_CHATGPT_WORK_PACKAGES.md §2,
src/v04/engine/save.ts (encodeSave/decodeSave/repair; key 'dungeon-architect:v04:company'), src/v04/engine/simulate.ts
(simulatePacing, arrange, playRaid) and src/v04/engine/raid.ts (startRaid, rollDie, choosePath, resolveRaidBattle,
pickOffer, chooseBuild, chooseMemo; RaidState.stage).

PACKAGE C2: a frozen corpus of real saves from today's build, so v0.8 rule changes (new raid statuses, a dice-nudge
stage, the inventory cap) can never break an existing player's save.
BRANCH: codex/v08-golden-saves. CHANGE ID: 20261223-codex-golden-saves-001.
YOU OWN (new files only): tools/saves/make-golden-saves.ts, tools/saves/vitest.config.ts, tests/fixtures/saves/*.json,
tests/fixtures/saves/README.md, tests/save-corpus.test.ts, your ledger entry and work log. Do not edit src/** or
existing tests.

GENERATOR tools/saves/make-golden-saves.ts (run with: npx vitest run --config tools/saves/vitest.config.ts; that config
includes only tools/saves/**/*.ts. tools/ is outside tsconfig, so it is not part of npm test or the build). It
writes encodeSave(...) text to tests/fixtures/saves/:
- fresh.json (newCompany), and the simulatePacing company at 0.5 h, 1 h, 3 h, 8 h and 20 h (seed 'golden-a');
- mid-raid saves at each stage the code has: roll, fork, battle, pick, build, memo (step a frontier raid with
  startRaid/rollDie/... until raid.stage === X; skip a stage the seeds cannot reach and note it);
- an outcome waiting (lastOutcome set);
- an open Item Audit, if any;
- temps on duty;
- a seated Director;
- a company after an Investor Buyout (20 h or more);
- a Divisions raid, if reachable.
File names: <hours>h.json, raid-<stage>.json, state-<name>.json. Each file is the exact encodeSave string.
The README lists, for every file, the base commit it was made at and how it was made. RULE (write it in the README):
never regenerate or edit an existing golden file; add new ones.

TEST tests/save-corpus.test.ts (fast, < 10 s, runs in npm test). Use the `// @ts-ignore` node:fs comment, as
tests/v07-help.test.tsx does. For every fixture file:
(a) decodeSave(text) does not throw and returns a company;
(b) invariants: every monster uid holds at most one post; no post holds more than its desks (use the engine's own
capacity helpers, imported read-only); gold, souls, gems and bones are finite and ≥ 0; no NaN anywhere in the
company (walk the object); if raid is set, raid.stage is a string the raid code handles and heroes have finite hp;
(c) round trip: decodeSave(encodeSave(c)) deep-equals c;
(d) it is still playable: from a mid-raid save, step the raid with the public raid functions until it ends (at
most 600 steps; pick option 0 at forks, memos and builds, the first offer at shrines) without throwing; from a
non-raid save, simulate.playRaid on the frontier completes.
A failure message names the file and the broken invariant.

CHECKS: npx vitest run --config tools/saves/vitest.config.ts (writes the corpus); npx vitest run tests/save-corpus.test.ts
-> green; npm test -> no new failures; npm run build -> exit 0; python3 scripts/check_ledger.py --staged -> exit 0.
Ledger: list every fixture and its size (keep the corpus under 3 MB). Commit, push the branch.
````

**Claude, on merge:** keep `save-corpus` green in every v0.8 change. A red test means the save repair needs a migration, not a regenerated fixture. The C4 smoke tests can also load these saves.

### C3 · Board attrition probe (`tools/sim/`)

````text
You are the balance QA engineer for "Dungeon Architect" (repo NullableNinja/dungeon-architect). Read AGENTS.md, the
last 5 PROJECT_LEDGER.md entries, docs/33_CHATGPT_WORK_PACKAGES.md §2, src/v04/engine/simulate.ts,
src/v04/engine/raid.ts and src/v04/engine/data05.ts (RAID: campfire and vault heal).

PACKAGE C3: a committed, repeatable probe that measures whether the board decides raids (v0.8 WP-01 targets).
Claude's lead designer measured these numbers with a throwaway script; you make it a tool.
BRANCH: codex/v08-attrition-probe. CHANGE ID: 20261223-codex-attrition-probe-001.
YOU OWN (new files only): tools/sim/** (probe.ts, attrition.sim.ts, vitest.config.ts that includes only
tools/sim/**/*.sim.ts, tsconfig.json that extends ../../tsconfig.json and includes src and tools/sim, README.md,
.gitignore with "out/", baselines/<shortsha>.json), your ledger entry and work log. Read the engine; never edit it.

METHOD:
- For each seed in PROBE_SEEDS (default 'probe-a'..'probe-f') and each save age in PROBE_HOURS (default 1,3):
  report = simulatePacing(seed, hours); take report.company, arrange() its frontier dungeon (the first not
  cleared, else the last), and play PROBE_RAIDS (default 6) frontier raids from that same save, stepping the public
  raid functions. Vary counters.raids per raid so the parties differ.
- Policies:
  random  = forks pick option turn % options.length; memo 0; build 0; the first skill offer at a shrine, else offer 0;
  landing = forks pick the option whose landing tile scores best: trap 3, staffed minion room 2, empty corridor or
            other 1, campfire 0, vault 0 (simulate each option on a copy with choosePath); the rest as random.
- An unknown raid stage (for example a future 'nudge') fails loudly with its name. Do not guess.

REPORT (JSON in tools/sim/out/attrition-<date>.json; markdown table printed): per policy × save age:
- win rate;
- the party's HP % of max on arrival at each gate (mini/mid/final);
- per raid: board damage and board healing as % of party max HP, and their ratio;
- minion-room fights, and their damage %;
- turns;
- where raids end (which gate, or the board);
- landing minus random win-rate points.

Add a WP-15 line: attempts the median seed needs to beat the dungeon 1 champion raid.
State the WP-01 targets beside the measured values: final-gate HP 35-50%; board healing ≤ 50% of board damage;
landing ≥ +12 points over random.

DETERMINISM: the same env gives byte-identical JSON. Runtime ≤ 10 min with defaults; PROBE_SEEDS/PROBE_HOURS/PROBE_RAIDS
shrink it.
CHECKS: npx vitest run --config tools/sim/vitest.config.ts (run twice; diff the two JSONs: identical);
npx tsc --noEmit -p tools/sim/tsconfig.json -> exit 0; npm test -> unaffected (no *.test.ts added);
python3 scripts/check_ledger.py --staged -> exit 0. Commit one baseline at today's base as baselines/<shortsha>.json and
paste its table into the ledger entry. Commit, push the branch.
````

**Claude, on merge:** the WP-01 team runs the probe before and after the retune and pastes both tables into its ledger entry. The economy test stays the pacing gate.

### C4 · Playwright phone smoke tests (`tests/e2e/`)

````text
You are the QA automation engineer for "Dungeon Architect" (repo NullableNinja/dungeon-architect; Vite + React mobile
web game, portrait). Read AGENTS.md, the last 5 PROJECT_LEDGER.md entries, docs/33_CHATGPT_WORK_PACKAGES.md §2 and
src/v04/ui/V04App.tsx (the tab bar is <nav aria-label="Main"> with buttons Home, Crew, Gear, Hire, Company;
Settings is aria-label="Settings"; the save lives in localStorage 'dungeon-architect:v04:company').

PACKAGE C4: one-command phone smoke tests, isolated from the app's dependencies.
BRANCH: codex/v08-e2e-smoke. CHANGE ID: 20261223-codex-e2e-smoke-001.
YOU OWN (new files only): tests/e2e/** — package.json (its own; devDependency @playwright/test pinned to an exact
version), package-lock.json, playwright.config.mjs, *.e2e.mjs specs, README.md, .gitignore (node_modules/, out/,
test-results/, playwright-report/). Plus your ledger entry and work log. Never edit the root package.json, lockfile or
configs.

HARD CONSTRAINTS (the root runs vitest over **/*.{test,spec}.* and tsc over tests/):
- specs are plain JavaScript ES modules named *.e2e.mjs (never .ts, .test.* or .spec.*);
- testMatch: /.*\.e2e\.mjs$/;
- webServer: runs from the repo root, `npm run build && npx vite preview --port 4173 --strictPort`; baseURL
  http://localhost:4173/.

PROJECTS: "phone" 390×844 and "small" 360×640, deviceScaleFactor 3, isMobile, hasTouch, Chromium only.

SPECS:
1. first-session.e2e.mjs: a fresh profile reaches Home. It taps Roll (by accessible name /roll/i) until the raid ends
   or 80 taps; at forks, prompts and pick screens it taps the first offered option; it dismisses the outcome; it
   checks Home again.
2. tabs.e2e.mjs: with each save in ../fixtures/saves/*.json (C2's corpus; skip with a clear message if absent), injected
   with page.addInitScript before load, visit every Main tab and open the first drawer or sheet on each (Settings,
   Handbook, Strategy Board, Case Files, Daily Briefing, Treasury, a personnel file).
3. Checks on every screen:
   - no console error or pageerror;
   - document.scrollingElement.scrollWidth ≤ window.innerWidth (no sideways scroll);
   - visible text has no "undefined", "NaN", "[object", "{n}", "{class}" or /room \d+/i;
   - every visible button is at least 40×40 CSS px, or has an aria-label (report, do not fail, for the size rule);
   - one full-page screenshot per screen and project, in out/<project>/<screen>.png.
Prefer role and text locators; if a screen cannot be found by role, skip that step with a logged reason (the UI is
changing under v0.8). Never add data-testids: that needs a src change, which is Claude's.

CHECKS: cd tests/e2e && npm ci && npx playwright install chromium && npx playwright test -> green (paste the summary);
from the root: npm test -> unaffected; npx tsc --noEmit -> exit 0; python3 scripts/check_ledger.py --staged -> exit 0.
README: the exact commands, and how to view out/. Commit, push the branch.
````

**Claude, on merge:** use `cd tests/e2e && npx playwright test` as the 390×844 browser smoke test in each v0.8 handoff. When a v0.8 screen settles, add `data-testid`s where the specs logged a skip.

### C5 · Share card for layout codes (optional, v0.9)

The Franchise Builder engine (`engine/franchise.ts` on branch `worktree-agent-a6526d47cd0588fbf`) encodes a board as `layoutString(tiles)`: one character per tile. The layout-code UI is planned for v0.9, so this package is last.

````text
You are a front-end engineer for "Dungeon Architect" (repo NullableNinja/dungeon-architect; TypeScript 5.9 strict,
noUncheckedIndexedAccess; papercraft Corporate Hell look: near-black #170a0d, crimson #b3122e, hot pink #ff3d8b,
gold #e7b84c, cream #f1e3d3). Read AGENTS.md, the last 5 PROJECT_LEDGER.md entries and
docs/33_CHATGPT_WORK_PACKAGES.md §2.

PACKAGE C5: a share card (PNG) for a dungeon layout code.
BRANCH: codex/v09-share-card. CHANGE ID: 20261223-codex-share-card-001.
YOU OWN (new files only): src/v04/share/shareCard.ts, src/v04/share/README.md, tests/share-card.test.ts, your ledger
entry and work log.

EXACT API:
  export interface ShareTile { glyph: string /* 1 char */; label: string; tone: 'trap' | 'room' | 'heal' | 'loot' | 'neutral' | 'boss' }
  export interface ShareCardInput { title: string /* ≤ 32 */; subtitle?: string /* ≤ 48 */; code: string /* layout code */;
    tiles: ShareTile[] /* route order, ≤ 40 */; stats: { label: string; value: string }[] /* ≤ 4 */; footer?: string }
  export type DrawOp = { op: 'rect'; x: number; y: number; w: number; h: number; fill: string; radius?: number }
    | { op: 'text'; x: number; y: number; text: string; font: string; fill: string; align: 'left' | 'center' | 'right'; maxWidth: number }
    | { op: 'line'; points: [number, number][]; stroke: string; width: number };
  export const SHARE_CARD_SIZE = { w: 1080, h: 1350 } as const;
  /** Pure layout: no DOM. Deterministic. Groups the code in blocks of 4 for reading aloud; truncates long titles with an ellipsis. */
  export function layoutShareCard(input: ShareCardInput): DrawOp[];
  /** Paint the ops on a canvas (created if not given) and return a PNG Blob. Browser only. */
  export function renderShareCard(input: ShareCardInput, canvas?: HTMLCanvasElement | OffscreenCanvas): Promise<Blob>;
Use system fonts plus "Anton" (already bundled by the app). No images, no network. The tile path is drawn as a
paper-chit trail; the code is in a gold box under it.

TEST tests/share-card.test.ts (node; layoutShareCard only):
- deterministic;
- every op lies inside SHARE_CARD_SIZE;
- the code text appears grouped in blocks of 4;
- 40 tiles fit without overlap;
- an over-long title is truncated;
- 0 stats is allowed.

CHECKS: npx vitest run tests/share-card.test.ts -> green; npm run build -> exit 0; python3 scripts/check_ledger.py
--staged -> exit 0. Commit, push the branch.
````

**Claude, on merge (v0.9):** map franchise tile kinds to `ShareTile` and add a Share button on the Remodel screen that uses `navigator.share` with the PNG, or a download.

---

## 5. Not yet: do not send these today

| Item | Why it waits | Send when |
|---|---|---|
| **Handbook pages for v0.7 and v0.8** | The v0.7 pages compute their numbers from the engine (`src/v04/ui/help/handbook.ts`), and a JSON page would freeze them. WP-03/04 is rewriting the coach (7 steps become 4) and help navigation now, so the ids will move. | WP-03/04 lands and Claude publishes the final page, coach and glossary ids, and a `{placeholder}` scheme for numbers |
| **More memos and hero events** | WP-08's memo pass removes strictly worse options and puts costs in gold. WP-01 makes vaults stop healing and campfires heal 15%. Today's campfire and vault lines would describe the wrong rules. | WP-01 and WP-08 merge |
| **Captions for the board-event pop-ups** | A Claude team is building the pop-ups in `RaidView.tsx` now, and the event kinds are not fixed yet | The pop-up team publishes its event-kind list |
| **More art** | All art goes through doc 30 and the queue (items 1–5), one batch at a time, so the Paper Material reference sheet anchors every later batch. A second art session would break that anchor. | Each doc 30 batch opens when the previous one merges (queue) |
| **Remodel (WP-12) art and copy** | It needs Tommy's mockup sign-off first | After the mockup review |

---

## 6. Integration summary for Claude

| Package | Claude's work on merge | Gate |
|---|---|---|
| T1, T2, T3 | None: the loaders exist. View at 390×844. Tell the doc 30 batch 3/4 session that the JSON is in (art only). | `tests/content-gate.test.ts` green, full suite |
| C1 | `playPaper` in `sound.ts`; calls from the reward kit, raid and pop-ups | `paper-sfx` test; a phone listen |
| C2 | Keep it green; migrate, never regenerate | `save-corpus` test |
| C3 | WP-01 before and after tables | WP-01 targets |
| C4 | Smoke command in handoffs; add test ids later | Playwright summary |
| C5 | Remodel Share button (v0.9) | `share-card` test |

**Queue:** set [CHATGPT_QUEUE.md](CHATGPT_QUEUE.md) item 6 to **GO**, pointing at §1 of this doc. Packages T1–T3 and C1–C5 can run in parallel with the doc 30 art session.

**Recommendation:** commit Appendix A as `tests/content-gate.test.ts` on `claude/focused-ptolemy-0g8hln` now, so every text package and doc 30 batch 1 finds it on its base. Verified results:
- green on c259332 and 3e25167 (78 tests, with the merged art-stack content files);
- green on 7b567e5 (54 tests);
- it fails when the rejected-entry fixtures `tests/fixtures/v07-content/careers.mixed.json` or `daily.mixed.json` are dropped in;
- `npx tsc --noEmit` passes with it in place.

---

## Appendix A: `tests/content-gate.test.ts` (copy verbatim)

```ts
/**
 * Content gate (docs/33_CHATGPT_WORK_PACKAGES.md, Appendix A). Every text file present in src/v04/content/ must load
 * with ZERO rejected entries: the loaders silently fall back to placeholders, so without this test a typo or an
 * over-long line would ship as Claude's placeholder copy and nobody would notice. It also lints every string.
 * Copy this file verbatim: identical additions on several branches merge cleanly.
 */
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTENT, validateContent } from '../src/v04/engine/content';
import { CONTENT05 } from '../src/v04/engine/content05';
import { TEXT07_FILES, type Text07File } from '../src/v04/engine/content07';
import { TEXT07_SOURCE } from '../src/v04/engine/text07';
import { HANDBOOK_SOURCE } from '../src/v04/ui/help/handbook';

const DIR = 'src/v04/content';
const present: string[] = (readdirSync(DIR) as string[]).filter(f => f.endsWith('.json')).map(f => f.slice(0, -'.json'.length));
const V04 = ['monsters', 'adventurers', 'gear', 'cards', 'company', 'floors'] as const;
const V05 = ['dungeons', 'parties', 'skills', 'board', 'memos', 'heroEvents'] as const;
const raw = (name: string): string => readFileSync(`${DIR}/${name}.json`, 'utf8');

/** Every string in a JSON value, with its path. */
function strings(v: unknown, path: string, out: [string, string][] = []): [string, string][] {
  if (typeof v === 'string') out.push([path, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${path}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, `${path}.${k}`, out);
  return out;
}
/** Lists of prose lines (every item has a space; id lists such as party classes may repeat) anywhere in a JSON value. */
function stringLists(v: unknown, path: string, out: [string, string[]][] = []): [string, string[]][] {
  if (Array.isArray(v)) {
    if (v.length && v.every(x => typeof x === 'string' && x.includes(' '))) out.push([path, v as string[]]);
    else if (!v.every(x => typeof x === 'string')) v.forEach((x, i) => stringLists(x, `${path}[${i}]`, out));
  } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) stringLists(x, `${path}.${k}`, out);
  return out;
}

describe('content gate: every delivered file loads with no rejected entries', () => {
  it.each(present)('%s.json is valid JSON', (name: string) => {
    expect(() => JSON.parse(raw(name))).not.toThrow();
  });

  for (const name of V04.filter(n => present.includes(n))) {
    it(`${name}.json validates in full and is used`, () => {
      expect(validateContent(name, JSON.parse(raw(name)))).toEqual([]);
      expect(CONTENT.source[name]).toBe('chatgpt');
    });
  }
  for (const name of V05.filter(n => present.includes(n))) {
    it(`${name}.json is used (not replaced by placeholders)`, () => expect(CONTENT05.source[name]).toBe('chatgpt'));
  }
  for (const name of TEXT07_FILES.filter(n => present.includes(n)) as Text07File[]) {
    it(`${name}.json: every entry accepted`, () => {
      expect(TEXT07_SOURCE[name].problems).toEqual([]);
      expect(TEXT07_SOURCE[name].status).toBe('delivered');
    });
  }
  if (present.includes('handbook')) it('handbook.json: every entry accepted', () => expect(HANDBOOK_SOURCE.rejected).toEqual([]));
});

describe('content gate: copy lint', () => {
  it.each(present)('%s.json strings are clean', (name: string) => {
    const bad = strings(JSON.parse(raw(name)), name).filter(([, s]) =>
      s !== s.trim() || /\s{2,}/.test(s) || /\b(TODO|TBD|lorem|ipsum|placeholder)\b|XXX|\uFFFD/i.test(s));
    expect(bad.map(([p, s]) => `${p}: ${JSON.stringify(s)}`)).toEqual([]);
  });
  it.each(present)('%s.json has no repeated line inside one list', (name: string) => {
    const dupes = stringLists(JSON.parse(raw(name)), name).filter(([, list]) => new Set(list).size !== list.length);
    expect(dupes.map(([p, list]) => `${p}: ${list.filter((s, i) => list.indexOf(s) !== i).join(' | ')}`)).toEqual([]);
  });
});
```
