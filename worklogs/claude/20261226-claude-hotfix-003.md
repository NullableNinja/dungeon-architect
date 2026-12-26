# 20261226-claude-hotfix-003

- Change ID: 20261226-claude-hotfix-003
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, hotfix engineer (sent by the lead developer)
- Task ID and branch: v0.31 hotfix bug 3 → claude/hotfix-v031
- Base commit / target branch: 1eacc80 / claude/hotfix-v031
- Scope / owned paths: src/v04/engine/boardMeeting.ts, src/v04/ui/hq/HqDesk.tsx, src/v04/ui/hq/inTray.ts, src/v04/ui/V04App.tsx, tests/hotfix-v031.test.tsx, PROJECT_LEDGER.md, this log
- Status: done

## Cause
- `openEnvelope` moves the envelope off the desk (`held - 1`) and puts its directives in `offer`, where they wait for `chooseDirective`. The engine and the save were right: `offer` survives `repairBoardMeeting`, and the drawer shows the letter. But the HQ tile, the in-tray and the Company badge all counted only `envelopesHeld` (= `held`). An opened, unanswered letter therefore read "0 envelopes" and dropped out of the tray, before and after a reload.

## Fix
- boardMeeting.ts: `letterAwaiting(c, now)` (an open `offer`) and `envelopesPending` (held + the open letter). No rule change.
- inTray.ts: while a letter is open, a row "Board Meeting: a letter awaiting your answer" (Open → HQ › Company › Board Meeting), ahead of the sealed-envelope row, which still shows when another envelope has arrived.
- HqDesk.tsx: the Board Meeting tile reads "1 · letter awaiting your answer" (note "+N sealed" when more wait) until a directive is chosen or all are declined; then it reads raids left or envelopes as before.
- V04App.tsx: the Company badge counts `envelopesPending`, so it matches the tray.
- The Town boardroom already draws the open envelope (frame 2) when none is sealed; unchanged.

## Evidence & reproducible steps
- tests/hotfix-v031.test.tsx "hotfix-003": Dungeon 3 cleared, envelope opened. The tile and tray show the letter, also after decodeSave(encodeSave()). chooseDirective(0) or (null) clears it. With a second envelope sealed behind it, both rows show, and the rendered HqDesk tile and tray carry the letter. All 4 failed before ("0 envelopes"; no tray row); all pass after.
- v1-hq-desk, vera22 in-tray, v1-town, v1-special, v10-navigation: pass. tsc 0.
