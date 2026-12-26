# 20261226-claude-redesign-l5-005

- Change ID: 20261226-claude-redesign-l5-005
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2 Lane 5 designer)
- Task ID and branch: Redesign v2 Lane 5, after the merge map (LANGUAGE §2b, kit 3637b58) · `claude/redesign-v2-lane5`
- Base commit / target branch: e6042e4 · hand-back to the Redesign v2 orchestrator
- Scope: docs only (`docs/proposals/redesign-v2/lane5/`). No `src/` or version change.
- Status: ready for review.

## Scope change (orchestrator updates 1–4, Tommy's merge map)
- Superseded, kept as reference (`superseded:` set, kit banner): `competitor-analysis`, `special-projects`, `divisions` (to the Endless Dungeon and PvP; Item Audit to the Forge), `board-meetings` (to the Memo; Nemesis to Endless).
- New rooms: `memo/` (Memo from the Board: today's three goals, the Board's envelope and directive, pages to claim; 7 states incl. the claim ceremony and the album-to-Bestiary state pending Tommy) and `moved/` ("Where did it go?", the one-sheet map for returning players).
- `onboarding/` rebuilt as the guide after Dungeon 1 (the D1 intro owns intro.b0–b11): quiet during D1, one-line self-teaching tips at each unlock, Ready for Dungeon N first, and the "What should I do next?" helper's order. `onboarding/TIPS.md`: 21 post-D1 tips (id, trigger from `engine/unlocks.ts`, room/surface, words).
- `handbook/`, `menu/`, `settings/`: merged names (Memo from the Board, Endless Dungeon, Bestiary, Where did it go?), the A–Z on §2 place names, a retired word routes to its new home, a "Do Not Disturb sign" row linking to `../../shop/`; kit shell classes (`k-titled`) replace the room-local ones.
- Audits added: `_audit/help-guide/` (a sub-agent's walk: first-play timeline, 17 confusions, Handbook question test, 75 screenshots) and `_audit/memo/` (live Daily Briefing and Case Files captures at 3 h, 8 h, 20 h).

## Evidence
- Headless Chromium over every state of the six live rooms: 0 console errors, 0 missing files; every before path resolves; kit checks pass on C5, HUD, C9, A11-1, A11-2.
- Real numbers: Briefing goals and rewards (5 gems each, Supply Crate for three, streak 1/2/5 days, day 7 +20 gems) and Case Files (Special Cases 15/15 → Legendary Chest; 189/231 on file) from the live 3 h/8 h/20 h saves.

## Open
- [Tommy]: the Case Files album may move to the Bestiary; Market Research has no reward once Intel retires; unlock memos retire in favour of one-line coach tips.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l5-005 -->`
