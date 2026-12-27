import { bestiaryAfterBattle } from './bestiary/hooks'; // E4 (docs/75 §4): no-op without the bestiary slice
import { streakPct } from './activeStreak'; // v1.0 W2 R-074
import { shareMult } from './buyout';
import { createRng } from '../../engine/rng';
import { CLASSES, TUNING } from './data';
import { EXIT_INTERVIEW } from './data07'; // v0.8 recruiting D2
import { openChest } from './treasury'; // v0.10.3 milestone crate
import { BONES, GEMS, MILESTONE_CRATE, RAID, boardHit, bonesPerAction, fatigueFloorHp, fatigueFloorPctAt, firstClearGems, partiesToClear, tempSalary, ticketGold, trapDamagePct, TRAP_BASE, windedMult } from './data05';
import { CONTENT } from './content';
import { CONTENT05, trapText } from './content05';
import { partyQuotes } from './linePools'; // v1.0 W7
import { simulateBattle, type BattleMods, type BattleResult, type Combatant } from './battle';
import { buildCrew, buildTemps, isTempId, tempId } from './shift';
import { generateRaidParty, heroResist, type Hero, type HeroItem, type PartyInfo } from './heroes';
import { dungeonOf, gatesFor, isRunBoard, layoutOf, newDungeon, postKey, postOf, postsOf, raidsToClear, stationedIn, tempCount, tempsAt, type DungeonState, type Post } from './dungeon';
import { walk } from './board';
import { companyBonus, monsterStats } from './stats';
import { SKILL_MAX_LEVEL } from './skills';
import { SKILL_IDS, TRAP_IDS, type BossGate, type CardEffect, type ItemInstance, type SkillId, type TileId, type TrapId } from './types';
import type { MemoEffect, StatusId } from './types'; // v0.8 events
import type { CompanyState } from './company';
import { earnBones } from './currency'; // v1.0 E9 currency merge
import { ladderGoldMult } from './rivalLadderGold'; // the rival ladder's Market Share (+1% all gold each)
import { expansionHeld } from './leapfrog'; // v1 E9 leapfrog: the frontier gate
import { addXp, grantItem, refreshTavern, tavernRarities } from './actions';
import { hireCostFor } from './roster'; // v1.0 readiness #12
import { autoEquip } from './equip';
import { DIRECTOR_AURA, DIRECTOR_UNIT_PREFIX, directorCombatant, directorConfig, hasAura, onThemeCleared, seatedAuraPower, type DirectorEvent } from './directors';
import { talentBonus } from './talents';
import { fileCard, fileDowned, specialCaseFor } from './album';
import { bump } from './lifetime';
import { capCareer, careerEffects, dungeonCareerPct, effectSum, trapBonusPct } from './careers';
import { RARITY_IDS } from './types';
import { afterFirstSessionRaid, firstCompanySoft, type SoftRaid } from './firstSession'; // v0.8 WP-03; v1.0 readiness #2
import { introDefersSupervisor, introForkChoice, introGates, introLoss, introRaidStart, introSoft, introTileKind, introWinGold } from './intro/staging'; // v1.0 E6 docs/74 §6: Dungeon 1 staging (no change unless the walkthrough is running)
import { bestCleared, recordMilestone } from './milestones'; // v0.8 X-07
// v0.7b divisions
import { RED_TAPE, gainRedTape, nudgesFor, redTapeOpen, redTapeRaid, redTapeTokens, type Nudge } from './redTape'; // v0.9 WP-02
import { RED_TAPE_USED } from './unlocks'; // v0.9 WP-02
import type { MemoText } from './content05'; // v0.9 WP-02
// v0.8 franchise
import { buildExtraOptions, chainedTraps, franchiseFee, franchiseLanding, isFranchiseTile, roomPostHealPct, roomStatMult, shrineExtraCards, shrineRigged, theftMultOf, trapBreaksFireCode, trapMultAt } from './franchise';
import { RED_TAPE_STUN, type StanceId } from './battleControls'; // v0.10 battle controls
import { incidentsOpen, setStance, stanceAt, stanceOptions, stancesOpen } from './stances'; // v0.10 battle controls
import { isNemesisSlot, nemesisHeroes, nemesisIdentity, nemesisLines, nemesisTrapMult, nemesisVisit, settleNemesis, type NemesisOutcome, type RaidNemesis } from './nemesis'; // v1.0 docs/50
import { directiveMods, pctMult, raidDirectiveMods, spendDirective, type DirectiveId } from './boardMeeting'; // v1.0 R-061
import { afterRaid } from './outcomeHooks'; // Package A seam (stars, Petty Cash)
import { SKIP_TEXT, activeDivision, divisionBattleMods, divisionLanding, divisionParty, divisionRaidFields, heatTick, isDivisionTile, newDivisionDungeon, parcelGems, type BranchId, type SkipTile } from './divisions';
import { tickTrials } from './trialState'; // v1.0 S3: free trial shifts end after one raid

export type RaidStage = 'roll' | 'battle' | 'pick' | 'build' | 'memo' | 'fork';
export type BattleContext = { kind: 'room'; tile: number } | { kind: 'boss'; gate: BossGate };
export type BuildOption = { kind: 'add_trap'; tile: number; trap: TrapId } | { kind: 'upgrade'; tile: number } | { kind: 'fortify'; gate: BossGate }
  | { kind: 'paperwork' }; // v0.9 WP-02: "File paperwork: +2 Red Tape (this raid)"
export interface Landing { turn: number; roll: number | null; tile: number; kind: TileId | 'boss' | 'net' | 'fork'; text: string; lap?: boolean; gate?: BossGate; gold?: number;
  /** Tiles walked in this movement segment (for the token animation) and its sequence number. */
  path?: number[]; move?: number;
  // v0.8 events: what this landing actually did, measured from the applied deltas (optional; old saves have none).
  ev?: LandingEvent;
  // end v0.8 events
  /** v0.9 WP-02: the die as rolled when Red Tape bent it (`roll` is then the steps actually walked). */
  bent?: number;
}
// v0.8 events
/** Measured outcome of a landing or memo for the board's event cards. Every number comes from the state before/after. */
export interface LandingEvent {
  /** Heroes whose HP changed; their total HP change (negative = damage); the average change as % of max HP. */
  heroes?: number; hp?: number; pct?: number;
  /** Heroes knocked out / brought back by this event. */
  downed?: number; revived?: number;
  trap?: TrapId; level?: number; status?: StatusId; statused?: number;
  /** Gold moved into the loot sack (vault), bones banked by the crew, a shrine's stat and buff gained. */
  grab?: number; sack?: number; bones?: number; stat?: 'attack' | 'defence' | 'speed' | 'luck'; buff?: number;
  /** Memo outcome: the effect chosen and its measured result. */
  memo?: MemoEffect; gold?: number; souls?: number; monsters?: number; monsterHp?: number; traps?: number;
  /** Boss gate step: the alarm pulled them in, the room was empty/unstaffed, or the party fought past it. Room: an ambush. */
  step?: 'alarm' | 'unstaffed' | 'past' | 'ambush' | 'empty' | 'door'; // v0.12 'door': a run board's Heart's door
  /** v0.9 WP-02: Red Tape tokens gained (memo, build site). */
  redTape?: number;
}
/** HP change across the party between two snapshots (same hero order). */
export function heroDelta(before: Hero[], after: Hero[]): Pick<LandingEvent, 'heroes' | 'hp' | 'pct' | 'downed' | 'revived'> {
  let heroes = 0, hp = 0, pctSum = 0, downed = 0, revived = 0;
  after.forEach((h, i) => {
    const b = before[i]; if (!b || b.id !== h.id) return;
    const d = h.hp - b.hp; if (!d) return;
    heroes++; hp += d; pctSum += (d / Math.max(1, h.maxHp)) * 100;
    if (b.hp > 0 && h.hp <= 0) downed++;
    if (b.hp <= 0 && h.hp > 0) revived++;
  });
  return { heroes, hp: Math.round(hp), pct: heroes ? Math.round(pctSum / heroes) : 0, downed, revived };
}
// end v0.8 events
export interface RaidState {
  seed: string; dungeon: number; raidNo: number; replay: boolean;
  info: PartyInfo; heroes: Hero[];
  pos: number; turn: number; laps: number; gatesDone: number; netted: boolean;
  stage: RaidStage;
  battle: BattleResult | null; context: BattleContext | null;
  offer: string[] | null; build: BuildOption[] | null; memo: string | null;
  cardIds: string[]; cards: CardEffect[]; skills: Partial<Record<SkillId, number>>;
  /** HP of this dungeon's monsters during the raid; missing = full, 0 = knocked out until the raid ends. */
  monsterHp: Record<string, number>; fought: string[]; revivesLeft: number;
  pot: number; sack: number;
  buffs: { attack: number; defence: number; speed: number; luck: number };
  fortify: Partial<Record<BossGate, number>>;
  log: Landing[];
  /** Gold paid out during the raid (ticket booth, memos), already banked. */
  paid: number;
  /** Gear dropped by heroes the moment they went down: yours whatever the raid's outcome. */
  dropped?: HeroItem[];
  /** A move paused at a fork: the dungeon chooses which corridor the party takes. */
  fork?: { at: number; options: number[]; steps: number; die: number } | null;
  /** Movement segments so far (the UI animates each new one). */
  moves?: number;
  /** v0.6: bones earned so far this raid (already banked in company.bones; the raid strip's running counter). */
  bones?: number;
  // v0.7b divisions: set only on raids in a division (never on Headquarters raids).
  division?: BranchId;
  /** Purgatory Postal Service: parcels the party still carries, and parcels the crew stole (gems at the end). */
  parcels?: number; parcelsStolen?: number;
  /** Hell's Kitchen: heat 0-100; at 100 every battle starts in Overtime. */
  heat?: number;
  /** A division tile cost the party its next turn. */
  skipTurn?: SkipTile | null;
  // end v0.7b divisions
  // v0.8 WP-01: party-wide Winded stacks (0–3) and the campfire tiles already burnt out this raid. Missing = 0 / none.
  winded?: number; burnt?: number[];
  /** v0.9 WP-02: Red Tape tokens held (0–3). Missing = this raid has no Red Tape (it opened after the Dungeon 2 clear). */
  redTape?: number;
  // v0.10 battle controls (docs/40). All optional; an older save has none of them.
  /** This raid's battles have Workplace Incidents (decided at the start, like Red Tape). */
  incidents?: true;
  /** The current battle has started playing: its stance and Red Tape complaint can no longer change (no replay-peek). */
  stanceLocked?: true;
  /** The hero served a Red Tape complaint in the current battle (stunned 1 turn); cleared when the battle resolves. */
  tapeStun?: string;
  /** v0.10 R-039: Auto-continue fights the current battle in the recommended stance (the post's own stance is untouched). */
  autoStance?: StanceId;
  /** v0.10 R-064: card shrines already used this raid (each deals once per raid). Missing = none. */
  dealt?: number[];
  /** v1.0 (docs/50): this raid is the Nemesis's visit (its counter, and what hurt it). Missing = an ordinary party. */
  nemesis?: RaidNemesis;
  /** v1.0 R-061: the Board Meeting directive this raid runs under (fixed at the start). Missing = none. */
  directive?: DirectiveId;
}
export interface RaidOutcome {
  /** v1.0 W2 R-074: the active-play streak bonus (%) on this raid's gold; absent = none. */
  streakPct?: number;
  dungeon: number; raidNo: number; won: boolean; abandoned: boolean; partyName: string; line: string;
  gold: number; souls: number; xp: number; items: HeroItem[]; stolenGold: number; stolenItem: HeroItem | null; cleared: boolean; newDungeon: number | null;
  /** Gear auto-equip issued to the crew after the raid. */
  issued?: number;
  /** v0.6: bones earned during the raid (banked as they came) and gems earned by it (first clear, champion). */
  bones: number; gems: number;
  /** v0.7: a first clear made this theme's Lord join the board as a Director, or added +1 tenure. */
  director?: DirectorEvent;
  /** v0.7b divisions: gems paid for stolen parcels (already included in `gems`). */
  parcelGems?: number;
  /** Temp Agency: temps on the payroll this raid and the salary already taken out of `gold` (which is net). */
  temps?: number; salary?: number;
  /** v0.8 recruiting D2: this win earned an Exit Interview voucher; the number now held (1–3). Absent = none earned. */
  exitVoucher?: number;
  /**
   * v1.0 readiness #12: this win earned an Exit Interview voucher while the stack was full, so it was paid as gold
   * instead (the dearest hire on offer; already included in the company's gold, not in `gold`). Absent = none.
   */
  voucherGold?: number;
  /** v0.8 franchise: gold paid as the franchise fee for the dungeon this clear opened. */
  franchiseFee?: number;
  /** v0.10.3: this raid was the Nth played here (`raids`), so Head Office sent a free Supply Crate of `items` items. */
  milestoneCrate?: { raids: number; items: number };
  /**
   * v1.0 readiness #2: this loss was the `AUTOPILOT.pauseAfterLosses`th (or later) in a row, so Auto-continue should
   * stop here and invite hand play (the UI reads it; the engine never starts raids by itself). Absent = keep going.
   */
  autopilotPause?: { losses: number };
  /** v1.0 (docs/50): this raid was a Nemesis visit; whether you beat it, and what beat it. Absent = an ordinary party. */
  nemesis?: NemesisOutcome;
  /** v1.0 R-061: the directive this raid ran under and the raids it still covers after it (0 = it lapsed). Absent = none. */
  directive?: { id: DirectiveId; raidsLeft: number };
}
/** v1.0 readiness #2: Auto-continue stops after this many losses in a row (it was 3, in the UI). */
export const AUTOPILOT = { pauseAfterLosses: 2 } as const;
/** v1.0 readiness #2: true when the raid statement on screen asks Auto-continue to stop (a loss streak at the limit). */
export const autopilotShouldPause = (c: Pick<CompanyState, 'lastOutcome'>): boolean => !!c.lastOutcome?.autopilotPause;

