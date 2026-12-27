# CS8 monster species first looks

- Change ID: 20261227-codex-character-scale-cs8-001
- Date: 2026-12-27 UTC.
- Actor / role: Codex, art contributor.
- Branch: `codex/character-scale-cs8`, stacked on CS7.
- Scope: nine existing monster looks in 18 poses, their v05 strips and the generated appearance metrics, bake lock and processor cache.

## Production and checks

- Repainted the standard imp, succubus, wraith, fallen angel, djinn, chimera, hydra, kraken and archdemon looks, preserving species identity, direction, idle/action roles and exact current IDs.
- Registered both poses on the 768 px cell from the current species size and hover tables. Applied the existing huge-species headroom and verified art coverage using the canonical validator.
- Ran the unchanged character-scale writer and paper outline baker for the nine changed keys. Verified SHA-256 for each baked runtime strip and preserved upstream lock entries from CS7 and A1.
- Source check: `python3 -I art-source/character-scale/validate.py --batch CS8`. See the [pose sheet](../../art-source/character-scale/gallery/cs8.webp).
