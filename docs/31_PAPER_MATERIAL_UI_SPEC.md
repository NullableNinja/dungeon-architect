# Paper Material: engineering spec for the interface

**Date:** 2026-12-23 · **Owner:** Claude (lead dev, integrator) · **Art side:** [doc 30](30_PAPER_MATERIAL_ART_REQUEST.md) · **Status:** approved direction.

- **Tommy:** "Google Material Design meets Paper Mario", papercraft above almost all else.
- **Spring ruling (approved):** spring easing only on pop-ups, rewards, stamps and tokens. Lists, rows, tabs and drawers do not bounce.

This spec makes the locked Corporate Hell interface (black, crimson, hot pink, gold art deco) **out of paper**. It changes no gameplay, ids or saves. One rule runs through all of it: *every surface is a piece of card with a visible thickness, lit by one lamp at the upper left; nothing glows.*

---

## 1. Tokens (`src/v04/ui/paper.css`, loaded after `v07.css`)

```css
:root {
  /* materials: face / core edge (the cut side, visible bottom-right) */
  --pm-edge-black: #4a2a30; --pm-edge-black-base: #3a1d25; --pm-edge-crimson: #5e0718; --pm-edge-hot: #a0124f;
  --pm-edge-gold: #8a5a1c; --pm-edge-cream: #cdb79c; --pm-edge-manila: #9c7a45; --pm-edge-mint: #1f8f66; --pm-edge-arcane: #5b3fc0;
  --pm-manila: #d9b77e; --paper-edge: #fffaf0;
  /* elevation: light upper-left, so every offset has x >= 0 and x ~ y/2; --pm-e is the element's core edge colour */
  --pm-z1: 1px 2px 0 var(--pm-e, var(--pm-edge-black)), 2px 3px 2px rgb(0 0 0 / .35);
  --pm-z2: 1px 3px 0 var(--pm-e, var(--pm-edge-black)), 2px 4px 3px rgb(0 0 0 / .40), 4px 10px 14px rgb(0 0 0 / .25);
  --pm-z3: 2px 4px 0 var(--pm-e, var(--pm-edge-black)), 3px 6px 4px rgb(0 0 0 / .45), 8px 16px 24px rgb(0 0 0 / .35);
  --pm-z4: 2px 5px 0 var(--pm-e, var(--pm-edge-black)), 4px 8px 6px rgb(0 0 0 / .45), 12px 24px 40px rgb(0 0 0 / .50);
  --pm-z5: 3px 6px 0 var(--pm-e, var(--pm-edge-black)), 6px 12px 8px rgb(0 0 0 / .40), 16px 32px 52px rgb(0 0 0 / .50);
  --pm-bevel: inset 1px 1px 0 rgb(255 255 255 / .09);
  --pm-drawer: inset 0 1px 0 rgb(255 255 255 / .12), 0 -10px 28px rgb(0 0 0 / .55);
  /* motion */
  --pm-t-fast: 120ms; --pm-t-base: 200ms; --pm-t-slow: 320ms; --pm-t-ceremony: 600ms;
  --pm-ease-out: cubic-bezier(.2,.8,.2,1); --pm-ease-in: cubic-bezier(.4,0,1,1);
  --pm-spring: cubic-bezier(.34,1.56,.64,1); --pm-flutter: cubic-bezier(.15,.7,.3,1);
}
```

**Z-index bands follow elevation:**

| Level | z-index |
|---|---|
| z0 | 0–9 |
| z1 | 10–19 |
| z2 | 20–29 |
| z3 | 30–49 |
| z4 | 50–69 |
| z5 | 70–89 |

The Home PLAY/REPLAY button is z2, so it never draws over a drawer (the phase-1 bug).

**Materials:**

| Material | Face | `--pm-e` | Texture (art-source/ui-kit/textures) |
|---|---|---|---|
| Black card | `--ink-2` / `--ink-1` | `--pm-edge-black` / `-base` | `panel_ink` at 0.35 opacity |
| Desk (z0) | `--ink-0` + lamp pool `radial-gradient(120% 80% at 20% 0%, #2c0a1366, transparent 60%)` | — | `panel_ink` at 0.2 |
| Crimson card | `--crimson` | `--pm-edge-crimson` | `card_crimson` (doc 30 batch 2) |
| Gold foil | `--gold6` + static sheen `linear-gradient(120deg, transparent 35%, #fff4c866 48%, transparent 60%)` | `--pm-edge-gold` | `brass_foil` at 0.5 |
| Cream bond | `--paper6` | `--pm-edge-cream` | `paper_aged`; ledgers use `paper_ledger` |
| Manila | `--pm-manila` | `--pm-edge-manila` | `paper_manila` (batch 2) |
| Mint, arcane vellum | `--mint`, `--arcane` at 70% | `--pm-edge-mint`, `--pm-edge-arcane` | `vellum` for arcane (batch 2) |

