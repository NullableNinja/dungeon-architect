# 20261225-codex-stages-vault-001

- Change ID: 20261225-codex-stages-vault-001
- Date/time: 2026-12-25 UTC
- Actor / role: Codex, source art and independent QA
- Task ID and branch: queue item 14, SC-3, `codex/stages-vault`
- Base commit / target branch: `47f8bb2`, `codex/stages-crypt` (PR #53), includes Claude `59770e7`
- Scope / owned paths: Vault sources, manifest, contact sheets, ledger and work log
- Status: ready for review

## Work performed

- Created the twelve new Vault places and preserved the original four variant-1 source files. Packed all new scenes as opaque 1536 × 1024 quality 90 WebPs. Appended the 16 Doc 56 manifest entries.
- Reframed the Trading Floor to preserve its complete blank ticker board and the Loan Office to keep its wall flame and blank documents. The Gold Reserve turns along a side arcade. The Compound Interest Engine sits at the vanishing point of a deep banking hall.

## Evidence and reproducible steps

- `python3 -I art-source/biome-library/stages/validate.py --biome vault` passes all 16 Vault slots. The full command passes 48 across Basement, Crypt and Vault.
- Measured new floor rows y582–687, largest dominant-band offset 10 px, strongest foreground edge share at most 0.0066. The closest same-kind pair differs by 22.05/255 on 64 × 43 thumbnails.
- Reviewed all 16 at 390 px with two dark stand-in silhouettes. See the [Vault contact sheet](../../art-source/biome-library/stages/contact_vault.webp). Three inherited diagnostic notes retain their earlier y estimates and all inherited floor samples pass.

## Handoff

- SC-4 can stack on this branch when the pull request opens. Claude owns all game integration.
