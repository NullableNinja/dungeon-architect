# 20261226-claude-hotfix-001

- Change ID: 20261226-claude-hotfix-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, hotfix engineer (sent by the lead developer)
- Task ID and branch: v0.31 hotfix bug 1 → claude/hotfix-v031
- Base commit / target branch: 4ca53a0 / claude/hotfix-v031
- Scope / owned paths: src/v04/ui/V04App.tsx, tests/hotfix-v031.test.tsx, PROJECT_LEDGER.md, this log
- Status: done

## Cause
- The Settings build stamp (V04App.tsx) carried a developer note under the build label: "Compare this with the latest release Claude announces to know you are up to date."

## Fix
- The stamp now reads "Dungeon Architect", then "Version 0.30.0" (from package.json via BUILD.version), then the build label in small type for support.
- Swept src for other player-visible text naming Claude, ChatGPT, Codex, Anthropic or OpenAI, with comments stripped: none. Also checked: the `drafts.note` in src/v04/content/handbook.json names ChatGPT and docs/43, but it is never rendered (mergeHandbook reads only pages and text). The `_note` keys in the site-visit JSON aren't rendered either. "Agent" in Competitor Analysis is the in-game field agent and stays.

## Evidence & reproducible steps
- tests/hotfix-v031.test.tsx: mounts the 3h save, opens Settings, asserts "Version 0.30.0" and no internal names; scans src/**/*.ts(x), *.html and index.html with comments removed. Both failed before the fix (stamp text and V04App.tsx line), both pass after.
- npx tsc --noEmit: 0.
