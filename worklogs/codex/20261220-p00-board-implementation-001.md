# Board-first prototype implementation
- Change ID: 20261220-p00-board-implementation-001
- Date: 2026-12-20 (America/Chicago); owner: Codex.
- Source isolated from PR #4: deterministic board roll, 12 tile clockwise ring, explicit mandatory encounters and supply fallback; original combat, economy, layout, events and legacy mode retained. New v2 board-mode local journal key, existing v1 key untouched.
- Original AI-generated papercraft atlas, 1024×1024 WebP (131.47 KB), integrated as prototype illustrations rather than background mockup. Die pips, pawn stepping, current-room display, illustrated room choices and inspector. Reduced motion supported.
- Evidence: npm run build exit 0 (TypeScript and Vite); five Vitest files, 115/115 pass, including 111 regression tests plus four board tests. 100 simulated seed runs verify exact landing, legal offer, checkpoint, wrap, all faces/spaces, loot once, journal replay, terminal outcomes, and storage isolation; no claim of balanced difficulty or fun. Browser verification pending. No original P00 rule/content values modified, beyond board-mode selection and supply cache.
- Next: deploy build artifact to existing gh-pages as specifically requested, verify actual live interactions, record owner feedback and remaining QA. No main merge.
