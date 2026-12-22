import { campaignPower, campaignThreat, validateCampaignSnapshot, validateSpecialty, type CampaignSnapshot, type RoomSpecialty } from './campaignRules';
import { CONTRACT_EVENTS, COMPANY_EVENTS, contentFor } from './content';
import { DOCTRINES, DOCTRINE_DRAFTS, REGIONS, cacheGold, roomPrice, recruitPrice, validateShiftPlan, type ShiftPlan, type DoctrineId } from './shiftPlan';
import { boardTiles, initialBoard, rollBoard, expeditionBoard, type BoardState, type DieSides } from './board';
import { CONTENT } from './content';
import { expeditionDrop, treasureDefinition } from './treasure';
import { beginBattle, advanceBattle, type BattleKind, type BattleSession } from './combat';
import {
  applyUpgrade, assignMonster, attachSupport, buildRoom, chooseStarter,
  installTrap, moveRoom, recruitAtCost, removeRoom, directBuild, renovateRoom,
} from './layout';
import { eligibleUpgrade, entryDamage, monsterStats, poisonDamage, trapCost } from './modifiers';
import { createRng } from './rng';
import { chooseBranch, heroDie, isSquareId, withSquares, type Branch, type DieSize, type SquareId } from './route';
import { createRun, generateHero, type Hero, type RoomInstance, type RunState, type RunBonuses, validateBonuses, NO_BONUSES } from './state';

export type QuarterStage = 'starter' | 'roll' | 'choice' | 'ready' | 'combat' | 'review' | 'complete';
export type QuarterOutcome = 'victory' | 'defeat' | 'abandoned';
export type OfferKind = 'starter-build' | 'combat' | 'construction' | 'elite-review' | 'upgrade'
  | 'preparation' | 'champion' | 'event' | 'merchant' | 'recruit' | 'loot' | 'fork' | 'vault' | 'doctrine';

export interface QuarterOption {
  id: string;
  label: string;
  description: string;
  cost: number;
}

export interface QuarterOffer {
  id: string;
  kind: OfferKind;
  title: string;
  description: string;
  options: QuarterOption[];
  hero?: Hero;
  lootId?:string;
  battleKind?: BattleKind;
}

export interface IncidentRecord {
  incident: number;
  kind: OfferKind;
  description: string;
  gold: number;
  coreHp: number;
  /** True only for a successful defense, including the explicit bounded-retreat fallback. */
  defeated: boolean;
  lootId?:string;
}

export type QuarterCommand = { incident: number } & (
  | { type: 'choose'; offerId: string; optionId: string }
  | { type: 'roll' }
  | { type: 'roll-tactic'; sides:DieSides }
  | { type: 'start-battle' }
  | { type: 'advance-battle'; cursor: number; steps: number }
  | { type: 'next' }
  | { type: 'assign'; rosterId: string; roomId: string | null }
  | { type: 'move'; roomId: string; direction: -1 | 1 }
  | { type: 'remove'; roomId: string }
  | { type: 'attach'; supportId: string; pathId: string }
  | { type: 'build-room'; definitionId:string; attachedPathId:string|null }
  | { type: 'renovate'; roomId:string; specialty:RoomSpecialty }
  | { type: 'place'; roomId: string; square: SquareId }
  | { type: 'abandon' }
);

export interface QuarterState {
  run: RunState;
  stage: QuarterStage;
  pending: QuarterOffer | null;
  battle: BattleSession | null;
  history: IncidentRecord[];
  outcome: QuarterOutcome | null;
  journal: QuarterCommand[];
  board?: BoardState;
  /** DEC-036 hero-route shift: incidents are cards; heroes walk the floor. */
  route?: { version: 1 };
}

type OfferAction =
  | { type: 'starter'; definitionId: string }
  | { type: 'build'; definitionId: string; target?: string }
  | { type: 'upgrade'; definitionId: string }
  | { type: 'recruit'; definitionId: string }
  | { type: 'trap'; definitionId: string; roomId: string }
  | { type: 'event'; eventId: string; choiceId: string }
  | { type: 'loot' }
  | { type: 'route'; risky:boolean }
  | { type: 'vault' }
  | { type: 'doctrine'; doctrineId:DoctrineId }
  | { type: 'skip' };
type ActionOption = QuarterOption & { action: OfferAction };
type EventDefinition = (typeof CONTENT.events)[number];
type EventChoice = EventDefinition['choices'][number];
type RandomKind = keyof typeof CONTENT.randomIncidentWeights;

const MAX_JOURNAL = 10_000;
const MAX_ADVANCE = 10_000;

function isPath(run:RunState,room: RoomInstance): boolean {
  return contentFor(run).rooms.some(definition => definition.id === room.definitionId && definition.kind === 'path');
}

/** Deterministic sampling without replacement. Different purposes use independent RNG streams. */
function sample<T>(run: RunState, purpose: string, candidates: readonly T[], limit: number): T[] {
  const rng = createRng(run.seed, `quarter:${run.incident}:${purpose}`);
  const remaining = [...candidates];
  const selected: T[] = [];
  while (remaining.length && selected.length < limit) {
    selected.push(remaining.splice(Math.floor(rng.nextFloat() * remaining.length), 1)[0]!);
  }
  return selected;
}

function option(id: string, label: string, description: string, cost: number, action: OfferAction): ActionOption {
  return { id, label, description, cost, action };
}

