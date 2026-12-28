import { MONSTERS, MONSTER_LEVEL_CAP } from './data';
import type { CompanyState } from './company';
import { crewGradeOpen, monsterLevelCapFor, whyCapped, type CapsShape } from './caps'; // v1 E8 caps
import { monsterRarity } from './recruit'; // v1 E8 caps
import type { DungeonState } from './dungeon';
import type { MonsterId, MonsterInstance, StatKey } from './types';

/**
 * v0.7 Employee careers (design §12): career grades from level, one specialisation path per monster (3 per type),
 * and Career Renewal (personal prestige). Path numbers are Claude calls; names and flavour come from ChatGPT later (D8).
 */

// ---------- grades ----------
export const CAREER_GRADES = [
  { level: 1, name: 'Intern' }, { level: 10, name: 'Associate' }, { level: 25, name: 'Specialist' }, { level: 50, name: 'Senior Specialist' },
  { level: 75, name: 'Lead' }, { level: 100, name: 'Principal' }, { level: 250, name: 'Distinguished' }, { level: 500, name: 'Legend' },
] as const;
/** Level at which a monster picks its career path. */
export const CAREER_UNLOCK_LEVEL = 10;
/** Stat bonus per grade above Intern (percent, hp/atk/def/mag/res). */
export const GRADE_BONUS_PCT = 2;
export interface CareerGrade { index: number; name: string; /** Level of the next grade, if any. */ next: number }
const DISTINCTION_STEP = 1000;
/** Grade for a level: Intern … Legend, then a numbered Legendary Distinction every 1,000 levels. */
export function careerGrade(level: number): CareerGrade {
  const l = Math.max(1, Math.floor(level));
  if (l >= DISTINCTION_STEP) {
    const n = Math.floor(l / DISTINCTION_STEP);
    return { index: CAREER_GRADES.length - 1 + n, name: `Legendary Distinction ${n}`, next: (n + 1) * DISTINCTION_STEP };
  }
  let index = 0;
  CAREER_GRADES.forEach((g, i) => { if (l >= g.level) index = i; });
  return { index, name: CAREER_GRADES[index]!.name, next: CAREER_GRADES[index + 1]?.level ?? DISTINCTION_STEP };
}
export const gradeBonusPct = (level: number) => GRADE_BONUS_PCT * careerGrade(level).index;
/** v0.7 art: the badge cell for a grade index (doc 29 §7.1): 0–7 by grade, 8 for every Legendary Distinction. */
export const gradeBadgeCell = (index: number) => Math.max(0, Math.min(CAREER_GRADES.length, Math.floor(index)));

// ---------- renewal ----------
export const RENEWAL_STAR_PCT = 10;
export const renewalStars = (m: Pick<MonsterInstance, 'renewals'>) => Math.max(0, Math.floor(m.renewals ?? 0));
export const renewalCost = (stars: number) => Math.round(50 * 2 ** Math.max(0, stars));
/**
 * v0.9 C-3 (docs/38): Career Renewal is hidden until the first Investor Buyout, so a new player meets one prestige
 * system at a time. Hidden, not cut: the engine still allows it, and a save where any monster already renewed keeps it.
 */
export const renewalVisible = (c: Pick<CompanyState, 'buyouts' | 'monsters'>) => (c.buyouts ?? 0) > 0 || c.monsters.some(m => (m.renewals ?? 0) > 0);
/** v1 E8: with the caps on, also the dungeon's level cap (+25 a star); an over-grade monster is frozen at its level. Off: today's rule. */
export const monsterLevelCap = (c: CapsShape, m: Pick<MonsterInstance, 'renewals'> & Partial<Pick<MonsterInstance, 'level' | 'type' | 'rarity'>>) =>
  (m.level === undefined ? MONSTER_LEVEL_CAP(c.rank, renewalStars(m)) : monsterLevelCapFor(c, { level: m.level, renewals: renewalStars(m) }, m.type ? monsterRarity({ type: m.type, rarity: m.rarity }) : undefined));
