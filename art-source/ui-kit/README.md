# Corporate Hell UI kit

The [manifest](manifest.json) lists the interface and stat icons, rank pins, treasury artwork, stamps and textures. See the [production notes](NOTES.md) for the v0.6 delivery and the Paper Material additions.

## Threat stamps

| Favoured | Even odds | Risky |
| --- | --- | --- |
| ![Mint FAVOURED rubber stamp](stamps/favoured.webp) | ![Gold EVEN ODDS rubber stamp](stamps/even.webp) | ![Crimson RISKY rubber stamp](stamps/risky.webp) |

These stamps match the proportions and double rule of the original [APPROVED](stamps/approved.webp) stamp. Each uses a single ink and a transparent background.

## Reward stamps and paper textures

| Hire | Merger | Daily claim | Collect all | Dungeon clear |
| --- | --- | --- | --- | --- |
| ![Mint HIRED stamp](stamps/hired.webp) | ![Gold MERGED stamp](stamps/merged.webp) | ![Mint CLAIMED stamp](stamps/claimed.webp) | ![Gold COLLECTED stamp](stamps/collected.webp) | ![Crimson CLEARED stamp](stamps/cleared.webp) |

The [crimson card](textures/card_crimson.webp), [manila paper](textures/paper_manila.webp), and [vellum](textures/vellum.webp) are opaque repeating surfaces. Set vellum opacity in the interface. Use [ink speckle](textures/ink_speckle.webp) as a repeating alpha mask.

Run `python art-source/ui-kit/validate.py` from the repository root to check the source assets and handbook.

## Redesign extras

The [Doc 60 art](redesign/README.md) includes the class glyphs, tickets, rank badges, star chest, Hostile Takeover raider, Dividend certificate and supervisor busts. The validator checks each lossless master and its matching runtime WebP.
