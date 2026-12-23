# 20261224-claude-audit-dana-001

- Change ID: 20261224-claude-audit-dana-001
- Date/time (timezone): 2026-12-23 UTC (overnight audit batch, dated 2026-12-24)
- Actor / role: Claude sub-agent, "Dana" persona (mobile gamer and first-impression critic, fresh eyes), overnight audit
- Task ID and branch: overnight game audit (Tommy: fun, X factor, several perspectives); worktree branch `worktree-agent-a6922b13be5d6a3a6`, reset to `origin/claude/focused-ptolemy-0g8hln`
- Base commit: 5a0151d (package version 0.9.1)
- Status: see ledger entry

## Work performed
- Played a fresh company from zero as a new player before reading any docs, code or audits. The session lasted about 63 minutes: Dungeon 1 cleared, then stuck at the Dungeon 2 raid 3–4 wall. Autopilot and speed were used where a real player would reach for them.
- Sampled the golden saves 3h, 8h, 20h and state-buyout (localStorage key `dungeon-architect:v04:company`).
- Skimmed the Rex, Vera, Marcus and Priya audits afterwards, only to cross-reference overlaps.
- Wrote `docs/audits/2026-12-24-dana-fresh-player.md`. It contains the diary, the fun curve, tone notes with quotes, delight and missed-delight lists, friction, the verdict, the pitch (blurb and 3-shot storyboard), and DANA-01 to DANA-20 with a Top 10.
- No app code changed.

## Evidence & reproducible steps
- `npm ci`, `npm run build`, `npx vite preview --port 4224`.
- Playwright Chromium `/opt/pw-browsers/chromium`, 390×844, isMobile, hasTouch, DPR 2. A small HTTP driver in the session scratchpad sent one tap per decision.
- Forks, cards and memos were chosen by hand first, then by a preference script (traps and staffed rooms over campfires and vaults).
- 104 screenshots in `/tmp/claude-0/s/497567161513/scratchpad/dana/` (not committed). The report's appendix indexes the cited ones.
- Key observations:
  - a fresh company gets no orientation offer, while the 3h and 20h saves do;
  - the narration strip clips the second line;
  - flavour lines repeat verbatim on every trigger;
  - all three hire cards read "Hire · Free";
  - a merge of 93+89+94 power produced one monster at 108;
  - the Forge costs gold as well as bones;
  - three D2 losses at about 40 min; a hand-herded win at about 50 min;
  - at 20h, a champion ended on turn 3 while the threat read said RISKY.
- `python3 scripts/check_ledger.py --staged`: exit 0 (see commit).

## Outstanding decisions / defects / handoff
- Every DANA finding is a suggestion for Tommy to approve by ID. DANA-02, -06 and -11 change rules or pacing. The others are presentation or copy.
- Fun ratings are a persona read through automation (AGENTS.md: not a declaration of fun).
- Overlaps: PRIYA-01, -04, -11, -12, -15, -19, -23 and -26; REX-11 and -15; MARCUS-01, -03 and -06. These are cross-referenced in the report, not duplicated.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261224-claude-audit-dana-001 -->`
