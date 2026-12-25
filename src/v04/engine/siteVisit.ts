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
import { CLASS_IDS, THEME_IDS, type ClassId, type MonsterId, type Stats, type ThemeId } from './types';
import {
  ACTIVE_WEIGHT, D20, FOE_POOLS, PACE, RARITY_WEIGHT, TIER_DAYS, VISIT, VISIT_CARDS, VOUCHERS, isVisitCard, visitCard,
  type DayKind, type Dept, type RolledKind, type VisitCard,
} from './siteVisitData';
import { ELITE_QUOTES, GOSSIP, LINES, LORD_QUOTES, MYSTERY_IDS, cardName, fill, type MysteryId } from './siteVisitText';
import {
  ACTING, AMBUSH_ELITES, CHAPTERS, NEMESIS_TEXT, RULE_IDS, STAR_INTEL, budget, nemesisDue, rivalOf, starCount, starMask, starsEarned, type EliteSpec, type RuleId,
} from './siteVisitRivals';
import type { StatusId } from './types';

export { VISIT, VOUCHERS, PACE } from './siteVisitData';
export { CHAPTERS, rivalOf } from './siteVisitRivals';
export type { DayKind, MysteryId, RuleId };

// ---------------------------------------------------------------- state
export interface Agent {
  /** The Case Files card the contractor was hired from (a look id), the class, a name and the look to draw. */
  card: string; cls: ClassId; name: string; look: string;
}
export type PickSource = 'start' | 'level' | 'elite' | 'boss' | 'chest' | 'course' | 'suggestion' | 'wellness';
export const PICK_SOURCES: readonly PickSource[] = ['start', 'level', 'elite', 'boss', 'chest', 'course', 'suggestion', 'wellness'];
export type Stage = 'morning' | 'roll' | 'pick' | 'shop' | 'mystery' | 'dusk' | 'over';
export const STAGES: readonly Stage[] = ['morning', 'roll', 'pick', 'shop', 'mystery', 'dusk', 'over'];
export type ShopItem = 'espresso' | 'course';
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
}
/** The contractor as it walked into a fight (enough to replay the fight exactly). */
export interface HeroSnap { hp: number; level: number; owned: Record<string, number>; revive: boolean; /** For the HUD during playback. */ xp?: number;
  /** v2: damage-over-time still ticking from the CEO's last phase (the engine's own carried-status rule, as board traps use). */
  statuses?: StatusId[] }
/** One fight's inputs. v2: the CEO's boardroom rule and which phase this is (1 is the first). */
export interface Fight { foes: FoeSpec[]; hero: HeroSnap; won: boolean; rule?: RuleId; phase?: number }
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
  mystery?: MysteryId; shop?: { bought: ShopItem[] };
  last?: DayLog;
  notes: VisitNote[];
  tally: { fights: number; kills: number; elites: number; /** Fixed elites beaten (day 10, 20, 40...). */ fixedElites: number; bosses: number; picks: number; re: number; ambushes: number;
    /** v2: Red Tape spent (a dossier star), and the Nemesis fought on day 20 (1) this visit. */
    redTape?: number; nemesis?: number };
  /** The Nemesis race (a Rival contractors mystery): the Lord decides it. */
  race?: boolean;
  /** v2 (C5): the Nemesis takes this visit's day 20 (decided when the visit starts). */
  nemesis?: boolean;
  /** Set when the visit is over: sent home by a loss, or clocked out. `day` is the furthest day survived. */
  ended?: { home: boolean; day: number };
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
}

