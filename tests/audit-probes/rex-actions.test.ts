// @ts-ignore -- Node built-in
import { readFileSync, appendFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import type { CompanyState } from '../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../src/v04/engine/save';
import { abandonRaid, chooseBuild, chooseMemo, choosePath, dismissOutcome, isSkillOffer, nudgeChoices, pickOffer, resolveRaidBattle, rollDie, startRaid, memoChoices } from '../../src/v04/engine/raid';
import { claimIncome, hireManager, levelUpManager, postsOf, station, unstation, upgradeTile, addTrap, hireTemps, dismissTemps } from '../../src/v04/engine/dungeon';
import { addXp, equip, hire, levelItem, mergeItems, sellItem, toggleLock, buyAttribute, promote } from '../../src/v04/engine/actions';
import { promoteMonster, promoteDonors } from '../../src/v04/engine/roster';
import { salvageItem, reforgeItem } from '../../src/v04/engine/forge';
import { CHESTS, openChest } from '../../src/v04/engine/treasury';
import { buyTalent } from '../../src/v04/engine/talents';
import { withStaffBanking, relocateTeam, staffAll, autoContinuePrep } from '../../src/v04/engine/staffing';
import { autoRemodel } from '../../src/v04/engine/remodel';
import { investorBuyout } from '../../src/v04/engine/buyout';
import { switchDivision } from '../../src/v04/engine/divisions';
import { collectAll } from '../../src/v04/engine/away';
import { CONTENT05 } from '../../src/v04/engine/content05';
import { createRng } from '../../src/engine/rng';
import { invariants } from './rex-helpers';

declare const process: { env: Record<string, string | undefined> };
const out = (...a: unknown[]) => appendFileSync(process.env.REX_OUT ?? '/tmp/rex-actions.out', JSON.stringify(a) + '\n');
const H = 3_600_000;

describe.skipIf(!process.env.REX_PROBES)('Rex action fuzz', () => {
  it('A1 random interleaving of every player action with raid steps', () => {
    const errors = new Map<string, number>(), internal = new Map<string, string>(), bad = new Map<string, string>();
    let raids = 0, steps = 0, stuckRaids = 0;
    for (const file of ['8h.json', '20h.json', 'state-division.json', 'state-temps.json', '3h.json']) {
      const rng = createRng(`rex-act:${file}`, 'a1');
      const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rng.nextFloat() * xs.length)]!;
      let c = decodeSave(readFileSync(`tests/fixtures/saves/${file}`, 'utf8'));
      let now = Date.now();
      const actions: [string, (c: CompanyState) => CompanyState, number][] = [
        ['abandon', x => abandonRaid(x), 0.01],
        ['station', x => { const d = pick(x.dungeons); const post = pick(postsOf(d)); const m = pick(x.monsters); return station(x, d.n, post, [m.uid]); }, 0.05],
        ['emptyPost', x => { const d = x.raid ? x.dungeons.find(dd => dd.n === x.raid!.dungeon)! : pick(x.dungeons); return station(x, d.n, pick(postsOf(d)), []); }, 0.03],
        ['unstation', x => unstation(x, pick(x.monsters).uid), 0.04],
        ['promoteMonster', x => { const m = pick(x.monsters); return promoteMonster(x, m.uid, promoteDonors(x, m.uid).slice(0, 2).map(d => d.uid)); }, 0.03],
        ['sell', x => sellItem(x, (pick(x.inventory) ?? { uid: 'none' }).uid), 0.03],
        ['salvage', x => salvageItem(x, (pick(x.inventory) ?? { uid: 'none' }).uid), 0.02],
        ['equip', x => equip(x, pick(x.monsters).uid, (pick(x.inventory) ?? { uid: 'none' }).uid), 0.04],
        ['merge', x => mergeItems(x, (pick(x.inventory) ?? { uid: 'none' }).uid), 0.02],
        ['levelItem', x => levelItem(x, (pick(x.inventory) ?? { uid: 'none' }).uid), 0.02],
        ['reforge', x => reforgeItem(x, (pick(x.inventory) ?? { uid: 'none' }).uid), 0.01],
        ['lock', x => toggleLock(x, (pick(x.inventory) ?? { uid: 'none' }).uid), 0.01],
        ['hire', x => hire(x, Math.floor(rng.nextFloat() * 3)), 0.02],
        ['temps', x => hireTemps(x, pick(x.dungeons).n), 0.02],
        ['dismissTemps', x => dismissTemps(x, pick(x.dungeons).n), 0.01],
        ['upgradeTile', x => { const d = pick(x.dungeons); return upgradeTile(x, d.n, Math.floor(rng.nextFloat() * d.tiles.length)); }, 0.03],
        ['addTrap', x => { const d = pick(x.dungeons); return addTrap(x, d.n, Math.floor(rng.nextFloat() * d.tiles.length), 'spikes'); }, 0.01],
        ['collect', x => claimIncome(x, pick(x.dungeons).n, now, addXp), 0.03],
        ['collectAll', x => collectAll(x, now), 0.02],
        ['levelUpManager', x => levelUpManager(claimIncome(x, pick(x.dungeons).n, now, addXp), pick(x.dungeons).n), 0.02],
        ['hireManager', x => hireManager(x, pick(x.dungeons).n, now), 0.01],
        ['chest', x => openChest(x, pick(CHESTS.map(ch => ch.id)) as never).company, 0.01],
        ['talent', x => buyTalent(x, pick(['operations', 'hr', 'finance', 'rnd'] as const)), 0.01],
        ['attribute', x => buyAttribute(x, pick(['might', 'grit', 'hustle', 'luck', 'sorcery'] as const)), 0.01],
        ['promote', x => promote(x), 0.01],
        ['relocate', x => relocateTeam(x, pick(x.dungeons).n, pick(x.dungeons).n, now), 0.01],
        ['staffAll', x => staffAll(x).company, 0.01],
        ['remodelOther', x => { const d = pick(x.dungeons); return autoRemodel(x, d.n, now); }, 0.01],
        ['buyoutDuringRaid', x => investorBuyout(x, now), 0.005],
        ['divisionDuringRaid', x => switchDivision(x, pick(['hq', 'postal', 'kitchen', 'laundry'] as never[]), now), 0.005],
        ['clockJump', x => { now += pick([-48 * H, -1 * H, 2 * H, 13 * H, 400 * 24 * H]); return x; }, 0.01],
        ['startRaidAgain', x => startRaid(x, pick(x.dungeons).n), 0.01],
      ];
      for (let r = 0; r < Number(process.env.REX_RAIDS ?? 60); r++) {
        if (c.lastOutcome) c = dismissOutcome(c);
        if (!c.raid) {
          const n = pick(c.dungeons).n;
          try { c = startRaid(autoContinuePrep(c, n), n); } catch (e) { errors.set(`start: ${(e as Error).message}`, (errors.get(`start: ${(e as Error).message}`) ?? 0) + 1); continue; }
          raids++;
        }
        let guard = 0;
        while (c.raid && guard++ < 800) {
          steps++;
          const roll = rng.nextFloat();
          let acc = 0, chosen: [string, (c: CompanyState) => CompanyState] | null = null;
          for (const [name, fn, p] of actions) { acc += p; if (roll < acc) { chosen = [name, fn]; break; } }
          const [name, fn] = chosen ?? ['step', (x: CompanyState) => {
            const s = x.raid!;
            if (s.stage === 'roll') return rollDie(x, nudgeChoices(x).length && rng.nextFloat() < 0.5 ? pick(nudgeChoices(x)) : 0);
            if (s.stage === 'battle') return resolveRaidBattle(x);
            if (s.stage === 'pick') return pickOffer(x, pick(s.offer!));
            if (s.stage === 'build') return chooseBuild(x, Math.floor(rng.nextFloat() * s.build!.length));
            if (s.stage === 'memo') { const memo = CONTENT05.memos.find(m => m.id === s.memo)!; return chooseMemo(x, Math.floor(rng.nextFloat() * memoChoices(s, memo).length)); }
            return choosePath(x, pick(s.fork!.options));
          }];
          try {
            const next = withStaffBanking(c, fn, now);
            const v = invariants(next);
            if (v.length && bad.size < 30) bad.set(`${file}:${name}`, v.slice(0, 3).join('; '));
            c = next;
          } catch (e) {
            const m = (e as Error).message;
            const k = `${name}: ${m.replace(/\d[\d,.]*/g, '#')}`;
            errors.set(k, (errors.get(k) ?? 0) + 1);
            if (e instanceof TypeError || e instanceof RangeError || /undefined|null|NaN|not a function|Cannot read/.test(m)) internal.set(k, `${file} ${(e as Error).stack?.split('\n').slice(0, 3).join(' | ')}`);
          }
        }
        if (c.raid) { stuckRaids++; out('A1 STUCK RAID', file, c.raid.stage, c.raid.turn); c = abandonRaid(c); }
      }
      try { decodeSave(encodeSave(c)); } catch (e) { out('A1 SAVE BROKEN', file, (e as Error).message); }
    }
    out('A1', { raids, steps, stuckRaids });
    out('A1 internal errors', [...internal]);
    out('A1 invariant breaks', [...bad]);
    out('A1 refusals', [...errors].sort((a, b) => b[1] - a[1]).slice(0, 60));
  }, 2_400_000);
});
