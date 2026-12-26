# 76 — Audio direction brief: the music

**Status:** proposal, 2026-12-26 UTC. **Author:** Claude (Bestiary + story designer). **Approves:** Tommy (direction,
budget, sourcing route). **Builds:** the lead. Tommy approved music on 2026-12-26 with the Bestiary and the story spine
([doc 75](75_BESTIARY_AND_STORY.md)).

This brief can go straight to a composer or a library search. It names moods, instruments and tempos, and never an
existing track as a target.

## 1. Where audio stands today

- **Sound effects:** about 51 procedural cues, synthesised at runtime with Web Audio, with no files (`src/v04/ui/sound.ts`
  and `src/v04/audio/paperSfx.ts`, `paperSfx2.ts`). They cover taps, hits, crits, coins, stamps, dice, memos and
  ceremonies, each with a same-cue gap so 4× speed can't machine-gun them.
- **Ambience:** a procedural room bed (`startAmbience`).
- **Music:** none. Sound has a single on/off toggle in Settings.

Music adds files for the first time. That brings a download budget (§6), a separate Music volume, and a hard rule that
music never masks the cues players rely on: dice, the stamp, the claim.

## 2. The sound of the game

**One line:** *an infernal office's in-house band*. It's a small chamber group that plays in the basement after hours:
warm, wry, a little spooky, never grim. It's the papercraft look made audible, handmade and acoustic, with texture in it:
paper, wood, brass, pipe organ.

| Pillar (doc 51) | In the music |
|---|---|
| P1 Papercraft scrapbook | Acoustic, close-miked, small rooms. Pizzicato strings, upright bass, brushed snare, celesta and music box, felt piano, tuba, clarinet and bassoon. Real "paper" percussion: page flips, rubber stamps, typewriter, file drawers, tuned and used rhythmically. No glossy synth pads, no EDM drops, no orchestral trailer bombast. |
| P2 Infernal office | Low reeds and tuba for the demons, a small pipe organ or harmonium for Hell, minor modes with a wink: Phrygian and harmonic minor, played like a jaunty office jingle. Warmth over menace. No choirs chanting in Latin, no occult horror drones. |
| P3 Satire voice | Musical jokes in the arrangement, not in the melody: a hold-music ostinato in the Hold Line, a golf-club lounge combo on the Executive Floor. One joke per cue, like one joke per screen (V3). |

**Mood words to send a composer:** jaunty, sly, bustling, after-hours, mischievous, cosy-spooky, bureaucratic swing,
"a march for people who file things".

**Avoid:** heroic fantasy fanfare (the heroes are the visitors), grimdark, chiptune, lo-fi hip hop beats, big cinematic
percussion, anything sounding like a famous film or game score.

## 3. The music list

Tempos and keys are a starting point for the composer. "Loop" means a seamless loop with no audible seam, as a file with
the loop points stated in the delivery sheet.

