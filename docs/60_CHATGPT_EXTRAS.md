# 60 — ChatGPT extras: redesign art pieces and an independent QA pass

**Status:** GO (2026-12-25). These are the small art pieces that redesign Packages A and C still render as CSS stand-ins,
plus one independent QA pass on the live build. They are queue items 20 and 21. Follow AGENTS.md for each delivery:
a `codex/<topic>` branch, an appended ledger entry with a work log, and the validator printing `PASS:`. The style rules
are [doc 51](51_CREATIVE_DIRECTION.md) A1–A10 and §9 (characters): papercraft, no text in any image, light from the upper
left, and delivery **without** the white edge, which Claude bakes.

## 1. Art extras (queue item 20, branch `codex/redesign-extras`)

The masters go in `art-source/ui-kit/redesign/`, the runtime files in `src/v04/art/v05/ui/` with the names below, and
the entries in the existing `art-source/ui-kit/manifest.json`. Extend `art-source/ui-kit/validate.py` to cover them:
exact sizes, lossless WebP with alpha, and no opaque border.

| id (file `ui/<id>.webp`) | What | Size (px) | For |
|---|---|---|---|
| `class-knight`, `class-cleric`, `class-ranger`, `class-mage`, `class-barbarian`, `class-bard`, `class-paladin`, `class-rogue` | Class glyphs: one bold silhouette tool per class (sword-and-shield, holy symbol, bow, staff, axe, lute, hammer, dagger) on a round paper chit, readable at 28 px | 112 × 112 each | Package A's raid party strip |
| `ticket-board_approval` | A "Board approval" ticket: a perforated stub with a blank seal area | 256 × 160 | Package A's special projects |
| `ticket-overtime` | An "Overtime shift" ticket in the same style, plum accent | 256 × 160 | Package A's endless mode |
| `rank-regional_office`, `rank-divisional_hq`, `rank-flagship` | Three dungeon rank badges, growing in grandeur (a brass plaque, then a laurel, then a crowned crest) | 192 × 192 each | Package A's performance stars |
| `chest-star_closed`, `chest-star_open` | A star chest in the existing chest style (see `ui/chest-rare_closed.webp`), mustard and ink | 256 × 256 each | Package A's star rewards |
| `raider-hostile_takeover` | The Hostile Takeover raider: one big hero character, a corporate raider in power-suit armour. Doc 51 §9 P-B Mascot, at the scale of `characters/knight_a_01.webp` (512 × 256 strip: idle at x 0, action at x 256, feet on y ≈ 225) | 512 × 256 | Package A's uber boss |
| `cert-dividend` | A Dividend certificate icon: a scalloped-edge certificate with a plum seal, blank | 192 × 192 | Package C's Silent Partners |
| `bust-supervisor-<theme>` for basement, crypt, vault, sewer, foundry, tower | Supervisor busts, one per dungeon theme, in the style of `directors/` but smaller and friendlier | 256 × 256 each | Package C's Branch Offices rows |

**Review:** check each piece at display size on cream and on basalt, next to the existing `ui/` pieces it sits beside.

**Copy-paste prompt:**

> Read `docs/60_CHATGPT_EXTRAS.md` §1 and `docs/51_CREATIVE_DIRECTION.md` on `claude/focused-ptolemy-0g8hln` of
> NullableNinja/dungeon-architect. Make every file in the §1 table exactly as specified: the ids, sizes, paths, no
> text, no white edge, matching the existing `src/v04/art/v05/ui/` and `characters/` pieces. Write the masters to
> `art-source/ui-kit/redesign/` and add the manifest entries. Extend the validator and run it until it prints `PASS:`,
> then open a PR from `codex/redesign-extras` with a ledger entry, a work log and a contact sheet.

## 2. Independent QA pass on the live build (queue item 21, branch `codex/qa-v011`)

CLAUDE.md leaves independent QA to Codex. This pass reports only and changes no code.

- **What to test:** the live build at `https://nullableninja.github.io/dungeon-architect/` and the
  `claude/focused-ptolemy-0g8hln` branch.
- **Phone sizes:** 390×844 and 360×740 in Chromium, with a 4× CPU slowdown for one run.
- **Play the first 30 minutes fresh,** then load each golden save in `tests/fixtures/saves/` (Settings › Save code) and
  play 10 minutes from each.
- **Record, for each finding:** the save, the steps, what happened, what should have happened, a screenshot, and a
  severity (blocker, major, minor). Look for:
  - crashes and console errors;
  - stuck or overlapping screens and sheets;
  - numbers that disagree between screens;
  - anything a new player can't work out;
  - text under 12 px and targets under 44 px;
  - long taps (over 100 ms to respond);
  - offline reload;
  - save and reload losing anything.
- **Write it to** `docs/audits/61_QA_V011.md`, ordered by severity, and open a PR with a ledger entry and a work log.
  Claude triages and fixes.

**Copy-paste prompt:**

> Read `docs/60_CHATGPT_EXTRAS.md` §2 and AGENTS.md on `claude/focused-ptolemy-0g8hln` of
> NullableNinja/dungeon-architect. Do the QA pass exactly as written: play the live build and the golden saves at both
> phone sizes. Write every finding to `docs/audits/61_QA_V011.md` with steps, expected and actual results, a
> screenshot and a severity. Change no game code. Open a PR from `codex/qa-v011` with a ledger entry and a work log.