function skip(): ActionOption {
  return option('skip', 'Skip and continue', 'Keep resources and proceed to review.', 0, { type: 'skip' });
}

function offer(run: RunState, kind: OfferKind, title: string, description: string, options: ActionOption[]): QuarterOffer {
  return { id: `offer:${run.seed.length}:${run.seed}:${run.incident}:${kind}`, kind, title, description, options };
}

function starterOffer(run: RunState): QuarterOffer {
  const options = run.roomOffer.map(id => {
    const room = contentFor(run).rooms.find(entry => entry.id === id)!;
    const recruit = contentFor(run).monsters.find(entry => entry.id === room.starterMonsterId)!;
    return option(`starter:${id}`, room.name,
      `${room.description.split(' The free starter includes')[0]!} Includes one free ${recruit.name}${room.starterRecruitPlacement === 'unassigned' ? ' (unassigned)' : ' (assigned)'}.`,
      0, { type: 'starter', definitionId: id });
  });
  return offer(run, 'starter-build', run.shiftPlan?'Open '+REGIONS.find(d=>d.id===run.shiftPlan!.region)!.name:'Open the basement', run.shiftPlan?'Choose one free starter room. '+REGIONS.find(d=>d.id===run.shiftPlan!.region)!.description:'Choose one free starting room and its included recruit.', options);
}

function buildOptions(run: RunState): ActionOption[] {
  const paths = run.rooms.filter(room=>isPath(run,room));
  const supports = run.rooms.filter(room => !isPath(run,room));
  const occupied = paths.filter(room => room.occupantIds.length > 0);
  const options: ActionOption[] = [];
  for (const definition of contentFor(run).rooms) {
    const price=run.shiftPlan?roomPrice(run,definition.cost):definition.cost;
    if (price > run.gold) continue;
    if (definition.kind === 'path') {
      if (paths.length >= contentFor(run).rules.pathSlots) continue;
      // Starter bonuses apply only once, not to subsequent paid construction.
      const description = definition.entryDamage !== undefined && !run.shiftPlan
        ? `Deals ${entryDamage(run, definition.entryDamage)} direct entry damage before personality modifiers. One trap slot; no occupants.`
        : definition.description.split(' The free starter includes')[0]!;
      options.push(option(`build:${definition.id}`, `Build ${definition.name}`, `${description} No recruit included.`,
        price, { type: 'build', definitionId: definition.id }));
    } else {
      if (run.incident <= CONTENT.rules.supportUnlockIncident || supports.length >= contentFor(run).rules.supportSlots || !occupied.length) continue;
      const target = sample(run, `support-target:${definition.id}`, occupied, 1)[0]!;
      const targetName = contentFor(run).rooms.find(entry => entry.id === target.definitionId)!.name;
      options.push(option(`build:${definition.id}`, `Build ${definition.name}`,
        `${definition.description} Attaches to ${targetName} (${target.id}); may be reassigned during planning.`,
        price, { type: 'build', definitionId: definition.id, target: target.id }));
    }
  }
  return sample(run, 'construction', options, 3);
}

function upgradeOptions(run: RunState): ActionOption[] {
  const candidates = contentFor(run).upgrades.filter(entry => eligibleUpgrade(run, entry.id)).map(entry =>
    option(`upgrade:${entry.id}`, entry.name, entry.description, 0, { type: 'upgrade', definitionId: entry.id }));
  return sample(run, 'upgrade', candidates, 3);
}

function recruitOptions(run: RunState): ActionOption[] {
  if (run.roster.length >= contentFor(run).rules.rosterCapacity) return [];
  return sample(run, 'recruit', contentFor(run).monsters.flatMap(entry => {
    if (entry.recruitmentCost === undefined) return [];
    const price=run.shiftPlan?recruitPrice(run,entry.recruitmentCost):entry.recruitmentCost;
    if(price>run.gold)return [];
    const stats = monsterStats(run, entry.id);
    return [option(`recruit:${entry.id}`, `Recruit ${entry.name}`,
      `${entry.description} Current stats: ${stats.hp} HP, ${stats.attack} ATK, ${stats.defense} DEF. Joins the unassigned roster.`,
      price, { type: 'recruit', definitionId: entry.id })];
  }), 3);
}

function merchantOptions(run: RunState): ActionOption[] {
  const options: ActionOption[] = [];
  for (const room of run.rooms) {
    const definition = contentFor(run).rooms.find(entry => entry.id === room.definitionId)!;
    if (definition.kind !== 'path' || definition.trapSlots < 1 || room.trapId !== undefined) continue;
    for (const trap of contentFor(run).traps) {
      const cost = trapCost(run, trap.id);
      if (cost > run.gold) continue;
      const description = trap.effect.kind === 'damage'
        ? `Deals ${entryDamage(run, trap.effect.damage)} direct entry damage before personality modifiers.${trap.id==='TOLL_GATE'?' Earn 3 bonus run gold if activated on victory.':''}`
        : trap.effect.kind === 'poison'
          ? `Applies poison: ${poisonDamage(run, trap.effect.damage)} damage at the start of the next ${trap.effect.turns} hero turns.`
          : trap.description;
      options.push(option(`trap:${trap.id}:${room.id}`, `Install ${trap.name} — ${definition.name} (${run.heroRoute&&room.square?`square ${room.square.toUpperCase()}`:room.id})`,
        description, cost, { type: 'trap', definitionId: trap.id, roomId: room.id }));
    }
  }
  return options;
}

