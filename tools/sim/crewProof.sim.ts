// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import type { CompanyState } from '../../src/v04/engine/company';
import { CONTENT05 } from '../../src/v04/engine/content05';
import { RAID } from '../../src/v04/engine/data05';
import { isSustainless } from '../../src/v04/engine/heroes';
import type { ClassId } from '../../src/v04/engine/types';
import { decodeSave, encodeSave } from '../../src/v04/engine/save';
import { REAL_PLAYER, simulatePacing } from '../../src/v04/engine/simulate';
import { crewHalf, crewX2, frontierOf, midFrontier, trial } from './balance';

/**
 * v1.0 readiness #11 (docs/44 §7): crew-proof parties. For each company (the realistic player's D8 mid-frontier and
 * 12 / 20 / 40 h companies), every generated party template is forced in turn at the company's frontier (the
 * template list is narrowed to that one entry, so the slot's own rng still rolls names, gear and personalities), and
 * `CREW_RAIDS` paired raids are played with the crew as it is, crew ×2 (shares +50) and crew levels halved.
 * "Move" is the larger of (×2 − base) and (base − halved): how far crew strength moves the raid.
 *   CREW_PROOF=1 [CREW_SEEDS=pace-a,...] [CREW_AGES=d8,h12,h20,h40] [CREW_RAIDS=24] [CREW_ONLY=ranger+mage,...|sustainless]
 *     [CREW_KNOBS=1,2.5,...] [CREW_OUT=tools/sim/out/crew] npx vitest run --config tools/sim/vitest.config.ts tools/sim/crewProof.sim.ts
 * CREW_KNOBS sweeps the sustainless rule's toughness multiplier (RAID.sustainlessToughness, set for the run and restored; 1 is the
 * rule off); without it the shipped value plays.
 * Companies are cached as save files in CREW_OUT (delete them after a rule change that moves the early game).
 */
const list = (raw: string | undefined, fallback: readonly string[]) => (raw ? raw.split(',').map(x => x.trim()).filter(Boolean) : [...fallback]);
const SEEDS = list(env.CREW_SEEDS, ['pace-a', 'pace-b', 'pace-c', 'pace-d']);
const AGES = list(env.CREW_AGES, ['d8', 'h12', 'h20']);
const RAIDS = Number(env.CREW_RAIDS ?? 24);
const OUT = env.CREW_OUT ?? 'tools/sim/out/crew';
const ONLY = env.CREW_ONLY && env.CREW_ONLY !== 'sustainless' ? new Set(list(env.CREW_ONLY, [])) : null;
const BARE_ONLY = env.CREW_ONLY === 'sustainless';
const KNOBS = list(env.CREW_KNOBS, ['']).map(k => (k ? Number(k) : null));

function company(seed: string, age: string): CompanyState | null {
  const file = `${OUT}/${seed}-${age}.json`;
  if (existsSync(file)) return decodeSave(readFileSync(file, 'utf8') as string);
  const c = age === 'd8' ? midFrontier(seed, 8, REAL_PLAYER) : simulatePacing(seed, Number(age.slice(1)), REAL_PLAYER).company;
  if (c) writeFileSync(file, encodeSave(c));
  return c;
}
const key = (classes: readonly string[]) => [...classes].sort().join('+');

it.skipIf(!env.CREW_PROOF)('crew-proof party templates', () => {
  mkdirSync(OUT, { recursive: true });
  const who = CONTENT05.parties.who;
  const all = [...who];
  const rows: { knob: string; seed: string; age: string; n: number; party: string; bare: boolean; base: number; x2: number; half: number; move: number }[] = [];
  const shipped = RAID.sustainlessToughness;
  try {
    for (const knob of KNOBS) for (const age of AGES) for (const seed of SEEDS) {
      RAID.sustainlessToughness = knob ?? shipped;
      const label = knob === null ? `shipped ${shipped}` : `x${knob}`;
      const c = company(seed, age);
      if (!c) continue;
      const n = frontierOf(c);
      // A mid slot of the dungeon (not its first story party or the champion), so a generated template plays.
      const slot: CompanyState = { ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, raidsWon: Math.max(1, Math.min(d.raidsWon, 3)) } : d)) };
      for (const template of all) {
        const party = key(template.classes);
        const bare = isSustainless(template.classes as ClassId[]);
        if ((ONLY && !ONLY.has(party)) || (BARE_ONLY && !bare)) continue;
        if (rows.some(r => r.knob === label && r.seed === seed && r.age === age && r.party === party)) continue;
        who.splice(0, who.length, template);
        const base = trial(slot, RAIDS, n), x2 = trial(slot, RAIDS, n, crewX2), half = trial(slot, RAIDS, n, crewHalf);
        rows.push({ knob: label, seed, age, n, party, bare, base, x2, half, move: Math.max(x2 - base, base - half) });
      }
      who.splice(0, who.length, ...all);
      writeFileSync(`${OUT}/rows.json`, `${JSON.stringify(rows, null, 0)}\n`);
    }
  } finally { who.splice(0, who.length, ...all); RAID.sustainlessToughness = shipped; }
  // Per template: mean base, ×2, halved and move over the companies; crew-proof = move under 15 points.
  const by = new Map<string, typeof rows>();
  for (const r of rows) by.set(`${r.knob} ${r.party}`, [...(by.get(`${r.knob} ${r.party}`) ?? []), r]);
  const mean = (xs: number[]) => Math.round((10 * xs.reduce((a, b) => a + b, 0)) / Math.max(1, xs.length)) / 10;
  const table = [...by.entries()].map(([party, rs]) => ({ party, bare: rs[0]!.bare, slots: rs.length, base: mean(rs.map(r => r.base)), x2: mean(rs.map(r => r.x2)), half: mean(rs.map(r => r.half)), move: mean(rs.map(r => r.move)), proof: rs.filter(r => r.move < 15).length }))
    .sort((a, b) => a.move - b.move);
  writeFileSync(`${OUT}/table.json`, `${JSON.stringify(table, null, 1)}\n`);
  for (const t of table) console.log(JSON.stringify(t));
  // Per knob: the sustainless templates' mean base / move and how many company slots stay crew-proof (move < 15).
  for (const label of [...new Set(rows.map(r => r.knob))]) {
    const rs = rows.filter(r => r.knob === label && r.bare), other = rows.filter(r => r.knob === label && !r.bare);
    console.log(`knob ${label}: sustainless slots ${rs.length}, base ${mean(rs.map(r => r.base))}, x2 ${mean(rs.map(r => r.x2))}, half ${mean(rs.map(r => r.half))}, move ${mean(rs.map(r => r.move))}, crew-proof ${rs.filter(r => r.move < 15).length}; others base ${mean(other.map(r => r.base))} move ${mean(other.map(r => r.move))}`);
  }
  expect(rows.length).toBeGreaterThan(0);
}, 14_400_000);
