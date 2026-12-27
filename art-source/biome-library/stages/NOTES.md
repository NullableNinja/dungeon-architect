# Battle stage quality checks

Doc 56 keeps the variant 1 source bytes and floor estimates. The validator checks their floor openness and reports when a retained estimate differs from the strongest measured horizon. All newly produced stages must meet the measured-horizon tolerance. QA used decoded quality 90 WebPs and 390 px thumbnails with two dark silhouettes over the floor band.

## SC-1 · Basement

- The 13 new scenes use clear floor starts from y594 to y685. In their decoded foreground, strong luminance edges cover no more than 1.01% of the sample. The largest distance between a measured horizon and the strongest band is 23 px. The closest pair of same-kind thumbnails differs by 24.72 of 255 in mean RGB distance.
- Reviewed the 16 previews at 390 px with two dark unit silhouettes. The deep Lost Property Cage and Steam Manifold keep their visible depth above the open foreground. The three-quarter angles, the management banners and the four distinct Heart rooms remain readable at phone size.
- The preserved Basement final has its original y660 floor estimate, while the dominant derivative band peaks at y569. Its inspected floor remains open and its source stays unchanged.

### Row 2 · Basement repaint

| Slot | Scene | Floor row | Strongest band |
|---|---|---:|---:|
| Battle v1 | Boiler Annex, where the maintenance punch perforates the boiler's slips | 665 | 667 |
| Battle v2 | Mop Closet Bullpen, where mops get their own workstation | 652 | 652 |
| Battle v3 | Fuse Room, where a large plug is in the wrong socket | 674 | 675 |
| Battle v4 | The Copy Room, where a wedged horn jams the staff card copier | 650 | 643 |
| Final v3 | The Payroll Clock, where the Dungeon Heart feeds payroll slips and coins into drawers | 653 | 653 |

The five 1536 × 1024 opaque masters keep the props above the arena's open floor. The largest strong-edge share on the floor is 0.2311%. The closest of the four room-stage thumbnail pairs differs by 22.88/255. The centered phone crop keeps the copier joke and the Heart's payroll chute in view.

The normal room route can draw any of the four battle slots because it selects scenery by tile index. The title The Copy Room follows room order. Dungeon 1 tile 1 selects the copier backdrop, and its final gate always selects the payroll backdrop. The updated [Basement contact sheet](contact_basement.webp) shows the repaint alongside the retained scenes.

## SC-2 · Crypt Annex

- New horizons run from y582 to y689. The largest peak offset is 17 px and the strongest floor-edge share is 0.76%. The closest same-kind pair differs by 24.69/255 in mean RGB distance.
- Inspected 16 decoded scenes at 390 px with two dark silhouette stand-ins. The filing banks and lost-and-found counter are angled, with a gentler turn in the boardroom and window compositions. The ossuary, notary, embalming office and archive have separate deep room views. The final scene references the approved filing sarcophagus landmark.
- The earlier Mini and Final references retain their documented floor estimates and emit horizon diagnostic notes. Their existing foregrounds meet the open-floor limit.

### Row 2 · Crypt Annex repaint

| Slot | Scene | Floor row | Strongest band |
|---|---|---:|---:|
| Battle v1 | Expired Contracts, with a seal press above a stack of overdue forms | 647 | 649 |
| Battle v2 | Bone Inventory, with an inventory scale and shelves of urns | 644 | 652 |
| Battle v3 | Shift Handover, with empty badge pegs, keys and a paper tray | 634 | 629 |
| Battle v4 | The Overflow Ossuary, with overfilled drawers deep inside the arch | 668 | 667 |
| Final v2 | The Director's Archive, with a jade Heart over the sarcophagus desk | 649 | 649 |

The five opaque 1536 × 1024 masters put the office details above a clear actor lane. The strongest floor-edge share across the five is 0.0005%. The closest pair of ordinary room thumbnails differs by 23.05/255. The phone crop keeps the main prop and its paper work in frame.

