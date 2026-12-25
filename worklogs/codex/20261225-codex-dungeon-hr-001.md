# Inhuman Resources

- Change ID: 20261225-codex-dungeon-hr-001
- Date 2026-12-24 America/Chicago. Codex, queue item 15 ND-4, `codex/dungeon-hr`.
- Local stack base `0a6814c00c5ec210b403ea6d91f6eda828fcb9d1`, The Server Pits. Ready for review.

## Delivered

- Six [modular board sources](../../art-source/board-library/hr/) with a patterned rose carpet, the Complaints Box, the three boss façades, slabs, dressing and decals. [The gallery](../../art-source/board-library/gallery/hr.webp) shows both paper backdrops and [the sample diorama](../../art-source/board-library/gallery/hr-mock.webp) shows the assets arranged on a tilted board. All 16 stand-ups have 24 clear rows below the feet.
- The [tile sheet](../../art-source/biome-library/hr/tiles.webp) uses Crypt order with an exact 4×4 canvas and 20 px margins. The quality 88 WebP preserved the pre-encode alpha channel. Reviewed at 28 and 56 px on cream and basalt.
- The [sixteen battle scenes](../../art-source/biome-library/stages/contact_hr.webp) range from the interview to the performance review. Each has an open foreground checked at 390 px with two silhouette stand-ins. The four final Hearts were reviewed across the full group.
- [Thornquill and Doris](../../art-source/director-library/gallery/hr.webp) are supplied with clean alpha for the shared outline bake. Thornquill’s body poses face right and end at visible y449. Doris takes the cultist compliance officer species. [The draft](../../art-source/director-library/v1/hr.json) carries all current theme and Director fields and 14 event lines.
- The 27 source files total 5,363,369 bytes. The existing dungeon sources are retained.

## Verification

| Check | Result |
|---|---|
| `python3 -I art-source/biome-library/stages/validate.py --biome hr` | PASS, 16 slots. Floor starts y576–665, maximum strong floor-edge share 0.00536, minimum same-kind pair difference 21.77/255. |
| `python3 -I art-source/biome-library/stages/validate.py` | PASS, 64 scene slots across four dungeons. |
| `python3 -I art-source/board-library/validate.py` | PASS, 24 source files, 116 IDs, 64 stand-ups and four seamless surfaces. |
| `python3 -I art-source/biome-library/validate.py` | PASS, 12 theme kits, 43 sheets and 223 entries. |
| `python3 -I art-source/director-library/validate.py` | PASS, four draft kits, 34 unique frames and 56 draft event lines. |
| Doc 51 character review | The body silhouettes fill 75.4% and fine detail measures 11.17–13.97 across all four cells. Paper-piece estimates run 114–161, one over the target for Doris. The head heuristic estimates the idle at 41.5% and the stamp-forward action at 27.5%. Both retain the same head and costume proportions by eye. |
| `git diff --cached --check` and `python3 scripts/check_ledger.py --staged` | Clean. |

Runtime integration, device play and creative acceptance remain open. Preserve both sets of scene and board records if the SC and BR packages are integrated in parallel.