| ID | Cue | Plays on | Length | Tempo, feel | Palette and notes |
|---|---|---|---|---|---|
| MU-01 | **Town / Home** | Town, HQ, Crew, Bestiary hub fall-back | 2:00–2:30 loop | 96–104 BPM, light swing | The theme. Pizzicato bass walk, celesta melody, clarinet counter-line, brushed snare, a page-flip on the backbeat. Hummable in four bars. Must survive hours of play: low density, no lead line over 8 bars without a rest. |
| MU-02 | **Raid** (board and battle) | Raid board, battles | 1:30–2:00 loop, 3 intensity layers | 120–132 BPM, driving | The theme in a busier key, with tuba ostinato, staccato strings, typewriter hi-hat and a tom pulse. Layers: **L1** board (bass, perc), **L2** battle (+ strings, reeds), **L3** low HP or last party (+ organ stabs, double-time hat). Layers are stems in sync, so they can be crossfaded (§4). |
| MU-03 | **Boss** (Dungeon Heart raid, the Lord) | The final boss battle | 1:30 loop + 4 s intro | 132–140 BPM | Harmonium or pipe organ leads the theme in minor, with timpani, low brass and a choir pad *hummed* (no words). Each dungeon adds **one signature instrument** on top (§5), so 13 Lords are one cue plus 13 short overdub stems. |
| MU-04 | **Events** (weekly live events, mini-games) | Event screens, peg-drop and the like | 1:00–1:30 loop | 112–120 BPM, bright | A fairground variant of the theme with calliope, glockenspiel and hand claps. It should feel like a works party in the car park. A second, shorter loop for mini-games (0:45). |
| MU-05 | **Bestiary** | The Bestiary room | 1:30–2:00 loop | 72–80 BPM, rubato | Library-after-hours: felt piano and solo cello, music-box countermelody, a clock tick, the occasional distant file drawer. Quiet enough to read under. The secret-reveal sting (ST-05) is in this key. |
| MU-06 | **Endless Dungeon / PvP** (doc 71) | Endless boards | 2:00 loop, 3 layers | 124 BPM | Built from the raid cue's stems in a new key with a darker bass. Budget item only; it can reuse MU-02 at launch. |
| ST-01 | **Victory sting** (raid repelled) | The raid statement | 3–4 s | — | A brass-and-celesta flourish ending on a stamp hit, in the key of MU-01 so the hand-back to Town is seamless. |
| ST-02 | **Loss sting** (party escaped) | The raid statement | 3 s | — | A deflating tuba slide and a soft "file drawer closing". Rueful, never mocking (V6), and never a sad-trombone joke at the player. |
| ST-03 | **Clear fanfare** (first clear, Grand Opening) | The clear ceremony | 6–8 s | — | The theme in full, all instruments, ending on the organ. It flows straight into the story memo (doc 75 §6), where MU-05's piano takes over under the text. |
| ST-04 | **Promotion / page complete** | Rank-up letter, Bestiary page complete | 4 s | — | A rising celesta arpeggio and a wax-seal thump. Gems land on the last note. |
| ST-05 | **Secret revealed** | Bestiary layer 4 | 2 s | — | A music-box phrase and an "ink lifting" shimmer. |
| ST-06 | **Champion or Nemesis incoming** | Their raid start | 3 s | — | A low brass two-note warning with a typewriter bell. A cue to pay attention, not a scare. |
| ST-07 | **Boss defeated** | The boss falls | 4 s | — | The MU-03 signature instrument plays the theme's last phrase, alone. |

**Count:** 6 loops (MU-01…06), 3 extra raid layers, 13 boss overdub stems and 7 stingers. The minimum viable set is MU-01,
MU-02 (3 layers), MU-03 (base), MU-05 and ST-01…04.

## 4. Adaptive rules (the lead implements)

1. **One music bus** with its own volume and mute in Settings: Music, Sound, Ambience. The default Music level is 60% of
   Sound.
2. **Crossfade between rooms.** 600 ms on tab changes. Rooms on the same cue don't restart: Town, HQ and Crew share
   MU-01 and keep its playhead.
3. **Stingers duck the loop** by −12 dB for their length plus 300 ms, then the loop returns. Two stingers never overlap:
   the newer one wins.
4. **Raid layers follow the state.** L1 on the board; L1 + L2 in a battle; L3 joins when any party member's team HP is
   under 30% or it is the dungeon's last required party. Layers change on the next bar, so it never sounds like a cut.
5. **Boss signature.** On a Dungeon Heart raid, MU-03 plays with that dungeon's overdub stem. In cycle two (Basement II
   and later) the same stems repeat; the cue stays a reward, not a chore.
6. **Speed.** At 2× and 4× the music does **not** speed up (tempo-shifted music sounds broken). Battle sound effects keep
   their existing repeat gaps.
7. **Cues keep priority.** Music sits under the dice, the stamp and the claim. The mix rule: no music energy between 2 and
   4 kHz above −18 dBFS while a cue plays (a sidechain or simple EQ duck).
8. **Pause and background.** Music fades out over 400 ms when the tab is hidden or the app is backgrounded, and resumes on
   return (LANGUAGE MO3; ethics: nothing nags you back). No music on the "good place to stop" cue, which keeps the
   current loop at half volume.
9. **First launch.** Music starts on the first tap (browser autoplay rules) and never on a cold load.
10. **Reduced motion does not mute music.** A separate **Calm audio** setting drops the raid to L1 only and removes ST-06.

## 5. The 13 boss signatures (one instrument each)

