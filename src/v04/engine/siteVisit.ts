// v1 Competitor Analysis (docs/54_ADVENTURER_MODE.md, approved 2026-12-25; the lead's calls in §11 bind): a hero from
// your Case Files, hired as a contractor, walks a rival company's dungeon for 30 business days, then Overtime. Every
// morning a d20 decides the day; elites stand on days 10 and 20 and the rival's Lord on day 30. Promotions deal 1 of 3
// skill cards. Fights run through the real battle engine (`simulateBattle`), unchanged: the contractor is the `crew`
// side, the rival's staff the `enemy` side. Pure functions on CompanyState, like raid.ts.
//
// Determinism: the visit seed comes from the company seed and the visit number; each day draws from
// `createRng(seed, 'sv-day:' + day)`, each hand from `'sv-offer:' + day + ':' + n`, each risky choice from
// `'sv-event:' + day`, each fight from the seed `${seed}:d${day}`. A day's outcome depends only on the seed, the day and
// the choices so far, never on animation or speed. Saves: `siteVisit` (the visit in progress) and `siteVisits` (the
// department) are optional and repaired on load; absent means never visited.
//
// Priya's rules (audits/2026-12-24-priya-retention.md §6): no energy; Travel Vouchers never expire and their clock
// stops while the tray is full; a visit in progress waits on its day; losing costs nothing; the Field Report is a hard
// stop and the next visit is never started for you; Auto never spends Red Tape or signs the Non-compete Clause.
import { createRng, type SeededRng } from '../../engine/rng';
import { simulateBattle, type BattleMods, type BattleResult, type Combatant } from './battle';
import { CLASSES, MONSTERS, TUNING } from './data';
import { RAID, raidPot, soulsPerHour } from './data05';
import { CLASS_RESIST, SKILL_MAX_LEVEL } from './skills';
import { CONTENT } from './content';
import { APPEARANCES, appearanceClass, pickAppearance } from './appearances';
import { openChest } from './treasury';
import { EXIT_INTERVIEW } from './data07';
import { counterText, nemesisIdentity } from './nemesis';
import { isEarned } from './unlocks';
import type { CompanyState } from './company';
import { CLASS_IDS, ORIGINAL_THEME_IDS, THEME_IDS, type ClassId, type MonsterId, type Stats, type ThemeId } from './types';
import {
  ACTIVE_WEIGHT, D20, FOE_POOLS, PACE, RARITY_WEIGHT, TIER_DAYS, VISIT, VISIT_CARDS, VOUCHERS, isVisitCard, visitCard,
  type DayKind, type Dept, type RolledKind, type VisitCard,
} from './siteVisitData';
import { ELITE_QUOTES, GOSSIP, LINES, LORD_QUOTES, MYSTERY_IDS, cardName, fill, type MysteryId } from './siteVisitText';
import {
  ACTING, AMBUSH_ELITES, CHAPTERS, NEMESIS_TEXT, RULE_IDS, STAR_INTEL, budget, nemesisDue, rivalOf, starCount, starMask, starsEarned, type EliteSpec, type RuleId,
} from './siteVisitRivals';
import type { StatusId } from './types';
import {
  EVENTS, PRIZE_TIERS, autoChoice, canTake, dealEvent, dealSecret, eventById, isEventId, oddsOf, priceOf, prizeDraw, prizeFaces,
  BUFF_KINDS, type BuffKind, type FoePreset, type Op, type PrizeGame, type VisitEvent,
} from './siteVisitEvents';

export { VISIT, VOUCHERS, PACE } from './siteVisitData';
export { CHAPTERS, rivalOf } from './siteVisitRivals';
export type { DayKind, MysteryId, RuleId };

// ---------------------------------------------------------------- state
export interface Agent {
  /** The Case Files card the contractor was hired from (a look id), the class, a name and the look to draw. */
  card: string; cls: ClassId; name: string; look: string;
}
/** v2 P6: 'event' a pick from an event, 'rare' a Rare-or-better hand, 'epic' a hand with an Epic in it. */
export type PickSource = 'start' | 'level' | 'elite' | 'boss' | 'chest' | 'course' | 'suggestion' | 'wellness' | 'event' | 'rare' | 'epic';
export const PICK_SOURCES: readonly PickSource[] = ['start', 'level', 'elite', 'boss', 'chest', 'course', 'suggestion', 'wellness', 'event', 'rare', 'epic'];
/** v2 P6: 'event' waits for a choice on today's event (siteVisitEvents.json); 'door' for a Bullseye's hidden door. v1's 'shop' and 'mystery' load as events. */
export type Stage = 'morning' | 'roll' | 'pick' | 'event' | 'door' | 'dusk' | 'over';
export const STAGES: readonly Stage[] = ['morning', 'roll', 'pick', 'event', 'door', 'dusk', 'over'];
/** A temporary effect from an event: until a day (inclusive), for some fights, for some uses, or the rest of the visit. */
export interface Buff { k: BuffKind; v: number; until?: number; fights?: number; uses?: number }
/** The buffs that act on the contractor's stats (kept on a fight's snapshot so it replays). */
const STAT_BUFFS: readonly BuffKind[] = ['atk', 'def', 'spd', 'hp', 'dept', 'suspend'];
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
  buffs?: Buff[] }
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
    unpaid?: number };
  /** The Nemesis race (a Rival contractors mystery): the Lord decides it. */
  race?: boolean;
  /** v2 (C5): the Nemesis takes this visit's day 20 (decided when the visit starts). */
  nemesis?: boolean;
  // ---------------- v2 P6, the event library (docs/58 §4, §7): every field optional and repaired
  /** Today's event, the choices taken (a counter takes several) and its price multiplier. */
  event?: { id: string; taken?: number[]; discount?: number };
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
}
/** The department: Travel Vouchers, records and each contractor's seniority. */
export interface SiteVisitDept {
  vouchers: number; nextAt: number | null;
  /** Visits started (seeds the next visit and its applicants) and reports filed. */
  started: number; filed: number;
  /** The highest chapter open (1–6) and the best day per chapter. */
  chapters: number; best: Record<string, number>;
  /** Per Case Files card: cumulative days survived and the best day (the Field Report stamp). */
  agents: Record<string, { days: number; best: number }>;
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
}
export interface FieldReport {
  agent: Agent; chapter: number; day: number; home: boolean; level: number;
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
}

const fail = (message: string): never => { throw new Error(message); };
const clone = (v: SiteVisitState): SiteVisitState => ({ ...v, owned: { ...v.owned }, kinds: [...v.kinds], picks: [...v.picks], notes: [...v.notes], tally: { ...v.tally },
  ...(v.buffs ? { buffs: v.buffs.map(b => ({ ...b })) } : {}), ...(v.seen ? { seen: [...v.seen] } : {}), ...(v.event ? { event: { ...v.event, ...(v.event.taken ? { taken: [...v.event.taken] } : {}) } } : {}),
  ...(v.shredded ? { shredded: [...v.shredded] } : {}), ...(v.later ? { later: [...v.later] } : {}) });
export { RULE_IDS };

// ---------------------------------------------------------------- the department and its vouchers
export const siteVisitsOpen = (c: CompanyState) => isEarned(c, 'site_visits');
/** The department at `now`: voucher arrivals since the last look are added (pure). */
export function deptAt(c: CompanyState, now: number): SiteVisitDept | null {
  if (!siteVisitsOpen(c)) return c.siteVisits ?? null;
  const t = Number.isFinite(now) && now >= 0 ? now : 0;
  const s = c.siteVisits;
  if (!s) return { vouchers: VOUCHERS.start, nextAt: t + VOUCHERS.everyMs, started: 0, filed: 0, chapters: 1, best: {}, agents: {}, intel: 0 };
  let { vouchers, nextAt } = s;
  if (nextAt !== null && nextAt > t + VOUCHERS.everyMs) nextAt = t + VOUCHERS.everyMs; // a clock set back
  if (nextAt === null && vouchers < VOUCHERS.hold) nextAt = t + VOUCHERS.everyMs;
  if (nextAt !== null && t >= nextAt && vouchers < VOUCHERS.hold) {
    const arrived = 1 + Math.floor((t - nextAt) / VOUCHERS.everyMs);
    vouchers = Math.min(VOUCHERS.hold, vouchers + arrived);
    nextAt = vouchers >= VOUCHERS.hold ? null : nextAt + arrived * VOUCHERS.everyMs;
  }
  return vouchers === s.vouchers && nextAt === s.nextAt ? s : { ...s, vouchers, nextAt };
}
export const vouchersHeld = (c: CompanyState, now: number) => deptAt(c, now)?.vouchers ?? 0;
/** Ms until the next voucher (null while the tray is full or the department is closed). */
export function nextVoucherIn(c: CompanyState, now: number): number | null {
  const s = deptAt(c, now);
  return s && s.nextAt !== null ? Math.max(0, s.nextAt - now) : null;
}

// ---------------------------------------------------------------- the contractor
/** Seniority level for cumulative days: level n needs 15 × (1 + 2 + … + n) days, up to 10. */
export function seniorityLevel(days: number): number {
  let n = 0;
  while (n < VISIT.seniorityMax && days >= VISIT.seniorityDays * ((n + 1) * (n + 2)) / 2) n += 1;
  return n;
}
/** Cumulative days the next seniority level needs (null at the top). */
export const nextSeniorityAt = (level: number) => (level >= VISIT.seniorityMax ? null : VISIT.seniorityDays * ((level + 1) * (level + 2)) / 2);

export interface Applicant extends Agent { copies: number; seniority: number; days: number; best: number }
/** A Case Files hero's name: the class title and a first name, fixed by the card (the same hero every time). */
export function agentName(card: string, cls: ClassId): string {
  const rng = createRng(card, 'sv-agent-name');
  const titles = CONTENT.adventurers.classes.find(k => k.id === cls)?.titles ?? [''];
  const names = CONTENT.adventurers.firstNames;
  const title = titles[Math.floor(rng.nextFloat() * titles.length)] ?? '';
  const first = names[Math.floor(rng.nextFloat() * names.length)] ?? 'Pat';
  return `${title} ${first}`.trim();
}
/**
 * Today's three applicants: heroes from your Case Files (every hero your crew downed is on file and took the Exit
 * Interview), one per class where possible, dealt from the company seed and the visit number. With fewer than three
 * classes on file, the rest are walk-ins of other classes.
 */
export function applicants(c: CompanyState, now = 0): Applicant[] {
  const dept = deptAt(c, now);
  const no = dept?.started ?? 0;
  const rng = createRng(c.seed, `sv-applicants:${no}`);
  const byClass = new Map<ClassId, string[]>();
  for (const [card, n] of Object.entries(c.album ?? {})) {
    if (!(n >= 1)) continue;
    const cls = appearanceClass(card);
    if (!cls || !APPEARANCES[cls].includes(card)) continue;
    byClass.set(cls, [...(byClass.get(cls) ?? []), card]);
  }
  const classes = [...byClass.keys()].sort();
  for (let i = classes.length - 1; i > 0; i--) { const j = Math.floor(rng.nextFloat() * (i + 1)); [classes[i], classes[j]] = [classes[j]!, classes[i]!]; }
  const out: Applicant[] = [];
  const make = (card: string, cls: ClassId): Applicant => {
    const rec = dept?.agents[card];
    return { card, cls, name: agentName(card, cls), look: card, copies: c.album?.[card] ?? 0, seniority: seniorityLevel(rec?.days ?? 0), days: rec?.days ?? 0, best: rec?.best ?? 0 };
  };
  for (const cls of classes.slice(0, 3)) {
    const cards = [...byClass.get(cls)!].sort();
    out.push(make(cards[Math.floor(rng.nextFloat() * cards.length)]!, cls));
  }
  const rest = CLASS_IDS.filter(k => !out.some(a => a.cls === k));
  while (out.length < 3 && rest.length) {
    const cls = rest.splice(Math.floor(rng.nextFloat() * rest.length), 1)[0]!;
    const look = pickAppearance(cls, `${c.seed}:sv-walkin:${no}:${cls}`);
    out.push(make(look, cls));
  }
  return out;
}

