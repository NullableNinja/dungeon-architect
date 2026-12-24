# Publish the Dungeon Architect mobile draft

- Change ID: 20261224-codex-chatgpt-draft-publish-001
- Date: 2026-12-24 UTC
- Owner: Codex
- Branch: `gh-pages`, from `db8b675`
- Task: Publish the requested playtest at `/dungeon-architect/chatgpt-draft/`.

## Build

- Source: `chatgpt-draft` at `ed0829ce4c5f2536394e40b348e6d11c4aa8e1fa`, [draft PR #39](https://github.com/NullableNinja/dungeon-architect/pull/39).
- `npm run build -- --mode chatgpt-draft --base /dungeon-architect/chatgpt-draft/`
- Added only the built playtest subtree and this publication record. The production HTML, scripts, metadata, manifest, service worker and assets retain the previous deployment's bytes. Existing ledger bytes were preserved as an exact prefix.

## Verification

- Served both builds on a single staging origin. Tested a populated production save plus a new draft save in simultaneous Chromium tabs. The caches, settings and writer locks stayed separate. The draft accepted a raid roll, held its place after reload and opened offline. Both root and nested workers held their own scope.
- Public check follows the Pages build. To keep the playtest available through future production publishes, retain the `chatgpt-draft/` directory.
