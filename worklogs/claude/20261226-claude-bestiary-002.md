# 20261226-claude-bestiary-002

- Change ID: 20261226-claude-bestiary-002
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Bestiary + story designer
- Task ID and branch: Bestiary review fixes and coordination · claude/bestiary-story
- Base commit / target branch: 482665c / claude/bestiary-story
- Scope / owned paths: docs/proposals/redesign-v2/bestiary/** (entry page, both rooms rebuilt), docs/proposals/bestiary/** (template, bestiary.json page names, shots), docs/75_BESTIARY_AND_STORY.md, PROJECT_LEDGER.md, this log
- Status: done; waiting on the economy designer's cycle length and Tommy

## Work performed
- Acted on the orchestrator's notes:
  - added the `bestiary/index.html` entry;
  - moved dossier prose, field notes and the Lord biography into sheets (C7 now passes on every state);
  - linked dossiers to `lane2/monster-file`.
- Redaction bars replace hidden text, so secrets aren't in the DOM before they unlock.
- Cleared the review tool's banned words on controls and titles:
  - "Uncommon staff" → "Uncommon types";
  - L1 "Applicant" instead of the job title, which contained "Desk";
  - "Unknown employee" → "Unknown applicant";
  - page "Senior Staff" → "The Corner Offices", "Principal Staff" → "Principal Appointments".
- Home first view trimmed to ≤ 80 words on every save.
- Recorded the replies in doc 75 §5, §6, §9 and §10:
  - the monetization planner: 610 fits if cycle one is 15 weeks or more, back-load, T2 note;
  - the intro designer: b9 and b11 timing, the narrator offered, supervisor and party consistency flagged;
  - the orchestrator: glossary rows, the Case Files [Tommy] note, the Lane 2 link.

## Evidence & reproducible steps
- `python3 -I docs/proposals/bestiary/tools/validate.py .` → PASS (32 monsters, 13 lords, 13 sites, 26 pages, 610 new gems).
- `python3 docs/proposals/bestiary/tools/build_prototype.py .` rebuilds both rooms.
- Playwright at 390×844, every state, no page errors:
  - C1, C5, C7, C9, HUD, targets and text-size checks pass everywhere except the ceremony state's HUD and tomato rows (single ROOM type);
  - the word budget fails only on the reading screens (114–139 words; exception requested in doc 75 §9);
  - the personnel-file and memo sheets open.

## Coordination
- Sent:
  - the orchestrator: gallery summary and paths;
  - the intro designer (session_019NhYc6zHCyQdd3Xa5h8uYu): the D1 beat, the narrator, consistency notes;
  - monetization: acknowledgement and back-loading;
  - economy: follow-up on the cycle length and grade unlock dungeons (no reply yet).

## Outstanding decisions / defects / handoff
- Unchanged from 20261226-claude-bestiary-001: Tommy's decisions in doc 75 §12 and doc 76 §8; the narrative voice pass; the economy cycle length.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-bestiary-002 -->`
