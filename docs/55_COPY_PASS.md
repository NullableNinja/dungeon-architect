# 55 — Copy pass (ChatGPT / Codex text package, queue item 13)

**Why.** v1.0 criterion C12 (docs/43) is "no placeholder copy on shipped screens". Most v0.10–v0.11 copy was written by
Claude's teams as drafts "for the narrative owner": Handbook pages, glossary, Spotlight tours, the first-session premise,
hand-play invites, line pools, the Nemesis, Board Meeting envelopes, the shift report, Since you left, the stop cue. This
package replaces the drafts with finished copy and grows the pools that still repeat.

**Voice.** docs/51_CREATIVE_DIRECTION.md §4 is binding (a demon middle manager who loves paperwork: deadpan, specific,
cheerful about terrible things; plain words; one joke per screen; buttons say what they do; numbers first; never mock the
player for losing; no real brands or people; no emoji). Also docs/10_NARRATIVE_AND_SCRIPT.md and Priya's ethics rules
(docs/audits/2026-12-24-priya-retention.md): no guilt, no FOMO, no sales pressure.

## Scope: content files only

Edit only these files (and only their text values; never ids, keys, numbers, rules or structure):

| File | What to do |
|---|---|
| `src/v04/content/lines.json` | Every pool: rewrite weak lines, keep the strong ones. Grow trap hits, win quotes, loss quotes and hero taunts to ≥ 40 each; all others to ≥ 20. Keep each pool's length limit and placeholders (`{trap}` only where it is already used). |
| `src/v04/content/heroEvents.json`, `parties.json`, `adventurers.json` | **R-089 class-specific hero lines**: for each hero class (knight, cleric, ranger, mage, rogue, barbarian, bard, paladin, and any other class ids in the file), ≥ 12 intro lines, ≥ 12 mid-raid taunts, ≥ 8 win and ≥ 8 loss lines in that class's voice (the knight is a compliance officer with a sword; the cleric files grievances with the gods; and so on — invent the rest in the house voice). Follow the existing shape of these files; if a class pool has no slot yet, add it beside the existing ones in the same structure. |
| `src/v04/content/handbook.json` | Rewrite page titles and bodies, coach lines and explainers in the voice. Keep every id and every length limit (art-source/ui-kit/validate.py checks ids and limits). Facts must stay true to the rules they describe (read the engine values named in the page; do not change numbers). |
| `src/v04/content/memos.json`, `daily.json`, `caseFiles.json`, `careers.json`, `directors.json`, `staff.json`, `names.json`, `roomNames.json` | Polish pass: fix flat or repeated lines; add 50% more names in `names.json` and `roomNames.json` (same shape). |

Not in scope: any `.ts`/`.tsx` file (the drafts that live in code — tours, the Nemesis, envelopes, the stop cue — are
listed in §Code-held drafts below for Claude to apply; deliver them as a table in your PR description, not as code edits).

## Code-held drafts (deliver as a table: file, current line, your line)

- `src/v04/ui/guide/tours.ts` (every `line:`)
- `src/v04/engine/nemesis.ts` and `src/v04/ui/special/` (Nemesis intro quotes and counter lines; Board Meeting directive names and flavour)
- `src/v04/ui/polish/headlines.ts`, `src/v04/ui/polish/ShiftReport.tsx`, `src/v04/ui/ux2/StopCue.tsx` (Since you left, the shift report, the stop cue)
- `src/v04/ui/guide/Cues.tsx` (first-session premise, first-loss pointer, hand-play invites)

## Gates (all must pass)

- `npx vitest run tests/content-gate.test.ts tests/v1-line-pools.test.ts` (pool sizes, no duplicates, length limits, no emoji, placeholders)
- `python3 -I art-source/ui-kit/validate.py` (Handbook ids and limits)
- `npx tsc --noEmit` and `npx vitest run --maxWorkers=2` (nothing else breaks)
- Follow AGENTS.md: branch `codex/v1-copy-pass`, a PROJECT_LEDGER.md entry with a work log, one PR.
