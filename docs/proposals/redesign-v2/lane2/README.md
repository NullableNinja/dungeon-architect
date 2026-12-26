# Redesign v2 · Lane 2: the crew rooms

Open any `index.html` straight from disk (no server, no build). Each one has its own state switcher, before/after toggle (or press **B**), annotations and the kit's live checks.

| Room | Prototype | States |
|---|---|---|
| Crew (Org Chart) | [crew/](crew/index.html) | fresh · 3 h · 20 h · 306 crew · select → merge 3 |
| Monster file | [monster-file/](monster-file/index.html) | fresh Lv 1 · 3 h merge hold · 3 h merge worth doing · 3 h idle · 20 h gear |
| Tavern | [tavern/](tavern/index.html) | fresh (free hires) · 3 h · 20 h · 20 h Max · the hire reveal |
| Staffing | [staffing/](staffing/index.html) | 3 h · 20 h · all filled · edit posts (drag) · from the Dungeons board |
| Temp Agency and acting supervisors | [temp-agency/](temp-agency/index.html) | locked · open · temps on duty · acting supervisor |

The flows connect. Crew tile → monster file (`?m=uid`). The file's Merge tab, when short of copies → Tavern. Tavern back → Crew (or Town with `?from=town`). The Crew status chip and dock → the Posts sheet → Edit posts (`staffing/?board=n`) → Temp Agency. The Dungeons board → `staffing/#d=n` with a "‹ Dungeon 3" back.

- [AUDIT.md](AUDIT.md) has the live walk: 36 confusions, taps, render cost, and 40 before screens in `before/`.
- [DESIGN.md](DESIGN.md) has the lane rules L1–L7 and the proposals for Tommy P-L2-1..3.
- [PERF.md](PERF.md) has before → after.
- Data: `tools/lane2.data.ts` → `shared/lane2-data.js`, real numbers from the golden saves via the v0.30.0 engine.
- Shared code: `shared/lane2-model.js` (rules as presented), `shared/lane2-ui.js` (tile, Posts sheet), `shared/lane2.css` (kit tokens only).