**Text rules:**

| Text | Rule |
|---|---|
| Body | Printed: flat ink, no shadow. |
| Display titles ≥ 18 px on dark | Keep the 2 px crimson misregistration offset. **Remove it below 18 px and on cream.** This fixes the illegible "EXECUTIVE SEARCH" and "SOUL FINE-TUNING". |
| Labels | Foil-stamped: `text-shadow: 0 1px 0 rgb(0 0 0/.5)`. |
| Numbers on foil | Embossed: `text-shadow: 0 1px 0 #fff1c2`. |
| Stamps | Rotated −6° to −9°, `mask-image: url(ink_speckle)`, 85–92% opacity. |

---

## 2. Utility classes and component mapping

### 2.1 Classes

| Class | Purpose |
|---|---|
| `.pm-card` | Black card at z2 |
| `.pm-chit` | Round z1 disc: category rim layer, black face, core edge |
| `.pm-doc` | Cream document at z4: grain, 2 px deckle, page-curl shadow at the lower right |
| `.pm-manila` | Manila surface |
| `.pm-foil` | Gold foil face and sheen; the sheen animates only on press or reward |
| `.pm-holo` | Absurd-rarity rim: a slow `background-position` loop, limited to visible rims |
| `.pm-tab` | Folder tab |
| `.pm-torn-bottom`, `.pm-receipt`, `.pm-perf` | Torn, receipt-tooth and perforated edges (clip-path or mask) |
| `.pm-lift` | z1 to z3: `translateY(-3px)` plus the shadow swap, 160 ms ease-out |
| `.pm-press` | `translate(1px,2px)` onto its edge, 80 ms; release in 140 ms (spring only on game-feel controls) |
| `.pm-popup` | `rotateX(-90deg)` to 0 from a bottom hinge (perspective 700 px), 320 ms `--pm-spring` |
| `.pm-flip` | `rotateY` 0 to 180°, 360 ms ease-in-out, face swap at 50% |
| `.pm-stamp` | Scale 1.6 to 0.94 to 1 at −8°, 260 ms, plus a 2 px parent nudge |
| `.pm-flutter` | Confetti host: at most 24 pieces, transform and opacity only |
| `.pm-standee` | Figure plus a 10 px base tab plus a contact shadow |
| `[data-z="1".."5"]` | Elevation and z-index band |

### 2.2 Mapping (existing classes adopt the tokens in place; no markup rewrite except where marked *new markup*)

