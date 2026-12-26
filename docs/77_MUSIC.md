# 77 — Background music (procedural placeholder)

Tommy (2026-12-26): "do the code-generated music as a placeholder for now". Licensed or commissioned tracks will replace it later. Each state's music is a `MusicSource`, so a recorded loop can replace one state without changing any screen.

Code: `src/v04/ui/music/`. Tests: `tests/music.test.ts`. Samples: `docs/audio-samples/music/` (render them again with `NODE_PATH=/opt/node-tools/node_modules node tools/music/render-samples.mjs`).

## 1. States and moods

The mood is dark fantasy in an office: minor modes, a soft pad and celesta, and the occasional dry aside, a half-step sigh at the end of a phrase. Nothing cartoonish.

| State | Where | Mood and voices | Tempo, mode |
|---|---|---|---|
| `town` | Home: Town and HQ | Calm, sparse office melancholy. A slow waltz: pad, celesta, and the bass marking each bar. | 66 bpm, 3/4, D Aeolian |
| `dungeons` | Dungeons tab; Crew, Tavern, Gear, Company HQ | Steady, with a light pulse: soft hats; the kick enters only at high intensity. | 88 bpm, A Dorian |
| `raid` | A raid on screen | Tension. An eighth-note bass, hats, and a kick that joins as intensity rises (snare at 0.7, sixteenth hats at 0.85). | 100 bpm, E Phrygian |
| `boss` | A boss battle | The most intense: kick and backbeat, the drone up front, the lead in short stabs. | 112 bpm, E Phrygian |
| `event` | Site Visit (the mini-games) | Brighter and playful: the Dorian sixth, swing, a busier mallet. Still in a minor key. | 116 bpm, G Dorian |
| `menu` | Settings, Handbook, Everything A–Z; a future Bestiary | Quiet: a held pad and drone, with a celesta note now and then. | 56 bpm, D Aeolian |

**Raid intensity** starts at 0.3 and climbs toward 0.9 as the alarm turns approach each boss (`gatesFor`). A fork adds 0.2 and a room battle adds 0.1. In a boss battle the state switches to `boss`: 0.7 for the mini boss, 0.85 for the mid boss and 1 for the final boss. Intensity changes take effect on the next bar line.

**Variety.** At every phrase (four bars), a seeded RNG (`createRng`) picks the progression, sometimes swaps in a borrowed chord, and picks the bass pattern and a new lead motif. It also decides which bars carry the lead and whether the phrase ends with the aside. Each visit to a state gets a fresh seed, so loops of the same state don't repeat exactly.

**Stingers** are `victory`, `defeat`, `clear` (Grand Opening) and `promotion` (the Ceremony). Each one waits until its moment's own sound effect has played: the `win`/`lose` blips, the `rankup` arpeggio, and the promotion's stamp, at 0.55, 0.75, 0.85 and 1.15 s. They are voiced on pad and celesta, in C, so they agree with those blips (C–E–G). The bed ducks under them. A clear plays only `clear` (the statement leaves a clear to the Grand Opening, as its sound effects do), and the same stinger can't play twice within 2 s.

## 2. Behaviour

- **Crossfades on bar lines.** A new state starts on the next bar line of the outgoing state that is at least 0.12 s away. The two crossfade over one bar of the outgoing state, clamped to 1.2–3 s. A second change before that bar line replaces the first, on the same bar line.
- **Ducking.** The big sound effects (`win`, `lose`, `rankup`, `jackpot`, `milestone`, `chest_star`, `review_stamp`, `seal_crack`, `coin_shower`, `takeover_hit`, `bullseye`, `d20_land`, `overtime_floor`, `level`) lower the bed for about a second; it is a listener on `onSfx`, with no edits to the callers. Stingers duck the bed to 0.22.
- **Settings.** `music` defaults to on and `musicVolume` to 0.35 (slider 0–100 %, gain `1.2 × v^1.6`, about 13 dB down at the default). An older save has neither key, so it gets these defaults, and bad values are repaired. **Sound effects** is the master: with it off, music is silent and the Music controls are disabled.
- **Autoplay.** Nothing loads or sounds before the first trusted `pointerdown`, `touchstart` or `keydown`. After that the director chunk loads, and only if Sound and Music are both on.
- **Hidden tab.** The director stops every voice, the scheduler timer is cleared and nothing is scheduled. When the tab is visible again, the current state starts fresh, faded in.
- **Reduced motion** doesn't change the music. Its stingers follow the moments, which already shorten their own cues.

