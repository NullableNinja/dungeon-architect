import { campaignCapacity, type CampaignSnapshot } from './campaignRules';
/**
 * P00 provisional content. All values are from docs/05_PROTOTYPE_SPEC.md.
 * Definitions only: no combat, placement, upgrades, or event resolution here.
 */
export interface Stats {
  readonly hp: number;
  readonly attack: number;
  readonly defense: number;
}

export interface RoomDefinition {
  readonly id: string;
  readonly name: string;
  readonly kind: 'path' | 'support';
  readonly cost: number;
  readonly capacity: number;
  readonly trapSlots: number;
  readonly description: string;
  readonly starterMonsterId?: string;
  readonly starterRecruitPlacement?: 'assigned' | 'unassigned';
  readonly entryDamage?: number;
  readonly occupantAttackBonus?: number;
}

export type IncidentKind =
  | 'starter-build' | 'combat' | 'construction' | 'elite-review'
  | 'upgrade' | 'preparation' | 'champion' | 'random';
export type RandomIncidentKind = 'combat' | 'event' | 'upgrade' | 'merchant' | 'recruit';

interface NamedDefinition { readonly id: string; readonly name: string; readonly description: string }
interface UnitDefinition extends NamedDefinition, Stats {
  readonly recruitmentCost?: number;
  readonly firstAttackPoison?: Readonly<{ damage: number; turns: number }>;
  readonly firstAttackBonusVsGreedy?: number;
}
interface ClassDefinition extends NamedDefinition, Stats {
  readonly armorPenetration?: number;
  readonly lowHealthAttackBonus?: number;
  readonly lowHealthThreshold?: number;
  readonly title: string;
}
interface PersonalityDefinition extends NamedDefinition {
  readonly entryDamageModifier?: number;
  readonly firstNormalAttackModifier?: number;
  readonly surnames: readonly string[];
}
interface TrapDefinition extends NamedDefinition {
  readonly cost: number;
  readonly effect:
    | Readonly<{ kind: 'damage'; damage: number }>
    | Readonly<{ kind: 'poison'; damage: number; turns: number }>
    | Readonly<{ kind: 'skip-turn'; turns: number }>;
}
interface UpgradeDefinition extends NamedDefinition {
  readonly effect: Readonly<{ kind: string; amount: number; targetId?: string }>;
  readonly repeatable: boolean;
}
interface EventDefinition extends NamedDefinition {
  readonly choices: readonly Readonly<{
    id: string;
    label: string;
    cost?: number;
    reward?: number;
    recruitId?: string;
    repair?: number;
    chance?: Readonly<{ numerator: number; denominator: number; winGold: number; loseGold: number; minGold: number }>;
  }>[];
}
interface IncidentDefinition {
  readonly incident: number;
  readonly kind: IncidentKind;
  readonly unlockSupport?: boolean;
}
interface ContentDefinition {
  readonly version: 1;
  readonly region: { readonly id: string; readonly name: string };
  readonly rules: {
    readonly startGold: number;
    readonly pathSlots: number;
    readonly supportSlots: number;
    readonly supportUnlockIncident: number;
    readonly rosterCapacity: number;
    readonly incidentsPerShift: number;
    readonly incidentCount: number;
    readonly maxRoundsPerRoom: number;
    readonly rewards: { readonly regular: number; readonly elite: number; readonly champion: number };
    readonly threat: { readonly hpPerLevel: number; readonly attackPerLevel: number; readonly eliteHp: number; readonly eliteAttack: number };
  };
  readonly lord: UnitDefinition;
  readonly monsters: readonly UnitDefinition[];
  readonly classes: readonly ClassDefinition[];
  readonly personalities: readonly PersonalityDefinition[];
  readonly rooms: readonly RoomDefinition[];
  readonly traps: readonly TrapDefinition[];
  readonly upgrades: readonly UpgradeDefinition[];
  readonly events: readonly EventDefinition[];
  readonly champion: { readonly name: string; readonly classId: string; readonly personalityId: string; readonly level: number; readonly hpBonus: number; readonly attackBonus: number };
  readonly firstNames: readonly string[];
  readonly incidentSchedule: readonly IncidentDefinition[];
  readonly randomIncidentWeights: Readonly<Record<RandomIncidentKind, number>>;
}

