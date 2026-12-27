# 20261227-codex-character-scale-cs6-001

- Change ID: 20261227-codex-character-scale-cs6-001
- Date/time (timezone): 2026-12-27 UTC
- Actor / role: Codex, original art delivery and verification
- Task / branch: true-scale character batch CS6, `codex/character-scale-cs6`
- Base / target: `bc77628a`, `claude/v1-a1`

## Work performed

- Redrew Brimstone Golem Doorman, Cultist Compliance Officer, Lich Accountant and Plague Doctor with the approved matte layered-cardstock style. Each uses its existing `_01` look ID and costume. Both poses face right and keep the original role props.
- Each master is a transparent 1536 × 768 PNG strip with 768 × 768 idle and action cells. All have a common exclusive bottom at y=720, measured at alpha >40. Brimstone measures 684 px high in both poses. The other three each measure 420 px.
- The Golem's source has at least 44 px of clear space on the sides and 36 px at the top. The first 690 px version produced faint baked outline pixels at the edge. The final 684 px version has a 680 px-wide action silhouette so the full outline fits within its cell. Toned the outermost bright edge of the Cultist's form while preserving alpha and the sheet silhouette.
- Three action poses preserve the reference's detached paper cues for a raised fist, raised form or puff of leaves. The standalone CS6 manifest contains only the four delivered `look` records. The cream/basalt galleries include the CS1 knight on the same floor line.

## Verification

- `python3 -I art-source/character-scale/validate.py --batch CS6` and the whole source validator each reported `PASS: 4 looks`. All eight source cells have zero near-white runs. The scoped processor recorded no anomalies, and the four production WebPs have matching outline-lock digests and clear pixel gutters. The full checkout reported zero waiting to bake and two existing CSS fallbacks.
- Each of the process cache, monster metrics and outline lock changed by exactly four expected look keys. The four runtime WebPs total 60,028 bytes. The pre-outline idle metric is `[0.0469, 0.9375]` for the Golem and `[0.3906, 0.9375]` for each medium look. A1's size factors, presentation records and engine are taken from the integration base.
- Two `tests/test_character_scale.py` and four `tests/test_art_processor.py` cases passed on A1's current tools.
- True-scale display, look presentation and bundle budget tests passed 15/15 against the final baked inputs. Entry JS is 574,886 / 575,000 bytes gzip.

## Handoff

- Review the knight-relative [idle lineup](../../art-source/character-scale/gallery/cs6-lineup.webp) and [full pose sheet](../../art-source/character-scale/gallery/cs6.webp). Integrate this batch's distinct manifest and metric keys with earlier approved CS batches. Claude owns merge and in-game review.
- Ledger marker `<!-- change: 20261227-codex-character-scale-cs6-001 -->`.
