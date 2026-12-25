/** P7–P9 proposal runner. Combat uses the released engine with bounded proxies for optional v2 in-battle hooks. */
import { createRng, type SeededRng } from '../../../src/engine/rng';
import { simulateBattle, type BattleMods, type Combatant } from '../../../src/v04/engine/battle';
import { CLASSES, MONSTERS, TUNING } from '../../../src/v04/engine/data';
import { RAID } from '../../../src/v04/engine/data05';
import { CLASS_RESIST } from '../../../src/v04/engine/skills';
import { FOE_POOLS, TIER_DAYS, VISIT, D20, PACE } from '../../../src/v04/engine/siteVisitData';
import { STAT_KEYS, type ClassId, type MonsterId, type SkillId, type Stats } from '../../../src/v04/engine/types';
import { activeCount, CARD_BY_ID, dealCards, fileCard, MERGERS, PACTS, scoreCard, setCount, shredCard, V2_CARDS, type Card, type Deck, type PickPolicy } from './siteVisitV2Cards';
import { choiceValue, drawEvent, EVENT_BY_ID, resolveEventChoice, type EventChoice, type EventHistory, type EventKind, type Operation, type VisitEvent } from './siteVisitV2Events';
import { drawKit, equipBest, expectedAgent, kitEffect, mergeKit, metaBonus, PERSONALITIES, termIntelMultiplier,
  type AgentMeta, type Chaperone, type ContractTerm, type KitItem, type Personality } from './siteVisitV2Agents';
import type { VisitResult } from './siteVisit';

export interface Rival { id: string; chapter: number; tune: { enemyHp?: number; enemyHit?: number; dayGrowth?: number;
  elite?: { hp: number; hit: number }; boss?: { hp: number; hit: number }; ambush?: { hp: number; hit: number } } }
export interface VisitChoices {
  cards?: Readonly<Record<number, string>>;
  events?: Readonly<Record<string, string>>;
  shred?: Readonly<Record<number, string>>;
  reroll?: readonly number[];
  redTape?: Readonly<Record<number, -1 | 1>>;
  secret?: readonly number[];
}
export interface V2Options {
  rival: Rival;
  metaPct: number;
  policy?: PickPolicy;
  maxDay?: number;
  chapterStep?: number;
  tierEvery?: number;
  rewards?: { reCap: number; intelPerDay: number; intelElite: number; intelBoss: number; intelMilestone: number };
  terms?: readonly ContractTerm[];
  termsUnlocked?: boolean;
  choices?: VisitChoices;
  personality?: Personality;
  chaperone?: Chaperone;
  chaperoneLevel?: number;
  agent?: AgentMeta;
  pins?: readonly string[];
  secondPin?: boolean;
  mergerClearance?: boolean;
  extraDraft?: boolean;
  shredderAccess?: boolean;
}

export interface V2Result extends VisitResult {
  intel: number;
  reRaw: number;
  survived: number;
  terms: ContractTerm[];
  mergers: number;
  firstMergerDay: number | null;
  events: [number, string, string][];
  cards: string[];
  ceoBuild: string[];
  shredded: string[];
  equipment: string[];
  chaperoneActions: number;
  chaperoneLevel: number;
  redTapeSpent: number;
  secretRooms: number;
  pacts: number;
  personality: Personality;
  recruitLook: boolean;
  revealedDays: number;
}

type DayKind = 'start' | 'enemy' | 'lost_property' | 'break_room' | 'procurement' | 'mystery' | 'ambush' | 'elite' | 'boss' | 'rest';
interface Buff { amount: number; until: number; uses?: number }
const ACTIVE_PROXY: Readonly<Record<string, SkillId>> = { shredder: 'paper_cut', coffee_spill: 'fireball', hold_music: 'ice_shard', audit_trail: 'arcane_memo' };
/** The preview battle engine has no per-skill cadence/mark hooks. These conserve approximate damage/control budgets. */
const MERGER_SKILL_POWER: Record<string, number> = { burnout: 0.35, cold_shoulder: 0.25, static_office: 0.20,
  toxic_positivity: 0.22, paper_trail: 0.25, star_performer: 0.35, policy_update: 0.34, restructuring: 0.37 };
// Only the proposal scales contested class contracts here, keeping the released v1 rates intact.
export const V2_CLASS_KIT: Record<ClassId, readonly [number, number]> = { ...VISIT.classKit, cleric: [1.35, 1.2] };
export const MODEL_TUNING = { foeScale: 1.0, ceoScale: 1.03, maxDayXp: 1.0, activeBoost: 1.0 };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const draw = <T>(rng: SeededRng, items: readonly T[]) => items[Math.floor(rng.nextFloat() * items.length)];
const V2_DAY_NAMES = { enemy: 'enemy', treasure: 'lost_property', shrine: 'break_room', merchant: 'procurement',
  mystery: 'mystery', ambush: 'ambush' } as const;
const D20_KINDS = D20.flatMap(({ kind, faces }) => Array.from({ length: faces }, () => V2_DAY_NAMES[kind]));
const dayRoll = (roll: number): DayKind => D20_KINDS[roll - 1]!;

