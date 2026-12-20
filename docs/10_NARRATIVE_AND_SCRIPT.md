# Narrative & game script — proposed ownership

**Status: PROPOSED author ownership pending Tommy's confirmation (DEC-026).** "Script" means the game's written narrative, character dialogue, events, tutorial, announcements, item descriptions, boss flavor and related canon — separate from programming scripts.

| Role | Proposed responsibility |
|---|---|
| Tommy | Final creative director; approves story premise, tone, characters, canon, key jokes and major changes |
| ChatGPT / Codex | Proposed primary narrative designer/writer, script registry owner, voice/continuity editor; writes and reviews narrative in batches, designs reusable procedural dialogue pools |
| Claude | Lead gameplay developer and technical integration owner: defines/implements safe dialogue/event presentation, conditions, save and RNG handling; integrates approved text and tests mechanics; does not silently invent canon |
| Additional contributors | Assigned content batches only, under canon and an agreed review process |

The reason for this proposed split is to let Claude focus its limited coding bursts on making the game playable while design/writing evolves independently. Tommy can choose Claude as narrative author instead, or another division; record acceptance in the ledger before treating ownership as final. Tommy always has final canon authority.

## Narrative direction

The player is CEO/founder of a fantasy dungeon corporation. Monsters take their appointed duties absurdly seriously (goblins with HR folders, undead accountants, dungeon inspectors, heroes as "customers"). Worldbuilding is grounded in mechanics and escalating bureaucracy, not random puns. Use original names, cast and jokes; punch at ridiculous authority, overconfidence and terrible business practices. No copying existing IP or another game's script. Use the paper aesthetic and business language for playful context, not as an excuse for opaque rules.

## Script registry (future, small batches)

Separate stable IDs and authored text from simulation. Recommended records: ID, kind (tutorial, incident, upgrade, merchant, character line, boss intro, victory, defeat, HQ/office message, review), speaker, tags (class/personality/motive/faction/region), game condition/eligibility, concise functional choice labels, consequence IDs, optional flavor, localization key, author/review status, content version. Mechanic data is canonical; the script never falsely promises an effect or mutates simulation independently. Use seeded separate cosmetic RNG so text edits don't reroll hero mechanics or loot. Procedural names/traits interact with context and meaningful choices. No external LLM required at runtime for ordinary text.

## Quality and staging

- P00: minimal readable tutorial instructions, class/personality and event descriptors, choice labels, win/loss, core mechanic feedback, a handful of original funny lines. Don't block the prototype on a full campaign script, voiceover or extensive lore.
- D02: incident and shift dialogue, procedural pools, named encounters, champion intros/defeat, tutorial iteration in coordination with actual engine.
- D03–D05: roster/employees, goods flavor, marketplace merchants, managers and lord/branch interactions; expand narrative with implemented mechanics.
- D06 or later: campaign structure, polished voice, broader environmental storytelling, optional VO only if separately approved/budgeted. Test variant coverage, grammatical templates, no repeated jokes or confusing rule text. Voice/audio is deferred.

Future author claims script tasks individually in ledger; workflow: draft in own task branch/worklog, continuity check and play context, Tommy approval where canon/rules change, Claude data integration/contract review, Codex independent test. Commit script registry updates and ledger with a tracked work log. Narrative author and implementation owner coordinate content IDs and avoid overlapping files.