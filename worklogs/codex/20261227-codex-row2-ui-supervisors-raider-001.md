- Change ID: 20261227-codex-row2-ui-supervisors-raider-001
- Date: 2026-12-27 UTC
- Actor: Codex, source art and integration QA
- Branch: `codex/row2-ui-supervisors-raider`
- Base: UI kit PR #123 at `1e4c6e68`

## Artwork

The six original Branch Office supervisors retain their individual costumes, body silhouette, species, props and rightward portrait pose in a matte cut-paper render. The Hostile Takeover raider keeps her two left-facing poses, navy power suit, paper blade, briefcase and swept silver-blue hair. Both full-body cells are 190 px tall and end at y225.

## Verification

- The stock UI processor copied all seven lossless source WebPs directly to their existing runtime paths and updated their seven cache keys.
- `python3 -I art-source/ui-kit/validate.py` passed 28 sheets, 72 entries, seven extras and all 23 lossless redesign masters and runtime pairs.
- Display-size review used the generated runtime files against cream and basalt. The raider’s weapon gesture, boots and case are readable in both poses.

`<!-- change: 20261227-codex-row2-ui-supervisors-raider-001 -->`
