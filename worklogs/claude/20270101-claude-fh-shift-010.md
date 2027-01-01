# 20270101-claude-fh-shift-010

- Change ID: 20270101-claude-fh-shift-010
- Date/time (timezone): 2027-01-01 UTC
- Actor / role: Claude, lead (integration)
- Cherry-picked H1 2b29046c (M2 groundwork: src/expedition engine, docs/100, sim:expedition) and K1 6618aa7ab (dist-shift carries only the art it can show: 61 MB to 6.3 MB; size and placeholder guards in the pages e2e).
- Engine exports RAIDERS and TEMP_POOL; the art test imports them instead of copying, so a new raider or recruit is covered.
- Evidence: tsc clean; vitest src/shift + src/expedition 66 passed, 2 skipped (opt-in sims); shift e2e 12/12 at 320/390/430; dist-shift 6.3 MB.
