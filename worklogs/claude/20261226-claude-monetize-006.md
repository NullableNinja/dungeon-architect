# 20261226-claude-monetize-006

- Change ID: 20261226-claude-monetize-006
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (monetization and platform planner, for the lead)
- Task ID and branch: season pass matched to the live-events season · `claude/monetization`
- Base commit / target branch: 50c2b57 (monetize-005) · final hand-back to the lead; no PR
- Scope / owned paths: `docs/73_MONETIZATION_AND_PLATFORM.md`, `docs/proposals/redesign-v2/shop/index.html`, PROJECT_LEDGER.md, this log
- Status: ready for Tommy's decisions (doc 73 §0, T1–T19)

## Work performed
- The live-events designer sent doc 72 §8 (claude/live-events @ 39014c8). Seasons run 7 weeks: 4 headlines, 2 encores, the All-Hands finale. Season 1 is 28 Dec – 14 Feb. Each week has a 30-step track of 12,000 event points. Track gems are 10 a week, album pages 4 a season, and an event roll is one Raffle Ticket (odds 62/28/8.5/1.5%). The calendar is seeded and offline by default, and the seasons table is shared.
- Doc 73 §11 is matched to that. Tiers cost 100 Merit (3,000 for 30) and each claimed step pays 40 Merit. A 3-session or two-day player reaches tier 30 in week 5, a daily player in week 3 and a weekend player in week 6, with double Merit while below the 6-tiers-a-week pace. The pass pays no gold, and its Expedites must fit doc 72's 2–4 point gold headroom.
- §1.4 earn table updated: event 10 a week, album ~17 a week, Payroll Track ~14 a week, so ~56 a week from play and ~91 with ads. §1.5 and §2.1: an event roll is a Raffle Ticket, and the ad placement is on the Shredder and Party Floor screens only. §4.2 and §11.2 key season_entitlements on the shared seasons table. §15: the seeded calendar stays offline-deterministic, and remote config only overrides it. The prototype's season sheet now says Merit comes from the weekly event track.

## Evidence & reproducible steps
- Merit arithmetic: 15 × 40 = 600 a week, so 3,000 is reached at week 5. 30 × 40 = 1,200, so week 3. 320 + 640n ≥ 3,000 gives n ≥ 4.2, so week 6.
- Playwright season-sheet walk: 0 page errors. Doc 72's text was not read here; its numbers come from its designer's message.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-monetize-006 -->`
