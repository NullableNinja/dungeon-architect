# 20270101-claude-fh-shift-008

- Change ID: 20270101-claude-fh-shift-008
- Date/time (timezone): 2027-01-01 UTC
- Actor / role: Claude, lead (integration)
- Cherry-picked S2 cdb44a289 (optional board callbacks) and K1 f06d11706 (/shift/ hosting: relative base, own icon, docs/101, pages e2e).
- pages e2e taps the board tag (data-choice) now that ForkPanel is gone.
- Lead release script (scratchpad release-fast.sh) now keeps gh-pages shift/ across live releases, as it keeps preview/ and demo/.
- Evidence: vitest src/shift 46 passed, 1 skipped; shift e2e one-shift + acceptance 6/6 and pages 3/3 at 320/390/430.
