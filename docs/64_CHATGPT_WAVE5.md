# 64 — ChatGPT wave 5: Competitor Analysis copy, round 2

**Status:** GO (2026-12-25, Tommy). Queue item 28. Follow AGENTS.md for the delivery: a `codex/competitor-copy-2` branch, an appended ledger entry with a work log, and its gate passing.

## Where round 1 landed
Round 1 (item 22, PR #76) was applied in v0.21.0 by `tools/copy/apply-competitor-copy.mjs` (`20261225-claude-fixes-002`):
- **Applied or already the same:** 586 lines applied and 198 already identical.
- **Hooked up separately:** Claude's team is giving a runtime home to the 77 entries that had none (dossiers, CEO phase and victory lines, elite intros, Field Report headlines, stop lines, walk-past lines). **Do not rewrite those.**

This round has two parts. **A** fixes the lines that were kept back. **B** writes the in-game words that had no copy at all.

Before you start, run:

```
node tools/copy/apply-competitor-copy.mjs --check --verbose
```

It lists every line below with its reason. Review holds and their reasons are in `tools/copy/competitor-copy-holds.json`.

## A. Rewrite the 112 kept lines against the runtime
1. **71 "numbers differ" lines.** Doc 58 drafts whose odds, costs or amounts the build later changed, for example L1's odds and every shop price. The **runtime's numbers are the truth**: read them from `src/v04/content/siteVisitEvents.json`, `siteVisitCards.json` and `siteVisitRivals.json`, and rewrite each line so its numbers match exactly.
2. **39 review holds.** These lines describe mechanics the runtime doesn't have, or leave out a cost. Examples:
   - an "Album stamp" on rare events;
   - an "Executive card" and a "legendary Trinket";
   - Rare rewards where the runtime pays a plain pick;
   - CEO intros quoting doc 58's boardroom rules instead of the runtime's (`ceos:ossuary.intro` should say *Objection sustained: skills deal 20% less*);
   - "reroll" where the button says "Revise and resubmit".

   Rewrite each one to describe what the game actually does, using the button names the game shows.
3. **2 events whose choice counts differ (L4 and M17).** Write copy with exactly the runtime's choices, in the runtime's order.

Edit these entries **in place** in `docs/copy/competitor-analysis.json`, with the same ids. When a hold is fixed, remove its entry from `competitor-copy-holds.json` so the tool applies it.

## B. Write copy for the runtime words that have none
Add these as new sections of `docs/copy/competitor-analysis.json`, keyed by the runtime's own ids (event id, card id, rival id, CEO id), following the file's existing shape. Claude extends the mapping tool to apply them.

| Group | Count | Notes |
|---|---|---|
| Pact choices on M11, M12, M22 and M16's third choice | 4 | "Sign their golden parachute", "Take a zero-hours contract", "Sign an exclusivity deal", "Pretend not to see": the choice label plus its outcome line |
| Events PC1 (Expense Envelopes) and PC2 (Break Room Vending Machine) | 2 | the prize mini-games: title, body, choices, outcomes; the odds as the runtime has them |
| Event outcome lines (`outcomes[].line`) | 53 | one short line each, saying what happened and what it cost or paid |
| Card effect lines (`effect`) and evolved flavour (`evolvedFlavor`) | 52 + 12 | effect lines are rules text: exact numbers, the game's status names. Flavour is one dry line |
| Policy sets (names and tier lines) | 6 | |
| Rivals: short names, trades, personalities, door signs, gossip | 8 rivals, 64 signs, 16 gossip | door signs are 2–5 words, readable on a small sign |
| CEOs: phase names and hints, boardroom rules, dossier stars | 8 CEOs | boardroom rules must state the runtime rule exactly |
| Elite and ambush trait lines (`traitText`) | 22 | rules text, exact numbers |
| The Nemesis and Acting CEO lines, the premises (biome) names | | |

## C. Walk past lines that don't name a room
The Bullseye door shows a Walk past choice **before** the player opens it. The five secret rooms' `pass` lines in round 1 each name their room ("You leave the washroom as you found it"), so they give the wrong hint. Write 5–8 room-neutral Walk past flavour lines (≤ 90 characters each) as a new `doorWalkLines` array in `docs/copy/competitor-analysis.json`. Claude wires them into the door in place of its single neutral line.

## Voice and rules (all parts)
- **House voice:** the item 13 copy pass (doc 33 and the Handbook). Dry, corporate, a little bleak; jokes come from paperwork, not from winking at the player.
- **Numbers and names:** must match the runtime exactly. Never promise a reward, stat or mechanic the data doesn't have.
- **Length:** buttons ≤ 24 characters, door signs ≤ 28, outcome lines ≤ 90, effect lines ≤ 110.
- **What not to change:** the fixed cues "Field Report" and "A good place to stop".
- **Content gate:** every line must pass `tests/content-gate.test.ts` (no digits in names, no banned words).
- **Files:** only `docs/copy/**`, `tools/copy/competitor-copy-holds.json` and your checker changes. Do not edit `src/**`: Claude's teams are in those files.

## Gate
- `node tools/copy/check-competitor-copy.mjs` passes. Extend it for the new sections: ids exist in the runtime, numbers in the line match the data, lengths hold.
- `node tools/copy/apply-competitor-copy.mjs --check --verbose`: part A's "Kept" counts at 0, except holds you argue to keep, each with a reason.
- Report the counts per group, before and after.
