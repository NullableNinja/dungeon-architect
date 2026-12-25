# Character style audit scripts (doc 51 §8)

Measure character art the way doc 51 §8.1 and §9.4 do. Python 3 with Pillow and numpy; run with `python3 -I`.
Outputs go to `$CD_OUT` (default: the current directory); the repo root is found from this folder or `$DA_ROOT`.

- `sets.py`: the character sets under `src/v04/art/v05/` and the idle-pose crop.
- `metrics.py`: fill, outline rings, edge density, saturation, gold share, head heuristic per file; writes `metrics.json`.
- `palette.py`: hue families, fine detail, dominant colours; writes `palette.json` and `03-palettes.png`.
- `pieces.py`: paper-piece and gold-piece counts (sampled).
- `chunk.py`: silhouette depth (chunkiness).
- `sheet.py`, `grid.py`, `faces.py`: the comparison sheets.

Example: `CD_OUT=/tmp/cd python3 -I docs/style/character-audit/scripts/palette.py`