The ordinary v1 slot uses the dedicated `crypt-battle-v1.webp` source and still compiles to `crypt-battle`. The v0.4 artwork remains available as a separate fallback. Dungeon 2's final gate selects v2. See the [updated Crypt contact sheet](contact_crypt.webp).

## SC-3 · Vault Division

- New floor starts run from y582 to y687. The largest distance from a measured horizon to the dominant band is 10 px, and the greatest strong-edge share on the foreground is 0.66%. The closest same-kind thumbnails differ by 22.05/255 in mean RGB distance.
- Inspected all 16 rooms on decoded 390 px previews with two dark silhouette stand-ins. The Trading Floor keeps its entire blank ticker board in frame, the Gold Reserve has an oblique approach, and the Compound Interest Engine sits at the end of a much deeper hall than the other Heart rooms.
- The original strongroom, teller’s cage and heart vault used estimated floor bands. All four inherited foregrounds met the open-floor limit.

### Row 2 · Vault Division repaint

| Slot | Scene | Floor row | Strongest band |
|---|---|---:|---:|
| Battle v1 | Strongroom night deposit with a pouch jammed in the intake | 659 | 661 |
| Battle v2 | Counting House with a coin sorter and clipped claim slips | 626 | 612 |
| Battle v3 | Deposit Box Corridor with a key reconciliation board | 638 | 642 |
| Battle v4 | Coin Laundry with a roller press and bills hung to dry | 608 | 610 |
| Final v1 | Infernal Audit with a folded Heart suspended from a brass balance | 649 | 656 |

The five 1536 × 1024 matte-paper WebPs use measured floor bands. The largest strong open-floor edge share is 0.001%, and the closest ordinary-room thumbnail pair differs by 25.53/255. Each bank mechanism and the audit Heart remain distinct in a 390 px cover crop.

The ordinary and final v1 sources compile to the existing `vault-battle` and `vault-boss_final` IDs. Dungeon 3’s final gate selects v1. The original strongroom and heart vault paintings stay in the legacy library. See the [updated Vault contact sheet](contact_vault.webp).

## SC-4 · Sewer Services

- New scenes use measured horizons y579–667. Maximum foreground edge share 0.616%, maximum horizon gap 22 px, closest same-kind pair 22.01/255. Reviewed the 390 px phone-width compositions with two dark unit silhouettes. The channels keep the unit lines clear above the open floor. The oblique galleries and receding tunnels use different depth and set silhouettes. The Treatment Plant keeps a smaller Heart at the far end of its cathedral.

### Row 2 · Sewer Services repaint

| Slot | Scene | Floor row | Strongest band |
|---|---|---:|---:|
| Battle v1 | Valve Junction shift dispatch with a valve manifold and clipped work orders | 614 | 613 |
| Battle v2 | Overflow Channel sampling desk with sample jars and a split spout | 635 | 633 |
| Battle v3 | Grate Gallery with a salvage screen and an umbrella caught by its handle | 620 | 619 |
| Battle v4 | Lost Ducks Office with a hand-cranked tray for recovered rubber ducks | 614 | 608 |
| Final v4 | Treatment Plant with a layered Heart in the pressure clarifier | 617 | 611 |

The five 1536 × 1024 paintings keep tanks and wet work behind a dry, open actor floor. The largest strong floor-edge share is 0.0526%, and the closest ordinary-room thumbnail pair differs by 24.30/255. The phone cover crop preserves the central workplace mechanism in each scene.

The dedicated `sewer-battle-v1.webp` source compiles to the existing `sewer-battle` asset. Dungeon 4’s final gate uses the repainted `sewer-boss_final-v4`. See the [updated Sewer contact sheet](contact_sewer.webp).

## SC-5 · Foundry Works

- New scenes use measured horizons y579–673. Maximum foreground edge share 0.287%, maximum horizon gap 20 px, closest same-kind pair 22.23/255. Reviewed the 390 px phone-width compositions with two dark unit silhouettes. The three-quarter mill rooms keep the cogs, bellows and crucible prominent. Deep variants lead toward illuminated office and machinery silhouettes while the fight foreground stays empty.