const fail = (message: string): never => { throw new Error(message); };
const SKILL_PREFIX = 'skill:';
const replaceDungeon = (c: CompanyState, d: DungeonState): CompanyState => ({ ...c, dungeons: c.dungeons.map(x => (x.n === d.n ? d : x)) });
const requireRaid = (c: CompanyState, stage?: RaidStage): RaidState => {
  const r = c.raid ?? fail('No raid in progress.');
  if (stage && r!.stage !== stage) fail(`The raid is not waiting for that (${r!.stage}).`);
  return r!;
};
const pushLog = (r: RaidState, entry: Landing): RaidState => ({ ...r, log: [...r.log, entry].slice(-8) });
export const heroesAlive = (r: RaidState) => r.heroes.filter(h => h.hp > 0);
/** v0.6: bank `actions` × bonesPerAction(n) bones on the company immediately and count them on the raid. */
const bank = (c: CompanyState, r: RaidState, actions: number): [CompanyState, RaidState] => {
  const bones = Math.round(actions * bonesPerAction(r.dungeon) * shareMult(c));
  if (bones <= 0) return [c, r];
  return [earnBones(c, bones), { ...r, bones: (r.bones ?? 0) + bones }]; // v1.0 E9: gold with the currency merge on
};
const pickFrom = <T,>(rng: { nextFloat(): number }, list: readonly T[]): T => list[Math.floor(rng.nextFloat() * list.length)]!;

// ---------- start ----------
export function startRaid(c: CompanyState, n: number): CompanyState {
  if (c.raid) fail('A raid is already in progress.');
  const d = dungeonOf(c, n);
  if (!stationedIn(d).some(uid => c.monsters.some(m => m.uid === uid)) && !tempCount(d, c)) fail('Nobody is stationed in this dungeon yet. Assign monsters on its Stations screen first.');
  const total = raidsToClear(c, n); // v1.0 readiness #9: one raid on a re-clear after a buyout
  const replay = d.cleared;
  const raidNo = replay ? Math.max(1, Math.ceil(total * RAID.replayDifficulty)) : Math.min(total, d.raidsWon + 1);
  const seed = `${c.seed}:raid:${c.counters.raids}`;
  const division = activeDivision(c); // v0.7b divisions: division raids have their own parties and difficulty
  // v1.0 (docs/50): raid 3 of every new HQ dungeon from Dungeon 4 is the Nemesis's visit (a retry of the slot meets it again).
  const visit = isNemesisSlot(n, raidNo, total, replay, division === 'hq') ? nemesisVisit(c, n) : null;
  const cast = visit ? { ...nemesisLines(c, visit.retry), name: nemesisIdentity(c.seed).name, members: nemesisIdentity(c.seed).members } : undefined;
  const { info: party, heroes: rolled, pot: basePot } = division !== 'hq' ? divisionParty(c, division, n, raidNo, total, replay, seed) : generateRaidParty(replay ? seed : `${c.seed}:d${n}`, n, raidNo, total, replay, seed, cast, d.theme); // v0.8 X-02: gear by attempt; doc 57 Lords: the dungeon's loot
  const soft = introSoft(c, n, raidNo, replay) ?? firstCompanySoft(c, n, raidNo, replay, division === 'hq'); // v1.0 E6 docs/74 §6: the D1 party table during the walkthrough; v1.0 readiness #2
  const counter = visit ? c.nemesis?.counter : undefined;
  const directed = directiveMods(c); // v1.0 R-061: the Board Meeting directive in force covers this raid
  const heroes = withDirective(visit ? nemesisHeroes(rolled, c.nemesis?.beaten ?? 0, counter) : soft ? rolled.map(h => softenHero(h, soft)) : rolled, directed?.mods.heroHpPct, directed?.mods.heroAtkPct);
  const info = partyQuotes(c, party, rolled[0]?.classId, replay ? 0 : d.slotLosses ?? 0); // v1.0 W7 (R-020): pool lines for generated parties, R-089 the lead's class voice, and a story party's retry lines; text only, no rng drawn
  const pot = hasAura(c, d, 'pot_bonus') ? Math.round(basePot * (1 + DIRECTOR_AURA.potPct * seatedAuraPower(c, d, heroes.map(h => h.classId)) / 100)) : basePot; // v0.7 directors; v0.10 R-081
  // v0.7 Strategy Board (R&D node 6): the raid opens with one random skill at level 1.
  const opening: Partial<Record<SkillId, number>> = talentBonus(c).startSkill ? { [pickFrom(createRng(seed, 'v07-start-skill'), SKILL_IDS)]: 1 } : {};
  const raid: RaidState = {
    seed, dungeon: n, raidNo, replay, info, heroes, pos: 0, turn: 0, laps: 0, gatesDone: 0, netted: false, stage: 'roll',
    battle: null, context: null, offer: null, build: null, memo: null, cardIds: [], cards: [], skills: opening,
    monsterHp: {}, fought: [], revivesLeft: 0, pot, sack: 0, buffs: { attack: 0, defence: 0, speed: 0, luck: 0 }, fortify: {},
    log: [{ turn: 0, roll: null, tile: 0, kind: 'start', text: info.intro }], paid: 0,
    ...divisionRaidFields(division, n, replay), // v0.7b divisions
    ...(introRaidStart(c, n, replay) as Partial<RaidState>), // v1.0 E6 docs/74 §6: a staged D1 raid has one boss alarm (gatesDone 2)
    ...(redTapeOpen(c) ? { redTape: RED_TAPE.start } : {}), // v0.9 WP-02
    ...(incidentsOpen(c) ? { incidents: true as const } : {}), // v0.10 battle controls
    ...(visit ? { nemesis: { visit: visit.visit, retry: visit.retry, ...(counter ? { counter } : {}) } } : {}), // v1.0 docs/50
    ...(directed ? { directive: directed.id } : {}), // v1.0 R-061
  };
  if (directed?.mods.redTape && raid.redTape !== undefined) raid.redTape = Math.min(RED_TAPE.max, raid.redTape + directed.mods.redTape); // v1.0 R-061
  // v1.0 docs/50: the visit is counted when the Nemesis first walks into a dungeon (a retry is the same visit).
  const nemesis = visit && !visit.retry ? { ...(c.nemesis ?? { beaten: 0, escaped: 0 }), met: visit.visit, at: n } : c.nemesis;
  return { ...c, raid, lastOutcome: null, counters: { ...c.counters, raids: c.counters.raids + 1 }, ...(nemesis ? { nemesis } : {}) };
}
/** v1.0 R-061: a directive's hero HP and attack change (no rng; 0/undefined leaves the hero exactly as rolled). */
function withDirective(heroes: Hero[], hpPct = 0, atkPct = 0): Hero[] {
  if (!hpPct && !atkPct) return heroes;
  const hp = 1 + hpPct / 100, hit = 1 + atkPct / 100;
  return heroes.map(h => { const maxHp = Math.max(1, Math.round(h.maxHp * hp)); return { ...h, maxHp, hp: maxHp, stats: { ...h.stats, hp: Math.round(h.stats.hp * hp * 10) / 10, atk: Math.round(h.stats.atk * hit * 10) / 10, mag: Math.round(h.stats.mag * hit * 10) / 10 } }; });
}

/** v1.0 readiness #2: a first-company softened hero (raid 1 of D1 since v0.31; raid 3 of D1 and D2) at FIRST_COMPANY's HP and attack (no rng: the party is otherwise the same). */
function softenHero(h: Hero, soft: SoftRaid): Hero {
  const hp = soft.hpPct / 100, hit = soft.atkPct / 100;
  const maxHp = Math.max(1, Math.round(h.maxHp * hp));
  return { ...h, maxHp, hp: maxHp, stats: { ...h.stats, hp: Math.round(h.stats.hp * hp * 10) / 10, atk: Math.round(h.stats.atk * hit * 10) / 10, mag: Math.round(h.stats.mag * hit * 10) / 10 } };
}
/**
 * The boss gate the alarm reaches on `turn`, if any. v0.12 (docs/53 §7.1 decision 4): on a run-family board the final
 * boss is not on the alarm: it waits at the Heart's door at the end of the road (`doorOpen`).
 */
export function gateAt(d: DungeonState, gatesDone: number, turn: number, staged: readonly [number, number, number] | null = null): BossGate | null {
  const gates = staged ?? gatesFor(d); // v1.0 E6: `introGates(c, d.n)` during a staged D1 raid
  if (gatesDone >= 2 && isRunBoard(d)) return null;
  return gatesDone < 3 && turn >= gates[gatesDone]! ? (['mini', 'mid', 'final'] as const)[gatesDone]! : null;
}
/**
 * v0.12 run boards (Tommy: "for the long boards I'd like for it to go to the end of the board"): the Heart's door at the
 * end of the road opens once the mid-boss is behind the party, `leadTurns` before the final alarm turn would have rung.
 * Until then the end of the road is the lift back to the lobby (the lap); from then the next time the party reaches the
 * end of the road, it walks into the Heart. The party needs about half a lap (three turns) to get there, so three turns
 * early puts the average Heart fight where the ring's alarm does (simulator pass, docs/53 §7.1: on the alarm turn
 * itself, runs played 1–2 turns longer and the dungeon won 5–9 points more at D4 and D8).
 */
