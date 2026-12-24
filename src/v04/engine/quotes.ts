/**
 * v0.8 WP-08: real numbers on raid choices (designer brief: "cards say what they do"; memos in gold, never "%").
 * Pure functions over the company and raid state; the UI only prints them. They read the same constants and
 * formulas the raid applies, so a rule change (WP-01 campfire / vault) flows into the copy.
 */
import type { CompanyState } from './company';
import { RAID, TRAP_BASE, ticketGold, trapDamagePct } from './data05';
import { dungeonOf, tempsAt } from './dungeon';
import { DIRECTOR_AURA, hasAura } from './directors';
import { talentBonus } from './talents';
import { dungeonCareerPct, trapBonusPct } from './careers';
import { goldFind, type RaidState } from './raid';
import { monsterStats } from './stats';
import { CLASS_RESIST, SKILLS, STATUS, SKILL_MAX_LEVEL, skillLevelMult, type Element } from './skills';
import type { ClassId, MemoEffect, SkillId, TrapId } from './types';
import { RED_TAPE, redTapeTokens } from './redTape'; // v0.9 WP-02

// ---------- card shrine (stat cards count triple since v0.10 R-064: raid.ts shrineEffect) ----------
const pct = (x: number) => `${Math.round(x * 100)}%`;
/** What a skill does at `level` (the level it would reach), in numbers: "Every 3rd action · 1 hit × 88% ATK/MAG · freeze 33%". */
export function skillNumbers(id: SkillId, level: number): string {
  const spec = SKILLS[id], L = Math.max(1, Math.min(level, SKILL_MAX_LEVEL)), mult = skillLevelMult(L), evo = L >= SKILL_MAX_LEVEL;
  const every = spec.every === 2 ? 'Every 2nd action' : `Every ${spec.every}rd action`.replace('4rd', '4th').replace('6rd', '6th');
  const dot = (s: 'burn' | 'poison' | 'bleed') => `${s} ${STATUS[s].pctMaxHp}% max HP × ${STATUS[s].ticks} turns`;
  const parts: string[] = (() => {
    switch (id) {
      case 'throwing_stars': return [`${2 + L - 1} hits × ${pct(spec.scale * (evo ? 1.2 : 1))} ATK/MAG`, ...(evo ? ['each hit bleeds'] : [])];
      case 'fireball': return [`1 hit × ${pct(spec.scale * mult)} ATK/MAG`, dot('burn'), ...(evo ? [`splashes ${pct(spec.scale * mult * 0.4)} on the rest`] : [])];
      case 'chain_lightning': return [`${2 + L - 1} jumps × ${pct(spec.scale * mult)} ATK/MAG`, `shock: +${STATUS.shock.damageTakenPct}% damage taken`, ...(evo ? ['ignores defence'] : [])];
      case 'ice_shard': return [`1 hit × ${pct(spec.scale * mult)} ATK/MAG`, `freeze ${25 + 8 * (L - 1)}% (skips a turn)`, ...(evo ? ['Glacier: freezes the whole party once'] : [])];
      case 'poison_cloud': return [`poisons every hero (${STATUS.poison.ticks} turns)`, ...(evo ? ['stronger stacks'] : [])];
      case 'meteor': return [`hits every hero × ${pct(spec.scale * mult)} ATK/MAG`, ...(evo ? ['and freezes them'] : [])];
      case 'paper_cut': return [`${evo ? 7 : 4} hits × ${pct(spec.scale * mult)} ATK/MAG`, dot('bleed')];
      case 'arcane_memo': return [`1 hit × ${pct(spec.scale * mult)} ATK/MAG`, 'ignores 30% RES and resistances', ...(evo ? ['weakens 3 turns'] : [])];
    }
  })();
  return [every, ...parts].join(' · ');
}
export const ELEMENT_NAME: Record<Element, string> = { physical: 'physical', magic: 'magic', fire: 'fire', ice: 'ice', shock: 'shock', poison: 'poison' };
/** Heroes still standing who resist a skill's element: ["Mage −30%"]. Arcane Memo ignores resistances. */
export function skillResisted(r: RaidState, id: SkillId, className: (c: ClassId) => string): string[] {
  if (id === 'arcane_memo') return [];
  const el = SKILLS[id].element;
  return [...new Set(r.heroes.filter(h => h.hp > 0 && (CLASS_RESIST[h.classId][el] ?? 0) > 0).map(h => `${className(h.classId)} −${CLASS_RESIST[h.classId][el]}%`))];
}
/** The live party's resistances, one line per class: "Knight: physical −15%". */
export function partyResists(r: RaidState, className: (c: ClassId) => string): string[] {
  return [...new Set(r.heroes.filter(h => h.hp > 0).map(h => {
    const res = Object.entries(CLASS_RESIST[h.classId]) as [Element, number][];
    return `${className(h.classId)}: ${res.length ? res.map(([el, v]) => `${ELEMENT_NAME[el]} −${v}%`).join(', ') : 'no resistances'}`;
  }))];
}

