# v0.4 Monster Crew — source art handoff

DEC-037 • Content & art branch `codex/v04-content-art` • Review PR #6. Claude owns runtime slicing, compression, UI, event animation and deployment. These are **30 original static source illustrations**, not an animation atlas. Use the exact stable stems as IDs; all are WebP quality 90 (the prompt explicitly allows WebP), not PNG. No v0.3 art substituted. The original generation files are retained separately in the work environment; these are the normalized source deliveries.

## Delivery manifest and acceptance evidence

| Folder / sheet | Files | Canvas px | Alpha / layout |
| --- | ---: | --- | --- |
| `monsters/<id>.webp` | 8 | 1024×1024 | right-facing, transparent |
| `adventurers/<class_or_champion_id>.webp` | 11 | 1024×1024 | left-facing, transparent |
| `backgrounds/battle_{basement,crypt,vault}.webp` | 3 | 1536×1024 | opaque, clear lower standing band |
| `backgrounds/bg_{tavern,blacksmith,company}.webp` | 3 | 1024×1536 | opaque, calmer top for title |
| `icons/gear-{weapons,armor,trinkets}.webp` | 3 | 1024×1536 each | 4×6 of 256px, 20 used, last 4 empty |
| `icons/ui.webp` | 1 | 1024×1024 | 4×4 of 256px, all 16 used |
| `icons/ranks.webp` | 1 | 1024×1024 | 4×4 of 256px, first 12 used, last 4 empty |

Total: 30 images (19 characters, 6 scenes, 5 sheets), 88 independently illustrated icon/badge cells, 16 exactly transparent unused cells.

## Source processing and visual review
- Rejected first more realistic drafts of adventurers and icon sheets; restyled them against crew/reference materials so the delivered set has clear angular layered cardstock, warm gold/burgundy/plum accents, simplified silhouettes and readable props. All selected source images were individually generated, not borrowed. Inspected all 30 via contact sheets and individual spot checks. Characters face the assigned direction and preserve identity/props.
- Generation provided 1254-square sprites/some atlases instead of 1024, and some grid objects crossed cell boundaries or had incomplete alpha. Original sprites were mechanically resized on transparent canvases: target 717px visible silhouette at threshold alpha >40 and ~901px lower bound on 1024px canvas (center X=512). Sheet objects were mechanically regrouped by visible alpha components, assigned to row-major cells, and centered into the specified 256px grid with max 194px content envelope. No separate runtime icons were committed; source sheet row and column identity remains unchanged. Rechecked every cell after packaging (minimum actual nonzero alpha margin 31px; all unused cells exactly alpha 0). Gear cells follow the corresponding slot order in `src/v04/content/gear.json`. UI order and rank escalation reviewed visually. UI soul is blue.
- Backgrounds are already the exact requested dimensions and opaque. Battle lower ~40% works as staging space; the tavern bartender is the only intended figure in building scenes.
- Source art has mild alpha antialiasing/soft paper shadows (some pixels near rather than exactly 255; intentional), occasional abstract heraldic or pictogram details on badges/clipboards, and minor differences in pose/costume/prop shape. Champion emphasis is baked chiefly as gold accents and silhouettes, not a consistent emissive halo; add subtle runtime gold glow if desired. No lettering intentionally inserted. This is stable idle art; attack, impact, KO and speed-dependent animation must be implemented by Claude. Real-device scale, readability, motion and title-overlay contrast are not proven here.

## Integration instructions
- Map exact ID stems to WebP source files; don't assume `.png` extension. Art is source-resolution, not shipping runtime memory budget; Claude may slice/resize further. Use 256px uniform atlas cells without grid-line offsets. Preserve each icon's alpha margin.
- All six JSON catalogs passed strict handoff validation plus Claude's actual content loader/validator (six tests, all loaded from ChatGPT JSON instead of placeholders, isolated from engine). Values in run-upgrade cards are provisional within prescribed ranges; Claude must simulate/tune. Deferred business/board/prestige text stays future-facing.
- PR #6 targets Claude's feature branch. Resolve the shared append-only ledger by retaining both agents' records. Do not replace Claude's independently advanced engine or publish from this branch. Tommy's aesthetic and playtest approval remains pending.
