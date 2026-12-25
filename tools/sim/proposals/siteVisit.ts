/**
 * PROPOSAL MODEL ONLY (docs/54_ADVENTURER_MODE.md): "Competitor Analysis", a 30-business-day Site Visit told from a
 * hired adventurer's side. Nothing here is shipped or imported by the game. It drives the REAL battle engine
 * (`simulateBattle`), the real class and monster stat blocks and the real run skills, and adds only the proposed day
 * table, levelling and skill picks around them, so the doc's numbers come from the fights the game would actually play.
 * Deterministic: every roll comes from `createRng(seed, stream)`.
 */
import { createRng, type SeededRng } from '../../../src/engine/rng';
import { simulateBattle, type BattleMods, type Combatant } from '../../../src/v04/engine/battle';
import { CLASSES, MONSTERS, TUNING } from '../../../src/v04/engine/data';
import { RAID, raidPot } from '../../../src/v04/engine/data05';
import { CLASS_RESIST, SKILLS, SKILL_MAX_LEVEL } from '../../../src/v04/engine/skills';
import { CLASS_IDS, type ClassId, type MonsterId, type SkillId, type Stats } from '../../../src/v04/engine/types';

// ---------------------------------------------------------------- tuning (the doc's numbers)
export const VISIT = {
  days: 30, endlessTo: 60,
  /** Fixed days: elites, the boss and the Break Room before it. Repeats every 30 days in Overtime. */
  elites: [10, 20], bossDay: 30, restBefore: 29,
  /** The d20 morning roll (faces inclusive). */
  table: [
    { kind: 'enemy', faces: 8 }, // 1-8   40%
    { kind: 'treasure', faces: 3 }, // 9-11 15%
    { kind: 'shrine', faces: 2 }, // 12-13 10%
    { kind: 'merchant', faces: 2 }, // 14-15 10%
    { kind: 'mystery', faces: 4 }, // 16-19 20%
    { kind: 'ambush', faces: 1 }, // 20     5%
  ] as const,
  /** The contractor is built like a solo raiding hero at Dungeon 1 (heroes.ts: heroBase x heroHpMult x sizeMult[1]). */
  heroBase: RAID.heroBase, levelGrowthPct: 7,
  /** Solo contract rates: HP and hit multipliers that level the eight classes when each fights alone (tuned in the model). */
  classKit: { knight: [1, 1], paladin: [1, 1], cleric: [1.2, 1.1], rogue: [0.95, 1], ranger: [1.35, 1.1], barbarian: [1.15, 1], mage: [1.55, 1.05], bard: [1.45, 1.9] } as Record<ClassId, [number, number]>,
  /** Enemies: monster base x crewStatMult x this per day (compounding), x chapter step. */
  dayGrowth: 1.052, chapterStep: 1.4, enemyHp: 1.0, enemyHit: 1.55,
  elite: { hp: 2.4, hit: 1.2 }, boss: { hp: 6.0, hit: 1.45 }, ambush: { hp: 2.2, hit: 1.15 },
  /** XP per kill (x tier), level n -> n+1 costs xpBase + xpStep x (n - 1). */
  xpKill: 10, xpElite: 45, xpBoss: 90, xpBase: 25, xpStep: 12,
  levelHealPct: 15, shrineHealPct: 35, restHealPct: 60, merchantHealPct: 40,
  activeSlots: 4, rerolls: 2, seniorityPct: 3,
  /** Rewards, in raid-equivalents (RE = raidPot(frontier, 1)): per day survived, elites, bosses. */
  rePerDay: 0.025, rePerDayOvertime: 0.035, reElite: 0.12, reBoss: 0.4, reBoss2: 0.6,
};
export type DayKind = typeof VISIT.table[number]['kind'] | 'elite' | 'boss' | 'rest' | 'start';

