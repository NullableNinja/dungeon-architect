# Dungeon Architect — papercraft art direction & asset handoff

**Revision:** 0.1 · 2026-12-19 (America/Chicago)
**Decision:** DEC-024 and DEC-027 — approved visual direction; implementation guidelines below are working defaults unless explicitly approved as final.
**Audience:** Claude, Codex / ChatGPT, future art agents. Tommy is creative director and final visual approver.

## 1. Visual target

An absurd fantasy dungeon corporation made of layered, hand-cut cardstock. Imagine a living miniature stage set: angled paper edges, restrained paper fibers, stacked physical layers, tiny offset shadows, flat colors and instantly readable silhouettes. The company can look hilariously professional even when its employees are monsters. Its dungeons should feel crafted, not digital paintings or pixel art.

- **Shapes:** angular, irregular cut-paper planes; deliberately exaggerated proportions, shapes and expressions; readable at small sizes. Use only a few meaningful surface details. No heavy outlines, smooth airbrushed rendering, plastic sheen, photographic realism, bulky 3D perspective, or pixelation.
- **Texture and light:** restrained tactile cardstock grain, tonal facets, shallow shadow between stacked pieces. Proposed consistent upper-left key light; darken rear layers and keep actors visually forward. Avoid noisy texture, gradients that simulate glossy surfaces, overbearing drop shadows and baked motion blur.
- **Color:** warm cream / parchment, deep plum or indigo, muted burgundy, terracotta, earthy green, ochre/gold. Use a controlled color hierarchy: dark cavern backs; warmer frames/floors; character and interaction accents distinct from scenery. Reserve saturated highlights for meaningful threats, treasure and feedback. Test contrast rather than trusting a concept palette.
- **Satire:** company insignia, paperwork, receipt slips, repair tools, permits, badges, stern bosses, ridiculous hazard notices. Use humor through actual objects, expressions and copy; no decorative text competing with gameplay.
- **Originality:** create Dungeon Architect-specific assets. Do not reproduce existing games, Dojo Deckbuilder characters or proprietary assets.

### Proposed starting swatches (not locked production colors)

| Use | Starting value |
|---|---|
| Parchment / readable light surface | `#F5E5C8` |
| Deep cavern plum | `#362833` |
| Paper burgundy | `#77384A` |
| Terracotta | `#B66B47` |
| Forest / goblin green | `#687343` |
| Gold / treasure | `#E3AE50` |
| Dark ink text | `#2C242B` |

These are illustrative working swatches, not sampled or color-managed production targets. Adjust after phone contrast testing; pair danger, success, selection and disabled states with icons, text and/or patterns instead of color alone.

## 2. Approved-direction reference gallery

The two new dungeon references and two earlier character explorations below are original generated concept images, stored here as dimension-preserving WebP copies (1536 × 1024). The [HQ and active-run concepts](../09_VISUAL_AND_NAVIGATION.md) complement them. These files are a visual standard **for direction**, not atlases, final sprite files, UI state, approved roster or game mechanics. Keep them in docs, out of the game's runtime bundle.

### Abandoned Basement — dungeon composition

