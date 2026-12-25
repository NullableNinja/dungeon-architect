# 20261225-codex-dungeon-parking-001

- Change ID: 20261225-codex-dungeon-parking-001
- Date 2026-12-24 America/Chicago. Codex, item 15 ND-1. Branch `codex/dungeon-parking`.
- Base `42b8924` on `claude/focused-ptolemy-0g8hln`. Scope is source art, its registries, validators and handoff documentation. Status is ready for review.

## Delivered

- Six B1–B6 [board sources](../../art-source/board-library/parking/) plus [the gallery](../../art-source/board-library/gallery/parking.webp) and [diorama mock](../../art-source/board-library/gallery/parking-mock.webp). The landmark is a ticket machine and barrier arm. The floor is oil-marked concrete with faded bay lines. Sixteen stand-up silhouettes carry 3 px die-cut edges and 24 fully clear foot rows. The board galleries were examined on cream and basalt at 64 and 160 px, with a 2×2 floor repeat.
- The 4×4 [Crypt-order tile sheet](../../art-source/biome-library/parking/tiles.webp) is 225,392 bytes. Each gutter is 20 px. The q88 colour encode preserves the source alpha channel byte-for-byte after decoding. Reviewed at 28 and 56 px on both backdrops.
- Sixteen opaque q90 [battle scenes](../../art-source/biome-library/stages/contact_parking.webp), including the four amber Hearts. Four split scene sheets produced the original independent compositions. The pack step measures and aligns horizons. The 390 px proof placed two unit silhouettes on each open floor. The stage library follows the SC-1 validator and adds the new dungeon variant-1 source convention.
- [Warden and Gristle](../../art-source/director-library/gallery/parking.webp) are supplied as a right-facing idle/action strip and two busts on clean alpha. Gristle is a roster goblin. [The draft](../../art-source/director-library/v1/parking.json) has all theme and Director fields and two lines for each event. The playable mechanics and shared die-cut bake belong to Claude.
- Twenty-seven source files total 4,409,008 bytes, including 26 WebPs and one JSON. All runtime files have the same Git blobs as the target.

## Evidence

| Command or check | Result |
|---|---|
| `python3 -I art-source/biome-library/stages/validate.py --biome parking` | PASS, all 16 slots with real floor lines at y575–646. The highest foreground edge share was 0.0002. The lowest same-kind thumbnail difference was 21.38/255. |
| `python3 -I art-source/board-library/validate.py` | PASS, 6 source WebPs, 29 IDs, 16 stand-ups, four transparent spare cells and a seamless floor. |
| `python3 -I art-source/biome-library/validate.py` | PASS, 9 theme kits, 40 source sheets, 175 entries, 2 division text bundles and 12 memos. |
| `python3 -I art-source/director-library/validate.py` | PASS, 3 legacy atlases and one draft theme kit, 22 unique frames, 84 runtime lines and 14 draft lines. Both Warden visible baselines reach y449. |
| Doc 51 character audit and 40, 75 and 160 px visual check | Fine detail 10.64–13.43, estimated 118–157 paper pieces, ≤0.1% gold. Full-figure fill 75.8%. The automated head heuristic read 21.6% for Warden and the shipped goblin; the eye and brow silhouettes were reviewed manually with the shipped game goblin and archdemon. |
| `git diff --check` and `python3 scripts/check_ledger.py --staged` | Both clean. |

## Integration handoff

The checkout had no merged stage or board library. The two new manifests cover the exact Doc 56 and Doc 53 subset on this branch. Union their IDs with SC and BR during integration and regenerate `contact_all.webp` from the merged stage manifest. The existing biome and Director records were preserved. The board mock uses a sample route. There is no game build or physical-device test for these source assets.
