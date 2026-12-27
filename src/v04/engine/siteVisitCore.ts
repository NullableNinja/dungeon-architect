// Competitor Analysis (docs/54, docs/58): the light core of a Site Visit, loaded with the main game. The visit's state
// types, the build (stats from the cards, the department and policy-set lines, Mergers), the schedule and the hand
// dealer live here because the save repair (siteVisitSave.ts) needs them on load; everything else (the day, the event
// library, the rivals, the copy) is siteVisit.ts, which only the Site Visit screen's own chunk imports (docs/58 §16).
import { createRng, type SeededRng } from '../../engine/rng';
import type { BattleMods } from './battle';
import { CLASSES } from './data';
import { RAID } from './data05';
import type { ClassId, MonsterId, Stats, StatusId, ThemeId } from './types';
import {
  ACTIVE_WEIGHT, BUILD_WEIGHT, D20, DIVISION_CAP_PCT, EPIC_PITY, FIELD, MERGERS, RARITY_WEIGHT, SETS, SET_IDS, VISIT, VISIT_CARDS, visitCard,
  type ChapSkill, type DayKind, type DealRarity, type Dept, type KitSlot, type Passive, type PersonalityId, type RolledKind, type SetId, type VisitCard,
} from './siteVisitData';
import { SKILL_MAX_LEVEL } from './skills';
import type { BuffKind, MysteryId, RuleId } from './siteVisitIndex';
import type { PrizeGame } from './siteVisitEvents';
import type { BranchId, BriefTrays, TermId } from './siteVisitMeta';

// ---------------------------------------------------------------- state
export interface Agent {
  /** The Case Files card the contractor was hired from (a look id), the class, a name and the look to draw. */
  card: string; cls: ClassId; name: string; look: string;
}
/** v2 P6: 'event' a pick from an event, 'rare' a Rare-or-better hand, 'epic' a hand with an Epic in it. */
export type PickSource = 'start' | 'level' | 'elite' | 'boss' | 'chest' | 'course' | 'suggestion' | 'wellness' | 'event' | 'rare' | 'epic'
  /** v2 P7: a Merger proposal if one is ready, else a Rare-or-better hand (the Server Closet). */
  | 'merger';
export const PICK_SOURCES: readonly PickSource[] = ['start', 'level', 'elite', 'boss', 'chest', 'course', 'suggestion', 'wellness', 'event', 'rare', 'epic', 'merger'];
/** v2 P6: 'event' waits for a choice on today's event (siteVisitEvents.json); 'door' for a Bullseye's hidden door. v1's 'shop' and 'mystery' load as events. */
export type Stage = 'morning' | 'roll' | 'pick' | 'event' | 'door' | 'dusk' | 'over';
export const STAGES: readonly Stage[] = ['morning', 'roll', 'pick', 'event', 'door', 'dusk', 'over'];
/** A temporary effect from an event: until a day (inclusive), for some fights, for some uses, or the rest of the visit. */
export interface Buff { k: BuffKind; v: number; until?: number; fights?: number; uses?: number }
/** The buffs that act on the contractor's stats (kept on a fight's snapshot so it replays). */
export const STAT_BUFFS: readonly BuffKind[] = ['atk', 'def', 'spd', 'hp', 'dept', 'suspend'];
/**
 * One of the rival's staff: a monster type (its stat block) and the multipliers it fights at (the day's scale is
 * applied). `lord` is a v1 save's theme Lord; v2's day-30 boss is the rival's CEO (role 'lord', with `name` and `art`).
 */
export interface FoeSpec {
  type: MonsterId; scale: number; hp: number; hit: number; boss?: boolean; role: 'foe' | 'elite' | 'lord' | 'aide'; lord?: ThemeId;
  /** v2 (docs/58 §8): a named elite, CEO or Nemesis member; the special it fights with (its trait, or the CEO's phase). */
  name?: string; special?: string; trait?: string;
  /** v2: the roster monster drawn for it when the stat block is another's (the CEO's stand-in art). */
  art?: MonsterId;
  /** v2: a Nemesis member fights as its class (role, attack and special) and is drawn as its look. */
  cls?: ClassId; look?: string;
  /** v2 CEO phases: it starts at this % of its max HP; its bar is `share` of the CEO's whole HP with `under` below it. */
  hpPct?: number; share?: number; under?: number;
  /** v2: the Hoard special's banked bonus, % damage. */
  hoard?: number;
  /** A sudden-death round carries each fighter's HP from the round before. */
  hpNow?: number;
}
/** The contractor as it walked into a fight (enough to replay the fight exactly). */
export interface HeroSnap { hp: number; level: number; owned: Record<string, number>; revive: boolean; /** For the HUD during playback. */ xp?: number;
  /** v2: damage-over-time still ticking from the CEO's last phase (the engine's own carried-status rule, as board traps use). */
  statuses?: StatusId[];
  /** v2 P6: the event buffs acting on the contractor's stats then. */
  buffs?: Buff[];
  /** v2 P7: the build rules the fight was played under (absent: 1, before policy sets; see BUILD_RULES). */
  rules?: number;
  /** v2 P8: the Chaperone in this fight (a second crew Combatant). */
  chap?: { type: MonsterId; level: number; skill: ChapSkill; mult?: number } }
