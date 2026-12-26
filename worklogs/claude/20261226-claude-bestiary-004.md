# 20261226-claude-bestiary-004

- Change ID: 20261226-claude-bestiary-004
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Bestiary + story designer
- Task ID and branch: Bestiary banned-word copy fix · claude/bestiary-story
- Base commit / target branch: e3be42b / claude/bestiary-story
- Scope / owned paths: docs/proposals/bestiary/tools/bestiary.template.html, docs/proposals/bestiary/bestiary.json (one label), docs/proposals/redesign-v2/bestiary/bestiary/index.html (rebuilt), PROJECT_LEDGER.md, this log
- Status: done

## Work performed
- Fixed the copy the orchestrator flagged after taking the folder into claude/redesign-v2 at b314fa3:
  - L0: "Uncommon staff start applying" → "Uncommon monsters start applying";
  - the dossier stat "On staff" → "In crew", and the matching liveStats label in bestiary.json.
- Lord titles and story flavour ("Shift Foreman", "Staff parking") stay; the orchestrator confirmed names and flavour are allowed.

## Evidence & reproducible steps
- `python3 -I docs/proposals/bestiary/tools/validate.py .` PASS. The prototype was rebuilt; no "On staff" or "Uncommon staff" remains in it. Playwright L0 and L4 show no page errors.

## Outstanding decisions / defects / handoff
- Unchanged: Tommy's decisions in doc 75 §12 and doc 76 §8; the economy cycle length.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-bestiary-004 -->`
