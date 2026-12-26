# 20261226-claude-redesign-l3-007

- Change ID: 20261226-claude-redesign-l3-007
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 3 designer (gear and money)
- Task ID and branch: Redesign v2 Lane 3, re-skin to Tommy's mock-ups; branch claude/redesign-v2-lane3
- Base commit / target branch: 3888a0c / claude/redesign-v2-lane3
- Scope / owned paths:
  - docs/proposals/redesign-v2/lane3/: gear, forge, treasury, shared, tools;
  - kit, reference and LANGUAGE.md, refreshed unchanged from claude/redesign-v2 2d79bd7;
  - PROJECT_LEDGER.md and this log.
- Status: ready for the orchestrator's gallery

## Work performed
- Gear is rebuilt to reference/tommy-chatgpt-gear.png:
  - the title bar, then K.tabs (Inventory / Forge / Treasury);
  - the .k-toolrow ("200 / 200 · Full", the outlined Equip best +223K, and "…");
  - chips All / Weapon / Armor / Trinket / Rarity ▾;
  - a 4-up K.itemTile grid with real gear art and the wearer portraits;
  - K.detail for the selected item. For the bow: Mythic · Lv 21 · In storage; ATK +99 → +102 and SPD +69 → +71 from the engine's itemStats at Lv 22; Affix +20 SPD; one deep-red Upgrade · 81 gold (the mock's 37 bones + 44 gold, folded); and the outlined Equip on Bramble +6,191 power.
- Forge and Treasury are the same three-tab room: titled "Gear" with K.tabs. Treasury chest cards get gold frames, and Open is outlined.
- The In-tray and the wallet pick up the kit's §25 skin.
- Wallet: removed the word "bones" from the gold note (a review.cjs banned word).
- Data: next-level stats (itemStats at level + 1), upgrade costs and affixes are added to the spare and worn items in l3-data.js.

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/kit/tools/review.cjs`: lane3 forge, gear, hq-desk, treasury and wallet all at fails 0, banned 0, errors 0. The review.json/md outputs are not committed.
- `node docs/proposals/redesign-v2/lane3/tools/check.cjs gear`: no failures in any state.
- Extraction rerun: copy tools/extract-data.test.ts.txt to tests/tmp-l3/extract.test.ts, then `npx vitest run tests/tmp-l3/extract.test.ts`: 1 passed. The temporary test was removed.

## Outstanding decisions / defects / handoff
- [Tommy]: the art's baked white edge (LANGUAGE §6b) is out of lane scope.
- The draft numbers wait for the economy designer.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l3-007 -->`
