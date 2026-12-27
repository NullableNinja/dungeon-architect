# Repaint Site Visit cards, badge kits and event rooms

- Change ID: 20261227-codex-row2-competitor-illustration-001
- Date: 2026-12-27 UTC
- Actor: Codex, art contributor
- Base: `codex/row2-competitor-wide` at `8aa3433d44ad81c691d504cc80c04f02ee6cfbd3`

Adds 24 event vignettes, 56 UI icons and three kits across the report, Chaperone and elite artwork. The existing cell geometry, source alpha masks, stage keys and metadata carry through to the runtime.

## Verification

Reviewed all 24 compiled event vignettes in catalog order, the 56 runtime icon cells at 24px against cream and basalt, and the three report and opponent kits. The vignettes retain distinct room or object silhouettes and the kit overlays retain their original openings and placements.

```text
PASS: 171 Competitor Analysis source WebPs, 221 IDs, 75 walk panels, 15 open archways, 24 CEO poses and busts, 24 event vignettes, 56 icon cells, 16 P-B agents with 64 poses, 16 matching agent busts, 4 Chaperone overlays and 4 elite overlays.
PASS: 83 site-visit runtime textures and exact existing metadata
PASS: 2 paper-edged kit digests verified
PASS: 33 source files, 83 decoded runtime files and 2 exact outline digests; all RGBA source alpha pixels match the existing masks.
```

[Proof gallery](../../docs/proposals/row2-art/competitor-illustration-contact.webp).
