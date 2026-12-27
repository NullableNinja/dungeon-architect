# 94 — ChatGPT art briefs: Row 2 fixes (R2F, R2G), full-height Town facades (T5) and building levels (BL1, BL2)

Lead: Claude. Target branch for every PR: `claude/v1-a1`. Same rules as Row 2: run the art processor, bake the paper outline (`tools/bake-paper-outline.py`, then `--check`), pass the library validators in strict mode, keep filenames and asset IDs, one contact sheet per PR in `docs/proposals/`.

## R2F — Row 2 fix batch (one PR)

Row 2 is approved. These four fixes are what Tommy and the lead flagged on the 390×844 captures. (#131's seal overlap is already fixed.)

| # | Asset | Problem | Fix |
|---|---|---|---|
| 1 | PS4 **Foundry** rival panel (portrait-stage library, Foundry premises) | It lost its forge: now a blue-grey tool wall | Bring back a lit furnace or molten glow as the focal point, matte paper style. It must read "foundry" at a glance. |
| 2 | PS5 **The Hold Line** panel | Lower wall is sparse; less call-centre than the old panel | Add call-centre detail: headsets, desk partitions, a hold-queue board, ringing phones. |
| 3 | **Gems** resource icon (UI kit, from #113) | The new teal is too close to the teal Soul wisp | Move gems to a clearly separate hue (back toward pink/magenta), matte finish. |
| 4 | Bestiary **CONFIDENTIAL** stamp: `art-source/bestiary-library/folder_classified.png` (from #134) | Embossed version is hard to read | Make it a legible ink stamp (red or dark ink), still papercraft. |


## T5 — full-height Town facades (one PR)

The compact Town ([doc 93](93_TOWN_COMPACT.md); S7's `claude/v1-town` at `e3dabbef`) shows one facade at a time in a hero band of about **5:6** (width:height). Today's facades are about 2:3 (560–680 × 900), so they letterbox at about 300 px wide on a 390 px phone. Repaint each one at 5:6, full height.

| Building (tab) | Asset id, `art-source/town-library/<id>/` | Today's canvas | Layers to keep |
|---|---|---|---|
| Dungeons | `elevator` | 560×900 | base, lit, `dial` cels |
| Monster Mixer | `mixer` | 600×900 | base, lit |
| Tavern | `tavern` | 680×900 | base, lit, `smoke` cels |
| Blacksmith (Forge) | `forge` | 680×900 | base, lit, `sparks` and `smoke` cels |
| Head Office | `headoffice` | 640×900 | base, lit, `flag` cels |
| Notice Board | `memo` | 600×900 | base, lit, `notes` cels |
| Store | `store` | 600×900 | base, lit |
| Events | `events` (#144, new) | 600×900 | base, lit, `shred` cels |

- **Canvas:** **750×900** (5:6) for every facade, at the same pixel scale as today's masters. The ground line stays where it is today (the door sill on the same row), so the building stands on the street at the same height.
- **Same building:** keep each building's identity, silhouette, palette, door, emblem and windows. It must read as the same place, not a redesign. The main building stays centred and roughly today's size.
- **The sign:** fully visible in the **top third** of the canvas and never cropped. Keep it where it sits on today's facade, or raise it into the top third if it sits lower.
- **The extra width (about 70–190 px):** fill it with neighbouring **street and alley detail** in the same matte papercraft. Use the edges of the adjacent buildings, a lamp post, crates, a drainpipe, a side alley, steps or bunting. Keep it quieter and darker than the building, so the eye stays on the facade, and avoid a second sign or a competing focal point.
- **Layers:**
  - Repaint the **lit** layer to the new canvas: a full painted lit facade, as today, including any lit windows in the side detail.
  - Every animated part keeps its name and frame count, re-placed on the new canvas.
  - Update the manifest rows: `w`/`h`, the `door` and `emblem` boxes, the `lit` box and each part's box.
- **Files and names:** keep the asset ids and filenames (`<id>-base.png`, `<id>-lit.png`, `<id>-<part>-<n>.png`) and replace today's masters in place. The runtime WebPs and `artLibrary.json` come from A1's processor; don't hand-edit them.
- **Checks:**
  - `python3 -I art-source/town-library/validate.py --strict`, plus the per-batch checks. A1 updates the validator's canvas inventory to 750×900 for these eight ids when the PR lands.
  - The art processor, the paper-outline bake and its `--check`.
  - One contact sheet, `docs/proposals/t5-facades.webp`, showing each facade old vs new, unlit and lit, and in a 390×(390×6/5) phone crop.
- **BL1** (below) now paints its stages on this 750×900 canvas too.

## BL1 — building facade stages (two PRs)

Spec: [doc 92 — building levels](https://github.com/NullableNinja/dungeon-architect/blob/claude/v1-lead-buildings/docs/92_BUILDING_LEVELS.md) (its gold figures are superseded by Q2's pot table; the art section stands) and [doc 93 — compact Town](93_TOWN_COMPACT.md), whose hero band now shows one facade at nearly full screen.

Each of the six Town buildings gets **three visual stages**: **Lv 1–2** (today's look, run-down start-up), **Lv 3–4** (expanded: an extra storey or wing, better sign, more lights), **Lv 5** (flagship: grand, gilded, clearly the best building on the street).

- **Canvas:** the **5:6 full-height canvas from T5 below (750×900)**, with the same ground line and sign position as that building's T5 facade, so swapping stages never shifts the hero band. The sign stays fully visible in the top third (doc 93 never crops it). Paint the T5 facade first; the Lv 1–2 stage *is* the T5 facade.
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

## R2G — Row 2 holds (five PRs) and the faint stamps

Tommy approved the rest of Row 2 (v0.36.4: `claude/v1-a1` at `6119da1b`). A1 held these five PRs at review. Fix each on its own branch, re-based on `claude/v1-a1` at `6119da1b` or later, and keep the filenames and asset IDs. Each PR ships a before/after contact sheet in `docs/proposals/row2-art/`. The R2F rules above apply. Captures are on `claude/v1-a1` in `worklogs/claude/20261227-claude-v1-a1-041-shots/`.

### 1. #149 — wide Site Visit fallback (75 panels)

- **Assets:** `art-source/competitor-library/walk/` and runtime `src/v04/art/v05/stages/<premises>-<panel>.webp`. That is 15 premises (basement, callcentre, crypt, executive, foundry, hr, kitchen, legal, marketing, parking, postal, servers, sewer, tower, vault) × 5 panels (`walk_1`–`walk_4`, `secret`).
- **Problem:** the wide crops lost each premises' scene and palette.
  - The **callcentre** cubicles, headsets and switchboard became an empty teal wall with a few headphones on hooks.
  - The **tower** telescope and night window became plain cabinets.
  - The **foundry** turned from warm forge orange and red to cold teal.
  - Most panels have a large empty lower wall. It is the R2F "lost fire" / "sparse wall" problem spread to 75 panels.
- **Fix:**
  - Keep each panel's own scene and colour family from today's panel (the version on `claude/v1-a1` before #149):
    - the call-centre cubicles, headsets and switchboard;
    - the tower telescope and night window;
    - the foundry furnace, glow and warm palette;
    - the same for every premises.
  - Fill the lower wall with that premises' furniture: desks, counters, machines.
  - Keep the blank sign plate where it is (the game hangs the sign on it), and keep the open floor band and floor line.
  - It must pass `art-source/competitor-library/validate.py` and `art-source/biome-library/validate.py --portrait --strict`.

### 2. #152 and #162 — restack only

- **Assets:** #152's Site Visit cards, badge kits and event rooms; #162's agents, rivals, busts and doors.
- **Problem:** none in their own art; both look fine. But #152's branch sits on #149, and #162 on #152, so neither can merge while #149 is held.
- **Fix:**
  - Rebuild each branch from `claude/v1-a1` at `6119da1b` with only its own commit (one each) and no #149 files.
  - Base #162 on #152, or on `claude/v1-a1` if independent.
  - Re-run the processor, bake and `--check`, and the competitor validator.
  - Change no art.

### 3. #157 — v1 icons are double-exposed

- **Assets:** `art-source/v1-library/` and runtime `src/v04/art/v05/v1/`.
  - Doubled: `corner_black`, `corner_kraft`, `incident_audit`, `incident_coffee_break`, `incident_double_shift`, `incident_fire_drill`, `incident_hr_complaint`, `incident_mandatory_fun`, `incident_performance_review`, `incident_power_cut`, `incident_team_building`, `incident_walkout`, `red_tape_complaint` and `permit_emblem`.
  - Smeared: `synergy_thread`.
- **Problem:** each icon shows two copies of its subject laid over each other, one translucent and offset. For example, `incident_audit` has two magnifiers and `incident_fire_drill` two bells. The corners have a ghost corner behind them, and `synergy_thread` is a blurred streak.
- **Fix:**
  - One clean paint per icon, one subject, fully opaque matte paper with the white die-cut edge.
  - No overlay of the old icon.
  - Same 128 px canvas and the same centring as today.
  - The rest of #157 (binder page, frames, letterhead, mugshot wall, nemesis trophy, seating chart, stamps, tabs, clips) can ship in the same PR once the doubled icons are clean.

### 4. #146 — v0.4 compatibility sprites are drawn too small

- **Assets:** `art-source/v04/` and runtime `src/v04/art/`:
  - adventurers: `barbarian`, `bard`, `champion_archmage`, `champion_bard`, `champion_paladin`, `cleric`, `knight`, `mage`, `paladin`, `ranger`, `rogue`;
  - monsters: `goblin_grunt`, `goblin_shaman`, `imp_marketing`, `mimic_accountant`, `ogre_bouncer`, `skeleton_clerk`, `slime_intern`, `spider_hr`;
  - backgrounds: `battle_basement`, `battle_crypt`, `battle_vault`, `bg_blacksmith`, `bg_company`, `bg_tavern`.
- **Problem:**
  - The sprites were repainted at true scale, small in the cell: art height fell from 0.77 of the 384 px cell to 0.32–0.55 (the mimic and the slime to 0.32).
  - The v0.4 `Sprite` draws these fit-to-box, with no true-scale step, so they would show tiny wherever it is used.
  - The **cleric** also changed from today's blonde with the sun staff to a different, hooded character.
- **Fix:**
  - Repaint the 19 sprites **fit-to-box**, as today: art about 0.77 of the cell height, feet at the same line, centred.
  - Keep each character's identity, including the cleric.
  - The six backgrounds are fine and can stay as painted.

### 5. #154 — faint ink stamps

- **Assets:** UI kit stamps `stamp_confidential` (entry `confidential`) and `stamp_past_due` (entry `past_due`): `art-source/ui-kit/stamps/` and runtime `src/v04/art/v05/ui/stamp-confidential.webp` and `stamp-past_due.webp`.
- **Problem:** both went darker and lower-contrast (a deep red on dark paper), so the word is hard to read. It is the same faintness Tommy flagged on the Bestiary CONFIDENTIAL folder (R2F #4).
- **Fix:**
  - Bright, legible ink-stamp lettering (red, readable at 64 px), with the rubber-stamp texture kept but not muddying the letters.
  - Match the contrast of the other stamps in the set, such as `stamp-hired` and `stamp-promoted`.
