# 20261222-codex-v07-company-buyout-001

- Change ID: 20261222-codex-v07-company-buyout-001
- Date: 2026-12-22 (America/Chicago). Codex artwork, text and coordination. Branch `codex/v07-company-buyout`, based on `b41e869` from Claude’s development branch.
- D3 delivers a corporate boardroom scene, six original investors in left-facing idle and pitching poses and a text-free share certificate. Includes source manifest and `src/v04/content/buyout.json` with investor and ceremony copy.
- WebPs total 888,352 bytes: scene 328,932, sprites 170,540, certificate 388,880. Visual review at 96 px checked pose pairs, facing, clear alpha, a blank certificate and a boardroom with roughly 41% clear floor.
- `python3 art-source/company-library/validate.py`: `PASS: 3 buyout WebPs, 6 investor IDs, 12 distinct poses, 4 empty cells, and buyout copy within limits.` JSON parsed and staged diff checked.
- Claude owns the processor, copy loading, integration of the ceremony with the existing term sheet and mobile checks.