export const RUN_DOOR = { leadTurns: 3 };
export const doorTurn = (d: DungeonState) => Math.max(1, gatesFor(d)[2] - RUN_DOOR.leadTurns);
export const doorOpen = (d: DungeonState, gatesDone: number, turn: number) => isRunBoard(d) && gatesDone === 2 && turn >= doorTurn(d);
/** Tiles a roll of 1–6 would reach from the current position (for the board highlight). */
export function reachable(r: RaidState, size: number): number[] {
  return [1, 2, 3, 4, 5, 6].map(step => (r.pos + step) % size);
}
/** The die result for the next roll (deterministic: reloading never re-rolls). */
export const nextDie = (r: RaidState) => 1 + Math.floor(createRng(r.seed, `v05-roll:${r.turn + 1}`).nextFloat() * 6);
/** v0.9 WP-02: the die the next roll moves by, or null when it moves nobody (a boss alarm, a net, a skipped turn). */
export function pendingDie(c: CompanyState): number | null {
  const r = c.raid;
  if (!r || r.stage !== 'roll' || r.netted || r.skipTurn) return null;
  const d = dungeonOf(c, r.dungeon);
  if (gateAt(d, r.gatesDone, r.turn + 1, introGates(c, d.n))) return null;
  if (doorOpen(d, r.gatesDone, r.turn + 1) && r.pos === layoutOf(d).end) return null; // v0.12: already at the Heart's door
  return nextDie(r);
}
/** v0.9 WP-02: the nudges Red Tape offers on the next roll ([] = the roll never pauses: no token, or no die). */
export function nudgeChoices(c: CompanyState): Nudge[] {
  const die = pendingDie(c);
  return die !== null && c.raid && redTapeTokens(c.raid) > 0 ? nudgesFor(die) : [];
}

// ---------- battles ----------
export function heroCombatants(r: RaidState): Combatant[] { // v0.8 WP-01: exported for the Winded tests
  const lap = RAID.lapPower * r.laps;
  const winded = windedMult(r.winded); // v0.8 WP-01: Winded lowers attack and defence until the next boss fight is over
  return r.heroes.flatMap((h, slot) => {
    if (h.hp <= 0) return [];
    const spec = CLASSES[h.classId];
    const s = { ...h.stats };
    s.atk *= 1 + lap + r.buffs.attack / 100; s.mag *= 1 + lap + r.buffs.attack / 100;
    s.def *= 1 + lap + r.buffs.defence / 100; s.res *= 1 + lap + r.buffs.defence / 100;
    if (winded !== 1) { s.atk *= winded; s.mag *= winded; s.def *= winded; s.res *= winded; }
    s.spd *= 1 + r.buffs.speed / 100; s.crit += r.buffs.luck / 2; s.dodge = Math.min(60, s.dodge + r.buffs.luck / 2);
    s.hp = h.maxHp;
    return [{ id: h.id, side: 'enemy' as const, name: h.name, kind: h.classId, slot, role: spec.role, attack: spec.attack, special: spec.special,
      taunt: spec.taunt, targetsBack: spec.targetsBack, stats: s, hp: h.hp, boss: r.info.champion && slot === 0, personality: h.personality,
      statuses: h.pending, resist: heroResist(h.classId), look: h.look }];
  }).map((u, slot) => ({ ...u, slot }));
}
function mods(r: RaidState): BattleMods {
  const sum = (type: string) => r.cards.filter(e => e.type === type).reduce((t, e) => t + e.value, 0);
  const revive = r.cards.filter(e => e.type === 'revive_once').reduce((m, e) => Math.max(m, e.value), 0);
  return { lifesteal: sum('lifesteal'), thorns: sum('thorns'), doubleStrike: sum('double_strike_chance'), shieldStart: sum('shield_start'),
    executeBelow: r.cards.filter(e => e.type === 'execute_below').reduce((m, e) => Math.max(m, e.value), 0), reviveCharges: r.revivesLeft,
    reviveHpPct: revive || TUNING.reviveHpPct, skills: (Object.entries(r.skills) as [SkillId, number][]).map(([id, level]) => ({ id, level })) };
}
export function postMonsters(d: DungeonState, context: BattleContext): string[] {
  return context.kind === 'boss' ? d.bosses[context.gate] : d.rooms[String(context.tile)] ?? [];
}
function fight(c: CompanyState, r: RaidState, context: BattleContext): RaidState | null {
  const d = dungeonOf(c, r.dungeon);
  const tile = context.kind === 'room' ? d.tiles[context.tile] : undefined;
  const t = talentBonus(c);
  const mult = (context.kind === 'boss' ? 1 + (r.fortify[context.gate] ?? 0) / 100 : 1 + (RAID.roomLevelBonusPct + t.roomLevelBonusPct) * ((tile?.level ?? 1) - 1) / 100)
    * (context.kind === 'room' ? roomStatMult(d, context.tile) : 1); // v0.8 franchise: Rested Staff
  const staff = buildCrew(c, postMonsters(d, context), r.cards, r.monsterHp, mult);
  // Temp Agency: temps fill the post's empty desks after its monsters.
  const post: Post = context.kind === 'boss' ? { kind: 'boss', gate: context.gate } : { kind: 'room', tile: context.tile };
  const at = postsOf(d).findIndex(p => postKey(p) === postKey(post));
  const temps = buildTemps(c, d.n, postKey(post), Math.max(0, at), tempsAt(d, post, c), r.cards, r.monsterHp, mult);
  // v0.7 directors: the seated Director fronts the final-boss battle; its aura covers every battle in this dungeon.
  const lord = context.kind === 'boss' && context.gate === 'final' && d.director ? directorCombatant(c, d, r.monsterHp[DIRECTOR_UNIT_PREFIX + d.director]) : null;
  const crew = [...(lord ? [lord] : []), ...staff, ...temps].map((u, slot) => ({ ...u, slot }));
  if (!crew.length) return null;
  // v0.7 Strategy Board: trap statuses at double strength (Operations 10), skill damage and early evolutions (R&D).
  const enemies = t.trapStatusPower > 1 ? heroCombatants(r).map(u => ({ ...u, statusPower: t.trapStatusPower })) : heroCombatants(r);
  const talentMods = { ...(t.skillDamageMult !== 1 ? { skillPower: t.skillDamageMult } : {}), ...(t.evolveAt !== SKILL_MAX_LEVEL ? { evolveAt: t.evolveAt } : {}) };
  const ambush = context.kind === 'room' ? { ambush: true } : {}; // v0.8 WP-01: the crew acts first in round 1 of a room fight
  // v0.10 battle controls: the post's stance, this raid's incidents, and a Red Tape complaint served at the intro.
  const stance = r.autoStance ?? stanceAt(d, post); // v0.10 R-039: Auto-continue's recommended stance, this fight only
  const controls = { ...(stance !== 'balanced' ? { stance } : {}), ...(r.incidents ? { incidents: true } : {}), ...(r.tapeStun ? { stunAtStart: [r.tapeStun] } : {}), fatigueFloorPct: fatigueFloorPctAt(r.dungeon), ...(r.dungeon >= TUNING.suddenDeathFromDungeon ? { suddenDeath: true } : {}) }; // v0.10 R-006; v1.0 readiness #4
  const battle = simulateBattle({ crew, enemies, seed: `${r.seed}:b:${r.turn}:${r.gatesDone}`, mods: { ...mods(r), ...talentMods, ...divisionBattleMods(r), ...ambush, ...controls }, director: directorConfig(c, d, !!lord, r.heroes.map(h => h.classId)) }); // v0.7b divisions: heat
  return { ...r, stage: 'battle', battle, context, ...(r.nemesis ? { nemesis: { ...r.nemesis, stance } } : {}) }; // v1.0 docs/50: what beat it
}

/** Apply a finished battle: carry HP for both sides, then win the raid, let the party through, or offer the boss pick. */
export function resolveRaidBattle(c: CompanyState): CompanyState {
  const r = requireRaid(c, 'battle');
  const result = r.battle ?? fail('No battle to resolve.');
  const fallen = r.heroes.filter(h => h.hp > 0 && (result!.finalHp[h.id] ?? h.hp) <= 0);
  const heroes = r.heroes.map(h => (result!.finalHp[h.id] === undefined ? h : { ...h, hp: result!.finalHp[h.id]!, pending: [], ...(result!.finalHp[h.id]! <= 0 ? { gear: [] } : {}) }));
  const monsterHp = { ...r.monsterHp };
  const crewIds = result!.units.filter(u => u.side === 'crew').map(u => u.id);
  for (const id of crewIds) monsterHp[id] = result!.finalHp[id] ?? 0;
  // Overtime card: monsters still standing patch up after each fight.
  const heal = r.cards.filter(e => e.type === 'heal_after_wave').reduce((t, e) => t + e.value, 0);
  if (heal > 0) for (const unit of result!.units.filter(u => u.side === 'crew')) if ((monsterHp[unit.id] ?? 0) > 0) monsterHp[unit.id] = Math.min(unit.maxHp, Math.round(monsterHp[unit.id]! + unit.maxHp * heal / 100));
  // v0.7 careers: heal_post (survivors at this post patch up) and bones_per_fight.
  const postEffects = crewIds.flatMap(id => { const m = c.monsters.find(x => x.uid === id); return m ? careerEffects(m) : []; });
  const postHeal = capCareer('heal_post', effectSum(postEffects, 'heal_post')); // v0.8 X-06: capped
  if (postHeal > 0) for (const unit of result!.units.filter(u => u.side === 'crew')) if ((monsterHp[unit.id] ?? 0) > 0) monsterHp[unit.id] = Math.min(unit.maxHp, Math.round(monsterHp[unit.id]! + unit.maxHp * postHeal / 100));
  const careerBones = capCareer('bones_per_fight', effectSum(postEffects, 'bones_per_fight')); // v0.8 X-06: capped
  // v0.8 franchise: Warm Shift (a campfire beside this minion room) patches up the survivors.
  const warm = r.context?.kind === 'room' ? roomPostHealPct(dungeonOf(c, r.dungeon), r.context.tile) : 0;
  if (warm > 0) for (const unit of result!.units.filter(u => u.side === 'crew')) if ((monsterHp[unit.id] ?? 0) > 0) monsterHp[unit.id] = Math.min(unit.maxHp, Math.round(monsterHp[unit.id]! + unit.maxHp * warm / 100));
  const fought = [...new Set([...r.fought, ...crewIds])];
  const { stanceLocked: _locked, tapeStun: _stun, autoStance: _auto, ...settled } = r; // v0.10: the next battle starts unlocked
  let next: RaidState = { ...settled, heroes, monsterHp, fought, winded: windedAfter(r), dropped: [...(r.dropped ?? []), ...fallen.flatMap(h => h.gear)], battle: null, revivesLeft: Math.max(0, r.revivesLeft - result!.revivesUsed), stage: 'roll' };
  const kills = result!.kills;
  let company: CompanyState = bestiaryAfterBattle(fileDowned({ ...c, counters: { ...c.counters, kills: c.counters.kills + kills } }, fallen, r.replay), result!); // v0.8 X-11; E4: KOs, killing blows
  [company, next] = bank(company, next, BONES.battle + BONES.heroDowned * fallen.length + careerBones);
  if (!heroesAlive(next).length) return finishRaid({ ...company, raid: next }, true);
  const context = r.context!;
  next = { ...next, context: null };
  if (context.kind === 'boss') {
    if (context.gate === 'final') return finishRaid({ ...company, raid: next }, false);
    next = pushLog({ ...next, gatesDone: next.gatesDone + 1 }, { turn: r.turn, roll: null, tile: r.pos, kind: 'boss', gate: context.gate, text: context.gate === 'mid' ? r.info.midLine : 'The party fights its way past the boss.', ev: { step: 'past' } }); // v0.8 events: ev
    return { ...company, raid: { ...next, stage: 'pick', offer: drawOffer(next) } };
  }
  return { ...company, raid: next };
}

// v0.8 WP-01: the party gains a Winded stack after each room fight (max 3); a boss fight clears it.
const windedAfter = (r: RaidState): number => (r.context?.kind === 'room' ? Math.min(RAID.windedMax, (r.winded ?? 0) + 1) : 0);
/** v0.8 WP-01: the party's Winded stacks (the party chip and the boss log line). */
export const partyWinded = (r: RaidState) => Math.max(0, Math.min(RAID.windedMax, r.winded ?? 0));
export const windedText = (stacks: number) => (stacks > 0 ? ` Winded ×${stacks}: −${Math.round(RAID.windedPct * stacks)}% for the boss.` : '');
// end v0.8 WP-01

