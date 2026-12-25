# 20261225-codex-stages-crypt-001

- Change ID: 20261225-codex-stages-crypt-001
- Date/time: 2026-12-25 UTC
- Actor / role: Codex, source art and independent QA
- Task ID and branch: queue item 14, SC-2, `codex/stages-crypt`
- Base commit / target branch: `d37afd2`, `codex/stages-basement` (PR #48)
- Scope / owned paths: Crypt source scenes, shared manifest and contact sheets, ledger and work log
- Status: ready for review

## Work performed

- Created all 12 new places from Doc 56 in opaque 1536 × 1024 quality 90 WebP and added the 16 manifest rows. The legacy Vestry and three earlier boss scenes keep their source paths.
- Used the approved filing sarcophagus as a model. Refined its Heart chamber to fit the full ceiling and open foreground, and gave the filing catacomb and notary chamber clearer three-quarter and receding compositions.

## Evidence and reproducible steps

- `python3 -I art-source/biome-library/stages/validate.py --biome crypt` passes 16 slots. The full command passes 32 across Basement and Crypt.
- Measured new horizon rows y582–689, largest peak offset 17 px, foreground edge share no greater than 0.0076. Minimum same-kind thumbnail difference measured 24.69/255. The legacy mini and final emit the documented estimated-horizon notes.
- All 16 reviewed at 390 px with two dark silhouettes on the foreground. The [Crypt contact sheet](../../art-source/biome-library/stages/contact_crypt.webp) records the room matrix and the [aggregate comparison](../../art-source/biome-library/stages/contact_all.webp) compares the final scenes.

## Handoff

- SC-3 adds Vault as a separate pull request. Claude owns runtime stage processing and selection.