/** Gems to switch an already chosen career path. */
export const RESPEC_GEMS = 30;

/** Multiplier on hp/atk/def/mag/res from career grade and renewal stars. */
export const careerMultiplier = (m: Pick<MonsterInstance, 'level' | 'renewals'>) => (1 + gradeBonusPct(m.level) / 100) * (1 + RENEWAL_STAR_PCT * renewalStars(m) / 100);

// ---------- the effect vocabulary ----------
export type CareerStat = StatKey | 'all';
/**
 * Every career path is a list of these. Scope: self = the monster; post = everyone in the same fight; dungeon = the
 * dungeon it is stationed in; company = everywhere. Percent values for scaling stats, points for crit/critdmg/dodge.
 */
export type CareerEffect =
  | { kind: 'stat_pct'; stat: CareerStat; value: number } // self
  | { kind: 'taunt' } // self: draws attacks
  | { kind: 'shield_start'; value: number } // self: shield of value% max HP when a fight starts
  | { kind: 'ignore_def'; value: number } // self: ignores value% of the target's defence / resistance
  | { kind: 'skill_level'; value: number } // self: raid skills fire value levels higher
  | { kind: 'heal_pct'; value: number } // self: its heals are value% stronger
  | { kind: 'lifesteal'; value: number } // self: heals value% of the damage it deals
  | { kind: 'weaken_on_hit'; value: number } // self: value% chance a hit lowers the target's attack
  | { kind: 'poison_stack' } // self: its poison stacks instead of refreshing
  | { kind: 'splash'; value: number } // self: its specials also hit every other hero for value% power
  | { kind: 'cleanse_once' } // post: once per fight, clears the statuses of the most afflicted coworker
  | { kind: 'post_stat_pct'; stat: CareerStat; value: number } // post
  | { kind: 'enemy_stat_pct'; stats: ('atk' | 'mag' | 'def' | 'res' | 'spd')[]; value: number } // post: heroes it fights (negative)
  | { kind: 'heal_post'; value: number } // post: survivors heal value% max HP after each fight
  | { kind: 'bones_per_fight'; value: number } // post: +value bones per fight
  | { kind: 'trap_pct'; value: number } // dungeon: trap damage +value%
  | { kind: 'room_cost_pct'; value: number } // dungeon: room and trap upgrades −value%
  | { kind: 'gold_pct'; value: number } // dungeon: raid gold +value%
  | { kind: 'vault_guard'; value: number } // dungeon: vault grabs −value%
  | { kind: 'memo_pct'; value: number } // dungeon: memo gold payouts +value%
  | { kind: 'xp_pct'; value: number } // dungeon: raid XP +value%
  | { kind: 'loot_upgrade'; value: number } // dungeon: value% chance per looted item to rise one rarity
  | { kind: 'hire_pct'; value: number }; // company: hire prices −value%
export type CareerEffectKind = CareerEffect['kind'];
export interface CareerPath { id: string; name: string; effects: CareerEffect[] }

const stat = (s: CareerStat, value: number): CareerEffect => ({ kind: 'stat_pct', stat: s, value });
const post = (s: CareerStat, value: number): CareerEffect => ({ kind: 'post_stat_pct', stat: s, value });
const v = <K extends Exclude<CareerEffectKind, 'stat_pct' | 'post_stat_pct' | 'enemy_stat_pct' | 'taunt' | 'poison_stack' | 'cleanse_once'>>(kind: K, value: number) => ({ kind, value }) as CareerEffect;
const p = (id: string, name: string, ...effects: CareerEffect[]): CareerPath => ({ id, name, effects });

