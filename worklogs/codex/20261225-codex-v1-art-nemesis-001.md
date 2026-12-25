# 20261225-codex-v1-art-nemesis-001

- Change ID: 20261225-codex-v1-art-nemesis-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Codex with art and review contributors
- Task ID and branch: queue item 10, Doc 52 §2 B7–B8, `codex/v1-art`, PR #40
- Integration reference: `6af5b2b31f9fccb24a4984632527b90881897c45`
- Scope / owned paths: the two Nemesis art files, library manifest, validator, gallery and notes, ledger and this work log
- Status: ready for review

## Work performed

- Added the 512 px kraft trophy frame with a blank plaque, brass corners and ember seal. Its transparent 384 × 336 px aperture is at `(64, 64)`. Added the double-ruled plum `NEMESIS DEFEATED` stamp as a 1024 × 512 lossless WebP.
- Extended the exact-window and WebP checks. The story and champion apertures and special-room sources are carried forward. Reviewed both new assets on cream and basalt and added the paired gallery.
- Merged the latest integration branch into the open topic with both ledger histories retained.

## Evidence & reproducible steps

- `python3 -I art-source/v1-library/validate.py` → `PASS: 23 v1 WebPs, 39 manifest IDs, 20 sprite cells, 2 tileable assets, 3 exact portrait windows.` All 13 other source art validators also passed, including the character pilot in scratch.
- Negative probes rejected alpha 1 and opaque pixels in the trophy window and a transparent pixel on the surrounding rim. Stamp wording is readable at presentation size, with less contrast on basalt at 56 px. [Gallery](../../art-source/v1-library/README.md#nemesis).
- `git diff --cached --check` and `python3 scripts/check_ledger.py --staged` exited 0.

## Handoff

Claude can process the two additions for the Nemesis wall and raid statement. Runtime portrait positioning and stamp display are part of that integration check.
