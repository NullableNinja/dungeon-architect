# CS12 true-scale monster variants

- Change ID: 2026-12-27-codex-character-scale-cs12-001
- Date: 2026-12-27 UTC.
- Actor / role: Codex, art contributor.
- Branch: `codex/character-scale-cs12` after `claude/v1-a1`.

Repainted 24 existing monster look IDs and their two poses. The working cells preserve the canonical size classes, floor and hover anchors, and clearance for the official outline bake.

## Checks

```text
PASS: 24 looks
PASS: official character-scale writer generated 24 exact files; 0 verified completed encodes reused
PASS: 24 baked WebPs match their digests and runtime dimensions
PASS: latest art writer verified 24 cache keys, size metrics and card crop rows
PASS: CS12 installed and verified 24 scoped runtime digests; previous sprite records retained
```

[Pose comparison](../../art-source/character-scale/gallery/cs12-comparison.webp).