### Row 2 · Foundry Works repaint

| Slot | Scene | Floor row | Strongest band |
|---|---|---:|---:|
| Battle v1 | Forge Floor shift transfer with a crane claw over the hearth | 637 | 639 |
| Battle v2 | Casting Line mold approval with a lifted die and lever press | 638 | 635 |
| Battle v3 | Slag Yard scrap triage with a tipper cart and sorting screen | 647 | 645 |
| Battle v4 | Tool Crib return window with tool hooks and a handoff slot | 632 | 635 |
| Final v3 | Crucible Pour with the folded Heart in a molten ribbon | 636 | 636 |

The five 1536 × 1024 paintings keep the hearth and foundry machinery behind a dry, open actor floor. The largest strong floor-edge share is 0%, and the closest ordinary-room thumbnail pair differs by 27.84/255. The phone cover crop preserves the central workplace mechanism in each scene.

The dedicated `foundry-battle-v1.webp` source compiles to the existing `foundry-battle` asset. Dungeon 5’s final gate uses the repainted `foundry-boss_final-v3`. See the [updated Foundry contact sheet](contact_foundry.webp).

## SC-6 · Arcane Tower

- New floor starts span y582–690. The maximum distance to the strongest horizon band is 22 px. Strong luminance edges cover at most 0.327% of the decoded floor sample. The closest same-kind thumbnails differ by 25.91/255 in mean RGB distance.
- Reviewed all 16 decoded scenes at 390 px with two combatant silhouettes. The angled copying desks, mail cubbies, tiered lectern and rooftop telescope each occupy a distinct three-quarter view. The floating spiral stair, three high-backed chairs, mirror hall and repeated office doors stay readable in the deep scenes. The open rooftop keeps the entire Heart visible against the night sky.
- The original Mini, Mid and Final retain their documented y661, y628 and y638 floor estimates. Their strongest horizon bands peak at y577, y587 and y586, respectively. All four original floors still meet the open-floor limit.

## SC-7 · Purgatory Postal Service

- The twelve new scenes use measured floors from y597–690, with maximum horizon peak distance 9 px. The greatest strong floor-edge share is 1.151%, and the closest pair of same-kind scenes differs by 30.76/255.
- At 390 px, two unit silhouettes stand clear of the fixtures in each of the 16 decoded scenes. The Franking Room and the Pneumatic Exchange use separately refined compositions. The returns rail and the Eternal Queue ropes sit above the foreground in the decoded images. The four Hearts remain separate by the landmarks and camera views.
- The preserved variants for the counter and the heart of the sorter emit diagnostic horizon notes. All four inherited foregrounds pass the floor openness gate, with their source bytes and estimates retained.

## SC-8 · Hell’s Kitchen

- The twelve new scenes use measured floors from y598–690, with maximum horizon peak distance 11 px. The greatest strong floor-edge share is 0.242%, and the closest pair of same-kind scenes differs by 27.36/255.
- At 390 px, two unit silhouettes stand clear of the fixtures in each of the 16 decoded scenes. The Expo Window retains the warming lights, plates and enough of the blank ticket rail to identify it after framing. The pastry corridor, staff table, grill and Chef’s Table recede separately in the four deep scenes.
- The preserved variants for the range and the dining room door emit diagnostic horizon notes. All four inherited foregrounds pass the floor openness gate, with their source bytes and estimates retained.

# Stage review notes

## ND-1 · Level B13

All sixteen horizons are measured at y575–646. The highest clear-floor edge share is 0.0002, and the lowest same-kind thumbnail pair difference is 21.38/255. The [scene briefs](PARKING.md) label all sixteen places and camera choices. At 390 px, two silhouette stand-ins remained clear of the painted fixtures in each foreground. All four final scenes have a readable amber heart and a larger architectural anchor than the corresponding supervisor and mid-boss spaces.

## ND-2 · The Hold Line