// ---------------------------------------------------------------- skills (26; see doc 54 section 4)
type Passive =
  | { t: 'stat'; stat: (keyof Stats)[]; pct: number }
  | { t: 'mod'; key: 'lifesteal' | 'thorns' | 'doubleStrike' | 'shieldStart'; value: number }
  | { t: 'execute'; value: number } | { t: 'heal'; pct: number } | { t: 'gold'; pct: number } | { t: 'revive'; pct: number }
  | { t: 'pt'; stat: 'crit' | 'dodge' | 'critdmg'; value: number } | { t: 'skillPower'; pct: number };
export interface SkillCard { id: string; name: string; rarity: 'common' | 'rare' | 'epic'; active?: SkillId; passive?: Passive[]; cls?: ClassId; dept?: Dept; max?: number; hidden?: boolean }
export type Dept = 'paperwork' | 'facilities' | 'compliance';
const DEPT: Record<SkillId, Dept> = {
  paper_cut: 'paperwork', throwing_stars: 'paperwork', arcane_memo: 'paperwork',
  fireball: 'facilities', ice_shard: 'facilities', meteor: 'facilities', poison_cloud: 'compliance', chain_lightning: 'compliance',
};
const ACTIVE_NAMES: Record<SkillId, string> = { throwing_stars: 'Throwing Stars', fireball: 'Fireball', chain_lightning: 'Chain Lightning', ice_shard: 'Ice Shard',
  poison_cloud: 'Poison Cloud', meteor: 'Meteor', paper_cut: 'Paper Cut', arcane_memo: 'Arcane Memo' };