function eligibleEventChoice(run: RunState, choice: EventChoice): boolean {
  return (choice.cost ?? 0) <= run.gold
    && (!choice.recruitId || run.roster.length < contentFor(run).rules.rosterCapacity)
    && (!choice.repair || run.core.hp < run.core.maxHp)
    && (!choice.chance || run.gold >= choice.chance.minGold);
}

function eventOptions(run: RunState, event: EventDefinition): ActionOption[] {
  return event.choices.filter(choice => eligibleEventChoice(run, choice)).map(choice => {
    const description: string[] = [];
    if (choice.cost) description.push(`Pay ${choice.cost} gold.`);
    if (choice.reward) description.push(`Gain ${choice.reward} gold.`);
    if (choice.recruitId) description.push(`Recruit one ${contentFor(run).monsters.find(entry => entry.id === choice.recruitId)!.name} to the unassigned roster.`);
    if (choice.repair) description.push(`Recover up to ${choice.repair} core HP.`);
    if (choice.chance) {
      const chance = choice.chance;
      description.push(`${chance.numerator}/${chance.denominator} chance to gain ${chance.winGold} gold; otherwise lose ${chance.loseGold} gold. Requires ${chance.minGold} gold.`);
    }
    return option(`event:${event.id}:${choice.id}`, choice.label,
      description.join(' ') || 'No change to resources.', choice.cost ?? 0,
      { type: 'event', eventId: event.id, choiceId: choice.id });
  });
}

function eligibleEvents(run: RunState): EventDefinition[] {
  // Decline-only offers are not meaningful random incidents. Lost Tourist remains
  // available when the roster is full because charging requires no roster space.
  return (run.shiftPlan?[...CONTENT.events,...CONTRACT_EVENTS,...COMPANY_EVENTS]:run.contractTier===undefined?CONTENT.events:[...CONTENT.events,...CONTRACT_EVENTS]).filter(event => event.choices.some(choice =>
    Boolean(choice.reward || choice.recruitId || choice.repair || choice.chance) && eligibleEventChoice(run, choice)));
}

function battleOffer(run: RunState, kind: 'combat' | 'elite-review' | 'champion'): QuarterOffer {
  const battleKind: BattleKind = kind === 'elite-review' ? 'elite' : kind === 'champion' ? 'champion' : 'regular';
  const baseHero = generateHero(run.seed, run.incident, battleKind === 'elite',run.shiftPlan);
  const threat=(run.contractTier??1)-1;
  let hero=threat?{...baseHero,level:baseHero.level+threat*2,hp:baseHero.hp+threat*(10+run.shift*2),maxHp:baseHero.maxHp+threat*(10+run.shift*2),attack:baseHero.attack+threat*2,defense:baseHero.defense+Math.floor(threat/2)}:baseHero;
  if(run.campaign){const t=campaignThreat(run.campaign,run.incident);hero={...hero,level:hero.level+t,hp:hero.hp+t*5,maxHp:hero.maxHp+t*5,attack:hero.attack+t*2,defense:hero.defense+Math.floor(t/4)};}
  const title = kind === 'elite-review' ? 'Elite defense & checkpoint review' : kind === 'champion' ? 'Champion defense' : 'Routine defense';
  const description = kind === 'champion' ? 'Survive the champion encounter to complete the shift.'
    : 'Prepare your path and assigned roster before starting automated combat.';
  return { ...offer(run, kind, title, description, []), battleKind, hero };
}

function selectRandomKind(run: RunState): RandomKind {
  const eligible: Record<RandomKind, boolean> = {
    combat: true,
    event: eligibleEvents(run).length > 0,
    upgrade: upgradeOptions(run).length > 0,
    merchant: merchantOptions(run).length > 0,
    recruit: recruitOptions(run).length > 0,
  };
  const weighted = (Object.keys(CONTENT.randomIncidentWeights) as RandomKind[])
    .filter(kind => eligible[kind] && CONTENT.randomIncidentWeights[kind] > 0);
  const total = weighted.reduce((sum, kind) => sum + CONTENT.randomIncidentWeights[kind], 0);
  let roll = createRng(run.seed, `quarter:${run.incident}:incident-kind`).nextFloat() * total;
  for (const kind of weighted) {
    roll -= CONTENT.randomIncidentWeights[kind];
    if (roll < 0) return kind;
  }
  throw new Error('Invalid incident weights.');
}

function incidentOffer(run: RunState): QuarterOffer {
  const schedule = CONTENT.incidentSchedule.find(entry => entry.incident === run.incident);
  if (!schedule) throw new Error('No scheduled incident.');
  const kind = schedule.kind === 'random' ? selectRandomKind(run) : schedule.kind;
  return offerForKind(run, kind);
}

