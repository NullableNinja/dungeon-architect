# 20261225-codex-paper-sfx-2-001

- Change ID: 20261225-codex-paper-sfx-2-001
- Date: 2026-12-25 UTC
- Actor: Codex, queue item 23
- Branch: `codex/paper-sfx-2`, based on Claude’s `6a32b1cd791d00c8fa95c674ecc0979195111b91`

## Delivery

- Doc 62 §2 lists 21 unique IDs after expanding the combined `d20_roll` and `d20_land` row. The queue describes 22 cues. The implementation and tests use the binding table's 21 names.
- The API shares C1's `SfxOptions` and uses the project's seeded RNG with separate timing and texture streams. Every one-shot is finite and every source stops within the exported bound. The 4 s Town bed and 1 s reel use finite periodic buffers. Repeat a loop by scheduling at the returned duration with the same seed, pitch and volume.
- The audition page groups the cues and offers rarity, seed, volume, 3-cycle previews, Tap reference and Stop audio. Play starts from a user gesture. The engine and game sound settings are delegated to integration.
- The odometer accepts nominal 30 Hz even when the caller clock is quantized to 33/34 ms. Walking accommodates 4 Hz. Both streams stay within two simultaneous source voices in the schedule test. Star and chest cues layer with rarity, and the jackpot has the small, medium and large cue sizes specified in the brief.

## Evidence

- `npm exec tsc -- --noEmit` exits 0. The new Vitest file passes 53 tests. The combined run with C1 passes all 93 tests. The new tests cover exact simulated graph and buffer replay, seed variation, all sound tails and zero-volume allocation, bounded peak gain, rarity, quantized repeat rates and pitched loop seams.
- Independent Chromium 156.0.8078.79 OfflineAudioContext rendered all 21 cues at 44.1 and 48 kHz. Town K-weighted active RMS is −31.45 dB relative to the legacy 660 Hz tap at both rates. Same-seed join jumps are at most 0.0000032 FS for Town and 0.000070 FS for the reel.
- Odometer peaks at 0.100 FS (44.1 kHz) and 0.103 FS (48 kHz) at 30 Hz. Walk peaks at 0.103 and 0.110 FS at 4 Hz. Setting each transient's gain to zero immediately before scheduling eliminated a reset-to-unity startup click observed in OfflineAudioContext. Repeated browser PCM differed by less than 0.001 FS given rendering tolerances, while the mocked schedule and generated noise buffers are exact for the same seed.
- Verified the audition route in touch Chromium at 390 × 844 and 360 × 740. Cue buttons meet the 44 px height floor. All 21 buttons load, the controls switch rarity and seed, click playback reports durations, and the loop previews report 3 s and 12 s. Both Stop and the exact legacy Tap reference respond. The layout has no horizontal overflow and the console has no page errors.
- Physical phone listening remains a handoff check. Pay particular attention to the deliberately low street bed, the reel's repeated mechanical tone, and the rarest jackpot's overlapping coins on a small speaker.
