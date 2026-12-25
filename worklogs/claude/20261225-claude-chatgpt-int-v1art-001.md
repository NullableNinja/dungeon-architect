# 20261225-claude-chatgpt-int-v1art-001 — doc 48 v1.0 art processed; incidents, the complaint, Case Files and the special rooms wired

- Change ID: 20261225-claude-chatgpt-int-v1art-001
- Date: 2026-12-25 UTC. Actor: Claude (integration sub-agent). Branch `chatgpt-int`; not pushed.
- Task: queue item 10 after merging #40 (base 6af5b2b; scope `art-source/v1-library/**` incl. the doc 52 Nemesis trophy and stamp, ledger, Codex logs; validator PASS: 23 WebPs, 39 ids).

## Changes
- `tools/process-v05-art.py`: new `v1_library` step -> `v1/<id>.webp` (39 files) at the runtime sizes of what they replace: binder 640×960 q82, frames 384×576, stamps 384×192, icons and kit cells 128, tabs 384×128, seating chart 768×192, mugshot wall 256 (tile), thread 256×32, trophy 384, letterhead 1024×256.
- `ui/art05.tsx`: `v1ArtUrl`; `caseFilesArtUrl` (binder page, story and champion frames, CASE CLOSED stamp from doc 48, the rest from the company library); `FranchiseTileIcon` draws the B1 room chit with the CSS icon as fallback.
- `ui/CaseFiles.tsx`: the binder's default art lookup is `caseFilesArtUrl`.
- `ui/BattleControls.tsx` + `ui/events/eventCards.ts` + `ui/events/EventLayer.tsx`: each Workplace Incident shows its B5 emblem (new `incident` EventIcon with the old stand-in as fallback); the intro's Red Tape complaint button shows B6.
- Tests: `v09-decisions` and `v08-franchise-ui` now expect the doc 48 art (3 expectations moved; the code-drawn fallback test is unchanged).

## Processed, not wired yet (each needs layout work in older sheets or screens)
- A3 promotion letterhead (`.v1-letter`), A4 stamps OFFER / PASSED / SEATED / VACANT / UNSEATED (RewardReveal, Directors) and the doc 52 NEMESIS DEFEATED stamp, A5 seating chart (Directors header), A6 division tabs (Divisions switcher), A7 mugshot wall (Case Files windows), A8 photo kit (polaroids), B2 permit emblem, B3 synergy thread and pin, B4 Remodel emblem, the Nemesis trophy.

## Evidence
- tsc 0; v07-meta-ui, v08-franchise-ui, v09-decisions, v1-polish, v10-battle-controls: 108 passed; processor: 39 encoded, 0 removed.