/** The contractor's stats, battle mods, after-fight heal % and petty-cash bonus %, from the build. */
export type BuildView = Pick<SiteVisitState, 'agent' | 'level' | 'owned' | 'revive' | 'seniority'> & { buffs?: Buff[] };
export function agentStats(v: BuildView, opts: { noDepts?: boolean } = {}): { stats: Stats; mods: BattleMods; heal: number; gold: number; depts: Partial<Record<Dept, number>> } {
  const cls = v.agent.cls;
  const spec = CLASSES[cls];
  const hpScale = VISIT.heroBase * RAID.heroHpMult * RAID.sizeMult[1]!, hitScale = VISIT.heroBase * Math.sqrt(RAID.sizeMult[1]!);
  const lvl = 1 + VISIT.levelGrowthPct / 100 * (v.level - 1), sen = 1 + VISIT.seniorityPct / 100 * v.seniority;
  const s = { ...spec.base };
  const [kitHp, kitHit] = VISIT.classKit[cls];
  for (const k of ['hp', 'def', 'res'] as const) s[k] *= hpScale * lvl * sen * (k === 'hp' ? kitHp : 1);
  for (const k of ['atk', 'mag'] as const) s[k] *= hitScale * lvl * sen * kitHit;
  const pct: Partial<Record<keyof Stats, number>> = {};
  const mods: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: v.revive ? 1 : 0, reviveHpPct: 40, skills: [], skillPower: 1 };
  let heal = 0, gold = 0;
  const depts: Partial<Record<Dept, number>> = {};
  // v2 P6 event buffs on the stats: % attack and magic, defence and resistance, speed, max HP; departments one higher; an active suspended.
  const buffs = (v.buffs ?? []).filter(b => STAT_BUFFS.includes(b.k));
  const sum = (k: BuffKind) => buffs.filter(b => b.k === k).reduce((t, b) => t + b.v, 0);
  const suspended = sum('suspend') > 0 ? Object.keys(v.owned).find(id => visitCard(id)?.active) : undefined;
  for (const [id, n] of Object.entries(v.owned)) {
    const card = visitCard(id);
    if (!card) continue;
    if (card.active && id === suspended) continue;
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
  // Departments: two actives of one department +10% skill damage, three +25%.
  const deptUp = sum('dept');
  if (!opts.noDepts) for (const n0 of Object.values(depts)) { const n = n0! + (n0! >= 1 ? deptUp : 0); mods.skillPower! += n >= 3 ? 0.25 : n >= 2 ? 0.1 : 0; }
  for (const [k, keys] of [['atk', ['atk', 'mag']], ['def', ['def', 'res']], ['spd', ['spd']], ['hp', ['hp']]] as const) { const x = sum(k); if (x) for (const key of keys) pct[key] = (pct[key] ?? 0) + x; }
  for (const [k, value] of Object.entries(pct)) s[k as keyof Stats] *= 1 + value! / 100;
  s.crit = Math.min(100, s.crit); s.dodge = Math.min(60, s.dodge);
  return { stats: s, mods, heal, gold, depts };
}
export const maxHpOf = (v: BuildView) => Math.round(agentStats(v).stats.hp);
export const xpNeed = (level: number) => VISIT.xpBase + VISIT.xpStep * (level - 1);
export const activeCount = (owned: Record<string, number>) => Object.keys(owned).filter(id => visitCard(id)?.active).length;
/** The department line: "Facilities ×2: +10% skills". */
export function deptBonus(owned: Record<string, number>): { dept: Dept; n: number; pct: number }[] {
  const d: Partial<Record<Dept, number>> = {};
  for (const id of Object.keys(owned)) { const dept = visitCard(id)?.dept; if (dept) d[dept] = (d[dept] ?? 0) + 1; }
  return (Object.entries(d) as [Dept, number][]).filter(([, n]) => n >= 2).map(([dept, n]) => ({ dept, n, pct: n >= 3 ? 25 : 10 }));
}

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
// Doc 57: Site Visit chapters keep the six original themes, so a visit in progress and its Lords are unchanged.
const chapterTheme = (chapter: number, offset = 0): ThemeId => ORIGINAL_THEME_IDS[(Math.max(1, chapter) - 1 + offset) % ORIGINAL_THEME_IDS.length]!;
/** v1's theme for a chapter and its Lord on `day` (a v1 save's day-30 boss still draws as its theme Lord). */
export const visitTheme = (v: Pick<SiteVisitState, 'chapter'>) => chapterTheme(v.chapter);
export const lordTheme = (v: Pick<SiteVisitState, 'chapter'>, day: number) => chapterTheme(v.chapter, Math.max(0, Math.floor(day / VISIT.bossDay) - 1));
/** v2: the visit's rival (the chapter is the rival, docs/58 §3.2). */
export const visitRival = (v: Pick<SiteVisitState, 'chapter'>) => rivalOf(v.chapter);
/** The rival's numbers: its leaning over the v1 tuning (docs/58 §3.1). */
export function tuneOf(chapter: number) {
  const t = rivalOf(chapter).tune;
  return { enemyHp: t.enemyHp ?? VISIT.enemyHp, enemyHit: t.enemyHit ?? VISIT.enemyHit, dayGrowth: t.dayGrowth ?? VISIT.dayGrowth,
    elite: t.elite ?? VISIT.elite, boss: t.boss ?? VISIT.boss, ambush: t.ambush ?? VISIT.ambush };
}

// ---------------------------------------------------------------- starting
export interface StartOptions { chapter?: number }
/** Why a visit can't start right now (null: it can). */
export function startBlock(c: CompanyState): string | null {
  if (!siteVisitsOpen(c)) return 'Competitor Analysis opens after 3 wins in Dungeon 4.';
  if (c.siteVisit) return 'A Site Visit is already in progress.';
  if (c.raid) return 'Finish the raid in progress first.';
  return null;
}
/** Hire applicant `index` (of `applicants`) and send them on a Site Visit. */
export function startVisit(c: CompanyState, index: number, now: number, opts: StartOptions = {}): CompanyState {
  const block = startBlock(c); if (block) fail(block);
  const a = applicants(c, now)[index] ?? fail('No applicant in that spot.');
  return beginVisit(c, a, now, opts);
}
/** Start a visit for a given contractor (the simulator and tests pick the class directly). */
export function beginVisit(c: CompanyState, agent: Agent, now: number, opts: StartOptions = {}): CompanyState {
  const dept = deptAt(c, now) ?? { vouchers: 0, nextAt: null, started: 0, filed: 0, chapters: 1, best: {}, agents: {}, intel: 0 };
  const chapter = Math.max(1, Math.min(dept.chapters, CHAPTERS, Math.floor(opts.chapter ?? dept.chapters)));
  const no = dept.started;
  const seed = `sv${createRng(c.seed, `sv-visit:${no}`).nextUint32().toString(36)}`;
  const seniority = seniorityLevel(dept.agents[agent.card]?.days ?? 0);
  const base: SiteVisitState = {
    seed, no, agent: { card: agent.card, cls: agent.cls, name: agent.name, look: agent.look }, chapter, seniority,
    day: 1, stage: 'morning', hp: 0, level: 1, xp: 0, owned: {}, revive: false, rerolls: VISIT.rerolls, redTape: VISIT.redTapeStart, cash: 0,
    kinds: [], picks: [], offerN: 0, notes: [],
    tally: { fights: 0, kills: 0, elites: 0, fixedElites: 0, bosses: 0, picks: 0, re: 0, ambushes: 0 },
  };
  base.hp = maxHpOf(base);
  if (nemesisDue(c.nemesis?.met, dept.nemesisSeen, chapter)) base.nemesis = true;
  return { ...c, siteVisit: base, siteVisits: { ...dept, started: no + 1 } };
}

// ---------------------------------------------------------------- the day
const visitOf = (c: CompanyState, stage?: Stage | Stage[]): SiteVisitState => {
  const v = c.siteVisit ?? fail('No Site Visit in progress.');
  if (stage && !(Array.isArray(stage) ? stage : [stage]).includes(v.stage)) fail(`The visit is not waiting for that (${v.stage}).`);
  return v;
};
const put = (c: CompanyState, v: SiteVisitState): CompanyState => ({ ...c, siteVisit: v });
const dayRng = (v: SiteVisitState): SeededRng => createRng(v.seed, `sv-day:${v.day}`);
const note = (v: SiteVisitState, s: string, post = false) => { v.notes = [...v.notes, { d: v.day, s, ...(post ? { post: true } : {}) }].slice(-6); };

/** Morning: walk into the next room and roll the d20 (a fixed day rolls nothing). */
export function rollDay(c: CompanyState): CompanyState {
  const v = clone(visitOf(c, 'morning'));
  const face = 1 + Math.floor(dayRng(v).nextFloat() * 20);
  delete v.face2;
  if (!todayFixed(v, v.day)) {
    v.face = face;
    // A Next-Day Delivery or the Time Clock: a second die, from its own stream; you keep either.
    if (useBuff(v, 'double')) v.face2 = 1 + Math.floor(createRng(v.seed, `sv-day2:${v.day}`).nextFloat() * 20);
  } else delete v.face;
  v.stage = 'roll';
  return put(c, v);
}
/** The Red Tape choices on today's face: what −1 and +1 would make it (only the faces that exist). */
export function nudgeOptions(v: SiteVisitState): { nudge: -1 | 0 | 1; face: number; kind: RolledKind; quiet: boolean }[] {
  if (v.face === undefined) return [];
  return ([-1, 0, 1] as const).filter(n => v.face! + n >= 1 && v.face! + n <= 20).map(n => ({ nudge: n, face: v.face! + n, ...faceKind(v.face! + n, v.day) }));
}

const scaleAt = (v: SiteVisitState, day: number) => tuneOf(v.chapter).dayGrowth ** (day - 1) * VISIT.chapterStep ** (v.chapter - 1);
const tierAt = (v: SiteVisitState, day: number) => Math.min(FOE_POOLS.length - 1, Math.floor((day - 1) / TIER_DAYS) + Math.floor((v.chapter - 1) / VISIT.tierEveryChapters));
const pickType = (rng: SeededRng, tier: number): MonsterId => { const pool = FOE_POOLS[Math.max(0, Math.min(FOE_POOLS.length - 1, tier))]!; return pool[Math.floor(rng.nextFloat() * pool.length)]!; };
/** A FoeSpec as a battle Combatant (the doc's formula: monster base × crewStatMult × the day's scale). */
export function foeCombatant(f: FoeSpec, i: number): Combatant {
  const spec = MONSTERS[f.type];
  const s = { ...spec.base };
  for (const k of ['hp', 'def', 'res'] as const) s[k] *= TUNING.crewStatMult * f.scale * (k === 'hp' ? f.hp : 1);
  for (const k of ['atk', 'mag'] as const) s[k] *= TUNING.crewStatMult * f.scale * f.hit;
  // A Nemesis member fights as its class: its role, attack and special, on the stat block it was given.
  const as = f.cls ? CLASSES[f.cls] : spec;
  if (f.cls && as.attack === 'magic' && s.mag < s.atk) [s.atk, s.mag] = [s.mag, s.atk];
  if (f.cls && as.attack === 'physical' && s.atk < s.mag) [s.atk, s.mag] = [s.mag, s.atk];
  // hpPct 0: on the floor at the start (a CEO's fallen aide, for a Precedent to raise); otherwise at least 1 HP.
  const hp = f.hpNow !== undefined ? Math.max(0, Math.min(Math.round(s.hp), Math.round(f.hpNow))) : f.hpPct === 0 ? 0 : Math.max(1, Math.round(s.hp * Math.min(100, f.hpPct ?? 100) / 100));
  return { id: `e${i}`, side: 'enemy', name: f.name ?? f.type, kind: f.cls ?? f.art ?? f.type, slot: i, role: as.role, attack: as.attack, special: f.special ?? as.special, taunt: as.taunt,
    targetsBack: as.targetsBack, stats: s, hp, ...(f.boss ? { boss: true } : {}), ...(f.look ? { look: f.look } : {}), ...(f.hoard ? { hoardPct: f.hoard } : {}) };
}
/**
 * The contractor as a battle Combatant. v2: a CEO's boardroom rule (docs/58 §8.3) acts here, on the contractor's side of
 * the fight, as plain stat and BattleMods changes (no Workplace Incidents: see `BOARDROOM_INCIDENTS`).
 */
export function agentCombatant(v: BuildView, hp: number, rule?: RuleId, phase = 1, statuses?: StatusId[], ot = 0): { me: Combatant; mods: BattleMods; heal: number; gold: number } {
  const built = agentStats(v, { noDepts: rule === 'no_departments' });
  const cls = v.agent.cls, spec = CLASSES[cls];
  const stats = { ...built.stats }, mods = { ...built.mods, skills: [...(built.mods.skills ?? [])] };
  if (rule === 'lights_off' && phase === 1) stats.crit = 0;
  if (rule === 'objection') mods.skillPower = (mods.skillPower ?? 1) * BOARDROOM.objectionSkill;
  if (rule === 'rollback' && phase === 1) mods.skills = mods.skills.slice(1);
  if (rule === 'please_hold') stats.spd *= BOARDROOM.holdSpeed;
  if (rule === 'due_diligence') { stats.atk *= BOARDROOM.diligenceHit; stats.mag *= BOARDROOM.diligenceHit; }
  if (ot > 0) { const m = SUDDEN.stepPct / 100 + 1; stats.atk *= m ** ot; stats.mag *= m ** ot; mods.lifesteal = 0; mods.shieldStart = 0; }
  const me: Combatant = { id: 'c', side: 'crew', name: v.agent.name, kind: cls, slot: 0, role: spec.role, attack: spec.attack,
    special: ot > 0 ? swing(VISIT.soloSpecial[cls] ?? spec.special) : VISIT.soloSpecial[cls] ?? spec.special, taunt: spec.taunt, targetsBack: spec.targetsBack, stats, hp, resist: CLASS_RESIST[cls], look: v.agent.look,
    ...(statuses?.length ? { statuses } : {}) };
  return { me, mods, heal: built.heal, gold: built.gold };
}
/** The boardroom rules' numbers (docs/58 §8.3; drafts tuned on the real engine). Slagworks' Rollback restores 10% at phase 2. */
export const BOARDROOM = { objectionSkill: 0.8, holdSpeed: 0.85, diligenceHit: 0.9, serviceCharge: 5, rollbackHpPct: 60, hoardPct: 30, phaseAt: 50 } as const;
/**
 * docs/58 §16 risk 2, checked: `fireIncident` is written for the crew-vs-party side order (crew = your monsters,
 * enemy = the heroes). On a Site Visit the contractor is the crew side, so Audit would stun the CEO, Team-building
 * would heal the CEO's side and the copy would speak of "your monsters". Workplace Incidents therefore stay off in the
 * boardroom: Ossuary & Quill and Infernal Holdings use the mode-side rules above instead.
 */
export const BOARDROOM_INCIDENTS = false;
/**
 * Tommy's playtest: sudden death for elite and CEO fights, mode-side (the battle engine is unchanged). When a fight
 * reaches the engine's action cap with both sides standing (its stalemate), the mode plays another round from the HP
 * both sides have left, everyone hitting 25% harder than the round before (compounding), until one side falls.
 */
export const SUDDEN = { stepPct: 25, maxRounds: 10 } as const;
/**
 * In sudden death nobody braces or patches up: specials that shield or heal swing instead (rage), and lifesteal and
 * start shields stop, on both sides. Otherwise the sturdiest side simply outlasts the clock again.
 */
export const SUSTAIN_SPECIALS: readonly string[] = ['shield_self', 'self_heal', 'heal_ally', 'regrow', 'drain', 'cleanse', 'raise', 'hoard'];
const swing = (special: string) => (SUSTAIN_SPECIALS.includes(special) ? 'rage' : special);
const battleCache = new WeakMap<object, BattleResult>();
/** Replay a fight from its inputs: the same seed, contractor and foes give the same BattleResult, event for event. */
export function fightResult(v: Pick<SiteVisitState, 'seed' | 'agent' | 'seniority'>, day: number, fight: Fight): BattleResult {
  const hit = battleCache.get(fight);
  if (hit) return hit;
  const phase = fight.phase ?? 1;
  const ot = fight.ot ?? 0;
  const { me, mods } = agentCombatant({ agent: v.agent, seniority: v.seniority, level: fight.hero.level, owned: fight.hero.owned, revive: fight.hero.revive, ...(fight.hero.buffs ? { buffs: fight.hero.buffs } : {}) }, fight.hero.hp, fight.rule, phase, fight.hero.statuses, ot);
  // A sudden-death round keeps the engine's own Overtime from its first action (it began at action 60 of the first round).
  const res = simulateBattle({ crew: [me], enemies: fight.foes.map(foeCombatant), seed: `${v.seed}:d${day}${phase > 1 ? `:p${phase}` : ''}${ot ? `:o${ot}` : ''}`, mods: ot ? { ...mods, overtimeFrom: 0 } : mods });
  battleCache.set(fight, res);
  return res;
}
/** Today's fight, for the screen to play (null when today had none). A CEO's phases follow in `dayBattles`. */
export const dayBattle = (v: SiteVisitState): BattleResult | null => (v.last?.fight ? fightResult(v, v.last.day, v.last.fight) : null);
/** Every fight of today in order: one, or the CEO's phases. */
export const dayFights = (v: SiteVisitState): Fight[] => (v.last?.fight ? [v.last.fight, ...(v.last.phases ?? [])] : []);
export const dayBattles = (v: SiteVisitState): BattleResult[] => dayFights(v).map(f => fightResult(v, v.last!.day, f));
/**
 * DoTs still on the contractor when a phase ends (carried into the next phase). A BattleResult has no status snapshot,
 * so this reads the events: a burn, poison or bleed counts when it was applied or ticked on the contractor during their
 * last turn (since their second-to-last action). Deterministic; the engine re-applies it as a carried-in status.
 */
