// v0.22 save gate (doc 65 B4, docs/audits/2026-12-25-v022-qa-rex.md): a fuzzer aimed at the save fields added since
// v0.10.8 — the Site Visit in progress, the department (Intelligence Division, Field Agents, Field Kit, briefs), board
// shapes, themes, supervisors and Directors — on the v022-* golden saves. Each mutation is decoded, then played on:
// the visit runs to its Field Report and is filed, another visit is started and filed, Intel is spent, a raid is run.
// Reported: refusals, crashes, hangs (a visit that never ends), bad numbers, a repair that is not idempotent, and
// progress lost outside the mutated field (the whole visit or department dropped for one bad value).
// Run: V022_PROBES=1 V022_OUT=/tmp/v022-fuzz.out npx vitest run tests/audit-probes/v022-save-fuzz.test.ts
// @ts-ignore -- Node built-in
import { appendFileSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../src/v04/engine/save';
import { abandonRaid, chooseBuild, chooseMemo, choosePath, dismissOutcome, isSkillOffer, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../../src/v04/engine/raid';
import { autoStep, fileReport, reportOf, startAgentVisit, startBlock, startVisit } from '../../src/v04/engine/siteVisit';
import { autoEquip, rosterOf } from '../../src/v04/engine/siteVisitAgents';
import { BRANCH_IDS, briefsAt, buyBlock, buyNode, nextNode } from '../../src/v04/engine/siteVisitMeta';
import { deptAt } from '../../src/v04/engine/siteVisitSave';
import { createRng } from '../../src/engine/rng';
import { badNumbers, invariants } from './rex-helpers';

declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.V022_PROBES;
const OUT = process.env.V022_OUT ?? '/tmp/v022-fuzz.out';
const out = (...a: unknown[]) => appendFileSync(OUT, JSON.stringify(a) + '\n');
const DIR = 'tests/fixtures/saves';
const WEIRD: unknown[] = [null, -1, -1e308, 1e308, 0, 0.5, '12', '', 'NaN', true, [], {}, [1, 2], { a: 1 }, 2 ** 53 + 1, -0, 'x'.repeat(5000)];
const NOW = 400 * 3_600_000;

function paths(v: unknown, p: (string | number)[] = [], acc: (string | number)[][] = []): (string | number)[][] {
  acc.push(p);
  if (Array.isArray(v)) v.slice(0, 4).forEach((x, i) => paths(x, [...p, i], acc));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) paths(x, [...p, k], acc);
  return acc;
}
function setAt(root: any, p: (string | number)[], value: unknown, del = false) {
  let o = root; for (const k of p.slice(0, -1)) o = o[k];
  const last = p.at(-1)!; if (del) { if (Array.isArray(o)) o.splice(Number(last), 1); else delete o[last]; } else o[last] = value;
}
/** The areas this fuzzer aims at (inside `company`). */
const TARGET = (p: (string | number)[]) => p[1] === 'siteVisit' || p[1] === 'siteVisits' || p[1] === 'directors' || p[1] === 'nemesis'
  || (p[1] === 'dungeons' && ['shape', 'theme', 'manager', 'director', 'chords', 'tiles', 'stances'].includes(String(p[3])))
  || (p[1] === 'raid' && p.length > 2) || (p[1] === 'lastOutcome' && p.length > 2);

function visitToEnd(c: CompanyState, where: string): CompanyState {
  let guard = 0;
  for (; guard < 20_000 && c.siteVisit && c.siteVisit.stage !== 'over'; guard++) c = autoStep(c);
  if (c.siteVisit && c.siteVisit.stage !== 'over') throw new Error(`HANG: visit not over after 20000 Auto steps (${where}, day ${c.siteVisit.day}, stage ${c.siteVisit.stage})`);
  if (c.siteVisit) { reportOf(c, NOW); c = fileReport(c, NOW); }
  return c;
}
function raidToEnd(c: CompanyState): CompanyState {
  if (c.lastOutcome) c = dismissOutcome(c);
  if (!c.raid) return c;
  for (let guard = 0; guard < 600 && c.raid; guard++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer!.find(isSkillOffer) ?? r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
    else throw new Error(`unknown raid stage ${r.stage}`);
  }
  if (c.raid) throw new Error(`HANG: raid did not finish in 600 steps (stage ${c.raid.stage})`);
  return c;
}
/** Play the loaded company on: the raid, the visit to its report, the Division, one more visit, a fresh raid. */
export function exercise(c0: CompanyState): CompanyState {
  let c = raidToEnd(c0);
  c = visitToEnd(c, 'loaded');
  const d = deptAt(c, NOW);
  briefsAt(c, d, NOW);
  for (let k = 0; k < 6; k++) { const node = BRANCH_IDS.map(b => nextNode(c.siteVisits, b)).find(x => x && !buyBlock(c, x.id, NOW)); if (!node) break; c = buyNode(c, node.id, NOW); }
  if (!startBlock(c)) {
    const roster = rosterOf(deptAt(c, NOW));
    c = roster.length ? startAgentVisit(autoEquip(c, roster[0]!.card, NOW), roster[0]!.card, NOW) : startVisit(c, 0, NOW);
    c = visitToEnd(c, 'fresh');
  }
  const n = c.dungeons.filter(x => !x.cleared).at(-1)?.n ?? c.dungeons.at(-1)!.n;
  try { c = startRaid(c, n); } catch (e) { if (!/Nobody is stationed|already/.test((e as Error).message)) throw e; }
  if (c.raid && c.raid.stage === 'roll') c = abandonRaid(c);
  return c;
}
const core = (c: CompanyState) => JSON.stringify([c.gold, c.souls, c.monsters.length, c.inventory.length, c.dungeons.length, c.directors?.length]);

describe.skipIf(!ON)('v0.22 save fuzz (the Site Visit, the department, shapes, Lords)', () => {
  it('Z1 single-field mutations of the v022 golden saves, aimed at the new fields', () => {
    const files = (readdirSync(DIR) as string[]).filter(f => f.startsWith('v022-') && f.endsWith('.json')).sort();
    expect(files.length).toBeGreaterThan(8);
    const rng = createRng('v022-fuzz', 'z1');
    const N = Number(process.env.V022_FUZZ_N ?? 250);
    let tried = 0, refused = 0, crashed = 0, hangs = 0, bad = 0, unstable = 0, lostCore = 0, visitDropped = 0, deptDropped = 0, slow = 0;
    const tally = new Map<string, number>();
    const note = (kind: string, key: string) => tally.set(`${kind} ${key}`, (tally.get(`${kind} ${key}`) ?? 0) + 1);
    for (const f of files) {
      const text = readFileSync(`${DIR}/${f}`, 'utf8');
      const base = decodeSave(text);
      const all = paths(JSON.parse(text)).filter(p => p.length > 2 && TARGET(p));
      for (let k = 0; k < N; k++) {
        const p = all[Math.floor(rng.nextFloat() * all.length)]!;
        const env = JSON.parse(text); const del = rng.nextFloat() < 0.15;
        const w = WEIRD[Math.floor(rng.nextFloat() * WEIRD.length)];
        setAt(env, p, w, del);
        tried++;
        const key = `${p.slice(1).map(x => (typeof x === 'number' ? '#' : x)).join('.')}=${del ? '<del>' : JSON.stringify(w)?.slice(0, 12)}`;
        const generic = key.split('=')[0]!;
        let c: CompanyState;
        const t0 = Date.now();
        try { c = decodeSave(JSON.stringify(env)); } catch (e) { refused++; note('REFUSED', `${(e as Error).message} <- ${generic}`); out('REFUSED', f, key, (e as Error).message); continue; }
        if (core(c) !== core(base)) { lostCore++; note('CORE', generic); out('CORE', f, key, core(base), core(c)); }
        if (base.siteVisit && !c.siteVisit && p[1] === 'siteVisit' && p.length > 3) { visitDropped++; note('VISIT_DROPPED', generic); out('VISIT_DROPPED', f, key); }
        if (base.siteVisits && !c.siteVisits && !(p[1] === 'siteVisits' && p.length === 2)) { deptDropped++; note('DEPT_DROPPED', generic); out('DEPT_DROPPED', f, key); }
        try {
          const again = decodeSave(encodeSave(c));
          if (JSON.stringify(again) !== JSON.stringify(c)) { unstable++; note('UNSTABLE', generic); out('UNSTABLE', f, key); }
          const played = exercise(c);
          decodeSave(encodeSave(played));
          const bads = [...invariants(played), ...badNumbers(played.siteVisits ?? {}, '$.siteVisits')];
          if (bads.length) { bad++; note('BAD', generic); out('BAD', f, key, bads.slice(0, 3)); }
        } catch (e) {
          const m = (e as Error).message;
          if (m.startsWith('HANG')) { hangs++; note('HANG', generic); } else { crashed++; note('CRASH', `${m.slice(0, 80)} <- ${generic}`); }
          out('CRASH', f, key, m, (e as Error).stack?.split('\n')[1]?.trim());
        }
        if (Date.now() - t0 > 3000) { slow++; out('SLOW', f, key, Date.now() - t0); }
      }
    }
    const summary = { files: files.length, tried, refused, crashed, hangs, bad, unstable, lostCore, visitDropped, deptDropped, slow };
    out('Z1', summary);
    out('Z1 tally', [...tally].sort((a, b) => b[1] - a[1]).slice(0, 80));
    console.log(JSON.stringify(summary));
  }, 3_000_000);
});
