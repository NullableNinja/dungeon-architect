# v0.6 "Corporate dark fantasy": ChatGPT UI-kit and handbook request

**Design:** [docs/superpowers/specs/2026-12-22-v06-corporate-dark-design.md](superpowers/specs/2026-12-22-v06-corporate-dark-design.md) · **Date:** 2026-12-22 · **Requested by:** Tommy (v0.6 must read as a game for adults; players need explanations).

Claude is restyling the interface to an ink-and-brass "corporate dark fantasy" frame. The paperwork motifs are incident reports, quarterly statements, memos, work orders and personnel files. The approved papercraft characters, boards and effects stay the colourful centre. Until these deliveries arrive, Claude's code uses monochrome line glyphs and CSS paper effects. The deliveries below replace them automatically once they validate.

## Who does what
| Area | Claude | ChatGPT |
|---|---|---|
| Interface code, layout, CSS tokens, loaders, validation, microcopy fallbacks | ✅ | — |
| UI icon set, rank insignia, stamps, textures (art-source/ui-kit) | processes | ✅ |
| Handbook, coach marks, explainers, glossary text (src/v04/content/help/handbook-text.json + handbook-pages.json; was src/v04/content/handbook.json) | loads; placeholder text | ✅ |

## Prompt for ChatGPT (copy everything inside the box)