export function carriedStatuses(res: BattleResult): StatusId[] {
  const acts: number[] = [];
  res.events.forEach((e, i) => { if (e.kind === 'action' && e.actor === 'c') acts.push(i); });
  const from = acts.length >= 2 ? acts[acts.length - 2]! : -1;
  const out = new Set<StatusId>();
  for (const e of res.events.slice(from + 1)) if (e.target === 'c' && (e.kind === 'damage' || e.kind === 'status') && (e.special === 'burn' || e.special === 'poison' || e.special === 'bleed')) out.add(e.special);
  return (['burn', 'poison', 'bleed'] as const).filter(k => out.has(k));
}

function healPct(v: SiteVisitState, pct: number): number {
  const max = maxHpOf(v), before = v.hp;
  v.hp = Math.min(max, v.hp + Math.round(max * pct / 100));
  return v.hp - before;
}
/** XP in; every promotion: +7% stats (the new HP added), a 15% heal and a pick owed. */
function gainXp(v: SiteVisitState, xp: number): number {
  v.xp += Math.round(xp);
  let levels = 0;
  for (;;) {
    const need = xpNeed(v.level);
    if (v.xp < need) break;
    v.xp -= need;
    const before = maxHpOf(v);
    v.level += 1; levels += 1;
    v.hp += maxHpOf(v) - before;
    healPct(v, VISIT.levelHealPct);
    v.picks.push('level');
    note(v, LINES.level(v.agent.name, v.level), true);
  }
  return levels;
}
/** A named elite (a rival's, a roaming ambush): its roster monster at the stat budget of the v1 pick it replaces. */
function eliteFoe(v: SiteVisitState, e: EliteSpec, mult: { hp: number; hit: number }, sc: number, tier: number): FoeSpec {
  const b = budget(e.type, FOE_POOLS[Math.max(0, Math.min(FOE_POOLS.length - 1, tier + 1))]!);
  return { type: e.type, scale: sc, hp: round3(mult.hp * b.hp), hit: round3(mult.hit * b.hit), role: 'elite', boss: true, name: e.name, special: e.special, trait: e.trait };
}
const round3 = (x: number) => Math.round(x * 1000) / 1000;
/** The Nemesis party (docs/58 §8.4): its three heroes, each on a third of an elite fight's stat budget, fighting as their class. */
function nemesisFoes(c: CompanyState, sc: number, tier: number): FoeSpec[] {
  const pool = FOE_POOLS[Math.max(0, Math.min(FOE_POOLS.length - 1, tier + 1))]!;
  const b = budget(NEMESIS_STATS, pool);
  return nemesisIdentity(c.seed).members.map((m, i): FoeSpec => ({ type: NEMESIS_STATS, scale: sc, hp: round3(VISIT.nemesisHp * b.hp), hit: round3(VISIT.nemesisHit * b.hit), role: 'elite',
    ...(i === 0 ? { boss: true } : {}), name: m.name, cls: m.classId, look: pickAppearance(m.classId, m.key) }));
}
/** The stat block a Nemesis member fights on (its class decides how it fights). */
const NEMESIS_STATS: MonsterId = 'orc_union_rep';
/** The CEO's two phases (docs/58 §8.3): phase 1 is the top half of the CEO's HP with its aide(s); phase 2 the rest. */
function ceoPhases(v: SiteVisitState, sc: number, tier: number, day: number, rng: SeededRng): FoeSpec[][] {
  const r = visitRival(v), ceo = r.ceo, t = tuneOf(v.chapter);
  // The v1 Lord's stat block on this day is the CEO's budget, so the campaign keeps doc 54's wall at every chapter.
  const top = FOE_POOLS[FOE_POOLS.length - 1]!;
  const ref = top[Math.max(0, Math.floor(day / VISIT.bossDay) - 1) % top.length]!;
  const b = budget(ceo.stats, [ref]);
  const acting = day > VISIT.bossDay ? 1 + ACTING.statPct / 100 : 1;
  const hp = round3(t.boss.hp * b.hp * acting), hit = round3(t.boss.hit * b.hit * acting);
  const at = BOARDROOM.phaseAt / 100;
  const name = day > VISIT.bossDay ? `${ceo.name}, ${ACTING.title}` : ceo.name;
  const phase = (k: 0 | 1) => (day > VISIT.bossDay ? ceo.phases[1 - k]! : ceo.phases[k]!); // the Acting CEO opens with phase 2's special
  const special = (k: 0 | 1) => phase(k).special;
  const boss = (k: 0 | 1): FoeSpec => ({ type: ceo.stats, ...(ceo.art !== ceo.stats ? { art: ceo.art } : {}), scale: sc, hit, role: 'lord', boss: true, name, special: special(k),
    ...(special(k) === 'hoard' ? { hoard: BOARDROOM.hoardPct } : {}),
    ...(k === 0 ? { hp: round3(hp * (1 - at)), share: round3(1 - at), under: at } : { hp, hpPct: ceo.rule.id === 'rollback' ? BOARDROOM.rollbackHpPct : BOARDROOM.phaseAt }) });
  const aide = (type: MonsterId, mult: number): FoeSpec => ({ type, scale: sc, hp: mult, hit: mult, role: 'aide' });
  const aides = ceo.aides?.length ? ceo.aides.map(type => aide(type, VISIT.delegateAide)) : [{ ...aide(pickType(rng, tier), 0.8), ...(ceo.aide ? { type: ceo.aide } : {}) }];
  const one: FoeSpec[] = [boss(0), ...aides];
  // Phase 2 is the CEO alone, except: Undertow's aide comes back once (half HP); a CEO who raises fights beside his fallen aide.
  const two: FoeSpec[] = [boss(1), ...(ceo.rule.id === 'aide_returns' ? aides.map(a => ({ ...a, hpPct: BOARDROOM.phaseAt })) : special(1) === 'raise' ? aides.slice(0, 1).map(a => ({ ...a, hpPct: 0 })) : [])];
  return [one, two];
}
function foesFor(c: CompanyState, v: SiteVisitState, kind: DayKind, rng: SeededRng): FoeSpec[] {
  const day = v.day, sc = scaleAt(v, day), tier = tierAt(v, day), t = tuneOf(v.chapter);
  const spec = (type: MonsterId, hp: number, hit: number, role: FoeSpec['role'], boss = false): FoeSpec => ({ type, scale: sc, hp, hit, role, ...(boss ? { boss: true } : {}) });
  if (kind === 'enemy') {
    const count = Math.min(3, (day <= 5 ? 1 : day <= 14 ? 1 + Math.floor(rng.nextFloat() * 2) : 2 + Math.floor(rng.nextFloat() * 2)) + useBuff(v, 'foes'));
    return Array.from({ length: count }, () => spec(pickType(rng, rng.nextFloat() < 0.25 ? tier + 1 : tier), t.enemyHp * (count > 1 ? 0.75 : 1), t.enemyHit * (count > 1 ? 0.8 : 1), 'foe'));
  }
  if (kind === 'ambush') {
    const e = AMBUSH_ELITES[Math.floor(rng.nextFloat() * AMBUSH_ELITES.length)]!;
    return [eliteFoe(v, e, t.ambush, sc, tier)];
  }
  if (kind === 'elite') {
    if (cycleDay(day) === 20 && v.nemesis && !v.tally.nemesis) return nemesisFoes(c, sc, tier);
    const e = visitRival(v).elites[cycleDay(day) === 10 ? 0 : 1];
    return [eliteFoe(v, e, t.elite, sc, tier), spec(pickType(rng, tier), 0.7, 0.8, 'aide')];
  }
  return ceoPhases(v, sc, tier, day, rng)[0]!;
}
/** One fight through the real battle engine; false when the contractor is sent home. */
function runFight(v: SiteVisitState, foes: FoeSpec[], opts: { rule?: RuleId; phase?: number; statuses?: StatusId[]; ot?: number } = {}): { f: Fight; res: BattleResult; won: boolean } {
  const statBuffs = (v.buffs ?? []).filter(b => STAT_BUFFS.includes(b.k)).map(b => ({ k: b.k, v: b.v }));
  const hero: HeroSnap = { hp: v.hp, level: v.level, owned: { ...v.owned }, revive: v.revive, xp: v.xp, ...(opts.statuses?.length ? { statuses: opts.statuses } : {}), ...(statBuffs.length ? { buffs: statBuffs } : {}) };
  const f: Fight = { foes, hero, won: false, ...(opts.rule ? { rule: opts.rule } : {}), ...(opts.phase && opts.phase > 1 ? { phase: opts.phase } : {}), ...(opts.ot ? { ot: opts.ot } : {}) };
  const res = fightResult(v, v.day, f);
  const later = (opts.phase && opts.phase > 1) || opts.ot;
  v.tally.fights += later ? 0 : 1;
  // Buffs that last some fights (an espresso) count this one.
  if (v.buffs?.some(b => b.fights !== undefined) && !later) { for (const b of v.buffs) if (b.fights !== undefined) b.fights -= 1; v.buffs = v.buffs.filter(b => b.fights === undefined || b.fights > 0); if (!v.buffs.length) delete v.buffs; }
  if (res.revivesUsed) v.revive = false;
  v.hp = Math.max(0, res.finalHp.c ?? 0);
  f.won = res.winner === 'crew' && v.hp > 0;
  // A CEO's phase-1 bar going down is the phase change, not a knockout.
  // Knockouts this round (a fighter already down when it began is not one; a CEO's phase-1 bar going down is the phase change).
  const start = res.events[0]?.hp ?? [];
  v.tally.kills += res.units.filter((u, i) => u.side === 'enemy' && (res.finalHp[u.id] ?? 0) <= 0 && (start[i] ?? 1) > 0 && !(foes[i - 1]?.under)).length;
  return { f, res, won: f.won };
}
/** A fight played to its end: rounds of sudden death after a stalemate at the engine's cap (elites, ambushes, CEOs). */
function runOut(v: SiteVisitState, foes: FoeSpec[], opts: { rule?: RuleId; phase?: number; statuses?: StatusId[] } = {}): { fights: Fight[]; all: BattleResult[]; last: BattleResult; won: boolean } {
  const fights: Fight[] = [], all: BattleResult[] = [];
  let r = runFight(v, foes, opts);
  fights.push(r.f); all.push(r.res);
  for (let ot = 1; r.res.retreat && v.hp > 0 && ot <= SUDDEN.maxRounds; ot++) {
    const m = 1 + SUDDEN.stepPct / 100;
    const next = r.f.foes.map((f, i): FoeSpec => {
      const own = foes[i]!.special ?? (foes[i]!.cls ? CLASSES[foes[i]!.cls!].special : MONSTERS[foes[i]!.type].special);
      const { hoard: _h, ...rest } = f;
      return { ...rest, special: swing(own), hit: round3((foes[i]!.hit) * m ** ot), hpNow: Math.max(0, r.res.finalHp[`e${i}`] ?? 0) };
    });
    r = runFight(v, next, { ...opts, statuses: carriedStatuses(r.res), ot });
    fights.push(r.f); all.push(r.res);
  }
  return { fights, all, last: r.res, won: r.won };
}
function fight(c: CompanyState, v: SiteVisitState, kind: DayKind, rng: SeededRng, log: DayLog): boolean {
  const day = v.day;
  if (kind === 'boss') {
    const rule = visitRival(v).ceo.rule.id;
    const [one, two] = ceoPhases(v, scaleAt(v, day), tierAt(v, day), day, rng);
    const p1 = runOut(v, one!, { rule, phase: 1 });
    log.fight = p1.fights[0]; log.phases = p1.fights.slice(1);
    for (const res of p1.all) charge(v, rule, res, log);
    if (!p1.won) { if (!log.phases.length) delete log.phases; return false; }
    const p2 = runOut(v, two!, { rule, phase: 2, statuses: carriedStatuses(p1.last) });
    log.phases = [...log.phases, ...p2.fights];
    for (const res of p2.all) charge(v, rule, res, log);
    if (!p2.won) return false;
  } else {
    const foes = foesFor(c, v, kind, rng);
    // Event buffs on the next elite (Billable Hours, Coffee With the Competition, the Disciplinary) and the next fight (a Rate 1 survey).
    if (kind === 'elite' || kind === 'ambush') {
      const hp = useBuff(v, 'eliteHp'), hit = useBuff(v, 'eliteHit');
      if (hp || hit) foes[0] = { ...foes[0]!, hp: round3(foes[0]!.hp * (1 + hp / 100)), hit: round3(foes[0]!.hit * (1 + hit / 100)) };
    }
    const angry = useBuff(v, 'foeHit');
    if (angry) for (let i = 0; i < foes.length; i++) foes[i] = { ...foes[i]!, hit: round3(foes[i]!.hit * (1 + angry / 100)) };
    const r = kind === 'enemy' ? (() => { const x = runFight(v, foes); return { fights: [x.f], won: x.won }; })() : runOut(v, foes);
    log.fight = r.fights[0];
    if (r.fights.length > 1) log.phases = r.fights.slice(1);
    if (kind === 'elite' && foes[0]?.cls) v.tally.nemesis = 1;
    if (!r.won) return false;
  }
  const built = agentStats(v);
  // Petty cash per member of staff beaten: a CEO counts once (its phase-1 bar is not a knockout), a returning aide once.
  const foes = [...(log.fight?.foes ?? []), ...(log.phases ?? []).filter(p => !p.ot && p.phase === 2).flatMap(p => p.foes.filter(f => f.role === 'lord'))].filter(f => !f.under);
  const cash = Math.round(foes.length * VISIT.cashPerFoe * (1 + built.gold / 100));
  v.cash += cash; log.cash = (log.cash ?? 0) + cash;
  if (built.heal) log.heal = healPct(v, built.heal);
  return true;
}
/** Gildmaw's service charge: petty cash per hit the contractor takes in the boardroom. */
function charge(v: SiteVisitState, rule: RuleId, res: BattleResult, log: DayLog) {
  if (rule !== 'margin_call') return;
  const hits = res.events.filter(e => e.kind === 'damage' && e.target === 'c' && (e.amount ?? 0) > 0).length;
  const paid = Math.min(v.cash, hits * BOARDROOM.serviceCharge);
  v.cash -= paid; log.charged = (log.charged ?? 0) + paid;
}

