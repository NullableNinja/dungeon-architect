# Adapt 75 Row 2 paintings for the wide Site Visit fallback

- Change ID: 20261227-codex-row2-competitor-wide-001
- Date: 2026-12-27 UTC
- Actor: Codex, art contributor
- Branch: `codex/row2-competitor-wide` into `claude/v1-a1`
- Validated base: `163467231112a5cf777cee4f01f22f6fe6d2e9b8`

The 75 existing landscape fallbacks use the approved Row 2 portrait paintings. Each of the 15 sites has four walk rooms and a secret room. The 1152 × 768 source panels align to the y560 floor, use the shared 48 px jamb, and place the 60 painted sign plates at the shipped fallback sign centres. The official writer emits 960 × 640 WebPs through the existing runtime keys. Site Visit continues to prefer the portrait panels.

## Verification

```text
PASS: 171 Competitor Analysis source WebPs, 221 IDs, 75 walk panels, 15 open archways, 24 CEO poses and busts, 24 event vignettes, 56 icon cells, 16 P-B agents with 64 poses, 16 matching agent busts, 4 Chaperone overlays and 4 elite overlays.
PASS: 75 exact classic site-visit backgrounds, new art and existing geometry and metadata
PASS: 375 ordered source jamb comparisons; maximum mean RGB difference 1.351/255.
PASS: exact Git scope and 75 decoded opaque runtime WebPs (960x640) across 15 biomes.
Compiled art: horizon rows 462–471 around mapped floor 467; maximum 40 px jamb difference 1.489/255; widest edge-to-edge difference 4.571/255; highest floor edge share 1.1783%.
```

Visually reviewed 30 contiguous 390px room crops from the final compiled WebPs, covering all 15 premises and the numbered and secret-room joins. The architectural pillars and floor materials meet cleanly across the crop boundary, with open actor space below. The proof uses the shipped room scale as a static composition.

[390px composition proof](../../docs/proposals/row2-art/competitor-wide-contact.webp).
