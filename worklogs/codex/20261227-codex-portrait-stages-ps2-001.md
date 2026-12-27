# 20261227-codex-portrait-stages-ps2-001

- Change ID: 20261227-codex-portrait-stages-ps2-001
- Date/time (timezone): 2026-12-27 UTC
- Actor / role: Codex, art delivery and verification
- Task ID and branch: queue 40, portrait stages PS2, `codex/portrait-stages-ps2`
- Base / target: `084b0b7e`, `claude/v1-a1`
- Status: ready for review

## Work performed

- Painted six opaque 1170 × 1560 rooms each for Sewer, Crypt and Vault. Sewer follows municipal sluice maintenance, Crypt follows ossuary records, and Vault follows secure deposits and gold handling. The tallest ceiling sections can crop away while the primary props and plates stay within the lower view.
- Set floor y=1370 across all eighteen masters. Reused each biome's painted ceiling beam, upper wall band, pillars, skirting and floor geometry across its four walks. The v1 portrait manifest retains all twelve PS1 records and adds eighteen PS2 records. Walks and CEO offices have measured blank plate boxes. Each secret room's plate is null.
- Ran the existing art processor in an isolated tree containing the full PS1 and PS2 catalog. The twelve prior runtime pairs stay in the branch as approved. Installed the eighteen new processor WebPs. The processor generated `portraitStages` and reported `anomalies: none`.
- Added the overview plus panel, reordered seam and phone proof sheets for all three biomes. The phone sheets use packaged WebPs at 585 × 780 and bottom-anchored 585 × 470, with shipped agent and foe sprites on the measured floor. Tiny supporting details can be cropped in the short view, including the Crypt entrance's upper urn niches.
- Tommy explicitly requested PS2 on A1 while the queue still placed it after S5. That request sets this PR's scope.

## Verification

- `python3 -I art-source/biome-library/validate.py --portrait --batch PS2 --strict` → `PASS: 18 portrait stages`. PS1 still prints `PASS: 12 portrait stages`.
- All 16 ordered outer 24 px walk joins per biome were exact in the PNG masters. Highest WebP mean absolute RGB differences were Sewer 1.050, Crypt 1.037 and Vault 1.210, all within the 18 limit. The 18 packaged WebPs total 1,745,138 bytes. Each is 69,010–128,850 bytes, under 350,000.
- The normal biome gate passed 15 theme kits, 46 source sheets and 271 entries. Three portrait pipeline tests, four art processor tests, TypeScript, production build and 136 content/system tests passed. The paper outline check reported zero bakes pending and two existing CSS fallbacks.
- Staged ledger and whitespace checks passed.

## Handoff

- Claude can review PS2 and regenerate the portrait stage metadata in the integration tree before wiring the three rivals' premises. The rendered decorations and actor placement were checked in browser-size proofs.
- Ledger marker `<!-- change: 20261227-codex-portrait-stages-ps2-001 -->`.
