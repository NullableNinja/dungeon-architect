# 20261224-claude-v1-screens-001

- Change ID: 20261224-claude-v1-screens-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, product designer-engineer (W6 screens team)
- Task ID and branch: docs/43 W6 "One coherent look" (C8); own worktree branch off local `v1-int` at b66b610
- Base commit: b66b610
- Status: see ledger entry

## Work performed

### Audit
- I captured every bar room and drawer for the fresh company and every golden save with the phone smoke tour at 390×844.
- A capture script reached the ceremonies and drawers the tour does not open. Each is listed with the save that reaches it in docs/45.
- Offenders, worst first, with before and after pairs, are in [docs/45_SCREEN_AUDIT.md](../../docs/45_SCREEN_AUDIT.md) and `docs/screen-audit/*.webp`.

### Redesign
The redesign is presentation only: no engine, rule, save or navigation changes, and ManageDrawer and Remodel were not touched.
- **New file:** `src/v04/ui/v1-screens.css`, loaded last from `src/main.tsx`.
- **Promotion ceremony** (`V04App.tsx`, `Ceremony`):
  - A letter on lined paper, taped to the desk.
  - The rank pin pressed into a wax seal, with the inked PROMOTED stamp.
  - The title hand-lettered, the speech in the hand font, each unlock a sticky note, and the staff cameos as cc slips.
  - A `confetti_burst` FxSprite that is skipped under reduced motion.
- **Reward reveals:**
  - One lined paper card replaces the dark slab, with the kicker and title hand-lettered and the name as a rarity-inked rubber stamp.
  - The tally is drawn as ledger lines, and chest cards are cream stickers with ink names.
  - Bugs fixed: the item name was white on cream, and a single item stretched to full width.
- **Board of Directors:**
  - A kraft seating chart of wax seals, and polaroid portraits.
  - Lv and Tenure as tabs, and the seat as a rubber stamp.
  - Stats as one ledger line, the aura and ability on margin rules, and a vacant seat as a manila folder.
  - The theme's buttons replace `v7d-btn`.
- **Item Audit:** the theme's buttons, ledger-line meta, the auditor's quote as a sticky note, a hand-lettered floor, and a crew HP clipboard.
- **Divisions:** index tabs with a pulled-up active tab, and the rule as a sticky note. Bug fixed: dark red text on tomato.
- **Buyout:**
  - The crest on the letterhead, the boardroom as a taped polaroid, and the pitch as a sticky note.
  - The Resets and You keep sections on margin rules.
  - Bug fixed: every `.v6-sheet-meta` now wraps instead of ellipsising. v06.css loaded after the v08.css fix and clipped "Deepest dungeon cleared: 1..".
- **Director's Chair:** the name is hand-lettered with the button on its own line. Bug fixed: the picker opened off the left edge of the phone.
- **Case Files:** mugshot backdrops replace the dark windows, and the tab strip fades at its edge and snaps.
- **Strategy Board:**
  - Locked nodes are dashed slips in full ink. Before, they were at 55% opacity, which failed AA.
  - Node titles are in the hand font, and the summary is a sticky note.
- **Markup:**
  - Ceremony structure.
  - The Directors seat seals (`aria-hidden`).
  - `v7d-btn` → `g6-btn [primary] v1-act` in Directors and AuditView.
  - Every text, label and accessible name is the same.

## Evidence & reproducible steps
- `npx tsc --noEmit`: clean.
- `npx vitest run --maxWorkers=2`: 98 files passed and 9 skipped; 1,466 tests passed and 52 skipped. No test needed changing.
- `npm run build`: OK.
- `art-source/*/validate.py`: all 11 PASS.
- Phone smoke, using a local config that imports `./playwright.config.mjs`, sets Chromium to `/opt/pw-browsers/chromium` and uses port 4397. The config is not committed. 40/40 passed (phone and small).
- Screenshots:
  - Before and after at 390×844 with a device scale factor of 2: `/tmp/claude-0/s/497567161513/scratchpad/screens/<screen>-before.png` and `<screen>-after.png`. Scroll pages are saved as `-p2`, `-p3` and so on.
  - 360×640 after shots: `/tmp/claude-0/s/497567161513/scratchpad/small/`.
  - 1280×800 after shots: `/tmp/claude-0/s/497567161513/scratchpad/desk/`.
  - Before shots of the extra scenarios were taken from a detached worktree of b66b610.

## Outstanding decisions / defects / handoff
- The Settings sheet is plain cream rather than a folder (shell; navigation owner).
- The Case Files binder and the Special Cases frames are delivered dark art; replacements are on the art list in docs/45.
- The CSS stamps (OFFER, PASSED, CASE CLOSED text, COLLECTED) want ui-kit stamp art.
- A lead check of the promotion letter on a physical phone (the letter scrolls at 360×640).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261224-claude-v1-screens-001 -->`
