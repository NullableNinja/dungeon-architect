# 94 — ChatGPT art briefs: Row 2 fixes (R2F) and building levels (BL1, BL2)

Lead: Claude. Target branch for every PR: `claude/v1-a1`. Same rules as Row 2: run the art processor, bake the paper outline (`tools/bake-paper-outline.py`, then `--check`), pass the library validators in strict mode, keep filenames and asset IDs, one contact sheet per PR in `docs/proposals/`.

## R2F — Row 2 fix batch (one PR)

Row 2 is approved. These four fixes are what Tommy and the lead flagged on the 390×844 captures. (#131's seal overlap is already fixed.)

| # | Asset | Problem | Fix |
|---|---|---|---|
| 1 | PS4 **Foundry** rival panel (portrait-stage library, Foundry premises) | It lost its forge: now a blue-grey tool wall | Bring back a lit furnace or molten glow as the focal point, matte paper style. It must read "foundry" at a glance. |
| 2 | PS5 **The Hold Line** panel | Lower wall is sparse; less call-centre than the old panel | Add call-centre detail: headsets, desk partitions, a hold-queue board, ringing phones. |
| 3 | **Gems** resource icon (UI kit, from #113) | The new teal is too close to the teal Soul wisp | Move gems to a clearly separate hue (back toward pink/magenta), matte finish. |
| 4 | Bestiary **CONFIDENTIAL** stamp: `art-source/bestiary-library/folder_classified.png` (from #134) | Embossed version is hard to read | Make it a legible ink stamp (red or dark ink), still papercraft. |

## BL1 — building facade stages (two PRs)

Spec: [doc 92 — building levels](https://github.com/NullableNinja/dungeon-architect/blob/claude/v1-lead-buildings/docs/92_BUILDING_LEVELS.md) (its gold figures are superseded by Q2's pot table; the art section stands) and [doc 93 — compact Town](93_TOWN_COMPACT.md), whose hero band now shows one facade at nearly full screen.

Each of the six Town buildings gets **three visual stages**: **Lv 1–2** (today's look, run-down start-up), **Lv 3–4** (expanded: an extra storey or wing, better sign, more lights), **Lv 5** (flagship: grand, gilded, clearly the best building on the street).

- **Canvas:** identical canvas size, ground line and sign position to the building's current master in `art-source/town-library/<building>/`, so swapping stages never shifts the street. The sign stays fully visible (doc 93 never crops it).
- **Layers:** keep the current layer set per building (base, lit, and any motion cels such as the Forge's smoke and sparks), one set per stage.
- **Names:** `<building>-base.png` stays Lv 1–2; add `<building>-l3-base.png` / `-l3-lit.png` and `<building>-l5-base.png` / `-l5-lit.png` (plus cels with the same suffix).
- **Split:**
  - **BL1a:** Dungeons, Monster Mixer, Tavern (9 stages)
  - **BL1b:** Blacksmith (Forge), Head Office, Notice Board (9 stages)
- **Town Events** is not a levelled building; leave it out.

## BL2 — building-level copy (one PR, copy only)

For each building and level (doc 92's table: 6 buildings × Lv 2–5), write:

- **Title** — the level's name, ≤ 24 characters (e.g. "Monster Mixer · Lv 3 — Talent Agency").
- **Opens** — what it unlocks, plain words, ≤ 60 characters ("Opens Rare recruits").
- **Flavour** — one corporate-dark line, ≤ 70 characters, adult office humour, no puns on the building name.
- **Done memo** — the line on the "New department opened" memo, ≤ 90 characters.

Deliver it as `docs/proposals/bl2-copy.md` (a table). Claude wires it into the content file. Short tab labels are fixed by doc 93: Dungeons, Mixer, Tavern, Forge, Office, Notices.