## 3. Engine

- `scheduler.ts`: the lookahead scheduler. A chained `setTimeout` wakes every 90 ms and schedules everything that starts before `currentTime + 0.35 s` on the audio clock. A late timer never moves a note. After a stall it starts from now instead of bunching the missed notes.
- `voices.ts`: one rig per playing source. The voices are a pad (three filtered saws), a drone (sine), a plucked bass (saw into a resonant lowpass), a celesta/mallet lead (a sine plus its ~4× partial, into a short filtered echo) and light percussion (one looping noise buffer into a highpass hat and a bandpass snare, plus a sine kick). That is at most 8 oscillators and 1 buffer source. Each voice is persistent and automated on the clock, so a bar creates no nodes.
- `procedural.ts` and `styles.ts`: the six styles, played on a 16th-note grid.
- `director.ts`: the graph (sources → crossfade gains → duck → volume → destination), state changes, ducking, stingers, pause and resume. It is the lazy chunk.
- `index.ts`: the small eager part: claims, settings, the gesture and visibility listeners, ducking and `registerMusicSource`.
- `routes.ts`: which state each room and raid moment asks for.

## 4. Hooks (the only edits to screens)

| Where | Line |
|---|---|
| `V04App` | `useMusic(ROOM_MUSIC[room])`; `useMusic(raidTune.state, raidTune.intensity)` while a raid is on screen; `useMusic('menu')` while Settings or a shell sheet is open; `setMusicSettings` next to `setSoundEnabled`; the Music toggle and volume in Settings |
| `Ceremony` (V04App) | `useStinger('promotion:<rank>', 'promotion')` |
| `StatementStinger`, `GrandOpening` (StatementJuice) | `useStinger(key, 'victory' \| 'defeat')`, `useStinger(key, 'clear')` |
| `SiteVisitScreen` | `useMusic('event')` |
| `sound.ts` | exports `audioContext()` so music and sound effects share one context |

Claims have priorities: `boss` 5 > `raid` 4 > `event` 3 > `menu` 2 > a room 0. On a tie, the latest claim wins. A new screen claims its state with one `useMusic(state)` line. A Bestiary would add `useMusic('menu')`; a live event would add `useMusic('event')`.

## 5. Dropping in real tracks

```ts
import { registerMusicSource } from './music';
import { FileLoopSource } from './music/fileSource';
registerMusicSource('raid', () => new FileLoopSource(`${import.meta.env.BASE_URL}music/raid.m4a`, { bpm: 100, beatsPerBar: 4 }));
```

- Put the file under `public/music/`. Use `.m4a` (AAC) for iOS Safari and `.ogg` elsewhere if needed (choose by `new Audio().canPlayType`). Loop points must be sample-accurate; use `loopStart`/`loopEnd` if the file has a lead-in.
- Give `bpm` and `beatsPerBar` so crossfades land on the track's own bar lines. Without them, a bar is the whole file.
- The director awaits `prepare()` (fetch and decode). If it fails, the director falls back to the procedural source for that state.
- Recorded loops have no intensity. For the raid, register two sources (for example a calm loop on `raid` and a hot one on `boss`), or extend `FileLoopSource` with stems faded by `setIntensity`.
- Stingers stay procedural until there are files. A file stinger needs a small `playStinger` replacement (same delays).
- Add the files to the service worker's cache-on-use if they must work offline (doc 46).

## 6. Open

- Tommy should listen to the samples by ear. They are placeholders, and the mood ("not tacky") needs his call.
- The default is on, at a low volume. See the hand-back for the off-by-default argument.
- There is no physical-device check yet. Phone speakers lose the drone and bass, and the celesta carries.
