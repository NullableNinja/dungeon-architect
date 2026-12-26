// Economy v2, option C guard suite (docs/70 §3.3 and §4, docs/78 Q2). Owner: Q2 (balance and replay).
// The guards run with the `econV2` switch ON, 8 seeds (pace-a … pace-h), under LONG_GUARDS=1. The current doc 44 guards
// (tests/v10-balance.test.ts, tests/pkgA-balance.test.ts) stay as they are and run with the switch OFF.
// The targets are being agreed with E1 (economy stream). Until E1's engine lands on claude/v1-build each guard is
// `it.todo`. A guard becomes live when its read-out exists. None of them is skipped or weakened.
import { describe, it } from 'vitest';

describe('economy v2 (option C) guards, switch on, 8 seeds, LONG_GUARDS', () => {
  // Curve (lead, 2026-12-26, Tommy's bands): D1 hundreds–thousands, ×100 to D2, ×100 to D3, ×1,000 a dungeon through D13
  // (D3 millions, D4 billions, D5 trillions, D13 ≈ 1e36), then ×10 a dungeon (D200 ≈ 1e223).
  it.todo('G1 magnitude: each of D1–D13 keeps its frontier income and its prices within magnitudeOf(n), and each dungeon past D13 sits ×10 above the last');
  it.todo('G2 soft wall on time: the next shared-curve level costs ≥ 30 min of Dn income within 20–60 min at the frontier, while Dn+1 pays ≥ 10×');
  it.todo('G3 Ready prompt: when "Ready for Dungeon N" first fires, the first 10 raids there win 55–80%, and the shown chance is within ±15 points');
  it.todo('G4 caps and grades: no source lifts monster level, gear level or rank past capsFor(frontier), or a grade past gradesFor(deepest)');
  it.todo('G5 finite: every booking, balance, price and hero stat is finite on fresh boards D1–D200 (D200 ≈ 1e223, under 1e300 finiteCap) and in every 40 h run');
  it.todo('G6 idle against continuous: idle depth at 40 h is 0.8–1.5× continuous; idle peak gold ≤ 1e4 × the continuous peak');
  it.todo('G7 investors: the 2× seller makes its first doubling sale by 12 h, worth ≥ +100%, on 8/8 seeds');
  it.todo('smoke band: frontier win 75–92% at 8–12 h, roaming and dedicated');
  it.todo('wall band: the never-seller wins 45–70% of frontier raids at 30–40 h; the seller ≤ 80%');
  it.todo('clears per hour at 30–40 h ≤ 1.2× the 8–12 h rate');
  it.todo('a maxed dungeon keeps levelling: power rises in every 30 min of play once every cap is hit');
});

describe('golden saves under economy v2', () => {
  it.todo('every tests/fixtures/saves fixture decodes, repairs, round-trips and finishes its raid with the switch on');
  it.todo('the battle replay fixture replays byte for byte with the switch on');
});