/** Three paths per type. The original eight follow the §12 table (ChatGPT's PR #10 proposal). */
export const CAREER_PATHS: Record<MonsterId, [CareerPath, CareerPath, CareerPath]> = {
  goblin_grunt: [p('enforcer', 'Enforcer', stat('crit', 15)), p('safety_inspector', 'Safety Inspector', v('trap_pct', 10)), p('foreman', 'Foreman', v('room_cost_pct', 10))],
  slime_intern: [p('absorption', 'Absorption Specialist', v('shield_start', 20)), p('recycling', 'Recycling Specialist', v('bones_per_fight', 3)), p('sanitation', 'Sanitation Lead', { kind: 'cleanse_once' })],
  goblin_shaman: [p('arcane_auditor', 'Arcane Auditor', v('ignore_def', 20)), p('elemental_tech', 'Elemental Technician', v('skill_level', 1)), p('ritual_coordinator', 'Ritual Coordinator', v('heal_post', 10))],
  skeleton_clerk: [p('claims_medic', 'Claims Medic', v('heal_pct', 30)), p('records_archivist', 'Records Archivist', v('xp_pct', 20)), p('compliance', 'Compliance Officer', { kind: 'enemy_stat_pct', stats: ['atk', 'mag'], value: -10 })],
  mimic_accountant: [p('revenue_collector', 'Revenue Collector', v('gold_pct', 10)), p('vault_custodian', 'Vault Custodian', v('vault_guard', 50)), p('procurement', 'Procurement Lead', v('loot_upgrade', 15))],
  imp_marketing: [p('campaign_blaster', 'Campaign Blaster', v('splash', 40)), p('brand_hexer', 'Brand Hexer', v('weaken_on_hit', 25)), p('pr_director', 'PR Director', v('memo_pct', 50))],
  ogre_bouncer: [p('enforcer', 'Enforcer', { kind: 'taunt' }, stat('hp', 20)), p('security', 'Security Specialist', stat('def', 15), stat('res', 15)), p('shift_marshal', 'Shift Marshal', post('spd', 10))],
  spider_hr: [p('toxic_relations', 'Toxic Relations', { kind: 'poison_stack' }), p('benefits', 'Benefits Specialist', post('all', 5)), p('recruitment', 'Recruitment Lead', v('hire_pct', 10))],
  // v0.7 roster: Uncommon
  hellhound_courier: [p('express', 'Express Delivery', stat('spd', 15)), p('pack_leader', 'Pack Leader', post('atk', 8)), p('bloodhound', 'Bloodhound', v('lifesteal', 15))],
  gargoyle_night_guard: [p('stone_wall', 'Stone Wall', stat('def', 20)), p('watchman', 'Watchman', v('shield_start', 15)), p('rooftop_patrol', 'Rooftop Patrol', v('vault_guard', 30))],
  kobold_trap_technician: [p('rigging', 'Rigging Engineer', v('trap_pct', 15)), p('maintenance', 'Maintenance Lead', v('room_cost_pct', 12)), p('demolitions', 'Demolitions Expert', v('ignore_def', 25))],
  orc_union_rep: [p('shop_steward', 'Shop Steward', post('hp', 8)), p('strike_organiser', 'Strike Organiser', stat('atk', 15)), p('bargaining', 'Collective Bargaining', v('gold_pct', 8))],
  mummy_records_clerk: [p('archive_keeper', 'Archive Keeper', v('xp_pct', 15)), p('preservation', 'Preservation Expert', stat('hp', 20)), p('curse_dept', 'Curse Department', v('weaken_on_hit', 20))],
  gremlin_it: [p('network_admin', 'Network Admin', v('skill_level', 1)), p('patch_tuesday', 'Patch Tuesday', v('heal_post', 8)), p('hacker', 'Penetration Tester', v('ignore_def', 20))],
  cultist_compliance_officer: [p('ritual_auditor', 'Ritual Auditor', v('heal_pct', 25)), p('policy_enforcer', 'Policy Enforcer', { kind: 'enemy_stat_pct', stats: ['def', 'res'], value: -10 }), p('tithe_collector', 'Tithe Collector', v('gold_pct', 8))],
  wisp_consultant: [p('strategy', 'Strategy Consultant', post('crit', 5)), p('lead_generation', 'Lead Generation', v('loot_upgrade', 10)), p('smoke_mirrors', 'Smoke and Mirrors', stat('dodge', 10))],
  // Rare
  succubus_sales_rep: [p('closer', 'Closer', stat('crit', 12)), p('upsell', 'Upsell Specialist', v('gold_pct', 12)), p('retention', 'Retention Specialist', v('lifesteal', 15))],
  lich_accountant: [p('ledger_keeper', 'Ledger Keeper', v('bones_per_fight', 4)), p('undying_assets', 'Undying Assets', v('shield_start', 20)), p('deferred_comp', 'Deferred Compensation', v('heal_post', 10))],
  minotaur_middle_manager: [p('performance', 'Performance Manager', post('atk', 10)), p('escalation', 'Escalation Path', stat('atk', 20)), p('maze_planner', 'Maze Planner', v('room_cost_pct', 10))],
  werewolf_night_lead: [p('pack_mentality', 'Pack Mentality', post('atk', 8)), p('full_moon', 'Full Moon Overtime', stat('critdmg', 30)), p('night_watch', 'Night Watch', stat('dodge', 8))],
  banshee_receptionist: [p('front_desk', 'Front Desk', { kind: 'enemy_stat_pct', stats: ['spd'], value: -10 }), p('hold_music', 'Hold Music', v('skill_level', 1)), p('call_screening', 'Call Screening', v('shield_start', 15))],
  plague_doctor: [p('occupational_health', 'Occupational Health', v('heal_pct', 30)), p('quarantine', 'Quarantine Officer', { kind: 'cleanse_once' }), p('field_medic', 'Field Medic', v('heal_post', 10))],
  brimstone_golem_doorman: [p('bouncer_protocol', 'Bouncer Protocol', stat('hp', 25)), p('heat_shield', 'Heat Shield', stat('res', 25)), p('furnace_duty', 'Furnace Duty', v('trap_pct', 10))],
  wraith_auditor: [p('forensic', 'Forensic Auditor', v('ignore_def', 25)), p('hostile_review', 'Hostile Review', v('weaken_on_hit', 25)), p('ghost_writer', 'Ghost Writer', v('memo_pct', 40))],
  // Epic
  fallen_angel_chaplain: [p('last_rites', 'Last Rites', v('heal_pct', 35)), p('guardian', 'Guardian Angel', post('def', 10)), p('benediction', 'Benediction', v('heal_post', 12))],
  beholder_auditor: [p('eye_for_detail', 'Eye for Detail', stat('crit', 15)), p('oversight', 'Oversight Committee', { kind: 'enemy_stat_pct', stats: ['atk', 'mag'], value: -10 }), p('many_eyed', 'Many-Eyed Review', v('splash', 30))],
  djinn_concierge: [p('wish_fulfilment', 'Wish Fulfilment', v('gold_pct', 15)), p('room_service', 'Room Service', v('heal_post', 10)), p('lamp_upgrade', 'Lamp Upgrade', v('loot_upgrade', 15))],
  chimera_liaison: [p('cross_functional', 'Cross-Functional Lead', post('all', 6)), p('three_heads', 'Three Heads Better', stat('atk', 15)), p('synergy', 'Synergy Officer', v('skill_level', 1))],
  // Legendary
  hydra_board_member: [p('hostile_takeover', 'Hostile Takeover', stat('hp', 25)), p('portfolio', 'Diversified Portfolio', post('hp', 10)), p('golden_parachute', 'Golden Parachute', v('shield_start', 25))],
  dragon_cfo: [p('treasure_hoarder', 'Treasure Hoarder', v('gold_pct', 20)), p('fire_sale', 'Fire Sale', v('splash', 35)), p('audit_committee', 'Audit Committee', v('ignore_def', 30))],
  kraken_logistics_chief: [p('supply_chain', 'Supply Chain', v('bones_per_fight', 6)), p('deep_logistics', 'Deep Logistics', post('spd', 10)), p('freight', 'Freight Handler', stat('def', 20))],
  archdemon_vp: [p('executive_presence', 'Executive Presence', post('all', 8)), p('restructuring', 'Hostile Restructuring', { kind: 'enemy_stat_pct', stats: ['def', 'res'], value: -15 }), p('stock_options', 'Stock Options', v('gold_pct', 15))],
};

