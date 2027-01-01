# 20270101-claude-fh-shift-011

- Change ID: 20270101-claude-fh-shift-011
- Date/time (timezone): 2027-01-01 UTC
- Actor / role: Claude, lead (integration)
- Cherry-picked K1 d86f35ebb (a11y: one live line, focus per phase, keyboard e2e, report contrast fix) and S2 a01532684 (no gate plate after the last invasion). Board.tsx conflict resolved keeping S2 lap note and K1 single live region (lap note and fork banner are no longer live).
- The report takes the screen (board and crew strip hide on the report, as in an invasion).
- Evidence: tsc clean; vitest src/shift + src/expedition 79 passed, 2 skipped; shift e2e 15/15 at 320/390/430 (one-shift, acceptance, pages, keyboard with reduced motion and axe).