/** One fight's inputs. v2: the CEO's boardroom rule and which phase this is (1 is the first). */
export interface Fight { foes: FoeSpec[]; hero: HeroSnap; won: boolean; rule?: RuleId; phase?: number;
  /** Tommy's playtest: a sudden-death round (1, 2, …) after the engine's action cap; both sides hit 25% harder each round. */
  ot?: number }
export interface VisitNote { d: number; s: string; /** Written after the day's fight or event (the screen holds it until the playback ends). */ post?: boolean }
/** What today did, for the screen (the fight is replayed from its inputs; see `dayBattle`). */
export interface DayLog {
  day: number; kind: DayKind;
  /** The die face as rolled, the face it counted as (Red Tape) and whether the pacing guard re-read it. */
  rolled?: number; face?: number; nudge?: -1 | 0 | 1; quiet?: boolean;
  fight?: Fight;
  /** v2: the CEO's later phases, each its own `simulateBattle` call, chained (docs/58 §8.3; the battle engine is unchanged). */
  phases?: Fight[];
  /** v2: petty cash the boardroom rule took (Gildmaw's service charge). */
  charged?: number;
  /** v2 P6: today's event, the choice taken and the outcome; a Bullseye (the face was the day), the secret room opened; a prize. */
  event?: { id: string; choice?: number; outcome?: number; line?: string };
  bullseye?: boolean; secret?: string;
  prize?: { game: PrizeGame; tier: string; re: number; faces: string[]; pick: number };
  /** v2 P6: a Next-Day Delivery's second face, and which one was kept. */
  face2?: number; second?: boolean;
  keycard?: boolean;
  /** HP healed, petty cash and XP gained, levels gained today (all after the event). */
  heal?: number; cash?: number; xp?: number; levels?: number; hurt?: number;
  treasure?: 'pick' | 'heal' | 'cash';
  mystery?: { id: MysteryId; choice?: number; ok?: boolean; card?: string };
}
export interface SiteVisitState {
  seed: string; no: number; agent: Agent; chapter: number;
  /** Seniority level at the start (+3% stats a level). */
  seniority: number;
  /** Rival ladder (engine/rivalLadder.ts): the ladder level this trip runs, absent on a chapter visit. */
  ladder?: number;
  /** Rival ladder: the agent's company-power multiplier, fixed when the trip starts (so a replay plays the same). */
  ladderPower?: number;
  day: number; stage: Stage;
  hp: number; level: number; xp: number;
  /** Cards held: copies of a passive, the level of an active (insertion order is the build row's). */
  owned: Record<string, number>;
  revive: boolean; rerolls: number; redTape: number; cash: number;
  /** The kind of every day played or fixed so far (`kinds[d − 1]`). */
  kinds: DayKind[];
  /** Today's die face (stage `roll`), before Red Tape. */
  face?: number;
  /** Picks still owed today, in order, and the hand on the table. `offerN` counts hands drawn today (the stream). */
  picks: PickSource[]; offer?: string[]; offerN: number;
  last?: DayLog;
  notes: VisitNote[];
  tally: { fights: number; kills: number; elites: number; /** Fixed elites beaten (day 10, 20, 40...). */ fixedElites: number; bosses: number; picks: number; re: number; ambushes: number;
    /** v2: Red Tape spent (a dossier star), and the Nemesis fought on day 20 (1) this visit. */
    redTape?: number; nemesis?: number;
    /** v2 P6: Intel from events, the prize games' RE (inside `re`, so the claim's cap covers it), defectors, secret rooms. */
    intel?: number; prizes?: number; defectors?: number; secrets?: number;
    /** RE of the days an event spent (Please Hold, the Sluice Gate). */
    unpaid?: number;
    /** v2 P9 (docs/58 §10.2): days survived with the claim already at its cap; each pays 1 Intel in place of the gold. */
    capDays?: number };
  /** The Nemesis race (a Rival contractors mystery): the Lord decides it. */
  race?: boolean;
  /** v2 (C5): the Nemesis takes this visit's day 20 (decided when the visit starts). */
  nemesis?: boolean;
  // ---------------- v2 P6, the event library (docs/58 §4, §7): every field optional and repaired
  /** Today's event, the choices taken (a counter takes several) and its price multiplier. */
  event?: { id: string; taken?: number[]; discount?: number;
    /** v2 P9: Supply Contract: the next item at this counter is on the house. */
    free?: boolean };
  /** Events seen this visit (each once a visit); Mysteries since a rare (the pity) and whether a rare was seen. */
  seen?: string[]; rarePity?: number; rareSeen?: boolean;
  buffs?: Buff[];
  keycards?: number; shreds?: number; shredded?: string[];
  /** The track shows kinds up to this day; a day whose kind an event set; days a Helpdesk Ticket pays a pick on. */
  reveal?: number; forced?: { day: number; kind: RolledKind }; later?: number[];
  /** Compound Interest's stake, paid back on day 20; the Golden Stapler; today pays nothing; the last prize was a blank. */
  invest?: number; stapler?: number; noPay?: boolean; prizeBlank?: boolean;
  /** The CEO's file was found this visit (the dossier shows phase 2 from then on). */
  revealed?: boolean;
  /** A Next-Day Delivery's second face this morning. */
  face2?: number;
  /** A Bullseye door waiting: the kind the day reads as once it is dealt with. */
  door?: { kind: DayKind };
  /** Set when the visit is over: sent home by a loss, or clocked out (`partial`: at the CEO's door). `day` is the furthest day survived. */
  ended?: { home: boolean; day: number; partial?: boolean };
  // ---------------- v2 P7, the build (docs/58 §6): every field optional and repaired
  /** Picks since an Epic was last offered (the visible Epic pity). */
  epicPity?: number;
  /** The cards pinned to this agent, dealt in the first hand. */
  pins?: string[];
  /** The Auto-pick preset (absent: balanced). */
  preset?: AutoPreset;
  /** The Admin set's grants already paid (its 3 and 4: a reroll, a Shred), and the Wellness set's full heal used. */
  setGrants?: number[]; fullHeal?: boolean;
  // ---------------- v2 P8, Field Agents (docs/58 §5)
  /** The Chaperone along on this visit. */
  chaperone?: Chaperone;
  /** Field Kit items found on this visit ("kit_stapler:1"), filed into the inventory with the report. */
  found?: string[];
  /** A Training Record's Second wind, used this visit. */
  secondWind?: boolean;
  // ---------------- v2 P9/P10, the meta and Overtime (docs/58 §9–§13): every field optional and repaired
  /** Contract Terms signed for this visit (docs/58 §11.3): each +10% Intel, never gold. */
  terms?: TermId[];
  /** Intelligence Division: Second Opinion rolls left, Supply Contract's free item left, Merger proposals from this level. */
  opinions?: number; supply?: number; mergerAt?: number;
  /** The Industry Report's week (docs/58 §12): a fixed seed, the same agent, rival and days for everyone, no meta. */
  industry?: number;
  /** Days a secret room opened on (the Field Report's timeline, docs/58 §13.5). */
  secretDays?: number[];
  /** The visit's best moment so far: the biggest hit the agent landed, with what landed it (docs/58 §13.5). */
  moment?: Moment;
}
/** The biggest hit: the day, the amount, the skill (a battle special id; absent: a plain attack) and the foe's name. */
export interface Moment { d: number; n: number; by?: string; foe: string }
/** The department: Travel Vouchers, records and each contractor's seniority. */
export interface SiteVisitDept {
  vouchers: number; nextAt: number | null;
  /** Visits started (seeds the next visit and its applicants) and reports filed. */
  started: number; filed: number;
  /** The highest chapter open (1–6) and the best day per chapter. */
  chapters: number; best: Record<string, number>;
  /** Per Case Files card: cumulative days survived and the best day (the Field Report stamp); v2 P7, its pinned cards. */
  agents: Record<string, { days: number; best: number; pins?: string[];
    /** v2 P8: the best day this agent reached at each rival (the Album's polaroid). */
    byRival?: Record<string, number> }>;
  /** Intel files sent to Head Office (each strips the Nemesis's counter for its next visit). */
  intel: number;
  /** The last filed report, for the department page. */
  last?: FieldReport;
  /** v2 (docs/58 §3.2): dossier stars per chapter, a 3-bit mask (the CEO, day 45, the rival's brief). */
  stars?: Record<string, number>;
  /** v2 (docs/58 §9.1): Intel for the Intelligence Division (stars pay it now; the Division opens in a later phase). Never gold. */
  intelPoints?: number;
  /** v2 (C5): per chapter, the Nemesis visit (`nemesis.met`) at which it last took day 20. */
  nemesisSeen?: Record<string, number>;
  /** v2 P6: chapters whose CEO file was found (phase 2 shown in the dossier), and defectors' files waiting for Field Agents. */
  revealed?: Record<string, boolean>; defectors?: number;
  /** v2 P7: the Auto-pick preset the next visit starts with (absent: balanced). */
  preset?: AutoPreset;
  // ---------------- v2 P8, Field Agents (docs/58 §5): every field optional and repaired
  /** The roster (8 classes × 2 looks). */
  roster?: FieldAgent[];
  /** The Field Kit inventory (items persist between visits; mode-only, never the crew's gear). */
  items?: KitItem[];
  /** Exit Interview referrals and defectors' files waiting: each recruits a Case Files hero at Seniority 1. */
  referrals?: number;
  /** Visits each Chaperone has joined (its level), by crew uid or 'intern' (the Slime Intern on work experience). */
  chaps?: Record<string, number>;
  // ---------------- v2 P9/P10, the meta (docs/58 §9, §11, §12): every field optional and repaired
  /** The Intelligence Division: nodes bought per branch (top-down, 0–6). Bought with `intelPoints`, never gold. */
  tree?: Partial<Record<BranchId, number>>;
  /** Market Research briefs (docs/58 §12): the daily and weekly trays. */
  briefs?: BriefTrays;
  /** Industrial Espionage: chapters whose Nemesis intel was filed without a voucher (once a rival). */
  spied?: Record<string, boolean>;
  /** The Hall of Records (docs/58 §11.2): most Contract Terms on a CEO win per rival; the best day the share card was offered for. */
  hall?: { terms?: Record<string, number>; offered?: number };
  /** Album polaroids from Industry Reports and Overtime's day-90 stamp. */
  polaroids?: number;
}
/** A Field Kit item (docs/58 §5.4): its definition (a `kit_*` card) and grade, 1 Common to 4 Executive. */
export interface KitItem { u: string; d: string; g: number }
/** A Field Agent (docs/58 §5): a Case Files hero on the roster. Seniority stays in `agents[card].days`. */
export interface FieldAgent {
  card: string; cls: ClassId; name: string; look: string; personality: PersonalityId;
  /** Training Record points unspent, and the records bought (docs/58 §5.3). */
  points?: number;
  /** v0.22 QA VQ-02: the other cards of this class and look already filed as a second copy (each pays its point once). */
  copies?: string[];
  training?: { start?: string; kit?: KitSlot; redTape?: boolean; secondWind?: boolean; specialism?: Dept };
  /** The Field Kit on the paper doll: an item uid per slot. */
  kit?: Partial<Record<KitSlot, string>>;
  /** The Chaperone: a crew uid, or absent for the Slime Intern on work experience. */
  chap?: string;
}
/** The Chaperone on a visit (docs/58 §5.5): one of your crew in a fake moustache; the mode sets its strength. */
export interface Chaperone { key: string; type: MonsterId; name: string; level: number; skill: ChapSkill }
export interface FieldReport {
  agent: Agent; chapter: number; day: number; home: boolean; level: number;
  /** Rival ladder (rivalLadder.ts): the level, whether the trip completed it, and what the ladder added (already in gold, intelPoints and crates). */
  ladder?: import('./rivalLadder').LadderPay;
  fights: number; kills: number; elites: number; bosses: number;
  /** The expense claim earned (RE) and what it pays: `gold` is capped at VISIT.reCap RE (`capped` when the cap bit). */
  re: number; gold: number; souls: number; capped: boolean;
  /** A Travel Voucher was spent (only when the visit earned a voucher reward and one was held). */
  voucher: boolean; crates: number; referral: boolean; intel: boolean;
  /** The Nemesis counter the intel removed (its gear), if it carried one. */
  intelItem?: string;
  seniority: number; seniorityUp: boolean; best: boolean; opened?: number; raceWon?: boolean;
  /** v2: the dossier stars this visit holds (mask), the ones that are new, and the Intel they pay. */
  stars?: number; newStars?: number; intelPoints?: number;
  /** v2: the Nemesis took day 20 on this visit. */
  nemesis?: boolean;
  /** v2 P6: Intel from events, prize-game RE, secret rooms opened, the CEO's file found, defectors. */
  eventIntel?: number; prizes?: number; secrets?: number; revealed?: boolean; defectors?: number;
  /** Tommy's playtest: a partial report at the CEO's door; a loss told as a story, with one fix. */
  partial?: boolean; story?: { line: string; fix: string };
  /** v2 P8: the Field Kit items this visit files into the inventory (definitions), and the Chaperone along. */
  items?: string[]; chaperone?: { name: string; level: number };
  /** v2 P9: where `intelPoints` came from (docs/58 §9.1); Contract Terms signed; the Nemesis intel filed by Industrial Espionage; items Preferred Supplier upgraded. */
  intelFrom?: IntelLines; terms?: number; spied?: boolean; upgraded?: number;
  /** v2 P10 (docs/58 §13.5): the timeline (a letter per day, TIMELINE_KEY), the secret-room days, the best moment, Overtime stamps, the Industry Report's week. */
  timeline?: string; secretDays?: number[]; moment?: Moment; stamps?: number; industry?: number;
  /** v2 P10: the build to show (the share card's icons): the cards a hand can deal, Mergers first, then actives, then the rest (at most 8). */
  build?: string[];
}
/** docs/58 §9.1's Intel sources for one visit (each line before the Performance Bonus and Contract Terms). */
export interface IntelLines { days: number; elites: number; ceos: number; milestones: number; stars: number; events: number; capped: number; bonusPct: number }
/** The timeline's letters, one per day kind (the Field Report's chips). */
export const TIMELINE_KEY: Record<DayKind, string> = { start: 's', enemy: 'f', treasure: 't', shrine: 'r', merchant: 'p', mystery: 'm', ambush: 'a', elite: 'e', boss: 'b', rest: 'z' };


