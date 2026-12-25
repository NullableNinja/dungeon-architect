# Competitor Analysis art pilot

- Change ID: 20261225-codex-competitor-art-ca1-001
- Date 2026-12-24 America/Chicago. Codex, item 18 CA-1, `codex/competitor-art`.
- Base `72ec879` on `claude/focused-ptolemy-0g8hln`. The worktree initially opened at `4c8f199` and advanced over two documentation commits before staging.

## Delivered

- Six AV-7 UI assets. Eight rivals, four map-pin components, four Intel icons, 24 Intelligence Division nodes, eight day-track icons and one report kit with a genuinely transparent polaroid window. Prototype identifiers determine day, rival and branch IDs, and the Doc 58 tables determine atlas order.
- AV-1 adds four straight walking panels, one secret room and one alpha door frame for each of Sewer and Postal. Walk panels are opaque quality 82 WebPs. Each biome shares the same 48 px pilasters and layered matte foreground, with the floor starting at y560.
- AV-6 adds Delphine Draynwater’s left-facing idle and parcel-stamp action strip and matching bust. The paper depth follows the Crypt Director reference. The mascot proportions, teal coat and oversized stamp distinguish the Undertow design. The source alpha is ready for the shared outline bake.
- AV-5 sheet 1 holds Burnout, Cold Shoulder, Static Office, Toxic Positivity, Paper Trail, Star Performer, Policy Update and Restructuring. Each combines the proposed evolved FX and catalyst as a teal-accented paper sticker.
- The 21 source files weigh 3,702,790 bytes and have 71 manifest entries. The three supporting galleries sit beside the source registry.

## Verification

| Check | Result |
|---|---|
| `python3 -I art-source/competitor-library/validate.py` | PASS. Exact source inventory and codecs, 10 walk panels, 2 open archways, 3 CEO cells including the bust and 56 distinct UI and Merger icons. |
| Walk joins and floor | All 25 ordered jamb joins per biome pass the lower-than-6/255 requirement. Sewer maximum 1.179/255 and Postal maximum 1.376/255. Every floor starts within 6 px of y560, with no strong edges in the measured walk strip. |
| Read at phone scale | Joined strips and 390 px panels reviewed with walking silhouette stand-ins. The UI review includes cream and basalt at 24 and 56 px. All final walk signs, stickers and dossiers use blank readable areas for future UI copy. |
| CEO source geometry and style | Both body baselines are y450 by exclusive alpha bounds. The three measured fill heights are 74.6–75.0%, gold is 0.19–0.29%, estimated gold pieces are one per cell, and the source has no baked rim. Reviewed at 40, 75 and 160 px on both paper tones and the Postal floor. |
| Additional Doc 51 audit estimates | The broad idle/action silhouettes count 98 and 87 pieces, respectively, compared with the 110–160 general target. The bust is 123. Fine detail is 13.65 and 11.88 on the body cells and 8.77 on the bust. The head-ratio heuristic reads 0.53 for the idle, 0.45 for the action and 0.30 for the bust. Creative review can weigh these estimates alongside the visual reference. |
| Scope and ledger | Staged diff check and staged and committed ledger guards pass. All changes are in the competitor source library, ledger and this log. |

[Source README](../../art-source/competitor-library/README.md) records the manifest cell order, report aperture and galleries. Claude owns runtime integration. CA-2 through CA-5 require their scheduled approvals.
