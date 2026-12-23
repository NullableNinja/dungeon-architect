// @ts-ignore -- Node built-in
import { readdirSync, readFileSync, appendFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import type { CompanyState } from '../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../src/v04/engine/save';
import { abandonRaid, chooseBuild, chooseMemo, choosePath, dismissOutcome, isSkillOffer, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../../src/v04/engine/raid';
import { claimIncome } from '../../src/v04/engine/dungeon';
import { addXp } from '../../src/v04/engine/actions';
import { createRng } from '../../src/engine/rng';
import { badNumbers, invariants } from './rex-helpers';

declare const process: { env: Record<string, string | undefined> };
const OUT = process.env.REX_OUT ?? '/tmp/rex-fuzz.out';
const out = (...a: unknown[]) => appendFileSync(OUT, JSON.stringify(a) + '\n');
const DIR = 'tests/fixtures/saves';
const WEIRD: unknown[] = [null, -1, -1e308, 1e308, 1e400 /* Infinity → null in JSON */, 0, 0.5, '12', '', 'NaN', true, [], {}, [1, 2], { a: 1 }, 2 ** 53 + 1, -0];

/** Walk the JSON and collect every path (arrays capped to the first 3 entries). */
function paths(v: unknown, p: (string | number)[] = [], acc: (string | number)[][] = []): (string | number)[][] {
  acc.push(p);
  if (Array.isArray(v)) v.slice(0, 3).forEach((x, i) => paths(x, [...p, i], acc));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) paths(x, [...p, k], acc);
  return acc;
}
function setAt(root: any, p: (string | number)[], value: unknown, del = false) {
  let o = root; for (const k of p.slice(0, -1)) o = o[k];
  const last = p.at(-1)!; if (del) { if (Array.isArray(o)) o.splice(Number(last), 1); else delete o[last]; } else o[last] = value;
}
/** Play the loaded company forward a little: finish or start a raid, collect supervisors. Throws on an engine crash. */
function exercise(c: CompanyState): CompanyState {
  for (const d of c.dungeons) if (d.manager) c = claimIncome(c, d.n, Date.now(), addXp);
  if (c.lastOutcome) c = dismissOutcome(c);
  if (!c.raid) { const n = c.dungeons.filter(d => !d.cleared).at(-1)?.n ?? c.dungeons.at(-1)!.n; try { c = startRaid(c, n); } catch (e) { if (!/Nobody is stationed/.test((e as Error).message)) throw e; return c; } }
  for (let guard = 0; guard < 400 && c.raid; guard++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer!.find(isSkillOffer) ?? r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
    else throw new Error(`unknown stage ${r.stage}`);
  }
  if (c.raid) throw new Error(`raid did not finish in 400 steps (stage ${c.raid.stage}, turn ${c.raid.turn})`);
  return c;
}

describe.skipIf(!process.env.REX_PROBES || !!process.env.REX_F2)('Rex save fuzz', () => {
  it('F1 single-field mutations of every golden save', () => {
    const files = (readdirSync(DIR) as string[]).filter(f => f.endsWith('.json'));
    const rng = createRng('rex-fuzz', 'f1');
    let tried = 0, refused = 0, crashed = 0, badAfter = 0, index = 0;
    const startAt = Number(process.env.REX_START ?? 0);
    const crashes = new Map<string, string>(), refusals = new Map<string, number>(), bads = new Map<string, string>();
    for (const f of files) {
      const text = readFileSync(`${DIR}/${f}`, 'utf8');
      const all = paths(JSON.parse(text)).filter(p => p.length > 2); // inside company
      for (let k = 0; k < Number(process.env.REX_FUZZ_N ?? 300); k++) {
        const p = all[Math.floor(rng.nextFloat() * all.length)]!;
        const env = JSON.parse(text); const del = rng.nextFloat() < 0.15;
        const w = WEIRD[Math.floor(rng.nextFloat() * WEIRD.length)];
        setAt(env, p, w, del);
        const mutated = JSON.stringify(env);
        if (index++ < startAt) continue;
        tried++;
        const key = `${p.slice(1).map(x => (typeof x === 'number' ? '#' : x)).join('.')}=${del ? '<del>' : JSON.stringify(w)}`;
        let c: CompanyState;
        const t0 = Date.now();
        appendFileSync(OUT + '.trace', `${index - 1} ${f} ${key}\n`);
        try { c = decodeSave(mutated); } catch (e) { refused++; const m = `${(e as Error).message}`; refusals.set(`${m} <- ${key.split('=')[0]}`, (refusals.get(`${m} <- ${key.split('=')[0]}`) ?? 0) + 1); continue; }
        try {
          const played = exercise(c);
          const bad = invariants(played);
          const again = decodeSave(encodeSave(played)); void again;
          if (Date.now() - t0 > 2000) out('SLOW', f, key, Date.now() - t0);
          if (bad.length) { badAfter++; out('BAD', index - 1, f, key, bad.slice(0, 3)); if (bads.size < 40) bads.set(`${f}:${key}`, bad.slice(0, 3).join('; ')); }
        } catch (e) { crashed++; const m = (e as Error).message; out('CRASH', index - 1, f, key, m, (e as Error).stack?.split('\n')[1]?.trim()); if (crashes.size < 60 && ![...crashes.values()].includes(m)) crashes.set(`${f}:${key}`, `${m} @ ${(e as Error).stack?.split('\n')[1]?.trim()}`); }
      }
    }
    out('F1', { startAt, tried, refused, crashed, badAfter });
    out('F1 crashes', [...crashes]);
    out('F1 bad', [...bads]);
    out('F1 refusals', [...refusals].sort((a, b) => b[1] - a[1]).slice(0, 40));
  }, 1_800_000);
});

describe.skipIf(!process.env.REX_PROBES || !process.env.REX_F2)('Rex save fuzz F2', () => {
  it('F2 every numeric field set to an extreme (1e15, -5, 0.5): loops, hangs, crashes', () => {
    const files = ['20h.json', 'raid-battle.json', 'state-division.json', 'state-temps.json', 'state-item-audit.json', 'state-buyout.json'];
    const startAt = Number(process.env.REX_START ?? 0);
    let index = 0, tried = 0, crashed = 0, refused = 0;
    for (const f of files) {
      const text = readFileSync(`${DIR}/${f}`, 'utf8');
      const env0 = JSON.parse(text);
      const numeric = paths(env0).filter(p => p.length > 2 && typeof p.reduce((o: any, k) => o?.[k], env0) === 'number');
      for (const p of numeric) for (const w of [1e15, -5, 0.5]) {
        if (index++ < startAt) continue;
        const env = JSON.parse(text); setAt(env, p, w); tried++;
        const key = `${p.slice(1).map(x => (typeof x === 'number' ? '#' : x)).join('.')}=${w}`;
        appendFileSync(OUT + '.trace', `${index - 1} ${f} ${key}\n`);
        const t0 = Date.now();
        let c: CompanyState;
        try { c = decodeSave(JSON.stringify(env)); } catch { refused++; continue; }
        try {
          const played = exercise(c);
          decodeSave(encodeSave(played));
          const bad = badNumbers(played);
          if (bad.length) out('F2 BAD', index - 1, f, key, bad.slice(0, 3));
          if (Date.now() - t0 > 1500) out('F2 SLOW', index - 1, f, key, Date.now() - t0);
        } catch (e) { crashed++; out('F2 CRASH', index - 1, f, key, (e as Error).message, (e as Error).stack?.split('\n')[1]?.trim()); }
      }
    }
    out('F2', { startAt, tried, crashed, refused });
  }, 3_000_000);
});