function enemy(type: MonsterId, scale: number, hp: number, hit: number, boss = false): Combatant {
  const spec = MONSTERS[type];
  const stats = { ...spec.base };
  for (const key of ['hp', 'def', 'res'] as const) stats[key] *= TUNING.crewStatMult * scale * (key === 'hp' ? hp : 1);
  for (const key of ['atk', 'mag'] as const) stats[key] *= TUNING.crewStatMult * scale * hit;
  return { id: '', side: 'enemy', name: type, kind: type, slot: 0, role: spec.role, attack: spec.attack,
    special: spec.special, taunt: spec.taunt, targetsBack: spec.targetsBack, stats, hp: Math.round(stats.hp), boss };
}

export function playV2Visit(seed: string, cls: ClassId, options: V2Options): V2Result {
  const { rival, choices } = options;
  const rewards = options.rewards ?? { reCap: VISIT.reCap, intelPerDay: 1, intelElite: 6, intelBoss: 25, intelMilestone: 10 };
  const policy = options.policy ?? 'balanced';
  const limit = options.maxDay ?? 60;
  const terms = options.termsUnlocked ? [...new Set(options.terms ?? [])] : [];
  const enabled = new Set(terms);
  const seedKey = `${seed}:${cls}:${rival.id}`;
  const personality = options.personality ?? draw(createRng(seedKey, 'sv-personality'), PERSONALITIES)!;
  const chaperone = options.chaperone ?? 'slime';
  const targetMerger = draw(createRng(seedKey, 'sv-merger-focus'), MERGERS);
  let chaperoneLevel = clamp(options.chaperoneLevel ?? 1, 1, 10);
  const entered = options.agent ?? expectedAgent(options.metaPct);
  const agent = { ...entered, kit: { ...entered.kit } };
  const ownedKit: KitItem[] = [];
  const spec = CLASSES[cls];
  const rareRng = createRng(seedKey, 'sv-rare');
  const history: EventHistory = { seen: new Set(), rareSeen: false, rareMisses: 0 };
  const deck: Deck = { owned: new Map(), shredded: new Set(), picks: 0, dryPicks: 0, epicOffers: 0, mergers: 0,
    rerolls: VISIT.rerolls + Number(agent.seniority >= 6) + Number(Boolean(options.extraDraft))
      + Number(personality === 'fidgety' || personality === 'dramatic') - Number(enabled.has('one_fewer_reroll')),
    shred: 1 + Number(Boolean(options.shredderAccess)), reviseBonus: false, shredBonus: false,
    revive: false, reviveConsumed: false };
  const kinds: Record<string, number> = {};
  const eventLog: V2Result['events'] = [];
  const buffs = new Map<string, Buff>();
  let level = 1, xp = 0, hp = 0, cash = 0, day = 1, survived = 0, fights = 0, actions = 0, bosses = 0, elites = 0;
  let seconds1 = 0, seconds4 = 0, re = 0, eventIntel = 0, redTape = VISIT.redTapeStart as number, keycards = 0;
  let secretRooms = 0, redTapeSpent = 0, pacts = 0, chaperoneActions = 0, revealedDays = personality === 'cautious' ? 1 : 0;
  let pastRest = false, usedWellness = false, force: { kind: string; until: number } | undefined;
  let recruitLook = false, investment = 0, rewound = false, expires = 0;
  let firstMergerDay: number | null = null;
  let ceoBuild: string[] = [];
  const own = (id: string) => deck.owned.has(id);
  const benefit = (name: string) => {
    const effect = buffs.get(name);
    return effect && effect.until >= day && effect.uses !== 0 ? effect.amount : 0;
  };
  const consume = (name: string) => {
    const amount = benefit(name);
    const effect = buffs.get(name);
    if (effect?.uses) effect.uses--;
    return amount;
  };
  const preferred = (options.pins ?? []).slice(0, agent.seniority >= 8 || options.secondPin ? 2 : agent.seniority >= 3 ? 1 : 0);
  const addTime = (one: number, four: number) => { seconds1 += one; seconds4 += four; };
  const adjustTape = (amount: number) => {
    if (amount < 0) redTapeSpent += Math.min(redTape, -amount);
    redTape = clamp(redTape + amount, 0, VISIT.redTapeMax);
  };

  function build(kind?: DayKind) {
    const stats = { ...spec.base };
    const [kitHp, kitHit] = V2_CLASS_KIT[cls];
    const growth = (1 + VISIT.levelGrowthPct / 100 * (level - 1)) * (1 + metaBonus(agent) / 100);
    const hpScale = VISIT.heroBase * RAID.heroHpMult * RAID.sizeMult[1]! * growth;
    const hitScale = VISIT.heroBase * Math.sqrt(RAID.sizeMult[1]!) * growth;
    for (const key of ['hp', 'def', 'res'] as const) stats[key] *= hpScale * (key === 'hp' ? kitHp : 1);
    for (const key of ['atk', 'mag'] as const) stats[key] *= hitScale * kitHit;
    const mods: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: kitEffect(agent.kit, 'shield') * 2,
      executeBelow: 0, reviveCharges: deck.revive ? 1 : 0, reviveHpPct: own('golden_handshake') && own('severance_package') ? 60 : 40,
      skills: [], skillPower: MODEL_TUNING.activeBoost + kitEffect(agent.kit, 'skill') * 0.03 };
    const pct: Partial<Stats> = {};
    const inc = (key: keyof Stats, value: number) => { pct[key] = (pct[key] ?? 0) + value; };
    const depts: Record<string, number> = {};
    let after = 0, gold = 7 * kitEffect(agent.kit, 'cash');
    for (const [id, count] of deck.owned) {
      const card = CARD_BY_ID.get(id)!;
      const skill = card.active ?? card.base ?? ACTIVE_PROXY[id];
      if (skill && !benefit('suspendActive')) {
        const existing = mods.skills!.find(entry => entry.id === skill);
        const rank = card.group === 'merger' ? 5 : count;
        if (!existing) mods.skills!.push({ id: skill, level: rank });
        else {
          existing.level = Math.max(existing.level, rank);
          mods.skillPower! += 0.08 * Math.min(existing.level, rank);
        }
        if (card.dept) depts[card.dept] = (depts[card.dept] ?? 0) + 1;
        if (card.group === 'merger') mods.skillPower! += MERGER_SKILL_POWER[id] ?? 0;
      }
      for (const effect of card.passive ?? []) {
        switch (effect.t) {
          case 'stat': for (const key of effect.stat) inc(key, effect.pct * count); break;
          case 'mod': mods[effect.key] += effect.value * count; break;
          case 'execute': mods.executeBelow = Math.max(mods.executeBelow, effect.value); break;
          case 'heal': after += effect.pct * count; break;
          case 'gold': gold += effect.pct * count; break;
          case 'pt': stats[effect.stat] += effect.value * count; break;
          case 'skillPower': mods.skillPower! += effect.pct * count / 100; break;
          case 'revive': break;
        }
      }
    }
    for (const count of Object.values(depts)) {
      const effective = count + benefit('dept');
      mods.skillPower! += effective >= 3 || effective >= 2 && own('synergy_consultant') ? 0.25 : effective >= 2 ? 0.1 : 0;
    }
    if (setCount(deck, 'wellness') >= 2) inc('hp', 5);
    if (setCount(deck, 'wellness') >= 3) after += 5;
    if (setCount(deck, 'safety') >= 2) mods.shieldStart += 10;
    if (setCount(deck, 'safety') >= 3) mods.shieldStart += 7; // first-hit block proxy
    if (setCount(deck, 'safety') >= 4) inc('def', 10);
    if (setCount(deck, 'performance') >= 2) stats.crit += 5;
    if (setCount(deck, 'performance') >= 3) stats.critdmg += 15;
    if (setCount(deck, 'flexible') >= 2) stats.dodge += 5;
    if (setCount(deck, 'flexible') >= 3) inc('spd', 10);
    if (setCount(deck, 'flexible') >= 4) mods.ambush = true;
    if (setCount(deck, 'politics') >= 2) mods.lifesteal += 4;
    if (setCount(deck, 'politics') >= 3) mods.thorns += 10;
    if (setCount(deck, 'politics') >= 4) mods.doubleStrike += 5;
    inc('spd', benefit('fightSpeed') + kitEffect(agent.kit, 'speed') * 2);
    if (personality === 'hearty') inc('hp', 8);
    if (personality === 'hyper' && day <= 10) inc('spd', 10);
    if (personality === 'lazy') inc('spd', -5);
    if (personality === 'bookish' && depts.paperwork) mods.skillPower! += 0.05;
    if (personality === 'greedy') gold += 20;
    const belowHalf = hp > 0 && hp < stats.hp / 2;
    if (personality === 'stubborn' && belowHalf) inc('def', 10);
    if (own('senior_barbarian') && belowHalf) { inc('atk', 25); inc('mag', 25); }
    const major = kind === 'boss' || kind === 'elite';
    if (major && own('whistleblower')) mods.thorns += 25;
    const attackPct = (major && own('lanyard_of_authority') ? 15 : 0) + (pastRest && own('hot_desk') ? 15 : 0)
      + (own('overtime_approved') ? Math.max(0, day - 30) * 2 : 0) + (own('morale_officer') ? level : 0);
    inc('atk', attackPct); inc('mag', attackPct);
    if (own('inbox_zero') && mods.skills!.length) mods.skillPower! += 0.08; // earlier first activation proxy
    if (own('static_office')) mods.thorns += 6;
    if (own('toxic_positivity')) mods.lifesteal += 4;
    if (own('paper_trail')) stats.crit += 4;
    if (own('star_performer')) mods.doubleStrike += 8;
    if (own('policy_update')) inc('mag', 4);
    if (own('restructuring')) stats.crit += 8;
    for (const key of STAT_KEYS) stats[key] *= Math.max(0.1, 1 + ((pct[key] ?? 0) + benefit(key)) / 100);
    stats.crit = Math.min(100, stats.crit);
    stats.dodge = Math.min(60, stats.dodge);
    return { stats, mods, after, gold };
  }

  function maxHp(): number {
    const growth = (1 + VISIT.levelGrowthPct / 100 * (level - 1)) * (1 + metaBonus(agent) / 100);
    const base = spec.base.hp * (VISIT.heroBase * RAID.heroHpMult * RAID.sizeMult[1]! * growth * V2_CLASS_KIT[cls][0]);
    let bonus = 0;
    for (const [id, count] of deck.owned) {
      for (const effect of CARD_BY_ID.get(id)!.passive ?? []) {
        if (effect.t === 'stat' && effect.stat.includes('hp')) bonus += effect.pct * count;
      }
    }
    if (setCount(deck, 'wellness') >= 2) bonus += 5;
    if (personality === 'hearty') bonus += 8;
    return Math.round(base * Math.max(0.1, 1 + (bonus + benefit('hp')) / 100));
  }
  function heal(pct: number) { hp = Math.min(maxHp(), hp + Math.round(maxHp() * pct / 100)); }
  function injury(pct: number) { hp = Math.max(1, hp - Math.round(maxHp() * pct / 100)); }
  function healthChange(action: () => void) {
    const before = maxHp();
    action();
    const after = maxHp();
    hp = clamp(hp + (after - before), 1, after);
  }
  function restHeal(pct: number): number {
    const boost = (personality === 'reckless' ? -10 : personality === 'lazy' ? 15 : 0) + benefit('restHeal')
      + 2.5 * kitEffect(agent.kit, 'rest') + (own('senior_cleric') ? 25 : 0);
    return Math.max(0, pct * (1 + boost / 100) * (own('zero_hours_contract') ? 0.5 : 1));
  }

  function promote(rarity = 'any') {
    const first = deck.picks === 0;
    const slots = rarity === 'executive_two' ? 2 : first && (personality === 'methodical' || kitEffect(agent.kit, 'hand')) ? 4
      : 3 + Number(rarity === 'shop' && setCount(deck, 'admin') >= 2);
    const rules = { cls, seniority: agent.seniority, day, clearance: Boolean(options.mergerClearance),
      lockedPassives: day <= expires, pins: preferred, executive: ['rare', 'epic', 'executive', 'executive_two', 'merger_or_rare', 'unseen'].includes(rarity), size: slots };
    const pickNumber = deck.picks + 1;
    let attempt = 0;
    const drawHand = () => {
      const draftRng = createRng(seedKey, `sv-draft:${pickNumber}:${attempt++}`);
      const hand = dealCards(deck, rules, draftRng,
        rarity === 'common' || rarity === 'rare' || rarity === 'epic' ? rarity : undefined, rarity === 'unseen');
      return hand;
    };
    let hand = drawHand();
    const context = { health: Math.min(1, hp / maxHp()), day, targetMerger };
    const score = (card: Card) => scoreCard(deck, card, policy, context);
    const weakHand = () => Math.max(...hand.map(score)) < 48;
    const shred = hand.find(card => card.id === choices?.shred?.[pickNumber]);
    if (shred && shredCard(deck, shred)) hand = drawHand();
    if (!shred && policy === 'merger' && targetMerger && day < 25 && own(targetMerger.base!)
      && !own(targetMerger.catalyst!) && hand.length > 1 && weakHand() && shredCard(deck, hand.at(-1)!)) hand = drawHand();
    if (deck.rerolls > 0 && !own('middle_management') && !benefit('noRerolls')
      && (choices?.reroll?.includes(pickNumber) || policy !== 'random' && weakHand())) {
      deck.rerolls--;
      hand = drawHand();
    }
    const explicit = hand.find(card => card.id === choices?.cards?.[pickNumber]);
    const proposal = hand.find(card => card.group === 'merger');
    const selected = explicit ?? (policy === 'random' ? draw(createRng(seedKey, `sv-pick:${pickNumber}`), hand)
      : proposal ?? [...hand].sort((a, b) => score(b) - score(a))[0]);
    deck.picks++;
    addTime((PACE.pickMs + PACE.stampMs) / 1000, (PACE.pickMs + PACE.stampMs / 4) / 1000);
    const epic = hand.some(card => card.rarity === 'epic' && card.group !== 'merger');
    deck.dryPicks = epic ? 0 : Math.min(3, deck.dryPicks + 1);
    deck.epicOffers += Number(epic);
    if (!selected) return;
    healthChange(() => {
      fileCard(deck, selected);
      if (selected.group === 'merger') firstMergerDay ??= day;
      if (benefit('doublePassive') && selected.group === 'passive' && deck.owned.get(selected.id)! < selected.max) fileCard(deck, selected);
    });
    if (selected.id === 'red_tape_dispenser') adjustTape(1);
    if (selected.id === 'team_lunch') cash += 10;
  }

  function gainXp(amount: number) {
    xp += amount * MODEL_TUNING.maxDayXp;
    for (;;) {
      const need = VISIT.xpBase + VISIT.xpStep * (level - 1);
      if (xp < need) break;
      xp -= need;
      healthChange(() => { level++; });
      heal(VISIT.levelHealPct);
      promote();
    }
  }

  function fight(foes: Combatant[], context: DayKind, suffix = ''): boolean {
    const built = build(context);
    const cadence = own('unpaid_intern') ? 2 : 4;
    const chaperoneScale = 1 + (chaperoneLevel - 1) / 10;
    if (chaperone === 'goblin') foes[0]!.stats.spd *= 1 - 0.04 * chaperoneScale * (4 / cadence);
    if (chaperone === 'spider') built.mods.skillPower! += 0.04 * chaperoneScale * (4 / cadence);
    if (chaperone === 'imp') { built.stats.atk *= 1 + 0.05 * chaperoneScale * (4 / cadence); built.stats.mag *= 1 + 0.05 * chaperoneScale * (4 / cadence); }
    if (personality === 'smug' && context === 'elite') foes[0]!.hp = Math.round(foes[0]!.hp * 0.95);
    const me: Combatant = { id: 'agent', side: 'crew', name: 'Field Agent', kind: cls, slot: 0, role: spec.role, attack: spec.attack,
      special: VISIT.soloSpecial[cls] ?? spec.special, taunt: spec.taunt, targetsBack: spec.targetsBack, resist: CLASS_RESIST[cls],
      stats: built.stats, hp: Math.min(hp, Math.round(built.stats.hp)) };
    const result = simulateBattle({ seed: `${seedKey}:d${day}:${suffix}`, crew: [me],
      enemies: foes.map((opponent, i) => ({ ...opponent, id: `foe${i}`, slot: i })), mods: built.mods });
    fights++;
    actions += result.actions;
    const intro = context === 'elite' || context === 'boss' ? PACE.introMs : 0;
    addTime((PACE.entranceMs + PACE.bannerMs + intro + result.actions * PACE.beatMs) / 1000,
      (PACE.entranceMs + PACE.bannerMs + intro) / 4000 + result.actions * Math.max(PACE.minBeatMs, PACE.beatMs / 4) / 1000);
    consume('fightSpeed');
    pastRest = false;
    if (result.revivesUsed) { deck.revive = false; deck.reviveConsumed = true; }
    const ownActions = result.events.filter(event => event.kind === 'action' && event.actor === 'agent').length;
    const triggers = Math.floor(ownActions / cadence);
    chaperoneActions += triggers;
    hp = result.finalHp.agent ?? 0;
    if (result.winner !== 'crew') return false;
    if (!usedWellness && setCount(deck, 'wellness') >= 4 && result.events.some(event => event.hp[0]! > 0 && event.hp[0]! < built.stats.hp / 5)) {
      usedWellness = true;
      hp = maxHp();
    }
    if (setCount(deck, 'performance') >= 4) heal(result.events.filter(event => event.crit && event.actor === 'agent').length * 2);
    if (chaperone === 'slime') heal(triggers * 4 * chaperoneScale);
    heal(built.after);
    cash += foes.length * VISIT.cashPerFoe * (1 + built.gold / 100);
    return true;
  }

  const tierAt = () => Math.min(FOE_POOLS.length - 1, Math.floor((day - 1) / TIER_DAYS) + Math.floor((rival.chapter - 1) / (options.tierEvery ?? 4)));
  const monster = (rng: SeededRng, tier: number, boostHp: number, boostHit: number, boss = false, type?: MonsterId) => {
    const pool = FOE_POOLS[clamp(tier, 0, FOE_POOLS.length - 1)]!;
    const growth = (rival.tune.dayGrowth ?? VISIT.dayGrowth) ** (day - 1) * (options.chapterStep ?? VISIT.chapterStep) ** (rival.chapter - 1);
    const multiplier = MODEL_TUNING.foeScale * (enabled.has('stronger_foes') ? 1.1 : 1);
    return enemy(type ?? draw(rng, pool)!, growth * multiplier, boostHp, boostHit, boss);
  };

  function encounter(kind: 'enemy' | 'ambush' | 'elite' | 'boss', suffix = ''): boolean {
    const rng = createRng(seedKey, `sv-foes:${day}:${kind}:${suffix}`);
    const tier = tierAt();
    if (kind === 'enemy') {
      const count = day <= 5 ? 1 : day <= 14 ? 1 + Math.floor(rng.nextFloat() * 2) : 2 + Math.floor(rng.nextFloat() * 2);
      const hp = (rival.tune.enemyHp ?? VISIT.enemyHp) * (count > 1 ? 0.75 : 1);
      const hit = (rival.tune.enemyHit ?? VISIT.enemyHit) * (count > 1 ? 0.8 : 1) * (1 + consume('nextFoeAtk') / 100);
      const foes = Array.from({ length: count }, () => monster(rng, rng.nextFloat() < 0.25 ? tier + 1 : tier, hp, hit));
      if (!fight(foes, kind, suffix)) return false;
      gainXp(VISIT.xpKill * count * (1 + tier * 0.5) * (consume('nextFightXp') || 1));
      return true;
    }
    if (kind === 'boss') {
      const boss = rival.tune.boss ?? VISIT.boss;
      // Keep the prior §14 model's CEO tier/type cycle until P5/P6 phases can be simulated.
      const type = FOE_POOLS[4]![bosses % FOE_POOLS[4]!.length]!;
      if (personality === 'dramatic') heal(5);
      if (!fight([monster(rng, tier + 1, boss.hp * MODEL_TUNING.ceoScale, boss.hit, true, type), monster(rng, tier, 0.8, 0.8)], kind, suffix)) return false;
      bosses++;
      if (bosses === 1) ceoBuild = [...deck.owned.keys()];
      re += bosses === 1 ? VISIT.reBoss : VISIT.reBoss2;
      gainXp(VISIT.xpBoss);
      heal(VISIT.bossHealPct);
      promote('executive');
      grantKit('rare', createRng(seedKey, `sv-kit:${day}:ceo`));
      return true;
    }
    const elite = kind === 'elite';
    const tune = elite ? rival.tune.elite ?? VISIT.elite : rival.tune.ambush ?? VISIT.ambush;
    const foes = [monster(rng, tier + 1, tune.hp * (1 + (elite ? consume('nextEliteHp') : 0) / 100),
      tune.hit * (1 + (elite ? consume('nextEliteAtk') : 0) / 100), true)];
    if (elite) foes.push(monster(rng, tier, 0.7, 0.8));
    // The engine's second aide (siteVisit.ts, Contract Terms 'aides'): the first aide's stats, from its own stream.
    if (elite && enabled.has('extra_elite_aide')) foes.push(monster(createRng(seedKey, `sv-aide:${day}`), tier, 0.7, 0.8));
    if (!fight(foes, kind, suffix)) return false;
    gainXp(VISIT.xpElite);
    elites++;
    if (elite) {
      re += VISIT.reElite;
      const kitRng = createRng(seedKey, `sv-kit:${day}:elite`);
      if (kitRng.nextFloat() < 0.15) grantKit('common', kitRng);
    }
    promote(elite ? 'executive' : 'any');
    return true;
  }

  function grantKit(spec: string, rng: SeededRng) {
    const choices = drawKit(rng, spec);
    healthChange(() => {
      const gained = equipBest(agent.kit, choices) ?? choices[0];
      if (gained) ownedKit.push(gained);
      for (const merged of mergeKit(ownedKit)) equipBest(agent.kit, [merged]);
    });
  }
  function legalChoice(choice: EventChoice, scale: number, manual: boolean): boolean {
    if (cash < (choice.price ?? 0) * scale) return false;
    for (const { ops } of choice.outcomes) for (const action of ops) {
      if (action.type === 'fight' && [9, 19, 29].includes((day - 1) % 30 + 1)) return false;
      if (action.type === 'red_tape' && action.amount < 0 && (!manual || redTape < -action.amount)) return false;
      if (action.type === 'replace' && ![...deck.owned].some(([id]) => CARD_BY_ID.get(id)?.group === 'passive')) return false;
      if (action.type === 'pact' && action.key === 'non_compete' && activeCount(deck) >= 4 + Number(own('senior_mage'))) return false;
    }
    return manual || !choice.pact && choice.outcomes.some(result => !result.ops.some(action => action.type === 'damage'));
  }

  function chooseCardOp(action: Operation, rng: SeededRng) {
    const group = action.key === 'active' || action.key === 'facilities' ? 'active' : 'passive';
    const current = V2_CARDS.filter(card => card.group === group && (deck.owned.get(card.id) ?? 0) > 0
      && deck.owned.get(card.id)! < card.max && (action.key !== 'facilities' || card.dept === 'facilities'));
    const card = CARD_BY_ID.get(action.key ?? '') ?? draw(rng, current);
    if (card && (deck.owned.get(card.id) ?? 0) < card.max) healthChange(() => fileCard(deck, card));
    else if (action.key === 'facilities') promote();
  }

  function setBuff(action: Operation) {
    const key = action.key!;
    const uses = ['mysteryOdds', 'fightSpeed', 'shopDiscount', 'nextEliteHp', 'nextFoeAtk', 'nextFightXp', 'nextEliteAtk', 'twoDice'].includes(key);
    const until = uses || !action.days ? Infinity : day + action.days;
    buffs.set(key, { amount: action.amount, until, uses: uses ? action.days ?? 1 : undefined });
  }

  function apply(operation: Operation, item: VisitEvent, rng: SeededRng): boolean {
    const { type, amount, key, days } = operation;
    switch (type) {
      case 'heal': heal(item.kind === 'break_room' ? restHeal(benefit('partyHeal') || amount) : amount); break;
      case 'damage': injury(amount); break;
      case 'cash': cash = Math.max(0, cash + amount); break;
      case 'xp': gainXp(amount); break;
      case 'draft': for (let i = 0; i < amount; i++) promote(item.kind === 'procurement' && key === 'any' ? 'shop' : key); break;
      case 'kit': grantKit(key ?? 'common', createRng(seedKey, `sv-kit:${day}:${item.id}`)); break;
      case 'red_tape': adjustTape(amount); break;
      case 'reroll': if (!own('middle_management') && !benefit('noRerolls')) deck.rerolls += amount; break;
      case 'shred': deck.shred += amount; break;
      case 'intel': eventIntel += amount; break;
      case 'reveal': revealedDays += amount; break;
      case 'buff': healthChange(() => setBuff(operation)); break;
      case 'next': force = { kind: key!, until: days && days > 1 ? day + days : Infinity }; break;
      case 'chaperone': chaperoneLevel = Math.min(10, chaperoneLevel + amount); break;
      case 'card': chooseCardOp(operation, rng); break;
      case 'replace': {
        const current = draw(rng, V2_CARDS.filter(card => card.group === 'passive' && own(card.id)));
        if (current) healthChange(() => {
          const count = deck.owned.get(current.id)!;
          if (count > 1) deck.owned.set(current.id, count - 1);
          else deck.owned.delete(current.id);
          if (amount > 0) {
            const replacement = draw(rng, V2_CARDS.filter(card => card.group === 'passive' && card.id !== current.id
              && card.rarity === (key === 'same' ? current.rarity : 'rare') && (deck.owned.get(card.id) ?? 0) < card.max));
            if (replacement) fileCard(deck, replacement);
          }
        });
        break;
      }
      case 'pact': {
        pacts++;
        const card = CARD_BY_ID.get(key!);
        if (card) healthChange(() => fileCard(deck, card));
        if (key === 'exclusivity_deal') expires = day + 5;
        if (key === 'non_compete') {
          const active = draw(rng, V2_CARDS.filter(candidate => candidate.group === 'active' && !own(candidate.id)));
          if (active) deck.owned.set(active.id, 3);
        }
        if (key === 'signed_for' || key === 'forge_copy') {
          // The rival-side pact prices are tracked separately from the 77 draft cards.
          healthChange(() => setBuff({ type: 'buff', key: 'hp', amount: key === 'signed_for' ? -5 : -6 }));
          chooseCardOp({ type: 'card', amount: 1, key: key === 'signed_for' ? 'active' : 'passive' }, rng);
        }
        break;
      }
      case 'fight': {
        const tier = tierAt();
        const mob = key === 'mimic' ? 'mimic_accountant' : key === 'slime' ? 'slime_intern' : key === 'skeleton' ? 'skeleton_clerk' : undefined;
        const lite = ['mimic', 'lite', 'ambush', 'mirror'].includes(key ?? '');
        const foe = monster(rng, tier + Number(lite || key === 'tier_above'), lite ? 1.35 : 0.75, 0.82, false, mob);
        if (key === 'mirror') { const stats = build().stats; foe.stats = { ...stats, hp: stats.hp * 0.8, atk: stats.atk * 0.65, mag: stats.mag * 0.65 }; foe.hp = foe.stats.hp; }
        if (!fight([foe], 'mystery', item.id)) return false;
        gainXp(lite ? 15 : 10);
        break;
      }
      case 'investment': if (day < 20) { investment += cash * amount; cash = 0; } break;
      case 'pay': re += VISIT.rePerDay * amount; break;
      case 'reset': healthChange(() => { for (const [id, buff] of buffs) if (buff.until !== Infinity || buff.uses !== undefined) buffs.delete(id); }); break;
      case 'rewind': if (!rewound) { rewound = true; force = { kind: 'reroll_day', until: day + 1 }; } break;
      case 'defector': recruitLook = true; break;
    }
    return true;
  }

  function processEvent(item: VisitEvent): boolean {
    const rng = createRng(seedKey, `sv-event:${day}:${item.id}`);
    const scale = item.kind === 'procurement' ? 1 - Math.min(70, (own('expense_account') ? 20 : 0) + consume('shopDiscount')) / 100 : 1;
    const guess = Math.max(0, (maxHp() - hp) * 100 / maxHp());
    const bonus = (personality === 'reckless' && item.kind === 'mystery' ? 10 : 0) + (own('open_door_policy') ? 10 : 0)
      + (personality === 'bookish' && ['UN1', 'M20', 'M6'].includes(item.id) || personality === 'methodical' && item.id === 'M20'
        || personality === 'greedy' && item.id === 'GC3' ? 10 : 0) + (item.kind === 'mystery' ? consume('mysteryOdds') : 0);
    const manual = choices?.events?.[`${day}:${item.id}`] ?? choices?.events?.[item.id];
    const available = item.id === 'M3' ? [...item.choices, ...PACTS.slice(1).map((pact): EventChoice => ({
      id: pact.id, pact: true, outcomes: [{ weight: 100, ops: [{ type: 'pact', amount: 1, key: pact.id }] }],
    }))] : item.choices;
    const requested = available.find(choice => choice.id === manual && legalChoice(choice, scale, true));
    const selected = requested ?? available.filter(choice => legalChoice(choice, scale, false))
      .sort((a, b) => choiceValue(b, guess, scale, bonus) - choiceValue(a, guess, scale, bonus))[0]!;
    cash -= (selected.price ?? 0) * scale;
    eventLog.push([day, item.id, selected.id]);
    addTime((PACE.eventMs + PACE.choiceMs) / 1000, (PACE.eventMs / 4 + PACE.choiceMs) / 1000);
    for (const operation of resolveEventChoice(selected, rng, bonus)) if (!apply(operation, item, rng)) return false;
    return true;
  }

  function resolveKind(kind: DayKind, suffix = ''): boolean {
    if (kind === 'start') return true;
    if (kind === 'enemy' || kind === 'ambush' || kind === 'elite' || kind === 'boss') return encounter(kind, suffix);
    if (kind === 'rest') { heal(restHeal(VISIT.restHealPct)); pastRest = true; addTime(2, 1); return true; }
    if (kind === 'break_room') pastRest = true;
    if (kind === 'lost_property') {
      if (createRng(seedKey, `sv-keycard:${day}`).nextFloat() < 0.10) keycards++;
      if (day === 15) return processEvent(EVENT_BY_ID.get('L4')!);
    }
    // The engine's toll (Contract Terms 'toll'): a Mystery takes 5% of max HP before it is seen, whatever is chosen.
    if (kind === 'mystery' && enabled.has('mystery_hp_cost')) injury(5);
    const rng = kind === 'mystery' ? rareRng : createRng(seedKey, `sv-event:${day}:deal`);
    const event = drawEvent(rng, kind as EventKind, rival.id, history, cash, () => true);
    return !event || processEvent(event);
  }

  hp = maxHp();
  adjustTape(kitEffect(agent.kit, 'tape'));
  promote();
  for (day = 1; day <= limit; day++) {
    if (day > 1 && own('business_class')) heal(2);
    if (own('burnout_culture')) injury(3);
    if (day % 10 === 0) adjustTape(1 + Number(own('red_tape_dispenser')));
    if (day === 20) cash += investment;
    if (buffs.get('draftLater')?.until === day) promote();
    addTime((PACE.walkMs + PACE.rollMs + PACE.landMs) / 1000, (PACE.walkMs + PACE.rollMs + PACE.landMs) / 4000);
    const cycle = (day - 1) % 30 + 1;
    const rollRng = createRng(seedKey, `sv-roll:${day}`);
    let roll = 1 + Math.floor(rollRng.nextFloat() * 20);
    let kind: DayKind;
    const fixed = { 1: day === 1 ? 'start' : undefined, 10: 'elite', 15: day === 15 ? 'lost_property' : undefined, 20: 'elite', 29: 'rest', 30: 'boss' } as const;
    const scheduled = fixed[cycle as keyof typeof fixed];
    if (scheduled) kind = scheduled;
    else {
      const tape = choices?.redTape?.[day];
      if (tape && redTape > 0 && clamp(roll + tape, 1, 20) !== roll) { adjustTape(-1); roll += tape; }
      if (consume('twoDice')) roll = Math.max(roll, 1 + Math.floor(rollRng.nextFloat() * 20));
      kind = dayRoll(roll);
      if (force && force.until >= day) {
        if (force.kind === 'reroll_day') { kind = dayRoll(1 + Math.floor(rollRng.nextFloat() * 20)); force = undefined; }
        else if (force.kind === 'no_fights') { if (kind === 'enemy' || kind === 'ambush') kind = 'break_room'; }
        else if (['wash_out', 'next_fight_rest'].includes(force.kind)) {
          if (kind === 'enemy' || kind === 'ambush') { kind = force.kind === 'wash_out' ? 'start' : 'break_room'; force = undefined; }
        } else if (force.kind !== 'double_fight') { kind = force.kind as DayKind; force = undefined; }
      }
      if (roll === day && day <= 20 && choices?.secret?.includes(day) && (keycards || redTape)) {
        if (keycards) keycards--; else adjustTape(-1);
        const room = drawEvent(createRng(seedKey, `sv-secret:${day}`), 'secret', rival.id, history, cash, () => true)!;
        secretRooms++;
        if (!processEvent(room)) break;
      }
    }
    const protectedDay = cycle === 9 || cycle === 19 || cycle === 29;
    if (protectedDay && (kind === 'enemy' || kind === 'ambush')) kind = 'break_room';
    // The engine closes only the Break Room before a CEO (cycle day 29, in Overtime too), not the quiet days 9 and 19.
    if (cycle === 29 && enabled.has('no_break_room') && (kind === 'rest' || kind === 'break_room')) kind = 'start';
    kinds[kind] = (kinds[kind] ?? 0) + 1;
    if (!scheduled && !protectedDay && force?.kind === 'double_fight' && force.until >= day) {
      force = undefined;
      if (!encounter('enemy', 'shift-1') || !encounter('enemy', 'shift-2')) break;
    } else if (!resolveKind(kind)) break;
    survived = day;
    re += day <= VISIT.days ? VISIT.rePerDay : VISIT.rePerDayOvertime;
  }
  const raw = Math.round(re * 1000) / 1000;
  const income = survived * rewards.intelPerDay + elites * rewards.intelElite + bosses * rewards.intelBoss
    + Math.max(0, Math.floor((survived - 30) / 10)) * rewards.intelMilestone + eventIntel;
  const intel = Math.round(income * termIntelMultiplier(terms) * (own('performance_bonus') ? 1.25 : 1));
  return { cls, seed, day: Math.min(day, limit), survived, level, fights, picks: deck.picks, actions, re: clamp(raw, 0, rewards.reCap), reRaw: raw,
    bosses, elitesBeaten: elites, secs1x: Math.round(seconds1), secs4x: Math.round(seconds4), kinds, terms, intel, mergers: deck.mergers,
    events: eventLog, firstMergerDay, cards: [...deck.owned.keys()], ceoBuild, shredded: [...deck.shredded], skills: [...deck.owned].map(([id, n]) => `${id}:${n}`),
    equipment: Object.values(agent.kit).map(item => `${item.id}:${item.rarity}`), chaperoneActions, chaperoneLevel, redTapeSpent, secretRooms,
    pacts, personality, recruitLook, revealedDays };
}