export const CONTENT: ContentDefinition = {
  version: 1,
  region: { id: 'ABANDONED_BASEMENT', name: 'Abandoned Basement' },
  rules: {
    startGold: 25, pathSlots: 3, supportSlots: 1, supportUnlockIncident: 5,
    rosterCapacity: 4, incidentsPerShift: 5, incidentCount: 15, maxRoundsPerRoom: 50,
    rewards: { regular: 8, elite: 12, champion: 20 },
    threat: { hpPerLevel: 4, attackPerLevel: 1, eliteHp: 4, eliteAttack: 1 },
  },
  lord: { id: 'GOBLIN_KING', name: 'Goblin King', hp: 40, attack: 5, defense: 2, description: 'Final defense; core health is shared with the lord.' },
  monsters: [
    { id: 'GOBLIN_GUARD', name: 'Goblin Guard', hp: 14, attack: 4, defense: 2, recruitmentCost: 6, description: 'Recruitable melee guard.' },
    { id: 'SPIDER', name: 'Spider', hp: 10, attack: 3, defense: 0, recruitmentCost: 8, firstAttackPoison: { damage: 2, turns: 2 }, description: 'First attack applies poison.' },
    { id: 'MIMIC', name: 'Mimic', hp: 12, attack: 5, defense: 1, recruitmentCost: 10, firstAttackBonusVsGreedy: 2, description: '+2 attack on its first attack against Greedy heroes.' },
  ],
  classes: [
    { id: 'WARRIOR', name: 'Warrior', title: 'Captain', hp: 18, attack: 4, defense: 2, description: 'Standard physical combatant.' },
    { id: 'MAGE', name: 'Mage', title: 'Professor', hp: 14, attack: 6, defense: 0, armorPenetration: 1, description: 'Ignores 1 physical defense.' },
    { id: 'PALADIN', name: 'Paladin', title: 'Dame', hp: 20, attack: 4, defense: 3, lowHealthAttackBonus: 1, lowHealthThreshold: 0.5, description: '+1 attack at or below half health.' },
  ],
  personalities: [
    { id: 'GREEDY', name: 'Greedy', surnames: ['Copperpockets', 'Coinpurse', 'Goldhand'], description: 'Vulnerable to a Mimic’s opening attack.' },
    { id: 'RECKLESS', name: 'Reckless', surnames: ['Crash', 'Headfirst', 'Breakneck'], entryDamageModifier: 1, description: 'Takes 1 extra direct entry damage.' },
    { id: 'CAUTIOUS', name: 'Cautious', surnames: ['Watchstep', 'Careful', 'Lookout'], entryDamageModifier: -1, description: 'Reduces direct entry damage by 1, minimum 0.' },
    { id: 'LAZY', name: 'Lazy', surnames: ['Eventually', 'Snooze', 'Later'], firstNormalAttackModifier: -1, description: 'First normal hero attack is reduced by 1, minimum 1.' },
  ],
  firstNames: ['Dave', 'Margaret', 'Kevin', 'Edmund', 'Reginald', 'Abigail', 'Gerald', 'Robin'],
  rooms: [
    { id: 'SPIKE_CORRIDOR', name: 'Spike Corridor', kind: 'path', cost: 12, capacity: 0, trapSlots: 1, entryDamage: 4, starterMonsterId: 'GOBLIN_GUARD', starterRecruitPlacement: 'unassigned', description: 'Deals 4 direct entry damage. One trap slot; no occupants. The free starter includes an unassigned Guard.' },
    { id: 'GOBLIN_BARRACKS', name: 'Goblin Barracks', kind: 'path', cost: 16, capacity: 2, trapSlots: 1, starterMonsterId: 'GOBLIN_GUARD', starterRecruitPlacement: 'assigned', description: 'Two occupant slots and one trap slot. The free starter includes a Guard.' },
    { id: 'MIMIC_NEST', name: 'Mimic Nest', kind: 'path', cost: 16, capacity: 1, trapSlots: 1, starterMonsterId: 'MIMIC', starterRecruitPlacement: 'assigned', description: 'One occupant and one trap slot. The free starter includes a Mimic.' },
    { id: 'BLACKSMITH', name: 'Blacksmith', kind: 'support', cost: 14, capacity: 0, trapSlots: 0, occupantAttackBonus: 2, description: 'Attaches to an occupied path room and gives its occupants +2 attack.' },
  ],
  traps: [
    { id: 'DARTS', name: 'Darts', cost: 6, effect: { kind: 'damage', damage: 3 }, description: 'Deals 3 direct entry damage.' },
    { id: 'POISON_DART', name: 'Poison Dart', cost: 8, effect: { kind: 'poison', damage: 2, turns: 2 }, description: 'Applies poison: 2 damage at the start of the next 2 hero turns.' },
    { id: 'NET', name: 'Net', cost: 5, effect: { kind: 'skip-turn', turns: 1 }, description: 'Skips the next normal hero action; poison still ticks.' },
  ],
  upgrades: [
    { id: 'U_GOBLIN_TOOLS', name: 'Goblin Tools', effect: { kind: 'monster-attack', amount: 2, targetId: 'GOBLIN_GUARD' }, description: 'Guard attack +2.', repeatable: false },
    { id: 'U_TOUGH_HIDE', name: 'Tough Hide', effect: { kind: 'all-monster-max-hp', amount: 3 }, description: 'All monsters gain 3 max HP and heal the added HP outside combat.', repeatable: false },
    { id: 'U_TIGHT_SCHEDULE', name: 'Tight Schedule', effect: { kind: 'lord-attack', amount: 2 }, description: 'Lord attack +2.', repeatable: false },
    { id: 'U_HAZARD_PAY', name: 'Hazard Pay', effect: { kind: 'entry-trap-damage', amount: 2 }, description: 'Direct entry trap damage +2.', repeatable: false },
    { id: 'U_TOXIC_VENTS', name: 'Toxic Vents', effect: { kind: 'poison-tick', amount: 1 }, description: 'Poison tick damage +1.', repeatable: false },
    { id: 'U_CUSTOMER_FEES', name: 'Customer Fees', effect: { kind: 'regular-elite-reward', amount: 3 }, description: 'Regular and elite win rewards +3 gold.', repeatable: false },
    { id: 'U_CHEAP_BOLTS', name: 'Cheap Bolts', effect: { kind: 'trap-cost', amount: -2 }, description: 'Trap costs -2 gold, minimum 1.', repeatable: false },
    { id: 'U_BREAK_ROOM', name: 'Break Room', effect: { kind: 'repair-core', amount: 6 }, description: 'Restore 6 core HP, capped at max.', repeatable: true },
    { id: 'U_EXTRA_STAFF', name: 'Extra Staff', effect: { kind: 'recruit', amount: 1, targetId: 'GOBLIN_GUARD' }, description: 'Recruit one Guard if the roster has space.', repeatable: false },
    { id: 'U_BETTER_CHEST', name: 'Better Chest', effect: { kind: 'monster-attack', amount: 2, targetId: 'MIMIC' }, description: 'Mimic attack +2.', repeatable: false },
  ],
  events: [
    { id: 'GOBLIN_UNION', name: 'Goblin Union', description: 'Pay 5 gold to recruit a Guard, or decline.', choices: [{ id: 'recruit', label: 'Hire Guard', cost: 5, recruitId: 'GOBLIN_GUARD' }, { id: 'decline', label: 'Decline' }] },
    { id: 'SUSPICIOUS_EGG', name: 'Suspicious Egg', description: 'Pay 6 gold to recruit a Spider, or decline.', choices: [{ id: 'recruit', label: 'Hire Spider', cost: 6, recruitId: 'SPIDER' }, { id: 'decline', label: 'Decline' }] },
    { id: 'DUNGEON_INSPECTOR', name: 'Dungeon Inspector', description: 'Pay 4 gold for 4 core repair, or decline.', choices: [{ id: 'repair', label: 'Repair core', cost: 4, repair: 4 }, { id: 'decline', label: 'Decline' }] },
    { id: 'LOST_TOURIST', name: 'Lost Tourist', description: 'Charge 4 gold for directions or offer employment; no fight.', choices: [{ id: 'charge', label: 'Charge for directions', reward: 4 }, { id: 'employ', label: 'Offer employment', recruitId: 'GOBLIN_GUARD' }] },
    { id: 'MIMIC_ACCOUNTANT', name: 'Mimic Accountant', description: 'Take a disclosed 50/50 coin roll: +8 or -4 gold; requires at least 4 gold.', choices: [{ id: 'accept', label: 'Accept the roll', chance: { numerator: 1, denominator: 2, winGold: 8, loseGold: 4, minGold: 4 } }, { id: 'decline', label: 'Decline' }] },
  ],
  champion: { name: 'Dame Terribly Professional', classId: 'PALADIN', personalityId: 'RECKLESS', level: 4, hpBonus: 6, attackBonus: 2 },
  incidentSchedule: [
    { incident: 1, kind: 'starter-build' },
    { incident: 2, kind: 'combat' },
    { incident: 3, kind: 'random' },
    { incident: 4, kind: 'construction' },
    { incident: 5, kind: 'elite-review', unlockSupport: true },
    { incident: 6, kind: 'upgrade' },
    { incident: 7, kind: 'random' },
    { incident: 8, kind: 'random' },
    { incident: 9, kind: 'construction' },
    { incident: 10, kind: 'elite-review' },
    { incident: 11, kind: 'random' },
    { incident: 12, kind: 'upgrade' },
    { incident: 13, kind: 'random' },
    { incident: 14, kind: 'preparation' },
    { incident: 15, kind: 'champion' },
  ],
  randomIncidentWeights: { combat: 45, event: 25, upgrade: 15, merchant: 10, recruit: 5 },
};