// ---------------------------------------------------------------- the contractor
/** Seniority level for cumulative days: level n needs 15 × (1 + 2 + … + n) days, up to 10. */
export function seniorityLevel(days: number): number {
  let n = 0;
  while (n < VISIT.seniorityMax && days >= VISIT.seniorityDays * ((n + 1) * (n + 2)) / 2) n += 1;
  return n;
}
/** Cumulative days the next seniority level needs (null at the top). */
export const nextSeniorityAt = (level: number) => (level >= VISIT.seniorityMax ? null : VISIT.seniorityDays * ((level + 1) * (level + 2)) / 2);

/** Auto-pick presets (docs/58 §6.5): Balanced is v1's greedy policy; Damage takes actives and attack first; Survival sustain. */
export type AutoPreset = 'balanced' | 'damage' | 'survival';
export const AUTO_PRESETS: readonly AutoPreset[] = ['balanced', 'damage', 'survival'];
/**
 * The contractor's stats, battle mods, after-fight heal % and petty-cash bonus %, from the build. `rules` is the build
 * rules a fight was played under: 1 for fights saved before P7 (no policy sets), 2 (the default) since (docs/58 §6).
 */
export type BuildView = Pick<SiteVisitState, 'agent' | 'level' | 'owned' | 'revive' | 'seniority'> & Partial<Pick<SiteVisitState, 'ladderPower'>> & { buffs?: Buff[]; rules?: number };
/**
 * The build rules this version plays (HeroSnap.rules). 3 (CA rest): the Mergers play doc 58 §6.3's own hooks, and the
 * Chaperone fires no run skills (§5.5: one species skill). Fights saved under 1 or 2 replay under their own rules.
 */