// ---------- rolling and landing ----------
/** Roll the die. v0.9 WP-02: `nudge` −1/+1 spends one Red Tape token to walk one tile less/more than rolled. */
export function rollDie(c: CompanyState, nudge: Nudge = 0): CompanyState {
  const r0 = requireRaid(c, 'roll');
  if (nudge !== 0 && !nudgeChoices(c).includes(nudge)) fail('Red Tape cannot bend this roll.');
  const d = dungeonOf(c, r0.dungeon);
  const turn = r0.turn + 1;
  let r: RaidState = heatTick({ ...r0, turn }); // v0.7b divisions: the kitchen heats up every turn
  const gate = gateAt(d, r.gatesDone, turn, introGates(c, d.n));
  if (gate) {
    const fought = fight(c, r, { kind: 'boss', gate });
    const bossName = CONTENT05.board.bosses[gate];
    if (fought) return { ...c, raid: pushLog(fought, { turn, roll: null, tile: r.pos, kind: 'boss', gate, text: `The boss alarm rings! The party is pulled into ${bossName}.${windedText(partyWinded(r))}`, ev: { step: 'alarm', monsters: fought.battle?.units.filter(u => u.side === 'crew').length } }) }; // v0.8 events: ev; v0.8 WP-01: Winded line
    if (gate === 'final') return finishRaid({ ...c, raid: pushLog(r, { turn, roll: null, tile: r.pos, kind: 'boss', gate, text: `${bossName} is empty. The heroes walk right in.`, ev: { step: 'unstaffed' } }) }, false); // v0.8 events: ev
    return { ...c, raid: pushLog({ ...r, gatesDone: r.gatesDone + 1 }, { turn, roll: null, tile: r.pos, kind: 'boss', gate, text: `${bossName} is unstaffed. The party strolls past.`, ev: { step: 'unstaffed' } }) }; // v0.8 events: ev
  }
  if (r.netted) return { ...c, raid: pushLog({ ...r, netted: false }, { turn, roll: null, tile: r.pos, kind: 'net', text: 'The party is still untangling itself from the net.' }) };
  if (r.skipTurn) return { ...c, raid: pushLog({ ...r, skipTurn: null }, { turn, roll: null, tile: r.pos, kind: r.skipTurn, text: SKIP_TEXT[r.skipTurn] }) }; // v0.7b divisions
  if (doorOpen(d, r.gatesDone, turn) && r.pos === layoutOf(d).end) return atTheDoor(c, r, null, []); // v0.12: the door opened where they stand
  const die = nextDie(r0);
  if (nudge === 0) return move(c, r, die, die);
  // v0.9 WP-02: one token, one tile either way; the die (and every later rng draw) is unchanged.
  const steps = die + nudge;
  const seen = Array.isArray(c.seen) ? c.seen : [];
  const spent: CompanyState = seen.includes(RED_TAPE_USED) ? c : { ...c, seen: [...seen, RED_TAPE_USED] };
  return move(spent, { ...r, redTape: redTapeTokens(r) - 1 }, steps, steps, undefined, { die, note: `Red Tape: the ${die} becomes a ${steps}. ` });
}

/** Walk the party along the floor plan; at a fork the move pauses for the dungeon to choose (stage 'fork'). */
function move(c: CompanyState, r0: RaidState, die: number, steps: number, choice?: number, bent?: { die: number; note: string }): CompanyState {
  const d = dungeonOf(c, r0.dungeon);
  const layout = layoutOf(d);
  let result = walk(layout, r0.pos, steps, choice);
  // v0.12 run boards: once the Heart's door is open, reaching the end of the road ends the move there.
  const door = doorOpen(d, r0.gatesDone, r0.turn) ? layout.end : null;
  const reached = door === null ? -1 : result.path.indexOf(door);
  if (reached >= 0) result = { path: result.path.slice(0, reached + 1), stop: null };
  let r: RaidState = { ...r0, moves: (r0.moves ?? 0) + 1 };
  let company = c;
  [company, r] = bank(company, r, result.path.length);
  let lapText = '';
  let lapGold = 0;
  if (result.path.includes(0)) {
    lapGold = Math.round(ticketGold(r.dungeon) * (1 + goldFind(c, d) / 100));
    company = { ...company, gold: company.gold + lapGold, counters: { ...company.counters, laps: company.counters.laps + 1 } };
    r = { ...r, laps: r.laps + 1, paid: r.paid + lapGold };
    lapText = `${pickFrom(createRng(r.seed, `lap:${r.turn}`), CONTENT05.heroEvents.lap)} (+${lapGold} ticket gold) `;
  }
  r = { ...r, pos: result.path.at(-1) ?? r.pos };
  if (reached >= 0) return atTheDoor(company, { ...r, fork: null }, die, result.path, bent);
  if (result.stop) {
    const staged = introForkChoice(company, r.raidNo, result.stop.options, layout); // v1.0 E6: before raid 4 of a staged D1 the party picks its own way
    if (staged !== null) return move(company, { ...r, fork: null }, die, result.stop.steps, staged, bent);
    return { ...company, raid: pushLog({ ...r, stage: 'fork', fork: { ...result.stop, die } },
      { turn: r.turn, roll: die, tile: r.pos, kind: 'fork', text: `${bent?.note ?? ''}${lapText}The corridor forks. Which way do you herd them?`, path: result.path, move: r.moves, lap: !!lapText, gold: lapGold || undefined, ...(bent ? { bent: bent.die } : {}) }) };
  }
  return land(company, { ...r, fork: null }, die, lapText, lapGold, result.path, bent);
}
/** v0.12 run boards: the party stands at the Heart's door at the end of the road; the final boss fight starts (or they walk in). */
function atTheDoor(c: CompanyState, r: RaidState, die: number | null, path: number[], bent?: { die: number; note: string }): CompanyState {
  const bossName = CONTENT05.board.bosses.final;
  const base = { turn: r.turn, roll: die, tile: r.pos, kind: 'boss' as const, gate: 'final' as const, ...(path.length ? { path, move: r.moves } : {}), ...(bent ? { bent: bent.die } : {}) };
  const fought = fight(c, { ...r, stage: 'roll' }, { kind: 'boss', gate: 'final' });
  if (fought) return { ...c, raid: pushLog(fought, { ...base, text: `${bent?.note ?? ''}The party reaches the Heart's door at the end of the road. ${bossName} is waiting.${windedText(partyWinded(r))}`, ev: { step: 'door', monsters: fought.battle?.units.filter(u => u.side === 'crew').length } }) };
  return finishRaid({ ...c, raid: pushLog({ ...r, stage: 'roll' }, { ...base, text: `${bent?.note ?? ''}The party reaches the Heart's door at the end of the road. ${bossName} is empty. The heroes walk right in.`, ev: { step: 'unstaffed' } }) }, false);
}

/** At a fork, send the party down `option` (one of raid.fork.options) and finish the move. */
export function choosePath(c: CompanyState, option: number): CompanyState {
  const r = requireRaid(c, 'fork');
  const fork = r.fork ?? fail('There is no fork to choose.');
  if (!fork!.options.includes(option)) fail('That corridor is not an option.');
  return move(c, { ...r, stage: 'roll', fork: null }, fork!.die, fork!.steps, option);
}

