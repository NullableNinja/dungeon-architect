# Foldhaven • Slime & Steam

**Playable wireframe • 29 December 2026 • Test only**

[Play online](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/index.html) · [Art review](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/art.html) · [Claude's implementation brief](https://github.com/NullableNinja/dungeon-architect/tree/codex/foldhaven-review-1228/docs/foldhaven/claude)

## Take a shift

1. Tap the brass vat to sell gel. Add a vat, sell another batch, then hire Mox. Watch the revenue counter while you move around. Swipe or use the arrows to visit the crew.
2. Open the foundry. Supply the tram, route gel to the foundry and win the night shift contract. A cart delivery reduces farm revenue from 120 to 90 per minute. Try switching the route back.
3. At 35% share, preview Bram’s offer. Absorbing serves all 55 customers immediately. Keeping his sign grants lab certification and leaves five waiting for capacity. You can also skip the purchase and compete for the school and kiln jobs. Win the remaining jobs, serve all 100 customers and compare the paperwork in **Chronicle**.
4. Open **World** for Dungeon Defense, Hero Expedition or Guild Hall. Try an automatic roll at 4×, take Nell through 30 days or send four heroes out and change the roster after they leave. Check the Chronicle again after a victory.

For a quick comparison, tap the sliders at the top right and choose **Try the 35% deal**. The [shortcut](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/index.html#offer) leads to the same confirmation. Confirming replaces the current Enterprise test, including any purchase. It leaves the other modes alone.

## Local run

Unzip the archive first. From the directory containing this file, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local playtest](http://127.0.0.1:8000/). There is no install or build step. A browser may also open index.html directly, though file URL storage varies. Use HTTP to test witness notes across pages. Run `node --test engine.test.cjs` for the standalone economy suite. The design branch includes a second comparison at `node docs/foldhaven/claude/verify-example.mjs` from the repository root.

## What this measures

The test asks whether tapping the world and seeing the changed shop explains an economic choice. The street, character designs, deal price, eight orders, boosts, time scale and optional evidence are experiments. The economy caps each absence at eight hours. A contract pays two per minute while served. Farm sales are separate. Only one region has a detailed market. Goodwill's broader role, the rest of the business catalog, production combat, campaign, cloud saves, audio and accessibility validation remain future work.

Progress uses browser storage under `foldhaven.enterprise.` only. The demo, defense shift, gate witness, hero and guild state, and expedition witness use suffixes `demo.v1`, `defense.shift.v1`, `defense.v1`, `hero.v1` and `witness.v1`. The Chronicle reads the witness flags. The routes have separate balances and no production integration. Use one tab per playtest. No account or live game save is needed.

Art and web fonts are bundled for review. The font licenses are in the assets folder. The design branch has the high-resolution art and implementation notes. The public build contains only the test and run instructions.
