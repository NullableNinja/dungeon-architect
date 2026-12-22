# 20261222-claude-v04-integrate-art-001

- Change ID: 20261222-claude-v04-integrate-art-001
- Date/time (timezone): 2026-12-22 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: v0.4 content/art integration (DEC-037); claude/v04-integrate-content (merges codex/v04-content-art)
- Status: verified (tests, build, browser)

## Work performed
- Merged ChatGPT's six JSON catalogs and 30 source images; processed art into runtime WebPs with tools/process-v04-art.py; added scene banners and resized the battle stage for the new art.

## Evidence & reproducible steps
- `python3 -I tools/process-v04-art.py` → 113 runtime images. `npm test` → 268/268. `npm run build` OK. Playwright 390x844: battle, card pick, crew, company, blacksmith, tavern render with the new art; no page errors.

## Outstanding decisions / defects / handoff
- ChatGPT's card values are provisional (within prescribed ranges); pacing test still passes. Saves from the placeholder build hold placeholder gear ids, which fall back to a same-slot item.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v04-integrate-art-001 -->`
