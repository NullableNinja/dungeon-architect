- Change ID: 20261227-codex-row2-board-world-002
- Date: 2026-12-27 UTC
- Actor: Codex, source art and integration QA
- Branch: `codex/row2-board-late-hq`
- Base: `c0c3a52e` on PR #114
- Scope: The Server Pits, Inhuman Resources, The Brand Pit, Hall of Litigation and The Executive Floor

## Artwork

The Server Pits use perforated basalt and muted green service markings. HR uses worn rose fibers, the Brand Pit uses dark plum printed surfaces, Hall of Litigation uses chalk-blue checks, and The Executive Floor uses subdued olive marble and restrained brass. Each set includes 16 themed tiles, a 29-piece modular board kit and the classic board generated from its floor. The modular set includes the landmark, three progressively larger entrances, twelve arena-specific props, four route plates, eight decals and the floor.

The tile, route slab and decal masks carry through exactly. The source stand-ups retain the existing baseline allowance and narrow paper edge. The game uses the same art keys, atlas indices, registries and renderer placement.

## Evidence

- The exact install scope is 35 source files and 230 processor outputs across 80 tiles, 145 board-kit pieces and five classic fallbacks. The cache has exactly 230 changed keys and the first group’s output is outside this branch diff.
- Both stock source validators passed with all 15 kits present. Compiler metadata matched the current board and tile registry. The five q82 floors had opposite-edge mean differences of 1.58 to 3.07 channel points, below the six-point limit.
- Visual contact was checked from the processed runtime WebPs on cream and basalt, with board kit pieces placed together on each floor.

## Commit record

`<!-- change: 20261227-codex-row2-board-world-002 -->`
