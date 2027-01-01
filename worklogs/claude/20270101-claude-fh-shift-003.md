# 20270101-claude-fh-shift-003

- Change ID: 20270101-claude-fh-shift-003
- Date/time (timezone): 2027-01-01 UTC
- Actor / role: Claude, lead
- Fixed 18 strict-index (noUncheckedIndexedAccess) tsc errors in src/shift/engine (non-null assertions where the board data guarantees presence); no behaviour change.
- Evidence: tsc clean for src/shift; vitest src/shift 7/7.