| Component | Today | Paper Material |
|---|---|---|
| `.v4-primary`, `.v5-roll`, `.v6-play` | Glossy hot-pink-to-crimson gradient, inset shadow | Flat crimson card, z2, `--pm-e: var(--pm-edge-crimson)`; a 2 px hot-pink foil top bevel; the horn trim on PLAY becomes a gold foil layer. Remove the brightness/drop-shadow pulse; replace it with a 2 s lift "breath" or nothing. |
| `.v4-buy`, gold FREE/MAX/HIRE | Gold gradient | `.pm-foil`, z2, embossed numerals |
| `.v4-secondary`, chips, `.v6-chip` | Hairline gold outline | Black card z1 with a gold foil edge strip on the top and left |
| `.v4-tabs`, `.g6-tabs` | Crimson gradient trapezoid | `.pm-tab` folder tabs; the active tab is crimson z2, pulled up 4 px |
| `.v4-header`, wallet | Flat strip | Black card z2 strip; the gold rule becomes foil tape; currency icons from the ui-kit (bones and gems replace the CSS glyphs) |
| `.v6-drawer` | Ink sheet sliding up | z3 black-card folder: `--pm-drawer`, opening from `translateY(24px) rotateX(10deg)` in 240 ms ease-out, no overshoot |
| `.v6-sheet`, statement, Incident Report, explainers | Cream sheet with an inset rule | `.pm-doc`; the statement gets `.pm-receipt`; explainers pop up |
| `.v5-node` (tiles) | Black disc, neon ring and glow | `.pm-chit`; face = ui-kit or biome tile art masked to a circle (`clip-path: circle(38%)` over the slab); category rim layer; reach = `.pm-lift` plus the `pennant` ornament; no glow |
| `.v5-plan-paths` | Pink dashes with a glow | Stitched thread: cream dashes on a 3 px crimson ribbon; gold for shortcuts |
| `.v5-plan-room` | Scene in a gold box | *New markup:* a pop-up diorama (scene card on a bottom hinge plus a floor tab plus the `sign_plate` ornament with the room name). The next gate plays `.pm-popup` once; a cleared room folds to `rotateX(70deg)` with a CLEARED stamp. |
| `.v5-die` | Flat cream square | Paper cube: three visible faces with fold seams, tumbling 520 ms |
| `.v5-alarm-track` | Gradient bar | Ruler strip; the gates are `wax_seal` ornaments; `wax_seal_broken` when the alarm fires |
| `.v4-hpbar` | Gradient | A card strip in a slot (flat crimson or mint); damage chips a shard off |
| Fighter name pills | Dark capsules | Printed name tags (cream for crew, crimson for heroes) |
| `.v4-gear-icon` rarity wells | Pastel rounded fills | Black card tile plus a 3 px rarity **rim layer** with its own edge; legendary gold foil, mythic crimson foil, absurd `.pm-holo`. Remove every `0 0 Npx` glow. |
| `.g6-chest` (CSS chests) | Vector chests | ui-kit chest art (delivered) |
| Coach panel | Ink panel | One-line chip plus the `pointer_finger` ornament on the real control (WP-04) |
| Toasts, level-ups | Ink cards overlapping titles | Pinned notes at z5 with `tape_a`, from the top right, at most 2 visible plus "+N" |
| Strategy Board nodes | Ink boxes | Cream index cards with a `map_pin`; approved = an APPROVED stamp |
| Case Files empty slots | Grey silhouettes | A dashed "cut here" outline on a cream page |
| Emoji and Unicode fallbacks (`art.tsx`, `art05.tsx`, the close cross, the settings cog and arrow characters) | Emoji | A blank die-cut disc with initials; the close cross becomes a paper-clip close; arrows become die-cut card arrows (inline SVG). **No emoji anywhere in the UI.** |

---

## 3. Characters: bake the white die-cut edge in the processor

Today `.v4-sprite`, `.v5-char` and `.v5-mon` stack **five `drop-shadow` filters** (four for the outline and one for the shadow; `v06.css`, "Papercraft cut-out outline"). That is 40–75 filtered layers per screen, and each re-rasterises on every pose swap. Replace them as follows:

1. **The processor** (`tools/process-v05-art.py` and the new library steps) adds `outline(cell)` per 256 or 512 px cell, before strips are packed:
   - `r = round(0.024 × cell side)` (6 px at 256, 12 px at 512);
   - `ring = alpha.filter(MaxFilter(2r+1)) − alpha`, filled `#fffaf0` at full opacity;
   - plus a 1 px inner line `#d9c6ad` at 40%;
   - composite the original over it;
   - add the outline settings to the cache key.

   **Applies to:** heroes, monsters, staff, Directors, investors, champions' busts, paper-kit emblems, ornaments, chit faces, gear icons (2%), chests and currency icons.

   **Not to:** stages, boards, textures, stamps or fx (fx stay cut paper without an edge).

   **Safe:** every existing library cell has at least 22 px of clear margin; new art is required to keep 12 px (doc 30 §2).
2. **CSS:** delete the four outline drop-shadows. The figure's shadow becomes a contact-shadow element: an ellipse 70% of foot width and 14% tall, `radial-gradient(closest-side, rgb(0 0 0/.45), transparent)`, offset +6% right and +2% down. It squashes on hits.
3. **Status tint:** one `drop-shadow(0 0 0 <colour>)` is allowed only on a fighter that currently has a status: burn `#3a2420` at 40%, shock `#ffe66b` (flickering 1 frame in 4), freeze pale cyan vellum overlay. **No fill tints:** today's green hit flash becomes a paper bend (`skewX(-6deg) scaleY(.94)`, 60 ms, back in 120 ms `--pm-spring`).
4. **Damage in paper:**
   - below 50% HP: the `torn_corner` ornament at the top right;
   - below 25%: `crease` at 30%;
   - KO: crumple (`scale .6`, `rotate -18deg`, 420 ms) plus `ko_puff`;
   - downed thumbnails: greyscale plus `crease`.

---

## 4. Reward moments (WP-06) and the shared kit

`ui/RewardMoment.tsx` composes the paper kit. **Every moment skips on tap and respects `prefers-reduced-motion`** (an instant swap, no confetti).

