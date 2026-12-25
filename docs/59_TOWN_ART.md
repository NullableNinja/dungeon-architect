# 59 — Town art request (Home is the Town)

**Status:** GO (2026-12-25). Tommy approved Home as the Town ("home would be the town and would let you scroll left /
right on a paper surface and interact with the different buildings like a blacksmith / forge / tavern") and the build
order that starts with it. The shell team is building the Town now with stand-in art. These files replace the stand-ins.
The source list is Package B's proposal §11 (worktree commit b56c50d, `docs/proposals/pkg-B/PROPOSAL.md`). The style
rules are [doc 51](51_CREATIVE_DIRECTION.md) A1–A10.

**For ChatGPT / Codex:** work the batches **T1 → T2 → T3 back to back**. Use one branch and one PR per batch:
`codex/town-t1`, `codex/town-t2`, `codex/town-t3`. Start the next batch as soon as the previous PR is open. Follow
AGENTS.md for each delivery: an appended ledger entry with a work log, and the validator printing `PASS:`.

## 1. Format (every file)

- **File type:** WebP, lossless, with alpha. Deliver it **without** the white die-cut edge; Claude bakes the 9 px edge
  per 256 px (doc 51 A1).
- **No text in any image** (A8). Every sign plate, board and banner is blank, because the game writes the words.
- **Style:** the A2 palette, light from the upper left (A6), cardstock grain (A7), and one composable piece per building
  (A10). It must sit with the approved P-B heroes and the existing monsters; check it against
  `art-source/character-pilot/compare.webp`.
- **View:** a front elevation with slight paper depth, so the building stands on a straight street. Every building's
  baseline is the bottom edge of the canvas, with no ground shadow baked in; the game draws the shadow.
- **Sizes:** the sizes below are already 2× and exact. A file at any other size fails the validator.
- **Layers:** each building comes as 2–3 layers on the same canvas, so they stack pixel for pixel:
  - `base`: windows unlit, door shut;
  - `lit`: the same building with windows glowing;
  - its animated part: on separate frames, only the part, the rest transparent.

## 2. Files and paths

- **Runtime:** `src/v04/art/v05/town/<id>-base.webp`, `<id>-lit.webp`, `<id>-<part>-<n>.webp` (n from 1).
- **Masters:** keep the masters (any size, layered) in `art-source/town-library/<id>/`.
- **Manifest:** write `art-source/town-library/manifest.json` with one entry per runtime file:
  `{ "file", "id", "layer", "part", "frame", "w", "h", "batch" }`.
- **Validator:** create `art-source/town-library/validate.py`, modelled on `art-source/theme-library/validate.py`. Run it
  as `python3 -I art-source/town-library/validate.py --batch T1`. It checks:
  - every manifest file exists and is a lossless WebP with alpha;
  - the exact size;
  - the layers of one building match in size;
  - no fully opaque border (no baked edge);
  - the bottom row has content (baseline on the edge) for buildings;
  - every animated frame of a part has the same size;
  - the tileable strips wrap: the left and right 4 px columns match within ΔE 3.

  It prints `PASS: <n> files` or each failure.

| Batch | id | Piece | Size (px, 2×) | Layers and animated part |
|---|---|---|---|---|
| T1 | `elevator` | Elevator: a cage shaft in brass | 264 × 586 | base, lit, `dial` needle ×3 frames |
| T1 | `tavern` | Tavern: timber, a gable, 3 seat windows | 352 × 552 | base, lit, `mug` ×3 (slides along the ledge), `smoke` ×3 |
| T1 | `headoffice` | Head Office: the tallest building, a spire and a clock | 360 × 770 | base, lit, `flag` ×2, `timeclock` ×2 (card in / out) |
| T1 | `lot` | Fenced lot with a blank "coming soon" board | 280 × 400 | base |
| T1 | `signpost` | District signpost, blank arrow board, 3 colourways | 160 × 300 | `signpost-a-base`, `-b-base`, `-c-base` |
| T1 | `sky` | Sky strip, tileable: dusk, the volcano, ridges | 2048 × 1456 | base, `lava` ×3 (alpha pulse) |
| T1 | `ridge` | Mid ridges and old-town towers, tileable | 1400 × 440 | base |
| T1 | `road` | Road and sidewalk, tileable | 2048 × 336 | base |
| T1 | `lamp` | Lamp post | 96 × 360 | base, lit |
| T1 | `bunting` | Bunting string, tileable | 512 × 96 | base |
| T1 | `bench` | Bench | 200 × 120 | base |
| T2 | `forge` | Forge: a brick workshop, an open hearth, a chimney | 364 × 564 | base, lit, `sparks` ×3, `smoke` ×3 |
| T2 | `treasury` | Treasury: a market stall, a striped awning, crates, a vault door | 336 × 506 | base, lit, `awning` ×2, `crates` ×3 (1 / 2 / 3+) |
| T2 | `mergers` | HR: Mergers & Acquisitions office with an in-tray | 296 × 498 | base, lit, `stamp` ×2 (up / down) |
| T2 | `tempagency` | Temp Agency kiosk | 232 × 426 | base, lit, `temp` ×3 (a cardboard stand-in in 3 poses) |
| T2 | `clinic` | Occupational Health clinic | 312 × 498 | base, lit, `steam` ×3, `cots` ×2 (empty / occupied) |
| T3 | `boardroom` | Boardroom: a glass tower | 328 × 708 | base, lit, `envelope` ×2 (sealed / open) |
| T3 | `training` | Training Centre: a classroom with a blank whiteboard | 320 × 520 | base, lit, `desks` ×2 |
| T3 | `archive` | Archive: a filing-cabinet front | 280 × 506 | base, lit, `drawer` ×3 |
| T3 | `shareholders` | Shareholder Relations: columns and a pediment | 368 × 632 | base, lit, `frames` ×3 (portrait frames) |
| T3 | `noticeboard` | Notice Board: cork on posts | 216 × 398 | base, `notes` ×3 |
| T3 | `branches` | Branch Offices facade | 280 × 448 | base, lit |
| T3 | `interior-<id>` | Interior bands for tavern, forge, treasury, mergers, boardroom, training | 780 × 232 | base (6 files) |

**Review rule (doc 51 §9.4).** Check each piece at display size (half the sizes above) on the street. Check it on cream
and on basalt, and beside the other facades of its batch. Every facade must read as the same town.

## 3. Copy-paste prompt (one session per batch)

> You are making papercraft building art for Dungeon Architect, a mobile idle game about running a dungeon as a
> corporation. Read `docs/59_TOWN_ART.md` and `docs/51_CREATIVE_DIRECTION.md` (A1–A10) on
> `claude/focused-ptolemy-0g8hln`, and look at `art-source/character-pilot/compare.webp` and
> `docs/proposals/` for the house look. Make batch **T1** of doc 59 §2 exactly: the ids, sizes, layers and frames in the
> table, the paths in §2, no text in any image, no white edge, baseline on the bottom edge. Write the masters to
> `art-source/town-library/<id>/`, the runtime files to `src/v04/art/v05/town/`, the manifest, and the validator
> `art-source/town-library/validate.py` (§2), and run it until it prints `PASS:`. Then open a PR from
> `codex/town-t1` with a ledger entry and a work log (AGENTS.md), and a contact sheet of every building on the street
> at display size. When the PR is open, start T2 the same way, then T3.

## 4. Engineering (Claude)

- The Town keeps each building's art paths in one data table. When a batch merges, Claude bakes the edge
  (`tools/bake-paper-outline.py --radius 9`), points the table at the new files and drops that batch's stand-ins.
- The animated parts are driven in code: frame swaps on a timer, smoke as alpha and translate, the lava as an alpha
  pulse, all paused under reduced motion. Lit layers fade in as each building's state changes (open, busy, ready).
