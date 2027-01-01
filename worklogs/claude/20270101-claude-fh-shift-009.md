# 20270101-claude-fh-shift-009

- Change ID: 20270101-claude-fh-shift-009
- Date/time (timezone): 2027-01-01 UTC
- Actor / role: Claude, lead (integration)
- Cherry-picked S2 f37be4121 (fork tags and gate plate inside the view; skirmish from StageBattle).
- Raids play on the board: Board gets skirmish={stagePlan.stage}; onDone(skirmish) applies the fight; 9 s / speed safety net. Invasions keep the full-screen battle stage (Continue, or auto-continue under Auto). The slot shows a one-line raid note; controls stay visible during a raid.
- Evidence: tsc clean (src/shift); vitest src/shift 48 passed, 1 skipped; shift e2e 9/9 at 320/390/430; manual walk at 390x844 on dist-shift: fork tags inside the view, raid on the board, invasion on the stage, no overflow, no console errors.