/**
 * v0.8 exploit fix X-06: every stacking career effect has a ceiling, shown in its career text. Dungeon scope sums every
 * monster stationed in the dungeon; post scope sums one fight's crew; company scope sums the whole staff. The gold, XP,
 * memo, bones and heal ceilings are new (36 Revenue Collectors were +360% raid gold); the others are the v0.7 caps.
 */
export const CAREER_CAPS = {
  gold_pct: { max: 50, scope: 'dungeon' }, xp_pct: { max: 50, scope: 'dungeon' }, memo_pct: { max: 100, scope: 'dungeon' },
  vault_guard: { max: 90, scope: 'dungeon' }, loot_upgrade: { max: 60, scope: 'dungeon' }, trap_pct: { max: 60, scope: 'dungeon' },
  room_cost_pct: { max: 50, scope: 'dungeon' }, hire_pct: { max: 30, scope: 'company' },
  bones_per_fight: { max: 12, scope: 'post' }, heal_post: { max: 30, scope: 'post' },
} as const satisfies Partial<Record<CareerEffectKind, { max: number; scope: 'dungeon' | 'post' | 'company' }>>;
export type CappedCareerKind = keyof typeof CAREER_CAPS;
/** `total` held to the career cap of `kind`. */
export const capCareer = (kind: CappedCareerKind, total: number) => Math.min(CAREER_CAPS[kind].max, total);
const capNote = (kind: CareerEffectKind) => {
  const cap = (CAREER_CAPS as Partial<Record<CareerEffectKind, { max: number; scope: string }>>)[kind];
  if (!cap) return '';
  const sign = kind === 'room_cost_pct' || kind === 'hire_pct' || kind === 'vault_guard' ? '−' : kind === 'loot_upgrade' ? '' : '+';
  const unit = kind === 'bones_per_fight' ? '' : '%';
  return ` (${cap.scope} max ${sign}${cap.max}${unit})`;
};