/** Check the versioned content's basic invariants and all authored cross-references. */
export function validateContent(): string[] {
  const errors: string[] = [];
  const natural = (value: number): boolean => Number.isInteger(value) && value >= 0;
  const monsterIds = new Set(CONTENT.monsters.map(({ id }) => id));
  const checkIds = (label: string, entries: readonly { id: string }[], targetCount: number) => {
    if (entries.length !== targetCount) errors.push(`${label}: expected ${targetCount} entries`);
    const ids = entries.map(({ id }) => id);
    if (ids.some(id => !/^[A-Z][A-Z0-9_]*$/.test(id)) || new Set(ids).size !== ids.length) {
      errors.push(`${label}: invalid or duplicate IDs`);
    }
  };
  checkIds('monsters', CONTENT.monsters, 3);
  checkIds('classes', CONTENT.classes, 3);
  checkIds('personalities', CONTENT.personalities, 4);
  checkIds('rooms', CONTENT.rooms, 4);
  checkIds('traps', CONTENT.traps, 3);
  checkIds('upgrades', CONTENT.upgrades, 10);
  checkIds('events', CONTENT.events, 5);
  for (const unit of [CONTENT.lord, ...CONTENT.monsters, ...CONTENT.classes]) {
    if (!natural(unit.hp) || unit.hp < 1 || !natural(unit.attack) || unit.attack < 1 || !natural(unit.defense)) {
      errors.push(`${unit.id}: invalid base stats`);
    }
  }
  const rooms = CONTENT.rooms.filter(room => room.kind === 'path');
  if (rooms.length !== 3 || CONTENT.rooms.filter(room => room.kind === 'support').length !== 1) {
    errors.push('rooms: expected three path definitions and one support definition');
  }
  for (const room of CONTENT.rooms) {
    if (![room.cost, room.capacity, room.trapSlots].every(natural)) errors.push(`${room.id}: invalid room slot or cost`);
    if (room.kind === 'support' && (room.capacity !== 0 || room.trapSlots !== 0)) errors.push(`${room.id}: invalid support capacity`);
    if (room.starterMonsterId && !monsterIds.has(room.starterMonsterId)) errors.push(`${room.id}: invalid starter recruit reference`);
    if (Boolean(room.starterMonsterId) !== Boolean(room.starterRecruitPlacement)
        || (room.starterRecruitPlacement === 'assigned' && room.capacity < 1)) errors.push(`${room.id}: invalid starter recruit placement`);
  }
  for (const trap of CONTENT.traps) {
    if (!natural(trap.cost)) errors.push(`${trap.id}: invalid trap cost`);
    if ('damage' in trap.effect && (!natural(trap.effect.damage) || trap.effect.damage < 1)) errors.push(`${trap.id}: invalid effect damage`);
    if ('turns' in trap.effect && (!natural(trap.effect.turns) || trap.effect.turns < 1)) errors.push(`${trap.id}: invalid duration`);
  }
  for (const upgrade of CONTENT.upgrades) {
    if (!Number.isInteger(upgrade.effect.amount) || (upgrade.effect.targetId && !monsterIds.has(upgrade.effect.targetId))) {
      errors.push(`${upgrade.id}: invalid effect amount or target`);
    }
  }
  for (const event of CONTENT.events) {
    if (event.choices.length < 2 || new Set(event.choices.map(choice => choice.id)).size !== event.choices.length) {
      errors.push(`${event.id}: invalid choices`);
    }
    for (const choice of event.choices) {
      if ([choice.cost ?? 0, choice.reward ?? 0, choice.repair ?? 0].some(value => !natural(value))
          || (choice.recruitId && !monsterIds.has(choice.recruitId))) errors.push(`${event.id}/${choice.id}: invalid cost, reward or recruit`);
      if (choice.chance) {
        const { numerator, denominator, winGold, loseGold, minGold } = choice.chance;
        if (![numerator, denominator, winGold, loseGold, minGold].every(natural) || denominator === 0 || numerator > denominator || minGold < loseGold) {
          errors.push(`${event.id}/${choice.id}: invalid disclosed chance`);
        }
      }
    }
  }
  if (!CONTENT.classes.some(entry => entry.id === CONTENT.champion.classId)
      || !CONTENT.personalities.some(entry => entry.id === CONTENT.champion.personalityId)) errors.push('champion: invalid class or personality reference');
  const expected = ['starter-build', 'combat', 'random', 'construction', 'elite-review', 'upgrade', 'random', 'random', 'construction', 'elite-review', 'random', 'upgrade', 'random', 'preparation', 'champion'];
  if (CONTENT.incidentSchedule.length !== CONTENT.rules.incidentCount
      || CONTENT.incidentSchedule.some(({ incident, kind }, index) => incident !== index + 1 || kind !== expected[index])) {
    errors.push('incident schedule: invalid ordering or milestone');
  }
  if (CONTENT.incidentSchedule.filter(entry => entry.unlockSupport).map(entry => entry.incident).join(',') !== String(CONTENT.rules.supportUnlockIncident)) {
    errors.push('incident schedule: invalid support unlock');
  }
  const weights = Object.values(CONTENT.randomIncidentWeights);
  if (weights.some(weight => !natural(weight) || weight === 0) || weights.reduce((sum, weight) => sum + weight, 0) !== 100) {
    errors.push('random incident weights: expected positive integers totaling 100');
  }
  if (CONTENT.rules.startGold < 0 || CONTENT.rules.pathSlots !== rooms.length || CONTENT.rules.supportSlots !== 1
      || CONTENT.rules.incidentCount % CONTENT.rules.incidentsPerShift !== 0 || !natural(CONTENT.rules.rosterCapacity)) {
    errors.push('rules: invalid initial limits or incident/shift count');
  }
  return errors;
}