function land(c: CompanyState, r0: RaidState, die: number, lapText: string, lapGold: number, path: number[] = [], bent?: { die: number; note: string }): CompanyState {
  const d = dungeonOf(c, r0.dungeon);
  const placed = d.tiles[r0.pos]!;
  const staged = introTileKind(c, r0.dungeon, r0.raidNo, placed.kind); // v1.0 E6: in a staged D1 raid memo/build/campfire/shrine/vault (and early card shrines) are corridors
  const tile = staged === placed.kind ? placed : { ...placed, kind: staged };
  const rng = createRng(r0.seed, `v05-land:${r0.turn}`);
  const entry = (text: string, extra: Partial<Landing> = {}): Landing => ({ turn: r0.turn, roll: die, tile: r0.pos, kind: tile.kind, text: (bent?.note ?? '') + lapText + text, lap: !!lapText, gold: lapGold || undefined, path, move: r0.moves, ...(bent ? { bent: bent.die } : {}), ...extra }); // v0.9 WP-02: bent
  let r = r0;
  if (isDivisionTile(tile.kind)) { const landed = divisionLanding(r, tile.kind); return { ...c, raid: pushLog(landed.raid, entry(landed.text)) }; } // v0.7b divisions
  if (isFranchiseTile(tile.kind)) { const landed = franchiseLanding(r, tile.kind); return { ...c, raid: pushLog(landed.raid, entry(landed.text)) }; } // v0.8 franchise
  switch (tile.kind) {
    case 'minion_room': {
      const fought = fight(c, r, { kind: 'room', tile: r.pos });
      if (fought) return { ...c, raid: pushLog(fought, entry('Your minions spring out of the room!', { ev: { step: 'ambush', monsters: fought.battle?.units.filter(u => u.side === 'crew').length } })) }; // v0.8 events: ev
      return { ...c, raid: pushLog(r, entry('An empty minion room. Nobody was on shift.', { ev: { step: 'empty' } })) }; // v0.8 events: ev
    }
    case 'trap': {
      const trap = tile.trap ?? 'spikes';
      // v0.7: Forgemaster's aura, Strategy Board trap talents, Trapcraft and trap careers.
      const aura = seatedAuraPower(c, d, r0.heroes.map(h => h.classId)); // v0.10 R-081
      const pct = trapDamagePct(trap, tile.level) * talentBonus(c).trapDamageMult * (hasAura(c, d, 'trap_damage') ? 1 + DIRECTOR_AURA.trapPct * aura / 100 : 1) * (1 + trapBonusPct(c, d) / 100)
        * trapMultAt(d, r0.pos) // v0.8 franchise: Forge-heated and Chain Reaction
        * nemesisTrapMult(r0, trap) * pctMult(raidDirectiveMods(r0.directive).trapPct); // v1.0 docs/50: the Nemesis's counter; R-061 directive
      const status = TRAP_BASE[trap].status;
      const freezeChance = 50 + 3 * tile.level + (hasAura(c, d, 'freeze_chance') ? DIRECTOR_AURA.freezePct * aura : 0);
      r = { ...r, heroes: r.heroes.map(h => {
        if (h.hp <= 0) return h;
        const hp = boardHit(h.hp, h.maxHp, Math.max(1, Math.round(h.maxHp * pct / 100)), r0.dungeon); // v0.10 R-006: board fatigue
        const gets = status && (status !== 'freeze' || rng.nextFloat() * 100 < freezeChance);
        return { ...h, hp, pending: gets && !h.pending.includes(status!) ? [...h.pending, status!] : h.pending };
      }), netted: trap === 'net' ? true : r.netted };
      const fallen = r0.heroes.filter((h, i) => h.hp > 0 && r.heroes[i]!.hp <= 0);
      if (r0.nemesis) { const lost = r0.heroes.reduce((t, h, i) => t + Math.max(0, h.hp - r.heroes[i]!.hp), 0); if (lost > 0) r = { ...r, nemesis: { ...r0.nemesis, trapHp: { ...r0.nemesis.trapHp, [trap]: (r0.nemesis.trapHp?.[trap] ?? 0) + lost } } }; } // v1.0 docs/50
      if (fallen.length) r = { ...r, heroes: r.heroes.map(h => (fallen.some(f => f.id === h.id) ? { ...h, gear: [] } : h)), dropped: [...(r.dropped ?? []), ...fallen.flatMap(h => h.gear)] };
      const chain = Math.min(1, chainedTraps(d, r0.pos).length); // v0.8 franchise; v0.10 R-025: one neighbour fires
      const floored = r.heroes.some((h, i) => h.hp > 0 && h.hp === fatigueFloorHp(h.maxHp, r0.dungeon) && r0.heroes[i]!.hp > h.hp); // v0.10 R-006
      const text = `${trapText(trap).name} (lv ${tile.level})! ${trapText(trap).description}${chain ? ' Chain reaction: the trap next door fires too.' : ''}${floored ? fatigueLine(r0.dungeon) : ''}`;
      let company = fileDowned(heroesAlive(r0).length ? bump(c, 'trapHits') : c, fallen, r0.replay); // v0.8 X-11
      if (heroesAlive(r0).length) [company, r] = bank(company, r, BONES.trapHit + BONES.heroDowned * fallen.length);
      // v0.8 events: measured trap result for the event card.
      const statused = status ? r.heroes.filter((h, i) => h.pending.includes(status) && !r0.heroes[i]!.pending.includes(status)).length : 0;
      const ev: LandingEvent = { ...heroDelta(r0.heroes, r.heroes), trap, level: tile.level, bones: (r.bones ?? 0) - (r0.bones ?? 0), ...(status ? { status, statused } : {}) };
      // end v0.8 events
      if (!heroesAlive(r).length) return finishRaid({ ...company, raid: pushLog(r, entry(text, { ev })) }, true);
      return { ...company, raid: pushLog(r, entry(text, { ev })) };
    }
    case 'vault': {
      const grab = Math.round(r.pot * RAID.vaultGrabPct / 100 * (1 - dungeonCareerPct(c, d, 'vault_guard') / 100)); // v0.7 careers (capped)
      r = { ...r, pot: r.pot - grab, sack: r.sack + grab, ...(RAID.vaultHealPct > 0 ? { heroes: healHeroes(r.heroes, RAID.vaultHealPct, false) } : {}) }; // v0.8 WP-01: vaults no longer heal
      const ev: LandingEvent = { ...heroDelta(r0.heroes, r.heroes), grab: r.sack - r0.sack, sack: r.sack }; // v0.8 events
      return { ...c, raid: pushLog(r, entry(`${pickFrom(rng, CONTENT05.heroEvents.vault)} They stuff ${grab} gold into their loot sack.`, { ev })) };
    }
    case 'campfire':
      // v0.8 WP-01 Burn-out: each campfire heals once per raid, then it is cold ashes.
      if (r.burnt?.includes(r.pos)) return { ...c, raid: pushLog(r, entry(CAMPFIRE_ASHES, { ev: heroDelta(r0.heroes, r.heroes) })) }; // v0.8 events: ev (no change)
      r = { ...r, heroes: healHeroes(r.heroes, RAID.campfireHealPct, true), burnt: [...(r.burnt ?? []), r.pos] };
      return { ...c, raid: pushLog(r, entry(`${pickFrom(rng, CONTENT05.heroEvents.campfire)} The fire burns out.`, { ev: heroDelta(r0.heroes, r.heroes) })) }; // v0.8 events: ev
    case 'shrine': {
      if (shrineRigged(d, r.pos)) return { ...c, raid: pushLog(r, entry('Rigged Shrine! Traps on both sides: the offering plate is booby-trapped and nobody is blessed.')) }; // v0.8 franchise
      const shrine = pickFrom(rng, CONTENT05.heroEvents.shrines);
      r = { ...r, buffs: { ...r.buffs, [shrine.id]: r.buffs[shrine.id] + RAID.shrineBuffPct } };
      const ev: LandingEvent = { stat: shrine.id, buff: r.buffs[shrine.id] - r0.buffs[shrine.id] }; // v0.8 events
      return { ...c, raid: pushLog(r, entry(`${shrine.name}: ${shrine.line}`, { ev })) };
    }
    case 'build': {
      const options = buildOptions(d, r, talentBonus(c).buildOptions + buildExtraOptions(d, r.pos)); // v0.8 franchise: Foundry Floor
      if (!options.length) return { ...c, raid: pushLog(r, entry('The build site is already fully kitted out.')) };
      return { ...c, raid: pushLog({ ...r, stage: 'build', build: options }, entry('Build site! Pick an upgrade for your dungeon.')) };
    }
    case 'card_shrine':
      // v0.10 R-064 (DANA-11): fewer, stronger picks. Each card shrine deals once per raid, always with a skill on offer.
      if (CARD_SHRINE.oncePerRaid && r.dealt?.includes(r.pos)) return { ...c, raid: pushLog(r, entry(SHRINE_DEALT)) };
      return { ...c, raid: pushLog({ ...r, stage: 'pick', dealt: [...(r.dealt ?? []), r.pos], offer: withSkill(r, drawOffer(r, talentBonus(c).shrineCards + shrineExtraCards(d, r.pos))) }, entry('Card shrine! Your monsters learn a new trick.')) }; // v0.8 franchise: Research Library
    case 'memo': {
      const memo = pickFrom(rng, CONTENT05.memos);
      return { ...c, raid: pushLog({ ...r, stage: 'memo', memo: memo.id }, entry(`Memo: ${memo.title}`)) };
    }
    case 'start':
      return { ...c, raid: pushLog(r, entry('The party lands on the ticket booth and pays full price.')) };
    default:
      return { ...c, raid: pushLog(r, entry('An empty corridor. The party walks on, nervously.')) };
  }
}
/** v0.10 R-006: the log line when the board can't hurt a hero any further (they "limp in"). */
export const fatigueLine = (n: number) => ` Board fatigue: the board can’t take a hero below ${fatigueFloorPctAt(n)}% HP here. Your crew has to finish them.`;
/** v0.8 WP-01: the log line for a burnt-out campfire. */
export const CAMPFIRE_ASHES = 'Cold ashes. Nothing happens.';
/** v0.8 WP-01: true when this raid has already burnt out the campfire on `tile`. */
export const isBurnt = (r: RaidState, tile: number) => !!r.burnt?.includes(tile);
function healHeroes(heroes: Hero[], pct: number, revive: boolean): Hero[] {
  let revived = !revive;
  return heroes.map(h => {
    if (h.hp > 0) return { ...h, hp: Math.min(h.maxHp, h.hp + Math.round(h.maxHp * pct / 100)) };
    if (!revived) { revived = true; return { ...h, hp: Math.round(h.maxHp * RAID.campfireRevivePct / 100) }; }
    return h;
  });
}

// ---------- picks: cards & skills ----------
/** Three offers (v0.7: `size` 4 at card shrines with R&D node 3): skills (new or level-up, never past level 5) and v0.4 stat cards. Deterministic per raid turn. */
export function drawOffer(r: RaidState, size = 3): string[] {
  const rng = createRng(r.seed, `v05-offer:${r.turn}:${r.gatesDone}`);
  const picks: string[] = [];
  for (let guard = 0; picks.length < size && guard < 200; guard++) {
    if (rng.nextFloat() < 0.55) {
      const open = SKILL_IDS.filter(id => (r.skills[id] ?? 0) < SKILL_MAX_LEVEL && !picks.includes(SKILL_PREFIX + id));
      if (open.length) { picks.push(SKILL_PREFIX + pickFrom(rng, open)); continue; }
    }
    const roll = rng.nextFloat() * 100;
    const rarity = roll < 5 ? 'epic' : roll < 30 ? 'rare' : 'common';
    const pool = CONTENT.cards.filter(card => card.rarity === rarity && !picks.includes(card.id));
    const from = pool.length ? pool : CONTENT.cards.filter(card => !picks.includes(card.id));
    if (from.length) picks.push(pickFrom(rng, from).id);
  }
  return picks;
}
/** v0.10 R-064 (DANA-11): card shrines deal once per raid each; stat cards count ×3 there (was ×2); a skill is always on offer. */
export const CARD_SHRINE = { oncePerRaid: true, guaranteeSkill: true, statMult: 3 };
export const SHRINE_DEALT = 'The card shrine has already dealt this raid. Nothing new to learn here.';
/** v0.10 R-064: a card-shrine offer with no skill gets one in its last place (its own rng stream, so other draws stay). */
function withSkill(r: RaidState, offer: string[]): string[] {
  if (!CARD_SHRINE.guaranteeSkill || offer.some(isSkillOffer) || !offer.length) return offer;
  const open = SKILL_IDS.filter(id => (r.skills[id] ?? 0) < SKILL_MAX_LEVEL);
  if (!open.length) return offer;
  return [...offer.slice(0, -1), SKILL_PREFIX + pickFrom(createRng(r.seed, `v10-shrine-skill:${r.turn}`), open)];
}
export const isSkillOffer = (id: string) => id.startsWith(SKILL_PREFIX);
export const offerSkill = (id: string) => id.slice(SKILL_PREFIX.length) as SkillId;
export function pickOffer(c: CompanyState, id: string): CompanyState {
  const r = requireRaid(c, 'pick');
  if (!r.offer?.includes(id)) fail('That card is not on offer.');
  if (isSkillOffer(id)) {
    const skill = offerSkill(id);
    if (!SKILL_IDS.includes(skill)) fail('Unknown skill.');
    return { ...c, raid: { ...r, stage: 'roll', offer: null, skills: { ...r.skills, [skill]: Math.min(SKILL_MAX_LEVEL, (r.skills[skill] ?? 0) + 1) } } };
  }
  const card = CONTENT.cards.find(x => x.id === id) ?? fail('Unknown card.');
  return { ...c, raid: { ...r, stage: 'roll', offer: null, cardIds: [...r.cardIds, id], cards: [...r.cards, shrineEffect(card!.effect) /* v0.8 WP-08: stat cards x2 */], revivesLeft: r.revivesLeft + (card!.effect.type === 'revive_once' ? 1 : 0) } };
}

// ---------- build tiles ----------
/** Up to `max` build options (v0.7: 4 with Operations node 5). */
export function buildOptions(d: DungeonState, r: RaidState, max = 3): BuildOption[] {
  const rng = createRng(r.seed, `v05-build:${r.turn}`);
  const corridors = d.tiles.map((t, i) => (t.kind === 'corridor' && !trapBreaksFireCode(d, i) ? i : -1)).filter(i => i >= 0); // v0.10 R-025 fire code
  const rooms = d.tiles.map((t, i) => (t.kind === 'minion_room' ? i : -1)).filter(i => i >= 0);
  const traps = d.tiles.map((t, i) => (t.kind === 'trap' ? i : -1)).filter(i => i >= 0);
  const options: BuildOption[] = [];
  if (corridors.length) options.push({ kind: 'add_trap', tile: pickFrom(rng, corridors), trap: pickFrom(rng, TRAP_IDS) });
  if (rooms.length) options.push({ kind: 'upgrade', tile: pickFrom(rng, rooms) });
  if (traps.length) options.push({ kind: 'upgrade', tile: pickFrom(rng, traps) });
  const gate = (['mini', 'mid', 'final'] as const)[r.gatesDone];
  if (gate && options.length < max) options.push({ kind: 'fortify', gate });
  if (options.length < max && rooms.length > 1) options.push({ kind: 'upgrade', tile: pickFrom(rng, rooms.filter(t => !options.some(o => o.kind === 'upgrade' && o.tile === t))) ?? rooms[0]! });
  if (max > 3 && options.length < max) {
    const spare = corridors.filter(t => !options.some(o => o.kind === 'add_trap' && o.tile === t));
    if (spare.length) options.push({ kind: 'add_trap', tile: pickFrom(rng, spare), trap: pickFrom(rng, TRAP_IDS) });
  }
  // v0.9 WP-02: paperwork is an extra option (no rng draw), offered only while it would add a token under the cap.
  return [...options.slice(0, max), ...(redTapeRaid(r) && redTapeTokens(r) < RED_TAPE.max ? [{ kind: 'paperwork' } as const] : [])];
}
export function chooseBuild(c: CompanyState, index: number): CompanyState {
  const r = requireRaid(c, 'build');
  const option = r.build?.[index] ?? fail('No such build option.');
  const d = dungeonOf(c, r.dungeon);
  const done: RaidState = { ...r, stage: 'roll', build: null };
  if (option!.kind === 'paperwork') { const filed = gainRedTape(done, RED_TAPE.paperwork); return { ...c, raid: pushLog(filed, { turn: r.turn, roll: null, tile: r.pos, kind: 'build', text: `Paperwork filed: +${redTapeTokens(filed) - redTapeTokens(r)} Red Tape.`, ev: { redTape: redTapeTokens(filed) - redTapeTokens(r) } }) }; } // v0.9 WP-02
  if (option!.kind === 'fortify') return { ...c, raid: { ...done, fortify: { ...r.fortify, [option!.gate]: (r.fortify[option!.gate] ?? 0) + RAID.fortifyPct } } };
  const tiles = d.tiles.map((t, i) => {
    if (i !== option!.tile) return t;
    if (option!.kind === 'add_trap') return t.kind === 'corridor' ? { kind: 'trap' as const, trap: option!.trap, level: 1 } : t;
    return t.kind === 'minion_room' || t.kind === 'trap' ? { ...t, level: t.level + 1 } : t;
  });
  return { ...bump(replaceDungeon(c, { ...d, tiles }), 'upgrades'), raid: done };
}

