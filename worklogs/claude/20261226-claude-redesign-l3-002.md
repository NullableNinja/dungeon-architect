# 20261226-claude-redesign-l3-002

- Change ID: 20261226-claude-redesign-l3-002
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 3 designer (gear and money)
- Task ID and branch: Redesign v2 Lane 3 design spec; branch claude/redesign-v2-lane3
- Base commit / target branch: 2b45af5 / claude/redesign-v2-lane3
- Scope / owned paths: docs/proposals/redesign-v2/lane3/ (DESIGN.md, AUDIT.md engine findings, tools/), PROJECT_LEDGER.md, this log
- Status: draft; the prototypes still wait for the orchestrator's kit

## Work performed
- DESIGN.md:
  - the money model: one job per resource, grouped as Everyday / Room money / Passes / Raid tokens;
  - per-room screen specs for the wallet, Gear, the Forge, the Treasury and the HQ desk;
  - performance targets;
  - rule proposals marked for Tommy.
- AUDIT.md §1 "Engine-measured", E1–E5:
  - Auto-equip lowers three monsters' PWR (net +2,487 over 7);
  - the unworn Mythic bow would add +6,191 PWR on Bramble;
  - Forge Max is +0.3% crew PWR at 20h;
  - the next overflow sale is the Mop of Malice;
  - the hidden balances.
- tools/l3-data.json:
  - real numbers for the prototypes, from fresh, 3h and 20h through the engine;
  - extract-data.test.ts.txt reproduces it.

## Evidence & reproducible steps
- Copy tools/extract-data.test.ts.txt to tests/tmp-l3/extract.test.ts, then run `npx vitest run tests/tmp-l3/extract.test.ts`: 1 passed. It writes JSON to the scratchpad path in the file. The temporary test is not committed.
- Engine functions used: decodeSave, autoEquip, planForge, applyForge, equip, grantItem, chestPrice, bulkCandidates, monsterPower, inTray, totalTakings, talentCost.

## Outstanding decisions / defects / handoff
- Tommy proposals:
  - Auto-equip vs PWR (E1);
  - a loading dock;
  - a gold floor for Optimise;
  - contracts to the Tavern;
  - "free-hire pass";
  - no "+" on HUD coins.
- Next: build the prototypes on the kit as soon as claude/redesign-v2 lands.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l3-002 -->`
