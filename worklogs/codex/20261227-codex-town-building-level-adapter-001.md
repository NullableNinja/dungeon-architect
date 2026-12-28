- Change ID: 20261227-codex-town-building-level-adapter-001
- Date: 2026-12-27 UTC
- Actor: Codex
- Branch: `codex/town-building-level-adapter`
- Base: Claude A1 `16346723`

## Shared BL1 intake

The stock Town processor reads the BL1a and BL1b sidecars when present. The synthetic stage ID names the runtime outputs and registration, while `sourceId` locates the PNG in the current building’s source folder. The Town validator derives both variants from each known building’s complete existing layer set and exact canvas, sign and doorway registration.

## Checks

- With no sidecars, measured all 105 identical stock Town processor inputs, encodings and registrations.
- With synthetic reference-backed sidecars, measured all 58 expected variant paths and matching registration data. The validator rejected a changed doorway anchor.
- Stock `validate.py --batch S7 --strict` passed its two masters.
