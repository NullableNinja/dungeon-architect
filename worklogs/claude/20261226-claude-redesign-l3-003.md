# 20261226-claude-redesign-l3-003

- Change ID: 20261226-claude-redesign-l3-003
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 3 designer (gear and money)
- Task ID and branch: Redesign v2 Lane 3 prototypes; branch claude/redesign-v2-lane3
- Base commit / target branch: lane3 tip after -002 / claude/redesign-v2-lane3 (no PR)
- Scope / owned paths:
  - docs/proposals/redesign-v2/lane3/: gear/, forge/, treasury/, hq-desk/, wallet/, shared/, tools/, README.md, AUDIT.md;
  - docs/proposals/redesign-v2/{kit,LANGUAGE.md,AUDIT.md,ROOMS.md}, as checked out unchanged from claude/redesign-v2 6ada89b so the prototypes resolve ../../kit;
  - PROJECT_LEDGER.md and this log.
- Status: ready for the orchestrator's review

## Work performed
- Five room prototypes from kit/template, following LANGUAGE.md:
  - the K.hud / K.titlebar / K.head / K.next / K.sheet chrome;
  - K.fmt numbers;
  - one tomato per screen;
  - fresh / 3h / 20h states plus each room's own states;
  - before/after against lane3/before/;
  - annotations, taps, perf and [Tommy] notes.
- shared/l3.js:
  - the money model (one job per resource);
  - the wallet sheet, shared by all five rooms' HUD stubs;
  - back-naming via ?from=hq.
- shared/l3-data.js: real numbers through the engine.
- New engine-measured findings (AUDIT E6–E7):
  - a power-safe Equip best gives +222,830 power at 20h (today +2,487);
  - at the cap every chest item costs a spare (×10: 20 paid, 9 kept, 20 sold).
- Kit workaround in shared/l3.css: the hidden .ds-toast intercepts taps on the HUD stubs. Reported to the orchestrator.

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/lane3/tools/check.cjs <room>` (file://, every state; prints the kit's live checks).
  - Failures: none.
  - Warnings, all noted in the annotations:
    - the word budget (every room);
    - C1 = 0 on the locked-wallet, one-item Forge and search states.
  - 20h DOM: wallet 199, gear 481, forge 229, treasury 138 (ceremony ×10: 90), hq-desk 194. All within budget.
- `node docs/proposals/redesign-v2/lane3/tools/proto-perf.cjs <room> 20h`: longest task at 4× CPU, gear 50 ms, the others 0 (none over 50 ms).
- Data: copy tools/extract-data.test.ts.txt to tests/tmp-l3/extract.test.ts, then `npx vitest run tests/tmp-l3/extract.test.ts`: 1 passed. The temporary test is not committed.
- Cross-room flow script:
  - Forge?from=hq back = "HQ";
  - the bones stub opens the wallet on bones;
  - the in-tray Go rows link to gear?from=hq#receipt and forge?from=hq#20h;
  - no page errors.
- Not done: physical device, screen reader or contrast tooling. The static pages are not React, so their perf is a DOM and image budget.

## Outstanding decisions / defects / handoff
- Tommy: the six proposals in lane3/README.md.
- Orchestrator:
  - the kit toast bug;
  - kit live checks keep a stale sheet scope after a state switch;
  - a glossary row for "Free-hire pass";
  - lane 4 embeds .hq-tray.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l3-003 -->`