const STAT_WORDS: Record<CareerStat, string> = { all: 'all stats', hp: 'HP', atk: 'attack', def: 'defence', mag: 'magic', res: 'resistance', spd: 'speed', crit: 'crit chance', critdmg: 'crit damage', dodge: 'dodge' };
const POINTS = new Set<CareerStat>(['crit', 'critdmg', 'dodge']);
const amount = (s: CareerStat, value: number) => `${value > 0 ? '+' : ''}${value}${POINTS.has(s) ? ' points' : '%'}`;
/** Plain-words description of one effect (UI and tests). */
export function careerEffectText(e: CareerEffect): string {
  switch (e.kind) {
    case 'stat_pct': return `${amount(e.stat, e.value)} ${STAT_WORDS[e.stat]}`;
    case 'post_stat_pct': return `everyone in its fights ${amount(e.stat, e.value)} ${STAT_WORDS[e.stat]}`;
    case 'enemy_stat_pct': return `heroes it fights ${e.value}% ${e.stats.map(s => STAT_WORDS[s]).join(' and ')}`;
    case 'taunt': return 'draws attacks';
    case 'shield_start': return `starts each fight with a ${e.value}% shield`;
    case 'ignore_def': return `ignores ${e.value}% of defence and resistance`;
    case 'skill_level': return `raid skills +${e.value} level`;
    case 'heal_pct': return `heals +${e.value}%`;
    case 'lifesteal': return `heals ${e.value}% of damage dealt`;
    case 'weaken_on_hit': return `${e.value}% chance its hits lower attack`;
    case 'poison_stack': return 'its poison stacks';
    case 'splash': return `specials also hit every hero for ${e.value}%`;
    case 'cleanse_once': return 'once per fight, cures a coworker’s statuses';
    case 'heal_post': return `its post heals ${e.value}% after each fight`;
    case 'bones_per_fight': return `extra bones per fight (${e.value} board moves' worth)`;
    case 'trap_pct': return `traps in its dungeon +${e.value}% damage`;
    case 'room_cost_pct': return `room and trap upgrades in its dungeon −${e.value}%`;
    case 'gold_pct': return `raid gold in its dungeon +${e.value}%`;
    case 'vault_guard': return `vault grabs in its dungeon −${e.value}%`;
    case 'memo_pct': return `memo gold in its dungeon +${e.value}%`;
    case 'xp_pct': return `raid XP in its dungeon +${e.value}%`;
    case 'loot_upgrade': return `${e.value}% chance per looted item to rise a rarity`;
    case 'hire_pct': return `hiring −${e.value}%`;
  }
}
/** v0.8 X-06: the effect's text with its stacking cap, as the career panel shows it. */
export const careerEffectWithCap = (e: CareerEffect) => careerEffectText(e) + capNote(e.kind);
export const careerPathText = (path: CareerPath) => path.effects.map(careerEffectWithCap).join(', ');

