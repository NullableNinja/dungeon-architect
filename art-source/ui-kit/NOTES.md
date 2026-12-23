# v0.6 Corporate Hell UI kit — source handoff

Made for the original Dungeon Architect game, under the visual direction in the v0.6 spec §12. All source art is generated as layered cardstock and mechanically packed into the requested WebP formats. Runtime processing, component integration, balance and publication remain Claude's responsibility.

## Assets

| Sheet / category | Count | File |
|---|---:|---|
| Navigation, action, and currency icons | 16 | [icons_ui.webp](icons_ui.webp) |
| Attribute/stat icons | 16 | [icons_stats.webp](icons_stats.webp) |
| Company rank pins 1–12 | 12 | [ranks.webp](ranks.webp) |
| Bones/gems resource icons | 4 | [icons_resources.webp](icons_resources.webp) |
| Paperwork stamps | 8 | [stamps](stamps/) |
| Repeating textures | 4 | [textures](textures/) |
| Treasury chest states | 6 | [chests](chests/) |
| Forge header | 1 | [backgrounds/forge.webp](backgrounds/forge.webp) |

Use `manifest.json`: IDs match prompt order exactly; the word `speed` occurs in BOTH UI and stat kinds by contract. Key lookups by (kind, id) or (sheetId, id), not bare ID. Rank IDs are `rank_1`–`rank_12`; resource IDs are `bones`, `gems`, `bone_pile`, `gem_cluster` (stat kind), and unused atlas cells are transparent. Standalone paths for chests and forge are in the manifest's additive `extras` list, keeping the specified entries kind enum unchanged.

## Production notes and limitations

- Centered, isolated full icons packed at 256 px cells; color and detail preserved in WebP. QA includes visual review on a dark backdrop at 24 px, plus exact size/alpha/padding/ID checks. At such small size, use labels and tooltips alongside icons.
- Twelve rank pins use increasingly ornate horned gold/crimson forms. Company ranks are separate from the upcoming employee career grades; no career grade art is included here.
- Stamp text is the explicit exception to no text in art. They are separate 1024×512 transparent files. Generated impressions retain slight ink variation rather than perfectly uniform fill.
- Textures are opaque; mirrored tile packing produces continuous opposite edges, and ledger cropping uses half-rule boundaries to avoid breaks. Fine symmetry may be visible if used as an oversized texture.
- Treasury chest art is drawn as matched closed/open pairs in the same generated sheet, then exported at 1024×1024 by resizing isolated cutouts (source detail is shared-atlas resolution, not six native 1024 px renders). They are two states, not a full animated sequence. A revised generation removed white backgrounds. Use an anchored transition in runtime if animating.
- The optional 1536×640 opaque forge vignette is included.
- Handbook contains 15 pages, 7 coach lines, 6 explainers, 13 glossary terms. Uses the v0.6 design §17 contracts, not future item mastery or career systems. If tuning changes after this delivery, update text to match runtime.
- This batch deliberately excludes biome stages, tile skins, v0.7 assets and runtime changes. The art source is not proof of runtime integration.

Run `python art-source/ui-kit/validate.py` from the repository root (requires Pillow). It validates the source kit and the handbook text shape. Claude should process the files, check the loader accepts all entries, verify overlays and navigation at phone widths, and publish only after review.

## Paper Material threat stamps

UI kit batch 2 adds FAVOURED, EVEN ODDS and RISKY. Their 1024×512 frames use the original APPROVED proportions, condensed capitals and a rounded double rule. Grain is applied to the opacity of the mint, gold and crimson inks. The three impressions were checked on near-black and cream.

## Paper Material reward kit

UI kit batch 3 adds HIRED, MERGED, CLAIMED, COLLECTED, and CLEARED using the same proportions and single-ink treatment. The crimson cardstock, manila kraft and pale lavender vellum use subtle repeating fibre. Crimson and manila have measured luminance variation of about 4.5% and 6.8% respectively. The black ink mask has about 85% alpha coverage.