const ROUTE_RANDOM_WEIGHTS = { combat: 45, event: 25, upgrade: 10, merchant: 10, recruit: 5, vault: 5 } as const;
function routeRandomKind(run: RunState): keyof typeof ROUTE_RANDOM_WEIGHTS {
  const eligible: Record<keyof typeof ROUTE_RANDOM_WEIGHTS, boolean> = {
    combat: true, vault: true,
    event: eligibleEvents(run).length > 0,
    upgrade: upgradeOptions(run).length > 0,
    merchant: merchantOptions(run).length > 0,
    recruit: recruitOptions(run).length > 0,
  };
  const kinds = (Object.keys(ROUTE_RANDOM_WEIGHTS) as (keyof typeof ROUTE_RANDOM_WEIGHTS)[]).filter(kind => eligible[kind]);
  let roll = createRng(run.seed, `route:${run.incident}:incident-kind`).nextFloat() * kinds.reduce((sum, kind) => sum + ROUTE_RANDOM_WEIGHTS[kind], 0);
  for (const kind of kinds) { roll -= ROUTE_RANDOM_WEIGHTS[kind]; if (roll < 0) return kind; }
  return 'combat';
}
/** Route shifts: the scheduled incident as a card; heroes carry loot as expeditions do. */
function routeIncidentOffer(run: RunState): QuarterOffer {
  const schedule = CONTENT.incidentSchedule.find(entry => entry.incident === run.incident);
  if (!schedule) throw new Error('No scheduled incident.');
  const kind: OfferKind = schedule.kind === 'random' ? routeRandomKind(run) : schedule.kind;
  const pending = expeditionOffer(run, kind);
  return !pending.hero && pending.options.every(item => item.id === 'skip') ? offerForKind(run, 'loot') : pending;
}
function routeCard(state: QuarterState, run: RunState): QuarterState {
  const pending = routeIncidentOffer(run);
  return { ...state, run, pending, battle: null, stage: pending.hero ? 'ready' : 'choice' };
}
/** The upcoming hero's die and fork choice against the current layout (route shifts only). */
export function routeHeroPreview(state: QuarterState): { die: DieSize; branch: Branch; reason: string } | null {
  const hero = state.route && (state.stage === 'ready' || state.stage === 'combat') ? state.pending?.hero : undefined;
  if (!hero) return null;
  return { die: heroDie(hero, state.pending!.kind === 'champion'), ...chooseBranch(state.run, hero) };
}

function offerForKind(run: RunState, kind: OfferKind): QuarterOffer {
  switch (kind) {
    case 'doctrine': return doctrineOffer(run);
    case 'fork': return offer(run,kind,'Crossroads','Choose the hidden supply tunnel or challenge a relic carrier. Both routes complete this incident.',[
      option('route:safe','Supply tunnel · +1 space',`Recover ${cacheGold(run)} run gold and a supply chest.`,0,{type:'route',risky:false}),
      option('route:risk','Relic shortcut · +3 spaces','Fight an adventurer carrying rare-or-better treasure.',0,{type:'route',risky:true})]);
    case 'vault': return offer(run,kind,'Sealed vault','Open a safe cache or pay to attempt the secret vault.',[
      option('loot:supply','Safe cache',`Collect ${cacheGold(run)} run gold and a supply chest.`,0,{type:'loot'}),
      ...(run.gold>=4?[option('vault:open','Attempt secret vault','65% chance of rare-or-better treasure. Pay 4 run gold even if it fails.',4,{type:'vault'})]:[])]);
    case 'loot': return offer(run, kind, 'Supply cache', 'Collect a company supply shipment.', [option('loot:supply', `Collect ${cacheGold(run)} gold`, `Add ${cacheGold(run)} gold to this shift.`, 0, { type: 'loot' })]);
    case 'starter-build': return starterOffer(run);
    case 'combat': case 'elite-review': case 'champion': return battleOffer(run, kind);
    case 'construction': return offer(run, kind, 'Construction permit', 'Build one affordable room, or skip.', [...buildOptions(run), skip()]);
    case 'upgrade': return offer(run, kind, 'Upgrade draft', 'Choose one run-only upgrade, or skip.', [...upgradeOptions(run), skip()]);
    case 'merchant': return offer(run, kind, 'Trap merchant', 'Install one trap in a legal available slot, or skip.', [...merchantOptions(run), skip()]);
    case 'recruit': return offer(run, kind, 'Recruitment desk', 'Recruit one monster, or skip.', [...recruitOptions(run), skip()]);
    case 'preparation': return offer(run, kind, 'Final preparations',
      'Optionally buy one trap, or skip. Rearrange your layout and assign recruits during review before the champion.',
      [...merchantOptions(run), skip()]);
    case 'event': {
      const events=eligibleEvents(run);
      const themedIds:Record<ShiftPlan['region'],readonly string[]>={basement:['GOBLIN_PODCAST','BONE_UNION','INSPECTION_LIFT'],sewer:['OOZE_CLEAN','SAFETY_CAKE','SPIDER_CONVENTION'],crypt:['GHOST_EXPENSE','BONE_AUDIT','BONE_UNION'],foundry:['INSPECTION_LIFT','GARGOYLE_PARK','SAFETY_CAKE'],tower:['RUNE_PAPERJAM','PORTAL_EXPERIMENT','GHOST_EXPENSE'],portal:['PORTAL_COURIER','RIVAL_BID','LIQUID_LUNCH']};
      const themed=run.shiftPlan?events.filter(e=>themedIds[run.shiftPlan!.region].includes(e.id)):[];
      const pool=themed.length&&createRng(run.seed,'company:regional-event:'+run.incident).nextFloat()<.5?themed:events;
      const event = sample(run, 'event', pool, 1)[0];
      if (!event) throw new Error('No eligible event.');
      return offer(run, kind, event.name, event.description, eventOptions(run, event));
    }
  }
}

