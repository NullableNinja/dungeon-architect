# Competitor Analysis source art

CA-1 follows Doc 58 §15 and the Paper Material house style. It supplies 21 source WebPs for Undertow and the Competitor Analysis UI. The [manifest](manifest.json) is the atlas and cell contract.

| Pack | Source | Review |
|---|---|---|
| Undertow walks | [Sewer and Postal panels and open doorways](walk/) | [Joined room strips and archways](gallery/undertow-walk.webp) |
| Delphine Draynwater | [CEO strip and portrait](ceos/) | [Idle, action and bust on both paper tones and the Postal floor](gallery/undertow-ceo.webp) |
| Competitor UI | [Six UI kit files](ui/) | [All small icons and the report frame](gallery/ui.webp) |
| Merger cards | [The eight Merger emblems](cards/cards_1.webp) | [The bottom two rows of the UI review](gallery/ui.webp) |

## Undertow rooms

| Biome | Panel 1 | Panel 2 | Panel 3 | Panel 4 | Secret |
|---|---|---|---|---|---|
| Sewer | Sluice Intake | Pump Gallery | Dispatch Cistern | Valve Court | Maintenance Washroom |
| Postal | Sorting Windows | Parcel Routing | Tube Exchange | Night Dispatch | Returns Closet |

Both sets have a clear floor beginning at y560. In each biome, the five panels share their 48 px jambs and walkway texture, so the secret panel can join the numbered panels in any order. The matching arches are separate transparent stand-ups.

Delphine's strip contains a left-facing idle in cell 0 and a left-facing parcel-stamp action in cell 1. Both body cells are 512 × 512 and use the same baseline. The third source image is a separate 256 × 256 left-facing bust. All three are supplied for Claude’s shared character-outline bake.

## UI order

| Atlas | Row-major cells |
|---|---|
| Rival logos | Brimstone, Undertow, Ossuary, Gildmaw, Slagworks, Spire, Pandemonium, Holdings |
| Map pins | Blank pin card, brass pushpin, padlock tag, red string end |
| Intel | Intel folder, Keycard, Shred, Merger seal |
| Intelligence Division | Six Field Operations nodes, six Analysis nodes, six Logistics nodes, six Liaison nodes. Each branch follows Doc 58 §9.2. |
| Day track | Fight, Lost Property, Break Room, Procurement, Mystery, elite, CEO, secret door |
| Mergers | Burnout, Cold Shoulder, Static Office, Toxic Positivity, Paper Trail, Star Performer, Policy Update, Restructuring |

The day track uses the prototype’s kind IDs `enemy`, `treasure`, `shrine`, `merchant`, `mystery`, `elite`, `boss`, and `secret`. Intelligence Division uses `fo`, `an`, `lo`, and `li`.

The report atlas divides at x512. The share card uses the left 512 px and has a fully clear inner crop from x114, y109 at size 284 × 182. The Field Report header uses the right 512 px and reserves the cream circle on the left for a rival mark.

## Verify

Run `python3 -I art-source/competitor-library/validate.py` with Pillow and NumPy. It verifies the manifest, cell geometry, codec and alpha, every ordered jamb join, open walk floors, report window and Doc 51 CEO fill and gold measurements. The galleries are review files. Claude owns runtime wiring.

## CA-2 Field Agents

The source delivery adds 16 P-B Mascot Field Agent strips and 16 matching busts, in the approved eight classes and both existing appearance slots. The original P-B rollout's first look in each slot anchors identity, costume and class props. Agents face right with a blank visitor lanyard. The strip order is idle, walk contact, walk passing, action. The matching busts use the same face and costume.

The 1024 × 256 strips use four 256 px cells. The 256 × 256 busts and the four Chaperone overlays use lossless WebP with alpha. The overlay order is moustache and glasses, blank visitor lanyard, trilby, clip-on tie. Apply the runtime paper edge during integration.

[Phone-size review on cream and basalt](gallery/ca-2-agents.webp). Run the library validator to check cell size, transparency, pose distinction, baseline, fill, gold share and unoutlined edges.

## CA-3 Brimstone and Ossuary

Four walk routes cover the Brimstone Basement and Level B13, and the Ossuary Crypt and Hall of Litigation. Each includes four rooms, an amber-lit secret, a clean stand-up door, the same 48 px jamb across all joins and a y560 floor line. Mortimer Coalbrook and Sir Ambrose Quillbone have left-facing idle and action poses with matching busts.

The first eight event vignettes use their live IDs M1–M8. M5 also fits the water cooler brief B4. The image IDs are event_M1 through event_M8, with exact uppercase basenames retained for runtime mapping.

[Walk joins, open doors, CEO poses and event headers](gallery/ca-3-rivals.webp).

## CA-4 Gildmaw and Slagworks

Vault, Hell's Kitchen, Foundry and Server Pits each use a set of four walk panels, a secret panel and a matching transparent stand-up arch. All joins share a 48 px jamb and the y560 walk floor. Lady Aurelia Gildmaw and Ingot Vexhammer use left-facing idle/action art and matching busts.

The eight new event images keep their live IDs M10, M11, M13, M15, M18, M20, M22 and UN1. M22 also suits the existing coffee-machine brief B3.

[Walk joins, open doors and event art](gallery/ca-4-rivals.webp).

## CA-5 Spire, Pandemonium and Holdings

Tower, the Brand Pit, the Hold Line, Inhuman Resources and the Executive Floor complete the 15 rival premises. Each includes four walk rooms, a warm secret room and a stand-up arch. The final CEOs are Prudence Highclere, Hollis Waitwell and the Chairman. Each has a left-facing idle/action strip and a portrait.

The last event vignettes use UN3, OQ4, GC1, GC3, SW3, SS5, PP1 and IH1. The elite overlay strip order is blank rosette, manager lanyard, clipboard and Acting CEO sash.

[Final walk, CEO, event and elite-overlay proof](gallery/ca-5-rivals.webp). Batches CA-2 to CA-5 complete the Field Agents, walks, CEOs, events and overlays commissioned in Doc 63 §5. Doc 58's Card sheets 2–6 are outside those batches.