export const CARDS: SkillCard[] = [
  ...(Object.keys(SKILLS) as SkillId[]).map((id): SkillCard => ({ id, name: ACTIVE_NAMES[id], rarity: id === 'meteor' ? 'rare' : 'common', active: id, dept: DEPT[id], max: SKILL_MAX_LEVEL })),
  { id: 'mandatory_fun_day', name: 'Mandatory Fun Day', rarity: 'common', passive: [{ t: 'stat', stat: ['atk', 'mag'], pct: 12 }], max: 5 },
  { id: 'office_snack_stash', name: 'Office Snack Stash', rarity: 'common', passive: [{ t: 'stat', stat: ['hp'], pct: 15 }], max: 5 },
  { id: 'ergonomic_workshop', name: 'Ergonomic Workshop', rarity: 'common', passive: [{ t: 'stat', stat: ['def', 'res'], pct: 15 }], max: 5 },
  { id: 'espresso_policy', name: 'Espresso Policy', rarity: 'common', passive: [{ t: 'stat', stat: ['spd'], pct: 10 }], max: 3 },
  { id: 'peer_review', name: 'Peer Review', rarity: 'common', passive: [{ t: 'pt', stat: 'crit', value: 6 }], max: 4 },
  { id: 'flexible_hours', name: 'Flexible Hours', rarity: 'common', passive: [{ t: 'pt', stat: 'dodge', value: 5 }], max: 4 },
  { id: 'free_pizza_friday', name: 'Free Pizza Friday', rarity: 'common', passive: [{ t: 'heal', pct: 10 }], max: 3 },
  { id: 'blood_donation', name: 'Blood Donation', rarity: 'common', passive: [{ t: 'mod', key: 'lifesteal', value: 8 }], max: 3 },
  { id: 'office_thistles', name: 'Office Thistles', rarity: 'common', passive: [{ t: 'mod', key: 'thorns', value: 15 }], max: 3 },
  { id: 'safety_briefing', name: 'Safety Briefing', rarity: 'common', passive: [{ t: 'mod', key: 'shieldStart', value: 15 }], max: 3 },
  { id: 'team_building', name: 'Team Building', rarity: 'common', passive: [{ t: 'mod', key: 'doubleStrike', value: 10 }], max: 3 },
  { id: 'hazard_pay', name: 'Hazard Pay', rarity: 'common', passive: [{ t: 'gold', pct: 25 }], max: 2 },
  { id: 'constructive_feedback', name: 'Constructive Feedback', rarity: 'common', passive: [{ t: 'pt', stat: 'critdmg', value: 20 }], max: 3 },
  { id: 'termination_notice', name: 'Termination Notice', rarity: 'rare', passive: [{ t: 'execute', value: 12 }], max: 1 },
  { id: 'severance_package', name: 'Severance Package', rarity: 'rare', passive: [{ t: 'revive', pct: 40 }], max: 1 },
  { id: 'hostile_takeover', name: 'Hostile Takeover', rarity: 'epic', passive: [{ t: 'stat', stat: ['atk', 'mag'], pct: 30 }, { t: 'stat', stat: ['hp'], pct: -10 }], max: 1 },
  { id: 'cross_training', name: 'Cross-Departmental Training', rarity: 'rare', passive: [{ t: 'skillPower', pct: 20 }], max: 2 },
  // Mystery-only: the Non-compete Clause's price (never offered on a level-up).
  { id: 'non_compete', name: 'Non-compete Clause', rarity: 'epic', hidden: true, passive: [{ t: 'stat', stat: ['hp'], pct: -12 }], max: 3 },
  // Class signatures: offered only to that class.
  { id: 'sig_knight', name: 'Shield Wall Policy', rarity: 'rare', cls: 'knight', passive: [{ t: 'mod', key: 'shieldStart', value: 20 }, { t: 'stat', stat: ['def'], pct: 15 }], max: 1 },
  { id: 'sig_paladin', name: 'Moral High Ground', rarity: 'rare', cls: 'paladin', passive: [{ t: 'heal', pct: 12 }, { t: 'stat', stat: ['res'], pct: 15 }], max: 1 },
  { id: 'sig_rogue', name: 'Creative Accounting', rarity: 'rare', cls: 'rogue', passive: [{ t: 'pt', stat: 'crit', value: 10 }, { t: 'mod', key: 'doubleStrike', value: 10 }], max: 1 },
  { id: 'sig_ranger', name: 'Remote Work', rarity: 'rare', cls: 'ranger', passive: [{ t: 'pt', stat: 'dodge', value: 8 }, { t: 'stat', stat: ['atk'], pct: 12 }], max: 1 },
  { id: 'sig_barbarian', name: 'Rage Quit', rarity: 'rare', cls: 'barbarian', passive: [{ t: 'mod', key: 'lifesteal', value: 10 }, { t: 'stat', stat: ['atk'], pct: 10 }], max: 1 },
  { id: 'sig_mage', name: 'Reply All', rarity: 'rare', cls: 'mage', passive: [{ t: 'skillPower', pct: 25 }], max: 1 },
  { id: 'sig_cleric', name: 'Duty of Care', rarity: 'rare', cls: 'cleric', passive: [{ t: 'heal', pct: 15 }, { t: 'stat', stat: ['hp'], pct: 10 }], max: 1 },
  { id: 'sig_bard', name: 'Networking Event', rarity: 'rare', cls: 'bard', passive: [{ t: 'gold', pct: 20 }, { t: 'stat', stat: ['atk', 'mag'], pct: 15 }], max: 1 },
];
const RARITY_W = { common: 70, rare: 24, epic: 6 };
/** Solo heroes lose their party special: the bard's "power ballad" has no one to speed up, so on a Site Visit it reads the room instead. */
const SOLO_SPECIAL: Partial<Record<ClassId, string>> = { bard: 'weaken' };

// ---------------------------------------------------------------- enemies
const POOLS: MonsterId[][] = [
  ['goblin_grunt', 'slime_intern', 'goblin_shaman', 'skeleton_clerk', 'mimic_accountant', 'imp_marketing', 'ogre_bouncer', 'spider_hr'],
  ['hellhound_courier', 'gargoyle_night_guard', 'orc_union_rep', 'mummy_records_clerk', 'gremlin_it', 'cultist_compliance_officer', 'wisp_consultant'],
  ['succubus_sales_rep', 'lich_accountant', 'minotaur_middle_manager', 'werewolf_night_lead', 'banshee_receptionist', 'plague_doctor', 'brimstone_golem_doorman', 'wraith_auditor'],
  ['fallen_angel_chaplain', 'beholder_auditor', 'djinn_concierge', 'chimera_liaison'],
  ['hydra_board_member', 'dragon_cfo', 'kraken_logistics_chief', 'archdemon_vp'],
];
function monster(type: MonsterId, id: string, scale: number, hp: number, hit: number, boss = false): Combatant {
  const spec = MONSTERS[type];
  const s = { ...spec.base };
  for (const k of ['hp', 'def', 'res'] as const) s[k] *= TUNING.crewStatMult * scale * (k === 'hp' ? hp : 1);
  for (const k of ['atk', 'mag'] as const) s[k] *= TUNING.crewStatMult * scale * hit;
  return { id, side: 'enemy', name: type, kind: type, slot: 0, role: spec.role, attack: spec.attack, special: spec.special, taunt: spec.taunt,
    targetsBack: spec.targetsBack, stats: s, hp: Math.round(s.hp), boss };
}

