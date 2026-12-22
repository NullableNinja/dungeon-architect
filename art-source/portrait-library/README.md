# Champion portraits

Three left-facing layered cardstock busts for party introductions. The champion IDs match `CHAMPION_IDS`, and each portrait retains the costume, palette and silhouette of the corresponding legacy adventurer sprite.

| Cell | Champion | Subject |
| --- | --- | --- |
| 0 | `champion_paladin` | Dame Terribly Professional |
| 1 | `champion_archmage` | Dean Incanterclock |
| 2 | `champion_bard` | The Unreasonable Encore |

![Dame Terribly Professional, Dean Incanterclock and The Unreasonable Encore in burgundy and gold cardstock](portraits_01.webp)

Use the 256×256 source rectangles in [manifest.json](manifest.json). The portraits have clean alpha and the game can frame them at display time. The six Lord portraits are scoped to `director-library` by the v0.7 Director brief.

Run `python3 art-source/portrait-library/validate.py` from the repository root.
