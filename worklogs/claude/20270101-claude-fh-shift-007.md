# 20270101-claude-fh-shift-007

- Change ID: 20270101-claude-fh-shift-007
- Date/time (timezone): 2027-01-01 UTC
- Actor / role: Claude, lead (integration)
- Cherry-picked S2 46f2bf313 (the board scene), plus H1 fb7871ed (sim report), K1 9b20d170a (prep on production HP), S5 025d2923 (camp card quotes the offer's recruit).
- Wired S2's Board into the shell in place of the placeholder BoardView and ForkPanel:
  - the board's A/B tags are the fork choice; the slot shows a one-line hint;
  - a landing resolves on the board's onDone('move') (after its die and hops), with an 8 s safety net (resolve only applies to a landed phase);
  - the board takes about half the screen (clamp 320 px .. 52dvh .. 560 px).
- e2e selectors follow: data-choice replaces data-branch.
- Raids still play on S5's stage until S2 maps StageBattle into the on-board skirmish (lead decision: routine raids on the board, invasions on the stage).
- Evidence: tsc clean (src/shift); vitest src/shift 46 passed, 1 skipped; shift e2e one-shift + acceptance at 320/390/430 6/6; manual walk at 390x844 on dist-shift: prep, fork (both landings framed with A/B tags), offer, raid, report; scrollWidth 390; no console errors.
- Open for S2: at 390 the fork tags and the gate plate clip at the view's edges; keep tags inside the view.