export const careerPaths = (type: MonsterId): CareerPath[] => CAREER_PATHS[type] ?? [];
export const careerPath = (type: MonsterId, id: string | undefined): CareerPath | undefined => (id ? careerPaths(type).find(x => x.id === id) : undefined);
export const careerOf = (m: Pick<MonsterInstance, 'type' | 'career'>) => careerPath(m.type, m.career);
export const careerEffects = (m: Pick<MonsterInstance, 'type' | 'career'>): CareerEffect[] => careerOf(m)?.effects ?? [];
/** Sum of `value` over effects of one kind (for the simple numeric kinds). */
export function effectSum(effects: CareerEffect[], kind: CareerEffectKind): number {
  return effects.reduce((t, e) => t + (e.kind === kind && 'value' in e && typeof e.value === 'number' ? e.value : 0), 0);
}

// ---------- actions (pure; player-readable errors) ----------
const fail = (message: string): never => { throw new Error(message); };
const findMonster = (c: CompanyState, uid: string): MonsterInstance => c.monsters.find(m => m.uid === uid) ?? fail('No such monster.');
const replace = (c: CompanyState, m: MonsterInstance): CompanyState => ({ ...c, monsters: c.monsters.map(x => (x.uid === m.uid ? m : x)) });
const isRaiding = (c: CompanyState) => !!c.raid;

/** Pick a career path for the first time (free, at Associate). */
export function chooseCareer(c: CompanyState, uid: string, pathId: string): CompanyState {
  const m = findMonster(c, uid);
  if (isRaiding(c)) fail('Career changes wait until the raid is over.'); // review M3
  if (m.career) fail('This employee already has a career path. Use a respec to change it.');
  if (m.level < CAREER_UNLOCK_LEVEL) fail(`Career paths open at level ${CAREER_UNLOCK_LEVEL} (Associate).`);
  const path = careerPath(m.type, pathId) ?? fail('That is not one of this employee’s career paths.');
  return replace(c, { ...m, career: path!.id });
}
/**
 * Switch to another path. v1.0 (Tommy, 2026-12-26): a monster's first change is free, then each costs `RESPEC_GEMS`
 * (careerAuto.ts `careerChangeCost`; counted on `careerChanges`).
 */