/** A day an event fixed (The Lift, Transferring You Now), read as fixed: no roll. */
export const todayFixed = (v: Pick<SiteVisitState, 'forced'>, day: number): DayKind | null => fixedKind(day) ?? (v.forced?.day === day ? v.forced.kind : null);
/** The kind a future day will read as, when the track may show it (a Water Cooler, a Printer Prophecy): the die is drawn per day. */
export function previewKind(v: Pick<SiteVisitState, 'seed' | 'forced' | 'reveal'>, day: number): DayKind | null {
  const fixed = todayFixed(v, day);
  if (fixed) return fixed;
  if (!v.reveal || day > v.reveal) return null;
  return faceKind(1 + Math.floor(createRng(v.seed, `sv-day:${day}`).nextFloat() * 20), day).kind;
}
/** Take one use of the first buff of kind `k` with uses left (0 when none). */
function useBuff(v: SiteVisitState, k: BuffKind): number {
  const b = v.buffs?.find(x => x.k === k && (x.uses ?? 0) > 0);
  if (!b) return 0;
  b.uses! -= 1;
  v.buffs = v.buffs!.filter(x => !(x.uses !== undefined && x.uses <= 0 && x.until === undefined && x.fights === undefined));
  if (!v.buffs.length) delete v.buffs;
  return b.v;
}
const hasBuff = (v: SiteVisitState, k: BuffKind) => !!v.buffs?.some(b => b.k === k);
/** Break Rooms heal this many % more (or less): event buffs and a Field Kit mug. */
function restBonus(v: SiteVisitState): number {
  let pct = (v.buffs ?? []).filter(b => b.k === 'rest').reduce((t, b) => t + b.v, 0);
  for (const [id, n] of Object.entries(v.owned)) for (const p of visitCard(id)?.passive ?? []) if (p.t === 'rest') pct += p.pct * n;
  return pct;
}

/**
 * Resolve today: `nudge` spends a Red Tape token to move the die by one (only on a rolled day, only with a token);
 * `second` keeps a Next-Day Delivery's second face. A Bullseye (the face is the day's own number) stops at the door.
 */
export function resolveDay(c: CompanyState, nudge: -1 | 0 | 1 = 0, second = false): CompanyState {
  const v = clone(visitOf(c, 'roll'));
  const rng = dayRng(v);
  rng.nextFloat(); // the face (drawn by rollDay)
  const log: DayLog = { day: v.day, kind: 'start' };
  let kind: DayKind;
  const fixed = todayFixed(v, v.day);
  if (fixed) { kind = fixed; if (nudge || second) fail('Red Tape bends a rolled day only.'); }
  else {
    if (second && v.face2 === undefined) fail('There is no second roll today.');
    const rolled = (second ? v.face2 : v.face) ?? fail('No roll to resolve.');
    if (nudge) { if (v.redTape < 1) fail('No Red Tape left.'); if (rolled + nudge < 1 || rolled + nudge > 20) fail('The die only goes from 1 to 20.'); v.redTape -= 1; v.tally.redTape = (v.tally.redTape ?? 0) + 1; }
    const face = rolled + nudge;
    const read = faceKind(face, v.day);
    kind = read.kind;
    Object.assign(log, { rolled, face, ...(nudge ? { nudge } : {}), ...(read.quiet ? { quiet: true } : {}), ...(v.face2 !== undefined ? { face2: v.face2, ...(second ? { second: true } : {}) } : {}) });
    // docs/58 §4.3: the die showing the day's own number opens a hidden door (days 2–20).
    if (rolled === v.day && v.day <= VISIT.bullseyeUntil) log.bullseye = true;
    // Event buffs that re-read a fight face: the Office Party (no fights), an Out-of-Office or a Sluice Gate (the next one).
    if ((kind === 'enemy' || kind === 'ambush') && hasBuff(v, 'noFights')) kind = 'shrine';
    else if (kind === 'enemy' && useBuff(v, 'skipFight')) kind = 'shrine';
  }
  if (v.forced?.day === v.day) delete v.forced;
  log.kind = kind;
  v.kinds[v.day - 1] = kind;
  delete v.face; delete v.face2;
  v.last = log;
  // A Helpdesk Ticket logged five days ago pays its pick today.
  if (v.later?.includes(v.day)) { v.later = v.later.filter(d => d !== v.day); if (!v.later.length) delete v.later; v.picks.push('event'); note(v, 'The helpdesk ticket is resolved: one skill pick.', true); }
  if (log.bullseye) {
    v.door = { kind }; v.stage = 'door';
    note(v, `The die shows ${v.day} on day ${v.day}. A seam in the wallpaper turns out to be a door.`);
    return put(c, v);
  }
  return runKind(c, v, kind, log, rng);
}
/** A Bullseye's door (docs/58 §4.3): open it with a Keycard or one Red Tape for a secret room, or walk on. The day goes on after. */
export function openDoor(c: CompanyState, how: 'keycard' | 'redTape' | null): CompanyState {
  const v = clone(visitOf(c, 'door'));
  const kind = v.door?.kind ?? fail('No door today.');
  const log: DayLog = { ...(v.last ?? { day: v.day, kind }) };
  if (how === 'keycard') { if ((v.keycards ?? 0) < 1) fail('No Keycard.'); v.keycards! -= 1; }
  if (how === 'redTape') { if (v.redTape < 1) fail('No Red Tape left.'); v.redTape -= 1; v.tally.redTape = (v.tally.redTape ?? 0) + 1; }
  if (how) {
    const room = dealSecret(v, createRng(v.seed, `sv-secret:${v.day}`));
    v.seen = [...(v.seen ?? []), room.id];
    v.tally.secrets = (v.tally.secrets ?? 0) + 1;
    log.secret = room.id;
    note(v, `Secret room: ${room.title}. ${room.sub}`);
    v.last = log;
    applyOps(c, v, room.choices[0]!.outcomes[0]!.ops, log, createRng(v.seed, `sv-secret-ops:${v.day}`));
    note(v, `${room.choices[0]!.effect}`, true);
  } else note(v, 'Walked on. The seam closed behind you.');
  delete v.door;
  v.last = log;
  if (v.ended) { v.stage = 'over'; return put(c, v); }
  const rng = dayRng(v); rng.nextFloat();
  return runKind(c, v, kind, log, rng);
}
/** What a day of `kind` does (after the roll and any door). */
function runKind(c: CompanyState, v: SiteVisitState, kind: DayKind, log: DayLog, rng: SeededRng): CompanyState {
  const h = v.agent.name;
  switch (kind) {
    case 'start':
      note(v, LINES.start(h));
      note(v, `Brief: ${visitRival(v).story.briefing}`);
      v.picks.push('start');
      break;
    case 'enemy': case 'ambush': case 'elite': case 'boss': {
      const won = fight(c, v, kind, rng, log);
      const lead = log.fight!.foes[0]!;
      const name = lead.lord ? `the Lord` : lead.name ?? CONTENT.monsters.find(m => m.id === lead.type)?.name ?? lead.type;
      const pre = kind === 'enemy' ? null : introLine(c, v, log);
      note(v, pre ?? fill(LINES.enemy[Math.floor(createRng(v.seed, `sv-line:${v.day}`).nextFloat() * LINES.enemy.length)]!, h, name));
      if (log.phases?.length) note(v, phaseLine(v, 2), true);
      if (!won) { note(v, LINES.ko(h), true); v.ended = { home: true, day: v.day - 1 }; v.stage = 'over'; return put(c, v); }
      if (kind === 'boss') note(v, `${visitRival(v).ceo.name}: "${visitRival(v).ceo.exit}"`, true);
      if (log.charged) note(v, `The boardroom service charge: ${log.charged} petty cash.`, true);
      note(v, `Victory. ${fill(LINES.win[v.day % LINES.win.length]!, h, name.charAt(0).toUpperCase() + name.slice(1))}`, true);
      const tier = tierAt(v, v.day);
      if (kind === 'enemy') log.xp = VISIT.xpKill * log.fight!.foes.length * (1 + tier * 0.5);
      else if (kind === 'boss') log.xp = VISIT.xpBoss;
      else log.xp = VISIT.xpElite;
      const xpUp = useBuff(v, 'xp');
      if (xpUp) log.xp = Math.round(log.xp * (1 + xpUp / 100));
      log.levels = gainXp(v, log.xp);
      if (kind === 'elite') { v.tally.elites += 1; v.tally.fixedElites += 1; v.tally.re += VISIT.reElite; v.picks.push('elite'); }
      if (kind === 'ambush') { v.tally.elites += 1; v.tally.ambushes += 1; v.picks.push('elite'); }
      if (kind === 'boss') {
        v.tally.bosses += 1; v.tally.re += v.tally.bosses === 1 ? VISIT.reBoss : VISIT.reBoss2;
        log.heal = (log.heal ?? 0) + healPct(v, VISIT.bossHealPct); v.picks.push('boss');
        if (v.race && v.tally.bosses === 1) note(v, `${nemesisIdentity(c.seed).name} lost the race.`, true);
      }
      break;
    }
    case 'rest': {
      log.heal = healPct(v, VISIT.restHealPct * (1 + restBonus(v) / 100));
      note(v, `${LINES.rest(h)} HP +${log.heal}.`);
      break;
    }
    case 'treasure': case 'shrine': case 'merchant': case 'mystery': {
      if (log.quiet) note(v, LINES.quiet);
      if (kind === 'treasure' && cycleDay(v.day) === VISIT.memoDay) note(v, `The leaked memo, day ${v.day}: "${visitRival(v).story.memo}"`);
      const max = maxHpOf(v);
      const e = dealEvent(kind, v, visitRival(v).id, max, createRng(v.seed, `sv-deal:${v.day}`));
      if (kind === 'mystery') { if (e.kind === 'rare') { v.rareSeen = true; v.rarePity = 0; } else v.rarePity = (v.rarePity ?? 0) + 1; }
      if (!e.base || !(v.seen ?? []).includes(e.id)) v.seen = [...(v.seen ?? []), e.id];
      // Lost Property sometimes holds a Keycard as well (docs/58 §4.3).
      if (kind === 'treasure' && createRng(v.seed, `sv-key:${v.day}`).nextFloat() < VISIT.keycardChance) { v.keycards = (v.keycards ?? 0) + 1; log.keycard = true; note(v, 'Tucked behind it: a Keycard.'); }
      log.event = { id: e.id };
      const discount = kind === 'merchant' ? 1 - useBuff(v, 'shop') / 100 : 1;
      v.event = { id: e.id, ...(discount !== 1 ? { discount } : {}) };
      v.stage = 'event';
      note(v, `${e.rival ? `${visitRival(v).short}: ` : e.kind === 'rare' ? 'A rare event: ' : ''}${e.title}. ${e.sub}`);
      return put(c, v);
    }
  }
  return put(c, settle(v));
}

/** The event on the table now (and the choices it can take). */
export function currentEvent(v: SiteVisitState): VisitEvent | undefined { return v.event ? eventById(v.event.id) : undefined; }
/** Whether choice `i` of today's event can be taken now. */
export const eventChoiceOk = (v: SiteVisitState, i: number) => { const e = currentEvent(v); return !!e && canTake(e, i, v, maxHpOf(v), v.event?.taken, v.event?.discount); };
/** Take choice `i` of today's event: pay its cost, draw its outcome (odds on the card) and apply the outcome's ops. */
export function chooseEvent(c: CompanyState, i: number, pick = 0): CompanyState {
  const v = clone(visitOf(c, 'event'));
  const e = currentEvent(v) ?? fail('No event today.');
  if (!eventChoiceOk(v, i)) fail('That choice is not open now.');
  const ch = e.choices[i]!;
  const n = v.event!.taken?.length ?? 0;
  const rng = createRng(v.seed, n ? `sv-event:${v.day}:${n}` : `sv-event:${v.day}`);
  if (ch.cost?.cash) v.cash -= priceOf(ch, v.event!.discount);
  if (ch.cost?.redTape) { v.redTape -= ch.cost.redTape; v.tally.redTape = (v.tally.redTape ?? 0) + ch.cost.redTape; }
  const log: DayLog = { ...(v.last ?? { day: v.day, kind: 'mystery' }), event: { id: e.id, choice: i } };
  v.last = log;
  let k = 0;
  if (ch.outcomes.length > 1) {
    const bonus = ch.outcomes.some(o => o.good) ? useBuff(v, 'odds') : 0;
    k = weighted(rng, oddsOf(ch, bonus));
  }
  const out = ch.outcomes[k];
  if (out) {
    log.event!.outcome = k;
    if (ch.walk) note(v, `${ch.label}. ${ch.effect}`, true);
    else note(v, out.line ? `${ch.label}: ${out.line}` : `${ch.label}.`, true);
    if (out.line) log.event!.line = out.line;
    applyOps(c, v, out.ops, log, rng, pick);
  } else note(v, `${ch.label}. ${ch.effect}`, true);
  if (v.ended) { v.stage = 'over'; delete v.event; return put(c, v); }
  // A counter (Procurement) takes several choices until you walk past.
  if (e.multi && !ch.walk) {
    v.event = { ...v.event!, taken: [...(v.event!.taken ?? []), i] };
    if (v.picks.length) { v.stage = 'pick'; v.offer = drawOffer(v); }
    return put(c, v);
  }
  delete v.event;
  return put(c, settle(v));
}