````text
You are the artist and writer for "Dungeon Architect" (repo NullableNinja/dungeon-architect). Read
docs/superpowers/specs/2026-12-22-v06-corporate-dark-design.md first. The interface is being restyled from a bright
"kids' game" look into an adult cartoon "Corporate Hell" (think Disgaea / Hazbin Hotel): near-black panels, gold
art-deco frames, crimson and hot-pink accents, bold condensed capitals, sharp angular shapes. The joke is that the dungeon is a
company and the UI is its paperwork. Your existing papercraft characters stay as-is; this batch is the FRAME around them.
Work on branch `codex/v06-ui-kit` and touch ONLY art-source/ui-kit/** and src/v04/content/help/handbook-*.json. Follow
AGENTS.md (append one PROJECT_LEDGER.md entry and your own worklogs/codex/<change-id>.md in the same commit).

STYLE FOR THIS BATCH: still layered cut-cardstock papercraft, in the Corporate Hell palette — gold foil cardstock
(#e7b84c), crimson (#b3122e), hot pink (#ff3d8b), mint (#3ecf9a), arcane violet (#9b7bff), cream paper (#f1e3d3),
on transparent backgrounds. Think art-deco hellfire company seals, horns and filigree, sharp and stylish, not toys. No faces,
no text in icons, no cute rounding, no candy colours. Readable at 24 px.

ART (WebP or PNG, transparent unless stated):
A1. art-source/ui-kit/icons_ui.webp — 1024×1024, 4×4 grid of 256 px cells, one centred emblem per cell (~14% padding),
    row-major order: 0 dungeons (dungeon gate), 1 crew (three silhouettes), 2 company (ledger/briefcase), 3 blacksmith
    (anvil), 4 tavern (tankard), 5 gold (coin stack), 6 souls (soul flame in a vial), 7 settings (gear cog),
    8 help (question seal), 9 roll (die), 10 autopilot (clockwork), 11 speed (chevrons), 12 leave (door), 13 lock,
    14 alert (bell), 15 handbook (bound manual).
A2. art-source/ui-kit/icons_stats.webp — 1024×1024, 4×4: 0 might, 1 grit, 2 hustle, 3 luck, 4 sorcery, 5 hp, 6 attack,
    7 defence, 8 magic, 9 resistance, 10 speed, 11 crit, 12 dodge, 13 card, 14 chest (loot), 15 promotion (laurel).
A3. art-source/ui-kit/ranks.webp — 1024×1024, 4×4: cells 0–11 are rank insignia 1–12 as gold-and-crimson demonic lapel pins (horns grow grander with rank) of rising
    grandeur (Intern → the top rank in src/v04/content/company.json), cells 12–15 empty.
A4. art-source/ui-kit/stamps/<id>.webp — 1024×512 each, rubber-stamp impressions with slight ink texture and tilt-ready
    composition, ONE colour each, transparent background: approved (mint), written_off (crimson), certified
    (gold), filed (ink grey), confidential (crimson), past_due (crimson), promoted (gold), void (ink grey).
    The stamp text IS required here (the word in caps, e.g. "APPROVED"); keep it legible.
A5. art-source/ui-kit/textures/ — OPAQUE, seamlessly tileable: paper_aged.webp 512×512 (subtle fibres, no stains),
    paper_ledger.webp 512×512 (faint ruled lines), panel_ink.webp 512×512 (dark leather/linen, very low contrast),
    brass_foil.webp 256×256.
A6. art-source/ui-kit/manifest.json: { "schemaVersion": 1, "sheets": [...], "entries": [ { "id", "sheetId", "cell",
    "x","y","width","height", "kind": "ui|stat|rank|stamp|texture" } ] } and art-source/ui-kit/validate.py checking sizes,
    transparency (except textures), non-empty cells and ids.

TEXT — the handbook.json object below, delivered as two files since v1.0 (S6, bundle budget; see src/v04/content/help/README.md): `pages` in src/v04/content/help/handbook-pages.json, everything else (coach, explainers, glossary, drafts) in src/v04/content/help/handbook-text.json (valid JSON, no comments). Deadpan corporate voice, PG-13, short sentences, plain
explanations first and the joke second. Every id below is FIXED; do not add or rename ids.
{
  "pages": [ 13 × { "id": "<raids|forks|alarm|stations|traps|cards|loot|managers|promotion|blacksmith|autopilot|tavern|crew>",
                   "title": "<≤ 32>", "body": "<≤ 420 chars: what it is, how it works, what to do>",
                   "example": "<≤ 160 chars: one concrete example>" } ],
  "coach": [ 7 × { "id": "<intro|stations|roll|tiles|alarm|fork|outcome>", "line": "<≤ 110: the Executive Assistant's
              one-line instruction during the guided first raid>" } ],
  "explainers": [ 5 × { "id": "<forks|cards|blacksmith|managers|soul_tuning>", "title": "<≤ 32>", "body": "<≤ 220>" } ],
  "glossary": { "Overtime": "<≤ 110>", "Shatter": "…", "Ticket Booth": "…", "Loot sack": "…", "Fortify": "…",
                "Replay": "…", "Boss alarm": "…", "Station": "…", "Evolve": "…", "Theft": "…" }
}
Facts to get right (read the design docs and src/v04/engine/data05.ts):
- One story party raids at a time, circling the dungeon's floor plan by dice.
- The boss alarm pulls the party to the mini-boss, mid-boss and final boss after set turns.
- Forks let the dungeon choose the corridor.
- Downed heroes drop all their gear and their souls; survivors surrender one item.
- If the heroes win, they steal 15% of gold (capped) and one unlocked, unequipped item.
- Dungeons need 5, 6, 8, then 10 raids to clear.
- A cleared dungeon can hire a manager for passive income.
- Autopilot modes: Off, Auto-roll, Auto-path, Auto-continue.
- Overtime: from action 60, damage ×1.5 and healing ×0.5.

DELIVERY: one commit on codex/v06-ui-kit with the files above, art-source/ui-kit/NOTES.md (anything you could not
match), and the ledger/work-log entries. Validate the JSON and run validate.py before committing.
````

## Claude's side
- Loads the two handbook files (content/help/) when valid; otherwise the placeholder copy in `src/v04/ui/help/handbook.ts` is used.
- Processes `art-source/ui-kit` into `src/v04/art/v06/**` (icons 128 px, stamps 512×256, textures as-is), then swaps the icon, rank and stamp components to the new art, with line-glyph fallbacks.
