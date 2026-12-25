# 20261225-claude-chatgpt-int-extras-001 — doc 60 extras through the processor; supervisor busts on Branch Offices rows

- Change ID: 20261225-claude-chatgpt-int-extras-001
- Date: 2026-12-25 UTC. Actor: Claude (integration sub-agent). Branch `chatgpt-int`; not pushed.
- Task: queue item 20 (doc 60 §1) after merging #71 (base 6a32b1c; scope: `art-source/ui-kit/` manifest, validator and `redesign/`, the 23 named `src/v04/art/v05/ui/` files, ledger, Codex logs; ui-kit validator PASS with 23 redesign pairs).

## Changes
- `tools/process-v05-art.py`: the ui-kit step copies the manifest's `redesign` entries byte for byte (`Writer.copy`), so the processor keeps them (it would otherwise remove them as stale) and the validator's "runtime equals master" check holds. Ids listed in `artLibrary.json` `ui.redesign`.
- `src/v04/ui/art05.tsx`: `supervisorPortraitUrl` falls back to `ui/bust-supervisor-<theme>` for the six original themes (doc 57's `directors/supervisor_<theme>` for the seven new ones).
- `src/v04/ui/empire/BranchOffices.tsx`: a row's art is its supervisor's bust once it has one (supervised or interim); the board's paper while unsupervised. This was the only obvious stand-in.
- New `tests/redesign-extras-wiring.test.ts` (2).

## Processed, not wired (no screen yet)
- Class glyphs `class-<class>`: Package A's raid party strip does not exist yet (no stand-in to swap).
- Tickets `ticket-board_approval`, `ticket-overtime` (Package A special projects, endless mode), rank badges `rank-regional_office|divisional_hq|flagship` (performance stars), star chest `chest-star_closed|open` (star rewards), `raider-hostile_takeover` (uber boss; left-facing, unbaked until a screen draws it), `cert-dividend` (Silent Partners draws no certificate today).

## Evidence
- tsc 0; `tests/redesign-extras-wiring.test.ts` + `tests/pkgc-empire.test.tsx` 15 passed; ui-kit validator PASS; processor run: 0 removed.