export const BUILD_RULES = 3;
/** A card's passive lines under `rules`: a Merger's hooks replace its P7 stand-in stat lines from rules 3. */
const passiveOf = (c: VisitCard | undefined, rules: number) => (rules >= 3 && c?.merger?.hooks ? c.merger.hooks.passive ?? [] : c?.passive ?? []);
/** An active-skill card: one of the twelve, or a Merger (which replaced its evolved active). */
export const isActiveCard = (c: VisitCard | undefined): boolean => !!(c?.active || c?.merger);
/** The distinct members of each set held (docs/58 §6.4). */
export function setCounts(owned: Record<string, number>): Partial<Record<SetId, number>> {
  const out: Partial<Record<SetId, number>> = {};
  for (const [id, n] of Object.entries(owned)) { const set = visitCard(id)?.set; if (set && n >= 1) out[set] = (out[set] ?? 0) + 1; }
  return out;
}
/** The set tiers active now, each with its bonus (tiers add up: 3 of a set gives its 2 and 3 bonuses). */
export function activeSets(owned: Record<string, number>): { id: SetId; n: number; tiers: number[]; bonus: Passive[] }[] {
  const counts = setCounts(owned);
  return SET_IDS.filter(id => (counts[id] ?? 0) >= 2).map(id => {
    const tiers = SETS[id].tiers.filter(t => t.n <= counts[id]!);
    return { id, n: counts[id]!, tiers: tiers.map(t => t.n), bonus: tiers.flatMap(t => t.bonus) };
  });
}
/** Every passive effect the build holds, copies counted, with the set bonuses under rules 2: [effect, multiplier, from a Field Kit item]. */
function effects(owned: Record<string, number>, rules = BUILD_RULES, withKit = false): [Passive, number, boolean][] {
  const out: [Passive, number, boolean][] = [];
  // v2 P9: an Intelligence Division node's stat line is capped like the Field Kit's (agentStats sums both groups apart).
  for (const [id, n] of Object.entries(owned)) { const g = visitCard(id)?.group; const capped = g === 'kit' || g === 'division'; for (const p of passiveOf(visitCard(id), rules)) out.push([p, n, withKit && capped]); }
  if (rules >= 2) for (const s of activeSets(owned)) for (const p of s.bonus) out.push([p, 1, false]);
  return out;
}
/** The sum of one numeric effect over the build (`pct`, `n` or `value`), set bonuses included. */
export function effectSum(owned: Record<string, number>, t: Passive['t'], rules = BUILD_RULES): number {
  let total = 0;
  for (const [p, n] of effects(owned, rules)) if (p.t === t) total += ((p as { pct?: number }).pct ?? (p as { n?: number }).n ?? (p as { value?: number }).value ?? (p as { mult?: number }).mult ?? 1) * n;
  return total;
}
export const hasEffect = (owned: Record<string, number>, t: Passive['t'], rules = BUILD_RULES) => effects(owned, rules).some(([p]) => p.t === t);
/** How many active skills the build may hold (four; Thought Leadership adds one). */
export const activeSlotsOf = (owned: Record<string, number>) => VISIT.activeSlots + effectSum(owned, 'slot');
export function agentStats(v: BuildView, opts: { noDepts?: boolean } = {}): { stats: Stats; mods: BattleMods; heal: number; gold: number; depts: Partial<Record<Dept, number>> } {
  const cls = v.agent.cls;
  const spec = CLASSES[cls];
  const rules = v.rules ?? BUILD_RULES;
  const hpScale = VISIT.heroBase * RAID.heroHpMult * RAID.sizeMult[1]!, hitScale = VISIT.heroBase * Math.sqrt(RAID.sizeMult[1]!);
  // Rival ladder (rivalLadder.ts): the agent's company power, fixed at the trip's start, multiplies like Seniority.
  const lvl = 1 + VISIT.levelGrowthPct / 100 * (v.level - 1), sen = (1 + VISIT.seniorityPct / 100 * v.seniority) * (v.ladderPower ?? 1);
  const s = { ...spec.base };
  const [kitHp, kitHit] = (rules >= 2 ? VISIT.classKit2 : VISIT.classKit)[cls];
  for (const k of ['hp', 'def', 'res'] as const) s[k] *= hpScale * lvl * sen * (k === 'hp' ? kitHp : 1);
  for (const k of ['atk', 'mag'] as const) s[k] *= hitScale * lvl * sen * kitHit;
  const pct: Partial<Record<keyof Stats, number>> = {};
  const mods: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: v.revive ? 1 : 0, reviveHpPct: 40, skills: [], skillPower: 1 };
  let heal = 0, gold = 0;
  const depts: Partial<Record<Dept, number>> = {};
  // v2 P6 event buffs on the stats: % attack and magic, defence and resistance, speed, max HP; departments one higher; an active suspended.
  const buffs = (v.buffs ?? []).filter(b => STAT_BUFFS.includes(b.k));
  const sum = (k: BuffKind) => buffs.filter(b => b.k === k).reduce((t, b) => t + b.v, 0);
  const suspended = sum('suspend') > 0 ? Object.keys(v.owned).find(id => isActiveCard(visitCard(id))) : undefined;
  for (const [id, n] of Object.entries(v.owned)) {
    const card = visitCard(id);
    if (!card) continue;
    if (isActiveCard(card) && id === suspended) continue;
    if (card.active) { mods.skills!.push({ id: card.active, level: n }); depts[card.dept!] = (depts[card.dept!] ?? 0) + 1; }
    // v2 P7 (docs/58 §6.3): a Merger fires its active at Lv 5 on its own cadence(s), and counts in the active's department.
    if (card.merger) {
      // CA rest (rules 3): doc 58's hooks, the skills with their flags and the battle mods they need.
      const hooks = rules >= 3 ? card.merger.hooks : undefined;
      for (const k of hooks?.skills ?? card.merger.skills) mods.skills!.push({ ...k, level: SKILL_MAX_LEVEL });
      const hm = hooks?.mods;
      if (hm?.frozenTakenPct) mods.frozenTakenPct = (mods.frozenTakenPct ?? 0) + hm.frozenTakenPct;
      if (hm?.poisonLeechPct) mods.poisonLeechPct = (mods.poisonLeechPct ?? 0) + hm.poisonLeechPct;
      if (hm?.critBleedPct) mods.critBleedPct = (mods.critBleedPct ?? 0) + hm.critBleedPct;
      if (hm?.thornsShock) mods.thornsShock = true;
      depts[card.dept!] = (depts[card.dept!] ?? 0) + 1;
    }
  }
  // v2 P8 (docs/58 §5.4, §9.4): a whole Field Kit adds at most FIELD.kitCapPct to any stat.
  // v2 P9 (docs/58 §9.4): the Intelligence Division adds at most DIVISION_CAP_PCT to any stat, the same way.
  for (const [group, cap] of [['kit', FIELD.kitCapPct], ['division', DIVISION_CAP_PCT]] as const) {
    const capPct: Partial<Record<keyof Stats, number>> = {};
    for (const [id, n] of Object.entries(v.owned)) { const card = visitCard(id); if (card?.group === group) for (const p of card.passive ?? []) if (p.t === 'stat') for (const k of p.stat) capPct[k] = (capPct[k] ?? 0) + p.pct * n; }
    for (const [k, x] of Object.entries(capPct)) pct[k as keyof Stats] = (pct[k as keyof Stats] ?? 0) + Math.min(cap, x!);
  }
  for (const [p, n, kit] of effects(v.owned, rules, true)) {
    if (p.t === 'stat' && !kit) for (const k of p.stat) pct[k] = (pct[k] ?? 0) + p.pct * n;
    if (p.t === 'mod') mods[p.key] += p.value * n;
    if (p.t === 'execute') mods.executeBelow = Math.max(mods.executeBelow, p.value);
    if (p.t === 'heal') heal += p.pct * n;
    if (p.t === 'gold') gold += p.pct * n;
    if (p.t === 'pt') s[p.stat] += p.value * n;
    if (p.t === 'skillPower') mods.skillPower! += p.pct * n / 100;
    // v2 P7 (docs/58 §6.2): the build's own in-fight effects.
    if (p.t === 'perLevel') for (const k of p.stat) pct[k] = (pct[k] ?? 0) + p.pct * n * (v.level - 1);
    if (p.t === 'reviveAt') mods.reviveHpPct = Math.max(mods.reviveHpPct, p.pct);
    if (p.t === 'firstAction') mods.ambush = true;
    // v2 P8: Bookish's department power, a Training Record's Specialism.
    if (p.t === 'deptPower' && Object.keys(v.owned).some(id => { const c = visitCard(id); return isActiveCard(c) && c!.dept === p.dept; })) mods.skillPower! += p.pct / 100;
    if (p.t === 'deptUp' && depts[p.dept]) depts[p.dept] = depts[p.dept]! + 1;
  }
  // Inbox Zero: the first active fires one action earlier (the cadence offset, docs/58 §6.2 #30).
  if (rules >= 2 && hasEffect(v.owned, 'inbox', rules) && mods.skills!.length) mods.skills![0] = { ...mods.skills![0]!, offset: (mods.skills![0]!.offset ?? 0) + 1 };
  // Departments: two actives of one department +10% skill damage, three +25% (a Synergy Consultant makes a pair count as three).
  const deptUp = sum('dept');
  const synergy = rules >= 2 && hasEffect(v.owned, 'synergy', rules);
  if (!opts.noDepts) for (const n0 of Object.values(depts)) { const n = n0! + (n0! >= 1 ? deptUp : 0); mods.skillPower! += n >= 3 || (synergy && n >= 2) ? 0.25 : n >= 2 ? 0.1 : 0; }
  for (const [k, keys] of [['atk', ['atk', 'mag']], ['def', ['def', 'res']], ['spd', ['spd']], ['hp', ['hp']]] as const) { const x = sum(k); if (x) for (const key of keys) pct[key] = (pct[key] ?? 0) + x; }
  for (const [k, value] of Object.entries(pct)) s[k as keyof Stats] *= 1 + value! / 100;
  s.crit = Math.min(100, s.crit); s.dodge = Math.min(60, s.dodge);
  return { stats: s, mods, heal, gold, depts };
}
export const maxHpOf = (v: BuildView) => Math.round(agentStats(v).stats.hp);
export const xpNeed = (level: number) => VISIT.xpBase + VISIT.xpStep * (level - 1);
export const activeCount = (owned: Record<string, number>) => Object.keys(owned).filter(id => isActiveCard(visitCard(id))).length;
/** The department line: "Facilities ×2: +10% skills" (a Synergy Consultant lifts a pair to +25%). */
export function deptBonus(owned: Record<string, number>): { dept: Dept; n: number; pct: number }[] {
  const d: Partial<Record<Dept, number>> = {};
  for (const id of Object.keys(owned)) { const card = visitCard(id); const dept = card?.dept; if (dept && isActiveCard(card)) d[dept] = (d[dept] ?? 0) + 1; }
  const synergy = hasEffect(owned, 'synergy');
  return (Object.entries(d) as [Dept, number][]).filter(([, n]) => n >= 2).map(([dept, n]) => ({ dept, n, pct: n >= 3 || synergy ? 25 : 10 }));
}
/** docs/58 §6.3: the Merger the build can file now (an evolved active plus its catalyst), if any. */
export function mergerReady(owned: Record<string, number>, evolveAt = SKILL_MAX_LEVEL): VisitCard | undefined {
  return MERGERS.find(m => (owned[m.merger!.active] ?? 0) >= evolveAt && (owned[m.merger!.catalyst] ?? 0) >= 1 && !owned[m.id]);
}
/** Pins (docs/58 §6.5): one from Seniority 3, a second from Seniority 8. */
export const pinSlots = (seniority: number) => (seniority >= 8 ? 2 : seniority >= 3 ? 1 : 0);
/** Cards an agent can pin: the ones a hand can deal them (not hidden, their class's own signatures). */
export const pinnable = (cls: ClassId, seniority: number) => VISIT_CARDS.filter(c => !c.hidden && !c.needs && (!c.cls || c.cls === cls) && (!c.senior || seniority >= c.senior));