function doctrineOffer(run:RunState):QuarterOffer {
  const available=DOCTRINES.filter(d=>!run.doctrineIds?.includes(d.id));
  const preferredTags=new Set<string>();
  if(run.rooms.some(r=>r.trapId||contentFor(run).rooms.find(d=>d.id===r.definitionId)?.entryDamage!==undefined))preferredTags.add('Trap');
  if(run.rooms.some(r=>r.occupantIds.length))preferredTags.add('Crew');
  if(run.rooms.some(r=>r.attachedPathId)||run.rooms.length>1)preferredTags.add('Layout');
  if(run.core.hp<run.core.maxHp*.8)preferredTags.add('Recovery');
  if(run.shiftPlan?.employee==='mimic'||run.shiftPlan?.order==='frugal'||run.gold<15)preferredTags.add('Profit');
  const preferred=sample(run,'doctrine-synergy',available.filter(d=>preferredTags.has(d.tag)),1)[0];
  const choices=[...(preferred?[preferred]:[]),...sample(run,'doctrine-draft',available.filter(d=>d.id!==preferred?.id),preferred?2:3)];
  return offer(run,'doctrine','Dungeon doctrine — strategy card','Choose a temporary operational doctrine for this shift. It takes effect immediately, then you roll as usual.',choices.map(d=>option('doctrine:'+d.id,d.name,d.tag+' · '+d.description,0,{type:'doctrine',doctrineId:d.id})));
}
function openIncident(state: QuarterState, run: RunState): QuarterState {
  if(state.board?.route&&(run.incident===6||run.incident===11))state={...state,board:{...state.board,route:{...state.board.route,phase:run.shift}}};
  if(run.shiftPlan&&DOCTRINE_DRAFTS.some(n=>n===run.incident))return {...state,run,pending:doctrineOffer(run),battle:null,stage:'choice'};
  if (state.route) return routeCard(state, run);
  if (state.board) return { ...state, run, pending: null, battle: null, stage: 'roll' };
  const pending = incidentOffer(run);
  return { ...state, run, pending, battle: null,
    stage: pending.kind === 'starter-build' ? 'starter' : pending.hero ? 'ready' : 'choice' };
}

export function createQuarter(seed: string): QuarterState {
  if (typeof seed !== 'string' || seed.length === 0 || seed.length > 128) throw new Error('Seed must be 1–128 characters.');
  const run = createRun(seed);
  return { run, stage: 'starter', pending: starterOffer(run), battle: null, history: [], outcome: null, journal: [] };
}

/** Board mode retains the same quarter and combat engine; only encounter selection changes. */
export function createBoardQuarter(seed: string): QuarterState {
  return { ...createQuarter(seed), board: initialBoard() };
}

export function createExpeditionQuarter(seed:string,bonuses:RunBonuses=NO_BONUSES,contractTier?:number):QuarterState {
  if(contractTier!==undefined&&(!Number.isInteger(contractTier)||contractTier<1||contractTier>6))throw new Error('Invalid contract tier.');
  const base=createQuarter(seed),b=validateBonuses(bonuses,contractTier!==undefined);
  const run={...base.run,...(contractTier===undefined?{}:{contractTier}),companyBonuses:b,gold:base.run.gold+b.gold,core:{hp:base.run.core.hp+b.coreHp,maxHp:base.run.core.maxHp+b.coreHp}};
  return {...base,run,pending:starterOffer(run),board:expeditionBoard()};
}
/** Version five is additive: old board and contract constructors keep their exact rules. */
export function createCompanyShift(seed:string,bonuses:RunBonuses,tier:number,plan:ShiftPlan,campaign?:CampaignSnapshot):QuarterState {
  const validated=validateShiftPlan(plan),base=createExpeditionQuarter(seed,bonuses,tier);
  const run:RunState={...base.run,shiftPlan:validated,doctrineIds:[]};
  if(campaign){run.campaign=validateCampaignSnapshot(campaign);const p=campaignPower(campaign);run.gold+=p.gold;run.core={hp:run.core.hp+p.coreHp,maxHp:run.core.maxHp+p.coreHp};}
  const themed:Record<ShiftPlan['region'],string>={basement:'GOBLIN_BARRACKS',sewer:'SLIME_DRAIN',crypt:'BONE_OFFICE',foundry:'GAUNTLET',tower:'HAUNTED_HALL',portal:'VAULT_DESK'};
  const primary=themed[validated.region];
  const pathChoices=contentFor(run).rooms.filter(r=>r.kind==='path'&&r.id!==primary).map(r=>r.id);
  run.roomOffer=[primary,...sample(run,'company-starter:'+validated.region,pathChoices,2)];
  return {...base,run,pending:starterOffer(run),board:{...expeditionBoard(validated.region),...(campaign?{route:{seed,stage:campaign.startStage}}:{})}};
}
/** DEC-036: same inputs as a company shift; no token board, heroes walk the floor. */
export function createRouteShift(seed:string,bonuses:RunBonuses,tier:number,plan:ShiftPlan,campaign?:CampaignSnapshot):QuarterState {
  const { board: _board, ...base } = createCompanyShift(seed, bonuses, tier, plan, campaign);
  return { ...base, route: { version: 1 }, run: { ...base.run, heroRoute: true } };
}
function expeditionOffer(run:RunState,kind:OfferKind,relic=false):QuarterOffer {
  const pending=offerForKind(run,kind);
  if(!pending.hero)return pending;
  const lootId=expeditionDrop(run.seed,run.incident,relic||kind==='champion'||(run.contractTier??1)>=4?'rare':kind==='elite-review'||(run.contractTier??1)>=2?'uncommon':'common',run.contractTier,run.shiftPlan?.region);
  const loot=treasureDefinition(lootId);
  return {...pending,lootId,title:relic?'Relic raid':pending.title,description:`${pending.description} Carrying ${loot.name} (${loot.rarity}, ${loot.price} company gold).`};
}
function rollIncident(state: QuarterState,sides:DieSides=6): QuarterState {
  if (state.stage !== 'roll' || !state.board) throw new Error('No dice roll is available.');
  const { run } = state;
  let board = rollBoard(run.seed, run.incident, state.board,sides);
  const landed = boardTiles(board)[board.position]!.kind;
  const milestone = run.incident === 2 ? 'combat' : run.incident === 4 ? 'construction'
    : run.incident === 5 || run.incident === 10 ? 'elite-review' : run.incident === 15 ? 'champion' : null;
  const kind = milestone ?? (landed==='relic-raid'?'combat':landed);
  let pending = board.version===3?expeditionOffer(run,kind,!milestone&&landed==='relic-raid'):offerForKind(run, kind);
  if (!pending.hero && pending.options.every(item => item.id === 'skip')) {
    pending = offerForKind(run, 'loot');
    board = { ...board, override: 'loot' };
  } else if (milestone && milestone !== landed) {
    board = { ...board, override: milestone };
  }
  return { ...state, board, pending, stage: pending.hero ? 'ready' : 'choice' };
}