| Moment | Sequence |
|---|---|
| Hire | `.pm-popup` of a CV (`.pm-doc` plus `paper_clip` plus portrait) → **HIRED** stamp → "posted to <room name>" |
| Contract reveal | `envelope_closed` → `seal_break` fx and `wax_seal_broken` → foil flash = the **rarity rim colour**, not light → the standee drops in (`.pm-standee`, spring) → name stamped → post choice |
| Merger | Three cards slam (translate to centre, 200 ms ease-in) → `merger_slam` fx → **MERGED** → `foil_star` × stars |
| Chest | ui-kit chest closed to open → cards dealt face-down (`card_back`) → `.pm-flip` one at a time, **rarest last**; `confetti_burst` for rare and above |
| Daily claim | The objective card gets **CLAIMED**; gems count up |
| Collect all (WP-05) | `haul_header` sheet → `coin_chips` fx → an odometer count-up on the top bar → **COLLECTED** |
| Dungeon clear | The boss-room sign folds; **CLEARED**; `confetti_burst` |
| Outcome statement | Lines count up one by one on a `.pm-receipt`; APPROVED or WRITTEN OFF stamp |

**Fallbacks** until doc 30's batches land:
- CSS card backs and envelopes (a crimson card with a gold border);
- `.v6-stamp` text stamps with the ink mask;
- CSS confetti (the existing `v61-confetti` restyled with two-tone pieces).

---

## 5. Loaders (once each batch merges)

| Art | Library and sheet | Runtime (processor output) | Loader |
|---|---|---|---|
| Emblems, ornaments | `paper-kit/emblems_01`, `ornaments_01` | `src/v04/art/paper/<id>.webp`, 128 px | `PaperIcon({ id })` in a new `art08.tsx`; ids from `paper-kit/manifest.json` |
| Chit faces | `paper-kit/emblems_01` cells 4–6 | same | `BoardTileIcon` extended for `break_room`, `records`, `furnace` |
| Card back, haul header | `paper-kit/card_back`, `haul_header` | 256×384, 512×256 | `PaperImage({ id })` |
| Stamps (11 to 16) | `ui-kit/stamps/<id>.webp` | 512×256 | `Stamp` uses the art when present; otherwise the CSS stamp |
| Textures | `ui-kit/textures/*` | as-is (WebP) | CSS custom properties `--pm-tex-*` set from the import URLs |
| New monster looks | `roster-library/roster_NN` | `src/v04/art/v05/monsters/<look>.webp` strips | Existing `MonsterSprite` (`monsterLooks.json` gains the 24 types) |
| `fx_paper_01`, `fx_career_01` | `fx-library` | `src/v04/art/v05/fx/<id>.webp` | Existing `FxSprite` |
| Briefing header and objectives | `company-library/briefing/*` | 512×128, 128 px | `DailyBriefing.tsx` |
| Room names | `src/v04/content/roomNames.json` | — | Validated loader with a fallback to today's names |

---

## 6. Performance budgets (mid-range Android, 390×844)

- **Filters:** at most 12 elements with `filter` on screen at once, none inside a scrolling list, and none animating per frame. z1 and z2 depth uses hard pseudo-element edges with no blur (`::before` face plus `::after` edge with the same clip-path, offset `1px 2px`), because **`clip-path` clips outer `box-shadow`**. z3+ elements put `filter: drop-shadow` on an unclipped wrapper.
- **Grain:** never a live `filter: url(#feTurbulence)`. Use the ui-kit WebP textures (or, until then, one SVG data-URI `background-image` per material) on a pseudo-element. Do not use `mix-blend-mode` or `background-blend-mode` on large or scrolling surfaces.
- **Board backdrop:** bake the colour grade into the processed board WebP (lighter: about 0.85 brightness and a warm vignette, instead of today's 0.66 CSS filter chain), then drop the CSS filter.
- **Animation:** confetti at most 24 pieces; `will-change` only while animating; the foil sheen only on press or reward; `.pm-holo` is the only infinite animation.
- **Check:** a Chrome performance trace of a 4× battle and the Home board shows no long frames (> 50 ms) from paint on a 4× CPU-throttled profile.

---

## 7. QA

- **Viewports:** screenshots at 390×844 and 360×640 of every screen in the phase-1 audit list.
- **The checklist:**
  - no glow;
  - every shadow points down-right;
  - every surface has a visible edge;
  - no emoji;
  - drawers above the PLAY button;
  - labels readable;
  - no horizontal scroll (WP-13).
- **Reduced motion:** turn on `prefers-reduced-motion` and repeat the reward moments.
- **Tests:** existing UI tests pass unchanged. The art processor test covers the outline bake: ring width, colour, and the cache key change.
