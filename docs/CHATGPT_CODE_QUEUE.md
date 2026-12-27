# ChatGPT coding queue

**Owner:** Claude (lead). **Started:** 2026-12-27. Tommy asked for coding work to be split with ChatGPT (Codex) so the two run in parallel.

These packages are coding work: engine, content data, tests and tools. The art queue stays in `docs/CHATGPT_QUEUE.md`.

## Rules for every package

- **Base branch:** `claude/v1-build`. Branch `codex/<package-id>`. Open one PR per package into `claude/v1-build`.
- **Read first:** `AGENTS.md`, `PROJECT_LEDGER.md`, and the package's spec links. Every commit needs a `<!-- change: ID -->` ledger entry plus a work log in `worklogs/codex/`, and must pass `python3 scripts/check_ledger.py --staged`.
- **Stay inside the owned paths** listed for the package. Twelve Claude streams are editing the app right now. Any file outside your list will conflict. If you need one, say so in the PR, and don't edit it.
- **Gates before the PR:**
  - `npx tsc --noEmit` is 0;
  - `npx vitest run` passes, apart from failures that also happen on the base (name them);
  - the entry bundle budget stays green: `tests/perf-budget-bundle*` (575,000 B gzip entry).
- **New game behaviour goes behind a feature switch** in `src/v04/engine/features.ts`. Don't add one yourself: name the switch you need, and Claude adds it.
- **Claude reviews and merges.** Nothing goes live until Claude's release gate passes.

Status values: **GO** (do it), **HOLD** (wait), **MERGED**.

| # | Status | Package | Owned paths | Spec |
|---|---|---|---|---|
| C1 | **GO** | Independent QA pass of the live and preview game | `tests/qa/**`, `docs/qa/codex/**` | §C1 |
| C2 | **GO** | Rival ladder content: 10 classifications, 100 rival firms, CEOs and milestone copy | `src/v04/content/rivalLadder/**`, `tests/rival-ladder-content.test.ts` | §C2 |
| C3 | **GO** | "One side, then the other": the three-act story and its content | `docs/90_THREE_ACTS.md`, `src/v04/content/acts/**`, `tests/acts-content.test.ts` | §C3 |
| C4 | **GO** | Native packaging gate: an Android build with Capacitor, plus a save-persistence check | `native/**`, `capacitor.config.ts`, `docs/91_NATIVE_GATE.md`, `scripts/native-*.sh` | §C4 |
| C5 | **HOLD** (after Tommy approves PS1) | Portrait stages PS2+: the other 13 biomes, using the PS1 spec | art queue row 39 | `art-source/biome-library/PORTRAIT.md` |

---

## C1 — Independent QA pass (Codex's standing role: independent QA)

**Goal:** find what's broken or confusing for a real player before Tommy does.

**Build:**
- a Playwright bot in `tests/qa/codex-playthrough.mjs` that plays the preview build (`VITE_PREVIEW=1 npx vite build --outDir dist-preview`, served locally) at 390×844 and 360×640;
- starting from a fresh company and from `tests/fixtures/saves/{1h,8h,20h,v022-40h}.json`.

**What the bot does:** always taps the GO button's task (the `.k-gobar-go` button). Every 10 GO taps it visits each Town building card. It plays for 300 GO taps per save.