/** Additive contract-only incidents; legacy event draws are unchanged. */
export const CONTRACT_EVENTS:readonly EventDefinition[]=[
 {id:'CLAIMS_ADJUSTER',name:'Claims Adjuster',description:'A suspicious insurance goblin offers repairs or a small settlement.',choices:[{id:'repair',label:'Take repair service',cost:7,repair:10},{id:'cash',label:'Take settlement',reward:6}]},
 {id:'SPIDER_CONVENTION',name:'Spider Convention',description:'Eight legs, zero registration fees. Hire a specialist or rent the venue.',choices:[{id:'hire',label:'Hire visiting Spider',cost:4,recruitId:'SPIDER'},{id:'host',label:'Rent venue',reward:5}]},
 {id:'CHEST_AUCTION',name:'Unclaimed Baggage Auction',description:'Buy a suspicious chest or collect a broker’s commission.',choices:[{id:'hire',label:'Purchase Mimic',cost:7,recruitId:'MIMIC'},{id:'commission',label:'Take commission',reward:5}]},
 {id:'HEALTH_AND_SAFETY',name:'Health & Safety Week',description:'Invest in emergency repairs, or accept a motivational poster and its budget.',choices:[{id:'repair',label:'Emergency repairs',cost:5,repair:8},{id:'poster',label:'Accept poster',reward:3}]},
 {id:'PORTAL_EXPERIMENT',name:'Portal Experiment',description:'A researcher promises a 2-in-3 chance of profit. The other outcome is expensive.',choices:[{id:'risk',label:'Fund the experiment',chance:{numerator:2,denominator:3,winGold:14,loseGold:7,minGold:7}},{id:'pass',label:'Take consulting fee',reward:2}]},
];

