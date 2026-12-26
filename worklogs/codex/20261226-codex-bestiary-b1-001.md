# 20261226-codex-bestiary-b1-001

- Change ID: 20261226-codex-bestiary-b1-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Codex, art contributor
- Task ID and branch: queue 32, `codex/bestiary-b1`
- Base commit / target branch: `7a24efd4` / `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: Bestiary B1 source PNGs, manifest, gallery, ledger and work log
- Status: ready for review

## Work performed

- Delivered 19 RGBA masters in the contract order. The six textured polaroid frames use kraft, teal tape, a sky-blue pin, plum wax, brass corners, and gold foil with an ember seal. The six frames and the gilt biography frame leave the full specified 216 × 216 aperture clear.
- Hand-finished ImageGen paper and accessory source art to the intake dimensions. The five accessories and five wing pictures reserve their bake margin. The folder uses the approved CONFIDENTIAL stamp. The poster paper has no baked lettering.
- Composed the [display-size proof](../../art-source/bestiary-library/gallery/b1.webp) using generated runtime WebPs in scratch and existing game portraits. It shows 120 × 130 portrait frames on cream and basalt, 64 px wing pictures, 40 px accessories, a 390 px poster crop with preview text, and the classified folder at 64 and 108 px.

## Evidence & reproducible steps

- `python3 -I art-source/intake/validate_intake.py --library bestiary-library --batch B1` → PASS: 19 files.
- Scratch run of the existing intake and outline functions produced 19 correctly sized WebPs, baked 10 outlines, and independently checked that all seven full portrait apertures have alpha 0 in the masters and processed WebPs.
- TypeScript and production build exited 0. Content and system tests passed 124/124.
- Python artwork intake and processor tests passed 5/5 and 4/4. Checked the existing runtime outline set (0 to bake; two baseline CSS fallbacks).
- Staged ledger, conflict marker and whitespace checks passed.

## Handoff

Claude can run the art processor and outline bake, then wire the Bestiary surfaces using the spec IDs. The source proof checks layering, size and legibility. In-game wiring and physical device review remain for integration.

- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-codex-bestiary-b1-001 -->`