function planning(run: RunState): RunState {
  const next: RunState = { ...run, phase: 'planning' };
  delete next.battleId;
  return next;
}

function record(state: QuarterState, run: RunState, kind: OfferKind, description: string, defeated = false, lootId?:string): IncidentRecord[] {
  if (state.history.some(entry => entry.incident === run.incident)) throw new Error('Incident is already recorded.');
  return [...state.history, { incident: run.incident, kind, description, gold: run.gold, coreHp: run.core.hp, defeated, ...(lootId?{lootId}:{}) }];
}

function applyEvent(run: RunState, action: Extract<OfferAction, {type: 'event'}>): {run: RunState; description: string} {
  const event = (run.shiftPlan?[...CONTENT.events,...CONTRACT_EVENTS,...COMPANY_EVENTS]:run.contractTier===undefined?CONTENT.events:[...CONTENT.events,...CONTRACT_EVENTS]).find(entry => entry.id === action.eventId);
  const choice = event?.choices.find(entry => entry.id === action.choiceId);
  if (!event || !choice || !eligibleEventChoice(run, choice)) throw new Error('Event choice is no longer legal.');
  const cost = choice.cost ?? 0;
  let next = choice.recruitId ? recruitAtCost(run, choice.recruitId, cost) : { ...run, gold: run.gold - cost };
  const details = [`${event.name}: ${choice.label}.`];
  if (cost) details.push(`Paid ${cost} gold.`);
  if (choice.recruitId) details.push(`${contentFor(run).monsters.find(entry => entry.id === choice.recruitId)!.name} joined the roster.`);
  if (choice.reward) {
    next = { ...next, gold: next.gold + choice.reward };
    details.push(`Earned ${choice.reward} gold.`);
  }
  if (choice.repair) {
    const hp = Math.min(next.core.maxHp, next.core.hp + choice.repair);
    details.push(`Repaired ${hp - next.core.hp} core HP.`);
    next = { ...next, core: { ...next.core, hp } };
  }
  if (choice.chance) {
    const chance = choice.chance;
    const won = createRng(run.seed, `quarter:${run.incident}:event-roll:${event.id}:${choice.id}`).nextFloat()
      < chance.numerator / chance.denominator;
    next = { ...next, gold: next.gold + (won ? chance.winGold : -chance.loseGold) };
    details.push(won ? `Coin roll won ${chance.winGold} gold.` : `Coin roll lost ${chance.loseGold} gold.`);
  }
  return { run: next, description: details.join(' ') };
}

