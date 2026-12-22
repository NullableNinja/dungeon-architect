# Trap library production notes

- Roadmap Batch 8 uses three independently generated artwork sheets, each covering two trap families. The artwork was cropped at transparent gutters and repacked into one 1024×1536 quality-90 WebP with real alpha transparency. Each row's three resting looks share a source scale and are centered in their cells. The trigger art is centered separately.
- All 24 cells contain artwork. The maximum source sprite extent is 194 px before encoding, which leaves about 12% padding per edge along the largest dimension. Transparent holes remain through the net sprites.
- Fire nozzles and poison vents have small idle pilot flames and wisps. The discharge cells are distinct effects intended for compositing over the static trap. The art has no timing dependency or additional gameplay behavior.
- Visual review covered all six trap families and their upgrade silhouettes at 128 px. Source atlas payload is 395,744 bytes. Runtime processing, timing and placement belong to Claude.