// ---------- memos ----------
export function chooseMemo(c: CompanyState, choice: number): CompanyState {
  const r = requireRaid(c, 'memo');
  const memo = CONTENT05.memos.find(m => m.id === r.memo) ?? CONTENT05.memos[0]!;
  const pick = memoChoices(r, memo)[choice] ?? fail('No such choice.'); // v0.9 WP-02
  const value = pick!.value;
  let next: RaidState = { ...r, stage: 'roll', memo: null };
  let company = c;
  switch (pick!.effect) {
    case 'gold_gain': { const g = Math.round(r.pot * value / 100 * (1 + dungeonCareerPct(c, dungeonOf(c, r.dungeon), 'memo_pct') / 100)); /* v0.8 X-06: capped */ company = { ...company, gold: company.gold + g }; next = { ...next, paid: next.paid + g }; break; }
    case 'gold_loss': company = { ...company, gold: Math.max(0, company.gold - Math.round(r.pot * value / 100)) }; break;
    case 'party_heal': next = { ...next, heroes: healHeroes(next.heroes, value, false) }; break;
    case 'party_damage': next = { ...next, heroes: next.heroes.map(h => (h.hp > 0 ? { ...h, hp: Math.max(1, boardHit(h.hp, h.maxHp, Math.round(h.maxHp * value / 100), r.dungeon)) } : h)) }; break; // v0.10 R-006 (memos never down a hero)
    case 'party_buff': next = { ...next, buffs: { ...next.buffs, attack: next.buffs.attack + value } }; break;
    case 'monster_heal': {
      const hp: Record<string, number> = {};
      for (const [uid, left] of Object.entries(next.monsterHp)) {
        const m = c.monsters.find(x => x.uid === uid);
        hp[uid] = left > 0 && m ? Math.max(left, Math.min(Math.round(monsterStats(c, m).hp), Math.round(left + monsterStats(c, m).hp * value / 100))) : left;
      }
      next = { ...next, monsterHp: hp }; break;
    }
    case 'trap_upgrade': {
      const d = dungeonOf(company, r.dungeon);
      let left = Math.min(3, value);
      const tiles = d.tiles.map(t => (t.kind === 'trap' && left-- > 0 ? { ...t, level: t.level + 1 } : t));
      company = replaceDungeon(company, { ...d, tiles }); break;
    }
    case 'card_draw': next = { ...next, stage: 'pick', offer: drawOffer({ ...next, turn: next.turn + 1000 }) }; break;
    case 'soul_gain': company = { ...company, souls: company.souls + value }; break;
    case 'red_tape': next = gainRedTape(next, value); break; // v0.9 WP-02
    default: break;
  }
  // v0.8 events: the memo's measured outcome (gold, souls, hero HP, monster HP, trap levels) for the event card.
  const healed = Object.entries(next.monsterHp).filter(([uid, hp]) => hp > (r.monsterHp[uid] ?? hp));
  const trapLevels = (x: CompanyState) => dungeonOf(x, r.dungeon).tiles.reduce((t, tile) => t + (tile.kind === 'trap' ? tile.level : 0), 0);
  const ev: LandingEvent = { memo: pick!.effect, ...heroDelta(r.heroes, next.heroes), gold: company.gold - c.gold, souls: company.souls - c.souls,
    monsters: healed.length, monsterHp: healed.reduce((t, [uid, hp]) => t + hp - (r.monsterHp[uid] ?? hp), 0), traps: trapLevels(company) - trapLevels(c),
    ...(pick!.effect === 'party_buff' ? { stat: 'attack' as const, buff: next.buffs.attack - r.buffs.attack } : {}),
    ...(pick!.effect === 'red_tape' ? { redTape: redTapeTokens(next) - redTapeTokens(r) } : {}) }; // v0.9 WP-02
  // end v0.8 events
  return { ...company, raid: pushLog(next, { turn: r.turn, roll: null, tile: r.pos, kind: 'memo', text: `${memo.title}: ${pick!.label}.`, ev }) };
}

/**
 * v0.9 WP-02: the choices a memo offers in this raid. With Red Tape, the pizza memo's "Share with heroes" (a hero heal)
 * becomes "+1 Red Tape". The shipped memo set renamed the pizza memo to Hero Concession Stand ("Authorize snacks"), so
 * both ids carry it. Raids without Red Tape keep every memo as written.
 */
export const PIZZA_RED_TAPE = { label: 'Expense it in triplicate', effect: 'red_tape', value: RED_TAPE.memo } as const;
export const RED_TAPE_MEMOS: readonly string[] = ['pizza_party', 'hero_concession'];
export function memoChoices(r: RaidState, memo: MemoText): MemoText['choices'] {
  if (!redTapeRaid(r) || !RED_TAPE_MEMOS.includes(memo.id)) return memo.choices;
  return memo.choices.map(ch => (ch.effect === 'party_heal' ? { ...PIZZA_RED_TAPE } : ch));
}

// ---------- the end ----------
/**
 * v0.10 R-010 (MARCUS-02, Decision 3): gold find no longer sums every posted monster's gear. It counts the company bonus
 * (luck and soul tuning) plus the best `GOLD_FIND.bestPosted` posted monsters, folds in Finance, then a soft cap: full
 * value up to `knee`, and above it the rest approaches `cap` (+300%) without reaching it.
 */
export const GOLD_FIND = { bestPosted: 2, knee: 150, cap: 300 };
/** The soft cap on a raw gold-find percent (identity up to the knee; never above `GOLD_FIND.cap`). */
export const softCapGoldFind = (raw: number): number => {
  const { knee, cap } = GOLD_FIND;
  if (!Number.isFinite(raw) || raw <= knee) return Number.isFinite(raw) ? raw : cap;
  return knee + (cap - knee) * (1 - Math.exp(-(raw - knee) / (cap - knee)));
};
/** v0.10 R-010: the parts of a dungeon's gold find, before and after the cap (the gold-find line in the UI reads this). */
export function goldFindParts(c: CompanyState, d: DungeonState): { company: number; posted: number; raw: number; total: number; capped: boolean } {
  const staff = new Set([...Object.values(d.rooms).flat(), ...d.bosses.mini, ...d.bosses.mid, ...d.bosses.final]);
  const company = companyBonus(c).goldfind;
  const posted = c.monsters.filter(m => staff.has(m.uid)).map(m => monsterStats(c, m).goldfind).sort((a, b) => b - a).slice(0, GOLD_FIND.bestPosted).reduce((t, v) => t + Math.max(0, v), 0);
  // v0.7 Strategy Board (Finance): raid gold ×(1 + 5% per node), folded into the gold-find percent.
  const mult = talentBonus(c).goldMult, base = company + posted;
  const raw = mult === 1 ? base : ((1 + base / 100) * mult - 1) * 100;
  const total = softCapGoldFind(raw);
  return { company, posted, raw, total, capped: total < raw - 0.5 };
}
export const goldFind = (c: CompanyState, d: DungeonState): number => goldFindParts(c, d).total;
const itemWorth = (rarity: string, level: number) => ({ common: 1, uncommon: 1.5, rare: 2.2, epic: 3.2, legendary: 4.6, mythic: 6.6, absurd: 9.5 } as Record<string, number>)[rarity]! * (1 + 0.05 * (level - 1));

/**
 * What a party that gets out takes with it: 15% of banked gold (capped at the pot, Finance talents apply) and the best
 * item not worn at a post, locked or not (v0.10 R-054; none on dungeons 1–2 or with the no-theft talent; items looted
 * this raid are never taken).
 */
function escapeTheft(c: CompanyState, r: RaidState, fresh: ReadonlySet<string> = new Set()): { gold: number; item: ItemInstance | null } {
  const t = talentBonus(c);
  const gold = Math.floor(Math.min(Math.floor(c.gold * RAID.theftPct / 100), r.pot * RAID.theftCapPots) * t.theftMult * theftMultOf(dungeonOf(c, r.dungeon))); // v0.8 franchise: Security Detail
  // v1.0 readiness QA V1-06 (R-054's intent): "never a worn item" means gear worn by staff at a post (any dungeon's room
  // or boss gate). Gear parked on a monster in the break room is as loose as the stockroom, so parking no longer hides it.
  const worn = new Set(c.monsters.filter(m => postOf(c, m.uid)).flatMap(m => Object.values(m.gear)));
  const probation = !r.division && r.dungeon <= RAID.probationDungeons; // v0.8 WP-15: no item theft on dungeons 1–2 (gold theft stays)
  // v0.10 R-054 (Decision 13a, VERA-06): a lock protects from sale, salvage and merge, not from theft. Never an item worn
  // at a post, never loot from this raid, never the item under audit.
  const item = t.noItemTheft || probation ? undefined : c.inventory.filter(i => !worn.has(i.uid) && !fresh.has(i.uid) && c.audit?.item !== i.uid).sort((a, b) => itemWorth(b.rarity, b.level) - itemWorth(a.rarity, a.level))[0];
  return { gold, item: item ?? null };
}
/** v0.9: a Leave steals once the party has set foot in the dungeon (one roll); before that they carry nothing. */
const leaveSteals = (r: RaidState) => r.turn > 0;
/** What Leave would lose right now (the confirmation's "the party leaves with what they carry"). */
export function leavePreview(c: CompanyState): { gold: number; item: ItemInstance | null } {
  const r = c.raid;
  if (!r || !leaveSteals(r)) return { gold: 0, item: null };
  return escapeTheft(c, r);
}

