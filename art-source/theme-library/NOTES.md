# Theme library production notes

## Layout choices

- On the 512 px surfaces, 20 evenly spaced notebook rules give a 25.6 px pitch. The graph paper and blueprint use 28 rules per axis for an 18.286 px pitch. The cuts fall in the gaps, so the rules keep the same spacing across the repeats.
- Tapes occupy five 96 px rows at y = 0, 96, 192, 288, and 384. The bottom 32 px are clear. The horizontal repeat creates separate torn pieces with a matching transparent gap at each join. Read each strip from its manifest rectangle.
- The wax crest, freestanding crest, and letterhead use the same ledger-and-flame design. The wax uses a single pressed color. The letterhead reserves the area above the rule to the right of the crest for runtime type, and the carbon form header has empty fields.

## Production review

- All 13 files decoded at the manifest dimensions and totalled 971,580 bytes. The five opaque WebPs were encoded at quality 82. The eight files with transparency use lossless RGBA WebP.
- Reviewed all five surfaces at native pixel pitch and in 2×2 repeats. Reviewed the horizontal repeats for the singed edge and each tape row. The largest opposite-edge mean absolute difference was 2.045/255 along the basalt’s x axis, below the 6/255 limit. The edge strip and the five tape rows measured 0 on their horizontal axes.
- Viewed the art on cream `#F8F1E3` and basalt `#3A2F2C`. QA used 44–64 px seal cells, a 64–96 px crest, 330–370 px stationery bands, a 128 px corner, and 64 px ember cells as representative phone display sizes. The oxide color fades to full transparency on the page edges, and the ember loop has four distinct frames with four sparks each.
- Sampled decoded color medians of `#F9F2E4` for the lined page, `#F7F1E4` for graph paper, `#BC8F62` for kraft, `#23558E` for blueprint, and `#3A2F2C` for the desk. The four horned wax impressions have visible opaque pixels at their specified ember, plum, teal, and mustard anchors. The crest and stationery also retain the ink and cream anchors.