// ---------------------------------------------------------------- the op interpreter (docs/58 §7.1)
/** The weakest passive card held (the one a trade or a sale gives up): the lowest Auto score. */
function weakestPassive(v: SiteVisitState): string | undefined {
  const list = Object.keys(v.owned).filter(id => { const k = visitCard(id); return k && !k.active && !k.hidden && !k.cls; });
  return list.sort((a, b) => autoScore(v, a) - autoScore(v, b) || a.localeCompare(b))[0];
}
function giveCopy(v: SiteVisitState, id: string): boolean {
  const card = visitCard(id);
  if (!card || (v.owned[id] ?? 0) >= card.max) return false;
  take(v, id); v.tally.picks -= 1; // a gift, not a pick
  return true;
}
function dropCopy(v: SiteVisitState, id: string) {
  const before = maxHpOf(v);
  const n = (v.owned[id] ?? 0) - 1;
  const owned = { ...v.owned }; if (n > 0) owned[id] = n; else delete owned[id];
  v.owned = owned;
  v.hp = Math.max(1, Math.min(maxHpOf(v), v.hp + maxHpOf(v) - before));
}
/** The foes an event fight brings (docs/58 §7): one or two of the rival's staff at the day's scale. */
function presetFoes(v: SiteVisitState, preset: FoePreset, rng: SeededRng): FoeSpec[] {
  const day = v.day, sc = scaleAt(v, day), tier = tierAt(v, day), t = tuneOf(v.chapter);
  const one = (type: MonsterId, hp: number, hit: number, role: FoeSpec['role'] = 'elite', name?: string): FoeSpec => ({ type, scale: sc, hp, hit, role, ...(role === 'elite' ? { boss: true } : {}), ...(name ? { name } : {}) });
  switch (preset) {
    case 'lite': { const type = pickType(rng, tier + 1); const b = budget(type, FOE_POOLS[Math.min(FOE_POOLS.length - 1, tier + 1)]!); return [one(type, round3(VISIT.eventLite.hp * b.hp), round3(VISIT.eventLite.hit * b.hit))]; }
    case 'ambush_lite': { const e = AMBUSH_ELITES[Math.floor(rng.nextFloat() * AMBUSH_ELITES.length)]!; return [{ ...eliteFoe(v, e, VISIT.eventAmbush, sc, tier) }]; }
    case 'owner': return [one(pickType(rng, tier + 1), t.enemyHp, t.enemyHit, 'foe')];
    case 'slime': return [one('slime_intern', t.enemyHp, t.enemyHit, 'foe', 'An upset Slime Intern')];
    case 'clerk': return [one('skeleton_clerk', t.enemyHp, t.enemyHit, 'foe', 'A Skeleton Clerk (objecting)')];
    case 'mimic': { const b = budget('mimic_accountant', FOE_POOLS[Math.min(FOE_POOLS.length - 1, tier + 1)]!); return [one('mimic_accountant', round3(VISIT.eventLite.hp * b.hp), round3(VISIT.eventLite.hit * b.hit), 'elite', 'The Mimic in Accounts')]; }
    case 'mirror': { const b = budget('werewolf_night_lead', FOE_POOLS[Math.min(FOE_POOLS.length - 1, tier + 1)]!); return [{ ...one('werewolf_night_lead', round3(VISIT.eventLite.hp * b.hp), round3(VISIT.eventLite.hit * b.hit), 'elite', 'The Doppelganger'), cls: v.agent.cls, look: v.agent.look }]; }
  }
}
/** Apply an outcome's ops to the visit, in order (docs/58 §7.1). `pick` is the envelope a player tapped (cosmetic). */
export function applyOps(c: CompanyState, v: SiteVisitState, ops: readonly Op[], log: DayLog, rng: SeededRng, pick = 0): void {
  for (const o of ops) {
    if (v.ended) return;
    switch (o.op) {
      case 'heal': { const pct = log.kind === 'shrine' ? o.pct * (1 + restBonus(v) / 100) : o.pct; const n = healPct(v, pct); log.heal = (log.heal ?? 0) + n; break; }
      case 'hurt': { const n = Math.max(0, Math.min(v.hp - 1, Math.round(maxHpOf(v) * o.pct / 100))); v.hp -= n; log.hurt = (log.hurt ?? 0) + n; break; }
      case 'maxHp': { for (let i = 0; i < Math.abs(Math.round(o.pct)); i++) giveCopy(v, 'pact_scar'); break; }
      case 'cash': { const n = (o.n > 0 ? o.n : Math.max(-v.cash, o.n)) || 0; v.cash += n; log.cash = (log.cash ?? 0) + n || 0; break; }
      case 'xp': log.xp = (log.xp ?? 0) + o.n; log.levels = (log.levels ?? 0) + gainXp(v, o.n); break;
      case 'intel': v.tally.intel = (v.tally.intel ?? 0) + o.n; break;
      case 'pick': v.picks.push(o.min ?? 'event'); break;
      case 'card': if (!giveCopy(v, o.id)) { v.cash += 15; log.cash = (log.cash ?? 0) + 15; } break;
      case 'copyPassive': { const list = Object.keys(v.owned).filter(id => { const k = visitCard(id); return k && !k.active && !k.hidden && !k.cls && (v.owned[id] ?? 0) < k.max; }).sort(); const id = list[Math.floor(rng.nextFloat() * list.length)]; if (id) giveCopy(v, id); break; }
      case 'levelActive': {
        const list = Object.keys(v.owned).filter(id => { const k = visitCard(id); return k?.active && (!o.dept || k.dept === o.dept) && (v.owned[id] ?? 0) < SKILL_MAX_LEVEL; }).sort();
        const id = list[Math.floor(rng.nextFloat() * list.length)];
        if (id) { v.owned = { ...v.owned, [id]: v.owned[id]! + 1 }; note(v, `${cardName(id, v.owned[id])} is now level ${v.owned[id]}.`, true); }
        else v.picks.push('event');
        break;
      }
      case 'tradePassive': case 'sellPassive': {
        const id = weakestPassive(v);
        if (!id) break;
        const rarity = visitCard(id)!.rarity;
        dropCopy(v, id);
        if (o.op === 'tradePassive') {
          const want = o.rarity === 'rare' ? 'rare' : rarity;
          const list = VISIT_CARDS.filter(k => !k.active && !k.hidden && !k.cls && k.rarity === want && k.id !== id && (v.owned[k.id] ?? 0) < k.max).map(k => k.id).sort();
          const to = list[Math.floor(rng.nextFloat() * list.length)];
          if (to) { giveCopy(v, to); note(v, `Swapped ${cardName(id)} for ${cardName(to)}.`, true); }
        }
        break;
      }
      case 'kit': {
        const list = VISIT_CARDS.filter(k => k.kit && k.rarity === o.tier && (!o.slot || k.kit === o.slot) && !v.owned[k.id]).map(k => k.id).sort();
        const id = list[Math.floor(rng.nextFloat() * list.length)];
        if (!id) { v.cash += 20; log.cash = (log.cash ?? 0) + 20; break; }
        const slot = visitCard(id)!.kit;
        for (const old of Object.keys(v.owned)) if (visitCard(old)?.kit === slot) dropCopy(v, old);
        giveCopy(v, id);
        note(v, `Field Kit: ${cardName(id)} (${slot}).`, true);
        break;
      }
      case 'redTape': v.redTape = Math.max(0, Math.min(VISIT.redTapeMax, v.redTape + o.n)); break;
      case 'reroll': v.rerolls = Math.min(VISIT.rerolls + 6, v.rerolls + o.n); break;
      case 'shred': v.shreds = (v.shreds ?? 0) + o.n; break;
      case 'keycard': v.keycards = (v.keycards ?? 0) + o.n; break;
      case 'fight': {
        const foes = presetFoes(v, o.foe, rng);
        const r = runOut(v, foes);
        log.fight = r.fights[0];
        if (r.fights.length > 1) log.phases = r.fights.slice(1);
        if (!r.won) { note(v, LINES.ko(v.agent.name), true); v.ended = { home: true, day: v.day - 1 }; return; }
        // An event's fight pays only what the event says (its win ops); the after-fight heal cards still work.
        const built = agentStats(v);
        if (built.heal) log.heal = (log.heal ?? 0) + healPct(v, built.heal);
        note(v, `Victory over ${foes[0]!.name ?? CONTENT.monsters.find(m => m.id === foes[0]!.type)?.name ?? 'the staff'}.`, true);
        applyOps(c, v, o.win, log, rng, pick);
        break;
      }
      case 'reveal': v.reveal = Math.max(v.reveal ?? 0, v.day + o.days); break;
      case 'next': { let d = v.day + 1; while (fixedKind(d)) d += 1; v.forced = { day: d, kind: o.kind }; note(v, `Day ${d} will be ${KIND_NAME_LOWER[o.kind]}.`, true); break; }
      case 'buff': {
        const b: Buff = { k: o.k, v: o.v };
        if (o.days) b.until = v.day + o.days - 1;
        if (o.fights) b.fights = o.fights;
        if (o.uses) b.uses = o.uses;
        v.buffs = [...(v.buffs ?? []), b];
        if (STAT_BUFFS.includes(o.k) && o.k === 'hp') v.hp = Math.max(1, Math.min(maxHpOf(v), v.hp));
        break;
      }
      case 'later': v.later = [...(v.later ?? []), v.day + o.days]; break;
      case 'invest': v.invest = (v.invest ?? 0) + v.cash; v.cash = 0; break;
      case 'noPay': v.noPay = true; break;
      case 'noRerolls': v.rerolls = 0; break;
      case 'loseBuffs': delete v.buffs; break;
      case 'stapler': v.stapler = (v.stapler ?? 0) + o.n; break;
      case 'defector': v.tally.defectors = (v.tally.defectors ?? 0) + 1; break;
      case 'revealCeo': v.revealed = true; break;
      case 'race': v.race = true; note(v, `Racing ${nemesisIdentity(c.seed).name} to the Corner Office.`, true); break;
      case 'gossip': { const lines = [...visitRival(v).gossip, ...GOSSIP]; note(v, lines[v.day % lines.length]!, true); break; }
      case 'line': note(v, o.s, true); break;
      case 'nonCompete': {
        const free = VISIT_CARDS.filter(card => card.active && v.owned[card.id] === undefined);
        if (!free.length || activeCount(v.owned) >= VISIT.activeSlots) break;
        const card = free[Math.floor(rng.nextFloat() * free.length)]!;
        const before = maxHpOf(v);
        v.owned = { ...v.owned, [card.id]: VISIT.nonCompeteLevel, non_compete: (v.owned.non_compete ?? 0) + 1 };
        v.hp = Math.max(1, v.hp - (before - maxHpOf(v)));
        note(v, `Signed. ${cardName(card.id)} at level ${VISIT.nonCompeteLevel}, and ${v.agent.name} feels a little less healthy.`, true);
        break;
      }
      case 'prize': {
        const prng = createRng(v.seed, `sv-prize:${v.day}`);
        const tier = prizeDraw(prng, PRIZE_TIERS, { lastBlank: v.prizeBlank });
        const faces = prizeFaces(o.game, tier, prng);
        if (tier.re > 0) { v.tally.re += tier.re; v.tally.prizes = round3((v.tally.prizes ?? 0) + tier.re); delete v.prizeBlank; } else v.prizeBlank = true;
        log.prize = { game: o.game, tier: tier.id, re: tier.re, faces, pick: Math.max(0, Math.min(2, Math.floor(pick))) };
        note(v, tier.re > 0 ? `${o.game === 'slots' ? 'The machine pays out' : 'The envelope holds'}: a ${tier.id} prize, ${tier.re.toFixed(2)} of a raid pot on the expense claim.` : o.game === 'slots' ? 'The machine jams. Nothing.' : 'The envelope is empty.', true);
        break;
      }
    }
  }
}
const KIND_NAME_LOWER: Record<'enemy' | 'treasure' | 'shrine' | 'ambush', string> = { enemy: 'a department fight', treasure: 'Lost Property', shrine: 'a Break Room', ambush: 'an elite ambush' };

/** The line an elite, ambush, Nemesis or CEO arrives with (the intro card says the same). */
export function introLine(c: Pick<CompanyState, 'seed'>, v: SiteVisitState, log: DayLog): string {
  const lead = log.fight!.foes[0]!;
  if (lead.lord) return `The Lord of ${visitRival(v).name}: "${LORD_QUOTES[(v.day / VISIT.bossDay - 1) % LORD_QUOTES.length] ?? LORD_QUOTES[0]}"`;
  if (lead.role === 'lord') { const ceo = visitRival(v).ceo; return `${lead.name ?? ceo.name}, ${v.day > VISIT.bossDay ? ACTING.title : ceo.title} of ${visitRival(v).name}: "${v.day > VISIT.bossDay ? ACTING.quote : ceo.quote}"`; }
  if (lead.cls) return `${nemesisIdentity(c.seed).name} take day ${v.day}: "${NEMESIS_TEXT.quote}"`;
  return `${lead.name ?? 'An elite'}${lead.trait ? ` (${lead.trait})` : ''}: "${ELITE_QUOTES[v.day % ELITE_QUOTES.length]}"`;
}
/** The CEO's phase card line: "Phase 2: Redundancy Round. Mortimer Coalbrook hits very hard." */
export function phaseLine(v: Pick<SiteVisitState, 'chapter' | 'day'>, phase: 1 | 2): string {
  const ceo = rivalOf(v.chapter).ceo;
  const p = v.day > VISIT.bossDay ? ceo.phases[2 - phase]! : ceo.phases[phase - 1]!;
  return `Phase ${phase}: ${p.name}. ${ceo.name} ${p.hint}.`;
}

/** After an event: the next pick owed, else the day is done. */
function settle(v: SiteVisitState): SiteVisitState {
  if (v.ended) { v.stage = 'over'; return v; }
  if (v.picks.length) { v.stage = 'pick'; v.offer = drawOffer(v); return v; }
  delete v.offer; delete v.event;
  v.stage = 'dusk';
  // The day is survived: its pay (unless an event spent it), and a Red Tape token every 10 days.
  if (v.noPay) { delete v.noPay; v.tally.unpaid = (v.tally.unpaid ?? 0) + (v.day <= VISIT.days ? VISIT.rePerDay : VISIT.rePerDayOvertime); }
  else v.tally.re += v.day <= VISIT.days ? VISIT.rePerDay : VISIT.rePerDayOvertime;
  if (v.day % VISIT.redTapeEvery === 0) v.redTape = Math.min(VISIT.redTapeMax, v.redTape + 1);
  // Compound Interest pays back on day 20; buffs that last some days run out tonight.
  if (v.invest && v.day >= VISIT.investDay) { const back = Math.round(v.invest * VISIT.investReturn); v.cash += back; delete v.invest; note(v, `Compound Interest matures: ${back} petty cash.`, true); }
  if (v.buffs) { v.buffs = v.buffs.filter(b => b.until === undefined || b.until > v.day); if (!v.buffs.length) delete v.buffs; }
  return v;
}