The measured floor bands start at y576–658. The largest difference between the annotated seam and the strongest horizontal band is 16 px. The highest foreground edge share is 0.0052. The closest pair differs by 27.97/255 on thumbnails. At 390 px the two silhouette stand-ins fit on each clear floor. The Switchboard, Hold Queue, Complaints Furnace and Call Recording Archive each show their amber Heart. [The 16 scene briefs](CALLCENTRE.md) list the verified places and cameras.

## ND-3 · The Server Pits

The sixteen floor bands start at y576–640. The largest gap from the annotated seam to the strongest horizontal band is 16 px, and the maximum open-floor edge share is 0.0002. The nearest same-kind thumbnails differ by 23.95/255. Two stand-in silhouettes fit the clear floor in every 390 px composition. Each final chamber has its own prominent amber Heart between or above the office fixtures. The [scene briefs](SERVERS.md) list all places and cameras.

## ND-4 · Inhuman Resources

The sixteen measured floor bands begin at y576–665. Foreground edge share is at most 0.00536, and the nearest same-kind pair differs by 21.77/255. The 390 px proofs place two silhouette stand-ins in each open foreground. All final scenes have a readable Heart and different architecture. [Inhuman Resources scene briefs](HR.md).

## ND-5 · The Brand Pit

The sixteen wall seams are y576–640. The largest deviation from the dominant horizontal band is 16 px. The maximum edge share in the open floor is 0.0005, and the nearest same-kind thumbnail pair differs by 22.56/255. The 390 px proofs leave room for both combatants and keep the four Hearts prominent. [Scene briefs](MARKETING.md) describe the empty costumes, blank billboards and different stage compositions.


## ND-6 · Hall of Litigation

New floors start at y576–668. The maximum edge share is 0.00478 and the nearest same-kind pair differs by 20.48/255. The greatest horizon offset is 22 px. The 390 px review used two unit stand-ins on the checked marble. Each final room has a readable amber Heart with a distinct landmark. [Hall of Litigation scene briefs](LEGAL.md).

## ND-7 · The Executive Floor

The four fight kinds share the marble, glass and lava skyline materials. The wine cellar, private lift and Chairman’s study turn the camera. The corridor rooms pull it toward a bright destination. All 16 foreground bands were reviewed on 390 px previews with unit silhouettes.

## Row 2 finish · Basement through Foundry

The five ImageGen cardstock plates use softly layered flagstones. Each of the 25 openings uses its biome’s palette with room-specific lightness. The texture was registered to the existing actor floor rows. Compositing preserves pixels above the floor band before encoding, apart from the localized Basement clock-face edit.

| Biome | Floor palette | Prior hue spread | Revised hue spread | Closest scene pair |
|---|---|---:|---:|---:|
| Basement | Smoked brown | 26.00° | 0.33° | 24.03/255 |
| Crypt | Cool plum | 58.93° | 1.81° | 23.92/255 |
| Vault | Muted wine | 135.10° | 0.34° | 22.05/255 |
| Sewer | Ash violet | 175.46° | 3.71° | 22.01/255 |
| Foundry | Cinder brown | 165.27° | 1.45° | 22.23/255 |

Floor luminance standard deviation increased from 0.96–6.20 to 8.38–9.06 on the 0–255 scale. The maximum strong-edge share is 0.0287% and the furthest strongest band is 14 px from its registered floor row. The Basement Heart’s connected red silhouette grew from 170 × 140 to 253 × 196 source px and gained 82% area. The sculptural folds sit inside the existing payroll-clock clip and above the chute and card slot.

See the refreshed [Basement](contact_basement.webp), [Crypt](contact_crypt.webp), [Vault](contact_vault.webp), [Sewer](contact_sewer.webp), [Foundry](contact_foundry.webp) and [Heart comparison](contact_all.webp) sheets.

## Row 2 · Arcane Tower, Level B13 and The Hold Line

