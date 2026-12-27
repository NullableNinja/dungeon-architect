# 20261227-codex-portrait-stages-ps1-001

- Change ID: 20261227-codex-portrait-stages-ps1-001
- Date/time (timezone): 2026-12-27 UTC
- Actor / role: Codex, art delivery and verification
- Task ID and branch: queue 39, portrait stages PS1, `codex/portrait-stages-ps1`
- Base / target: `fbffa6a7`, `claude/v1-a1`
- Status: ready for pilot review

## Work performed

- Painted six opaque 1170 × 1560 portrait rooms each for Basement and Postal. Basement uses soot-plum stone, boiler fittings and amber practicals. Postal uses blue-green masonry, brass sort slots, conveyor bins and an off-books dispatch archive. Both keep the upper-right calm and the lower actor lanes clear.
- Registered all twelve floors to y=1370 per Tommy's framing instruction. The four walks in each biome use shared 24 px edge materials. The eight walk plate boxes are in `art-source/biome-library/portrait/manifest.json`. Both CEO paintings contain a blank plate, with the schema's required `plate: null` for standalone CEO and secret rows. For future label placement the painted Basement CEO box is `(484, 690, 202, 79)` and Postal is `(473, 687, 228, 59)` in source px.
- Ran `python3 -I tools/process-v05-art.py --root <isolated tree>` with the actual manifest and PNGs. Installed only the processor-produced runtime images. The isolated processor run confirmed the `portraitStages` metadata for all twelve and reported `anomalies: none`.
- Added the combined overview and per-biome panel, seam and phone sheets under `art-source/biome-library/gallery/`. The 585 × 780 and 585 × 470 crops use the same bottom anchor and existing idle sprites at the requested source positions. The regular biome scanner excludes the review gallery from the source asset inventory.

## Verification

- `python3 -I art-source/biome-library/validate.py --portrait --batch PS1 --strict` → `PASS: 12 portrait stages`. The twelve WebPs total 1,151,946 bytes and range from 77,224–124,680 bytes each, below the 350,000-byte cap.
- Checked 16 ordered joins per biome on both masters and WebPs. The maximum mean absolute difference on the master 24 px strips was 0.000 in both biomes. The runtime maximums were 1.088 in Basement and 1.071 in Postal against the 18 limit.
- The legacy biome validator passed 15 theme kits, 46 source sheets and 271 entries. The portrait and general processor tests passed three and four cases, respectively. The paper outline check reported zero bakes pending and two existing CSS fallbacks.
- TypeScript, the production build, 136 content and system tests, the staged ledger guard and the staged whitespace check passed.

## Handoff

- Review the pilot proofs before starting PS2. Claude can run the existing processor on the integration tree to regenerate `artLibrary.json` with `portraitStages` and wire the Competitor Analysis room view. The gallery shows the runtime images and shipped sprites in the specified crops. Device review follows integration.
- Ledger marker `<!-- change: 20261227-codex-portrait-stages-ps1-001 -->`.
