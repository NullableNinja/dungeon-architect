# 20261223-codex-v09-theme-art-001

- Change ID: 20261223-codex-v09-theme-art-001
- Date/time: 2026-12-23 UTC
- Actor / role: Codex, art contributor, with three production agents
- Task / branch: Queue item 9, Doc 39, `codex/v09-theme-art`
- Base / target: `86c16ca`, `claude/focused-ptolemy-0g8hln`
- Scope: `art-source/theme-library/**`, this log and the ledger
- Status: Ready for Claude’s review

## Work performed

- Produced 13 source WebPs for the company’s scrapbook following Doc 39 and Doc 37’s approved infernal desk and infernal screenshots. Added five tileable surfaces, two scorched page overlays, eight wax seals in one atlas, three pieces of Infernal Board stationery, five washi strips in one atlas, and one four-frame ember loop.
- Added a 24-entry manifest, cumulative checks for the new theme library, a gallery, and production notes covering the repeat pitch, tape atlas spacing and visual review.

## Evidence & reproducible steps

- `python3 -I art-source/theme-library/validate.py` passed. It verifies the exact inventory, manifest geometry, mode, tile seams, the 12 px sheet margins, clear spare cells, and populated ember frames. In isolated copies it rejected an incorrect tape crop, a pixel in an unused seal cell, and a visible tile seam.
- Verified the WebP bitstreams for opaque and lossless encoding. The 13 sources total 971,580 bytes. Reviewed the surfaces at native pitch and in 2×2 repeats, the horizontal strips in repeated views, and all transparent assets on the specified cream and basalt backdrops. The highest opposite-edge difference was 2.045/255.
- Ran the staged ledger guard before committing. Runtime processing and in-game visual checks belong to the integration pass.

## Handoff

- Claude owns runtime generation, theme wiring, and phone review. The manifest gives the crops for all seals and tapes. The page margin line and stationery text come from the runtime.
- PROJECT_LEDGER.md marker `<!-- change: 20261223-codex-v09-theme-art-001 -->`.