- **Arcane Tower** has four distinct room scenes for Crystal Library, Potion Lab, Scroll Copy Room and Spiral Stair Landing. The Orrery supplies its first selected Heart.
- **Level B13** has four distinct room scenes for Bay 13B, Trolley Graveyard, Stairwell Landing and Endless Ramp. The Ticket Barrier supplies its first selected Heart.
- **The Hold Line** has four distinct room scenes for Cubicle Farm, Headset Wall, Break-Out Booths and Endless Aisle. The Call Recording Archive supplies its first selected Heart.

The floor coordinates and all runtime IDs remain as registered. The maximum strong foreground edge share is 0.0187% and the closest same-kind stage pair differs by 22.57/255. See the updated [Tower](contact_tower.webp), [Level B13](contact_parking.webp), [Hold Line](contact_callcentre.webp) and [Heart](contact_all.webp) sheets.

## Row 2 landscape batch 2

- **The Server Pits** has The Rack Aisle,The Cable Tray Crawl,The Cooling Loop,The Cold Aisle,The Root Directory.
- **Inhuman Resources** has The Interview Room,The Training Video Lounge,The Complaints Filing,The Onboarding Corridor,The Mandatory Fun Ballroom.
- **The Brand Pit** has The Mood Board Studio,The Mascot Costume Room,The Print Shop,The Billboard Alley,The Brand Shrine.

[The Server Pits](contact_servers.webp) · [Inhuman Resources](contact_hr.webp) · [The Brand Pit](contact_marketing.webp)

## Row 2 landscape batch 3

- **Hall of Litigation** has The Law Library,The Contract Stacks,The Deposition Room,The Corridor of Appeals,The Infernal Contract.
- **The Executive Floor** has The Open-Plan Lounge,The Golf Simulator,The Wine Cellar,The Glass Corridor,The Penthouse Terrace over the lava lake.
- **Postal Division** has sorting hall,The Parcel Belt,The Dead Letter Office,The Franking Room,The Eternal Queue.
- **Kitchen Division** has line,The Walk-in Cooler,The Pot Wash,The Pastry Station,The Hellfire Rotisserie.

[Hall of Litigation](contact_legal.webp) · [The Executive Floor](contact_executive.webp) · [Postal Division](contact_postal.webp) · [Kitchen Division](contact_kitchen.webp)

## Row 2 landscape batch 4

- **Basement** has boiler heart, The Boiler Throne, The Founding Office.
- **Crypt** has heart reliquary, The Hall of Overdue Notices, The Countess's Archive.
- **Vault** has The Vault Door, The Gold Reserve, The Compound Interest Engine.
- **Sewer** has heart pumpworks, The Cistern Sluice, The Sludge Throne.
- **Foundry** has heart furnace, The Forge Hearth, The Overtime Engine.

[Basement](contact_basement.webp) · [Crypt](contact_crypt.webp) · [Vault](contact_vault.webp) · [Sewer](contact_sewer.webp) · [Foundry](contact_foundry.webp)

## Row 2 landscape batch 5

- **Basement** has supervisor's kiosk, The Valve Desk, The Timecard Booth, The Break Room, pressure gate, The Pump Hall, The Facilities Office, The Steam Manifold.
- **Crypt** has clerk's altar, The Reading Room, Lost and Found of Souls, The Notary's Niche, doors of arrears, The Chapel of Minutes, The Mausoleum Boardroom, The Embalming Office.
- **Vault** has teller's cage, The Loan Office, The Appraisal Desk, The Petty Cash Window, double doors, The Trading Floor, The Mint Press, The Audit Chamber.
- **Sewer** has inspection booth, The Pump Kiosk, The Flood Desk, The Lock Keeper's Hut, outflow gate, The Cistern, The Settling Tanks, The Clog Shrine.
- **Foundry** has anvil office, The Punch Clock, The Quality Control Bench, The Safety Office, gear gate, The Crane Bay, The Bellows Hall, The Shift Manager's Gantry.

[Basement](contact_basement.webp) · [Crypt](contact_crypt.webp) · [Vault](contact_vault.webp) · [Sewer](contact_sewer.webp) · [Foundry](contact_foundry.webp)