| Dungeon | Lord | Signature overdub |
|---|---|---|
| Basement | Baron Grundel | Boiler-pipe percussion and a tuba |
| Crypt Annex | Countess Morta | Harpsichord |
| Vault Division | Brassmaw | Cash-register bell and coin-shaker rhythm |
| Sewer Services | Lady Sludgemire | Bowed saw over drips and a bass clarinet |
| Foundry Works | Clangrift | Anvil and a work-song baritone hum |
| Arcane Tower | Vellumspark | Glass harmonica |
| Level B13 | Warden Clampjaw | Hazard-beep rhythm (pitched) and muted trumpet |
| The Hold Line | Duchess Queuella | A hold-music electric piano, slightly warped |
| The Server Pits | Rootkit Vexbyte | Modem-chirp melody, played on a toy synth (the one allowed synth) |
| Inhuman Resources | Madame Thornquill | String quartet in a polite waltz |
| The Brand Pit | Vicereine Spinwell | Jingle vibraphone and finger snaps |
| Hall of Litigation | Archbarrister Hexwrit | Pipe organ and gavel hits |
| The Executive Floor | Lord Tarquin | Lounge combo: brushed kit, vibraphone, a smug saxophone |

## 6. Technical delivery spec

| Item | Spec |
|---|---|
| Master | 48 kHz / 24-bit WAV stems, plus a stereo mixdown per cue; −16 LUFS integrated for loops, −14 LUFS short-term peak for stingers; −1 dBTP ceiling |
| Game files | OGG Vorbis q4 (about 96 kbps) for web/Android, AAC 128 kbps fallback for iOS Safari; loop points in a JSON sidecar (samples); stems sample-locked |
| Weight budget | Minimum set about 6 MB, full set about 14 MB. Only MU-01 is preloaded; everything else streams on first use and is cached by the service worker for offline (doc 46) |
| Naming | `mu-01-town-loop.ogg`, `mu-02-raid-l1.ogg`, `mu-03-boss-base.ogg`, `mu-03-boss-sig-basement.ogg`, `st-01-victory.ogg`; manifest `src/v04/audio/music.json` |
| Rights | Full buy-out or perpetual worldwide licence covering web, iOS, Android, Steam and trailers; no Content ID registration on any track (players stream the game) |

## 7. Sourcing plan

Costs are rough, in US dollars, at 2026 market rates, for planning only. Tommy chooses the route.

| Route | What you get | Rough cost | Time | Risks |
|---|---|---|---|---|
| **A. Licensed library** (royalty-free game music libraries with a per-project or subscription licence) | 8–12 tracks matched to the brief by search; stingers from the same composer's pack | $300–$1,500 total (per-track $30–$150, or a subscription) | 1–2 weeks of searching | No stems or adaptive layers in most tracks; no 13 boss signatures; other games may use the same tracks; check every licence for Content ID |
| **B. Commissioned composer** (indie games composer, buy-out) | The whole set, written as one theme with stems, layers and 13 signatures | Minimum set $4,000–$8,000; full set $9,000–$18,000 (about $500–$1,200 per finished minute at indie rates, stems included) | 4–8 weeks | Needs one person to approve demos; pick by portfolio and a paid 30-second test on MU-01 |
| **C. Generated** (music-generation tools, then edited by a human) | Fast drafts of every cue | $50–$500 in tool fees, plus $1,000–$3,000 for an audio editor to loop, layer and master | 1–3 weeks | Licence terms vary and must allow commercial games and app stores; output is rarely loop-ready or stem-split; weak at holding one theme across 20 cues; disclose it where stores require. **Good for prototypes and temp tracks, not recommended as the final score** |
| **D. Hybrid (recommended)** | Commission MU-01 (the theme), MU-02 with layers, MU-03 with the 13 signatures, and ST-01…04 (route B, about $6,000–$10,000); license MU-04 events and MU-06 Endless from a library (route A, about $300–$800); use generated temp tracks only in prototypes | $6,300–$10,800 | 5–8 weeks | The theme and the boss signatures are what make the game recognisable, so they are bespoke; the rest is replaceable |

**Next steps if Tommy approves.**
1. Choose the route.
2. Send this doc to 3 composers for a quote and a 30-second MU-01 test (route B or D).
3. The lead builds the music bus and adaptive rules behind a flag with temp tracks, and the volume settings ship first.
4. Tommy listens on a phone, the by-ear gate (doc 43).

## 8. Decisions for Tommy

1. The sourcing route. D (hybrid) is recommended.
2. The budget ceiling, and whether the 13 boss signatures are in v1 or a later update.
3. The instrument palette: the acoustic office band, as described, or something else.
4. Whether music is on by default. The proposal is on, at 60% of the Sound level.