![Papercraft cutaway with entrance, trap corridor, barracks, forge, mimic room and lord's chamber](concepts/basement-cutaway.webp)

The layered cave shell and scenic rooms give a strong sense of a living dungeon. Reception, stairs and the throne are expressive visual ideas, not extra P00 room slots or mechanics. Its landscape composition is inspirational; **do not use this picture as the fixed playable board**. The portrait run UI constructs a path dynamically from room instances.

### Abandoned Basement — room module atlas concept

![Four papercraft room concepts: Spike Corridor, Goblin Barracks, Mimic Nest, Blacksmith](concepts/basement-room-collection.webp)

The four scenes share a straight-on cutaway, readable floor plane, cardstock frame and consistent scale. Recreate the visual grammar with reusable components, not by cropping the composite. Match the P00 data contracts; images do not define monster count or effects.

| Existing room ID | Visual identity | Important distinction |
|---|---|---|
| `SPIKE_CORRIDOR` | Triangular spikes, hazard marks, worn stone and an open walkway | Path; no occupant slot. Installed trap is an independent object; do not paint permanent spikes over moving actors. |
| `GOBLIN_BARRACKS` | Green banners, bunks, weapon rack, warm lantern | Path; two occupant anchors, one trap anchor; beds and furniture stay behind actors. |
| `MIMIC_NEST` | Deep plum cave, treasure, chest shapes, faceted gems | Path; one occupant and trap anchor. The actual mimic is a separate animated entity, not permanently baked into room scenery. Treasure props do not create inventory. |
| `BLACKSMITH` | Forge fire, anvil, hanging tools and warm terracotta | Support attachment, never a traversal room. Connector visually identifies its associated path room; no hero or occupant drawn in an unsupported slot. |

An entrance / reception and a lord/core chamber can frame the vertical path where required; they are not additional buildable rooms. Only add them at the scope permitted by the [prototype spec](../05_PROTOTYPE_SPEC.md).

### Character style explorations (names / designs provisional)

![Character concept lineup A: King Grumwick, Mortimer Marrow, Brenda Bogsworth](concepts/character-lineup-a.webp)

![Character concept lineup B: Barnaby Bargain, Clank Ironfingers, Dame Terribly Professional](concepts/character-lineup-b.webp)

Use the angular expressive paper shapes, deliberately distinct silhouettes, tailored corporate-fantasy clothing, bold hands/props and face readability as style cues. The silhouettes can suggest a proud goblin executive, skeletal clerk, no-nonsense goblin manager, merchant mimic, forge worker, or absurdly officious armored paladin. Tommy is not settled on the characters; all six names, identities, body designs and roles in these sheets are provisional, including the champion example in the P00 spec. Do not add them wholesale as recruitable employees, hardcode a generated adventurer's appearance to a named character, or establish new canon, stats or dialogue. Existing prototype data remains authoritative. The [narrative brief](../10_NARRATIVE_AND_SCRIPT.md) governs approvals.

## 3. Modular scene construction (implementation contract direction)

Build a dungeon like interchangeable pieces of a paper stage set rather than drawing one entire castle per layout.

| Layer, back-to-front | Reusable purpose |
|---|---|
| Region environment/backplate | Cave walls or paper terrain with restrained detail; never ties to a particular room order |
| Room shell | Common frame, floor, doorway/connectors, boundary and slot dimensions; path vs support visual language |
| Room-specific dressing | Furniture, banners, lanterns, forge, treasure; non-interactive props behind actors; avoid crowding action floor |
| Gameplay objects | Installed traps, doors, occupants, heroes, equipment if applicable; separate stable ID-driven objects |
| Foreground trim | Shallow paper edge around bottom/sides; must not hide actor silhouettes, clickable areas or combat text |
| Transient effects | Folded paper slash, small sparks, smoke, confetti, little knockback/pose change, HP delta and status glyphs |
| Live UI | Labels, state badges, HP, room inspection, reorder/placement and controls; rendered text and accessible interaction, not painted into artwork |

**Layout:** consistent straight-on side/cutaway view with a horizontal floor baseline within each room; avoid mixing isometric or top-down tiles into this set. A portrait board presents the path vertically with readable entry → next → core flow, compact room modules and adjacent support attachments. Show active room clearly. Placement/reordering follows logical room instance IDs, with a support tile following its linked target, not a fixed screen index. Empty slots, locked slots, room order, combat locks and selection must be discoverable; allow button alternatives to drag-and-drop. Keep the path legible at 320–430 CSS px viewport width; scroll or simplify props if needed. The visual stage must not obscure pause/speed, hero stats, HP or required choices.

**Engine separation:** render room and trap IDs, instance ownership, occupants and event stream supplied by engine. Use data/asset lookup with clear fallback token when an asset is absent. Do not infer combat logic, attachment eligibility, HP, trap charges, items, movement or reward from artwork. Cosmetic effects consume events; no independent gameplay RNG, no animation-timing-dependent outcomes. At higher speed or reduced motion skip/coalesce animation without dropping events, information or rewards. Resume must reconstruct visual state from actual saved state.

**Characters:** preserve recognizable class silhouettes (e.g., signature armor, staff, sword shapes) independently of personality. Expression, stance or one prop can suggest a personality; the class and personality labels remain visible because all combinations are valid. A single character asset set should use consistent facing, canvas, floor anchor and silhouette scale for its poses. Prefer simple articulated paper transformations, restrained movement and clear reactions over dozens of one-use frames. Do not turn a concept pose into a required state; align animation list to actual gameplay first.

## 4. Production art handoff (proposed; finalize after P00)

### Source and export conventions

- Maintain layered editable source files separate from runtime exports. Name major layers (background, shell, dressing, traps, actors, foreground, effects); document anchor values, original reference, provenance and license/usage disposition.
- Separate room shell/backplate/dressing from occupants, traps and effects. Export standalone actors, props and overlays with true alpha transparency and clean edges, without parchment mats or baked labels; opaque background art only where intentional.
- Agree on common canvas/aspect, baseline and pivots before batches. **Proposed test canvas:** 512 × 320 px room module and 256 × 256 px character canvas with feet anchor bottom-center and consistent facing (hero toward downstream, defenders toward hero; provide mirrored/alternate facing only if asymmetrical gear requires it). These are test-sized working suggestions, not final assets or rendering requirements. Document changes before generation.
- Use stable asset keys mapped to existing content IDs, not display names. Example `rooms/SPIKE_CORRIDOR/shell.webp`, `rooms/GOBLIN_BARRACKS/dressing.webp`, `characters/GOBLIN_GUARD/idle.png`, `traps/NET/armed.png`. Preserve engine identifiers; the directory layout is illustrative until Claude and Codex agree on an asset contract. P00 need not create these folders.
- For each asset: stable ID/key, category and content ID, source/editable file, runtime path, width/height, alpha needed, relative anchor(s), intended layer, facing for actor, usage states, reference and review status. Missing/unapproved files get a deterministic neutral fallback rather than a failed build.
- Export small optimized WebP static art (alpha where appropriate) and PNG for crisp transparent source/exports when needed. No full-screen composite or unbounded generated art in runtime. Choose texture atlas/load strategies only after profiling, and lazy-load later region packs instead of shipping every world into initial load.

### Visual review checklist (per newly requested asset batch)

- [ ] Art matches paper references, palette, light direction and consistent camera/floor perspective.
- [ ] Distinct silhouette even at room-card/mobile size; floor anchors, entrances/exits and clickable controls clear.
- [ ] Actor/prop has correct transparency, consistent bounds, placement/facing and no baked UI or fake gameplay elements; all assets have stable keys.
- [ ] Modules tested in starter, reordered, empty, occupied, attached-support and active-combat layouts where those states exist. Attachment does not imply traversal.
- [ ] Room/actor health, trap/KO and effects agree with engine state, including pause and 1×/2×/4×.
- [ ] Actual phone-sized browser screenshot, no overflow/clipping, readable stats, touch/keyboard and reduced motion where applicable; physical-device and performance verification before final art approval.
- [ ] Capture dimensions, bytes, source path, screenshots, exact revision, unresolved defects and Tommy's approval status in work log. No unchecked item counts as accepted.

## 5. Stage the effort; responsibilities

| Stage | Claude — implementation lead | Codex / ChatGPT — architecture, art specification & independent QA | Tommy |
|---|---|---|---|
| P00, now | Use economical CSS/paper tokens for working Play, room/path, support, hero/monster states when assigned; maintain state-driven renderer and fallback; implement gameplay first | Keep references/spec aligned with canonical IDs, audit actual UI/engine behavior and mobile legibility, report mismatches | Playtest; confirm visual direction, not final asset set |
| D01–D02, after P00 validation | Agree common module/anchor data contract; integrate one tested room set and minimal actors in an isolated task | Propose asset manifest and a small approved representative room/actor/effect batch; test modular reuse, transitions and size budget | Approve representative slice before multiplying asset work |
| D03–D05 | Integrate only unlocked roster, HQ, marketplace, branch views at their gates | Review UI/asset consistency and separately assigned concept batches | Approve new character/room themes and UX |
| D06 | Optimize memory, atlases, load time and animations based on actual devices; support accessibility | Independent visual regression, mobile QA and receipts | Physical device experience and final visual acceptance |

**P00 is still a limited playable web prototype.** No full production artwork, elaborate renderer, new regions, expanded character roster, HQ/economy, or native build is authorized by this guide. No public playable deployment; repository docs only. Keep all implementation in agreed branches; read [workflow](../01_WORKFLOW.md) before claiming work, update [ledger](../../PROJECT_LEDGER.md) and tracked work log in every commit.

### Deferred thematic exploration (not assigned work)

Abandoned Basement is the initial region. Possible later sets: Goblin Industrial Complex (paper machinery / pipes); Department of Necromancy (cold bone paper / files); Infernal Accounting Office (burgundy contracts / gold); Royal Sewer Authority (folded drains / moss); Wizards' Retirement Home (weathered books / sleepy arcane props). Each could restyle the shell and dressing while keeping action anchors and the same functional interface. Names, mechanics and art remain proposals; put future work in the backlog if selected.

## 6. Revision history

- 2026-12-19 — v0.1: Tommy endorsed dungeon scene direction; captured four new concept sheets, modular/staged rendering principles, initial reusable asset handoff and review criteria. Character lineup remains provisional; production sizes, final palette and animation scope open. See DEC-027 and the matching ledger/work-log change ID.
