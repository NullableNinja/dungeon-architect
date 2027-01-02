// H1 fh-h1-036 (M8, docs/99): the Guild and Expedition adapters carry statuses across their cuts. Every status a unit
// still has at a cut arrives with it in the next stretch (production's carried-in rule), and nothing else does.
import { describe, expect, it } from 'vitest';
import { carryAfter, statusesOf } from './carry';
import { guildCombat, heroMaxHp } from '../guild/combat';
import { ENDLESS } from '../guild/engine/content';
import { PRESETS } from '../guild/engine/content';
import { expeditionCombat, travelerMaxHp } from '../expedition/combat';
import type { Fighter } from '../guild/engine/types';
import type { BattleEvent } from '../v04/engine/battle';

type Ev = BattleEvent & { special?: string };
/** The cut points: where an adapter's own event (a rule ability or an ultimate) sits between two production stretches. */
function stretches(events: readonly Ev[], adapterSpecial: (e: Ev) => boolean): number[] {
  const out: number[] = [];
  for (let k = 1; k < events.length; k++) if (!adapterSpecial(events[k]!) && adapterSpecial(events[k - 1]!)) out.push(k);
  return out;
}
/** For each cut: what the units had just before, and the statuses that arrived right after it. */
function check(events: readonly Ev[], cuts: number[]) {
  let arrived = 0;
  for (const k of cuts) {
    if (!events.slice(k).some(e => e.kind === 'action')) continue; // the ability ended the fight: no next stretch
    const before = carryAfter(events.slice(0, k));
    const arrivals = events.slice(k).filter(e => e.kind === 'status' && /arrives with/.test(e.text));
    // The arrivals come at the start of the stretch, before its first action.
    const firstAction = events.slice(k).findIndex(e => e.kind === 'action');
    const head = firstAction < 0 ? arrivals : events.slice(k, k + firstAction).filter(e => e.kind === 'status' && /arrives with/.test(e.text));
    const expected = Object.keys(before).flatMap(id => (statusesOf(before, id) ?? []).map(s => `${id}:${s}`)).sort();
    expect(head.map(e => `${e.target}:${e.special}`).sort()).toEqual(expected);
    arrived += head.length;
  }
  return arrived;
}

describe('the Guild carries statuses across a rule ability', () => {
  const party = (): Fighter[] => (['knight', 'mage', 'rogue', 'cleric'] as const).map((c, i) => {
    const role = (['tank', 'caster', 'bruiser', 'support'] as const)[i]!, maxHp = heroMaxHp(c, 6);
    return { id: `h${i}`, classId: c, role, level: 6, maxHp, hp: maxHp, energy: 60, stance: 'balanced', rules: PRESETS.balanced.rules[role].map(r => ({ ...r })) };
  });
  // spider_hr poisons (production's `poison` special); a boss brings the caster's ultimate (a cut).
  const poisoners = [{ kind: 'spider_hr', level: 12, boss: true }, { kind: 'spider_hr', level: 12 }, { kind: 'ogre_bouncer', level: 12 }];
  it('every status active at a cut arrives in the next stretch, and only those; some fights carry one', () => {
    let carried = 0, cutsSeen = 0;
    for (let s = 0; s < 40; s++) {
      const f = guildCombat.fight(party(), s % 2 ? ENDLESS.foes(8 + (s % 5)) : poisoners, `carry-${s}`);
      const ev = f.stage.events as Ev[];
      const cuts = stretches(ev, e => !!(e as { tactic?: { index: number } }).tactic && (e.kind !== 'action'));
      cutsSeen += cuts.length;
      carried += check(ev, cuts);
    }
    expect(cutsSeen).toBeGreaterThan(0);
    expect(carried).toBeGreaterThan(0);
  }, 60_000);
});

describe('a cleanse now has something to clear', () => {
  it('a support whose rule cleanses a poisoned ally fires on a carried poison, and that ally carries nothing further', () => {
    const cleanser = [{ when: { t: 'allyHasStatus' as const, status: 'poison' }, target: 'statusAlly' as const, action: 'cleanse' as const }, { when: { t: 'always' as const }, target: 'frontEnemy' as const, action: 'attack' as const }];
    const party = (): Fighter[] => (['knight', 'mage', 'rogue', 'cleric'] as const).map((c, i) => {
      const role = (['tank', 'caster', 'bruiser', 'support'] as const)[i]!, maxHp = heroMaxHp(c, 6);
      return { id: `h${i}`, classId: c, role, level: 6, maxHp, hp: maxHp, energy: 60, stance: 'balanced', rules: role === 'support' ? cleanser : PRESETS.balanced.rules[role].map(r => ({ ...r })) };
    });
    const foes = [{ kind: 'spider_hr', level: 12 }, { kind: 'spider_hr', level: 12 }, { kind: 'ogre_bouncer', level: 12 }];
    let cleanses = 0;
    for (let s = 0; s < 30; s++) {
      const ev = guildCombat.fight(party(), foes, `cleanse-${s}`).stage.events as Ev[];
      for (let k = 0; k < ev.length; k++) {
        const e = ev[k]!;
        if (e.kind !== 'status' || e.special !== 'cleanse' || !e.target) continue;
        cleanses++;
        expect(carryAfter(ev.slice(0, k))[e.target]?.poison).toBeGreaterThan(0); // it was poisoned
        const next = ev.slice(k + 1), stop = next.findIndex(x => x.kind === 'action');
        expect(next.slice(0, stop < 0 ? next.length : stop).some(x => /arrives with/.test(x.text) && x.target === e.target)).toBe(false);
      }
    }
    expect(cleanses).toBeGreaterThan(0);
  }, 60_000);
});

describe('the Expedition carries statuses across an ultimate', () => {
  it('every status active at a cut arrives in the next stretch, and only those', () => {
    let carried = 0, cutsSeen = 0;
    for (const job of ['vanguard', 'duelist', 'stormcaller', 'warden']) for (let s = 0; s < 15; s++) {
      const base = { id: 'hero-1', classId: 'mage', job, level: 5, rank: 3 }, maxHp = travelerMaxHp(base, []);
      const f = expeditionCombat.fight({ ...base, maxHp, hp: maxHp, energy: 90 }, [{ kind: 'ogre_bouncer', level: 6 }, { kind: 'goblin_grunt', level: 6 }, { kind: 'slime_intern', level: 6 }], `carry-${job}-${s}`, [], 1);
      const ev = f.stage.events as Ev[];
      const cuts = stretches(ev, e => e.special === 'ultimate');
      cutsSeen += cuts.length;
      carried += check(ev, cuts);
    }
    expect(cutsSeen).toBeGreaterThan(0);
    expect(carried).toBeGreaterThanOrEqual(0);
  }, 60_000);
});
