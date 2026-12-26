# Redesign v2 kit

Everything a room prototype needs, as static files (open from `file://`, no build).

| File | What |
|---|---|
| `kit.css` | Part A: Package D's approved component system (`ds-*`), unchanged. Part B: the v2 room grammar (`k-*`: room head, Next card, dock, notice, list grid, tiles, rows, detail hero, stats, ceremony, board status, choice cards, sprites). Part C: prototype chrome (`kp-*`). |
| `kit.js` | Builds the page from `window.ROOM`: phone at 390×844, state switcher, before/after toggle (or press **B**), Motion/Reduced switch, annotations, checklist, and **live checks** against LANGUAGE.md. Exposes `K`: chrome builders `K.hud`, `K.bar` (option `hide: [tab ids]` for tabs not unlocked yet), `K.head`, `K.titlebar`, `K.next`, `K.sheet`, `K.helpSheet`; numbers `K.fmt`, `K.num` (suffix drawn heavier, N10), `K.delta`, `K.rate`, `K.frac`, `K.amt`; the ladder (LANGUAGE §3b) `K.lock`, `K.softwall`, `K.ready`, `K.prestige`, `K.ladder`; onboarding `K.coach`; art `K.icon`, `K.sprite`, `K.game`, `K.gameIcon`; `K.toast`, `K.open`, `K.close`, `K.go(state)`. |
| `template/index.html` | The worked example. Copy it to `../<lane>/<room-id>/` (ids in `../ROOMS.md`). |
| `art/` | The core art set (UI icons, currencies, ranks, stamps, chests, monsters, heroes, gear, boards, tiles, theme, town building bases, fonts). Any other game image: `K.game('v05/…')` points at `src/v04/art/` without copying. `art/sizes.js` lists every image's bytes for the weight check. |
| `before/` | Live v0.30.0 screenshots at 390×844: `<room>-<save>.webp` for fresh, 3 h, 20 h. |
| `tools/snap.cjs` | Capture more befores from the live build with a golden save, and print DOM / long task / image KB. |

Rules: [../LANGUAGE.md](../LANGUAGE.md). Evidence: [../AUDIT.md](../AUDIT.md).

In-screen attributes: `data-open="id"`, `data-close`, `data-goto-state`, `data-goto-room`, `data-toast`, `data-act`
(handlers in `ROOM.act`), `data-hit="44"` (enlarged hit area), `data-cur="gold"` (currency counter),
`data-modal` on an overlay that the scrim must not close.

Character art is a 512×256 sheet of two poses; always draw it with `K.sprite(path)` (or `.k-sprite`).

Shell variants: a drill-in puts `K.titlebar(...)` as a sibling of the HUD (not inside the body) and adds `k-titled` to `.ds-body-host`; Board/Ceremony rooms without the bar add `k-nobar`.

**v2 skin (Tommy's mock-ups, `../reference/`):** kit.css §25 restyles every room automatically (panel, HUD, bar, buttons, chips, tiles). New pieces: `K.tabs`, `K.itemTile`, `K.pcard`, `K.detail`, `K.footbar`, `.ds-btn--outline`, `.k-toolrow`, `.k-arrow`, `.k-place`. See LANGUAGE §6b.