/** End the raid. Monsters win: loot everything. Heroes win: they take 15% of banked gold (capped) and one treasure. */
export function finishRaid(c: CompanyState, won: boolean, abandoned = false): CompanyState {
  const r = requireRaid(c);
  const d = dungeonOf(c, r.dungeon);
  const n = r.dungeon;
  const cardSum = (type: string) => r.cards.filter(e => e.type === type).reduce((t, e) => t + e.value, 0);
  const t = talentBonus(c);
  const dm = raidDirectiveMods(r.directive); // v1.0 R-061: the directive's pay changes (none without one)
  const streak = abandoned ? 0 : streakPct(c); // v1.0 W2 R-074: the active-play streak bonus on raid gold (Decision 9)
  const xp = Math.round(RAID.xpPerRaid * RAID.xpDungeonGrowth ** (n - 1) * (won ? 1 : RAID.xpLossMult) * (r.info.champion ? 2 : 1) * t.xpMult * (1 + dungeonCareerPct(c, d, 'xp_pct') / 100) * pctMult(dm.xpPct)); // v0.7 talents + careers (v0.8 X-06: capped)
  const trained = r.fought.filter(uid => c.monsters.some(m => m.uid === uid));
  let next = addXp(c, trained, xp);
  let gold = 0, souls = 0, stolenGold = 0;
  let stolenItem: HeroItem | null = null;
  const items: HeroItem[] = [];
  // Every hero who went down dropped their gear and their soul; on a win the survivors' gear is looted too.
  const downed = won ? r.heroes.length : r.heroes.filter(h => h.hp <= 0).length;
  const fresh = new Set<string>();
  // Survivors who leave the dungeon (they won, or you closed up early) still surrender one item at the door.
  // Lead-dev ruling A-05: the exit toll is only owed once your crew has actually fought this party (no turn-0 Leave farm).
  const exitToll = !abandoned || r.fought.length > 0 || r.gatesDone > 0;
  // v1.0 readiness (QA V1-05, lead decision): a Leave pays no door toll (the party walks out with its gear). A Leave
  // right after the first fight, repeated, farmed gear 3–4× faster than playing raids out.
  const surrendered = won || !exitToll || abandoned ? [] : r.heroes.filter(h => h.hp > 0 && h.gear.length).map(h => h.gear[0]!);
  // v0.7 careers: loot_upgrade gives each looted item a chance to rise one rarity (seeded per raid; Absurd stays merge-only).
  const lootUp = dungeonCareerPct(c, d, 'loot_upgrade');
  const lootRng = createRng(r.seed, 'v07-loot-upgrade');
  for (const looted of [...(r.dropped ?? []), ...(won ? r.heroes.flatMap(h => h.gear) : surrendered)]) {
    const up = lootUp > 0 && RARITY_IDS.indexOf(looted.rarity) < RARITY_IDS.indexOf('mythic') && lootRng.nextFloat() * 100 < lootUp;
    const item = up ? { ...looted, rarity: RARITY_IDS[RARITY_IDS.indexOf(looted.rarity) + 1]! } : looted;
    items.push(item);
    fresh.add(`i:${next.nextUid}`);
    // Mechanics audit A-02: through grantItem, so raid loot respects the 200-item cap like every other source.
    next = grantItem(next, item.defId, item.rarity, item.level, item.affix ? { ...item.affix } : undefined);
  }
  souls = Math.round(downed * RAID.soulsPerHero * RAID.soulsDungeonGrowth ** (n - 1) * (won && r.info.champion ? 3 : 1) * (1 + cardSum('souls_pct') / 100) * pctMult(dm.soulsPct));
  if (won) souls = Math.max(1, souls);
  next = { ...next, souls: next.souls + souls };
  if (won) {
    const heroGold = r.heroes.reduce((t, h) => t + h.gold, 0);
    gold = Math.round((r.pot + r.sack * (1 + RAID.vaultInterestPct / 100) + heroGold) * (1 + goldFind(c, d) / 100) * (1 + cardSum('gold_pct') / 100) * (1 + dungeonCareerPct(c, d, 'gold_pct') / 100) * shareMult(c) * ladderGoldMult(c) * pctMult(dm.goldPct) * (1 + streak / 100)); // rival ladder: Market Share; v0.7 careers: gold_pct (v0.8 X-06: capped); buyout shares; v1.0 R-061; v1.0 W2 R-074 streak
    const staged = introWinGold(c, n, r.raidNo, !d.cleared && d.raidsWon + 1 >= (r.division ? partiesToClear(n) : raidsToClear(c, n))); // v1.0 E6 docs/74 §6: a staged D1 win pays its row (clears: + the bonus)
    if (staged !== null) gold = staged;
    next = { ...next, gold: next.gold + gold };
  } else {
    // Consolation: every hero your dungeon downed still pays out, so a losing streak keeps moving you forward.
    const staged = introLoss(c, n); // v1.0 E6 docs/74 §6
    const downed = r.heroes.filter(h => h.hp <= 0).length;
    gold = abandoned ? 0 : staged ? staged.gold : Math.round(r.pot * RAID.consolationPct / 100 * downed * shareMult(c) * ladderGoldMult(c) * pctMult(dm.goldPct) * (1 + streak / 100)); // rival ladder: Market Share; // v1.0 E6: a staged D1 loss pays a flat consolation; ruling A-06: Leave forfeits consolation; v1.0 R-061; v1.0 W2 R-074 streak
    next = { ...next, gold: next.gold + gold };
  }
  // Temp Agency payroll: every temp who fought or is still at a desk, taken from this raid's takings only.
  const onDesk = postsOf(d).flatMap(post => Array.from({ length: tempsAt(d, post, c) }, (_, i) => tempId(n, postKey(post), i)));
  const temps = new Set([...r.fought.filter(isTempId), ...onDesk]).size;
  const salary = Math.min(gold, temps * tempSalary(n));
  if (salary > 0) { gold -= salary; next = { ...next, gold: next.gold - salary }; }
  // v0.9 (docs/38, doc 34 A-06 residual): a Leave once the party has moved loses what they carry, exactly as an escape.
  if (!won && (!abandoned || leaveSteals(r)) && !introLoss(c, n)) { // v1.0 E6: a staged D1 loss steals nothing
    const theft = escapeTheft(next, r, fresh);
    // Doc 63 (PR #88): a Leave forfeits at least this raid's lap tickets (already paid into the wallet), so leaving after a
    // paid lobby crossing can never bank gold. A larger theft (a funded wallet) is unchanged.
    stolenGold = abandoned ? Math.max(theft.gold, Math.min(r.paid, next.gold)) : theft.gold;
    if (theft.item) stolenItem = { defId: theft.item.defId, rarity: theft.item.rarity, level: theft.item.level, ...(theft.item.affix ? { affix: theft.item.affix } : {}) };
    next = { ...next, gold: next.gold - stolenGold, inventory: theft.item ? next.inventory.filter(i => i.uid !== theft.item!.uid) : next.inventory };
    // v1.0 QA V1-06: an item taken off a monster in the break room leaves its slot empty.
    const gone = theft.item?.uid;
    if (gone && next.monsters.some(m => Object.values(m.gear).includes(gone))) next = { ...next, monsters: next.monsters.map(m => (Object.values(m.gear).includes(gone) ? { ...m, gear: Object.fromEntries(Object.entries(m.gear).filter(([, uid]) => uid !== gone)) } : m)) };
  }
  const total = r.division ? partiesToClear(n) : raidsToClear(c, n); // v1.0 readiness #9
  const raidsWon = d.raidsWon + (won ? 1 : 0);
  const clearsNow = won && !d.cleared && raidsWon >= total;
  // v0.10.3 milestone crate (docs/44 §5): HQ raids before the clear that got somewhere (the exit-toll rule, so no turn-0 Leave farm).
  // v1.0 readiness (QA V1-05, lead decision): only raids played to the end (won, or lost at the final gate) count; a Leave never does.
  const crateRaids = !r.division && !r.replay && !d.cleared && !abandoned ? (d.crateRaids ?? 0) + 1 : d.crateRaids;
  // v1.0 W7 second pass: losses at this raid slot since the last win (a story party back for a retry says new lines).
  const slotLosses = !won && !r.replay && !r.division && !d.cleared ? (Number.isFinite(d.slotLosses) ? Math.max(0, Math.trunc(d.slotLosses!)) : 0) + 1 : 0;
  const { slotLosses: _lastSlot, ...dungeonKept } = d;
  const settled = { ...dungeonKept, raidsWon, raidsLost: d.raidsLost + (won ? 0 : 1), cleared: d.cleared || clearsNow };
  // The counts sit before `incomeDust` and `chords`, where a reload's repair puts them (a reload must give the same save).
  // v0.12: then `shape`, and the layout record last (repairFranchise writes it there).
  const { incomeDust: dust, chords, shape, franchise, ...early } = settled;
  next = replaceDungeon(next, crateRaids || slotLosses ? { ...early, ...(crateRaids ? { crateRaids } : {}), ...(slotLosses ? { slotLosses } : {}), ...(dust ? { incomeDust: dust } : {}), ...(chords !== undefined ? { chords } : {}), ...(shape !== undefined ? { shape } : {}), ...(franchise ? { franchise } : {}) } : settled);
  let milestoneCrate: RaidOutcome['milestoneCrate'];
  if (crateRaids !== d.crateRaids && crateRaids && !clearsNow && n >= MILESTONE_CRATE.fromDungeon && crateRaids % MILESTONE_CRATE.every === 0) {
    const crate = openChest(next, MILESTONE_CRATE.chest, { free: true });
    next = crate.company; milestoneCrate = { raids: crateRaids, items: crate.items.length };
  }
  if (d.firstSession && !introDefersSupervisor(c, n, clearsNow)) next = afterFirstSessionRaid(next, n, won); // v1.0 E6: in a staged D1 the Acting supervisor arrives at the clear; v0.8 WP-03: the first win hires the Interim Supervisor
  // v0.6 gems (design §17.1): the first clear of dungeon n and every champion raid won.
  const parcels = parcelGems(r, abandoned); // v0.7b divisions; v0.8 X-01: only after a fight, never on a Leave
  // v0.8 exploit fix X-07: first-clear and champion gems only for an HQ dungeon deeper than any cleared before (buyouts).
  const milestone = !r.division && n > bestCleared(c);
  const gems = (clearsNow && !r.division && milestone ? firstClearGems(n) : 0) /* seam review: divisions don't re-pay first-clear gems */ + (won && r.info.champion && milestone ? GEMS.champion : 0) + parcels;
  if (gems) next = { ...next, gems: (next.gems ?? 0) + gems };
  if (clearsNow && !r.division) next = recordMilestone(next, 'cleared', n);
  // v0.7 directors: a first clear recruits this theme's Lord, or adds tenure if they already sit on the board.
  let director: DirectorEvent | undefined;
  if (clearsNow) ({ company: next, event: director } = onThemeCleared(next, d.theme, d.n, activeDivision(c) === 'hq'));
  // v0.7 Case Files: defeating a story party or a champion files its Special Cases card.
  const special = won && !r.division ? specialCaseFor(r) : null; // v0.7b divisions: Case Files come from HQ parties only
  if (special) next = fileCard(next, special);
  if (won) next = bump(next, 'raidsWon');
  // v0.8 recruiting D2 (docs/36 §6): Exit Interview. Only a win at a dungeon not cleared before this raid (the clearing
  // win included) rolls, so replays and Leaves never pay; one roll on the raid's own seed (a reload gives the same).
  const held = next.exitVouchers ?? 0;
  const interview = won && !r.replay && !d.cleared && createRng(r.seed, 'v08-exit-interview').nextFloat() < EXIT_INTERVIEW.chance;
  const exitVoucher = interview && held < EXIT_INTERVIEW.cap;
  if (exitVoucher) next = { ...next, exitVouchers: held + 1 };
  // v1.0 readiness #12 (Priya's rule 1): a voucher past the cap is paid as the dearest hire on offer, never lost.
  const voucherGold = interview && !exitVoucher ? overflowVoucherGold(next) : 0;
  if (voucherGold > 0) next = { ...next, gold: next.gold + voucherGold };
  let opened: number | null = null;
  if ((clearsNow || (won && d.cleared && next.rivalLadder?.lfBase !== undefined)) && !next.dungeons.some(x => x.n === n + 1) && (r.division || !expansionHeld(next, n))) { next = { ...next, dungeons: [...next.dungeons, r.division ? newDivisionDungeon(next.seed, r.division, n + 1, d.lastClaim) : newDungeon(next.seed, n + 1, d.lastClaim)] }; opened = n + 1; } // v0.7b divisions; v1 E9 leapfrog: the HQ frontier gate (Market Research); a won replay opens a held one (a save that played with leapfrog)
  const fee = opened ? Math.min(next.gold, franchiseFee(opened)) : 0; // v0.8 franchise: the fee for the new franchise (0 by default)
  if (fee > 0) next = { ...next, gold: next.gold - fee };
  // v1.0 docs/50: the Nemesis remembers this fight; R-061: a raid played to the end uses one raid of the directive.
  let nemesis: NemesisOutcome | undefined;
  ({ company: next, outcome: nemesis } = settleNemesis(next, r, won));
  let directive: RaidOutcome['directive'];
  if (r.directive && !abandoned) { if (next.boardMeeting?.active?.id === r.directive) next = spendDirective(next); directive = { id: r.directive, raidsLeft: next.boardMeeting?.active?.id === r.directive ? next.boardMeeting.active.raidsLeft : 0 }; }
  const outcome: RaidOutcome = {
    dungeon: n, raidNo: r.raidNo, won, abandoned, partyName: r.info.name, line: won ? r.info.heroesLose : r.info.heroesWin,
    // Mechanics audit A-17: report training only when somebody fought (a Leave before any fight trains nobody).
    gold, souls, xp: trained.length ? xp : 0, items, stolenGold, stolenItem, cleared: clearsNow, newDungeon: opened, bones: r.bones ?? 0, gems,
    ...(director ? { director } : {}),
    ...(parcels ? { parcelGems: parcels } : {}), // v0.7b divisions
    ...(temps ? { temps, salary } : {}),
    ...(exitVoucher ? { exitVoucher: held + 1 } : {}), // v0.8 recruiting D2
    ...(voucherGold > 0 ? { voucherGold } : {}), // v1.0 readiness #12
    ...(fee > 0 ? { franchiseFee: fee } : {}), // v0.8 franchise
    ...(milestoneCrate ? { milestoneCrate } : {}), // v0.10.3
    ...(nemesis ? { nemesis } : {}), // v1.0 docs/50
    ...(directive ? { directive } : {}), // v1.0 R-061
    ...(streak > 0 ? { streakPct: streak } : {}), // v1.0 W2 R-074
  };
  const { lossStreak: lossRun, ...kept } = next; // v0.9.2 R-071: losses in a row live on the company, so a reload keeps them
  const losses = won ? 0 : (lossRun ?? 0) + 1;
  if (losses >= AUTOPILOT.pauseAfterLosses) outcome.autopilotPause = { losses }; // v1.0 readiness #2
  const done: CompanyState = tickTrials(afterRaid({ // v1.0 S3: tickTrials ends free trial shifts (none: unchanged). Package A seam: stars and the Petty Cash envelope (outcomeHooks.ts)
    ...kept, raid: null, lastOutcome: outcome, ...(won ? {} : { lossStreak: losses }),
    counters: { ...next.counters, raidsWon: next.counters.raidsWon + (won ? 1 : 0), raidsLost: next.counters.raidsLost + (won ? 0 : 1) },
    // v0.8 exploit fix X-03: the tavern only refreshes after a raid that got somewhere (the A-05 exit-toll test: not a
    // Leave before any fight or boss gate), so a turn-0 Leave can't re-roll the recruits for free.
    tavern: exitToll ? refreshTavern(next) : next.tavern,
  }, r, c));
  if (!done.prefs?.autoEquip) return done;
  const equipped = autoEquip(done);
  return { ...equipped.company, lastOutcome: { ...done.lastOutcome!, issued: equipped.changes.length } };
}
/** v1.0 readiness #12: the gold an Exit Interview voucher past the cap pays: the dearest hire on offer (at least a base hire). */
export function overflowVoucherGold(c: CompanyState): number {
  const rarities = tavernRarities(c);
  return Math.max(TUNING.hireBase, ...c.tavern.candidates.map((type, i) => hireCostFor(c, type, rarities[i])));
}
/** Leave mid-raid: counts as a loss; once the party has moved they walk out with the escape theft (v0.9, docs/38). */
export const abandonRaid = (c: CompanyState): CompanyState => { if (c.raid?.stage === 'battle') fail('You cannot leave in the middle of a fight.'); return finishRaid(c, false, true); }; // review M-5
export const dismissOutcome = (c: CompanyState): CompanyState => ({ ...c, lastOutcome: null });

