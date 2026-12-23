# 48 — v1.0 art request: the last stand-ins (queue item 10)

**For ChatGPT / Codex.** Deliver this as one batch on branch `codex/v1-art`, following AGENTS.md (ledger entry,
work log, validator PASS). Stay inside `art-source/v1-library/**` plus `PROJECT_LEDGER.md` and your work log.
**Why:** v1.0 release criterion C12 ([doc 43](43_V1_PLAN.md)) says no placeholder art on shipped screens, and C8 says
every screen speaks the infernal scrapbook. Two lists are still drawn by CSS: the screen audit's wishlist
([doc 45](45_SCREEN_AUDIT.md) §"Art that would finish the look", items A1–A8 below) and the stand-ins doc 43 W6 names
from the Remodel and v0.10 reports (items B1–B6). Look at `docs/theme-case-study/row-infernal-desk.png`,
`docs/screen-audit/*.webp` and the delivered `art-source/theme-library/` before drawing anything: this batch has to sit
next to those files without looking like a different hand.

## Standing rules

- **No text, letters or numerals in any image**, with one exception: the rubber stamps in A4 carry their one word, in
  the same hand-cut rubber lettering as `art-source/ui-kit/stamps/` (APPROVED, WRITTEN OFF, COLLECTED). The game renders
  every other word itself.
- Papercraft finish: cut cardstock and paper, soft contact shadows baked only where stated, restrained grain. Warm, cozy,
  a little spooky; never grim. Not glossy, not pixel art, not photographic.
- Palette (exact anchors; tints and shades allowed): page cream `#F8F1E3`, ink navy `#23304B`, ember/tomato `#D8401C`,
  teal `#23968B`, mustard `#EAAA25`, plum `#7B4799`, basalt `#3A2F2C`, lava glow `#FF8A2A`, kraft `#C89B6A`,
  manila `#E9CF8F`.
- Formats: WebP. **Lossless with alpha** for anything with transparency; **quality 82, no alpha** for opaque surfaces.
- **Tileable** files must tile seamlessly in the stated axes (check a 2×2 tiling before you commit).
- Sheets: every used cell keeps at least 12 px of fully transparent margin; unused cells are fully transparent.
- Review every file at its display size on cream `#F8F1E3` and on basalt `#3A2F2C`. Icons are shown at 28–48 px: check
  that each still reads at 28 px.

## A. The screen audit's wishlist (doc 45)

