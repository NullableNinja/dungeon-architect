# 20261225-codex-dungeon-callcentre-001

- Change ID: 20261225-codex-dungeon-callcentre-001
- Date 2026-12-24 America/Chicago. Codex, queue item 15 ND-2, `codex/dungeon-callcentre`.
- Base is the verified ND-1 branch `codex/dungeon-parking`. Source art only. Ready for review.

## Delivered

- Six modular [board files](../../art-source/board-library/callcentre/) show blue-grey carpet with a cable trench, the Switchboard, three boss façades, slabs, dressing and decals. [The gallery](../../art-source/board-library/gallery/callcentre.webp) and [diorama sample](../../art-source/board-library/gallery/callcentre-mock.webp) show how the source layers combine. The floor repeat passes, and all 16 stand-ups have 24 clear rows below the feet.
- The [tile atlas](../../art-source/biome-library/callcentre/tiles.webp) follows Crypt order and uses an RGBA q88 WebP. The decoded alpha matches the pre-encode atlas, with 20 px clear gutters. Reviewed at 28 and 56 px on cream and basalt.
- Sixteen opaque q90 [stage sources](../../art-source/biome-library/stages/contact_callcentre.webp) cover four distinct places per battle kind. The 390 px proofs used two unit silhouettes on each foreground. All four final scenes have a readable amber Heart.
- [Duchess Queuella Holdwell and Barry Headsett](../../art-source/director-library/gallery/callcentre.webp) have an idle and transfer pose, a matching Duchess bust and a Barry bust based on the roster goblin shaman. Both body poses end at visible row y449. The source alpha is ready for the shared outline bake.
- [Draft content](../../art-source/director-library/v1/callcentre.json) has the theme fields and all seven pairs of Director event lines. The mechanics are pending Claude’s integration.
- The 27 source files, including 26 WebPs and one JSON, total 5,459,713 bytes. Every Level B13 source file remains byte-identical.

## Verification

| Command or check | Result |
|---|---|
| `python3 -I art-source/biome-library/stages/validate.py` | PASS, 32 slots for both pilots. |
| `python3 -I art-source/biome-library/stages/validate.py --biome callcentre` | PASS, 16 slots. Floors begin y576–658, with at most a 16 px horizon deviation. Edge share ≤0.0052. Nearest pair 27.97/255. |
| `python3 -I art-source/board-library/validate.py` | PASS, 12 WebPs, 58 IDs, 32 stand-ups, 8 transparent spare cells and two seamless surfaces. |
| `python3 -I art-source/biome-library/validate.py` | PASS, 10 theme kits, 41 sheets, 191 entries, 2 division bundles and 12 memos. |
| `python3 -I art-source/director-library/validate.py` | PASS, 3 legacy atlases, 2 draft kits, 26 unique frames, 84 runtime lines and 28 draft lines. |
| Doc 51 character audit and visual check | Reviewed at 40, 75 and 160 px on cream, basalt and the battle floor. Duchess body texture scores 16.84–17.37 against the 10–14 target. Estimated paper pieces ranged from 94 to 177 across the four cells around the 110–160 target. Full-figure fill is 75.4–75.8%, measured gold rounds to 0%. The automated head ratio reads about 0.61 because of the profile, hair and props. This remains creative-review evidence. |
| `git diff --check` and `python3 scripts/check_ledger.py --staged` | Clean. |

Both pilot PRs share cumulative registry increments. Merge ND-1 before retargeting ND-2. Keep stage and board entries from SC and BR during reconciliation, and regenerate the stage aggregate. No runtime build or physical-device test was run.