// v0.8 WP-08: stat cards count double at the card shrine (+10% becomes +20%), so they are a real pick next to skills.
// v0.10 R-064: triple (+10% becomes +30%), since each card shrine now deals once per raid.
export const STAT_CARD_MULT = CARD_SHRINE.statMult; // v0.10 R-064: ×3 (was ×2), with fewer shrine deals a raid
/** The effect a shrine card really has in a raid. */
export const shrineEffect = (effect: CardEffect): CardEffect => (effect.type === 'stat_pct' ? { ...effect, value: effect.value * CARD_SHRINE.statMult } : effect);
// v0.8 WP-08: the threat read (threat.ts) replays a gate's fight through the real battle path, on a scratch seed.
/** The boss battle at `gate` if the party arrived now, simulated on `seed` instead of the raid's own (null: unstaffed). */
export function previewGateBattle(c: CompanyState, gate: BossGate, seed: string): BattleResult | null {
  const r = requireRaid(c);
  return fight(c, { ...r, seed }, { kind: 'boss', gate })?.battle ?? null;
}
// end v0.8 WP-08

// ---------- v0.10 battle controls: the battle intro (docs/40) ----------
/** The post the current battle is fought at. */
const battlePost = (r: RaidState): Post | null => (r.context ? (r.context.kind === 'boss' ? { kind: 'boss', gate: r.context.gate } : { kind: 'room', tile: r.context.tile }) : null);
/** The battle intro can still change this fight: a battle waiting to play, not yet started (locked on first playback). */
const introOpen = (c: CompanyState): boolean => { const r = c.raid; return !!r && r.stage === 'battle' && !!r.battle && !!r.context && !r.stanceLocked; };
/** The stances the battle intro offers now ([] = no picker: stances closed, or the fight has started playing). */
export function battleStanceOptions(c: CompanyState): StanceId[] {
  const post = c.raid ? battlePost(c.raid) : null;
  return post && introOpen(c) && stancesOpen(c) ? stanceOptions(post) : [];
}
/** The current battle's stance, as the fight was simulated (Balanced when none). */
export const battleStance = (c: CompanyState): StanceId => c.raid?.battle?.stance ?? 'balanced';
/** Re-simulate the waiting battle exactly as it was set up (same seed, turn and gate), with the current post settings. */
function refight(c: CompanyState): CompanyState {
  const { autoStance: _auto, ...r } = c.raid!; // v0.10 R-039: a stance chosen by hand replaces Auto-continue's
  const fought = fight(c, { ...r, stage: 'roll', battle: null }, r.context!) ?? fail('Nobody is left to fight.');
  return { ...c, raid: { ...fought!, log: r.log } };
}
/** Battle intro: set this post's stance (saved on the dungeon, so later fights here use it too) and re-run the fight. */
export function chooseBattleStance(c: CompanyState, stance: StanceId): CompanyState {
  if (!battleStanceOptions(c).includes(stance)) fail('The stance can only change before the fight starts.');
  if (stance === battleStance(c)) return c;
  return refight(setStance(c, c.raid!.dungeon, battlePost(c.raid!)!, stance));
}
/** The fight has started playing: stance and complaint are final (a reload shows the same fight, without the picker). */
export function lockBattleStance(c: CompanyState): CompanyState {
  const r = c.raid;
  if (!r || r.stage !== 'battle' || r.stanceLocked) return c;
  return { ...c, raid: { ...r, stanceLocked: true } };
}
// v0.10 R-039 (MARCUS-12, Decision 14): the recommended stance for this matchup.
/** Scratch seeds the recommendation re-simulates on (never the battle's own seed, so it can't peek at this fight). */
export const STANCE_ADVICE = { seeds: 3, marginPct: 2 } as const;
/**
 * The recommended stance for the battle waiting at the intro: every stance this post offers is re-simulated against
 * the same party, crew and cards on `STANCE_ADVICE.seeds` scratch seeds, and scored by fights won plus the share of the
 * party's HP the crew removes. Balanced unless another stance beats it by `marginPct` points. null = no picker (stances
 * closed, the fight already playing).
 */
export function recommendedStance(c: CompanyState): StanceId | null {
  const r = c.raid;
  const post = r ? battlePost(r) : null;
  if (!r || !post || r.stage !== 'battle' || !r.battle || !stancesOpen(c)) return null;
  // v1.0 QA V1-04: once per waiting fight. The intro's tag and Auto-continue's pick read the same result; it is simulated
  // again only when an input of the fight changed (any company field but the presence stamp, any raid field but the
  // playback lock, the auto stance and the log).
  const hit = REC_CACHE.get(r.battle);
  if (hit && sameFightInputs(hit.c, c)) return hit.rec;
  const rec = computeRecommendedStance(c, r, post);
  REC_CACHE.set(r.battle, { c, rec });
  STANCE_ADVICE_RUNS.n += 1;
  return rec;
}
/** Diagnostics for tests: how many times a recommendation was simulated (not served from the cache). */
export const STANCE_ADVICE_RUNS = { n: 0 };
const REC_CACHE = new WeakMap<object, { c: CompanyState; rec: StanceId }>();
const REC_SKIP_COMPANY: ReadonlySet<string> = new Set(['lastActive', 'activeStreak', 'raid']); // v1.0 W2: the streak never changes a fight
const REC_SKIP_RAID: ReadonlySet<string> = new Set(['stanceLocked', 'autoStance', 'log']);
function shallowSame(a: object, b: object, skip: ReadonlySet<string>): boolean {
  if (a === b) return true;
  const x = a as Record<string, unknown>, y = b as Record<string, unknown>;
  for (const k of Object.keys(x)) if (!skip.has(k) && x[k] !== y[k]) return false;
  for (const k of Object.keys(y)) if (!skip.has(k) && !(k in x)) return false;
  return true;
}
const sameFightInputs = (a: CompanyState, b: CompanyState) => shallowSame(a, b, REC_SKIP_COMPANY) && !!a.raid && !!b.raid && shallowSame(a.raid, b.raid, REC_SKIP_RAID);
function computeRecommendedStance(c: CompanyState, r: RaidState, post: Post): StanceId {
  const options = stanceOptions(post);
  const before = r.heroes.reduce((t, h) => t + Math.max(0, h.hp), 0);
  const total = Math.max(1, r.heroes.reduce((t, h) => t + h.maxHp, 0));
  const score = (stance: StanceId) => {
    let sum = 0;
    for (let k = 0; k < STANCE_ADVICE.seeds; k++) {
      const b = fight(c, { ...r, autoStance: stance, seed: `${r.seed}:advice:${k}` }, r.context!)?.battle;
      if (!b) continue;
      const after = r.heroes.reduce((t, h) => t + Math.max(0, b.finalHp[h.id] ?? h.hp), 0);
      sum += (b.winner === 'crew' ? 100 : 0) + (100 * (before - after)) / total;
    }
    return sum / STANCE_ADVICE.seeds;
  };
  const base = score('balanced');
  let best: StanceId = 'balanced', bestScore = base;
  for (const id of options) { if (id === 'balanced') continue; const v = score(id); if (v > bestScore) { best = id; bestScore = v; } }
  return bestScore - base >= STANCE_ADVICE.marginPct ? best : 'balanced';
}
/**
 * v0.10 R-039: Auto-continue fights in the recommended stance for each post (this battle only; the post keeps the
 * player's own stance for manual play). A no-op when stances are closed, the fight is already playing, or it matches.
 */
export function applyRecommendedStance(c: CompanyState): CompanyState {
  if (!introOpen(c)) return c;
  const rec = recommendedStance(c);
  if (!rec || rec === battleStance(c)) return c;
  const r = c.raid!;
  const fought = fight(c, { ...r, stage: 'roll', battle: null, autoStance: rec }, r.context!) ?? fail('Nobody is left to fight.');
  return { ...c, raid: { ...fought!, log: r.log, autoStance: rec } };
}
/** The hero a Red Tape complaint would stun now (the strongest standing hero), or null when it is not on offer. */
export function redTapeStunTarget(c: CompanyState): string | null {
  const r = c.raid;
  if (!r || !introOpen(c) || r.tapeStun || redTapeTokens(r) < RED_TAPE_STUN.cost) return null;
  const fighting = new Set(r.battle!.units.filter(u => u.side === 'enemy').map(u => u.id));
  const best = r.heroes.filter(h => h.hp > 0 && fighting.has(h.id))
    .reduce<Hero | null>((a, h) => (!a || Math.max(h.stats.atk, h.stats.mag) > Math.max(a.stats.atk, a.stats.mag) ? h : a), null);
  return best?.id ?? null;
}
/** Battle intro, manual only: spend one Red Tape token to stun the strongest hero for the first turn (once per battle). */
export function serveRedTapeComplaint(c: CompanyState): CompanyState {
  const target = redTapeStunTarget(c) ?? fail('No Red Tape complaint can be served now.');
  const r = c.raid!;
  const seen = Array.isArray(c.seen) ? c.seen : [];
  const marked: CompanyState = seen.includes(RED_TAPE_USED) ? c : { ...c, seen: [...seen, RED_TAPE_USED] };
  return refight({ ...marked, raid: { ...r, redTape: redTapeTokens(r) - RED_TAPE_STUN.cost, tapeStun: target! } });
}
// end v0.10 battle controls
