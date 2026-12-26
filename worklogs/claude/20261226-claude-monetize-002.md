# 20261226-claude-monetize-002

- Change ID: 20261226-claude-monetize-002
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (monetization and platform planner, for the lead)
- Task ID and branch: doc 73 post-launch sections + shop prototype update · `claude/monetization`
- Base commit / target branch: 20261226-claude-monetize-001 · hand-back to the lead; no PR
- Scope / owned paths: `docs/73_MONETIZATION_AND_PLATFORM.md`, `docs/proposals/redesign-v2/shop/index.html`, the kit + LANGUAGE.md + ROOMS.md refreshed from `origin/claude/redesign-v2` 68194f5 (byte-identical, without `kit/before/`), PROJECT_LEDGER.md, this log
- Status: ready for Tommy's decisions (doc 73 §0, now T1–T19)

## Work performed
- The lead relayed Tommy's approved post-launch list. Added doc 73 §11–§19: season pass (free Staff Track, $7.99 Executive Track, tied to the live-events seasons), push notifications (local first, opt-in, 2 a day cap), cloud save and accounts, opt-in analytics on our own backend, remote config with version stamping for deterministic replays, crash reporting (Sentry) and a low-end Android test plan, localization readiness with an audit, soft launch (Android, Canada + Philippines, metrics and go/no-go), post-launch effort and costs. Added T13–T19 to §0.
- Localization audit (script over `src/v04`, strings with at least two words): content JSON ~4,750 strings / ~37,400 words; ui ~2,450 / ~13,000 in 145 files; engine ~1,730 / ~9,500 in 79 files; share ~60 words. ~37% of text (~22,500 words) is outside `src/v04/content`.
- The orchestrator asked for its newer kit (LANGUAGE §2b, §6 "tacky"). The prototype now uses paper buttons for gem prices instead of mustard fills, shows the earned route next to each gem price, confirms spends with one primary, uses a quiet balance card, and adds a season pass row and sheet.

## Evidence & reproducible steps
- Playwright (preinstalled Chromium, 1280×1000) over all five states plus the ad-free, away → ad → ceremony, pack, wallet and season sheets: 0 page errors. Kit live checks (390×844): C1 1 pass, C5 2 pass, HUD pass, C9 ≤ 1 pass, C7 0 pass, targets pass, text 12 px pass, DOM 424–438 pass, images 76–95 KB pass; words about 113 against 80 (warning, noted in the prototype).
- No source, package.json or gh-pages change. No external service contacted.

## Risks / follow-ups
- The season pass's free-track gems count inside the ~50 a week target, so event milestones pay less (doc 70 and doc 72 to settle).
- The Bestiary designer's 610 earned gems were answered separately (see the ledger entry).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-monetize-002 -->`