/** v5-only expansion. Legacy replay content remains immutable. */
const COMPANY_MONSTERS:readonly UnitDefinition[]=[
 {id:'SKELETON_CLERK',name:'Skeleton Clerk',hp:12,attack:4,defense:1,recruitmentCost:7,description:'Bone-dry clerk. Combines with bone offices and union doctrine.'},
 {id:'SLIME_ARCHIVIST',name:'Slime Archivist',hp:20,attack:3,defense:1,recruitmentCost:9,description:'Durable ooze. First strike coats opponents in mild poison.',firstAttackPoison:{damage:1,turns:2}},
 {id:'WARDEN',name:'Stone Warden',hp:20,attack:4,defense:3,recruitmentCost:12,description:'Tank specialist; guards fragile defenders in the same room.'},
 {id:'GARGOYLE',name:'Gargoyle Bouncer',hp:12,attack:6,defense:2,recruitmentCost:13,description:'Assault specialist with high opening damage.'},
 {id:'GHOST',name:'Ghost Courier',hp:9,attack:5,defense:0,recruitmentCost:9,description:'Ghostly courier; attacks cautiously defended targets.'},
];
const COMPANY_CLASSES:readonly ClassDefinition[]=[
 {id:'ROGUE',name:'Rogue',title:'Sneaky',hp:15,attack:5,defense:1,description:'Disrupts lucrative plans with swift strikes.',armorPenetration:1},
 {id:'CLERIC',name:'Cleric',title:'Brother',hp:24,attack:3,defense:2,description:'Durable sanctification specialist.',lowHealthAttackBonus:2,lowHealthThreshold:.3},
 {id:'RANGER',name:'Ranger',title:'Scout',hp:16,attack:6,defense:1,description:'Ranged specialist that penetrates defensive lines.',armorPenetration:2},
];
const COMPANY_PERSONALITIES:readonly PersonalityDefinition[]=[
 {id:'CURIOUS',name:'Curious',surnames:['Pokesalot','Whatsinside','Nosy','Buttonpusher'],description:'Touches the shiny trap. Takes 2 extra entry damage.',entryDamageModifier:2},
 {id:'ARROGANT',name:'Arrogant',surnames:['Absolutely','Obviously','Bigdeal','Overqualified'],description:'+2 to first normal attack.',firstNormalAttackModifier:2},
 {id:'FRUGAL',name:'Frugal',surnames:['Coupon','Pinch','Halfprice','Taxcut'],description:'Disables trap materials; direct entry damage -2.',entryDamageModifier:-2},
 {id:'GULLIBLE',name:'Gullible',surnames:['Trusts','Saysyes','Forreal','Veryofficial'],description:'Follows misleading paperwork; first normal attack -2.',firstNormalAttackModifier:-2},
];
const COMPANY_ROOMS:readonly RoomDefinition[]=[
 {id:'WEB_WORKSHOP',name:'Web Workshop',kind:'path',cost:15,capacity:1,trapSlots:1,starterMonsterId:'SPIDER',starterRecruitPlacement:'assigned',description:'Spider strikes gain one extra poison turn. One defender and trap.'},
 {id:'BONE_OFFICE',name:'Bone Office',kind:'path',cost:17,capacity:2,trapSlots:1,starterMonsterId:'SKELETON_CLERK',starterRecruitPlacement:'assigned',description:'Skeleton clerks gain 2 attack. Two defender slots and one trap.'},
 {id:'SLIME_DRAIN',name:'Slime Drain',kind:'path',cost:15,capacity:1,trapSlots:1,entryDamage:2,starterMonsterId:'SLIME_ARCHIVIST',starterRecruitPlacement:'assigned',description:'2 entry damage; Slime Archivist gains 1 poison tick. One defender and trap.'},
 {id:'GAUNTLET',name:'Stamping Gauntlet',kind:'path',cost:18,capacity:0,trapSlots:1,entryDamage:6,starterMonsterId:'WARDEN',starterRecruitPlacement:'unassigned',description:'6 direct entry damage and one trap slot.'},
 {id:'VAULT_DESK',name:'Vault Desk',kind:'path',cost:19,capacity:2,trapSlots:1,starterMonsterId:'MIMIC',starterRecruitPlacement:'assigned',description:'Each Mimic deals +2 on first strike here. Two defender slots and trap.'},
 {id:'HAUNTED_HALL',name:'Haunted Hall',kind:'path',cost:18,capacity:2,trapSlots:1,starterMonsterId:'GHOST',starterRecruitPlacement:'assigned',description:'Ghost attacks bypass another 2 defense here. Two slots and trap.'},
 {id:'REPAIR_BAY',name:'Emergency Repair Bay',kind:'support',cost:15,capacity:0,trapSlots:0,occupantAttackBonus:1,description:'Attached defenders gain 1 attack and heal 2 HP on their first wounded strike.'},
];
const COMPANY_TRAPS:readonly TrapDefinition[]=[
 {id:'FROST_SEAL',name:'Frost Seal',cost:9,effect:{kind:'skip-turn',turns:2},description:'Ice delays intruders for two normal attacks.'},
 {id:'ACID_SPRAYER',name:'Acid Sprayer',cost:11,effect:{kind:'poison',damage:3,turns:3},description:'Acid poisons for 3 damage on 3 hero turns.'},
 {id:'TOLL_GATE',name:'Toll Gate',cost:8,effect:{kind:'damage',damage:2},description:'2 entry damage; collect 3 bonus gold if activated on victory.'},
];
const COMPANY_UPGRADES:readonly UpgradeDefinition[]=[
 {id:'U_WARDEN_FORGE',name:'Brigadier Boots',effect:{kind:'monster-attack',amount:3,targetId:'WARDEN'},description:'Wardens gain 3 attack.',repeatable:false},
 {id:'U_UNDEAD_PAY',name:'Back Pay',effect:{kind:'monster-attack',amount:3,targetId:'SKELETON_CLERK'},description:'Skeleton Clerks gain 3 attack.',repeatable:false},
 {id:'U_ETCHED_BOLTS',name:'Etched Bolts',effect:{kind:'entry-trap-damage',amount:3},description:'Direct trap damage +3.',repeatable:false},
 {id:'U_REPAIR_CONTRACT',name:'Maintenance Contract',effect:{kind:'repair-core',amount:10},description:'Restore 10 core HP.',repeatable:true},
 {id:'U_HAUNTED_PAYROLL',name:'Spectral Payroll',effect:{kind:'monster-attack',amount:3,targetId:'GHOST'},description:'Ghost Courier attack +3.',repeatable:false},
 {id:'U_EIGHT_LEGS',name:'Eight-Legged Overtime',effect:{kind:'poison-tick',amount:2},description:'Poison tick damage +2.',repeatable:false},
 {id:'U_SLIME_RECRUIT',name:'Archival Assistant',effect:{kind:'recruit',amount:1,targetId:'SLIME_ARCHIVIST'},description:'Recruit one Slime Archivist.',repeatable:false},
];
export const COMPANY_EVENTS:readonly EventDefinition[]=[
 {id:'BONE_UNION',name:'Union Negotiations',description:'Skeletons demand benefits, having been denied both benefits and organs. Overtime pay or pension adjustment?',choices:[{id:'overtime',label:'Pay for a skeleton clerk',cost:5,recruitId:'SKELETON_CLERK'},{id:'pension',label:'Collect actuarial refund',reward:5}]},
 {id:'INSPECTION_LIFT',name:'Executive Lift Safety Inspection',description:'The inspector notices an alarming spike pit. Guardrails cost money. An executive lift sign costs credibility.',choices:[{id:'fix',label:'Fit guardrails',cost:5,repair:10},{id:'sign',label:'Reclassify the pit',chance:{numerator:2,denominator:3,winGold:10,loseGold:5,minGold:5}},{id:'waive',label:'Request paperwork waiver',reward:2}]},
 {id:'GHOST_EXPENSE',name:'Disembodied Expenses',description:'A ghost filed a claim for replacement bodily expenses. Pay the phantom or collect the processing fee.',choices:[{id:'hire',label:'Hire the ghost',cost:6,recruitId:'GHOST'},{id:'fee',label:'Process the claim',reward:4}]},
 {id:'BONE_AUDIT',name:'An Audit of Souls',description:'A paladin took the word audit a little too literally. Reconcile the ledger or hire a warden.',choices:[{id:'audit',label:'Reconcile',reward:6},{id:'guard',label:'Retain Stone Warden',cost:8,recruitId:'WARDEN'}]},
 {id:'OOZE_CLEAN',name:'Spill Management',description:'The mop bucket has become sentient. A job application has mysteriously appeared.',choices:[{id:'hire',label:'Hire the applicant',cost:5,recruitId:'SLIME_ARCHIVIST'},{id:'service',label:'Sell cleanup service',reward:4}]},
 {id:'GARGOYLE_PARK',name:'Illegal Parking',description:'A gargoyle has perched on the accountant’s parking space. Negotiate a payroll deduction or hire security.',choices:[{id:'hire',label:'Hire the bouncer',cost:8,recruitId:'GARGOYLE'},{id:'fine',label:'Issue a parking fine',reward:5}]},
 {id:'SAFETY_CAKE',name:'Five-Star Compliance Cake',description:'The department won a cake that contains suspiciously thick frosting. Repair staff or sell slices.',choices:[{id:'restore',label:'Host a maintenance break',cost:4,repair:8},{id:'slices',label:'Sell suspicious cake',reward:6}]},
 {id:'RIVAL_BID',name:'Hostile Takeunder',description:'A rival wants to buy the monster company. Negotiate a risky consultancy or accept a small fee.',choices:[{id:'negotiate',label:'Take a consultancy risk',chance:{numerator:3,denominator:4,winGold:12,loseGold:8,minGold:8}},{id:'fee',label:'Decline with a fee',reward:3}]},
 {id:'GOBLIN_PODCAST',name:'Goblin Leadership Podcast',description:'The floor manager sold a course about delegating dungeon fires. Accept the proceeds or spend them on training.',choices:[{id:'fund',label:'Hire a Guard',cost:3,recruitId:'GOBLIN_GUARD'},{id:'royalty',label:'Accept royalty',reward:3}]},
 {id:'RUNE_PAPERJAM',name:'Megamagical Paper Jam',description:'The printer is recursively printing its own error message. Throw gold at the problem or sell scrap.',choices:[{id:'repair',label:'Repair construction supplies',cost:5,repair:9},{id:'scrap',label:'Sell scrap',reward:5}]},
 {id:'LIQUID_LUNCH',name:'Mimic Business Lunch',description:'The table, waiter and check all appear to be chests. One of them offers employment terms.',choices:[{id:'hire',label:'Hire the check',cost:5,recruitId:'MIMIC'},{id:'expense',label:'Expense the meal',reward:4}]},
 {id:'PORTAL_COURIER',name:'Wrong Dimension Delivery',description:'A mysterious parcel contains a spider, an invoice and no return address. Decide whether to keep the specialist.',choices:[{id:'hire',label:'Hire the specialist',cost:4,recruitId:'SPIDER'},{id:'return',label:'Charge return shipping',reward:6}]},
];
export const ALL_MONSTERS=[...CONTENT.monsters,...COMPANY_MONSTERS] as readonly UnitDefinition[];
export const ALL_CLASSES=[...CONTENT.classes,...COMPANY_CLASSES] as readonly ClassDefinition[];
export const ALL_PERSONALITIES=[...CONTENT.personalities,...COMPANY_PERSONALITIES] as readonly PersonalityDefinition[];
export const ALL_ROOMS=[...CONTENT.rooms,...COMPANY_ROOMS] as readonly RoomDefinition[];
export const ALL_TRAPS=[...CONTENT.traps,...COMPANY_TRAPS] as readonly TrapDefinition[];
export const ALL_UPGRADES=[...CONTENT.upgrades,...COMPANY_UPGRADES] as readonly UpgradeDefinition[];
const COMPANY_CONTENT={...CONTENT,monsters:ALL_MONSTERS,classes:ALL_CLASSES,personalities:ALL_PERSONALITIES,rooms:ALL_ROOMS,traps:ALL_TRAPS,upgrades:ALL_UPGRADES,firstNames:[...CONTENT.firstNames,'Terry','Beatrice','Pierre','Lupe','Kip','Gloria','Sven','Mal','Ari','Dorian','Taylor','Charlie'],rules:{...CONTENT.rules,pathSlots:4,supportSlots:2,rosterCapacity:7}};
/** Mechanical lookups must consult the replay version, never the UI superset. */
export function contentFor(run:{shiftPlan?:unknown;campaign?:CampaignSnapshot}) {return run.shiftPlan?run.campaign?{...COMPANY_CONTENT,rules:{...COMPANY_CONTENT.rules,...campaignCapacity(run.campaign)}}:COMPANY_CONTENT:CONTENT;}
