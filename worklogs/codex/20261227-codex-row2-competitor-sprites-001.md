# Repaint Competitor Analysis agents, rivals and doorways

- Change ID: 20261227-codex-row2-competitor-sprites-001
- Date: 2026-12-27 UTC
- Actor: Codex, art contributor
- Base: `codex/row2-competitor-illustration` at `da0c35d140e9aec4ea2d9b9692079074d96058a8`

Repaints 16 field-agent strips and matching busts, eight CEO strips and matching busts, and 15 open archways. The current pose cells, character baselines, source alpha silhouettes, doorway openings and asset IDs carry through to the runtime. Forty-seven sprite textures use the baked paper edge, and Brimstone’s action retains its existing CSS outline.

## Verification

Reviewed all 24 actor strips and their matching busts at phone scale on cream and basalt, along with all 15 architectural stand-ups. Pose silhouettes and visible props remain readable at the sampled size, and door openings stay clear. Brimstone’s broad action silhouette uses its existing CSS outline. The proof uses the final compiled images.

```text
PASS: 171 Competitor Analysis source WebPs, 221 IDs, 75 walk panels, 15 open archways, 24 CEO poses and busts, 24 event vignettes, 56 icon cells, 16 P-B agents with 64 poses, 16 matching agent busts, 4 Chaperone overlays and 4 elite overlays.
PASS: 63 existing competitor asset keys and exact metadata
PASS: 48 competitor outline registrations and exact digests, with 47 baked textures and the existing Brimstone CSS fallback.
PASS: 63 source files, 63 decoded runtime files and 48 exact outline digests; all RGBA source alpha pixels match the existing masks.
```

[Proof gallery](../../docs/proposals/row2-art/competitor-sprites-contact.webp).
