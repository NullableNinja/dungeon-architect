# 20261224-claude-audit-rex-001

- Change ID: 20261224-claude-audit-rex-001
- Date/time (timezone): 2026-12-23 06:00–08:15 UTC (audit dated 2026-12-24 for the overnight batch)
- Actor / role: Claude as "Rex", the QA lead persona (overnight audit agent)
- Task ID and branch: overnight audit, a QA stress test for bugs, blockers and save safety; worktree branch `worktree-agent-a4e9dd0b7ca849d60`
- Base commit / target branch: `cd49e44` (v0.9.0 live) on `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: `docs/audits/2026-12-24-rex-qa.md`, `tests/audit-probes/**` (probes skipped by default), this log, ledger entry. **No gameplay code changed.**
- Status: ready for review (findings for the lead developer and Tommy)

## Work performed
- Played v0.9.0 in Chromium under Playwright (390×844 and 360×640, touch):
  - two 45-minute Auto-continue sessions;
  - a 200+ raid Dungeon 1 farm;
  - every golden save reloaded at random moments;
  - two-tab, clock, double-tap, reduced-motion, rotation, offline-chunk, late-game-save and asset checks.
- Drove the engine directly (vitest probes):
  - 40 h pacing on three seeds;
  - 10 Investor Buyout loops;
  - 6,498 mutated saves (random plus a systematic sweep of every numeric field);
  - 1,926 raids with every player action randomly interleaved mid-raid;
  - clock-correction and save-envelope probes.
- Wrote 16 findings (REX-01…16) with repro, expected/actual, cause file:line, fix and effort, plus a "what's solid" section, in `docs/audits/2026-12-24-rex-qa.md`.

## Evidence & reproducible steps
- Baseline:
  - `npm ci` OK.
  - `npm run build` OK (chunk-size warning only).
  - `npx vitest run`: 89 files, 1,261 passed (17 skipped).
  - After adding the probes: 89 passed, 7 skipped files; 1,261 passed, 27 skipped. All five probe files skip by default.
  - `npx tsc --noEmit` clean.
- Engine probes:
  - Command: `REX_PROBES=1 npx vitest run tests/audit-probes --reporter=verbose`.
  - `rex-actions` (REX_RAIDS=400): 1,926 raids, 66,159 steps, 0 internal errors, 0 invariant breaks, 0 stuck raids.
  - `rex-fuzz` F1 (2,700 cases) and F2 (3,798 cases): 0 crashes. The only hangs were `itemDust` = 2^53 or 1e15 (REX-10).
  - `rex-deep` D2: buyout loops 6–10 stay finite and round-trip; saves reach 448 KB.
  - `rex-clock`: C1 (REX-03) and S1 (REX-09).
- Browser probes are in `tests/audit-probes/rex-pw/*.cjs` (Chromium at `/opt/pw-browsers/chromium`, `vite preview --port 4220`).
  - Key numbers: 36 vibrations a minute with no touches (REX-06); 3 level-up toasts persist 15 s+ under reduced motion against 0 without (REX-05).
  - Late-game Gear tab: a 2,984 ms long task unthrottled and 18,660 ms at 4× (REX-04).
  - Two tabs: the stale tab's single roll reverted six turns (REX-01).
  - Relocate team left Auto-continue idle in three separate instances (REX-02).
- 45-minute sessions: heap 7–33 MB, DOM 120–600 nodes, at most 4 live timeouts and 1–3 intervals at any sample, 0 page errors. The only console error is the vibrate block on a cold start.
- Screenshots are in the session scratchpad (`pw/shots/`), not committed.
- Not run: physical devices, iOS Safari/WebKit, a real slow network (the 3G-like test only delayed route responses), and the v0.10 branch in a browser (code read only).

## Outstanding decisions / defects / handoff
- Lead developer: REX-01 (tab lock), REX-02 (re-arm the countdown), REX-05 (toast timer) and REX-10 (clamp `itemDust`) are small, high-value fixes for v0.9.x.
- Tommy:
  - REX-03, the briefing half: re-roll a briefing that was rolled on a future date. X-12 was "left as is".
  - REX-04: is the inventory cap hard, with a vault overflow?
- Codex QA: re-run `rex-pw/auto.cjs` and `heavy2.cjs` on a physical low-end Android phone.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261224-claude-audit-rex-001 -->`
- Commit message contains the change ID; the hash is recorded externally.