const fail = (message: string): never => { throw new Error(message); };
const clone = (v: SiteVisitState): SiteVisitState => ({ ...v, owned: { ...v.owned }, kinds: [...v.kinds], picks: [...v.picks], notes: [...v.notes], tally: { ...v.tally } });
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
export function agentStats(v: Pick<SiteVisitState, 'agent' | 'level' | 'owned' | 'revive' | 'seniority'>, opts: { noDepts?: boolean } = {}): { stats: Stats; mods: BattleMods; heal: number; gold: number; depts: Partial<Record<Dept, number>> } {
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
  for (const [id, n] of Object.entries(v.owned)) {
    const card = visitCard(id);
    if (!card) continue;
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
  if (!opts.noDepts) for (const n of Object.values(depts)) mods.skillPower! += n! >= 3 ? 0.25 : n! >= 2 ? 0.1 : 0;
  for (const [k, value] of Object.entries(pct)) s[k as keyof Stats] *= 1 + value! / 100;
  s.crit = Math.min(100, s.crit); s.dodge = Math.min(60, s.dodge);
  return { stats: s, mods, heal, gold, depts };
}
export const maxHpOf = (v: Pick<SiteVisitState, 'agent' | 'level' | 'owned' | 'revive' | 'seniority'>) => Math.round(agentStats(v).stats.hp);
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
const chapterTheme = (chapter: number, offset = 0): ThemeId => THEME_IDS[(Math.max(1, chapter) - 1 + offset) % THEME_IDS.length]!;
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
  if (!fixedKind(v.day)) v.face = face; else delete v.face;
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
  const hp = f.hpPct === 0 ? 0 : Math.max(1, Math.round(s.hp * Math.min(100, f.hpPct ?? 100) / 100));
  return { id: `e${i}`, side: 'enemy', name: f.name ?? f.type, kind: f.cls ?? f.art ?? f.type, slot: i, role: as.role, attack: as.attack, special: f.special ?? as.special, taunt: as.taunt,
    targetsBack: as.targetsBack, stats: s, hp, ...(f.boss ? { boss: true } : {}), ...(f.look ? { look: f.look } : {}), ...(f.hoard ? { hoardPct: f.hoard } : {}) };
}
/**
 * The contractor as a battle Combatant. v2: a CEO's boardroom rule (docs/58 §8.3) acts here, on the contractor's side of
 * the fight, as plain stat and BattleMods changes (no Workplace Incidents: see `BOARDROOM_INCIDENTS`).
 */
