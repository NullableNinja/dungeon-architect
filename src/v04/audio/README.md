# Paper sound cues

`paperSfx.ts` supplies eighteen synthesized cues for the reward reveals, dice and board events. Each call schedules into a supplied Web Audio context and output. A seed controls timing variations and noise. All durations returned by the scheduler are in seconds. A zero-volume cue returns the same timing while creating no audio nodes.

Use the game's existing Sound setting to decide whether to call the scheduler. Keep the last play time for each cue at the call site and use `SFX_MIN_GAP_MS` for rapid repeats such as coin and XP count-ups. Resume the AudioContext on a user gesture before scheduling. Rarity changes the chest opening, seal crack and foil flash. Pitch is adjustable by up to an octave in either direction.

## Audition

Run `npm run dev` and open [the audition page](http://localhost:5173/tools/sfx-audition.html). Pick a rarity, then select a cue. The first cue starts the context from a click or keyboard activation.

## Listening checks

Tune the foil and alarm tails against speech or music if those play together. Check the wooden dice ticks and quiet campfire crackle on a small phone speaker. Verify the first tap starts playback on a physical iOS device and that the Settings toggle and caller throttling work after integration.

## In the game

Since the v1 juice pass (change 20261224-claude-v1-juice-001) every cue plays through `play()` in `src/v04/ui/sound.ts`, which applies the Sound setting and the `SFX_MIN_GAP_MS` gap. The dice tumble, board landings, the shared reward reveal, the unlock memo, Collect, the statement stingers, the Grand Opening, the hire polaroid and the champion intro use them.