// ---------------------------------------------------------------- the schedule
/**
 * A fixed day's kind (start, elite, boss, rest, and v2's day-15 Lost Property), or null for a rolled day. Repeats every
 * 30 days in Overtime. docs/58 [C11]: day 15 is always Lost Property ("the leaked memo"), one rolled day fewer.
 */
export function fixedKind(day: number): DayKind | null {
  if (day === 1) return 'start';
  const inCycle = ((day - 1) % VISIT.bossDay) + 1;
  if (inCycle === VISIT.bossDay) return 'boss';
  if (VISIT.elites.includes(inCycle)) return 'elite';
  if (inCycle === VISIT.restBefore) return 'rest';
  if (inCycle === VISIT.memoDay) return 'treasure';
  return null;
}
/** The day in its 30-day cycle (day 40 is 10, day 60 is 30). */
export const cycleDay = (day: number) => ((day - 1) % VISIT.bossDay) + 1;
/** The pacing guard (doc 54 §3.2): the day before an elite or the Lord is never a fight. */
export const quietDay = (day: number) => { const next = fixedKind(day + 1); return next === 'elite' || next === 'boss'; };
/** What a d20 face means on `day` (the guard re-reads a fight face as the nearest quiet one). */
export function faceKind(face: number, day = 2): { kind: RolledKind; quiet: boolean } {
  let acc = 0, kind: RolledKind = 'enemy';
  for (const row of D20) { acc += row.faces; if (face <= acc) { kind = row.kind; break; } }
  if (quietDay(day) && (kind === 'enemy' || kind === 'ambush')) return { kind: kind === 'enemy' ? 'treasure' : 'mystery', quiet: true };
  return { kind, quiet: false };
}
/** The next fixed elite or Lord after `day` (for the day track's "…"). */
export function nextWall(day: number): { day: number; kind: 'elite' | 'boss' } {
  for (let d = day + 1; ; d++) { const k = fixedKind(d); if (k === 'elite' || k === 'boss') return { day: d, kind: k }; }
}
/** A day an event fixed (The Lift, Transferring You Now), read as fixed: no roll. */
export const todayFixed = (v: Pick<SiteVisitState, 'forced'>, day: number): DayKind | null => fixedKind(day) ?? (v.forced?.day === day ? v.forced.kind : null);
/**
 * Tommy's playtest: sudden death for elite and CEO fights, mode-side (the battle engine is unchanged). When a fight
 * reaches the engine's action cap with both sides standing (its stalemate), the mode plays another round from the HP
 * both sides have left, everyone hitting 25% harder than the round before (compounding), until one side falls.
 */
