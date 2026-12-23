# Biome library batch 1 — missing stages
- Change ID: 20261222-codex-art-biome-library-batch1-001
- Date: 2026-12-22 (America/Chicago); ChatGPT / Codex; branch codex/art-biome-library-batch-1.
- Tommy assigned continued production and explicitly approved stacked PRs in ordered dependencies rather than waiting for each merge.
- Scope: art-source/biome-library/ only plus ledger and work log. Roadmap batch 2 / library batch 1: 12 full-size 1536×1024 opaque WebPs, new stages for sewer/foundry/tower (battle, mini, mid, final each), cumulative manifest, validator, README gallery and NOTES. Existing v04/v05 references untouched.
- All 13 fallback/board/legacy art paths checked against exact Git blob hashes at Claude source a35c8dd (local fixtures match). New 12 WebPs total 4,270,584 bytes, individually generated and mechanically converted q90; no composite upscaling. Each stage visually checked in native or contact-sheet view. Empty floor band roughly 34–42% (estimated per entry), not exactly 40% every scene; foundry heart is shallowest. Actual actor anchoring must be verified by Claude.
- Evidence: python art-source/biome-library/validate.py PASS: 6 theme kits; 12 source sheets; 12 entries (3 each battle, boss_mini, boss_mid, boss_final). All dimensions, opacity, paths, manifest frame rectangles and unique hashes checked. No runtime code/Pages changes.
- Next: Claude integrate art; ChatGPT delivers dependent tile-skins as stacked PR, preserving this manifest. No milestone approval claimed.