// ---------- landing tiles (fork buttons) ----------
const alive = (r: RaidState) => r.heroes.filter(h => h.hp > 0);
const avgMaxHp = (r: RaidState) => { const a = alive(r); return a.length ? a.reduce((t, h) => t + h.maxHp, 0) / a.length : 0; };
/** Trap damage in percent of max HP, as `land` computes it. */
export function trapPct(c: CompanyState, n: number, trap: TrapId, level: number): number {
  const d = dungeonOf(c, n);
  return trapDamagePct(trap, level) * talentBonus(c).trapDamageMult * (hasAura(c, d, 'trap_damage') ? 1 + DIRECTOR_AURA.trapPct / 100 : 1) * (1 + trapBonusPct(c, d) / 100);
}
/** The effect of landing on `tile`, in numbers ("−62 HP each, burn", "+25% HP", "−37 gold into their sack"); '' when nothing happens. */
export function landingQuote(c: CompanyState, r: RaidState, tile: number): string {
  const d = dungeonOf(c, r.dungeon), t = d.tiles[tile];
  if (!t) return '';
  switch (t.kind) {
    case 'trap': {
      const trap = t.trap ?? 'spikes', status = TRAP_BASE[trap].status;
      const hp = Math.max(1, Math.round(avgMaxHp(r) * trapPct(c, r.dungeon, trap, t.level) / 100));
      return `−${hp} HP each${status ? `, ${status}` : ''}${trap === 'net' ? ', loses a turn' : ''}`;
    }
    case 'minion_room': {
      const staff = (d.rooms[String(tile)] ?? []).filter(uid => (r.monsterHp[uid] ?? 1) > 0).length + tempsAt(d, { kind: 'room', tile }, c);
      return staff ? `${staff} of your crew fight · outcome uncertain` : 'empty room';
    }
    case 'campfire': {
      if (r.burnt?.includes(tile)) return ''; // v0.8 WP-01 Burn-out: cold ashes do nothing
      const heal = alive(r).reduce((total, hero) => total + Math.min(hero.maxHp - hero.hp, Math.round(hero.maxHp * RAID.campfireHealPct / 100)), 0);
      const revives = RAID.campfireRevivePct > 0 && r.heroes.some(hero => hero.hp <= 0);
      if (heal === 0) return revives ? `revives 1 hero at ${RAID.campfireRevivePct}% HP` : 'no healing at full HP';
      return `heroes recover ${heal} HP total${revives ? `, revives 1 at ${RAID.campfireRevivePct}%` : ''}`;
    }
    case 'vault': {
      const grab = Math.round(r.pot * RAID.vaultGrabPct / 100 * (1 - dungeonCareerPct(c, d, 'vault_guard') / 100));
      return `−${grab} gold into their sack${RAID.vaultHealPct > 0 ? `, +${RAID.vaultHealPct}% HP` : ''}`;
    }
    case 'shrine': return `heroes +${RAID.shrineBuffPct}% to a stat`;
    case 'card_shrine': return 'your crew learns a card';
    case 'build': return 'a free upgrade';
    case 'memo': return 'a memo to sign';
    case 'start': return `+${Math.round(ticketGold(r.dungeon) * (1 + goldFind(c, d) / 100))} ticket gold`;
    default: return '';
  }
}