function choose(state: QuarterState, command: Extract<QuarterCommand, {type: 'choose'}>): QuarterState {
  const pending = state.pending;
  if (!pending || (state.stage !== 'starter' && state.stage !== 'choice') || pending.id !== command.offerId) throw new Error('No matching open offer.');
  const selected = pending.options.find(entry => entry.id === command.optionId) as ActionOption | undefined;
  if (!selected) throw new Error('Choose an option from the current offer.');
  const action = selected.action;
  if (state.stage === 'starter') {
    if (action.type !== 'starter') throw new Error('Choose a starter room.');
    const run = chooseStarter(state.run, action.definitionId);
    // chooseStarter opens incident 2; record the actual starting choice against #1.
    const history = record(state, { ...run, incident: state.run.incident }, pending.kind, `${selected.label} opened with its free recruit.`);
    return openIncident({ ...state, history }, run);
  }
  if(action.type==='doctrine'){
    if(!state.run.shiftPlan||state.run.doctrineIds?.includes(action.doctrineId)||!DOCTRINE_DRAFTS.some(n=>n===state.run.incident)||pending.kind!=='doctrine')throw new Error('Invalid doctrine choice.');
    let run={...state.run,doctrineIds:[...(state.run.doctrineIds??[]),action.doctrineId]};
    if(action.doctrineId==='rebate')run={...run,gold:run.gold+8};
    if(action.doctrineId==='clinic')run={...run,core:{...run.core,hp:Math.min(run.core.maxHp,run.core.hp+12)}};
    if(state.route)return routeCard(state,run);
    return {...state,run,pending:null,battle:null,stage:'roll'};
  }
  if(action.type==='route'){
    if(state.board?.version!==3||pending.kind!=='fork')throw new Error('No crossroads available.');
    const from=state.board.position,position=(from+(action.risky?3:1))%boardTiles(state.board).length;
    const board={...state.board,position,branchFrom:from};
    const next=expeditionOffer(state.run,action.risky?'combat':'loot',action.risky);
    return {...state,board,pending:next,stage:next.hero?'ready':'choice'};
  }
  let run = state.run;
  let lootId:string|undefined;
  let description = `${selected.label}.`;
  if (selected.cost) description += ` Paid ${selected.cost} gold.`;
  switch (action.type) {
    case 'build': run = buildRoom(run, action.definitionId, action.target); break;
    case 'upgrade': run = applyUpgrade(run, action.definitionId); description += ` ${selected.description}`; break;
    case 'recruit': run = recruitAtCost(run, action.definitionId, selected.cost); break;
    case 'trap': run = installTrap(run, action.roomId, action.definitionId); break;
    case 'event': ({run, description} = applyEvent(run, action)); break;
    case 'loot': run = { ...run, gold: run.gold + cacheGold(run) }; description = `Collected ${cacheGold(run)} gold from the supply cache.`; if(state.board?.version===3||state.route)lootId='SUPPLY_CHEST'; break;
    case 'vault': {
      if((state.board?.version!==3&&!state.route)||run.gold<4)throw new Error('Cannot open the vault.');
      run={...run,gold:run.gold-4};
      const won=createRng(run.seed,`expedition:vault:${run.incident}`).nextFloat()<.65;
      if(won)lootId=expeditionDrop(run.seed,run.incident,'rare',run.contractTier,run.shiftPlan?.region);
      description=won?`Vault opened! Recovered ${treasureDefinition(lootId!).name}. Paid 4 run gold.`:'Vault jammed. Paid 4 run gold; no treasure recovered.';
      break;
    }
    case 'skip': description = 'Skipped optional choice.'; break;
    case 'starter': throw new Error('Starter has already been chosen.');
  }
  return { ...state, run, stage: 'review', history: record(state, run, pending.kind, description, false, lootId) };
}

function startBattle(state: QuarterState): QuarterState {
  if (state.stage !== 'ready' || !state.pending?.hero || !state.pending.battleKind) throw new Error('No battle is ready.');
  const result = beginBattle(state.run, state.pending.hero, state.pending.battleKind);
  return { ...state, ...result, stage: 'combat' };
}

function advance(state: QuarterState, command: Extract<QuarterCommand, {type:'advance-battle'}>): QuarterState {
  const { battle, pending } = state;
  if (state.stage !== 'combat' || !battle || !pending || battle.cursor !== command.cursor) throw new Error('No matching active battle cursor.');
  const result = advanceBattle(state.run, battle, command.steps);
  if (result.battle.cursor < result.battle.events.length) return { ...state, ...result };
  const defeated = result.battle.outcome !== 'loss';
  const description = result.battle.outcome === 'retreat'
    ? `${result.battle.hero.name} retreated at the combat round limit. Earned ${result.battle.reward} gold.`
    : defeated ? `${result.battle.hero.name} defeated. Earned ${result.battle.reward} gold.`
      : `${result.battle.hero.name} destroyed the core.`;
  const history = record(state, result.run, pending.kind, description, defeated, defeated?pending.lootId:undefined);
  if (!defeated || result.run.core.hp === 0) return { ...state, ...result, history, stage: 'complete', outcome: 'defeat' };
  if (pending.kind === 'champion') return { ...state, ...result, history, stage: 'complete', outcome: 'victory' };
  // Keep the settled combat report until Next, but open free edits during review.
  return { ...state, ...result, run: planning(result.run), stage: 'review', history };
}

function nextIncident(state: QuarterState): QuarterState {
  if (state.stage !== 'review' || state.run.incident >= CONTENT.rules.incidentCount) throw new Error('No completed incident to advance.');
  const incident = state.run.incident + 1;
  const run = { ...planning(state.run), incident, shift: 1 + Math.floor((incident - 1) / CONTENT.rules.incidentsPerShift) };
  return openIncident(state, run);
}

function requireFreeEdit(state: QuarterState, allowChoice = false): void {
  if ((state.stage !== 'ready' && state.stage !== 'review' && state.stage !== 'roll' && !(allowChoice && state.stage === 'choice')) || state.run.phase !== 'planning') {
    throw new Error('Free layout edits are only allowed before battle or during incident review.');
  }
}

function validId(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= 512;
}

