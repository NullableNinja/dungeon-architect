# Town repaint integration handoff

The Town A4 repaint is delivered beside the live Town library. The legacy renderer still reads the canonical town WebPs and its old overlay boxes. The original manifest and its 94 active asset pairs remain the input to the current art processor.

| Part | Repaint handoff path |
| --- | --- |
| Image master | art-source/town-library/&lt;id&gt;/repaint/&lt;stem&gt;.png |
| Runtime WebP | src/v04/art/v05/town/repaint/&lt;stem&gt;.webp |
| Full-canvas layout metadata | art-source/town-library/repaint/manifest-s1.json, manifest-s2.json, manifest-s3.json |

When Claude integrates S1, S2 and S3, read all three repaint manifests. They describe 82 distinct paths. Keep each row's ID, layer, part, frame, dimensions, door and emblem boxes, and edge flag. The branches agree on asset stem names, porch and pavement geometry.

Wire the Town A4 place layout and switch its image references with the new table in one change. Use each facade's full canvas for its base, lit replacement and animated frames. The staged WebPs preserve those canvases and the PNG masters preserve the same pixels.

Teach the processor the staged WebP paths before its next run with the repaint. It currently prunes files outside its inventory, and a forced run recreates the generated art directory. The new processor path can re-emit the exact lossless WebPs from the staged masters. Builds and the outline check still use the current live Town table.

Run the Town validator with --batch S1, S2 or S3 for each delivery. A run without --batch validates both active and staged inventories. The games' checked-in galleries are A4 proofs at the intended display scale.