// ---------------------------------------------------------------- picks
const weighted = (rng: SeededRng, list: number[]): number => {
  let r = rng.nextFloat() * list.reduce((t, x) => t + x, 0);
  for (let i = 0; i < list.length; i++) { r -= list[i]!; if (r < 0) return i; }
  return list.length - 1;
};
/** Cards that can be offered now: not hidden, the class's own signature only, under each card's cap, four actives at most. */
export function offerPool(v: Pick<SiteVisitState, 'agent' | 'owned'> & { shredded?: string[] }): VisitCard[] {
  const actives = activeCount(v.owned);
  return VISIT_CARDS.filter(card => !card.hidden && (!card.cls || card.cls === v.agent.cls) && (v.owned[card.id] ?? 0) < card.max
    && (!card.active || v.owned[card.id] !== undefined || actives < VISIT.activeSlots) && !(v.shredded ?? []).includes(card.id));
}
const RANK = { common: 0, rare: 1, epic: 2 } as const;
/** Deal a hand of three from today's offer stream (`offerN` counts hands, so a reroll is a fresh hand). */
function drawOffer(v: SiteVisitState): string[] {
  const rng = createRng(v.seed, `sv-offer:${v.day}:${v.offerN}`);
  v.offerN += 1;
  const pool = offerPool(v);
  // v2 P6: a Rare-or-better hand, or an Epic hand (its Epic first, then the best rarity left) from an event.
  const src = v.picks[0];
  const min = src === 'rare' ? 1 : src === 'epic' ? 2 : 0;
  const out: string[] = [];
  if (min) {
    // Tiers in order: an Epic hand deals one Epic, then Rares; a Rare hand deals Rares (Epics among them); commons fill a short hand.
    const tiers = min === 2 ? [[2], [1, 2], [0]] : [[1, 2], [0]];
    for (const [t, ranks] of tiers.entries()) {
      const left = pool.filter(card => ranks.includes(RANK[card.rarity]) && !out.includes(card.id));
      const cap = min === 2 && t === 0 ? 1 : 3;
      for (let k = 0; k < cap && out.length < 3 && left.length; k++) out.push(left.splice(weighted(rng, left.map(card => (RANK[card.rarity] ? RARITY_WEIGHT[card.rarity] : 1) * (card.active ? ACTIVE_WEIGHT : 1))), 1)[0]!.id);
    }
    return out;
  }
  const left = [...pool];
  while (out.length < 3 && left.length) out.push(left.splice(weighted(rng, left.map(card => RARITY_WEIGHT[card.rarity] * (card.active ? ACTIVE_WEIGHT : 1))), 1)[0]!.id);
  return out;
}
function take(v: SiteVisitState, id: string) {
  const before = maxHpOf(v);
  v.owned = { ...v.owned, [id]: (v.owned[id] ?? 0) + 1 };
  // The Golden Stapler (a rare event): a passive picked comes with a second copy, up to its cap.
  const card = visitCard(id);
  if (v.stapler && card && !card.active && !card.hidden && v.owned[id]! < card.max) { v.owned = { ...v.owned, [id]: v.owned[id]! + 1 }; v.stapler -= 1; if (!v.stapler) delete v.stapler; }
  if (visitCard(id)?.passive?.some(p => p.t === 'revive')) v.revive = true;
  // A card that changes max HP moves the current HP by the same amount (as a promotion does).
  v.hp = Math.max(1, Math.min(maxHpOf(v), v.hp + maxHpOf(v) - before));
  v.tally.picks += 1;
}
/** Keep card `index` of the hand on the table. */
export function chooseOffer(c: CompanyState, index: number, auto = false): CompanyState {
  const v = clone(visitOf(c, 'pick'));
  const id = v.offer?.[index] ?? fail('That card is not on offer.');
  take(v, id);
  v.picks.shift();
  const lv = visitCard(id)?.active ? ` (Lv ${v.owned[id]})` : '';
  note(v, `${auto ? 'Auto-picked' : 'Picked'} ${cardName(id, v.owned[id])}${lv}.`, true);
  delete v.offer;
  // A pick bought at a counter (Procurement) goes back to the counter.
  if (v.event && !v.picks.length) { v.stage = 'event'; return put(c, v); }
  return put(c, settle(v));
}
/** Shred (docs/58 §6.5 [C6]): the card leaves the pool for the visit and the hand redeals. Shreds come from events. */
export function shredOffer(c: CompanyState, index: number): CompanyState {
  const v = clone(visitOf(c, 'pick'));
  if ((v.shreds ?? 0) < 1) fail('No Shred left this visit.');
  const id = v.offer?.[index] ?? fail('That card is not on offer.');
  v.shreds! -= 1;
  v.shredded = [...(v.shredded ?? []), id];
  v.offer = drawOffer(v);
  note(v, `Shredded ${cardName(id)}. It will not come up again this visit.`, true);
  return put(c, v);
}
/** "Revise and resubmit": a fresh hand (two a visit; never sold). */
export function rerollOffer(c: CompanyState): CompanyState {
  const v = clone(visitOf(c, 'pick'));
  if (v.rerolls < 1) fail('No rerolls left this visit.');
  v.rerolls -= 1;
  v.offer = drawOffer(v);
  note(v, 'Revise and resubmit: three new cards.', true);
  return put(c, v);
}

// ---------------------------------------------------------------- the next day, clocking out
/** Dusk → the next morning. */
export function nextDay(c: CompanyState): CompanyState {
  const v = clone(visitOf(c, 'dusk'));
  if (v.day >= VISIT.maxDay) { v.ended = { home: false, day: v.day }; v.stage = 'over'; return put(c, v); }
  v.day += 1; v.stage = 'morning'; v.offerN = 0;
  delete v.last;
  return put(c, v);
}
/**
 * End the visit now and write it up (at the start or the end of a day; nothing earned is lost). `partial`: Tommy's
 * playtest, at the CEO's door on the morning of a boss day: walk away with everything so far; the CEO's own rewards
 * are not paid and the voucher is spent only when the visit earned its rewards, as always. Auto never does this.
 */
export function clockOut(c: CompanyState, opts: { partial?: boolean } = {}): CompanyState {
  const v = clone(visitOf(c, ['morning', 'dusk']));
  if (opts.partial && !(v.stage === 'morning' && todayFixed(v, v.day) === 'boss')) fail('A partial report is filed at the CEO\u2019s door.');
  v.ended = { home: false, day: v.stage === 'dusk' ? v.day : v.day - 1, ...(opts.partial ? { partial: true } : {}) };
  v.stage = 'over';
  note(v, opts.partial ? `${v.agent.name} files a partial report at the Corner Office door and walks out with everything so far.` : LINES.clockOut(v.agent.name), true);
  return put(c, v);
}

// ---------------------------------------------------------------- reading a fight (Tommy's playtest)
export type ReadLevel = 'favoured' | 'even' | 'risky' | 'outmatched';
export const READ_LABEL: Record<ReadLevel, string> = { favoured: 'Favoured', even: 'Even', risky: 'Risky', outmatched: 'Outmatched' };
export interface FightRead { level: ReadLevel; wins: number; sims: number; /** The CEO's strength against yours (its HP over what you take off it). */ ratio: number; gap: 'damage' | 'survival'; line: string; fix: string }
/** How much of the lead foe's whole HP a day's fights took off it, and how long the contractor lasted. */
function dealtShare(fights: Fight[], all: BattleResult[]): { share: number; actions: number } {
  const lead = fights[0]!.foes[0]!, res0 = all[0]!, last = all[all.length - 1]!, lastF = fights[fights.length - 1]!;
  const full = lead.share ? res0.units[1]!.maxHp / lead.share : res0.units[1]!.maxHp;
  const leadLast = lastF.foes[0]!;
  const left = Math.max(0, last.finalHp.e0 ?? 0) + (leadLast.under ? full * leadLast.under : 0);
  return { share: Math.max(0, Math.min(1, 1 - left / full)), actions: all.reduce((t, r) => t + r.actions, 0) };
}
const ratioText = (r: number) => (r >= 10 ? 'more than 10\u00d7' : `about ${Math.round(r * 2) / 2}\u00d7`);
/** One sentence on what closes the gap (a card, a stat, an Intelligence Division node). */
export function gapFix(gap: 'damage' | 'survival'): string {
  return gap === 'damage'
    ? 'More damage closes it: level an active skill towards evolving, pair a department, or take Cross-Departmental Training (and Self-Defence Course, once the Intelligence Division opens).'
    : 'Staying power closes it: Office Snack Stash, Ergonomic Workshop or Blood Donation, and a Break Room before the door (and Fitness Allowance, once the Intelligence Division opens).';
}
const readCache = new Map<string, FightRead>();
/**
 * The CEO's threat read before the door (the main game's forecast pattern, engine/threat.ts): a few runs of the real
 * chained fight on scratch seeds from the visit as it stands, never the visit's own seed, so it never spoils the roll.
 */
export function bossRead(c: CompanyState, v: SiteVisitState, sims = 4): FightRead {
  const key = JSON.stringify([v.seed, v.day, v.level, v.hp, v.owned, v.revive, v.buffs ?? null]);
  const hit = readCache.get(key);
  if (hit) return hit;
  let wins = 0, ratioSum = 0, losses = 0, quick = 0;
  for (let k = 0; k < sims; k++) {
    const vc = clone({ ...v, seed: `${v.seed}:read${k}`, buffs: v.buffs?.map(b => ({ ...b })) });
    const log: DayLog = { day: v.day, kind: 'boss' };
    const won = fight(c, vc, 'boss', createRng(vc.seed, `sv-day:${v.day}`), log);
    if (won) { wins += 1; continue; }
    const fights = dayFights({ ...vc, last: log } as SiteVisitState), all = fights.map(f => fightResult(vc, v.day, f));
    const d = dealtShare(fights, all);
    losses += 1; ratioSum += 1 / Math.max(0.05, d.share);
    if (d.share < 0.5) quick += 1;
  }
  const share = wins / sims;
  const ratio = losses ? ratioSum / losses : 1;
  const level: ReadLevel = share >= 0.75 ? 'favoured' : share >= 0.5 ? 'even' : share >= 0.25 ? 'risky' : 'outmatched';
  // Losses that took off less than half its HP mostly mean you fell first: staying power; otherwise damage.
  const gap: 'damage' | 'survival' = losses && quick * 2 >= losses && survivalShort(v) ? 'survival' : 'damage';
  const line = level === 'outmatched' ? `Outmatched: ${ratioText(ratio)} your strength.` : level === 'risky' ? 'Risky: more likely than not to send you home.' : level === 'even' ? 'Even: could go either way.' : 'Favoured: you should take the Corner Office.';
  const read: FightRead = { level, wins, sims, ratio: Math.round(ratio * 10) / 10, gap, line, fix: gapFix(gap) };
  readCache.set(key, read);
  return read;
}
/** Whether the contractor is short of staying power more than damage: below 60% HP walking in, or a thin build for HP. */
function survivalShort(v: SiteVisitState): boolean { return v.hp < maxHpOf(v) * 0.6 || maxHpOf(v) < agentStats(v).stats.atk * 6; }
/** The Field Report's story of a loss (Tommy's playtest): who outlasted you, by how much, and one fix. */
export function lossStory(v: SiteVisitState): { line: string; fix: string } | undefined {
  if (!v.ended?.home || !v.last?.fight) return undefined;
  const fights = dayFights(v), all = dayBattles(v);
  const lead = fights[0]!.foes[0]!;
  const d = dealtShare(fights, all);
  const who = lead.role === 'lord' ? `The CEO, ${lead.name ?? visitRival(v).ceo.name},` : lead.cls ? 'The Nemesis' : lead.name ? `The ${lead.name.replace(/^The /, '')}` : (CONTENT.monsters.find(m => m.id === lead.type)?.name ?? 'The rival\u2019s staff');
  const ratio = 1 / Math.max(0.05, d.share);
  const line = d.share >= 0.85 ? `${who} only just outlasted you. One more hit would have done it.` : `${who} outlasted you, ${ratioText(ratio)} your strength.`;
  const gap = d.share < 0.5 && d.actions < 60 ? 'survival' : 'damage';
  return { line, fix: gapFix(gap) };
}