## Row 2 landscape batch 6

- **Arcane Tower** has heart orrery, The Rooftop Observatory, The Paradox Office.
- **Level B13** has The Lowest Level, The Lift Shaft, The Reserved Space.
- **The Hold Line** has The Switchboard, The Hold Queue, The Complaints Furnace.
- **The Server Pits** has The Mainframe, The Data Lake, The Blue Screen Chamber.
- **Inhuman Resources** has The Complaints Box, The Personnel Archive, The Performance Review Throne.
- **The Brand Pit** has The Hype Engine, The Campaign War Room, The Red Carpet.
- **Hall of Litigation** has The Supreme Bench, The Signing Chamber, The Vault of Fine Print.
- **The Executive Floor** has The Corner Office, The Chairman's Study, The Bonus Pool.
- **Postal Division** has heart of the sorter, The Sorting Engine, The Undeliverable Vault.
- **Kitchen Division** has heart oven, The Pass, The Chef's Table.

[Arcane Tower](contact_tower.webp) · [Level B13](contact_parking.webp) · [The Hold Line](contact_callcentre.webp) · [The Server Pits](contact_servers.webp) · [Inhuman Resources](contact_hr.webp) · [The Brand Pit](contact_marketing.webp) · [Hall of Litigation](contact_legal.webp) · [The Executive Floor](contact_executive.webp) · [Postal Division](contact_postal.webp) · [Kitchen Division](contact_kitchen.webp)

## Row 2 landscape batch 7

- **Arcane Tower** has observatory desk, The Grant Office, The Enchanted Mailroom, The Ethics Committee Nook, arcane door, The Summoning Circle, The Peer Review Lectern, The Hall of Mirrors.
- **Level B13** has The Pay Machine, The Attendant’s Booth, The Lost Ticket Office, The Valet Stand, The Barrier Gate, The Car Wash, The Clamp Pound, The Loading Bay.
- **The Hold Line** has The Team Leader’s Desk, The Quality Monitoring Booth, The Script Library, The Survey Kiosk, The Escalation Suite, The Training Room, The Hold Music Studio, The Wallboard Hall.
- **The Server Pits** has The Helpdesk, The Ticket Spike Wall, The Patch Bench, The Backup Tape Cage, The Network Core, The Firewall, The Lava Chiller, The Server Cathedral.
- **Inhuman Resources** has The Reception Desk, The Exit Interview Booth, The Benefits Counter, The Wellness Corner, The Disciplinary Hearing, The Team-Building Hall, The Policy Library, The Trust Fall Platform.
- **The Brand Pit** has The Social Media Desk, The Focus Group Mirror, The Swag Cupboard, The Jingle Booth, The Pitch Room, The Photo Studio, The Neon Workshop, The Launch Stage.
- **Hall of Litigation** has The Clerk’s Counter, The Notary Desk, The Evidence Locker, The Witness Stand, The Courtroom, The Jury Box, The Sealing Chamber, The Archive of Precedent.
- **The Executive Floor** has The Assistant's Desk, The Cocktail Bar, The Private Lift, The Trophy Cabinet, The Boardroom, The Putting Green, The Helipad Lobby, The Portrait Gallery.
- **Postal Division** has counter, The Weighing Station, The Pneumatic Exchange, The Returns Desk, registered mail gate, Pigeonhole Canyon, The Stamp Press, The Customs Hall.
- **Kitchen Division** has range, The Expo Window, The Spice Pantry, The Staff Meal Table, dining room door, The Banquet Hall, The Butchery, The Grill Pit.

[Arcane Tower](contact_tower.webp) · [Level B13](contact_parking.webp) · [The Hold Line](contact_callcentre.webp) · [The Server Pits](contact_servers.webp) · [Inhuman Resources](contact_hr.webp) · [The Brand Pit](contact_marketing.webp) · [Hall of Litigation](contact_legal.webp) · [The Executive Floor](contact_executive.webp) · [Postal Division](contact_postal.webp) · [Kitchen Division](contact_kitchen.webp)
