// @ts-ignore
import { env } from 'node:process';
import { it } from 'vitest';
import { drive, POLICIES } from './marcus';
import type { CompanyState } from '../../src/v04/engine/company';
import { talentsOwned } from '../../src/v04/engine/talents';
it('probe', () => {
  const V = JSON.parse(env.PV ?? '{}');
  for (const [name, o] of Object.entries(V) as [string, any][]) for (const seed of ['pace-a', 'pace-b']) {
    let c: CompanyState | null = null;
    const r = drive(seed, { ...POLICIES[o.p]!.o, ...(o.rules ? { rules: { ...POLICIES[o.p]!.o.rules, ...o.rules } } : {}), branch: o.branch, activeHours: Number(env.PH ?? 11), onRaid: x => { c = x; } });
    const x = c! as CompanyState;
    const souls = r.hours.reduce((t, h) => t + (h.gold as any).x, 0);
    console.log(name, seed, JSON.stringify({ best: r.bestByHour.at(-1), sup: x.dungeons.filter(d => d.manager).map(d => `${d.n}:${d.manager!.level}`).join(' '), talents: talentsOwned(x), dirs: (x.directors ?? []).map(d => d.level).join('/'), mLvl: x.monsters.map(m => m.level).sort((a, b) => b - a).slice(0, 6).join('/'), items: x.inventory.length, gold: Math.round(x.gold), souls: Math.round(x.souls), win1012: (() => { let w = 0, n = 0; for (const h of r.hours.slice(8, 12)) { w += h.frontierWins; n += h.frontierRaids; } return `${w}/${n}`; })() }));
  }
}, 3_600_000);
