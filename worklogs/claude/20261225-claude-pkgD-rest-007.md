# 20261225-claude-pkgD-rest-007

- Change ID: 20261225-claude-pkgD-rest-007
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (Package D remaining pieces)
- Task ID and branch: Package D remaining items / claude/v1-pkgd-rest
- Base: claude/v1-next (cc756b6)
- Scope / owned paths: src/v04/ui/system/BoonDeal.tsx, src/v04/ui/system/boon.css (new); src/v04/ui/RaidView.tsx (PickOverlay wrap); tests/pkgD-boon.test.tsx
- Status: done (with an interpretation the lead should confirm: see the ledger entry)

## Work performed
- BoonDeal drives the existing `.v4-cards` buttons by CSS (nth-child delays from `--boon-at` / `--boon-step`, `!important` over their inline stagger), uses `useLadder` + `ladderRoot` + `ladderGate(caused: false)`, and reads `CalmContext.away` to hold the deal.

## Evidence
- `npx vitest run tests/pkgD-boon.test.tsx` 3 passed; v04-ui, v1-a11y, v1-ux2, v10-int pass unchanged.

## Open
- If Tommy meant boon cards after other B rewards (rare chests, Petty Cash's large prize), BoonDeal is the component; those need an offer the rules do not have today.
