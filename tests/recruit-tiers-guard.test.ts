// v1.0 Q2: guards on S3's recruit tiers (Tommy's Mixer model, doc 43; behind `recruitTiers`, on in preview, off live).
// Asked by S3 at the lead's request (2026-12-27):
//  1. turnover stays healthy;
//  2. merge fuel (cheap commons and uncommons) doesn't break the legendary-by-merge pace.
// Bands signed off by the lead (2026-12-27; Tommy wants "high volume, loads of turnover" at the bottom): the realistic
// 40 h player (marcus `drive`), 8 seeds, with the switch on against off on the same seeds:
//  - hires per active hour 1.0–2.5× off; monsters consumed by merges per hour ≥ 1.0× off; the longest "want to hire,
//    cannot pay" stretch ≤ 1.25× off; desks filled at 8 h and at the end ≥ off − 5 points;
//  - the first merge-made legendary 0.75–1.5× off's median hour; merge-made legendaries at 40 h ≤ 1.5× off.
// S3's table (src/v04/engine/recruitTiers.ts) is loaded optionally, so this file collects before it lands in v1-build.
import { describe, it } from 'vitest';

interface Tiers { RECRUIT_TIERS: readonly unknown[]; tierQuote(c: unknown, i: number): unknown; hireTier(c: unknown, i: number): unknown }
const mod = Object.values(import.meta.glob('../src/v04/engine/recruitTiers.ts', { eager: true }))[0] as Partial<Tiers> | undefined;
const T: Tiers | null = mod?.RECRUIT_TIERS && mod.tierQuote && mod.hireTier ? mod as Tiers : null;

describe('recruit tiers (waiting on S3’s recruitTiers in v1-build and the sim hook; module ' + (T ? 'present' : 'absent') + ')', () => {
  it.todo('turnover: hires per active hour with tiers 1.0–2.5× off (8 seeds × 40 h, realistic player)');
  it.todo('turnover: monsters consumed by merges per hour ≥ 1.0× off; the longest want-to-hire-cannot-pay stretch ≤ 1.25× off');
  it.todo('turnover: desks filled at 8 h and at the end ≥ off − 5 points');
  it.todo('merge pace: the first merge-made legendary at 0.75–1.5× off’s median hour; merge-made legendaries at 40 h ≤ 1.5× off');
  it.todo('free trials (S3 9a09e003): a player who cycles 3 trials every raid (start → send home, never keep) is no more than 5% further (frontier depth at 40 h) than one who never starts a trial (band pending the lead)');
  it.todo('free trials: kept commons count as hires and as merge fuel in the turnover and legendary-pace guards above');
  it.todo('formula: every for-sale tier is priced ≥ today’s common hire × its gold multiplier; legendary, mythic and absurd are never for sale');
});
