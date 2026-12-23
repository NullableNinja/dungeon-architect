# 20261223-claude-art-wire-001

- Change ID: 20261223-claude-art-wire-001
- Date/time (timezone): 2026-12-22 19:20 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: art wire (Tommy's request after the art-stack landing); worktree branch off claude/focused-ptolemy-0g8hln
- Base commit: 369c756 (Merge the Codex art stack #11–#25)
- Status: ready for review (not pushed; publishing needs Tommy's approval)

## Work performed
- tools/process-v05-art.py: new idempotent steps for ui-kit (icons/stats/resources/ranks 128 px keyed by kind+id, stamps 384×192, textures, chests 384 px with baseline, forge 960×400), biome-library (29 stages 960×640 with the manifest floor band as fractions, postal/kitchen boards 640×960, 128 tiles at 128 px keyed by tileId/gate/filler), gear-library (144 icons at 128 px + legacy-id map), trap-library (24 looks at 128 px with minLevel), portrait-library (3 busts at 256 px); fx `states` entries get one file per named state and every ground-anchored fx keeps a `baseline`. Metadata in src/v04/engine/artLibrary.json (+ artLibrary.ts) and fx.json. Run: `anomalies: none`; second run `encoded 0`.
- Loaders (art.tsx, art05.tsx, new artFiles.ts): one shared `?url&no-inline` URL table so small icons are never base64'd into the main script; UiIcon on the ui-kit (additive names; v0.4 sheet and emoji fallbacks kept), RankBadge on rank pins, GearIcon via the legacy map (old icon and atlas as fallbacks), BoardTileIcon `kit` prop (theme or division atlas; division tiles find their own atlas; HQ sheet, CSS icon and emoji fallbacks), TrapIcon `level`/`triggered`, stage/board resolvers per kit with legacy fallbacks, champion busts (HeroFace/ChampionPortrait), named fx states (`fxStateUrl`, `lootSackState`, `vaultDoorState`, `FxState`, `LootSack`, `VaultDoor`) lowered onto their ground line by the processed baseline, FxSprite ground shift for thief_dash, investors on their 225/256 baseline, Strategy Board icons, audit stamp, DirectorStandIn exported as the tested fallback.
- Screens (asset hooks only; new rules isolated in artWire.css): Stamp uses ink art for matching labels; Treasury chests (closed→open swap in the reveal); FloorPlan kit tiles, trap levels/trigger overlay, division board, themed boss rooms; BattleView kit stages with floor band (RaidView now passes the kit instead of collapsing to three legacy themes); RaidView champion busts in the Incident Report/party, loot-sack state chip; outcome LootCeremony (vault door states, sack state, coin shower, gear pour, soul gain, thief dash) and Director join/tenure line; Buyout boardroom with investors, pitch, opening/terms, certificate with title and signed line; Strategy Board node/lane icons, flavour and backdrop; Directors title, bio, aura name, ability flavour; Item Audit floor names, senior titles, lines, stage name and AUDITED stamp; Divisions description and rule.
- Tests: new tests/art-wire.test.tsx (states by name, anchors, missing-state fallback, gear legacy map, atlas per kit, stages, traps, ui-kit, portraits, company art, text loaders); processor fixture test for the new steps; four pre-art fallback tests updated now that director/division art exists (fallback paths still asserted via DirectorStandIn / DivisionTileIcon).

## Evidence & reproducible steps
- `python3 -I art-source/<lib>/validate.py` × 8: PASS. `python3 -I tests/test_art_processor.py`: 3 tests OK. `python3 -I tools/process-v05-art.py`: encoded 0, unchanged 996, anomalies: none.
- `npx vitest run --maxWorkers=2`: 728 passed, 2 skipped (61 files). `npm run build`: tsc clean, built.
- Bundle (vite): JS 921.53 kB (gzip 311.53) → 957.85 kB (gzip 312.47); CSS 124.89 kB (25.41) → 128.31 kB (26.14); dist 20.36 MB / 628 assets → 26.60 MB / 1,113 assets (images load lazily on render).
- 390×844 Playwright smoke on `vite preview --port 4201` with saves in `dungeon-architect:v04:company`: home, sewer and postal boards (kit tiles, trap lv1/lv10/lv25), sewer and postal Dungeon Heart battles (Director art), champion Incident Report and party file, won/lost outcome ceremony, Gear/Treasury and a rare-chest reveal, Company (Buyout term sheet and certificate, Strategy Board, Directors, Handbook), Item Audit battle and floor stamp. 0 broken images, 0 page errors, 0 failed requests.

## Outstanding decisions / defects / handoff
- Not integrated: ui-kit textures (Paper Material pass owns paper.css), forge vignette (no header slot; GearScreen held by the reward-kit team); extra UiIcon names exist but header/Gear glyph call sites are in team-held files; tile fillers path/corner/prop (no runtime concept); RaidView alarm/build-site and ManageDrawer tiles stay generic (team-held files); 88 new gear-library catalogue items (icons processed, item definitions not merged: drop pools are a gameplay change for Tommy); 4 legacy ids in art-less families keep v0.4 icons; Director enter/ability/ko/levelUp/seated lines; divisions.json who/why/memos (gameplay).
- Merge note: RaidView, GearScreen and ManageDrawer edits are confined to the asset call sites listed above.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-art-wire-001 -->`
