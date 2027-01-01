/**
 * S5, M2 (the lead's build sheet): what each gift a traveler holds does to *this* traveler, read from the same code the
 * fight uses: stat gifts as before → after from the adapter's `travelerStats` (with and without the gift), run skills with
 * their merged cadence, level and reach from `giftMods`, battle rules in HP where a rule is a share of max HP.
 */
import { SKILLS } from '../../../v04/engine/skills';
import { skillText } from '../../../v04/engine/content05';
import type { SkillId } from '../../../v04/engine/types';
import { giftMods, travelerStats } from '../../combat';
import { JOBS, MASTERY } from '../../engine/content';
import { GIFTS, interactsWith, type GiftEffect } from '../../engine/gifts';
import { startingGifts } from '../../engine/trip';
import type { TravelerState } from '../../engine/types';
import { giftName } from './copy';

const STAT_LABEL: Record<string, string> = { hp: 'Max HP', atk: 'Attack', mag: 'Magic', def: 'Defence', res: 'Resistance', spd: 'Speed', crit: 'Crit', dodge: 'Dodge' };
const nth = (n: number) => (n === 1 ? 'every action' : `every ${n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`} action`);
const skillName = (id: string) => { try { return skillText(id as SkillId)?.name ?? id; } catch { return id.replace(/_/g, ' '); } };
const num = (v: number) => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1));

export interface BuildLine { id: string; name: string; lines: string[]; plays: string[]; starting: boolean }

/** One owned gift's effect on this traveler, line by line. */
export function giftLines(id: string, t: Pick<TravelerState, 'classId' | 'level' | 'job' | 'rank' | 'maxHp'>, gifts: readonly string[]): string[] {
  const g = GIFTS[id];
  if (!g) return [];
  const withIt = travelerStats(t, gifts), without = travelerStats(t, gifts.filter(x => x !== id));
  const skills = new Map((giftMods(gifts, 0).skills ?? []).map(s => [s.id as string, s]));
  const pctHp = (v: number) => Math.max(1, Math.round((t.maxHp * v) / 100));
  const one = (e: GiftEffect): string | null => {
    switch (e.t) {
      case 'stat': return `${STAT_LABEL[e.stat] ?? e.stat} ${num(without[e.stat])} → ${num(withIt[e.stat])}`;
      case 'skill': { const s = skills.get(e.id); const every = s?.every ?? SKILLS[e.id as SkillId]?.every ?? 3;
        return `${skillName(e.id)}: ${nth(every)}${e.offset !== undefined ? ' (from your first)' : ''}, level ${s?.level ?? e.level}${s?.all || SKILLS[e.id as SkillId]?.aoe ? ', every foe' : ''}`; }
      case 'skillUp': { const s = skills.get(e.id); const parts = [e.levels ? `+${e.levels} levels (now ${s?.level ?? '?'})` : '', e.all ? 'hits every foe' : '', e.crit ? 'always crits' : '',
          e.burnStacks ? `burn stacks ${e.burnStacks} deep` : '', e.every ? `${nth(e.every)}` : ''].filter(Boolean);
        return `${skillName(e.id)}: ${parts.join(', ')}`; }
      case 'mod': switch (e.mod) {
        case 'lifesteal': return `Heals ${e.value}% of the damage you deal`;
        case 'thorns': return `Attackers take ${e.value}% of their damage back`;
        case 'doubleStrike': return `${e.value}% chance to strike twice`;
        case 'shieldStart': return `Each battle opens behind a ${pctHp(e.value)} HP shield`;
        case 'executeBelow': return `Finishes any foe under ${e.value}% HP`;
        case 'frozenTakenPct': return `A frozen foe takes ${e.value}% more from every hit`;
        case 'poisonLeechPct': return `Each poison tick heals you ${pctHp(e.value)} HP`;
        case 'critBleedPct': return 'Every critical hit adds a bleed';
      } return null;
      case 'flag': return e.flag === 'ambush' ? 'You act first in every battle' : 'Your Retribution also shocks the attacker';
      case 'trip': return e.goldPct ? `+${e.goldPct}% Gold for the rest of the trip` : e.startEnergy ? `+${e.startEnergy} energy at the start of every battle` : null;
    }
  };
  return g.effects.map(one).filter((x): x is string => !!x);
}

/** The whole build: each owned gift with its lines, what it plays with, and whether the job started the trip with it. */
export function buildLines(t: TravelerState, gifts: readonly string[]): BuildLine[] {
  const start = startingGifts(t.job, t.rank);
  return gifts.map(id => ({ id, name: giftName(id), lines: giftLines(id, t, gifts), plays: interactsWith(id, gifts.filter(x => x !== id)).map(giftName), starting: start.includes(id) }));
}
/** The traveler's job line: its stat changes and the mastery bonus. */
export function jobLine(t: Pick<TravelerState, 'job' | 'rank'>): string {
  const st = Object.entries(JOBS[t.job]?.stats ?? {}).map(([k, v]) => `${STAT_LABEL[k] ?? k} ${k === 'crit' || k === 'dodge' ? `+${v}` : `+${v}%`}`);
  const rank = t.rank > 0 ? [`mastery rank ${t.rank}: core stats +${t.rank * MASTERY.statPctPerRank}%`] : [];
  return [...st, ...rank].join(' · ') || 'No job stat changes';
}
