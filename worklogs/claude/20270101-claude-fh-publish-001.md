# 20270101-claude-fh-publish-001

- Change ID: 20270101-claude-fh-publish-001
- Date/time (timezone): 2027-01-01 UTC
- Actor / role: Claude, lead
- Published the four-mode M1 Defense shift preview to gh-pages shift/ from claude/fh-shift f102d9ff (dist-shift, 6.3 MB, 362 files). Tommy approved the isolated /shift/ path (docs/99 decision 6).
- Only shift/ (plus this ledger entry and work log) is staged; the live game v0.36.13 files, service worker and manifest are untouched.
- Evidence: on fh-shift f102d9ff: vitest src/shift+src/expedition 74 passed, 2 skipped; shift e2e 12/12 at 320/390/430 (one-shift, acceptance, pages incl. live-worker never caches /shift/).