// ---------------------------------------------------------------- the Field Report
/** The HQ track's frontier: the deepest Headquarters dungeon not yet cleared (else the deepest). */
export function frontierN(c: CompanyState): number {
  const hq = !c.division || c.division === 'hq' ? c.dungeons : c.divisions?.hq ?? c.dungeons;
  return (hq.filter(d => !d.cleared).at(-1) ?? hq.at(-1))?.n ?? 1;
}
/** 1 RE: the first-raid pot of the frontier dungeon (doc 54 §6.1). */
export const raidEquivalent = (c: CompanyState) => raidPot(frontierN(c), 1, false);
/** What filing this report pays (pure: the Field Report shows it before you file). */
export function reportOf(c: CompanyState, now: number): FieldReport {
  const v = visitOf(c, 'over');
  const ended = v.ended ?? { home: false, day: v.day };
  const dept = deptAt(c, now);
  const earned = v.tally.fixedElites >= 2; // reached day 20: the voucher's rewards
  const voucher = earned && (dept?.vouchers ?? 0) >= 1;
  const n = frontierN(c);
  const re = Math.round(v.tally.re * 1000) / 1000;
  const counter = c.nemesis?.counter;
  const rec = dept?.agents[v.agent.card];
  const days = (rec?.days ?? 0) + Math.max(0, ended.day);
  const reached = Math.max(1, ended.home ? ended.day + 1 : ended.day);
  return {
    agent: v.agent, chapter: v.chapter, day: reached, home: ended.home, level: v.level,
    fights: v.tally.fights, kills: v.tally.kills, elites: v.tally.elites, bosses: v.tally.bosses,
    re, gold: Math.round(Math.min(VISIT.reCap, re) * raidPot(n, 1, false)), capped: re > VISIT.reCap, souls: v.tally.kills > 0 ? Math.max(1, Math.round(v.tally.kills * VISIT.soulsPerFoe * soulsPerHour(n))) : 0,
    voucher, crates: voucher ? 1 + (v.tally.bosses > 0 ? 1 : 0) : 0, referral: voucher && v.tally.bosses > 0, intel: voucher,
    ...(voucher && counter ? { intelItem: counterText(counter).item } : {}),
    seniority: seniorityLevel(days), seniorityUp: seniorityLevel(days) > seniorityLevel(rec?.days ?? 0),
    best: reached > (dept?.best[String(v.chapter)] ?? 0),
    ...(v.tally.bosses > 0 && v.chapter >= (dept?.chapters ?? 1) && v.chapter < CHAPTERS ? { opened: v.chapter + 1 } : {}),
    ...(v.race ? { raceWon: v.tally.bosses > 0 } : {}),
    ...starsOf(v, dept, reached),
    ...(v.tally.nemesis ? { nemesis: true } : {}),
    ...(v.tally.intel ? { eventIntel: v.tally.intel } : {}), ...(v.tally.prizes ? { prizes: v.tally.prizes } : {}), ...(v.tally.secrets ? { secrets: v.tally.secrets } : {}),
    ...(v.revealed ? { revealed: true } : {}), ...(v.tally.defectors ? { defectors: v.tally.defectors } : {}),
    ...(ended.partial ? { partial: true } : {}), ...(lossStory(v) ? { story: lossStory(v)! } : {}),
  };
}
/** The dossier stars a visit holds, the new ones and the Intel they pay (docs/58 §3.2: each pays once). */
function starsOf(v: SiteVisitState, dept: SiteVisitDept | null, reached: number): Pick<FieldReport, 'stars' | 'newStars' | 'intelPoints'> {
  const owned = v.owned;
  const actives = Object.keys(owned).filter(id => visitCard(id)?.active);
  const depts: Record<string, number> = {};
  for (const id of actives) { const d = visitCard(id)?.dept; if (d) depts[d] = (depts[d] ?? 0) + 1; }
  const mask = starMask(starsEarned(v.chapter, { bossBeaten: v.tally.bosses > 0, day: reached, redTapeSpent: v.tally.redTape ?? 0, owned, actives, depts, cash: v.cash, cls: v.agent.cls,
    hpPct: maxHpOf(v) > 0 ? 100 * v.hp / maxHpOf(v) : 0 }));
  const had = dept?.stars?.[String(v.chapter)] ?? 0;
  const fresh = mask & ~had;
  const intel = STAR_INTEL * starCount(fresh) + (v.tally.intel ?? 0);
  return { ...(mask ? { stars: mask } : {}), ...(fresh ? { newStars: fresh } : {}), ...(intel ? { intelPoints: intel } : {}) };
}
/** File the Field Report: pay it into the company, record the visit and close it. The next visit is never started for you. */
export function fileReport(c: CompanyState, now: number): CompanyState {
  const v = visitOf(c, 'over');
  const r = reportOf(c, now);
  const dept = deptAt(c, now)!;
  let next: CompanyState = { ...c, gold: c.gold + r.gold, souls: c.souls + r.souls };
  for (let i = 0; i < r.crates; i++) next = openChest(next, 'supply', { free: true }).company;
  if (r.referral) next = { ...next, exitVouchers: Math.min(EXIT_INTERVIEW.cap, (next.exitVouchers ?? 0) + 1) };
  // Intel (doc 54 §6.2, amending doc 50): the Nemesis's next visit comes without its counter.
  if (r.intel && next.nemesis?.counter) { const { counter: _gone, ...nem } = next.nemesis; next = { ...next, nemesis: nem }; }
  const rec = dept.agents[v.agent.card] ?? { days: 0, best: 0 };
  const vouchers = dept.vouchers - (r.voucher ? 1 : 0);
  const out: SiteVisitDept = {
    ...dept, vouchers, nextAt: dept.nextAt ?? (vouchers < VOUCHERS.hold ? now + VOUCHERS.everyMs : null),
    filed: dept.filed + 1, intel: dept.intel + (r.intel ? 1 : 0),
    chapters: Math.max(dept.chapters, r.opened ?? 0),
    best: { ...dept.best, [String(v.chapter)]: Math.max(dept.best[String(v.chapter)] ?? 0, r.day) },
    agents: { ...dept.agents, [v.agent.card]: { days: rec.days + Math.max(0, (v.ended?.day ?? 0)), best: Math.max(rec.best, r.day) } },
    last: r,
    ...(r.stars ? { stars: { ...dept.stars, [String(v.chapter)]: (dept.stars?.[String(v.chapter)] ?? 0) | r.stars } } : {}),
    ...(r.intelPoints ? { intelPoints: (dept.intelPoints ?? 0) + r.intelPoints } : {}),
    ...(r.nemesis && c.nemesis ? { nemesisSeen: { ...dept.nemesisSeen, [String(v.chapter)]: c.nemesis.met } } : {}),
    ...(r.revealed ? { revealed: { ...dept.revealed, [String(v.chapter)]: true } } : {}),
    ...(r.defectors ? { defectors: Math.min(VISIT.defectorsMax, (dept.defectors ?? 0) + r.defectors) } : {}),
  };
  const { siteVisit: _done, ...rest } = next;
  return { ...rest, siteVisits: out };
}

