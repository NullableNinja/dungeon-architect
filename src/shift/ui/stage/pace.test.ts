// S5 (Q3's M1 finding): invasions play in about 12 s at 1× and offer Finish once decided, over real seeded invasions.
import { describe, expect, it } from 'vitest';
import { groupBeats } from '../../../v04/ui/beats';
import { newProfile } from '../../engine/save';
import type { ShiftState } from '../../engine/types';
import { shiftCombat, shiftCombatPort, type StageBattle } from '../../combat';
import { crewFor } from '../roster';
import { apply, gameStep, startShift, type Action } from '../store';
import { HEAD_BEATS, INVASION_CAP_MS, foregoneAt, isBasicBeat, paceBeats, stageDelay, type PacedBeat } from './pace';
import { stageAt } from './BattleStage';

/** Every invasion the real combat fights over `n` seeded shifts (Auto, fixed choices). */
function invasions(n: number): StageBattle[] {
  const crew = crewFor(newProfile(), 'goblin_grunt', ['slime_intern', 'goblin_shaman']), out: StageBattle[] = [];
  for (let k = 0; k < n; k++) {
    let s: ShiftState = startShift(crew, `pace-${k}`);
    for (let i = 0; i < 3000 && s.phase.t !== 'report'; i++) {
      if (s.phase.t === 'battle' && s.phase.kind === 'invasion') out.push(shiftCombat.fight(s.crew.filter(c => !c.down), s.phase.enemies, s.phase.seed, s.mutations, s.trapCharges).stage);
      const a: Action = gameStep(s, true) ?? (s.phase.t === 'fork' ? { t: 'choose', branch: i % 2 } : { t: 'pick', option: 0 });
      s = apply(s, a, shiftCombatPort);
    }
  }
  return out;
}
const msAt1 = (beats: PacedBeat[]) => 450 + beats.length * stageDelay(1);
const FIGHTS = invasions(24);

describe('invasion pacing (playback only)', () => {
  it('speeds: 950 ms a beat at 1×, 475 at 2×, 238 at 4×', () => {
    expect([1, 2, 4].map(stageDelay)).toEqual([950, 475, 238]);
  });
  it('every real invasion plays in about 12 s at 1× (they ran up to 116 s), with every event and the same final HP', () => {
    expect(FIGHTS.length).toBeGreaterThan(40);
    const rawMs = FIGHTS.map(b => msAt1(groupBeats(b.events) as PacedBeat[]));
    expect(Math.max(...rawMs)).toBeGreaterThan(60_000); // the finding reproduces without pacing
    for (const b of FIGHTS) {
      const raw = groupBeats(b.events) as PacedBeat[], paced = paceBeats(raw, b.units.length, INVASION_CAP_MS);
      expect(msAt1(paced)).toBeLessThanOrEqual(INVASION_CAP_MS);
      expect(paced.flatMap(x => x.events)).toEqual(b.events); // nothing dropped or reordered
      expect(stageAt(b, paced.flatMap(x => x.events)).hp).toEqual(stageAt(b, b.events).hp);
    }
  });
  it('keeps the opening beat for beat, merges plain exchanges first, and leaves a short fight alone', () => {
    const long = FIGHTS.reduce((a, b) => (b.events.length > a.events.length ? b : a));
    const raw = groupBeats(long.events) as PacedBeat[], paced = paceBeats(raw, long.units.length, INVASION_CAP_MS);
    expect(paced.slice(0, HEAD_BEATS)).toEqual(raw.slice(0, HEAD_BEATS));
    expect(paced.slice(HEAD_BEATS).some(x => (x.summary ?? 0) > 1)).toBe(true);
    const short = raw.slice(0, 8);
    expect(paceBeats(short, long.units.length, INVASION_CAP_MS)).toBe(short);
    expect(isBasicBeat(raw[0]!)).toBe(false); // the start beat is never merged as a plain exchange
  });
  it('Finish: offered from the beat the loser is down to its last fighter (or worn out), never before the first blow', () => {
    for (const b of FIGHTS.slice(0, 12)) {
      const paced = paceBeats(groupBeats(b.events) as PacedBeat[], b.units.length, INVASION_CAP_MS);
      const at = foregoneAt(b, paced);
      expect(at).toBeGreaterThan(0);
      expect(at).toBeLessThanOrEqual(paced.length);
      if (at < paced.length) {
        const loser = b.winner === 'crew' ? 'enemy' : 'crew';
        const { hp } = stageAt(b, paced.slice(0, at).flatMap(x => x.events));
        const standing = b.units.filter((u, i) => u.side === loser && (hp[i] ?? 0) > 0).length;
        const share = b.units.reduce((n, u, i) => n + (u.side === loser ? Math.max(0, hp[i] ?? 0) : 0), 0) / b.units.reduce((n, u) => n + (u.side === loser ? u.maxHp : 0), 0);
        expect(standing <= 1 || share < 0.25).toBe(true);
      }
    }
  });
});