export function agentCombatant(v: Pick<SiteVisitState, 'agent' | 'level' | 'owned' | 'revive' | 'seniority'>, hp: number, rule?: RuleId, phase = 1, statuses?: StatusId[]): { me: Combatant; mods: BattleMods; heal: number; gold: number } {
  const built = agentStats(v, { noDepts: rule === 'no_departments' });
  const cls = v.agent.cls, spec = CLASSES[cls];
  const stats = { ...built.stats }, mods = { ...built.mods, skills: [...(built.mods.skills ?? [])] };
  if (rule === 'lights_off' && phase === 1) stats.crit = 0;
  if (rule === 'objection') mods.skillPower = (mods.skillPower ?? 1) * BOARDROOM.objectionSkill;
  if (rule === 'rollback' && phase === 1) mods.skills = mods.skills.slice(1);
  if (rule === 'please_hold') stats.spd *= BOARDROOM.holdSpeed;
  if (rule === 'due_diligence') { stats.atk *= BOARDROOM.diligenceHit; stats.mag *= BOARDROOM.diligenceHit; }
  const me: Combatant = { id: 'c', side: 'crew', name: v.agent.name, kind: cls, slot: 0, role: spec.role, attack: spec.attack,
    special: VISIT.soloSpecial[cls] ?? spec.special, taunt: spec.taunt, targetsBack: spec.targetsBack, stats, hp, resist: CLASS_RESIST[cls], look: v.agent.look,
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
const battleCache = new WeakMap<object, BattleResult>();
/** Replay a fight from its inputs: the same seed, contractor and foes give the same BattleResult, event for event. */
export function fightResult(v: Pick<SiteVisitState, 'seed' | 'agent' | 'seniority'>, day: number, fight: Fight): BattleResult {
  const hit = battleCache.get(fight);
  if (hit) return hit;
  const phase = fight.phase ?? 1;
  const { me, mods } = agentCombatant({ agent: v.agent, seniority: v.seniority, level: fight.hero.level, owned: fight.hero.owned, revive: fight.hero.revive }, fight.hero.hp, fight.rule, phase, fight.hero.statuses);
  const res = simulateBattle({ crew: [me], enemies: fight.foes.map(foeCombatant), seed: `${v.seed}:d${day}${phase > 1 ? `:p${phase}` : ''}`, mods });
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
    const count = day <= 5 ? 1 : day <= 14 ? 1 + Math.floor(rng.nextFloat() * 2) : 2 + Math.floor(rng.nextFloat() * 2);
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
function runFight(v: SiteVisitState, foes: FoeSpec[], opts: { rule?: RuleId; phase?: number; statuses?: StatusId[] } = {}): { f: Fight; res: BattleResult; won: boolean } {
  const hero: HeroSnap = { hp: v.hp, level: v.level, owned: { ...v.owned }, revive: v.revive, xp: v.xp, ...(opts.statuses?.length ? { statuses: opts.statuses } : {}) };
  const f: Fight = { foes, hero, won: false, ...(opts.rule ? { rule: opts.rule } : {}), ...(opts.phase && opts.phase > 1 ? { phase: opts.phase } : {}) };
  const res = fightResult(v, v.day, f);
  v.tally.fights += opts.phase && opts.phase > 1 ? 0 : 1;
  if (res.revivesUsed) v.revive = false;
  v.hp = Math.max(0, res.finalHp.c ?? 0);
  f.won = res.winner === 'crew' && v.hp > 0;
  // A CEO's phase-1 bar going down is the phase change, not a knockout.
  v.tally.kills += res.units.filter((u, i) => u.side === 'enemy' && (res.finalHp[u.id] ?? 0) <= 0 && !(foes[i - 1]?.under)).length;
  return { f, res, won: f.won };
}
function fight(c: CompanyState, v: SiteVisitState, kind: DayKind, rng: SeededRng, log: DayLog): boolean {
  const day = v.day;
  if (kind === 'boss') {
    const rule = visitRival(v).ceo.rule.id;
    const [one, two] = ceoPhases(v, scaleAt(v, day), tierAt(v, day), day, rng);
    const p1 = runFight(v, one!, { rule, phase: 1 });
    log.fight = p1.f;
    charge(v, rule, p1.res, log);
    if (!p1.won) return false;
    const p2 = runFight(v, two!, { rule, phase: 2, statuses: carriedStatuses(p1.res) });
    log.phases = [p2.f];
    charge(v, rule, p2.res, log);
    if (!p2.won) return false;
  } else {
    const foes = foesFor(c, v, kind, rng);
    const r = runFight(v, foes);
    log.fight = r.f;
    if (kind === 'elite' && foes[0]?.cls) v.tally.nemesis = 1;
    if (!r.won) return false;
  }
  const built = agentStats(v);
  // Petty cash per member of staff beaten: a CEO counts once (its phase-1 bar is not a knockout), a returning aide once.
  const foes = [...(log.fight?.foes ?? []), ...(log.phases ?? []).flatMap(p => p.foes.filter(f => f.role === 'lord'))].filter(f => !f.under);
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

/** Resolve today: `nudge` spends a Red Tape token to move the die by one (only on a rolled day, only with a token). */
export function resolveDay(c: CompanyState, nudge: -1 | 0 | 1 = 0): CompanyState {
  const v = clone(visitOf(c, 'roll'));
  const rng = dayRng(v);
  rng.nextFloat(); // the face (drawn by rollDay)
  const log: DayLog = { day: v.day, kind: 'start' };
  let kind: DayKind;
  const fixed = fixedKind(v.day);
  if (fixed) { kind = fixed; if (nudge) fail('Red Tape bends a rolled day only.'); }
  else {
    const rolled = v.face ?? fail('No roll to resolve.');
    if (nudge) { if (v.redTape < 1) fail('No Red Tape left.'); if (rolled + nudge < 1 || rolled + nudge > 20) fail('The die only goes from 1 to 20.'); v.redTape -= 1; v.tally.redTape = (v.tally.redTape ?? 0) + 1; }
    const face = rolled + nudge;
    const read = faceKind(face, v.day);
    kind = read.kind;
    Object.assign(log, { rolled, face, ...(nudge ? { nudge } : {}), ...(read.quiet ? { quiet: true } : {}) });
  }
  log.kind = kind;
  v.kinds[v.day - 1] = kind;
  delete v.face;
  v.last = log;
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
    case 'treasure': {
      if (log.quiet) note(v, LINES.quiet);
      if (cycleDay(v.day) === VISIT.memoDay) note(v, `The leaked memo, day ${v.day}: "${visitRival(v).story.memo}"`);
      note(v, LINES.treasure);
      const r = rng.nextFloat();
      if (r < VISIT.treasure.pick) { log.treasure = 'pick'; v.picks.push('chest'); note(v, 'Inside: a training voucher.', true); }
      else if (r < VISIT.treasure.pick + VISIT.treasure.heal) { log.treasure = 'heal'; log.heal = healPct(v, VISIT.treasure.healPct); note(v, `Inside: a first-aid kit. HP +${log.heal}.`, true); }
      else { log.treasure = 'cash'; log.cash = VISIT.treasure.cash; v.cash += log.cash; note(v, `Inside: ${log.cash} petty cash.`, true); }
      break;
    }
    case 'shrine': case 'rest': {
      log.heal = healPct(v, kind === 'rest' ? VISIT.restHealPct : VISIT.shrineHealPct);
      note(v, `${kind === 'rest' ? LINES.rest(h) : LINES.shrine(h)} HP +${log.heal}.`);
      break;
    }
    case 'merchant':
      note(v, LINES.merchant);
      v.shop = { bought: [] }; v.stage = 'shop';
      return put(c, v);
    case 'mystery': {
      if (log.quiet) note(v, LINES.quiet);
      let r = rng.nextFloat(), id: MysteryId = 'rumour';
      for (const m of MYSTERY_IDS) { r -= VISIT.mysteries[m]; if (r < 0) { id = m; break; } }
      log.mystery = { id };
      v.mystery = id; v.stage = 'mystery';
      note(v, `Mystery: ${id === 'rivals' ? `${nemesisIdentity(c.seed).name} are auditing the same dungeon.` : id === 'suggestion_box' ? 'a Suggestion Box.' : id === 'wellness' ? 'the Wellness Coordinator.' : id === 'non_compete' ? 'a lawyer with a contract.' : 'a rumour at the water cooler.'}`);
      return put(c, v);
    }
  }
  return put(c, settle(v));
}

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
  delete v.offer; delete v.shop; delete v.mystery;
  v.stage = 'dusk';
  // The day is survived: its pay, and a Red Tape token every 10 days.
  v.tally.re += v.day <= VISIT.days ? VISIT.rePerDay : VISIT.rePerDayOvertime;
  if (v.day % VISIT.redTapeEvery === 0) v.redTape = Math.min(VISIT.redTapeMax, v.redTape + 1);
  return v;
}

// ---------------------------------------------------------------- picks
const weighted = (rng: SeededRng, list: number[]): number => {
  let r = rng.nextFloat() * list.reduce((t, x) => t + x, 0);
  for (let i = 0; i < list.length; i++) { r -= list[i]!; if (r < 0) return i; }
  return list.length - 1;
};
/** Cards that can be offered now: not hidden, the class's own signature only, under each card's cap, four actives at most. */
export function offerPool(v: Pick<SiteVisitState, 'agent' | 'owned'>): VisitCard[] {
  const actives = activeCount(v.owned);
  return VISIT_CARDS.filter(card => !card.hidden && (!card.cls || card.cls === v.agent.cls) && (v.owned[card.id] ?? 0) < card.max
    && (!card.active || v.owned[card.id] !== undefined || actives < VISIT.activeSlots));
}
/** Deal a hand of three from today's offer stream (`offerN` counts hands, so a reroll is a fresh hand). */
function drawOffer(v: SiteVisitState): string[] {
  const rng = createRng(v.seed, `sv-offer:${v.day}:${v.offerN}`);
  v.offerN += 1;
  const left = offerPool(v);
  const out: string[] = [];
  while (out.length < 3 && left.length) out.push(left.splice(weighted(rng, left.map(card => RARITY_WEIGHT[card.rarity] * (card.active ? ACTIVE_WEIGHT : 1))), 1)[0]!.id);
  return out;
}
function take(v: SiteVisitState, id: string) {
  const before = maxHpOf(v);
  v.owned = { ...v.owned, [id]: (v.owned[id] ?? 0) + 1 };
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
  // A pick bought at Procurement goes back to the counter.
  if (v.shop && !v.picks.length) { v.stage = 'shop'; return put(c, v); }
  return put(c, settle(v));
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

// ---------------------------------------------------------------- Procurement and mysteries
export const shopPrice = (item: ShopItem) => (item === 'espresso' ? VISIT.espresso.price : VISIT.course.price);
/** Buy at Procurement (`null` walks on). The espresso heals 40%; the training course deals a pick. One of each. */
export function buyShop(c: CompanyState, item: ShopItem | null): CompanyState {
  const v = clone(visitOf(c, 'shop'));
  const bought = v.shop?.bought ?? [];
  if (item === null) {
    if (!bought.length) note(v, 'Walked past Procurement. The machine looks hurt.', true);
    delete v.shop;
    return put(c, settle(v));
  }
  if (bought.includes(item)) fail('Procurement allows one of each per visit to the counter.');
  const price = shopPrice(item);
  if (v.cash < price) fail(`Not enough petty cash (${price} needed).`);
  v.cash -= price;
  v.shop = { bought: [...bought, item] };
  if (item === 'espresso') { const healed = healPct(v, VISIT.espresso.healPct); v.last = { ...(v.last ?? { day: v.day, kind: 'merchant' }), heal: (v.last?.heal ?? 0) + healed }; note(v, `Bought an espresso. HP +${healed}.`, true); return put(c, v); }
  note(v, 'Bought a training course.', true);
  v.picks.push('course');
  v.stage = 'pick'; v.offer = drawOffer(v);
  return put(c, v);
}
/** Whether a mystery option can be taken (signing needs a free active slot and an active not yet held). */
export function mysteryOptionOk(v: SiteVisitState, id: MysteryId, option: number): boolean {
  if (id === 'non_compete' && option === 0) return activeCount(v.owned) < VISIT.activeSlots && VISIT_CARDS.some(card => card.active && v.owned[card.id] === undefined);
  return option >= 0 && option < (id === 'rumour' ? 1 : 2);
}
/** Answer today's mystery with option `option` (each shows its odds first). */
export function chooseMystery(c: CompanyState, option: number): CompanyState {
  const v = clone(visitOf(c, 'mystery'));
  const id = v.mystery ?? fail('No mystery today.');
  if (!mysteryOptionOk(v, id, option)) fail(id === 'non_compete' ? 'No free active slot to sign for.' : 'No such choice.');
  const rng = createRng(v.seed, `sv-event:${v.day}`);
  const log: DayLog = { ...(v.last ?? { day: v.day, kind: 'mystery' }), mystery: { id, choice: option } };
  const h = v.agent.name;
  switch (id) {
    case 'suggestion_box':
      if (option === 1) { note(v, 'Walked past the Suggestion Box.', true); break; }
      if (rng.nextFloat() < VISIT.suggestionOdds) { log.mystery!.ok = true; v.picks.push('suggestion'); note(v, 'The suggestion was read. Management "loves the energy".', true); }
      else { log.mystery!.ok = false; const hurt = Math.min(v.hp - 1, Math.round(maxHpOf(v) * VISIT.suggestionHurtPct / 100)); v.hp -= Math.max(0, hurt); log.hurt = Math.max(0, hurt); note(v, `The suggestion was read aloud at the all-hands. HP \u2212${log.hurt}.`, true); }
      break;
    case 'wellness':
      if (option === 0) { log.heal = healPct(v, VISIT.wellnessHealPct); note(v, `A wellness session. HP +${log.heal}.`, true); }
      else { v.picks.push('wellness'); note(v, 'A skills workshop. Attendance was mandatory.', true); }
      break;
    case 'non_compete': {
      if (option === 1) { note(v, 'Declined the Non-compete Clause. The lawyer sulks.', true); break; }
      const free = VISIT_CARDS.filter(card => card.active && v.owned[card.id] === undefined);
      const card = free[Math.floor(rng.nextFloat() * free.length)]!;
      const before = maxHpOf(v);
      v.owned = { ...v.owned, [card.id]: VISIT.nonCompeteLevel, non_compete: (v.owned.non_compete ?? 0) + 1 };
      v.hp = Math.max(1, v.hp - (before - maxHpOf(v)));
      log.mystery!.card = card.id;
      note(v, `Signed. ${cardName(card.id)} at level ${VISIT.nonCompeteLevel}, and ${h} feels a little less healthy.`, true);
      break;
    }
    case 'rivals':
      if (option === 0) { log.xp = VISIT.rivalsXp; log.levels = gainXp(v, VISIT.rivalsXp); note(v, `Shared notes with ${nemesisIdentity(c.seed).name}. XP +${VISIT.rivalsXp}.`, true); }
      else { v.race = true; note(v, `Racing ${nemesisIdentity(c.seed).name} to the Corner Office.`, true); }
      break;
    case 'rumour':
      log.xp = VISIT.rumourXp; v.cash += VISIT.rumourCash; log.cash = VISIT.rumourCash; log.levels = gainXp(v, VISIT.rumourXp);
      { const lines = [...visitRival(v).gossip, ...GOSSIP]; note(v, lines[v.day % lines.length]!, true); }
      break;
  }
  v.last = log;
  delete v.mystery;
  return put(c, settle(v));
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
/** End the visit now and write it up (at the start or the end of a day; nothing earned is lost). */
export function clockOut(c: CompanyState): CompanyState {
  const v = clone(visitOf(c, ['morning', 'dusk']));
  v.ended = { home: false, day: v.stage === 'dusk' ? v.day : v.day - 1 };
  v.stage = 'over';
  note(v, LINES.clockOut(v.agent.name), true);
  return put(c, v);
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
  return mask ? { stars: mask, ...(fresh ? { newStars: fresh } : {}), intelPoints: STAR_INTEL * starCount(fresh) } : {};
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
/** Procurement under Auto: an espresso when hurt, then a course when affordable, then walk on. */
export function autoShop(v: SiteVisitState): ShopItem | null {
  const bought = v.shop?.bought ?? [];
  if (!bought.includes('espresso') && v.hp < maxHpOf(v) * 0.6 && v.cash >= shopPrice('espresso')) return 'espresso';
  if (!bought.includes('course') && v.cash >= shopPrice('course')) return 'course';
  return null;
}
/** Mysteries under Auto: post the suggestion, heal when below half, share notes. It never signs the Non-compete Clause. */
export function autoMystery(v: SiteVisitState): number {
  switch (v.mystery) {
    case 'wellness': return v.hp < maxHpOf(v) * 0.5 ? 0 : 1;
    case 'non_compete': return 1;
    default: return 0;
  }
}
/** One Auto step (never a Red Tape nudge, never a filing): what the screen does when nobody taps. */
export function autoStep(c: CompanyState): CompanyState {
  const v = visitOf(c);
  switch (v.stage) {
    case 'morning': return rollDay(c);
    case 'roll': return resolveDay(c, 0);
    case 'pick': { const a = autoPick(v); return a === 'reroll' ? rerollOffer(c) : chooseOffer(c, a, true); }
    case 'shop': return buyShop(c, autoShop(v));
    case 'mystery': return chooseMystery(c, autoMystery(v));
    case 'dusk': return nextDay(c);
    case 'over': return c;
  }
}
/** Play a visit to the Field Report under Auto (tests and the simulator). */
export function playOut(c: CompanyState, maxSteps = 20_000): CompanyState {
  for (let i = 0; i < maxSteps && c.siteVisit && c.siteVisit.stage !== 'over'; i++) c = autoStep(c);
  return c;
}

/** Seconds the screen takes for a visit's events at `speed` (the simulator's clock; picks and choices don't speed up). */
export function paceSeconds(e: { days: number; fixedIntros: number; beats: number; fights: number; picks: number; choices: number; events: number }, speed: number): number {
  const s = (ms: number) => ms / 1000 / speed;
  const beat = Math.max(PACE.minBeatMs, PACE.beatMs / speed) / 1000;
  return e.days * (s(PACE.walkMs) + s(PACE.rollMs + PACE.landMs) + s(PACE.duskMs)) + e.fixedIntros * s(PACE.introMs)
    + e.fights * (s(PACE.entranceMs) + s(PACE.bannerMs)) + e.beats * beat
    + e.picks * (PACE.pickMs + PACE.stampMs) / 1000 + e.choices * PACE.choiceMs / 1000 + e.events * s(PACE.eventMs);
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
  return out;
}
function repairFight(raw: unknown): Fight | undefined {
  if (!isObj(raw) || !Array.isArray(raw.foes) || !isObj(raw.hero)) return undefined;
  const foes = raw.foes.map(repairFoe);
  const h = raw.hero;
  if (!foes.length || foes.length > 5 || !foes.every(Boolean) || num(h.hp, 0, 1e12) === null) return undefined;
  const statuses = Array.isArray(h.statuses) ? STATUS_KEYS.filter(k => (h.statuses as unknown[]).includes(k)) : [];
  const out: Fight = { foes: foes as FoeSpec[], hero: { hp: h.hp as number, level: int(h.level, 1, 999, 1), owned: repairOwned(h.owned), revive: h.revive === true, ...(num(h.xp, 0, 1e9) !== null ? { xp: h.xp as number } : {}), ...(statuses.length ? { statuses } : {}) }, won: raw.won === true };
  if (RULE_IDS.includes(raw.rule as RuleId)) out.rule = raw.rule as RuleId;
  const phase = int(raw.phase, 2, 3, 0); if (phase) out.phase = phase;
  return out;
}
function repairLog(raw: unknown, day: number): DayLog | undefined {
  if (!isObj(raw) || int(raw.day, 1, VISIT.maxDay, 0) !== day || !KINDS.includes(raw.kind as DayKind)) return undefined;
  const out: DayLog = { day, kind: raw.kind as DayKind };
  for (const k of ['rolled', 'face'] as const) { const n = int(raw[k], 1, 20, 0); if (n) out[k] = n; }
  if (raw.nudge === -1 || raw.nudge === 1) out.nudge = raw.nudge;
  if (raw.quiet === true) out.quiet = true;
  for (const k of ['heal', 'cash', 'xp', 'levels', 'hurt'] as const) { const n = num(raw[k], 0, 1e9); if (n !== null) out[k] = n; }
  if (raw.treasure === 'pick' || raw.treasure === 'heal' || raw.treasure === 'cash') out.treasure = raw.treasure;
  if (isObj(raw.mystery) && (MYSTERY_IDS as readonly unknown[]).includes(raw.mystery.id)) {
    const m = raw.mystery;
    out.mystery = { id: m.id as MysteryId, ...(num(m.choice, 0, 1) !== null ? { choice: m.choice as number } : {}), ...(typeof m.ok === 'boolean' ? { ok: m.ok } : {}), ...(isVisitCard(m.card) ? { card: m.card } : {}) };
  }
  const fight = repairFight(raw.fight);
  if (fight) {
    out.fight = fight;
    const phases = Array.isArray(raw.phases) ? raw.phases.slice(0, 2).map(repairFight) : [];
    if (phases.length && phases.every(Boolean)) out.phases = phases as Fight[];
  }
  { const n = num(raw.charged, 0, 1e9); if (n !== null) out.charged = n; }
  return out;
}
/** Save repair for the visit in progress: anything the visit can't go on from means no visit (absent). */
export function repairSiteVisit(raw: unknown): SiteVisitState | undefined {
  if (!isObj(raw) || typeof raw.seed !== 'string' || !raw.seed || !isObj(raw.agent)) return undefined;
  const a = raw.agent;
  if (!(CLASS_IDS as readonly unknown[]).includes(a.cls) || typeof a.card !== 'string' || typeof a.name !== 'string' || typeof a.look !== 'string') return undefined;
  const stage = STAGES.find(s => s === raw.stage);
  const day = int(raw.day, 1, VISIT.maxDay, 0);
  if (!stage || !day) return undefined;
  const t = isObj(raw.tally) ? raw.tally : {};
  const v: SiteVisitState = {
    seed: raw.seed, no: int(raw.no, 0, 1e9), agent: { card: a.card, cls: a.cls as ClassId, name: a.name.slice(0, 60), look: a.look }, chapter: int(raw.chapter, 1, VISIT.chapters, 1),
    seniority: int(raw.seniority, 0, VISIT.seniorityMax), day, stage, hp: 0, level: int(raw.level, 1, 999, 1), xp: int(raw.xp, 0, 1e9),
    owned: repairOwned(raw.owned), revive: raw.revive === true, rerolls: int(raw.rerolls, 0, VISIT.rerolls + 1), redTape: int(raw.redTape, 0, VISIT.redTapeMax), cash: int(raw.cash, 0, 1e9),
    kinds: Array.isArray(raw.kinds) ? raw.kinds.slice(0, day).map(k => (KINDS.includes(k as DayKind) ? k as DayKind : 'enemy')) : [],
    picks: Array.isArray(raw.picks) ? raw.picks.filter((p): p is PickSource => PICK_SOURCES.includes(p as PickSource)).slice(0, 20) : [],
    offerN: int(raw.offerN, 0, 1000),
    notes: Array.isArray(raw.notes) ? raw.notes.filter((n): n is VisitNote => isObj(n) && typeof n.s === 'string' && num(n.d, 1, VISIT.maxDay) !== null).slice(-6).map(n => ({ d: n.d, s: n.s.slice(0, 200), ...(n.post === true ? { post: true } : {}) })) : [],
    tally: { fights: int(t.fights, 0, 1e6), kills: int(t.kills, 0, 1e7), elites: int(t.elites, 0, 1e6), fixedElites: int(t.fixedElites, 0, 1e6), bosses: int(t.bosses, 0, 1e6), picks: int(t.picks, 0, 1e6), re: num(t.re, 0, 1e6) ?? 0, ambushes: int(t.ambushes, 0, 1e6),
      ...(int(t.redTape, 0, 1e6) ? { redTape: int(t.redTape, 0, 1e6) } : {}), ...(t.nemesis === 1 ? { nemesis: 1 } : {}) },
  };
  if (raw.nemesis === true) v.nemesis = true;
  const max = maxHpOf(v);
  v.hp = Math.min(max, int(raw.hp, 0, 1e12, max));
  if (raw.race === true) v.race = true;
  const last = repairLog(raw.last, day);
  if (last) v.last = last;
  if (isObj(raw.ended)) v.ended = { home: raw.ended.home === true, day: int(raw.ended.day, 0, VISIT.maxDay) };
  // Stage-specific fields: a broken one falls back to a safe point of the same day.
  if (stage === 'over' && !v.ended) v.ended = { home: v.hp <= 0, day: v.hp <= 0 ? day - 1 : day };
  if (stage !== 'over' && v.hp <= 0) v.hp = 1;
  if (stage === 'roll' && !fixedKind(day)) { const f = int(raw.face, 1, 20, 0); if (f) v.face = f; else v.stage = 'morning'; }
  if (stage === 'pick') {
    const pool = new Set(offerPool(v).map(card => card.id));
    const offer = Array.isArray(raw.offer) ? raw.offer.filter((id): id is string => typeof id === 'string' && pool.has(id)) : [];
    if (!v.picks.length) v.picks = ['level'];
    v.offer = offer.length && new Set(offer).size === offer.length ? offer.slice(0, 3) : drawOffer(v);
  }
  if (stage === 'shop' || (stage === 'pick' && isObj(raw.shop))) {
    const bought = isObj(raw.shop) && Array.isArray(raw.shop.bought) ? [...new Set(raw.shop.bought.filter((x): x is ShopItem => x === 'espresso' || x === 'course'))] : [];
    v.shop = { bought };
  }
  if (stage === 'mystery') { const m = MYSTERY_IDS.find(id => id === raw.mystery); if (m) v.mystery = m; else v.stage = 'dusk'; }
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
  if (isObj(raw.last) && isObj(raw.last.agent) && typeof raw.last.agent.name === 'string' && (CLASS_IDS as readonly unknown[]).includes(raw.last.agent.cls)) out.last = raw.last as unknown as FieldReport;
  return out;
}