// ---------------------------------------------------------------- Auto (doc 54 §4.3: competent, not optimal)
/** Auto-pick's score for a card: two departments' worth of actives levelled towards evolution, then survivability. */
export function autoScore(v: Pick<SiteVisitState, 'owned'>, id: string): number {
  const c = visitCard(id);
  if (!c) return 0;
  const owned = v.owned[id] ?? 0;
  const depts = new Map<Dept, number>();
  for (const k of Object.keys(v.owned)) { const d = visitCard(k)?.dept; if (d) depts.set(d, (depts.get(d) ?? 0) + 1); }
  const top = [...depts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const actives = activeCount(v.owned);
  if (c.active) return (owned ? 52 + 5 * owned : actives < 2 ? 62 : 34) + (c.dept === top ? 12 : 0) + (c.active === 'meteor' || c.active === 'fireball' ? 4 : 0);
  if (c.cls) return 75;
  const p = c.passive![0]!;
  const base: Record<string, number> = { lifesteal: 58, heal: 52, revive: 70, hp: 48, atk: 46, def: 40, shieldStart: 42, execute: 55, skillPower: 54, doubleStrike: 38, thorns: 30, crit: 35, dodge: 33, critdmg: 25, spd: 36, gold: 5 };
  const key = p.t === 'mod' ? p.key : p.t === 'stat' ? p.stat[0]! : p.t === 'pt' ? p.stat : p.t;
  return (base[key] ?? 30) + (c.rarity === 'epic' ? 20 : 0) - 4 * owned;
}
/** The card Auto highlights (its index), or 'reroll' when the hand is weak and a Revise and resubmit is left. */
export function autoPick(v: SiteVisitState): number | 'reroll' {
  const hand = v.offer ?? [];
  let best = 0;
  hand.forEach((id, i) => { if (autoScore(v, id) > autoScore(v, hand[best]!)) best = i; });
  if (hand.length && autoScore(v, hand[best]!) < 40 && v.rerolls > 0) return 'reroll';
  return best;
}
/** The card Auto would keep without rerolling (the highlight while a reroll is still possible). */
export const autoHighlight = (v: SiteVisitState): number => { const a = autoPick({ ...v, rerolls: 0 }); return typeof a === 'number' ? a : 0; };
/** Auto picks an envelope at random (cosmetic: the prize comes from the day's own stream either way). */
export const autoPrizePick = (v: Pick<SiteVisitState, 'seed' | 'day'>) => Math.floor(createRng(v.seed, `sv-auto-pick:${v.day}`).nextFloat() * 3);
/** An event under Auto: its own rules (docs/58 §4.2): never a pact, never Red Tape; a prize game picks at random. */
export function autoEvent(v: SiteVisitState): number {
  const e = currentEvent(v);
  return e ? autoChoice(e, v, maxHpOf(v), v.event?.taken, v.event?.discount) : 0;
}
/** One Auto step (never a Red Tape nudge, never a door, never a filing): what the screen does when nobody taps. */
export function autoStep(c: CompanyState): CompanyState {
  const v = visitOf(c);
  switch (v.stage) {
    case 'morning': return rollDay(c);
    case 'roll': return resolveDay(c, 0);
    case 'pick': { const a = autoPick(v); return a === 'reroll' ? rerollOffer(c) : chooseOffer(c, a, true); }
    case 'event': return chooseEvent(c, autoEvent(v), autoPrizePick(v));
    case 'door': return openDoor(c, null);
    case 'dusk': return nextDay(c);
    case 'over': return c;
  }
}
/** Play a visit to the Field Report under Auto (tests and the simulator). */
export function playOut(c: CompanyState, maxSteps = 20_000): CompanyState {
  for (let i = 0; i < maxSteps && c.siteVisit && c.siteVisit.stage !== 'over'; i++) c = autoStep(c);
  return c;
}

/**
 * Seconds the screen takes for a visit's events at `speed` (the simulator's clock). Tommy's playtest: under Auto every
 * beat with text stays up to be read (PACE.read*), at least 2.2 s at 1× and 1.1 s at 2×, and today's pace at 4×. The
 * model takes the shortest read (the most RE a minute it could pay), so the pay guard stays conservative.
 */
export function paceSeconds(e: { days: number; fixedIntros: number; beats: number; fights: number; picks: number; choices: number; events: number }, speed: number): number {
  const s = (ms: number) => ms / 1000 / speed;
  const beat = Math.max(PACE.minBeatMs, PACE.beatMs / speed) / 1000;
  const read = (fast: number) => (speed >= 4 ? fast : PACE.readMinMs / speed) / 1000;
  return e.days * (s(PACE.walkMs) + s(PACE.rollMs + PACE.landMs) + read(PACE.duskMs / speed)) + e.fixedIntros * read(PACE.introMs / speed)
    + e.fights * (s(PACE.entranceMs) + s(PACE.bannerMs)) + e.beats * beat
    + e.picks * (read(PACE.pickMs) + PACE.stampMs / 1000) + e.choices * read(PACE.choiceMs) + e.events * read(PACE.eventMs / speed);
}

// ---------------------------------------------------------------- saves
const num = (x: unknown, lo = 0, hi = Number.MAX_SAFE_INTEGER): number | null => (typeof x === 'number' && Number.isFinite(x) && x >= lo && x <= hi ? x : null);
/** A whole number clamped to [lo, hi]; `d` when it is not a finite number or is below `lo`. */
const int = (x: unknown, lo = 0, hi = Number.MAX_SAFE_INTEGER, d = lo) => (typeof x === 'number' && Number.isFinite(x) && x >= lo ? Math.floor(Math.min(hi, x)) : d);
const KINDS: readonly DayKind[] = ['start', 'enemy', 'treasure', 'shrine', 'merchant', 'mystery', 'ambush', 'elite', 'boss', 'rest'];
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
function repairOwned(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isObj(raw)) return out;
  for (const [id, n] of Object.entries(raw)) { const card = visitCard(id); const k = int(n, 1, 99, 0); if (card && k >= 1) out[id] = Math.min(card.active ? SKILL_MAX_LEVEL : card.max, k); }
  return out;
}
const SPECIALS = new Set<string>([...Object.values(MONSTERS).map(m => m.special), ...Object.values(CLASSES).map(k => k.special)]);
const STATUS_KEYS: readonly StatusId[] = ['burn', 'poison', 'bleed'];
const str = (x: unknown, max = 80) => (typeof x === 'string' && x.length > 0 ? x.slice(0, max) : undefined);
function repairFoe(raw: unknown): FoeSpec | null {
  if (!isObj(raw) || typeof raw.type !== 'string' || !(raw.type in MONSTERS)) return null;
  const scale = num(raw.scale, 0, 1e12), hp = num(raw.hp, 0, 100), hit = num(raw.hit, 0, 100);
  if (scale === null || hp === null || hit === null) return null;
  const role = (['foe', 'elite', 'lord', 'aide'] as const).find(r => r === raw.role) ?? 'foe';
  const out: FoeSpec = { type: raw.type as MonsterId, scale, hp, hit, role, ...(raw.boss === true ? { boss: true } : {}), ...((THEME_IDS as readonly unknown[]).includes(raw.lord) ? { lord: raw.lord as ThemeId } : {}) };
  // v2 fields: each optional; a bad one is dropped (the fight still replays, as the stat block it is).
  const name = str(raw.name), trait = str(raw.trait), look = str(raw.look);
  if (name) out.name = name;
  if (typeof raw.special === 'string' && SPECIALS.has(raw.special)) out.special = raw.special;
  if (trait) out.trait = trait;
  if (typeof raw.art === 'string' && raw.art in MONSTERS) out.art = raw.art as MonsterId;
  if ((CLASS_IDS as readonly unknown[]).includes(raw.cls)) out.cls = raw.cls as ClassId;
  if (look) out.look = look;
  const hpPct = num(raw.hpPct, 0, 100), share = num(raw.share, 0.01, 1), under = num(raw.under, 0, 0.99), hoard = num(raw.hoard, 0, 100);
  if (hpPct !== null) out.hpPct = hpPct;
  if (share !== null && under !== null) { out.share = share; out.under = under; }
  if (hoard !== null) out.hoard = hoard;
  { const n = num(raw.hpNow, 0, 1e12); if (n !== null) out.hpNow = n; }
  return out;
}
function repairFight(raw: unknown): Fight | undefined {
  if (!isObj(raw) || !Array.isArray(raw.foes) || !isObj(raw.hero)) return undefined;
  const foes = raw.foes.map(repairFoe);
  const h = raw.hero;
  if (!foes.length || foes.length > 5 || !foes.every(Boolean) || num(h.hp, 0, 1e12) === null) return undefined;
  const statuses = Array.isArray(h.statuses) ? STATUS_KEYS.filter(k => (h.statuses as unknown[]).includes(k)) : [];
  const buffs = Array.isArray(h.buffs) ? h.buffs.filter(isObj).filter(b => STAT_BUFFS.includes(b.k as BuffKind) && num(b.v, -1000, 1000) !== null).slice(0, 40).map(b => ({ k: b.k as BuffKind, v: b.v as number })) : [];
  const out: Fight = { foes: foes as FoeSpec[], hero: { hp: h.hp as number, level: int(h.level, 1, 999, 1), owned: repairOwned(h.owned), revive: h.revive === true, ...(num(h.xp, 0, 1e9) !== null ? { xp: h.xp as number } : {}), ...(statuses.length ? { statuses } : {}), ...(buffs.length ? { buffs } : {}) }, won: raw.won === true };
  if (RULE_IDS.includes(raw.rule as RuleId)) out.rule = raw.rule as RuleId;
  const phase = int(raw.phase, 2, 3, 0); if (phase) out.phase = phase;
  const ot = int(raw.ot, 1, SUDDEN.maxRounds, 0); if (ot) out.ot = ot;
  return out;
}
function repairLog(raw: unknown, day: number): DayLog | undefined {
  if (!isObj(raw) || int(raw.day, 1, VISIT.maxDay, 0) !== day || !KINDS.includes(raw.kind as DayKind)) return undefined;
  const out: DayLog = { day, kind: raw.kind as DayKind };
  for (const k of ['rolled', 'face'] as const) { const n = int(raw[k], 1, 20, 0); if (n) out[k] = n; }
  if (raw.nudge === -1 || raw.nudge === 1) out.nudge = raw.nudge;
  if (raw.quiet === true) out.quiet = true;
  for (const k of ['heal', 'cash', 'xp', 'levels', 'hurt'] as const) { const n = num(raw[k], k === 'cash' ? -1e9 : 0, 1e9); if (n !== null) out[k] = n; }
  if (raw.treasure === 'pick' || raw.treasure === 'heal' || raw.treasure === 'cash') out.treasure = raw.treasure;
  if (isObj(raw.mystery) && (MYSTERY_IDS as readonly unknown[]).includes(raw.mystery.id)) {
    const m = raw.mystery;
    out.mystery = { id: m.id as MysteryId, ...(num(m.choice, 0, 1) !== null ? { choice: m.choice as number } : {}), ...(typeof m.ok === 'boolean' ? { ok: m.ok } : {}), ...(isVisitCard(m.card) ? { card: m.card } : {}) };
  }
  const fight = repairFight(raw.fight);
  if (fight) {
    out.fight = fight;
    const phases = Array.isArray(raw.phases) ? raw.phases.slice(0, 2 * (SUDDEN.maxRounds + 1)).map(repairFight) : [];
    if (phases.length && phases.every(Boolean)) out.phases = phases as Fight[];
  }
  { const n = num(raw.charged, 0, 1e9); if (n !== null) out.charged = n; }
  if (isObj(raw.event) && isEventId(raw.event.id)) {
    const e = raw.event;
    out.event = { id: e.id as string, ...(int(e.choice, 0, 9, -1) >= 0 ? { choice: int(e.choice, 0, 9) } : {}), ...(int(e.outcome, 0, 9, -1) >= 0 ? { outcome: int(e.outcome, 0, 9) } : {}), ...(str(e.line, 200) ? { line: str(e.line, 200)! } : {}) };
  }
  if (raw.bullseye === true) out.bullseye = true;
  if (raw.keycard === true) out.keycard = true;
  if (isEventId(raw.secret)) out.secret = raw.secret;
  { const f2 = int(raw.face2, 1, 20, 0); if (f2) { out.face2 = f2; if (raw.second === true) out.second = true; } }
  if (isObj(raw.prize)) {
    const p = raw.prize;
    if ((p.game === 'envelopes' || p.game === 'slots') && PRIZE_TIERS.some(t => t.id === p.tier) && Array.isArray(p.faces))
      out.prize = { game: p.game, tier: p.tier as string, re: num(p.re, 0, 10) ?? 0, faces: (p.faces as unknown[]).filter((f): f is string => typeof f === 'string').slice(0, 3).map(f => f.slice(0, 20)), pick: int(p.pick, 0, 2) };
  }
  return out;
}
const LEGACY_MYSTERY: Record<MysteryId, string> = { suggestion_box: 'M1', wellness: 'M2', non_compete: 'M3', rivals: 'M4', rumour: 'M5' };
/** Save repair for the visit in progress: anything the visit can't go on from means no visit (absent). */
export function repairSiteVisit(raw: unknown): SiteVisitState | undefined {
  if (!isObj(raw) || typeof raw.seed !== 'string' || !raw.seed || !isObj(raw.agent)) return undefined;
  const a = raw.agent;
  if (!(CLASS_IDS as readonly unknown[]).includes(a.cls) || typeof a.card !== 'string' || typeof a.name !== 'string' || typeof a.look !== 'string') return undefined;
  // v1 saves wait at Procurement ('shop') or a mystery: both are events now (P1 and M1–M5).
  const legacy = raw.stage === 'shop' ? 'P1' : raw.stage === 'mystery' ? LEGACY_MYSTERY[raw.mystery as MysteryId] : undefined;
  const stage = legacy ? 'event' : STAGES.find(s => s === raw.stage);
  const day = int(raw.day, 1, VISIT.maxDay, 0);
  if (!stage || !day) return undefined;
  const t = isObj(raw.tally) ? raw.tally : {};
  const v: SiteVisitState = {
    seed: raw.seed, no: int(raw.no, 0, 1e9), agent: { card: a.card, cls: a.cls as ClassId, name: a.name.slice(0, 60), look: a.look }, chapter: int(raw.chapter, 1, VISIT.chapters, 1),
    seniority: int(raw.seniority, 0, VISIT.seniorityMax), day, stage, hp: 0, level: int(raw.level, 1, 999, 1), xp: int(raw.xp, 0, 1e9),
    owned: repairOwned(raw.owned), revive: raw.revive === true, rerolls: int(raw.rerolls, 0, VISIT.rerolls + 6), redTape: int(raw.redTape, 0, VISIT.redTapeMax), cash: int(raw.cash, 0, 1e9),
    kinds: Array.isArray(raw.kinds) ? raw.kinds.slice(0, day).map(k => (KINDS.includes(k as DayKind) ? k as DayKind : 'enemy')) : [],
    picks: Array.isArray(raw.picks) ? raw.picks.filter((p): p is PickSource => PICK_SOURCES.includes(p as PickSource)).slice(0, 20) : [],
    offerN: int(raw.offerN, 0, 1000),
    notes: Array.isArray(raw.notes) ? raw.notes.filter((n): n is VisitNote => isObj(n) && typeof n.s === 'string' && num(n.d, 1, VISIT.maxDay) !== null).slice(-6).map(n => ({ d: n.d, s: n.s.slice(0, 200), ...(n.post === true ? { post: true } : {}) })) : [],
    tally: { fights: int(t.fights, 0, 1e6), kills: int(t.kills, 0, 1e7), elites: int(t.elites, 0, 1e6), fixedElites: int(t.fixedElites, 0, 1e6), bosses: int(t.bosses, 0, 1e6), picks: int(t.picks, 0, 1e6), re: num(t.re, 0, 1e6) ?? 0, ambushes: int(t.ambushes, 0, 1e6),
      ...(int(t.redTape, 0, 1e6) ? { redTape: int(t.redTape, 0, 1e6) } : {}), ...(t.nemesis === 1 ? { nemesis: 1 } : {}),
      ...(int(t.intel, 0, 1e6) ? { intel: int(t.intel, 0, 1e6) } : {}), ...(num(t.prizes, 0.001, 1e3) !== null ? { prizes: num(t.prizes, 0, 1e3)! } : {}),
      ...(int(t.defectors, 0, 100) ? { defectors: int(t.defectors, 0, 100) } : {}), ...(int(t.secrets, 0, 1e4) ? { secrets: int(t.secrets, 0, 1e4) } : {}),
      ...(num(t.unpaid, 0.001, 100) !== null ? { unpaid: num(t.unpaid, 0, 100)! } : {}) },
  };
  if (raw.nemesis === true) v.nemesis = true;
  // v2 P6 fields: each optional; anything unreadable is dropped.
  const ids = (x: unknown, ok: (id: string) => boolean, max: number) => (Array.isArray(x) ? [...new Set(x.filter((id): id is string => typeof id === 'string' && ok(id)))].slice(0, max) : []);
  { const seen = ids(raw.seen, isEventId, 200); if (seen.length) v.seen = seen; }
  { const n = int(raw.rarePity, 0, 1000); if (n) v.rarePity = n; }
  if (raw.rareSeen === true) v.rareSeen = true;
  if (Array.isArray(raw.buffs)) {
    const buffs = raw.buffs.filter(isObj).filter(b => BUFF_KINDS.includes(b.k as BuffKind) && num(b.v, -1000, 1000) !== null).slice(0, 40).map((b): Buff => ({ k: b.k as BuffKind, v: b.v as number,
      ...(int(b.until, 1, VISIT.maxDay, 0) ? { until: int(b.until, 1, VISIT.maxDay) } : {}), ...(int(b.fights, 1, 100, 0) ? { fights: int(b.fights, 1, 100) } : {}), ...(int(b.uses, 1, 100, 0) ? { uses: int(b.uses, 1, 100) } : {}) }));
    if (buffs.length) v.buffs = buffs;
  }
  for (const k of ['keycards', 'shreds', 'invest'] as const) { const n = int(raw[k], 0, k === 'invest' ? 1e9 : 99); if (n) v[k] = n; }
  { const sh = ids(raw.shredded, isVisitCard, 60); if (sh.length) v.shredded = sh; }
  { const r = int(raw.reveal, 1, VISIT.maxDay, 0); if (r > day) v.reveal = r; }
  if (isObj(raw.forced) && int(raw.forced.day, 1, VISIT.maxDay, 0) > day - (stage === 'morning' || stage === 'roll' ? 1 : 0) && (['enemy', 'treasure', 'shrine', 'ambush'] as const).includes(raw.forced.kind as 'enemy')) v.forced = { day: int(raw.forced.day, 1, VISIT.maxDay), kind: raw.forced.kind as RolledKind };
  if (Array.isArray(raw.later)) { const l = raw.later.map(d => int(d, 1, VISIT.maxDay, 0)).filter(d => d >= day).slice(0, 10); if (l.length) v.later = l; }
  for (const k of ['noPay', 'prizeBlank', 'revealed'] as const) if (raw[k] === true) v[k] = true;
  { const n = int(raw.stapler, 0, 9); if (n) v.stapler = n; }
  const max = maxHpOf(v);
  v.hp = Math.min(max, int(raw.hp, 0, 1e12, max));
  if (raw.race === true) v.race = true;
  const last = repairLog(raw.last, day);
  if (last) v.last = last;
  if (isObj(raw.ended)) v.ended = { home: raw.ended.home === true, day: int(raw.ended.day, 0, VISIT.maxDay), ...(raw.ended.partial === true ? { partial: true } : {}) };
  // Stage-specific fields: a broken one falls back to a safe point of the same day.
  if (stage === 'over' && !v.ended) v.ended = { home: v.hp <= 0, day: v.hp <= 0 ? day - 1 : day };
  if (stage !== 'over' && v.hp <= 0) v.hp = 1;
  if (stage === 'roll' && !todayFixed(v, day)) { const f = int(raw.face, 1, 20, 0); if (f) { v.face = f; const f2 = int(raw.face2, 1, 20, 0); if (f2) v.face2 = f2; } else v.stage = 'morning'; }
  if (stage === 'pick') {
    const pool = new Set(offerPool(v).map(card => card.id));
    const offer = Array.isArray(raw.offer) ? raw.offer.filter((id): id is string => typeof id === 'string' && pool.has(id)) : [];
    if (!v.picks.length) v.picks = ['level'];
    v.offer = offer.length && new Set(offer).size === offer.length ? offer.slice(0, 3) : drawOffer(v);
  }
  // Today's event (and a v1 counter or mystery): an unknown one falls back to the end of the day.
  const ev = legacy ? { id: legacy, taken: raw.stage === 'shop' && isObj(raw.shop) && Array.isArray(raw.shop.bought) ? [...new Set(raw.shop.bought.map(x => (x === 'espresso' ? 0 : x === 'course' ? 1 : -1)).filter(i => i >= 0))] : [] }
    : isObj(raw.event) && isEventId(raw.event.id) ? { id: raw.event.id, taken: Array.isArray(raw.event.taken) ? [...new Set(raw.event.taken.map(i => int(i, 0, 9, -1)).filter(i => i >= 0))] : [], discount: num(raw.event.discount, 0.1, 1) } : undefined;
  if (ev && (stage === 'event' || stage === 'pick')) v.event = { id: ev.id, ...(ev.taken.length ? { taken: ev.taken } : {}), ...('discount' in ev && ev.discount !== null && ev.discount !== undefined && ev.discount !== 1 ? { discount: ev.discount } : {}) };
  if (stage === 'event' && !v.event) v.stage = 'dusk';
  if (stage === 'door') { const k = isObj(raw.door) && KINDS.includes(raw.door.kind as DayKind) ? raw.door.kind as DayKind : undefined; if (k) v.door = { kind: k }; else v.stage = 'dusk'; }
  return v;
}
/** Save repair for the department: whole counts in range; anything unreadable means never visited (absent). */
export function repairSiteVisits(raw: unknown): SiteVisitDept | undefined {
  if (!isObj(raw)) return undefined;
  const vouchers = int(raw.vouchers, 0, VOUCHERS.hold);
  const nextAt = num(raw.nextAt);
  const best: Record<string, number> = {};
  if (isObj(raw.best)) for (const [k, d] of Object.entries(raw.best)) { const ch = Number(k) <= VISIT.chapters ? int(Number(k), 1, VISIT.chapters, 0) : 0; const n = int(d, 1, VISIT.maxDay, 0); if (ch && n) best[String(ch)] = n; }
  const agents: Record<string, { days: number; best: number }> = {};
  if (isObj(raw.agents)) for (const [k, rec] of Object.entries(raw.agents)) if (isObj(rec) && k.length <= 80) agents[k] = { days: int(rec.days, 0, 1e7), best: int(rec.best, 0, VISIT.maxDay) };
  const out: SiteVisitDept = {
    vouchers, nextAt: vouchers >= VOUCHERS.hold ? null : nextAt, started: int(raw.started, 0, 1e9), filed: int(raw.filed, 0, 1e9),
    chapters: int(raw.chapters, 1, VISIT.chapters, 1), best, agents, intel: int(raw.intel, 0, 1e9),
  };
  // v2 (docs/58 §16): optional, repaired; absent stays absent.
  const perChapter = (o: unknown, hi: number): Record<string, number> | undefined => {
    if (!isObj(o)) return undefined;
    const m: Record<string, number> = {};
    for (const [k, n] of Object.entries(o)) { const ch = Number(k) <= VISIT.chapters ? int(Number(k), 1, VISIT.chapters, 0) : 0; const x = int(n, 1, hi, 0); if (ch && x) m[String(ch)] = x; }
    return Object.keys(m).length ? m : undefined;
  };
  const stars = perChapter(raw.stars, 7), seen = perChapter(raw.nemesisSeen, 100_000), ip = int(raw.intelPoints, 0, 1e9);
  if (stars) out.stars = stars;
  if (seen) out.nemesisSeen = seen;
  if (ip) out.intelPoints = ip;
  if (isObj(raw.revealed)) { const r: Record<string, boolean> = {}; for (const [k, x] of Object.entries(raw.revealed)) { const ch = Number(k) <= VISIT.chapters ? int(Number(k), 1, VISIT.chapters, 0) : 0; if (ch && x === true) r[String(ch)] = true; } if (Object.keys(r).length) out.revealed = r; }
  { const d = int(raw.defectors, 0, VISIT.defectorsMax); if (d) out.defectors = d; }
  if (isObj(raw.last) && isObj(raw.last.agent) && typeof raw.last.agent.name === 'string' && (CLASS_IDS as readonly unknown[]).includes(raw.last.agent.cls)) out.last = raw.last as unknown as FieldReport;
  return out;
}
