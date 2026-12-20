# P00 GitHub Pages artifact snapshot

- Change ID: 20261220-p00-pages-artifact-001
- Date: 2026-12-20 America/Chicago
- Actor: ChatGPT/Codex, at Tommy's explicit request for online playtesting.
- Source: PR #4 head 0e33834e4dc4aece3fd86d6e72b25048d520d4a8, exact source tree 0b55f4aa1ae8136ec58b426c852f70ace80f6eb1. Dedicated gh-pages branch only. Main and source branches remain intact. No changes to gameplay logic or existing assets. Static compiled JS/CSS at root-relative paths via Vite base './'; HTML title identifies P00 playtest, nojekyll marker and build provenance provided. Full source retained in PR #4 and branch ancestor; deployed source snapshot contains compiled app plus public reference docs/ledger/work logs, not build project sources.
- Receipts: npm run build and npm test (111/111, 4 files), git diff --check, local project-path HTTP smoke; Vite JS index-RuTIt02s.js 283150 B and CSS index-DB9qaK1v.css 20735 B. Existing lockfile dependencies reused from tested worktree; clean install not re-proven. Hosting settings and live browser check pending. Limit: no balance, full mobile QA or production release claim.
- Next: activate Pages from gh-pages root, verify live assets and interaction, update source ledger with receipt; Tommy playtests.