export const SUDDEN = { stepPct: 25, maxRounds: 10 } as const;

// ---------------------------------------------------------------- picks
export const weighted = (rng: SeededRng, list: number[]): number => {
  let r = rng.nextFloat() * list.reduce((t, x) => t + x, 0);
  for (let i = 0; i < list.length; i++) { r -= list[i]!; if (r < 0) return i; }
  return list.length - 1;
};
/**
 * Cards that can be offered now: not hidden, the class's own signatures (a senior one from its Seniority), under each
 * card's cap, the active slots respected, nothing shredded; v2 P7: a card that needs another only with it, and no
 * passives while an Exclusivity Deal holds.
 */
export function offerPool(v: Pick<SiteVisitState, 'agent' | 'owned'> & { shredded?: string[]; seniority?: number; buffs?: Buff[]; day?: number; chaperone?: unknown }): VisitCard[] {
  const actives = activeCount(v.owned), slots = activeSlotsOf(v.owned);
  const noPassives = (v.buffs ?? []).some(b => b.k === 'noPassives' && (b.until === undefined || v.day === undefined || b.until >= v.day));
  return VISIT_CARDS.filter(card => !card.hidden && (!card.cls || card.cls === v.agent.cls) && (v.owned[card.id] ?? 0) < card.max
    && (!card.active || v.owned[card.id] !== undefined || actives < slots) && !(v.shredded ?? []).includes(card.id)
    && (!card.senior || (v.seniority ?? 0) >= card.senior) && needsMet(card, v)
    && !(noPassives && !card.active)
    // A merged active is not dealt again (the Merger holds it).
    && !(card.active && MERGERS.some(m => m.merger!.active === card.id && v.owned[m.id])));
}
/** A card that needs another (Golden Handshake: Severance Package) or a Chaperone (Unpaid Intern, P8). */
const needsMet = (card: VisitCard, v: { owned: Record<string, number>; chaperone?: unknown }) => !card.needs || (card.needs === 'chaperone' ? !!v.chaperone : (v.owned[card.needs] ?? 0) >= 1);
const RANK: Record<DealRarity, number> = { common: 0, rare: 1, epic: 2 };
const rankOf = (c: VisitCard) => RANK[c.rarity as DealRarity] ?? 0;
/** Picks since the last Epic was offered, and how many more at most until one is (docs/58 §6.5; null when no Epic is left). */
export function epicMeter(v: Pick<SiteVisitState, 'agent' | 'owned' | 'epicPity'> & { shredded?: string[]; seniority?: number; buffs?: Buff[]; day?: number }): { pity: number; within: number } | null {
  if (!offerPool(v).some(c => c.rarity === 'epic')) return null;
  const pity = Math.min(EPIC_PITY.max, v.epicPity ?? 0);
  return { pity, within: Math.max(1, EPIC_PITY.max - pity + 1) };
}
/**
 * Deal a hand of three from today's offer stream (`offerN` counts hands, so a reroll is a fresh hand). v2 P7: a Merger
 * the build can file always takes the first slot (docs/58 §6.3); the day-1 hand holds the agent's pinned cards; the
 * Epic weight doubles for every pick without an Epic, and the pick after `EPIC_PITY.max` of them holds one.
 */
