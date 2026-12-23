# Infernal scrapbook theme

Source art for the monster company’s v0.9 scrapbook. The paper and blueprint carry information, the basalt desk surrounds the pages, and the wax seals and stationery mark company paperwork. The game supplies the type and the notebook’s margin line. [Art brief](../../docs/39_V09_THEME_ART_REQUEST.md) · [Theme case study](../../docs/37_THEME_CASE_STUDY.md) · [Manifest](manifest.json)

## Surfaces

| Lined paper | Graph paper | Kraft | Blueprint | Basalt desk |
| --- | --- | --- | --- | --- |
| <img src="surfaces/paper_lined.webp" width="144" alt="Cream notebook paper with faint blue rules"> | <img src="surfaces/paper_graph.webp" width="144" alt="Cream paper with a faint blue square grid"> | <img src="surfaces/paper_kraft.webp" width="144" alt="Warm kraft card with visible fibers"> | <img src="surfaces/blueprint.webp" width="144" alt="Blue drafting paper with a fine white grid"> | <img src="surfaces/basalt_desk.webp" width="144" alt="Dark basalt cardstock with sparse lava veins"> |

All five surfaces repeat horizontally and vertically.

## Singed edges and embers

| Top-left corner | Top edge | Ember loop |
| --- | --- | --- |
| <img src="edges/singe_corner.webp" width="150" alt="A scorched top-left paper corner fading to clear"> | <img src="edges/singe_edge.webp" width="280" alt="A narrow charred edge strip with a toasted fringe"> | <img src="fx/embers.webp" width="240" alt="Four frames of small drifting ember sparks"> |

Rotate the corner to reuse it around the page. Repeat the edge horizontally. Play the four ember frames from left to right at 8 fps.

## Wax seals and Infernal Board stationery

| Wax seal atlas | Crest |
| --- | --- |
| <img src="seals/seals.webp" width="320" alt="Eight horned, cracked, crested, and plain wax seals in a four-column atlas"> | <img src="stationery/crest.webp" width="150" alt="Infernal Board crest with horns, a ledger, and flames"> |

The seal atlas contains ember, plum, teal, and mustard horned seals across the first row. The second row contains a broken ember seal, a crest impression, and plain ember and plum wax.

| Letterhead | Carbon form header |
| --- | --- |
| <img src="stationery/letterhead.webp" width="350" alt="Blank letterhead band with a crest and ornamental rule"> | <img src="stationery/form_header.webp" width="350" alt="Empty carbon form boxes with a pink left edge"> |

## Tape strips

<img src="tape/tapes.webp" width="520" alt="Five strips of tape in ember flecks, teal stripes, mustard dots, plum stripes, and plain masking paper">

The five strips occupy successive 96 px rows in manifest order, with clear space around each torn piece.

Run `python3 -I art-source/theme-library/validate.py` from the repository root. [Production notes](NOTES.md)