export function respecCareer(c: CompanyState, uid: string, pathId: string): CompanyState {
  const m = findMonster(c, uid);
  if (!m.career) fail('Choose a first career path before respeccing.');
  const path = careerPath(m.type, pathId) ?? fail('That is not one of this employee’s career paths.');
  if (path!.id === m.career) fail('Already on that career path.');
  if (isRaiding(c)) fail('Career changes wait until the raid is over.');
  const changes = Math.max(0, Math.floor(m.careerChanges ?? 0));
  const cost = changes > 0 ? RESPEC_GEMS : 0;
  if ((c.gems ?? 0) < cost) fail(`A career change costs ${cost} gems.`);
  return replace({ ...c, gems: (c.gems ?? 0) - cost }, { ...m, career: path!.id, careerChanges: changes + 1 });
}
/** Career Renewal: at the level cap, back to level 1 with +1 star; everything else is kept. */
export function renewCareer(c: CompanyState, uid: string): CompanyState {
  const m = findMonster(c, uid);
  const cap = monsterLevelCap(c, m);
  if (m.level < cap) fail(`Career Renewal opens at the level cap (${cap}).`);
  if (!crewGradeOpen(c, monsterRarity(m))) fail(whyCapped(c, 'crewGrade', monsterRarity(m)) ?? 'This employee is over the crew grade cap.'); // v1 E8: frozen
  if (isRaiding(c)) fail('Career Renewal waits until the raid is over.');
  const stars = renewalStars(m), cost = renewalCost(stars);
  if (c.souls < cost) fail(`Career Renewal costs ${cost} souls.`);
  return replace({ ...c, souls: c.souls - cost }, { ...m, level: 1, xp: 0, renewals: stars + 1 });
}

// ---------- where effects apply ----------
const staffOf = (d: DungeonState) => new Set([...Object.values(d.rooms).flat(), ...d.bosses.mini, ...d.bosses.mid, ...d.bosses.final]);
/** Career effects of every monster stationed in a dungeon. */
// Q2 perf (full crews): a pure function of the company's monster list and the dungeon (both immutable), read on every
// room-upgrade price, so it is cached per (monsters array, dungeon object). Callers only read the list.
const CAREER_EFFECTS = new WeakMap<readonly unknown[], WeakMap<DungeonState, CareerEffect[]>>();
export function dungeonCareerEffects(c: CompanyState, d: DungeonState): CareerEffect[] {
  let byDungeon = CAREER_EFFECTS.get(c.monsters);
  if (!byDungeon) { byDungeon = new WeakMap(); CAREER_EFFECTS.set(c.monsters, byDungeon); }
  const hit = byDungeon.get(d);
  if (hit) return hit;
  const staff = staffOf(d);
  const out = c.monsters.filter(m => staff.has(m.uid)).flatMap(m => careerEffects(m));
  byDungeon.set(d, out);
  return out;
}
export const dungeonCareerSum = (c: CompanyState, d: DungeonState, kind: CareerEffectKind) => effectSum(dungeonCareerEffects(c, d), kind);
/** v0.8 X-06: a dungeon-scope career total after its cap (what raids actually apply). */
export const dungeonCareerPct = (c: CompanyState, d: DungeonState, kind: CappedCareerKind) => capCareer(kind, dungeonCareerSum(c, d, kind));
/** Trap damage bonus in a dungeon: +15% per Trapcraft monster stationed there plus trap careers, capped at +60%. */
export function trapBonusPct(c: CompanyState, d: DungeonState): number {
  const staff = staffOf(d);
  const crafters = c.monsters.filter(m => staff.has(m.uid) && MONSTERS[m.type]?.special === 'trapcraft').length;
  return capCareer('trap_pct', 15 * crafters + dungeonCareerSum(c, d, 'trap_pct'));
}
/** Hire discount from Recruitment careers anywhere in the company (capped at 30%). */
export const hireDiscountPct = (c: CompanyState) => capCareer('hire_pct', effectSum(c.monsters.flatMap(m => careerEffects(m)), 'hire_pct'));
