# Director library production notes

- Six right-facing Director model sheets supply full-body idle and ability poses and matching portraits. The 18 isolated illustrations were packed using transparent gutters. Each pair shares a scale and has its feet or slime base aligned at 450 px. Wide ability silhouettes keep the same character scale as the idle pose within their row.
- Source files use q90 WebP with genuine alpha. `directors_01.webp` is 296,458 bytes, `directors_02.webp` is 336,130 bytes, and `portraits.webp` is 104,080 bytes. Cells 6–15 in the portrait atlas have zero alpha.
- The 96 px review covered facing, costume continuity, silhouette and ability readability. The gold trim belongs to the characters' management uniforms. The runtime draws the external edge around battle figures.
- This portion of v0.7 Batch 1 covers D1. Each Lord portrait retains its `portrait_lord_<themeId>` ID from the older portrait brief. Dialogue includes two lines for each of the seven events per Director. Claude owns loader wiring, in-game placement and timing.

## ND-7 · The Executive Floor

Tarquin faces right in both source cells. Cream horn curls, claret hair, an ink jacket and the putter link the two poses and portrait. The swept memos make the action legible. Pennywhistle is an existing goblin species with a cool jacket and an appointment book.
