# R2F — Four Row 2 corrections

- Change ID: 20261227-codex-row2-fix-batch-001
- Date: 2026-12-27 UTC. Actor: Codex, art contributor.
- Topic: `codex/row2-fix-batch` into `claude/v1-a1` at `16346723`.
- Brief: Doc 94 R2F, reviewed against the day-10 portrait captures and the registered assets.

## Delivered

Foundry's Day 10 `walk_1` now has a lit furnace inset. The Hold Line `walk_1` has a recessed cubicle with a monitor and headset, an abstract hold-queue light board, and a ringing red desk phone. Retained the sign plates, exterior seam strips, and floor at y1370. The single Gems resource icon now uses rose-magenta faceted paper. The Bestiary classified folder now has a readable dark red ink stamp with its original alpha and placement.

## Verification

```text
PASS: exact gem slot, 15 other atlas cells pixel-identical, exact Bestiary folder alpha
PASS: unchanged UI and intake registry, stock processor emits only stat-gems and folder_classified
stages/portrait/callcentre-walk_1.webp: 83,018 bytes
stages/portrait/foundry-walk_1.webp: 105,036 bytes
PASS: two stock-encoded portraits; 88 unchanged runtime portraits; registered plate and floor metadata exact.
PASS: 24 portrait stages
PASS: 18 portrait stages
PASS: 28 sheets / 72 entries / 7 extras; {'ui': 16, 'stat': 20, 'rank': 12, 'stamp': 16, 'texture': 8} ; {'coach': 7, 'explainers': 7, 'glossary': 13, 'drafts': 2, 'pages': 27} ; 23 lossless redesign masters and matching runtime WebPs.
PASS: 19 files
667 sprites, 667 already baked, 0 to bake (radius 9.0/256 px); 2 left for the CSS fallback (edge reaches the cell border)
```

[Contact sheet](../../docs/proposals/row2-r2f-contact.webp) compares the actual compiled scenes and the UI art at display sizes. Review is asset-level on the current A1 contract. Integrated playthrough follows during A1 review.
