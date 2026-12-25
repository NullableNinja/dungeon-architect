# 63 — ChatGPT wave 4: balance studies, a board-shape review and the v1.0 store kit

**Status:** GO (2026-12-25). Queue items 24–27, plus item 18's batches CA-2 to CA-5, which are now unblocked: the item 16 rollout is merged, so agents and raid heroes match. Follow AGENTS.md for each delivery: a `codex/<topic>` branch, an appended ledger entry with a work log, and its gate passing. Stay inside the files each item names.

The studies (items 24–26) **recommend; they don't change shipping code.** They change only `tools/sim/proposals/**` and their report, and Claude applies the result. Run every study on the real simulator, on 4 seeds, roaming and dedicated, the way `docs/44` and `docs/proposals/pkg-C/SIMULATOR_PASS.md` do.

## 1. Item 24 — tune Package C's Branch Offices ladder (`codex/pkgc-ladder`)

**Problem:** rules batch 1 is built but switched off (`EMPIRE_RULES.branches = false` in `src/v04/engine/branchRules.ts`). Switched on, it lifts the 10–12 h frontier win to 90% (roaming) and 78% (dedicated), against doc 41's band of 55–70%. The full table is in `docs/proposals/pkg-C/SIMULATOR_PASS.md`. The lead keeps the band and tunes the ladder.

**Do:**
- **Find values:** for the ladder's levers (τ0, level growth, the takings scale, the milestone ×2 spacing; read branchRules.ts and the proposal §2), find values where batch 1 on passes every doc 44 guard on 4 seeds.
- **Also hold:**
  - the 30-minute in-tray;
  - the idle-layer gold reaching the crew (the SIMULATOR_PASS added row), ideally at least 50% at 8–20 h for the continuous player;
  - the migration's one-time "Level all" catch-up on the 20 h save: report what it buys.
- **Report** a before/after table, the chosen values and why.

Deliver `docs/proposals/pkg-C/LADDER_TUNING.md` and the study script.

## 2. Item 25 — Competitor Analysis: one card dominates under Auto (`codex/competitor-autopick`)

**Problem:** under greedy Auto, the top card is in 53–65% of winning builds. Doc 58 §14's guard is 40% or less. Everything else in that wave passed: see `20261225-claude-ca-v2-p8-001` in PROJECT_LEDGER.md.

**Do:**
- **Model** in `tools/sim/proposals/siteVisitV2*`:
  - a score-weighted Auto pick (a softmax over the pick's value, temperature as the knob);
  - a "prefer the set you're building" rule;
  - a version of the guard measured on random builds.
- **Recommend** the pick policy and temperature that keep the guard at 40% or less, with first-visit CEO wins in 15–35%, the class spread at 20 points or less, and RE a minute below a raid's at 1×, 2× and 4×.
- **Report** the table, and which doc 58 card lines need a nerf if no policy gets there.

## 3. Item 26 — board-shape review at the D4 wall, and a twin-loop exploit probe (`codex/board-shape-review`)

**Problem:** v0.13's board shapes (doc 53 §7.2) left two watch items for Codex:
- long run boards are a little easier at the D4 wall;
- twin loops haven't been probed for exploits.

v0.16 then moved the shapes onto the 13-dungeon cycle (doc 57 §2; `DEPTH_SHAPES` and `shapeFor` in `src/v04/engine/dungeon.ts`).

**Do:**
1. Measure frontier win and income per raid by shape at D4, D8, D13 and D20, against the ring, using the paired-raid method of `tools/sim/boardShapes.sim.ts`.
2. Try to break twin loops, lanes and spokes with Remodel and Renovate: trap stacking on the shared hub, lap farming, fork forcing, a Big Call on a loop junction.
3. Report anything beyond ±5 points, or any exploit, with a seed and a save-code repro.

Deliver `docs/audits/63_BOARD_SHAPES.md`, plus probe tests under `tests/audit-probes/` that are skipped unless `PROBES=1`.

## 4. Item 27 — the v1.0 store kit art (`codex/store-kit`)

**Why:** the PWA's icons are placeholders (`public/icons/icon-192.png`, `icon-512.png`, `maskable-512.png`, `public/apple-touch-icon.png`, `public/favicon.png`), and v1.0 needs store-ready art.

**Format:** in the house style (doc 51 A1–A10), with no text in any image unless stated.

| File | Size | What |
|---|---|---|
| `public/icons/icon-1024.png` | 1024 × 1024, opaque | The app icon: a horned paper briefcase or a Dungeon Heart with a tie, on ember. It reads at 29 px. |
| `public/icons/icon-512.png`, `icon-192.png` | as named | The same icon, downscaled. |
| `public/icons/maskable-512.png` | 512 × 512 | Safe-zone version: the motif inside the centre 80%. |
| `public/apple-touch-icon.png` | 180 × 180, opaque | The same icon. |
| `public/favicon.png` | 64 × 64 | A simplified mark. |
| `art-source/store-kit/splash-1290x2796.webp` | 1290 × 2796 | A portrait splash: the Town at dusk with the HQ tower. Leave space for the logo, which is laid in code. |
| `art-source/store-kit/feature-1024x500.webp` | 1024 × 500 | A feature graphic: the crew defending a board against a hero party. |
| `art-source/store-kit/logo-wordmark.webp` | 1600 × 480, alpha | The "Dungeon Architect" wordmark in a papercraft cut-letter style. **The one image with text.** |

**Gate:** `art-source/store-kit/validate.py` checks the exact sizes, opaque or alpha as stated, and that the maskable safe zone holds the motif. It prints `PASS:`. Include a contact sheet.

## 5. Item 18, continued — Competitor Analysis art CA-2 to CA-5 (`codex/competitor-art-2` … `-5`)

**GO, back to back.**
- **CA-2:** the agents (AV-2, AV-3) in P-B Mascot.
- **CA-3 to CA-5:** the remaining biomes' walk panels, the CEOs, the elites' overlay and the event vignettes.

The spec is doc 58 §15, unchanged. One PR per batch; no waiting for review.
