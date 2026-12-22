# Company library

## Investor Buyout (v0.7 D3)

| Asset | Source | Use |
|---|---|---|
| Boardroom | [boardroom.webp](boardroom/boardroom.webp) | Ceremony scene with a clear floor band |
| Investors | [investors.webp](boardroom/investors.webp) | Six left-facing investors, two poses each |
| Share certificate | [certificate.webp](boardroom/certificate.webp) | Parchment with blank typography and seal areas |

![Corporate Hell boardroom](boardroom/boardroom.webp)

![Investor atlas](boardroom/investors.webp)

![Blank share certificate](boardroom/certificate.webp)

| Cells | ID | Investor |
|---|---|---|
| 0–1 | investor_01 | Orrin Nightledger, horned owl financier |
| 2–3 | investor_02 | Cinder Flintwick, salamander executive |
| 4–5 | investor_03 | Garran Stonevest, gargoyle chair |
| 6–7 | investor_04 | Neris Inkcurrent, cephalopod dealmaker |
| 8–9 | investor_05 | Vesper Silktally, moth principal |
| 10–11 | investor_06 | Facet Aureline, crystal investor |
| 12–15 | | Empty |

The investor atlas alternates idle then action. [The manifest](manifest.json) has the source rectangles and framing. The investor and ceremony copy lives in [buyout.json](../../src/v04/content/buyout.json). Run `python3 art-source/company-library/validate.py` from the repository root with Pillow installed.

## Item Audits (v0.7 D2)

[Four stages and a cleared-floor stamp](audit/README.md) · [Audit copy](../../src/v04/content/audit.json)