/** Canonicalize strictly so replays accept exactly the same runtime command shape. */
function canonicalCommand(command: QuarterCommand): QuarterCommand {
  if (!command || typeof command !== 'object' || !Number.isSafeInteger(command.incident)
      || command.incident < 1 || command.incident > CONTENT.rules.incidentCount) throw new Error('Invalid incident command.');
  const { incident, type } = command;
  const keys = (...extra: string[]) => {
    const expected = ['incident', 'type', ...extra];
    if (Object.keys(command).length !== expected.length || !expected.every(key => Object.prototype.hasOwnProperty.call(command, key))) {
      throw new Error('Invalid command fields.');
    }
  };
  const id = (value: string) => { if (!validId(value)) throw new Error('Invalid command identifier.'); return value; };
  switch (type) {
    case 'choose': keys('offerId', 'optionId'); return { incident, type, offerId: id(command.offerId), optionId: id(command.optionId) };
    case 'roll-tactic': keys('sides'); if(![4,6,8].includes(command.sides))throw new Error('Invalid die.');return {incident,type,sides:command.sides};
    case 'roll': case 'start-battle': case 'next': case 'abandon': keys(); return { incident, type };
    case 'advance-battle': {
      keys('cursor', 'steps');
      if (!Number.isSafeInteger(command.cursor) || command.cursor < 0 || command.cursor > MAX_ADVANCE
          || !Number.isSafeInteger(command.steps) || command.steps < 1 || command.steps > MAX_ADVANCE) throw new Error('Invalid combat advance.');
      return { incident, type, cursor: command.cursor === 0 ? 0 : command.cursor, steps: command.steps };
    }
    case 'assign': keys('rosterId', 'roomId'); return { incident, type, rosterId: id(command.rosterId), roomId: command.roomId === null ? null : id(command.roomId) };
    case 'move': {
      keys('roomId', 'direction');
      if (command.direction !== -1 && command.direction !== 1) throw new Error('Invalid move direction.');
      return { incident, type, roomId: id(command.roomId), direction: command.direction };
    }
    case 'build-room': keys('definitionId','attachedPathId');return {incident,type,definitionId:id(command.definitionId),attachedPathId:command.attachedPathId===null?null:id(command.attachedPathId)};
    case 'renovate': keys('roomId','specialty');return {incident,type,roomId:id(command.roomId),specialty:validateSpecialty(command.specialty)};
    case 'remove': keys('roomId'); return { incident, type, roomId: id(command.roomId) };
    case 'place': keys('roomId','square'); if (!isSquareId(command.square)) throw new Error('Unknown floor square.'); return { incident, type, roomId: id(command.roomId), square: command.square };
    case 'attach': keys('supportId', 'pathId'); return { incident, type, supportId: id(command.supportId), pathId: id(command.pathId) };
    default: throw new Error('Unknown shift command.');
  }
}

/** Pure state-machine transition. Reject stale commands, append only accepted canonical actions. */
export function dispatchQuarter(state: QuarterState, input: QuarterCommand): QuarterState {
  const command = canonicalCommand(input);
  if (state.stage === 'complete') throw new Error('Shift has already ended.');
  if (command.incident !== state.run.incident) throw new Error('Stale incident command.');
  if (state.journal.length >= MAX_JOURNAL) throw new Error('Shift command journal is full.');
  let next: QuarterState;
  switch (command.type) {
    case 'choose': next = choose(state, command); break;
    case 'roll': next = rollIncident(state); break;
    case 'roll-tactic': if(state.board?.version!==3)throw new Error('Special dice require an expedition.');next=rollIncident(state,command.sides);break;
    case 'start-battle': next = startBattle(state); break;
    case 'advance-battle': next = advance(state, command); break;
    case 'next': next = nextIncident(state); break;
    case 'assign': {
      requireFreeEdit(state);
      const current = state.run.rooms.find(room => room.occupantIds.includes(command.rosterId));
      if (state.run.roster.some(member => member.id === command.rosterId) && (current?.id ?? null) === command.roomId) {
        throw new Error('Monster already has that assignment.');
      }
      next = { ...state, run: assignMonster(state.run, command.rosterId, command.roomId) }; break;
    }
    case 'move':
      requireFreeEdit(state);
      next = { ...state, run: moveRoom(state.run, command.roomId, command.direction) }; break;
    case 'remove': {
      requireFreeEdit(state);
      const path = state.run.rooms.find(room => room.id === command.roomId && isPath(state.run,room));
      if (path && state.run.rooms.filter(room=>isPath(state.run,room)).length <= 1) throw new Error('Cannot remove the last path room.');
      next = { ...state, run: removeRoom(state.run, command.roomId) }; break;
    }
    case 'attach':
      requireFreeEdit(state);
      if (state.run.rooms.find(room => room.id === command.supportId)?.attachedPathId === command.pathId) {
        throw new Error('Support is already attached to that room.');
      }
      next = { ...state, run: attachSupport(state.run, command.supportId, command.pathId) }; break;
    case 'build-room': requireFreeEdit(state);next={...state,run:directBuild(state.run,command.definitionId,command.attachedPathId??undefined)};break;
    case 'renovate': requireFreeEdit(state);next={...state,run:renovateRoom(state.run,command.roomId,command.specialty)};break;
    case 'place': {
      if (!state.route) throw new Error('Floor squares exist only on hero-route shifts.');
      requireFreeEdit(state, true);
      const room = state.run.rooms.find(entry => entry.id === command.roomId);
      if (!room?.square) throw new Error('Only path rooms can be placed on the floor.');
      if (room.square === command.square) throw new Error('Room is already on that square.');
      const from = room.square;
      next = { ...state, run: { ...state.run, rooms: state.run.rooms.map(entry => entry.id === room.id ? { ...entry, square: command.square } : entry.square === command.square ? { ...entry, square: from } : entry) } };
      break;
    }
    case 'abandon':
      // No unresolved combat grants a partial payout. History tracks completed incidents only.
      next = { ...state, run: state.run.phase === 'combat' ? planning(state.run) : state.run,
        pending: null, battle: null, stage: 'complete', outcome: 'abandoned' }; break;
  }
  if (next.route) next = { ...next, run: withSquares(next.run) };
  return { ...next, journal: [...state.journal, command] };
}
