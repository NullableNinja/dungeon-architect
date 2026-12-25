# 20261225-claude-chatgpt-int-gates-001 — gates on the merged chatgpt-int (8d2d865 + the ChatGPT backlog)

- Change ID: 20261225-claude-chatgpt-int-gates-001
- Date: 2026-12-25 UTC. Actor: Claude (integration sub-agent). Branch `chatgpt-int` at 140dc09 + this record; not pushed.
- `npx tsc --noEmit`: 0.
- `npx vitest run --maxWorkers=2`: 143 files passed, 12 skipped; 2105 tests passed, 77 skipped.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54 passed.
- `npm run build`: OK. dist 46,099,036 -> 50,264,518 bytes (+4.17 MB of art: Town, 276 more board-kit pieces, CA-1, doc 48, doc 60 extras) against 8d2d865; entry chunk 1,564,913 -> 1,672,793 bytes (+108 KB: artLibrary metadata for town/boardKit/competitor/v1, the URL table, the copy pass's content).
- Every `art-source/*/validate.py` PASS (16; board-library 15 kits / 479 ids; biome-library 240 stage variants); `python3 -I tests/test_art_processor.py` OK; `bake-paper-outline.py --check` 614/614; competitor copy checker PASS 224.
- e2e (local config importing `tests/e2e/playwright.config.mjs`, `vite preview --port 4827`, `/opt/pw-browsers/chromium`, `--retries=1 --trace off`): 73 passed, 1 skipped, 0 flaky (8.2 min).
- Screenshots (Chromium, 390 × 844, DSF 3): the session scratchpad `chatgpt-int/` (Town street, Forge lit, a later frame, Uptown; Undertow walk with CA-1 day icons; QA triage probes).
