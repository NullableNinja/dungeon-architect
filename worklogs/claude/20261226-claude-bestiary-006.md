# 20261226-claude-bestiary-006

- Change ID: 20261226-claude-bestiary-006
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Bestiary + story designer
- Task ID and branch: Bestiary gem sizing after the economy reply · claude/bestiary-story
- Base commit / target branch: b03c7c0 / claude/bestiary-story
- Scope / owned paths: docs/proposals/bestiary/bestiary.json (page gems, expectedBy, totals), docs/proposals/bestiary/tools/bestiary.template.html (one note), the rebuilt prototype and shots, docs/75 §5, §10, §12, PROJECT_LEDGER.md, this log
- Status: done; amounts sized with both money designers, pending Tommy

## Work performed
- The economy designer measured cycle one (D1 to D13) at about 11 to 14 h of active play: about 2 weeks at 1 h a day, 5 to 6 weeks at 20 min a day. That is short of monetization's 15-week condition for 610, so the new one-off gems were trimmed to 400. The early pages are unchanged; the middle and late pages took the cut.
  - Day One 10, Ground Floor 20, Mezzanine 25, Middle Management 30, Corner Offices 30, Top Floor 30.
  - Grade pages 15, 20, 25, 30, 0.
  - Repeat Offenders 25.
  - The Board 25 and 40; Site Reports 15 and 20.
  - Complete Records 40.
- Added the Economy v2 crew-grade unlocks to the grade pages: uncommon D3, rare D5, epic D7, legendary D9, mythic D11.
- At the 20 h save, the claimable new gems drop from 110 to 85.

## Evidence & reproducible steps
- `validate.py` PASS (400 new gems; the page sum matches the totals).
- review.cjs: 0 fails, 0 banned, 0 errors on both rooms (its review.json and review.md not committed).

## Outstanding decisions / defects / handoff
- Tommy: doc 75 §12 (amounts now 400) and doc 76 §8.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-bestiary-006 -->`