// ---------- memos ----------
export interface MemoQuote { text: string; tone: 'good' | 'bad' | 'none'; disabled?: string }
/** One memo choice, in gold or HP, as `chooseMemo` would apply it now. */
export function memoQuote(c: CompanyState, r: RaidState, effect: MemoEffect, value: number): MemoQuote {
  const d = dungeonOf(c, r.dungeon);
  switch (effect) {
    case 'gold_gain': {
      const g = Math.round(r.pot * value / 100 * (1 + dungeonCareerPct(c, d, 'memo_pct') / 100));
      return { text: `+${g} gold (${value}% of the ${r.pot} gold pot)`, tone: 'good' };
    }
    case 'gold_loss': {
      const cost = Math.round(r.pot * value / 100);
      return c.gold <= 0 ? { text: 'Costs nothing: the till is empty', tone: 'none' } : { text: `−${Math.min(c.gold, cost)} gold (${value}% of the pot)`, tone: 'bad' };
    }
    case 'party_heal': {
      const healed = alive(r).reduce((t, h) => t + Math.min(h.maxHp - h.hp, Math.round(h.maxHp * value / 100)), 0);
      return healed > 0 ? { text: `Heroes heal ${healed} HP in total`, tone: 'bad' } : { text: 'No effect: the heroes are at full HP', tone: 'none' };
    }
    case 'party_damage': return { text: `Heroes −${Math.round(avgMaxHp(r) * value / 100)} HP each (never lethal)`, tone: 'good' };
    case 'party_buff': return { text: `Heroes +${value}% attack for the rest of the raid`, tone: 'bad' };
    case 'monster_heal': {
      let healed = 0;
      for (const [uid, left] of Object.entries(r.monsterHp)) {
        const m = c.monsters.find(x => x.uid === uid);
        if (!m || left <= 0) continue;
        const max = Math.round(monsterStats(c, m).hp);
        healed += Math.max(0, Math.min(max, Math.round(left + max * value / 100)) - left);
      }
      return healed > 0 ? { text: `Your crew heals ${healed} HP in total`, tone: 'good' } : { text: `Crew heal ${value}%`, tone: 'none', disabled: 'nobody on your crew is hurt yet' };
    }
    case 'trap_upgrade': {
      const traps = Math.min(3, value, d.tiles.filter(t => t.kind === 'trap').length);
      return traps ? { text: `+1 level on ${traps} trap${traps === 1 ? '' : 's'} (for good)`, tone: 'good' } : { text: 'Trap upgrade', tone: 'none', disabled: 'this dungeon has no traps' };
    }
    case 'card_draw': return { text: 'Pick 1 of 3 shrine cards now', tone: 'good' };
    case 'soul_gain': return { text: `+${value} souls`, tone: 'good' };
    // v0.9 WP-02: a token is wasted at the cap of 3 (never disabled: the memo must stay answerable).
    case 'red_tape': return redTapeTokens(r) >= RED_TAPE.max ? { text: `+${value} Red Tape (you already hold ${RED_TAPE.max}, the most)`, tone: 'none' } : { text: `+${value} Red Tape: bend a roll by one tile (this raid)`, tone: 'good' };
    default: return { text: 'Nothing happens', tone: 'none' };
  }
}
/** Quotes for a memo's choices; a choice is only disabled when another one is still open (never a dead end). */
export function memoQuotes(c: CompanyState, r: RaidState, choices: { effect: MemoEffect; value: number }[]): MemoQuote[] {
  const quotes = choices.map(ch => memoQuote(c, r, ch.effect, ch.value));
  return quotes.every(q => q.disabled) ? quotes.map(({ disabled: _d, ...q }) => q) : quotes;
}
