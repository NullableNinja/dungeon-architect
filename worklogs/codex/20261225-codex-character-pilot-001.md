# 20261225-codex-character-pilot-001

- Change ID: 20261225-codex-character-pilot-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Codex, coordinating three hero artists and delivering the champion pair
- Task ID and branch: queue item 11, `codex/v1-character-pilot`
- Base commit / target branch: `8dc63d7a603a47ca9803479879aa8c2b854c9d55`, `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: `art-source/character-pilot/**`, `PROJECT_LEDGER.md`, and this work log
- Status: ready for review

## Work performed

- Followed [Doc 52 §1](../../docs/52_CHATGPT_V1_PACKAGE.md#1-character-pilot-queue-item-11-ready) and used the seven referenced images. Drew P-A House style and P-B Mascot versions of three existing heroes, each with idle and action poses, plus both champion busts. Kept the source silhouettes free of a baked edge.
- Added the requested manifest, validation, 1600 px comparison with the shipped monsters and heroes, and a paired cream and basalt source gallery. The two source atlases total 509,532 bytes.

## Evidence & reproducible steps

- `python3 -I art-source/character-pilot/validate.py` exited 0. `PASS: 2 lossless RGBA atlases, 14 pilot IDs, 12 hero poses, 2 champion busts, and compare.webp.` The source checker rejected fixtures with margin ink, an out-of-range baseline and a near-white baked rim. Independent QA rebuilt the comparison from clean inputs.
- All 12 prior source art validators printed `PASS:`. `git diff --cached --check` and `python3 scripts/check_ledger.py --staged` exited 0.
- Reviewed all 14 cells at 40, 75 and 160 px on cream and basalt with a simulated 9 px edge. Checked a static 390 px-wide Crypt composition beside the core goblin and archdemon. Hero baseline y225, bust crop y236, and minimum transparent margin 13 px.
- Reran Doc 51's style measurements on the pilot. The [production notes](../../art-source/character-pilot/NOTES.md) record per-cell gold-range readings and visual tradeoffs in detail density and head proportions. The Mascot cleric's mustard cloth contributes to its higher gold-range count.

## Outstanding decisions / defects / handoff

- Claude processes the two atlases into a scratch build and verifies board and combat placement at 390 × 844. Tommy chooses House style, Mascot or the current look after reviewing the comparison. The character rollout is on hold for that decision.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-codex-character-pilot-001 -->`
