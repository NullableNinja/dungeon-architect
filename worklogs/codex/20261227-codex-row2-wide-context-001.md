# R2G1 Site Visit wide room context

- Change ID: 20261227-codex-row2-wide-context-001

December 27, 2026 UTC. Codex. Branch `codex/row2-wide-context`, from A1 `34d1708c`. Ready for Claude’s visual review under Doc 94 §R2G1. The scope is the 75 existing wide Site Visit room slots.

Claude’s review of #149 identified missing furniture, altered palettes and lost silhouettes in the portrait-derived replacement. This pass starts from the original A1 wide room data. I checked the lower wall in all 75 slots, then placed small context props in eleven clear wall pockets. Sixty-four panels retain their exact A1 source and runtime bytes. Follow [the paired runtime contact sheet](../../docs/proposals/row2-art/r2g1-wide-context.webp) by biome. The upper image is A1 and the lower image is this batch. A copper frame marks an edited panel.

Two original ImageGen sheets supplied alpha props. I isolated, resized and locally lit the cutouts to match the A1 painterly cardstock, then composited them using one lower-wall mask per panel. The existing navigation guides, floor and plates were outside every composition mask. The original cubicle rows, full switchboard, telescope silhouette, night windows and warm furnace are all present in their original scenes. At 390 px wide I checked that added equipment reads as secondary to the original cast of furniture and clears the floor. This is an art-scale review of the actual runtime images. The current default portrait presentation does not provide browser coverage of the wide fallback.

## Lower-wall check across every slot

Each cell names what fills the lower wall and identifies any deliberate open passage. `+` specifies the new context prop.

| Premises | Walk 1 | Walk 2 | Walk 3 | Walk 4 | Secret |
| --- | --- | --- | --- | --- | --- |
| Basement | Furnace, taps and wrench rack fill the wall | Cart and broom beside the barred intake, hose on the other side | File drawers and a two-crate workbench flank narrow circulation gaps | Valve station and a low spool cart fill the deck edge | Lockers, shelves and safe line the room |
| Callcentre | Three complete cubicles with monitors and headsets | Waiting chairs fill the space between privacy screens | Three headsets and the observation window anchor the wall. **+ Small headset testing stand** in the empty left bay | Full corded switchboard console and lamp | Record player and storage drawers fill the wall under the speakers |
| Crypt | Urn shelves flank the open book pedestal | Wide archive sorting counter fills the lower wall | Coffin cabinets enclose a memorial bench | Library desk and chair stand between bookshelves | Low tied archive boxes and candle shelving |
| Executive | Window desk, two lamps and planters | Two lounge chairs and a low flower table | Putting green occupies the left bay and trophy console fills the right | Lift and twin planters. The approach to the doors stays open | Paired reading and private safe bays |
| Foundry | Hot furnace sits between an anvil and bellows | Slag hopper and trolley retained. **+ Copper tool chest** in the open left truss bay | Crucible racks and hanging implements | Boiler, service bench and cable spool | Main tool cabinet and cog retained. **+ Spare parts cabinet** in the lower wall beneath the cog |
| HR | Staff reception counter and planters | Chairs and table serve the center bay | Personnel drawers and floor-standing shredder | Briefing chairs flank the display pedestal | Archive boxes and lit sorting desk line the lower wall |
| Kitchen | Service counter, plates and utensils fill the lower wall | Walk-in fridge and grocery rack. The fridge approach remains clear | Lit oven, prep tops and hanging cookware | Sink and stockpot stations linked by counter | Preserves cabinet, closed door and towels |
| Legal | Bookcase and two reading lecterns | Counsel desk, scales and shelving | Lectern and stepped hearing benches | Judge’s bench and side cabinets | Safe and dossier drawers |
| Marketing | Drafting easel, pinboard and drawer stack | Photo backdrop, camera and reflectors retained. **+ Film case** beside the camera’s work area | Printing press and its paper storage | Display board and proof carts reach the lower wall | Chairs and low lamp table |
| Parking | Ticket kiosk and striped boom. **+ Low maintenance drawer unit** under the boom | Shopping trolleys and protective rail. **+ Wheel-service kit** under the left rail | Roller lift and call button. **+ Service control** in the left solid wall bay | Wrench assembly, shelf and junction box. **+ Rolling workbench** across the unused center-right bay | Safety lockers, coat hook and drawers |
| Postal | Pigeonhole sorter and sacks fill the lower wall | Dual parcel conveyor lines over storage | Tube bank and crates | Gate approach open between bag racks and parcels | Low sorting shelves and sacks |
| Servers | Continuous equipment rack row | Pipe capsule and equipment cages | Monitoring desk, headset and duck retained. **+ Cartridge trolley** in the unoccupied left niche | Fan shrouds flank the main rack bank | Spool archive and caged storage |
| Sewer | Valve, discharge pipe and low equipment trunks | Two inspection tank bases and central desk | Three discharge grates. Their fronts stay clear | Open discharge arch flanked by sub-valves | Maintenance sink and towel cabinet retained. **+ Toolbox** against the bare left masonry |
| Tower | Orrery spans both night windows | Brass telescope, main night window and instrument cases | Chart easel and paper cabinets | Viewing lens and sky map cabinet retained. **+ Instrument console** in the open left bay | Ledger shelving, celestial compass and closed door |
| Vault | Heavy vault door and stanchions | Bullion and scales on full-width teller counters | Deposit boxes and ledger drawers | Crown exhibit and gold trolley fill the lower wall | Locked safe and bullion cabinetry |

## Verification

- Stock Competitor Analysis validator passed the full 171-master library, 221 IDs, 75 walks and 15 open arches. Across all 375 possible adjoining jamb pairs the largest mean RGB difference was 1.559/255 (limit 6/255). Maximum floor-edge share was 0.021% (limit 5%).
- Strict portrait validator passed all 90 portrait stages. Each edited source remains opaque RGB lossy VP8 at 1152 × 768. Geometry preservation uses unchanged compositing inputs outside the eleven lower-wall bounds. Re-encoding produces small protected-region differences. Worst per-panel mean absolute RGB changes are 0.471, 1.085 and 0.194/255 in the source and 1.145, 2.095 and 0.437/255 in the processed files, respectively for the outer jambs, upper wall including sign plates, and floor. In Foundry Walk 2, the required VP8 encode ranked the already-present y557 skirting edge just above the y560 floor line, a difference under one luminance level. The floor transition between rows 559 and 560 is in its original position, and the near-floor transition finder read the same runtime row (464) before and after. All eleven near-floor runtime peaks matched their A1 rows.
- The stock `competitor()` processor writer encoded eleven existing 960 × 640 q80 stage images. The output registry matched A1 and the cache contained exactly eleven changed hashes. Original walk door masters and runtime files, portrait art, app code and engine registry hashes are preserved.
- Stock outline bake and `--check` examined 667 targets, including two acknowledged CSS fallbacks. Zero changed stage files are outline targets. Both outline files are byte-identical to A1.
- Updated source/master bytes for the eleven edited files total 1,210,130, and their eleven new runtime WebPs total 374,254 bytes (1,204 more than A1). `git diff --check` and both ledger documentation guards passed.
