# 20261225-claude-chatgpt-int-share-002 — the share card draws only where OffscreenCanvas exists

- Change ID: 20261225-claude-chatgpt-int-share-002
- Date: 2026-12-25 UTC. Actor: Claude (integration sub-agent). Branch `chatgpt-int`; not pushed.
- The full vitest run (133 files passed, 2027 tests, 76 skipped) logged jsdom's "getContext not implemented" from the Remodel share card's canvas probe. `useShareCard` now skips drawing where `OffscreenCanvas` is undefined (jsdom, browsers older than Safari 16.4); the button stays hidden there and the code-only share remains.
