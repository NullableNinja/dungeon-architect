# True-scale characters (CS batches)

**Status:** intake ready (stream A1, 2026-12-27). Commissioned by Tommy: "characters are at the heart of the art problem". Today every monster and hero is drawn to fill its cell, so in the game a slime and an ogre render the same size, and small, detailed creatures out-scale simple humans. This library redraws them **on one shared floor line, at true relative heights**, with the same paper texture, outline and lighting.

## The canvas (every character, every pose)

- Each look is **one RGBA PNG strip, 1536 × 768**: the **idle** cell (x 0–767), then the **action** cell (x 768–1535). Both face the way the look faces today: heroes face left, monsters face right.
- **Floor line: y = 720** in both cells. The lowest painted pixel (feet, tail tip, slime base) sits on it. A floating creature's lowest point sits `hover` × 380 px above it.
- **A human adventurer is 380 px tall**, from floor to crown. Everyone else is drawn at their **size factor** × 380, from `src/v04/content/sizes.json`:

| Size | Factor | Height | Who (today's table; Tommy may tune it) |
|---|---|---|---|
| tiny | 0.45 | 171 px (about knee-high) | slime intern, mimic accountant, gremlin IT, wisp consultant (hovers 0.3) |
| small | 0.7 | 266 px (about chest-high) | goblin grunt and shaman, imp marketing, spider HR, hellhound courier, gargoyle night guard, kobold trap technician |
| medium | 1.0 | 380 px | **all eight hero classes**, skeleton clerk, mummy, cultist, succubus, lich, plague doctor, fallen angel; banshee and wraith (hover 0.12), djinn (hover 0.1) |
| large | 1.4 | 532 px | ogre bouncer, orc union rep, minotaur, werewolf, chimera; beholder (hover 0.2) |
| huge | 1.8 | 684 px | brimstone golem, hydra, dragon CFO, kraken, archdemon VP |

- The idle pose stands at that height, within ±10%. The action pose may lunge, crouch or raise an arm (±18%) but keeps its feet on the floor.
- **Keep 27 px clear** on the left, right and top of each cell, for the baked white die-cut edge.
- **Do not paint the white edge.** The pipeline bakes the same edge on every character (doc 51 A1), so it is even on a slime and a dragon. Today's fit-to-box art bakes it at different scales, which is part of the problem.
- **Same house material:** layered cut cardstock with real thickness, light from the upper left, restrained grain (doc 51 A6, A7), and each character's approved costume and colours. **No text or numerals.**

## Delivery

- Masters: `art-source/character-scale/<look>.png`, where `<look>` is an **existing look id**. Hero looks are listed in `src/v04/engine/appearances.json` (for example `knight_a_01`) and monster looks in `src/v04/engine/monsterLooks.json` (for example `ogre_bouncer_a_01`). Each redraw replaces that look one for one, so saves and rosters keep working.
- Manifest: `art-source/character-scale/manifest.json`:
  ```json
  {"schemaVersion": 1, "library": "character-scale", "entries": [
    {"look": "knight_a_01", "kind": "hero", "id": "knight", "file": "knight_a_01.png", "batch": "CS1"}, …]}
  ```
  Complete batches in order.
- Runtime: run `python3 -I tools/process-v05-art.py`, then `python3 -I tools/bake-paper-outline.py`. The processor writes the 512 × 256 runtime strip and measures where the art sits (`src/v04/engine/lookMetrics.json`). The game draws it at true scale where the `trueScale` switch is on.
- Gate: `python3 -I art-source/character-scale/validate.py --batch CS<n>` must print `PASS: <n> looks`. It checks the size, the floor, the height for the size class, the margins and that no white rim is painted.
- Contact sheet `art-source/character-scale/gallery/cs<n>.webp`: every look of the batch in one row on a shared floor line, at display scale, with a knight for reference, on cream and on basalt. Use the same row as Tommy's draft.

**CS1 (pilot):** one look of each type in Tommy's draft row (slime, goblin, a human hero, ogre), plus one look of each of the eight hero classes, so the human baseline is set before the rest. Later batches follow the queue.

> Copy-paste prompt: "Redraw Dungeon Architect's characters at true scale, batch CS<N>, exactly as
> `art-source/character-scale/CHARACTERS.md` says: each look an RGBA 1536 × 768 strip (idle, action) on the floor line
> y = 720, a human 380 px tall and every other type at its size factor from `src/v04/content/sizes.json`, the same paper
> texture, light and approved costumes, no white edge (the pipeline bakes it), no text. Name each file after the existing
> look it replaces, write the manifest, run the processor and the outline bake, pass
> `art-source/character-scale/validate.py --batch CS<N>`, build the contact sheet, and open a PR from
> `codex/character-scale-cs<N>`."
