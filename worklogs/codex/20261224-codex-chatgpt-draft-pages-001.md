# 20261224-codex-chatgpt-draft-pages-001

- Change ID: 20261224-codex-chatgpt-draft-pages-001
- Date: 2026-12-24 UTC
- Owner: Codex with storage, offline and deployment QA agents
- Branch: `chatgpt-draft`, base `a683d49`
- Task: Make the playtest available at `/dungeon-architect/chatgpt-draft/` on GitHub Pages.

## Work performed

- Added an explicit `chatgpt-draft` build mode for the shared Pages origin. The draft has separate company saves, backups, settings, local stats, shift records, tab lock, service worker scope and cache names.
- Used the existing game and the previously reviewed playable branch as the source of the draft. The nested Pages build command is `npm run build -- --mode chatgpt-draft --base /dungeon-architect/chatgpt-draft/`.
- The production Pages root continues publishing from `gh-pages`. Keep the `chatgpt-draft/` directory during root site updates if this playtest should remain available.

## Verification

- Platform tests: 26 passed, including shared CacheStorage, nested navigation and first install under the parent worker.
- Vite SSR checked both modes against mixed localStorage data. Settings, session statistics, shift records, save revisions, backup management and writer locks stay in their channel.
- Anonymous Chromium at 390×844 opened the staged Pages route, entered a raid, rendered 558 px of board, rolled and persisted to the draft key.
- The accessibility smoke waits for lazy room screens before scanning or using their controls.