**Log as a finding:**
- page errors;
- GO pointing at something it can't do (a disabled target, or no change after 3 taps);
- a building page more than 2 taps from Town;
- text clipped or overflowing (an element's scrollWidth greater than its clientWidth on visible text);
- any button under 44 px;
- a modal stacked on a modal;
- money or progress going backwards outside a raid loss;
- any screen where the only way out is the browser back.

**Deliver:**
- `docs/qa/codex/2026-12-27-playthrough.md`: each finding with a screenshot, the save, the tap count, repro steps and the file:line you suspect, ranked by how much it hurts a player;
- one failing Vitest or Playwright test per real bug, in `tests/qa/` and marked `.fails` or `test.fail()`, so the owner can flip it.

**Don't change any product code.**

## C2 — Rival ladder content

**Context:** Competitor Analysis is becoming a 1,000-level ladder of 30-day trips.
- There are 10 classifications × 100 levels. Each level is one trip against a rival firm.
- Spec: the "Rival ladder" section of the navigation case study, `docs/43_V1_PLAN.md` (rows from 2026-12-27), and the engine at `src/v04/engine/rivalLadder.ts`.
- The 8 existing firms live in `src/v04/content/siteVisit/siteVisitRivals.json`; read them for voice and shape.
- House voice: `docs/10_NARRATIVE_AND_SCRIPT.md` (corporate dark-fantasy satire for adults, dry, never childish).

**Write `src/v04/content/rivalLadder/classes.json`:** the 10 classifications, in order: Startups, Local Firms, Regional Chains, National Brands, Multinationals, Conglomerates, Megacorps, Cartels, Infernal Holdings, The Board. Rename them if you find sharper names. For each one:
- `id`, `name`;
- a one-line `tagline`;
- a `promotion` line, shown on the first clear (≤ 90 chars);
- an `art_theme`: one of the existing biome ids (basement, parking, crypt, legal, sewer, postal, vault, kitchen, foundry, servers, tower, marketing, callcentre, hr, executive). Pick what fits; repeats are fine.

**Write `src/v04/content/rivalLadder/firms.json`:** 10 firms per class (100 in total), one per block of 10 levels. Each firm has:
- `id`, `class`, `name` (≤ 28 chars), `short` (≤ 12);
- `premises`: two biome ids;
- `ceo`: `{ name, title, intro, defeat, victory }`, with each line ≤ 110 chars;
- `signs`: 8 department names, each ≤ 18 chars;
- `milestone`: the line shown when its 10th-level CEO trip is cleared, ≤ 90 chars.

Make names escalate in scale and menace from class 1 to class 10. Keep everything original: no real company names and no parodies of real brands.

**Test:** `tests/rival-ladder-content.test.ts` checks:
- 10 classes and 100 firms, ids unique, every firm's class exists;
- every length limit above;
- every biome id is in the list above;
- no duplicate names.

**No engine wiring.** E9 and S5 (Claude streams) wire it.

## C3 — "One side, then the other": three acts

**Tommy, 2026-12-27:** the player is a corporation that builds dungeons *and* recruits heroes, and wins either way. To keep it from being confusing, introduce one side, then the other, then both. The current Dungeon 1 walkthrough is `src/v04/engine/intro.ts`, `docs/74_*` (E6); read both. Shape:

- **Act 1 — the villain side.** Dungeons, the Monster Mixer, the Blacksmith and Head Office only. The Tavern is closed ("Under new management"). It ends when the corporation clears its 3rd dungeon. Tune that gate with a suggestion; don't hard-code it.
- **Act 2 — the hero side.** The board "acquires a contractor division". The Tavern opens, and the player recruits, levels and equips heroes and runs rival-ladder trips. The dungeons keep earning on their own (supervisors), but new dungeon progress waits. It ends at the first classification milestone (rival level 10).
- **Act 3 — both sides.** Everything is open, the leapfrog caps switch on (each side's progress raises the other's level cap), and the GO button alternates.

**Write `docs/90_THREE_ACTS.md`:** the design.
- Each act's goal, its open buildings, and the exact gate that ends it.
- What carries over between acts.
- How a save that's already past Act 1 or 2 lands (old saves must never lose access to anything they have).
- The beats: 4–6 short story moments per act.

**Write `src/v04/content/acts/acts.json`:** the data.
- Per act: `id`, `name`, `open_buildings`, `gate` (a declarative condition such as `{ "dungeonsCleared": 3 }` or `{ "ladderBest": 10 }`), `intro_cards` (2–4 cards: `title` ≤ 40, `body` ≤ 160), `outro_card`.
- `beats`: each with `trigger` (declarative), `speaker`, and a `line` of ≤ 120 chars.

Speakers come from the existing cast: the Board, the CEO, Pip the Imp (narrator; see `src/v04/content/lines.json` and `docs/10`).

**Test:** `tests/acts-content.test.ts` checks the schema, the length limits, that every `open_buildings` entry is one of `dungeons`, `mixer`, `tavern`, `blacksmith`, `headoffice`, `notices` or `store`, and that the gates only use the keys `dungeonsCleared`, `ladderBest` and `raidsWon`.

**No engine wiring.** Claude adds the `acts` switch and the gating.

## C4 — Native packaging gate

**Context:** CLAUDE.md asks us to "validate native packaging and persistence at the planned gate rather than promising native support". The game is a Vite/React PWA (see `docs/46_*` and `public/manifest.webmanifest`); the store assets are in `art-source/store-kit/`.

**Build:**
- **Capacitor (Android first).**
  - `capacitor.config.ts`, with appId `com.nullableninja.dungeonarchitect` and webDir `dist`.
  - `native/android/`, generated by `npx cap add android` and committed.
  - `scripts/native-build.sh`: build the web app, then `npx cap sync android`, then `./gradlew assembleDebug`.
  - Pin the versions.
- **Persistence check.**
  - `scripts/native-persist-check.sh` runs on an Android emulator if one is available. It installs the debug APK, starts a company, kills the app, relaunches it, and checks that the save is still there.
  - Saves live in localStorage under the key `dungeon-architect:v04:company` (see `src/v04/engine/save*.ts`).
  - Use Capacitor Preferences as a mirrored backup only if localStorage turns out not to persist. Propose the code change in the doc; don't edit `src/`.

**Write `docs/91_NATIVE_GATE.md`:**
- exact build steps and the result (did the APK build? its size);
- the persistence result, or why it couldn't run in your sandbox;
- the open items for iOS;
- store-listing gaps.

**Don't touch `src/`.**