// ---------------------------------------------------------------- the run
export interface Policy { pick: 'greedy' | 'random' | 'passives' | 'actives'; seniority: number; chapter: number;
  /** v2 (docs/58 §14): optional campaign overrides. Absent = the v1 rule (tier + chapter - 1, scale chapterStep^(chapter - 1)). */
  tierOffset?: number; chapterScale?: number }
export interface VisitResult {
  cls: ClassId; seed: string; day: number; level: number; fights: number; picks: number; actions: number;
  /** Raid-equivalents paid, bosses beaten and the estimated play time (s) at 1x and 4x. */
  re: number; bosses: number; elitesBeaten: number; secs1x: number; secs4x: number; skills: string[]; kinds: Record<string, number>;
}
interface Hero {
  cls: ClassId; level: number; xp: number; hp: number; owned: Map<string, number>; revive: boolean; rerolls: number; cash: number;
}
function weighted(rng: SeededRng, list: { w: number }[]): number {
  let r = rng.nextFloat() * list.reduce((t, x) => t + x.w, 0);
  for (let i = 0; i < list.length; i++) { r -= list[i]!.w; if (r < 0) return i; }
  return list.length - 1;
}
function heroStats(h: Hero, pol: Policy): { stats: Stats; mods: BattleMods; heal: number; gold: number } {
  const spec = CLASSES[h.cls];
  const hpScale = VISIT.heroBase * RAID.heroHpMult * RAID.sizeMult[1]!, hitScale = VISIT.heroBase * Math.sqrt(RAID.sizeMult[1]!);
  const lvl = 1 + VISIT.levelGrowthPct / 100 * (h.level - 1), sen = 1 + VISIT.seniorityPct / 100 * pol.seniority;
  const s = { ...spec.base };
  const [kitHp, kitHit] = VISIT.classKit[h.cls];
  for (const k of ['hp', 'def', 'res'] as const) s[k] *= hpScale * lvl * sen * (k === 'hp' ? kitHp : 1);
  for (const k of ['atk', 'mag'] as const) s[k] *= hitScale * lvl * sen * kitHit;
  const pct: Partial<Record<keyof Stats, number>> = {};
  const mods: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: h.revive ? 1 : 0, reviveHpPct: 40, skills: [], skillPower: 1 };
  let heal = 0, gold = 0;
  const depts: Record<string, number> = {};
  for (const [id, n] of h.owned) {
    const card = CARDS.find(c => c.id === id)!;
    if (card.active) { mods.skills!.push({ id: card.active, level: n }); depts[card.dept!] = (depts[card.dept!] ?? 0) + 1; }
    for (const p of card.passive ?? []) {
      if (p.t === 'stat') for (const k of p.stat) pct[k] = (pct[k] ?? 0) + p.pct * n;
      if (p.t === 'mod') mods[p.key] += p.value * n;
      if (p.t === 'execute') mods.executeBelow = Math.max(mods.executeBelow, p.value);
      if (p.t === 'heal') heal += p.pct * n;
      if (p.t === 'gold') gold += p.pct * n;
      if (p.t === 'pt') s[p.stat] += p.value * n;
      if (p.t === 'skillPower') mods.skillPower! += p.pct * n / 100;
    }
  }
  // Department synergy: two skills of one department +10% skill power, three +25%.
  for (const n of Object.values(depts)) mods.skillPower! += n >= 3 ? 0.25 : n >= 2 ? 0.1 : 0;
  for (const [k, v] of Object.entries(pct)) s[k as keyof Stats] *= 1 + v! / 100;
  s.crit = Math.min(100, s.crit); s.dodge = Math.min(60, s.dodge);
  return { stats: s, mods, heal, gold };
}
function offer(h: Hero, rng: SeededRng, n = 3): SkillCard[] {
  const actives = [...h.owned.keys()].filter(id => CARDS.find(c => c.id === id)!.active).length;
  const pool = CARDS.filter(c => !c.hidden && (!c.cls || c.cls === h.cls) && (h.owned.get(c.id) ?? 0) < (c.max ?? 1) && (!c.active || h.owned.has(c.id) || actives < VISIT.activeSlots));
  const out: SkillCard[] = [];
  const left = [...pool];
  while (out.length < n && left.length) { const i = weighted(rng, left.map(c => ({ w: RARITY_W[c.rarity] * (c.active ? 1.4 : 1) }))); out.push(left.splice(i, 1)[0]!); }
  return out;
}
/** The greedy contractor (Auto-pick): a tidy build, one department, then levels, then survivability. */
function score(h: Hero, c: SkillCard, pol?: Policy): number {
  if (pol?.pick === 'passives') return c.active ? 0 : 50 + (c.rarity === 'epic' ? 10 : 0);
  if (pol?.pick === 'actives') return c.active ? 80 + (h.owned.get(c.id) ?? 0) : 10;
  const owned = h.owned.get(c.id) ?? 0;
  const depts = new Map<Dept, number>();
  for (const id of h.owned.keys()) { const d = CARDS.find(x => x.id === id)!.dept; if (d) depts.set(d, (depts.get(d) ?? 0) + 1); }
  const top = [...depts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const actives = [...h.owned.keys()].filter(id => CARDS.find(x => x.id === id)!.active).length;
  // Two departments' worth of actives, levelled towards evolution (Lv 5), then survivability.
  if (c.active) return (owned ? 52 + 5 * owned : actives < 2 ? 62 : 34) + (c.dept === top ? 12 : 0) + (c.active === 'meteor' || c.active === 'fireball' ? 4 : 0);
  if (c.cls) return 75;
  const p = c.passive![0]!;
  const base: Record<string, number> = { lifesteal: 58, heal: 52, revive: 70, hp: 48, atk: 46, def: 40, shieldStart: 42, execute: 55, skillPower: 54, doubleStrike: 38, thorns: 30, crit: 35, dodge: 33, critdmg: 25, spd: 36, gold: 5 };
  const key = p.t === 'mod' ? p.key : p.t === 'stat' ? p.stat[0]! : p.t === 'pt' ? p.stat : p.t;
  return (base[key] ?? 30) + (c.rarity === 'epic' ? 20 : 0) - 4 * owned;
}
function choose(h: Hero, cards: SkillCard[], rng: SeededRng, pol: Policy): SkillCard | undefined {
  if (!cards.length) return undefined;
  if (pol.pick === 'random') return cards[Math.floor(rng.nextFloat() * cards.length)];
  let best = cards[0]!;
  for (const c of cards) if (score(h, c, pol) > score(h, best, pol)) best = c;
  // Revise and resubmit: reroll a hand whose best card is weak.
  if (pol.pick === 'greedy' && score(h, best) < 40 && h.rerolls > 0) { h.rerolls -= 1; return choose(h, offer(h, rng), rng, pol); }
  return best;
}
function take(h: Hero, c: SkillCard | undefined) {
  if (!c) return;
  h.owned.set(c.id, (h.owned.get(c.id) ?? 0) + 1);
  if (c.passive?.some(p => p.t === 'revive')) h.revive = true;
}

export function playVisit(seed: string, cls: ClassId, pol: Policy): VisitResult {
  const rng = createRng(seed, `site-visit:${cls}:${pol.chapter}`);
  const h: Hero = { cls, level: 1, xp: 0, hp: 0, owned: new Map(), revive: false, rerolls: VISIT.rerolls, cash: 0 };
  h.hp = Math.round(heroStats(h, pol).stats.hp);
  const kinds: Record<string, number> = {};
  let fights = 0, picks = 0, actions = 0, re = 0, bosses = 0, elites = 0, secs1 = 0, secs4 = 0, day = 0;
  const maxHp = () => Math.round(heroStats(h, pol).stats.hp);
  const healPct = (pct: number) => { h.hp = Math.min(maxHp(), h.hp + Math.round(maxHp() * pct / 100)); };
  const pick = (n = 3) => { picks += 1; secs1 += pol.pick === 'greedy' ? 3.5 : 3.5; secs4 += 2.5; take(h, choose(h, offer(h, rng, n), rng, pol)); };
  const gainXp = (xp: number) => {
    h.xp += xp;
    for (;;) {
      const need = VISIT.xpBase + VISIT.xpStep * (h.level - 1);
      if (h.xp < need) break;
      h.xp -= need; const before = maxHp(); h.level += 1; h.hp += maxHp() - before; healPct(VISIT.levelHealPct); pick();
    }
  };
  /** One fight against `foes`; false if the contractor is sent home. */
  const fight = (foes: Combatant[], key: string): boolean => {
    fights += 1;
    const built = heroStats(h, pol);
    const me: Combatant = { id: 'c', side: 'crew', name: 'Contractor', kind: cls, slot: 0, role: CLASSES[cls].role, attack: CLASSES[cls].attack,
      special: SOLO_SPECIAL[cls] ?? CLASSES[cls].special, taunt: CLASSES[cls].taunt, targetsBack: CLASSES[cls].targetsBack, stats: built.stats, hp: h.hp, resist: CLASS_RESIST[cls] };
    const res = simulateBattle({ crew: [me], enemies: foes.map((f, i) => ({ ...f, id: `e${i}`, slot: i })), seed: `${seed}:${key}`, mods: built.mods });
    actions += res.actions; secs1 += 1.2 + res.actions * 0.42; secs4 += 0.6 + res.actions * 0.42 / 4;
    if (res.revivesUsed) h.revive = false;
    h.hp = res.finalHp.c ?? 0;
    if (res.winner !== 'crew') return false;
    h.cash += foes.length * 10 * (1 + built.gold / 100);
    if (built.heal) healPct(built.heal);
    return true;
  };
  const scaleAt = (d: number) => VISIT.dayGrowth ** (d - 1) * (pol.chapterScale ?? VISIT.chapterStep ** (pol.chapter - 1));
  const tierAt = (d: number) => Math.min(POOLS.length - 1, Math.floor((d - 1) / 12) + (pol.tierOffset ?? (pol.chapter - 1)));
  const pickType = (tier: number) => { const pool = POOLS[Math.max(0, Math.min(POOLS.length - 1, tier))]!; return pool[Math.floor(rng.nextFloat() * pool.length)]!; };

  pick(); // day 1: onboarding, one free pick (1 of 3)
  for (day = 1; day <= VISIT.endlessTo; day++) {
    secs1 += 3.4; secs4 += 1.1; // walk to the next room, roll the d20
    const inCycle = ((day - 1) % VISIT.bossDay) + 1;
    let kind: DayKind;
    if (day === 1) kind = 'start';
    else if (inCycle === VISIT.bossDay) kind = 'boss';
    else if ((VISIT.elites as readonly number[]).includes(inCycle)) kind = 'elite';
    else if (inCycle === VISIT.restBefore) kind = 'rest';
    else { const roll = 1 + Math.floor(rng.nextFloat() * 20); let acc = 0; kind = 'enemy'; for (const row of VISIT.table) { acc += row.faces; if (roll <= acc) { kind = row.kind; break; } } }
    kinds[kind] = (kinds[kind] ?? 0) + 1;
    const sc = scaleAt(day), tier = tierAt(day);
    let ok = true;
    switch (kind) {
      case 'start': break;
      case 'enemy': {
        const count = day <= 5 ? 1 : day <= 14 ? 1 + Math.floor(rng.nextFloat() * 2) : 2 + Math.floor(rng.nextFloat() * 2);
        const foes = Array.from({ length: count }, (_, i) => monster(pickType(rng.nextFloat() < 0.25 ? tier + 1 : tier), `e${i}`, sc, VISIT.enemyHp * (count > 1 ? 0.75 : 1), VISIT.enemyHit * (count > 1 ? 0.8 : 1)));
        ok = fight(foes, `d${day}`); if (ok) gainXp(VISIT.xpKill * count * (1 + tier * 0.5));
        break;
      }
      case 'ambush': case 'elite': {
        const e = kind === 'elite' ? VISIT.elite : VISIT.ambush;
        const foes = [monster(pickType(tier + 1), 'e0', sc, e.hp, e.hit, true), ...(kind === 'elite' ? [monster(pickType(tier), 'e1', sc, 0.7, 0.8)] : [])];
        ok = fight(foes, `d${day}`);
        if (ok) { gainXp(VISIT.xpElite); elites += 1; if (kind === 'elite') re += VISIT.reElite; pick(); }
        break;
      }
      case 'boss': {
        const foes = [monster(POOLS[4]![Math.floor(day / VISIT.bossDay - 1) % 4]!, 'e0', sc, VISIT.boss.hp, VISIT.boss.hit, true), monster(pickType(tier), 'e1', sc, 0.8, 0.8)];
        ok = fight(foes, `d${day}`);
        if (ok) { bosses += 1; re += bosses === 1 ? VISIT.reBoss : VISIT.reBoss2; gainXp(VISIT.xpBoss); healPct(50); pick(); }
        break;
      }
      case 'treasure': { const r = rng.nextFloat(); if (r < 0.55) pick(); else if (r < 0.8) healPct(20); else h.cash += 40; secs1 += 2; secs4 += 1; break; }
      case 'shrine': healPct(VISIT.shrineHealPct); secs1 += 2; secs4 += 1; break;
      case 'rest': healPct(VISIT.restHealPct); secs1 += 2; secs4 += 1; break;
      case 'merchant': {
        // Procurement: heal 40% (30 petty cash) or a skill pick (45). The contractor buys what it can.
        if (h.hp < maxHp() * 0.6 && h.cash >= 30) { h.cash -= 30; healPct(VISIT.merchantHealPct); }
        if (h.cash >= 45) { h.cash -= 45; pick(); }
        secs1 += 3; secs4 += 2; break;
      }
      case 'mystery': {
        const r = rng.nextFloat();
        if (r < 0.3) { if (rng.nextFloat() < 0.65) pick(); else h.hp = Math.max(1, h.hp - Math.round(maxHp() * 0.08)); } // Suggestion Box (65%)
        else if (r < 0.55) { if (h.hp < maxHp() * 0.5) healPct(40); else pick(); } // Wellness Coordinator
        else if (r < 0.7) { // Non-compete Clause: a level-3 active for 12% max HP, if a slot is free
          const actives = [...h.owned.keys()].filter(id => CARDS.find(c => c.id === id)!.active).length;
          if (actives < VISIT.activeSlots && h.hp > maxHp() * 0.5) { const free = CARDS.filter(c => c.active && !h.owned.has(c.id)); const c = free[Math.floor(rng.nextFloat() * free.length)]!; const before = maxHp(); h.owned.set(c.id, 3); h.owned.set('non_compete', (h.owned.get('non_compete') ?? 0) + 1); h.hp = Math.max(1, h.hp - (before - maxHp())); }
        }
        else if (r < 0.85) { gainXp(20); } // Rival contractors (the Nemesis) share notes
        else { gainXp(10); h.cash += 20; } // Water-cooler rumour
        secs1 += 3; secs4 += 2; break;
      }
    }
    if (!ok || h.hp <= 0) break;
    re += day <= VISIT.days ? VISIT.rePerDay : VISIT.rePerDayOvertime;
  }
  const reached = Math.min(day, VISIT.endlessTo);
  return { cls, seed, day: reached, level: h.level, fights, picks, actions, re: Math.round(re * 1000) / 1000, bosses, elitesBeaten: elites,
    secs1x: Math.round(secs1), secs4x: Math.round(secs4), skills: [...h.owned.entries()].map(([id, n]) => `${id}:${n}`), kinds };
}

// ---------------------------------------------------------------- the study
const pctl = (xs: number[], p: number) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.floor(p * v.length))]! : NaN; };
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const r2 = (x: number) => Math.round(x * 100) / 100;
export interface StudyRow {
  label: string; runs: number; p10: number; p25: number; median: number; p75: number; p90: number; reach10: number; reach20: number; reach30: number; reach45: number; reach60: number;
  meanRe: number; meanMin1x: number; meanMin4x: number; rePerMin1x: number; rePerMin4x: number; meanLevel: number; meanFights: number; meanPicks: number;
  byClass: Record<string, { median: number; reach30: number }>;
  /** Share of runs ending in each band of days (the day the contractor was sent home; 60 = finished the second boss). */
  hist: Record<string, number>;
}
export function study(label: string, pol: Policy, seeds: number, classes: readonly ClassId[] = CLASS_IDS): StudyRow {
  const runs: VisitResult[] = [];
  for (const cls of classes) for (let i = 0; i < seeds; i++) runs.push(playVisit(`sv-${i}`, cls, pol));
  const days = runs.map(r => r.day);
  const reach = (d: number) => r2(100 * runs.filter(r => r.day > d || (r.day === d && r.bosses * VISIT.bossDay >= d)).length / runs.length);
  const byClass: StudyRow['byClass'] = {};
  for (const cls of classes) { const rs = runs.filter(r => r.cls === cls); byClass[cls] = { median: pctl(rs.map(r => r.day), 0.5), reach30: r2(100 * rs.filter(r => r.bosses >= 1).length / rs.length) }; }
  const min1 = mean(runs.map(r => r.secs1x)) / 60, min4 = mean(runs.map(r => r.secs4x)) / 60, re = mean(runs.map(r => r.re));
  return { label, runs: runs.length, p10: pctl(days, 0.1), p25: pctl(days, 0.25), median: pctl(days, 0.5), p75: pctl(days, 0.75), p90: pctl(days, 0.9),
    reach10: reach(10), reach20: reach(20), reach30: r2(100 * runs.filter(r => r.bosses >= 1).length / runs.length), reach45: reach(45), reach60: r2(100 * runs.filter(r => r.bosses >= 2).length / runs.length),
    meanRe: r2(re), meanMin1x: r2(min1), meanMin4x: r2(min4), rePerMin1x: r2(re / min1), rePerMin4x: r2(re / min4),
    meanLevel: r2(mean(runs.map(r => r.level))), meanFights: r2(mean(runs.map(r => r.fights))), meanPicks: r2(mean(runs.map(r => r.picks))), byClass,
    hist: Object.fromEntries(['1-9', '10', '11-19', '20', '21-29', '30', '31-59', '60'].map(b => { const [lo, hi] = b.includes('-') ? b.split('-').map(Number) : [Number(b), Number(b)]; return [b, r2(100 * days.filter(d => d >= lo! && d <= hi!).length / days.length)]; })) };
}
/**
 * A main-game raid at the frontier, in the same unit. Pot of an average raid slot (raid 4 of ~8) plus hero pocket money
 * (RAID.heroGoldPct), at the doc 44 frontier win rate band (55-80%; 70% used), a loss paying the consolation share.
 * Time: the design raid length (RAID.raidMinutesTarget, 1x) and Priya's measured ~75 s a raid at 4x.
 */
export function mainRaid(n: number, winPct = 70) {
  const pot = raidPot(n, 4, false) / raidPot(n, 1, false);
  const won = pot * (1 + RAID.heroGoldPct / 100), lost = pot * RAID.consolationPct / 100;
  const perRaid = winPct / 100 * won + (1 - winPct / 100) * lost;
  return { rePerRaid: r2(perRaid), min1x: RAID.raidMinutesTarget, min4x: 1.25, rePerMin1x: r2(perRaid / RAID.raidMinutesTarget), rePerMin4x: r2(perRaid / 1.25) };
}
