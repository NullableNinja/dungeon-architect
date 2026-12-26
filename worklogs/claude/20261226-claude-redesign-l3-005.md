# 20261226-claude-redesign-l3-005

- Change ID: 20261226-claude-redesign-l3-005
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 3 designer (gear and money)
- Task ID and branch: Redesign v2 Lane 3, review round 1 and Sponsored memo placements; branch claude/redesign-v2-lane3
- Base commit / target branch: 9484a50 / claude/redesign-v2-lane3
- Scope / owned paths:
  - docs/proposals/redesign-v2/lane3/: hq-desk, wallet, forge, shared, README;
  - kit, LANGUAGE.md, ROOMS.md and AUDIT.md, refreshed unchanged from claude/redesign-v2 f53e656;
  - PROJECT_LEDGER.md and this log.
- Status: ready for review round 2

## Work performed
- Round-1 items 1, 2 and 4 were already met in -004: five currencies, bones in gold, Partners, Gems → Treasury, the Memo from the Board, Item Audit in the Forge.
- hq-desk is now only the In-tray and away sheets, over a placeholder for Lane 4's Company HQ:
  - removed: the search, the departments grid and the HQ head;
  - kept: the rows, "Claim all free · N" and the receipt.
- New away sheet (F-10):
  - one Collect primary, one line instead of the taper paragraph, and the "Collect & …" buttons dropped;
  - the opt-in "Sponsored memo · double it" ("Optional · 3 of 3 left today"), linking to shop/;
  - an ad-free state that is already doubled, with no button.
- Wallet Gems row: "Sponsored memo · +5 gems", once a day, linking to shop/.
- Forge: the bulk segment reads ×1 / ×10 / Max, with the total on the primary. The Forge has no timers, so it gets no Sponsored memo.
- Item Audit unlock checked against the engine: unlocks.ts:126 is item_level 100, i.e. "Opens with a Lv 100 item". The Forge copy matches. The ladder's draft cap puts Lv 100 at Dungeon 7.
- Removed the local toast workaround, since the kit is fixed at 6ff66eb.

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/lane3/tools/check.cjs hq-desk|wallet|forge|gear`: no failures. C1 = 0 on hq-desk fresh and all-caught-up, where the dock holds a Next card or the caught-up card.
- hq-desk 20h: 217 DOM nodes, 100 KB of images.

## Outstanding decisions / defects / handoff
- The draft numbers wait for the economy designer.
- Lane 4 opens #hq-tray from its In-tray row.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l3-005 -->`