| # | id | file | size (px) | alpha | tile | what it is | where Claude wires it |
|---|---|---|---|---|---|---|---|
| A1 | `binder_page_v1` | `casefiles/binder_page.webp` | 1024×1536 | no | no | Case Files binder page in the scrapbook palette: a kraft or manila ring binder (three brass rings on the left, punched holes) holding a cream lined insert. No dark leather: the delivered page's dark edge is the last dark frame in the meta screens. Keep the left 160 px a straight punched edge that can repeat down the page (the runtime 9-slices it) | `CaseFiles.tsx` album; `v09.css` binder 9-slice (replaces company-library `binder_page`) |
| A2 | `frame_story_v1` | `casefiles/frame_story.webp` | 512×768 | yes | no | Story-party card frame: cream card, manila border, a teal wax-seal corner (bottom right). The portrait window is transparent and sits **exactly** where the current `frame_story` window is (same rectangle; read it from `art-source/company-library/manifest.json`) | `CaseFiles.tsx` `frames.story` |
| A2 | `frame_champion_v1` | `casefiles/frame_champion.webp` | 512×768 | yes | no | Champion card frame: as A2, with a mustard border, a small gilt crown cut-out above the window and an ember wax-seal corner. Same window rectangle as the current `frame_champion` | `CaseFiles.tsx` `frames.champion` |
| A3 | `letterhead_promotion` | `stationery/letterhead_promotion.webp` | 1024×256 | yes | no | The Infernal Board's "Memo of Advancement" head: the horned crest on the left, a double ornamental rule, and a blank signature line with a small quill flourish at the right end. Empty space for runtime text in the middle | `V04App` promotion ceremony letter (`v1-screens.css` §1 `.v1-letter` header) |
| A4 | `stamp_offer`, `stamp_passed`, `stamp_case_closed`, `stamp_seated`, `stamp_vacant`, `stamp_unseated` | `stamps/<word>.webp` | 1024×512 each | yes | no | Rubber stamps, one word each (OFFER, PASSED, CASE CLOSED, SEATED, VACANT, UNSEATED), double-ruled border, slightly uneven ink, matching the ui-kit stamp style. Inks: OFFER mustard, PASSED ink navy, CASE CLOSED ember, SEATED teal, VACANT plum, UNSEATED ember. COLLECTED already exists in ui-kit; do not redo it | reward reveals (`reward/RewardReveal.tsx`: OFFER, PASSED, CASE CLOSED), Directors (`Directors.tsx`: SEATED, VACANT, UNSEATED) |
| A5 | `seating_chart` | `boardroom/seating_chart.webp` | 1536×384 | yes | no | A long kraft strip pinned at both ends, with six empty chair outlines drawn in ink in a gentle arc. Each chair has a round blank spot on its seat where the runtime presses a wax seal (one per Lord who has joined) | `Directors.tsx` header (`v1-screens.css` §3 seating chart; replaces the CSS kraft and dashed circles) |
| A6 | `division_tabs` | `divisions/division_tabs.webp` | 384×384, 1 column × 3 rows of 384×128 | yes | no | Three printed folder index tabs, blank where the name goes, each with a small emblem at the left: row 0 the horned crest (Headquarters, ember tab), row 1 a stamped envelope (Purgatory Postal Service, teal tab), row 2 a ladle (Hell's Kitchen, mustard tab) | `Divisions.tsx` switcher (`v1-screens.css` §5 index tabs) |
| A7 | `mugshot_wall` | `casefiles/mugshot_wall.webp` | 512×512 | no | xy | A pale blue-grey police height-chart wall: horizontal rules every 32 px with a slightly heavier rule every 128 px, faint paper grain. **No numbers or letters on the chart** | `CaseFiles.tsx` portrait windows (`v1-screens.css` §7 mugshot backdrop) |
| A8 | `photo_kit` | `kit/photo_kit.webp` | 512×512, 2×2 cells of 256 | yes | no | cell 0 a silver paper clip, cell 1 a brass paper clip (both drawn as if clipped over a top edge, diagonal), cell 2 a black photo corner, cell 3 a kraft photo corner (both for the top-left; the runtime rotates them) | Directors' polaroids, the Buyout boardroom photo, Personnel files (`v1-screens.css` §3, §6; `theme09.css` polaroids) |

## B. Stand-ins named in doc 43 W6 (Remodel and v0.10 battle controls)

| # | id | file | size (px) | alpha | tile | what it is | where Claude wires it |
|---|---|---|---|---|---|---|---|
| B1 | `room_break_room`, `room_records`, `room_furnace` | `rooms/special_rooms.webp` | 768×256, 3 cells of 256 | yes | no | The three Remodel special rooms as round board chits, matching the v0.5 tile icons in `art-source/biome-library/` (die-cut circle, thick white paper outline): cell 0 the Break Room (a paper coffee cup with a steam curl on a little table), cell 1 the Records Room (a three-drawer filing cabinet, brass handles), cell 2 the Furnace (an iron furnace door with a glowing grate) | `.v8-tile-icon[data-tile]` in `v09-remodel.css` (today a CSS cup, cabinet and grate), the board node, the legend and the Remodel tray |
| B2 | `permit_emblem` | `remodel/permit_emblem.webp` | 256×256 | yes | no | A building permit: a small cream form with an ember wax seal and a pencil tucked behind it. Matches the paper-kit emblem style (`art-source/paper-kit/emblems_01.webp`) | `FranchiseEditor.tsx` permit meter and prices ("2 permits"), the glossary Term "Permit" |
| B3 | `synergy_thread` | `remodel/synergy_thread.webp` | 512×64 | yes | x | A length of red detective-board string, slightly twisted, with soft shadow; tiles horizontally | the plan's synergy lines (`FranchiseEditor.tsx` `synergyLinks`, drawn today as SVG strokes) |
| B3 | `synergy_pin` | `remodel/synergy_pin.webp` | 64×64 | yes | no | A round map pin (mustard head) seen from above, for each end of a thread | as B3, at each linked tile |
| B4 | `remodel_emblem` | `remodel/remodel_emblem.webp` | 256×256 | yes | no | The Remodel feature mark: a rolled blueprint with a carpenter's pencil and a small hammer crossed over it | Remodel entry on the Dungeons room and HQ, its unlock memo and Handbook page (`Unlocks.tsx`, `help/handbook.ts`) |
| B5 | `incidents` | `incidents/incidents.webp` | 1280×512, 5×2 cells of 256 | yes | no | One emblem per Workplace Incident, paper-kit style, row-major: 0 fire drill (a fire bell), 1 coffee break (a steaming mug), 2 team-building (two paper hands in a trust fall), 3 HR complaint (a complaint form with a red flag), 4 double shift (a punch card with two holes), 5 walkout (a dropped tool and a picket sign with no words), 6 audit (a magnifying glass over a ledger), 7 performance review (a clipboard with a star rating, no numbers), 8 power cut (a light bulb, dark, with a spark), 9 mandatory fun (a paper party hat and streamer) | `BattleControls.tsx` incident cards (today every incident shows the memo tile icon) |
| B6 | `red_tape_complaint` | `redtape/red_tape_complaint.webp` | 256×256 | yes | no | The Red Tape complaint served on a hero: a cream complaint slip tied with a loop of red tape, a tiny ember seal on the knot | the battle intro's "Red Tape complaint" button (`BattleControls.tsx`, today the generic `red_tape` ribbon emblem) |

## Manifest: `art-source/v1-library/manifest.json`

```json
{ "schemaVersion": 1,
  "entries": [
    { "id": "binder_page_v1", "file": "casefiles/binder_page.webp", "kind": "surface", "width": 1024, "height": 1536, "alpha": false, "tile": "none" },
    { "id": "mugshot_wall", "file": "casefiles/mugshot_wall.webp", "kind": "surface", "width": 512, "height": 512, "alpha": false, "tile": "xy" },
    { "id": "room_records", "file": "rooms/special_rooms.webp", "kind": "icon", "cell": 1, "x": 256, "y": 0, "width": 256, "height": 256, "alpha": true, "tile": "none" },
    { "id": "synergy_thread", "file": "remodel/synergy_thread.webp", "kind": "fx", "width": 512, "height": 64, "alpha": true, "tile": "x" }
  ] }
```

One entry per id in the tables. Sheet cells get one entry each, with exactly these ids:
- `special_rooms`: `room_break_room`, `room_records`, `room_furnace`;
- `division_tabs`: `tab_hq`, `tab_postal`, `tab_kitchen`;
- `photo_kit`: `clip_silver`, `clip_brass`, `corner_black`, `corner_kraft`;
- `incidents`: `incident_fire_drill`, `incident_coffee_break`, `incident_team_building`, `incident_hr_complaint`,
  `incident_double_shift`, `incident_walkout`, `incident_audit`, `incident_performance_review`, `incident_power_cut`,
  `incident_mandatory_fun` (these suffixes are the engine's `INCIDENT_IDS`; do not rename them).

`kind` is one of `surface`, `frame`, `stationery`, `stamp`, `plate`, `tab`, `icon`, `kit`, `fx`; `tile` is one of `xy`,
`x`, `none`.

## Validator: `art-source/v1-library/validate.py`

Model it on `art-source/theme-library/validate.py`. Run it with `python3 -I art-source/v1-library/validate.py`. On success
it prints one line starting `PASS:`. It checks:
- every manifest id exists, files exist, sizes match;
- alpha mode matches (`alpha: false` files have no alpha channel);
- sheet cells keep the 12 px transparent margin and used cells are not empty;
- `tile: xy` and `tile: x` files tile seamlessly (opposite edges: mean absolute difference under 6/255);
- the two card frames have a fully transparent portrait window at the rectangle of the company-library frames.

## Also

- `README.md`: a gallery of every file, each shown on cream and on basalt.
- `NOTES.md`: your QA notes (2×2 tiling checked, sizes viewed at 28 px for icons, palette sampled, frame windows measured).
- Do not touch `src/**`. Claude processes the library into the runtime and replaces each CSS stand-in, keeping the CSS
  as the fallback when a file is missing.
