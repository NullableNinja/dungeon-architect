# 20261226-claude-redesign-l3-004

- Change ID: 20261226-claude-redesign-l3-004
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 3 designer (gear and money)
- Task ID and branch: Redesign v2 Lane 3, orchestrator updates 1–3; branch claude/redesign-v2-lane3
- Base commit / target branch: bb2d9ee / claude/redesign-v2-lane3
- Scope / owned paths:
  - docs/proposals/redesign-v2/lane3/: all five rooms, shared/, README.md, DESIGN.md;
  - kit, LANGUAGE.md, ROOMS.md and AUDIT.md, refreshed unchanged from claude/redesign-v2 3637b58;
  - PROJECT_LEDGER.md and this log.
- Status: ready for the orchestrator's review

## Work performed
- Applied Tommy's merge map (LANGUAGE §2b), relayed by the orchestrator:
  - five currencies (Gold, Souls, Red Tape, Partners, Gems);
  - bones fold into gold: the Forge costs gold, Gear's HUD is gold only, Clear out is one Sell. Draft rate: 1 bone = 1 gold;
  - Intel and the vouchers dropped;
  - Item Audit is a Forge section;
  - the store entry row in the Treasury links to ../../shop/;
  - gem prices sit next to their earned way;
  - Board Meeting envelopes leave the HQ in-tray (live events);
  - Case Files become the Memo from the Board;
  - HQ tiles follow the merged set.
- The ladder (§3b), with draft numbers:
  - K.lock chips for the next gear grade and the level cap;
  - the K.softwall line on the Forge primary (shown in a "Soft wall" state).
- Partners are visible in the wallet (K.prestige block, +2% each; 20h Sell now +52 partners), linking to the HQ hub.
- Gems row: free sources and a weekly estimate (draft), then "Or buy more", with its primary opening the Treasury.
- Numbers use K.num (N10). Gear tiles use .k-tile-pow and the item file uses .k-hero--row.
- Slot icons replace the anvil for gear without library art.
- The draft grade table was chosen so the golden saves stay legal: 3h holds Rare items at D3.

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/lane3/tools/check.cjs <room>` for all rooms and states. No failures. Warnings, as noted: the word budget, C1 = 0 on read-only states, and no HUD on the ceremony states.
- The cross-room flow script:
  - Forge?from=hq back = HQ;
  - the gold stub opens the wallet on gold, with primary "Spend gold at the Forge";
  - the in-tray Go rows reach Gear and the Forge;
  - no page errors.

## Outstanding decisions / defects / handoff
- The economy designer's numbers will replace every "draft numbers" figure: the grade/cap table, the bones→gold rate, weekly gems and the soft-wall example.
- Tommy proposals: the five in lane3/README.md.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l3-004 -->`