export function drawOffer(v: SiteVisitState): string[] {
  const rng = createRng(v.seed, `sv-offer:${v.day}:${v.offerN}`);
  v.offerN += 1;
  const pool = offerPool(v);
  const out: string[] = [];
  const src = v.picks[0];
  const merger = mergerReady(v.owned, v.mergerAt); // v2 P9: Merger Clearance proposes from Lv 4
  if (merger) out.push(merger.id);
  // Pins: the first hand of a visit holds them (each while it can still be dealt).
  if (src === 'start' && v.offerN === 1) for (const id of v.pins ?? []) if (out.length < 3 && pool.some(c => c.id === id) && !out.includes(id)) out.push(id);
  // v2 P6: a Rare-or-better hand, or an Epic hand (its Epic first, then the best rarity left) from an event; P7: a Merger hand (the Server Closet) is Rare-or-better.
  const min = src === 'rare' || src === 'merger' ? 1 : src === 'epic' ? 2 : 0;
  if (min) {
    // Tiers in order: an Epic hand deals one Epic, then Rares; a Rare hand deals Rares (Epics among them); commons fill a short hand.
    const tiers = min === 2 ? [[2], [1, 2], [0]] : [[1, 2], [0]];
    for (const [t, ranks] of tiers.entries()) {
      const left = pool.filter(card => ranks.includes(rankOf(card)) && !out.includes(card.id));
      const cap = min === 2 && t === 0 ? 1 : 3;
      for (let k = 0; k < cap && out.length < 3 && left.length; k++) out.push(left.splice(weighted(rng, left.map(card => (rankOf(card) ? RARITY_WEIGHT[card.rarity as DealRarity] : 1) * (card.active ? ACTIVE_WEIGHT : 1))), 1)[0]!.id);
    }
    return out;
  }
  const pity = Math.min(EPIC_PITY.max, v.epicPity ?? 0);
  const left = pool.filter(card => !out.includes(card.id));
  // v2 P8: a Methodical agent's first hand of a visit shows four cards.
  const size = src === 'start' && v.offerN === 1 ? Math.max(3, effectSum(v.owned, 'firstHand')) : 3;
  const catalysts = new Set(MERGERS.filter(m => (v.owned[m.merger!.active] ?? 0) >= SKILL_MAX_LEVEL - 1).map(m => m.merger!.catalyst));
  const weight = (card: VisitCard) => RARITY_WEIGHT[card.rarity as DealRarity] * (card.rarity === 'epic' ? EPIC_PITY.step ** pity : 1) * (card.active ? ACTIVE_WEIGHT : 1)
    * (card.active && v.owned[card.id] !== undefined ? BUILD_WEIGHT.ownedActive : 1) * (catalysts.has(card.id) ? BUILD_WEIGHT.catalyst : 1);
  // The guarantee: the pick after EPIC_PITY.max picks without an Epic holds one.
  if (pity >= EPIC_PITY.max && !out.some(id => visitCard(id)?.rarity === 'epic')) {
    const epics = left.filter(c => c.rarity === 'epic');
    if (epics.length && out.length < 3) { const e = epics[weighted(rng, epics.map(weight))]!; out.push(e.id); left.splice(left.indexOf(e), 1); }
  }
  while (out.length < size && left.length) out.push(left.splice(weighted(rng, left.map(weight)), 1)[0]!.id);
  return out;
}
