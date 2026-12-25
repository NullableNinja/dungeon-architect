# 20261225-codex-dungeon-servers-001

- Change ID: 20261225-codex-dungeon-servers-001
- Date: 2026-12-25 America/Chicago.
- Actor and role: Codex, source asset production and QA.
- Task and branch: queue item 15 ND-3, `codex/dungeon-servers`.
- Base: The Hold Line ND-2, local `0661642` and GitHub `a7205cf` share tree `7cfe7585485a60fd2b6813cdd3578deec77c086a`. The stack incorporates Claude's `90ffa21` approval.
- Status: source delivery ready for review.

## Work performed

- Added all 27 [Doc 57](../../docs/57_NEW_DUNGEONS.md) source files for The Server Pits, 4,700,673 B. Six modular board files supply the perforated basalt floor, Mainframe, three open-door façades, four slabs, twelve props and eight decals. The tile atlas follows the Crypt order.
- Added sixteen new q90 RGB battle backdrops. Four separate groups supply the rooms, with four distinct Heart chambers. The [contact sheet](../../art-source/biome-library/stages/contact_servers.webp) shows the final cells and [scene briefs](../../art-source/biome-library/stages/SERVERS.md) record their cameras.
- Added Lord Rootkit Vexbyte's right-facing idle/action strip and bust, Ticket Gremlin #404's bust and both characters' [draft copy](../../art-source/director-library/v1/servers.json). Updated source manifests and galleries. The validators accept all approved Doc 57 theme IDs as optional delivered kits. No placeholder entries were added.
- The old 24-character runtime ability-name cap is shorter than the brief's 29-character ability name. The draft validator checks that exact value for `servers`; existing limits still apply to runtime and to the other drafts.

## Evidence

- `python3 -I art-source/board-library/validate.py` passed for 3 board kits, 18 WebPs, 87 IDs, 48 stand-ups, 12 empty cells and 3 repeating surfaces. The new stand-ups pack 3 px warm-white edges with exactly 24 transparent rows underneath. Reviewed at 64 and 160 px on cream and basalt, including [the example board](../../art-source/board-library/gallery/servers-mock.webp).
- `python3 -I art-source/biome-library/validate.py` passed for 11 kits, 42 source sheets and 207 entries. Reviewed the new 16-cell tile art at 28 and 56 px on cream and basalt.
- `python3 -I art-source/biome-library/stages/validate.py` passed 48 stages. The 16 Server Pits horizons start at y576–640, with at most 16 px to the dominant line. Peak floor density was 0.0002 and minimum same-kind thumbnail distance 23.95/255. Inspected each composition at 390 px wide with two unit silhouettes and compared the four final chambers to the middle tier.
- `python3 -I art-source/director-library/validate.py` passed for 30 unique frames, 6 legacy IDs and 3 draft kits. Both of Rootkit's source poses have their feet at y450 (exclusive). Inspected the [character proof](../../art-source/director-library/gallery/servers.webp) and stages at 40, 75 and 160 px. The dark cape has limited silhouette contrast on basalt at the smallest size before Claude's existing runtime die-cut pass.
- `npm test -- --run tests/v05-art.test.ts tests/v07-directors.test.ts` passed 45/45. `python3 -m unittest discover -s tests -p test_art_processor.py` passed 4/4. `git diff --check` passed.

## Handoff

Claude owns runtime arrangement for D9, D22 and D35+, variant wiring and Lord balance. Runtime labels still need a ≤24-character ability name or a coordinated loader/UI change. There was no runtime or physical-device playtest for these source-only files.

Ledger marker: `<!-- change: 20261225-codex-dungeon-servers-001 -->`.
