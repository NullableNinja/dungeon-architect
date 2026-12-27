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
import { ladderGateLine } from './ladderGate'; // S5, building levels: the Tavern gates the ladder
import { createRng, type SeededRng } from '../../engine/rng';
import { simulateBattle, type BattleMods, type BattleResult, type Combatant } from './battle';
import { CLASSES, MONSTERS, TUNING } from './data';
import { raidPot, soulsPerHour } from './data05';
import { CLASS_RESIST, SKILL_MAX_LEVEL } from './skills';
import { CONTENT, monsterText } from './content';
import { APPEARANCES, appearanceClass, pickAppearance } from './appearances';
import { openChest } from './treasury';
import { EXIT_INTERVIEW } from './data07';
import { counterText, nemesisIdentity } from './nemesis';
import type { CompanyState } from './company';
import { CLASS_IDS, ORIGINAL_THEME_IDS, THEME_IDS, type ClassId, type MonsterId, type ThemeId } from './types';
import { EPIC_PITY, FIELD, FOE_POOLS, PACE, SETS, SET_IDS, TIER_DAYS, VISIT, VISIT_CARDS, VOUCHERS, visitCard, type DayKind, type Dept, type RolledKind } from './siteVisitData';
import { ELITE_QUOTES, GOSSIP, LINES, LORD_QUOTES, cardName, fill, setName, setTierText, type MysteryId } from './siteVisitText';
import type { Passive } from './siteVisitData';
import {
  ACTING, AMBUSH_ELITES, CHAPTERS, NEMESIS_TEXT, RULE_IDS, STAR_INTEL, budget, eliteSpecOf, nemesisDue, rivalOf, starCount, starMask, starsEarned, type EliteSpec, type RuleId,
} from './siteVisitRivals';
import type { StatusId } from './types';
import {
  autoChoice, canTake, dealEvent, dealSecret, eventById, oddsOf, priceOf, prizeDraw, prizeFaces, PRIZE_TIERS,
  type BuffKind, type FoePreset, type Op, type VisitEvent,
} from './siteVisitEvents';
import {
  BUILD_RULES, STAT_BUFFS, SUDDEN, TIMELINE_KEY, activeCount, activeSlotsOf, agentStats, cycleDay, drawOffer, effectSum, epicMeter, faceKind, fixedKind, hasEffect, maxHpOf, seniorityLevel, setCounts, todayFixed, weighted, xpNeed,
  AUTO_PRESETS, pinnable, type AutoPreset,
  type Agent, type Buff, type BuildView, type DayLog, type FieldReport, type FoeSpec, type Fight, type HeroSnap, type IntelLines, type SiteVisitDept, type SiteVisitState, type Stage,
} from './siteVisitCore';
import { agentName, deptAt, siteVisitsOpen } from './siteVisitSave';
import { ladderMilestoneLine, ladderRival, loadLadderFirms } from './rivalLadderFirms'; // C2: a ladder trip's firm (the catalog loads only while rivalLadder is on)
import { ladderChapter, ladderFoeScale, ladderOn, ladderPay, ladderPowerOf, ladderTier, nextLadderLevel, recordLadder } from './rivalLadder'; // Tommy 2026-12-27: the rival ladder
export { agentName }; // REX22-07: it lives with the save repair, which rebuilds a lost name
import { addItems, agentOnRoster, baseGrade, chapSpecial, fieldStart, kitGradeOf, recruitHero, rosterCap, rosterOf, slotKey } from './siteVisitAgents';
import {
  TERM_FOES_PCT, TERM_INTEL_PCT, TERM_TOLL_PCT, briefsAt, cleanTerms, divisionCards, divisionStart, espionageReady, hasNode, industrySpec, nodeById, pinSlotsWith, progressBriefs, termsOpen,
  type TermId, type VisitFacts,
} from './siteVisitMeta';

// The light core and the save repair load with the main game; this file re-exports them, so callers keep one import.
export * from './siteVisitCore';
export * from './siteVisitSave';
export { VISIT, VOUCHERS, PACE } from './siteVisitData';
export { CHAPTERS, rivalOf } from './siteVisitRivals';
export type { DayKind, MysteryId, RuleId };

const fail = (message: string): never => { throw new Error(message); };
const clone = (v: SiteVisitState): SiteVisitState => ({ ...v, owned: { ...v.owned }, kinds: [...v.kinds], picks: [...v.picks], notes: [...v.notes], tally: { ...v.tally }, ...(v.secretDays ? { secretDays: [...v.secretDays] } : {}),
  ...(v.buffs ? { buffs: v.buffs.map(b => ({ ...b })) } : {}), ...(v.seen ? { seen: [...v.seen] } : {}), ...(v.event ? { event: { ...v.event, ...(v.event.taken ? { taken: [...v.event.taken] } : {}) } } : {}),
  ...(v.shredded ? { shredded: [...v.shredded] } : {}), ...(v.later ? { later: [...v.later] } : {}) });
export { RULE_IDS };



export interface Applicant extends Agent { copies: number; seniority: number; days: number; best: number }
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

// Doc 57: Site Visit chapters keep the six original themes, so a visit in progress and its Lords are unchanged.
const chapterTheme = (chapter: number, offset = 0): ThemeId => ORIGINAL_THEME_IDS[(Math.max(1, chapter) - 1 + offset) % ORIGINAL_THEME_IDS.length]!;
/** v1's theme for a chapter and its Lord on `day` (a v1 save's day-30 boss still draws as its theme Lord). */
export const visitTheme = (v: Pick<SiteVisitState, 'chapter'>) => chapterTheme(v.chapter);
export const lordTheme = (v: Pick<SiteVisitState, 'chapter'>, day: number) => chapterTheme(v.chapter, Math.max(0, Math.floor(day / VISIT.bossDay) - 1));
/** v2: the visit's rival (the chapter is the rival, docs/58 §3.2). */
void loadLadderFirms(); // C2: a no-op with the switch off (the live build never requests the catalog)
/** The rival a visit plays: a ladder trip's C2 firm (name, premises, signs, CEO) over its chapter's fight; else the chapter's rival. */
export const visitRival = (v: Pick<SiteVisitState, 'chapter'> & Partial<Pick<SiteVisitState, 'ladder'>>) =>
  (v.ladder !== undefined ? ladderRival(v.ladder, rivalOf(v.chapter)) : rivalOf(v.chapter));
/** The rival a Field Report names: a ladder trip's firm, else the chapter's rival. */
export const reportRival = (r: Pick<FieldReport, 'chapter' | 'ladder'>) => (r.ladder ? ladderRival(r.ladder.level, rivalOf(r.chapter)) : rivalOf(r.chapter));
/** A ladder trip's milestone line (the firm's, on its 10th-level CEO trip) once completed; null otherwise. */
export const reportMilestone = (r: Pick<FieldReport, 'ladder'>) => (r.ladder?.completed ? ladderMilestoneLine(r.ladder.level) : null);
/** The rival's numbers: its leaning over the v1 tuning (docs/58 §3.1). */
export function tuneOf(chapter: number) {
  const t = rivalOf(chapter).tune;
  return { enemyHp: t.enemyHp ?? VISIT.enemyHp, enemyHit: t.enemyHit ?? VISIT.enemyHit, dayGrowth: t.dayGrowth ?? VISIT.dayGrowth,
    elite: t.elite ?? VISIT.elite, boss: t.boss ?? VISIT.boss, ambush: t.ambush ?? VISIT.ambush };
}

// ---------------------------------------------------------------- starting
/** v2 P9: Contract Terms to sign (only on a rival whose CEO has been beaten, docs/58 §11.3). */
/** Rival ladder: `ladder` runs that level (with the switch on, a visit with no chapter named runs the ladder's next level). */
export interface StartOptions { chapter?: number; terms?: TermId[]; ladder?: number }
/** Why a visit can't start right now (null: it can). */
export function startBlock(c: CompanyState): string | null {
  if (!siteVisitsOpen(c)) return 'Competitor Analysis opens after 3 wins in Dungeon 4.';
  if (c.siteVisit) return 'A Site Visit is already in progress.';
  // S5 (lead, Tommy's greyed "Send Yara to Brimstone"): no raid rule. A visit takes a Case Files hero and a chaperone
  // snapshot (siteVisitAgents chaperoneFor); it never touches the crew, the dungeons or c.raid, and raids never read the visit.
  return null;
}
/** Hire applicant `index` (of `applicants`) and send them on a Site Visit. */
export function startVisit(c: CompanyState, index: number, now: number, opts: StartOptions = {}): CompanyState {
  const block = startBlock(c); if (block) fail(block);
  const a = applicants(c, now)[index] ?? fail('No applicant in that spot.');
  // v2 P8 (docs/58 §5.1 [C7]): the applicant joins the roster when their slot is free, and goes as a Field Agent.
  const dept = deptAt(c, now);
  const free = dept && !agentOnRoster(dept, a.card) && !rosterOf(dept).some(x => slotKey(x.card) === slotKey(a.card)) && rosterOf(dept).length < rosterCap(c);
  return beginVisit(free ? recruitHero(c, a, now).company : c, a, now, opts);
}
/** v2 P8: send a Field Agent from the roster (docs/58 §13.1: "Send Mei to Undertow"). */
export function startAgentVisit(c: CompanyState, card: string, now: number, opts: StartOptions = {}): CompanyState {
  const block = startBlock(c); if (block) fail(block);
  const a = agentOnRoster(deptAt(c, now), card) ?? fail('Not on the roster.');
  return beginVisit(c, { card: a.card, cls: a.cls, name: a.name, look: a.look }, now, opts);
}
/** Start a visit for a given contractor (the simulator and tests pick the class directly). */
export function beginVisit(c: CompanyState, agent: Agent, now: number, opts: StartOptions = {}): CompanyState {
  const dept = deptAt(c, now) ?? { vouchers: 0, nextAt: null, started: 0, filed: 0, chapters: 1, best: {}, agents: {}, intel: 0 };
  // Rival ladder: a trip at a ladder level plays that level's rival firm as its chapter.
  const ladder = ladderOn() && (opts.ladder !== undefined || opts.chapter === undefined) ? Math.max(1, Math.floor(opts.ladder ?? nextLadderLevel(c))) : undefined;
  // building levels (docs/92): a level in a classification the Tavern has not opened can't be played (GO, Auto, old saves too)
  { const gate = ladder !== undefined ? ladderGateLine(c, ladder) : null; if (gate) fail(gate); }
  const chapter = ladder !== undefined ? ladderChapter(ladder) : Math.max(1, Math.min(dept.chapters, CHAPTERS, Math.floor(opts.chapter ?? dept.chapters)));
  const no = dept.started;
  const seed = `sv${createRng(c.seed, `sv-visit:${no}`).nextUint32().toString(36)}`;
  const seniority = seniorityLevel(dept.agents[agent.card]?.days ?? 0);
  const base: SiteVisitState = {
    seed, no, agent: { card: agent.card, cls: agent.cls, name: agent.name, look: agent.look }, chapter, seniority,
    ...(ladder !== undefined ? { ladder, ladderPower: ladderPowerOf(c, dept.agents[agent.card]?.days ?? 0, agent.card) } : {}),
    day: 1, stage: 'morning', hp: 0, level: 1, xp: 0, owned: {}, revive: false, rerolls: VISIT.rerolls, redTape: VISIT.redTapeStart, cash: 0,
    kinds: [], picks: [], offerN: 0, notes: [],
    tally: { fights: 0, kills: 0, elites: 0, fixedElites: 0, bosses: 0, picks: 0, re: 0, ambushes: 0 },
  };
  // v2 P7 (docs/58 §6.5): one Shred a visit; the agent's pins (one from Seniority 3, two from 8); the Auto-pick preset.
  if (VISIT.shreds) base.shreds = VISIT.shreds;
  const pins = (dept.agents[agent.card]?.pins ?? []).slice(0, pinSlotsWith(seniority, dept));
  if (pins.length) base.pins = pins;
  if (dept.preset && dept.preset !== 'balanced') base.preset = dept.preset;
  // v2 P8 (docs/58 §5): a Field Agent brings their perk, Training Records, Field Kit, the Album's bonus and a Chaperone.
  const fa = agentOnRoster(dept, agent.card);
  if (fa) {
    const f = fieldStart(c, dept, fa, seniority);
    Object.assign(base, { owned: f.owned, redTape: f.redTape, rerolls: f.rerolls, chaperone: f.chaperone });
  }
  // v2 P9 (docs/58 §9.2): the Intelligence Division acts from the start of every visit (the build carries Field Operations).
  applyDivision(base, dept);
  applyTerms(base, ladder === undefined && chapter <= dept.chapters && termsOpen(dept, chapter) ? cleanTerms(opts.terms) : []);
  base.hp = maxHpOf(base);
  if (nemesisDue(c.nemesis?.met, dept.nemesisSeen, chapter)) base.nemesis = true;
  return { ...c, siteVisit: base, siteVisits: { ...dept, started: no + 1 } };
}
/** The Division's start-of-visit gifts (docs/58 §9.2): Field Operations as hidden cards, rerolls, Shreds, Red Tape, Second Opinion, Supply Contract, Merger Clearance. */
function applyDivision(v: SiteVisitState, dept: SiteVisitDept) {
  const cards = divisionCards(dept);
  if (Object.keys(cards).length) v.owned = { ...v.owned, ...cards };
  const s = divisionStart(dept);
  if (s.rerolls) v.rerolls += s.rerolls;
  if (s.shreds) v.shreds = (v.shreds ?? 0) + s.shreds;
  if (s.redTape) v.redTape = Math.min(VISIT.redTapeMax, v.redTape + s.redTape);
  if (s.opinions) v.opinions = s.opinions;
  if (s.supply) v.supply = s.supply;
  if (s.mergerAt) v.mergerAt = s.mergerAt;
}
/** Contract Terms (docs/58 §11.3): one fewer reroll now; the rest act on their day. */
function applyTerms(v: SiteVisitState, terms: TermId[]) {
  if (!terms.length) return;
  v.terms = terms;
  if (terms.includes('reroll')) v.rerolls = Math.max(0, v.rerolls - 1);
}
/**
 * The Industry Report (docs/58 §12): the week's fixed visit, the same agent, rival and days for everyone. It plays with
 * no meta at all (no roster, Seniority, Field Kit, Chaperone or Division), so two friends' share cards compare fairly.
 */
export function startIndustry(c: CompanyState, u: number, now: number): CompanyState {
  const block = startBlock(c); if (block) fail(block);
  const dept = deptAt(c, now) ?? fail('Competitor Analysis is not open yet.');
  const b = briefsAt(c, dept, now).weekly.find(x => x.u === u) ?? fail('No such Industry Report.');
  const spec = industrySpec(b.week ?? 0);
  const look = pickAppearance(spec.cls, `sv-industry:${b.week ?? 0}`);
  const v: SiteVisitState = {
    seed: spec.seed, no: dept.started, agent: { card: look, cls: spec.cls, name: agentName(look, spec.cls), look }, chapter: spec.chapter, seniority: 0,
    day: 1, stage: 'morning', hp: 0, level: 1, xp: 0, owned: {}, revive: false, rerolls: VISIT.rerolls, redTape: VISIT.redTapeStart, cash: 0,
    kinds: [], picks: [], offerN: 0, notes: [], tally: { fights: 0, kills: 0, elites: 0, fixedElites: 0, bosses: 0, picks: 0, re: 0, ambushes: 0 }, industry: b.week ?? 0,
  };
  if (VISIT.shreds) v.shreds = VISIT.shreds;
  v.hp = maxHpOf(v);
  return { ...c, siteVisit: v, siteVisits: { ...dept, started: dept.started + 1, briefs: briefsAt(c, dept, now) } };
}

// ---------------------------------------------------------------- Overtime (docs/58 §11.1)
/** Milestone stamps every 10 days past 30: 10 Intel each; the CEO days (60, 90, …) are the Acting CEO's and pay a CEO's 25. */
export const OVERTIME = { stampIntel: 10, centuryDay: 90, centuryPct: 30 } as const;
const STAMP_NAMES: Record<number, string> = { 40: 'Overtime Approved', 50: 'Time and a Half', 60: 'The Acting CEO', 70: 'Double Time', 80: 'Working Weekends', 90: 'Employee of the Century' };
/** The stamp a day earns once survived (null if none). */
export function milestoneOf(day: number): { name: string; boss: boolean } | null {
  if (day <= VISIT.days || day % 10 !== 0) return null;
  return { name: STAMP_NAMES[day] ?? 'Still Here', boss: day % VISIT.bossDay === 0 };
}
/** Stamps on the way to `day` (days 40, 50, … survived; the CEO days count once beaten). */
export function stampsBy(day: number, bosses: number): number {
  let n = 0;
  for (let d = 40; d <= day; d += 10) { const m = milestoneOf(d); if (m && (!m.boss || bosses >= d / VISIT.bossDay)) n += 1; }
  return n;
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
  // v2 P7 (docs/58 §6.2): the morning walk: Business Class heals, Burnout Culture costs (never below 1 HP).
  if (v.day > 1) {
    const max = maxHpOf(v), up = effectSum(v.owned, 'walkHeal'), down = effectSum(v.owned, 'dailyHurt');
    if (up) healPct(v, up);
    if (down) v.hp = Math.max(1, v.hp - Math.round(max * down / 100));
  }
  v.stage = 'roll';
  return put(c, v);
}
/** The Red Tape choices on today's face: what −1 and +1 would make it (only the faces that exist). */
export function nudgeOptions(v: SiteVisitState): { nudge: -1 | 0 | 1; face: number; kind: RolledKind; quiet: boolean }[] {
  if (v.face === undefined) return [];
  return ([-1, 0, 1] as const).filter(n => v.face! + n >= 1 && v.face! + n <= 20).map(n => ({ nudge: n, face: v.face! + n, ...faceKind(v.face! + n, v.day) }));
}

/**
 * v2 P9, Second Opinion (the Intelligence Division, Analysis 6): once a visit, roll the d20 again and keep either face.
 * The second face comes from its own stream (`sv-opinion:` + day), so it never moves the day's other draws. Auto never asks.
 */
export function secondOpinion(c: CompanyState): CompanyState {
  const v = clone(visitOf(c, 'roll'));
  if (!v.opinions) fail('No Second Opinion left this visit.');
  if (v.face === undefined || v.face2 !== undefined) fail('There is no roll to second-guess.');
  v.face2 = 1 + Math.floor(createRng(v.seed, `sv-opinion:${v.day}`).nextFloat() * 20);
  v.opinions = v.opinions! - 1; if (!v.opinions) delete v.opinions;
  note(v, `Second Opinion: the d20 again shows ${v.face2}. Keep either.`);
  return put(c, v);
}
const scaleAt = (v: SiteVisitState, day: number) => tuneOf(v.chapter).dayGrowth ** (day - 1) * (v.ladder !== undefined ? ladderFoeScale(v.ladder) : VISIT.chapterStep ** (v.chapter - 1)) * (v.terms?.includes('foes') ? 1 + TERM_FOES_PCT / 100 : 1);
const tierAt = (v: SiteVisitState, day: number) => Math.min(FOE_POOLS.length - 1, Math.floor((day - 1) / TIER_DAYS) + (v.ladder !== undefined ? ladderTier(v.ladder) : Math.floor((v.chapter - 1) / VISIT.tierEveryChapters)));
const pickType = (rng: SeededRng, tier: number): MonsterId => { const pool = FOE_POOLS[Math.max(0, Math.min(FOE_POOLS.length - 1, tier))]!; return pool[Math.floor(rng.nextFloat() * pool.length)]!; };
/** What the player reads for a foe: its own name (an elite, a CEO, the Nemesis), else its monster's display name, never its id. */
export const foeName = (f: Pick<FoeSpec, 'name' | 'type'>): string => f.name ?? monsterText(f.type).name;
/** A stored foe label as the player reads it: an older save's raw monster id becomes the monster's display name. */
export const foeLabel = (s: string): string => CONTENT.monsters.find(m => m.id === s)?.name ?? s;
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
  return { id: `e${i}`, side: 'enemy', name: foeName(f), kind: f.cls ?? f.art ?? f.type, slot: i, role: as.role, attack: as.attack, special: f.special ?? as.special, taunt: as.taunt,
    targetsBack: as.targetsBack, stats: s, hp, ...(f.boss ? { boss: true } : {}), ...(f.look ? { look: f.look } : {}), ...(f.hoard ? { hoardPct: f.hoard } : {}) };
}
/**
 * The contractor as a battle Combatant. v2: a CEO's boardroom rule (docs/58 §8.3) acts here, on the contractor's side of
 * the fight, as plain stat and BattleMods changes (no Workplace Incidents: see `BOARDROOM_INCIDENTS`).
 */
/** v2 P7: what a fight's effects read beyond the build: an elite or CEO across the floor, and the day (Overtime). */
export interface FightCtx { elite?: boolean; day?: number }
/** A fight's context from its own inputs (so it replays): an elite or a CEO among the foes, and the day. */
export const fightCtx = (foes: readonly FoeSpec[], day: number): FightCtx => ({ ...(foes.some(f => f.role === 'elite' || f.role === 'lord') ? { elite: true } : {}), day });
export function agentCombatant(v: BuildView, hp: number, rule?: RuleId, phase = 1, statuses?: StatusId[], ot = 0, ctx: FightCtx = {}): { me: Combatant; mods: BattleMods; heal: number; gold: number } {
  const built = agentStats(v, { noDepts: rule === 'no_departments' });
  const cls = v.agent.cls, spec = CLASSES[cls];
  const stats = { ...built.stats }, mods = { ...built.mods, skills: [...(built.mods.skills ?? [])] };
  // v2 P7 (docs/58 §6.2): the build's per-fight effects, read from the fight's own inputs.
  if ((v.rules ?? BUILD_RULES) >= 2) {
    let atkPct = 0;
    if (ctx.elite) { atkPct += effectSum(v.owned, 'vsElite'); mods.thorns += effectSum(v.owned, 'vsEliteMod'); }
    if (ctx.day && ctx.day > VISIT.days) atkPct += effectSum(v.owned, 'overtimeAtk') * (ctx.day - VISIT.days);
    if (hp < built.stats.hp / 2) atkPct += effectSum(v.owned, 'lowHpAtk');
    if (atkPct) { stats.atk *= 1 + atkPct / 100; stats.mag *= 1 + atkPct / 100; }
    // v2 P8 perks (docs/58 §5.2): Hyper's early speed, Stubborn's defence below half HP.
    for (const [p, n] of effectList(v.owned)) if (p.t === 'earlySpd' && ctx.day && ctx.day <= p.until) stats.spd *= 1 + p.pct * n / 100;
    const defPct = hp < built.stats.hp / 2 ? effectSum(v.owned, 'lowHpDef') : 0;
    if (defPct) { stats.def *= 1 + defPct / 100; stats.res *= 1 + defPct / 100; }
  }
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
 * In sudden death nobody braces or patches up: specials that shield or heal swing instead (rage), and lifesteal and
 * start shields stop, on both sides. Otherwise the sturdiest side simply outlasts the clock again.
 */
export const SUSTAIN_SPECIALS: readonly string[] = ['shield_self', 'self_heal', 'heal_ally', 'regrow', 'drain', 'cleanse', 'raise', 'hoard'];
const swing = (special: string) => (SUSTAIN_SPECIALS.includes(special) ? 'rage' : special);
const battleCache = new WeakMap<object, BattleResult>();
/** Replay a fight from its inputs: the same seed, contractor and foes give the same BattleResult, event for event. */
export function fightResult(v: Pick<SiteVisitState, 'seed' | 'agent' | 'seniority'> & Partial<Pick<SiteVisitState, 'ladderPower'>>, day: number, fight: Fight): BattleResult {
  const hit = battleCache.get(fight);
  if (hit) return hit;
  const phase = fight.phase ?? 1;
  const ot = fight.ot ?? 0;
  const { me, mods } = agentCombatant({ agent: v.agent, seniority: v.seniority, ...(v.ladderPower !== undefined ? { ladderPower: v.ladderPower } : {}), level: fight.hero.level, owned: fight.hero.owned, revive: fight.hero.revive, ...(fight.hero.buffs ? { buffs: fight.hero.buffs } : {}), rules: fight.hero.rules ?? 1 },
    fight.hero.hp, fight.rule, phase, fight.hero.statuses, ot, fightCtx(fight.foes, day));
  // v2 P8 (docs/58 §5.5): the Chaperone fights behind the agent, a second crew Combatant (risk 3: the sim includes it).
  const crew = fight.hero.chap ? [me, chaperoneCombatant(fight.hero.chap, me, fight.hero.rules ?? 1)] : [me];
  // A sudden-death round keeps the engine's own Overtime from its first action (it began at action 60 of the first round).
  const res = simulateBattle({ crew, enemies: fight.foes.map(foeCombatant), seed: `${v.seed}:d${day}${phase > 1 ? `:p${phase}` : ''}${ot ? `:o${ot}` : ''}`, mods: ot ? { ...mods, overtimeFrom: 0 } : mods });
  battleCache.set(fight, res);
  return res;
}
/**
 * The Chaperone as a Combatant (docs/58 §5.5): taunt off, never the front, so no foe aims at it first; HP and defence
 * so high it cannot be the one to fall; attack and magic 1, so its own swings do no real damage. Its species skill is
 * its special (CHAP_SKILLS, stat-free), every 3rd of its actions; it acts at FIELD.chapSpeed of the agent's speed, a
 * little faster each level (Unpaid Intern ×2). Under rules 3 (CA rest) it fires none of the build's run skills: before,
 * the engine fired them for every crew member, so the Chaperone echoed them at power 1 and repeated their control
 * effects (the P8 finding, doc 58 risk 3). Fights saved under rules 1–2 keep the echo, so they replay.
 */
export function chaperoneCombatant(ch: NonNullable<HeroSnap['chap']>, me: Combatant, rules = BUILD_RULES): Combatant {
  const spec = MONSTERS[ch.type];
  const spd = me.stats.spd * FIELD.chapSpeed * (1 + FIELD.chapSpeedPerLevel * (ch.level - 1)) * (ch.mult ?? 1);
  return { id: 'k', side: 'crew', name: 'Chaperone', kind: ch.type, slot: 1, role: spec.role, attack: spec.attack, special: chapSpecial(ch.skill),
    stats: { hp: 1e9, atk: 1, def: 1e9, mag: 1, res: 1e9, spd, crit: 0, critdmg: 0, dodge: 0 }, hp: 1e9, ...(rules >= 3 ? { noSkills: true } : {}) };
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
  // docs/58 §11.1: day 90 is the Acting CEO again, 30% stronger (Employee of the Century).
  const acting = (day > VISIT.bossDay ? 1 + ACTING.statPct / 100 : 1) * (day >= OVERTIME.centuryDay ? 1 + OVERTIME.centuryPct / 100 : 1);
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
    // Contract Terms: elites bring two aides (the second from its own stream, so the first aide is the usual one).
    const second = v.terms?.includes('aides') ? [spec(pickType(createRng(v.seed, `sv-aide:${day}`), tier), 0.7, 0.8, 'aide')] : [];
    return [eliteFoe(v, e, t.elite, sc, tier), spec(pickType(rng, tier), 0.7, 0.8, 'aide'), ...second];
  }
  return ceoPhases(v, sc, tier, day, rng)[0]!;
}
/** One fight through the real battle engine; false when the contractor is sent home. */
function runFight(v: SiteVisitState, foes: FoeSpec[], opts: { rule?: RuleId; phase?: number; statuses?: StatusId[]; ot?: number } = {}): { f: Fight; res: BattleResult; won: boolean } {
  const statBuffs = (v.buffs ?? []).filter(b => STAT_BUFFS.includes(b.k)).map(b => ({ k: b.k, v: b.v }));
  const mult = v.chaperone ? Math.max(1, effectSum(v.owned, 'chaperone')) : 1;
  const hero: HeroSnap = { hp: v.hp, level: v.level, owned: { ...v.owned }, revive: v.revive, xp: v.xp, ...(opts.statuses?.length ? { statuses: opts.statuses } : {}), ...(statBuffs.length ? { buffs: statBuffs } : {}), rules: BUILD_RULES,
    ...(v.chaperone ? { chap: { type: v.chaperone.type, level: v.chaperone.level, skill: v.chaperone.skill, ...(mult > 1 ? { mult } : {}) } } : {}) };
  const f: Fight = { foes, hero, won: false, ...(opts.rule ? { rule: opts.rule } : {}), ...(opts.phase && opts.phase > 1 ? { phase: opts.phase } : {}), ...(opts.ot ? { ot: opts.ot } : {}) };
  const res = fightResult(v, v.day, f);
  const later = (opts.phase && opts.phase > 1) || opts.ot;
  v.tally.fights += later ? 0 : 1;
  // Buffs that last some fights (an espresso) count this one.
  if (v.buffs?.some(b => b.fights !== undefined) && !later) { for (const b of v.buffs) if (b.fights !== undefined) b.fights -= 1; v.buffs = v.buffs.filter(b => b.fights === undefined || b.fights > 0); if (!v.buffs.length) delete v.buffs; }
  if (res.revivesUsed) v.revive = false;
  noteMoment(v, res);
  v.hp = Math.max(0, res.finalHp.c ?? 0);
  f.won = res.winner === 'crew' && v.hp > 0;
  // A CEO's phase-1 bar going down is the phase change, not a knockout.
  // Knockouts this round (a fighter already down when it began is not one; a CEO's phase-1 bar going down is the phase change).
  const start = res.events[0]?.hp ?? [];
  const crewN = res.units.filter(u => u.side === 'crew').length; // the agent, and a Chaperone (v2 P8)
  v.tally.kills += res.units.filter((u, i) => u.side === 'enemy' && (res.finalHp[u.id] ?? 0) <= 0 && (start[i] ?? 1) > 0 && !(foes[i - crewN]?.under)).length;
  return { f, res, won: f.won };
}
/** v2 P10 (docs/58 §13.5): keep the visit's biggest hit by the agent (a skill or a plain attack) for the Field Report. */
function noteMoment(v: SiteVisitState, res: BattleResult) {
  let best = v.moment?.n ?? 0, hit: BattleResult['events'][number] | undefined;
  for (const e of res.events) if (e.kind === 'damage' && e.actor === 'c' && (e.amount ?? 0) > best && e.target && e.target !== 'c') { best = e.amount!; hit = e; }
  if (!hit) return;
  const foe = res.units.find(u => u.id === hit!.target)?.name ?? 'the rival\u2019s staff';
  v.moment = { d: v.day, n: Math.round(hit.amount!), ...(hit.special ? { by: hit.special } : {}), foe: foe.slice(0, 60) };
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
  // v2 P8 (docs/58 §5.2): a Dramatic agent's entrance heals them before an elite or the CEO.
  if (kind !== 'enemy') { const n = effectSum(v.owned, 'bossHeal'); if (n) log.heal = (log.heal ?? 0) + healPct(v, n); }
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
      // A Smug agent intimidates: the elite starts a little down (its FoeSpec keeps it, so the fight replays).
      const smug = effectSum(v.owned, 'eliteStartHp');
      if (smug && foes[0]!.hpPct === undefined) foes[0] = { ...foes[0]!, hpPct: 100 - smug };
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
  const cash = Math.round((foes.length * VISIT.cashPerFoe + effectSum(v.owned, 'fightCash')) * (1 + built.gold / 100));
  v.cash += cash; log.cash = (log.cash ?? 0) + cash;
  if (built.heal) log.heal = healPct(v, built.heal);
  afterFight(v, log);
  return true;
}
/** v2 P7 (docs/58 §6.4): the Wellness Programme's full heal, once a visit, when a fight leaves you low; P8: Second wind. */
function afterFight(v: SiteVisitState, log: DayLog) {
  const low = effectSum(v.owned, 'fullHeal');
  if (low && !v.fullHeal && v.hp > 0 && v.hp < maxHpOf(v) * low / 100) {
    v.fullHeal = true;
    log.heal = (log.heal ?? 0) + healPct(v, 100);
    note(v, 'Wellness Programme: a full heal, on the house.', true);
  }
  const wind = effectList(v.owned).find(([p]) => p.t === 'secondWind')?.[0];
  if (wind && wind.t === 'secondWind' && !v.secondWind && v.hp > 0 && v.hp < maxHpOf(v) * wind.at / 100) {
    v.secondWind = true;
    log.heal = (log.heal ?? 0) + healPct(v, wind.pct);
    note(v, `Second wind: ${v.agent.name} gets back ${wind.pct}% of their HP.`, true);
  }
}
/** The build's passive effects with their copies (no set bonuses). */
const effectList = (owned: Record<string, number>): [Passive, number][] => Object.entries(owned).flatMap(([id, n]) => (visitCard(id)?.passive ?? []).map((p): [Passive, number] => [p, n]));
/** Gildmaw's service charge: petty cash per hit the contractor takes in the boardroom. */
function charge(v: SiteVisitState, rule: RuleId, res: BattleResult, log: DayLog) {
  if (rule !== 'margin_call') return;
  const hits = res.events.filter(e => e.kind === 'damage' && e.target === 'c' && (e.amount ?? 0) > 0).length;
  const paid = Math.min(v.cash, hits * BOARDROOM.serviceCharge);
  v.cash -= paid; log.charged = (log.charged ?? 0) + paid;
}

/** The kind a future day will read as, when the track may show it (a Water Cooler, a Printer Prophecy): the die is drawn per day. */
export function previewKind(v: Pick<SiteVisitState, 'seed' | 'forced' | 'reveal'> & { day?: number; owned?: Record<string, number> }, day: number): DayKind | null {
  const fixed = todayFixed(v, day);
  if (fixed) return fixed;
  // v2 P8: a Cautious agent sees tomorrow's kind (the die is drawn per day, so it is already known).
  const peek = v.owned && v.day !== undefined ? effectSum(v.owned, 'peek') : 0;
  if (!(peek && day > v.day! && day <= v.day! + peek) && (!v.reveal || day > v.reveal)) return null;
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
  return (v.buffs ?? []).filter(b => b.k === 'rest').reduce((t, b) => t + b.v, 0) + effectSum(v.owned, 'rest');
}
/** v2 P7: Hot Desk: the first fight after a Break Room hits harder (a one-fight stat buff, kept on the fight's snapshot). */
function hotDesk(v: SiteVisitState) {
  const pct = effectSum(v.owned, 'afterRest');
  if (pct) v.buffs = [...(v.buffs ?? []).filter(b => !(b.k === 'atk' && b.fights === 1 && b.v === pct)), { k: 'atk', v: pct, fights: 1 }];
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
    v.secretDays = [...(v.secretDays ?? []), v.day].slice(-40);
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
      const name = lead.lord ? `the Lord` : lead.name ?? foeName(lead);
      const pre = kind === 'enemy' ? null : introLine(c, v, log);
      note(v, pre ?? fill(LINES.enemy[Math.floor(createRng(v.seed, `sv-line:${v.day}`).nextFloat() * LINES.enemy.length)]!, h, name));
      if (log.phases?.length) note(v, phaseLine(v, 2), true);
      if (!won) {
        // The CEO's own word when it sends the agent home (copy), before the knockout line.
        const said = kind === 'boss' && lead.role === 'lord' && !lead.lord ? visitRival(v).ceo.lines?.victory : undefined;
        if (said) note(v, `${lead.name ?? visitRival(v).ceo.name}: "${said}"`, true);
        note(v, LINES.ko(h), true); v.ended = { home: true, day: v.day - 1 }; v.stage = 'over'; return put(c, v);
      }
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
      // Contract Terms: no Break Room before the CEO (day 29 of each 30).
      if (v.terms?.includes('no_rest')) { log.heal = 0; note(v, `Contract Terms: the Break Room is closed for refurbishment. ${h} walks on.`); break; }
      log.heal = healPct(v, VISIT.restHealPct * (1 + restBonus(v) / 100));
      hotDesk(v);
      note(v, `${LINES.rest(h)} HP +${log.heal}.`);
      break;
    }
    case 'treasure': case 'shrine': case 'merchant': case 'mystery': {
      if (log.quiet) note(v, LINES.quiet);
      if (kind === 'treasure' && cycleDay(v.day) === VISIT.memoDay) note(v, `The leaked memo, day ${v.day}: "${visitRival(v).story.memo}"`);
      if (kind === 'shrine') hotDesk(v);
      // Contract Terms: a Mystery takes 5% of max HP to open (never below 1 HP).
      if (kind === 'mystery' && v.terms?.includes('toll')) { const toll = Math.round(maxHpOf(v) * TERM_TOLL_PCT / 100); v.hp = Math.max(1, v.hp - toll); log.hurt = (log.hurt ?? 0) + toll; note(v, `Contract Terms: the Mystery costs ${toll} HP to open.`); }
      const max = maxHpOf(v);
      const e = dealEvent(kind, v, visitRival(v).id, max, createRng(v.seed, `sv-deal:${v.day}`));
      if (kind === 'mystery') { if (e.kind === 'rare') { v.rareSeen = true; v.rarePity = 0; } else v.rarePity = (v.rarePity ?? 0) + 1; }
      if (!e.base || !(v.seen ?? []).includes(e.id)) v.seen = [...(v.seen ?? []), e.id];
      // Lost Property sometimes holds a Keycard as well (docs/58 §4.3).
      if (kind === 'treasure' && createRng(v.seed, `sv-key:${v.day}`).nextFloat() < VISIT.keycardChance) { v.keycards = (v.keycards ?? 0) + 1; log.keycard = true; note(v, 'Tucked behind it: a Keycard.'); }
      log.event = { id: e.id };
      const discount = kind === 'merchant' ? round3((1 - useBuff(v, 'shop') / 100) * (1 - Math.min(80, effectSum(v.owned, 'shop')) / 100)) : 1; // v2 P7: Expense Account, the Admin set
      // v2 P9, Supply Contract: the first Procurement of a visit has one item on the house.
      v.event = { id: e.id, ...(discount !== 1 ? { discount } : {}), ...(kind === 'merchant' && v.supply ? { free: true } : {}) };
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
export const eventChoiceOk = (v: SiteVisitState, i: number) => { const e = currentEvent(v); return !!e && canTake(e, i, v, maxHpOf(v), v.event?.taken, eventDiscount(v)); };
/** Today's counter price multiplier: Supply Contract's free item makes the next purchase cost nothing. */
export const eventDiscount = (v: Pick<SiteVisitState, 'event'>) => (v.event?.free ? 0 : v.event?.discount);
/** Take choice `i` of today's event: pay its cost, draw its outcome (odds on the card) and apply the outcome's ops. */
export function chooseEvent(c: CompanyState, i: number, pick = 0): CompanyState {
  const v = clone(visitOf(c, 'event'));
  const e = currentEvent(v) ?? fail('No event today.');
  if (!eventChoiceOk(v, i)) fail('That choice is not open now.');
  const ch = e.choices[i]!;
  const n = v.event!.taken?.length ?? 0;
  const rng = createRng(v.seed, n ? `sv-event:${v.day}:${n}` : `sv-event:${v.day}`);
  if (ch.cost?.cash) { v.cash -= priceOf(ch, eventDiscount(v)); if (v.event!.free) { delete v.event!.free; delete v.supply; note(v, `Supply Contract: ${ch.label.replace(/ \(\d+\)$/, '')} on the house.`, true); } }
  if (ch.cost?.redTape) { v.redTape -= ch.cost.redTape; v.tally.redTape = (v.tally.redTape ?? 0) + ch.cost.redTape; }
  const log: DayLog = { ...(v.last ?? { day: v.day, kind: 'mystery' }), event: { id: e.id, choice: i } };
  v.last = log;
  let k = 0;
  if (ch.outcomes.length > 1) {
    const bonus = ch.outcomes.some(o => o.good) ? useBuff(v, 'odds') + (e.kind === 'mystery' || e.kind === 'rare' ? effectSum(v.owned, 'odds') : 0) : 0; // v2 P7: Open-Door Policy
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
    if (v.picks.length && dealHand(v)) v.stage = 'pick'; // VQ-01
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
      case 'pact': if (!giveCopy(v, o.id)) { v.cash += 15; log.cash = (log.cash ?? 0) + 15; } else note(v, `Signed: ${cardName(o.id)}.`, true); break;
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
        // v2 P8 (docs/58 §5.4): the find goes home with the report; it is worn for the rest of the visit when it beats what is in the slot.
        // An item's copies in the build are its level above its design's own grade (1: as found), so a find is as strong as in P6.
        v.found = [...(v.found ?? []), id].slice(-12);
        const worn = Object.keys(v.owned).find(old => visitCard(old)?.kit === slot);
        if (!worn || kitGradeOf(worn, v.owned[worn] ?? 0) < kitGradeOf(id, 1)) {
          if (worn) { const before = maxHpOf(v); const { [worn]: _w, ...rest } = v.owned; v.owned = rest; v.hp = Math.max(1, Math.min(maxHpOf(v), v.hp + maxHpOf(v) - before)); }
          giveCopy(v, id);
        }
        note(v, `Field Kit: ${cardName(id)} (${slot}).`, true);
        break;
      }
      case 'redTape': v.redTape = Math.max(0, Math.min(VISIT.redTapeMax, v.redTape + o.n)); break;
      case 'reroll': if (!hasEffect(v.owned, 'noRerolls')) v.rerolls = Math.min(VISIT.rerolls + 6, v.rerolls + o.n); break; // v2 P7: Middle Management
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
        { const n = Math.round(effectSum(v.owned, 'fightCash') * (1 + built.gold / 100)); if (n) { v.cash += n; log.cash = (log.cash ?? 0) + n; } }
        afterFight(v, log);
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
        if (!free.length || activeCount(v.owned) >= activeSlotsOf(v.owned)) break;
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
  return `${lead.name ?? 'An elite'}${lead.trait ? ` (${lead.trait})` : ''}: "${eliteIntro(v, lead)}"`;
}
/** An elite's arrival line: its own (copy), else the mode's shared elite lines by day. */
export const eliteIntro = (v: Pick<SiteVisitState, 'chapter' | 'day'>, foe: FoeSpec): string => eliteSpecOf(v.chapter, foe)?.intro ?? ELITE_QUOTES[v.day % ELITE_QUOTES.length]!;
/**
 * A CEO's line at its phase card (copy): the day-30 CEO's phase 2, or the Overtime Acting CEO's (the copy's phase 3,
 * since the runtime CEO fights in two phases and the Acting CEO is its second fight). Undefined when the copy has none.
 */
export const ceoPhaseQuote = (v: Pick<SiteVisitState, 'chapter' | 'day'> & Partial<Pick<SiteVisitState, 'ladder'>>): string | undefined => {
  const lines = visitRival(v).ceo.lines;
  return v.day > VISIT.bossDay ? lines?.phase3 : lines?.phase2;
};
/** The CEO's phase card line: "Phase 2: Redundancy Round. Mortimer Coalbrook hits very hard." */
export function phaseLine(v: Pick<SiteVisitState, 'chapter' | 'day'> & Partial<Pick<SiteVisitState, 'ladder'>>, phase: 1 | 2): string {
  const ceo = visitRival(v).ceo;
  const p = v.day > VISIT.bossDay ? ceo.phases[2 - phase]! : ceo.phases[phase - 1]!;
  return `Phase ${phase}: ${p.name}. ${ceo.name} ${p.hint}.`;
}

/** After an event: the next pick owed, else the day is done. */
/**
 * v0.22 QA VQ-01 (change 20261225-claude-qa-vera-001): deal the next hand; when nothing can be offered (an Exclusivity
 * Deal with every active slot maxed) the picks owed lapse instead of leaving the visit at an empty hand for good.
 */
function dealHand(v: SiteVisitState): boolean {
  const hand = drawOffer(v);
  if (hand.length) { v.offer = hand; return true; }
  if (v.picks.length) note(v, 'Nothing left to file today: the pick lapses.', true);
  v.picks = [];
  delete v.offer;
  return false;
}
function settle(v: SiteVisitState): SiteVisitState {
  if (v.ended) { v.stage = 'over'; return v; }
  if (v.picks.length && dealHand(v)) { v.stage = 'pick'; return v; }
  delete v.offer; delete v.event;
  v.stage = 'dusk';
  // The day is survived: its pay (unless an event spent it), and a Red Tape token every 10 days.
  if (v.noPay) { delete v.noPay; v.tally.unpaid = (v.tally.unpaid ?? 0) + (v.day <= VISIT.days ? VISIT.rePerDay : VISIT.rePerDayOvertime); }
  else {
    // v2 P9 (docs/58 §10.2): a day survived with the claim already at its cap pays 1 Intel in place of the gold.
    if (v.tally.re >= VISIT.reCap) v.tally.capDays = (v.tally.capDays ?? 0) + 1;
    v.tally.re += v.day <= VISIT.days ? VISIT.rePerDay : VISIT.rePerDayOvertime;
  }
  // v2 P10 (docs/58 §11.1): an Overtime milestone stamp every 10 days past 30 (the CEO's days are the Acting CEO).
  const stamp = milestoneOf(v.day);
  if (stamp && !stamp.boss) note(v, `Overtime stamp, day ${v.day}: ${stamp.name}. +${OVERTIME.stampIntel} Intel.`, true);
  if (v.day % VISIT.redTapeEvery === 0) v.redTape = Math.min(VISIT.redTapeMax, v.redTape + 1 + effectSum(v.owned, 'redTape')); // v2 P7: the Red Tape Dispenser
  // Compound Interest pays back on day 20; buffs that last some days run out tonight.
  if (v.invest && v.day >= VISIT.investDay) { const back = Math.round(v.invest * VISIT.investReturn); v.cash += back; delete v.invest; note(v, `Compound Interest matures: ${back} petty cash.`, true); }
  if (v.buffs) { v.buffs = v.buffs.filter(b => b.until === undefined || b.until > v.day); if (!v.buffs.length) delete v.buffs; }
  return v;
}

function take(v: SiteVisitState, id: string) {
  const before = maxHpOf(v);
  const card = visitCard(id);
  const sets0 = setCounts(v.owned);
  // v2 P7 (docs/58 §6.3): a Merger replaces its evolved active; the catalyst stays and keeps its own effect.
  if (card?.merger) { const { [card.merger.active]: _merged, ...rest } = v.owned; v.owned = { ...rest, [id]: 1 }; }
  else v.owned = { ...v.owned, [id]: (v.owned[id] ?? 0) + 1 };
  // The Golden Stapler (a rare event): a passive picked comes with a second copy, up to its cap.
  if (v.stapler && card && !card.active && !card.hidden && v.owned[id]! < card.max) { v.owned = { ...v.owned, [id]: v.owned[id]! + 1 }; v.stapler -= 1; if (!v.stapler) delete v.stapler; }
  if (visitCard(id)?.passive?.some(p => p.t === 'revive')) v.revive = true;
  // v2 P7: what a card does the moment it is filed (docs/58 §6.2, §6.4).
  for (const p of card?.passive ?? []) {
    if (p.t === 'redTape') v.redTape = Math.min(VISIT.redTapeMax, v.redTape + p.n);
    if (p.t === 'noRerolls') v.rerolls = 0;
    if (p.t === 'noPassives') v.buffs = [...(v.buffs ?? []), { k: 'noPassives', v: 1, until: v.day + p.days - 1 }];
  }
  const sets1 = setCounts(v.owned);
  for (const set of SET_IDS) for (const t of SETS[set].tiers) {
    if ((sets0[set] ?? 0) >= t.n || (sets1[set] ?? 0) < t.n) continue;
    const key = SET_IDS.indexOf(set) * 10 + t.n;
    if (v.setGrants?.includes(key)) continue;
    for (const b of t.bonus) {
      if (b.t === 'reroll' && !hasEffect(v.owned, 'noRerolls')) { v.rerolls += b.n; v.setGrants = [...(v.setGrants ?? []), key]; }
      if (b.t === 'shred') { v.shreds = (v.shreds ?? 0) + b.n; v.setGrants = [...(v.setGrants ?? []), key]; }
    }
    if ((sets1[set] ?? 0) >= t.n) note(v, `${setName(set)} ×${t.n}: ${setTierText(set, SETS[set].tiers.indexOf(t))}.`, true);
  }
  // A card that changes max HP moves the current HP by the same amount (as a promotion does).
  v.hp = Math.max(1, Math.min(maxHpOf(v), v.hp + maxHpOf(v) - before));
  v.tally.picks += 1;
}
/** Keep card `index` of the hand on the table. */
export function chooseOffer(c: CompanyState, index: number, auto = false): CompanyState {
  const v = clone(visitOf(c, 'pick'));
  const id = v.offer?.[index] ?? fail('That card is not on offer.');
  // The visible Epic pity (docs/58 §6.5): a pick whose hand held no Epic counts towards the next one.
  if (epicMeter(v)) v.epicPity = v.offer!.some(k => visitCard(k)?.rarity === 'epic') ? 0 : Math.min(EPIC_PITY.max, (v.epicPity ?? 0) + 1);
  if (!v.epicPity) delete v.epicPity;
  const merger = visitCard(id)?.merger;
  take(v, id);
  v.picks.shift();
  const lv = visitCard(id)?.active ? ` (Lv ${v.owned[id]})` : '';
  if (merger) note(v, `Merger approved: ${cardName(merger.active, SKILL_MAX_LEVEL)} and ${cardName(merger.catalyst)} are now ${cardName(id)}.`, true);
  else note(v, `${auto ? 'Auto-picked' : 'Picked'} ${cardName(id, v.owned[id])}${lv}.`, true);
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
  note(v, `Shredded ${cardName(id)}. It will not come up again this visit.`, true);
  if (!dealHand(v)) { if (v.event) { v.stage = 'event'; return put(c, v); } return put(c, settle(v)); } // VQ-01
  return put(c, v);
}
/** "Revise and resubmit": a fresh hand (two a visit; never sold). */
export function rerollOffer(c: CompanyState): CompanyState {
  const v = clone(visitOf(c, 'pick'));
  if (v.rerolls < 1) fail('No rerolls left this visit.');
  v.rerolls -= 1;
  note(v, 'Revise and resubmit: three new cards.', true);
  if (!dealHand(v)) { if (v.event) { v.stage = 'event'; return put(c, v); } return put(c, settle(v)); } // VQ-01
  return put(c, v);
}

/** The Auto-pick preset (docs/58 §6.5): for this visit and the next ones. Pure; the choice of a preset never changes a draw. */
export function setPreset(c: CompanyState, preset: AutoPreset, now = 0): CompanyState {
  if (!AUTO_PRESETS.includes(preset)) fail('Unknown Auto-pick preset.');
  const dept = deptAt(c, now);
  const out: CompanyState = dept ? { ...c, siteVisits: { ...dept, ...(preset === 'balanced' ? { preset: undefined } : { preset }) } } : c;
  if (out.siteVisits && out.siteVisits.preset === undefined) { const { preset: _p, ...rest } = out.siteVisits; out.siteVisits = rest as SiteVisitDept; }
  if (!c.siteVisit) return out;
  const v = { ...c.siteVisit };
  if (preset === 'balanced') delete v.preset; else v.preset = preset;
  return { ...out, siteVisit: v };
}
/** Pin cards to an agent (docs/58 §6.5): as many as their Seniority allows (one at 3, two at 8); dealt in the first hand of a visit. */
export function setPins(c: CompanyState, card: string, pins: string[], now = 0): CompanyState {
  const dept = deptAt(c, now) ?? fail('Competitor Analysis is not open yet.');
  const rec = dept.agents[card] ?? { days: 0, best: 0 };
  const sen = seniorityLevel(rec.days);
  const cls = appearanceClass(card);
  const ok = new Set(cls ? pinnable(cls, sen).map(k => k.id) : []);
  const list = [...new Set(pins)].filter(id => ok.has(id)).slice(0, pinSlotsWith(sen, dept));
  if (pins.length && !list.length) fail('Those cards cannot be pinned.');
  const { pins: _old, ...bare } = rec;
  return { ...c, siteVisits: { ...dept, agents: { ...dept.agents, [card]: list.length ? { ...bare, pins: list } : bare } } };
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
  const leadUnit = res0.units.find(u => u.side === 'enemy')!; // after the agent and any Chaperone
  const full = lead.share ? leadUnit.maxHp / lead.share : leadUnit.maxHp;
  const leadLast = lastF.foes[0]!;
  const left = Math.max(0, last.finalHp.e0 ?? 0) + (leadLast.under ? full * leadLast.under : 0);
  return { share: Math.max(0, Math.min(1, 1 - left / full)), actions: all.reduce((t, r) => t + r.actions, 0) };
}
const ratioText = (r: number) => (r >= 10 ? 'more than 10\u00d7' : `about ${Math.round(r * 2) / 2}\u00d7`);
/** One sentence on what closes the gap (a card, a stat, an Intelligence Division node). */
export function gapFix(gap: 'damage' | 'survival', owned: Record<string, number> = {}): string {
  // v2 P9: the Intelligence Division node named is a real one (docs/58 §9.2), named only while the agent goes without it.
  const node = (card: string, id: string) => (owned[card] ? '' : ` Between visits: ${nodeById(id)!.name} in the Intelligence Division (${nodeById(id)!.cost} Intel).`);
  return gap === 'damage'
    ? `More damage closes it: level an active skill towards evolving, pair a department, or take Cross-Dept Training.${node('div_fo_2', 'fo_2')}`
    : `Staying power closes it: Office Snack Stash, Ergonomic Workshop or Blood Donation, and a Break Room before the door.${node('div_fo_1', 'fo_1')}`;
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
  const read: FightRead = { level, wins, sims, ratio: Math.round(ratio * 10) / 10, gap, line, fix: gapFix(gap, v.owned) };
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
  return { line, fix: gapFix(gap, v.owned) };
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
  // v2 P9, Industrial Espionage (docs/58 §9.3): reaching day 20 files the Nemesis intel without a voucher, once a rival.
  const spied = earned && !voucher && v.industry === undefined && espionageReady(dept, v.chapter);
  const up = itemUpgrades(v, dept);
  const report: FieldReport = {
    agent: v.agent, chapter: v.chapter, day: reached, home: ended.home, level: v.level,
    fights: v.tally.fights, kills: v.tally.kills, elites: v.tally.elites, bosses: v.tally.bosses,
    re, gold: Math.round(Math.min(VISIT.reCap, re) * raidPot(n, 1, false)), capped: re > VISIT.reCap, souls: v.tally.kills > 0 ? Math.max(1, Math.round(v.tally.kills * VISIT.soulsPerFoe * soulsPerHour(n))) : 0,
    // docs/58 §11.1: the day-60 Acting CEO adds a Supply Crate when a voucher is spent (v1's second Lord).
    voucher, crates: voucher ? 1 + (v.tally.bosses > 0 ? 1 : 0) + (v.tally.bosses > 1 ? 1 : 0) : 0, referral: voucher && v.tally.bosses > 0, intel: voucher || spied,
    ...((voucher || spied) && counter ? { intelItem: counterText(counter).item } : {}), ...(spied ? { spied: true } : {}),
    seniority: seniorityLevel(days), seniorityUp: seniorityLevel(days) > seniorityLevel(rec?.days ?? 0),
    // The Industry Report is the week's shared seed: it opens no rival and sets no personal best (docs/58 §12).
    best: v.industry === undefined && reached > (dept?.best[String(v.chapter)] ?? 0),
    ...(v.industry === undefined && v.tally.bosses > 0 && v.chapter >= (dept?.chapters ?? 1) && v.chapter < CHAPTERS ? { opened: v.chapter + 1 } : {}),
    ...(v.race ? { raceWon: v.tally.bosses > 0 } : {}),
    ...intelOf(v, dept, reached, Math.max(0, ended.day)),
    ...(v.tally.nemesis ? { nemesis: true } : {}),
    ...(v.tally.intel ? { eventIntel: v.tally.intel } : {}), ...(v.tally.prizes ? { prizes: v.tally.prizes } : {}), ...(v.tally.secrets ? { secrets: v.tally.secrets } : {}),
    ...(v.revealed ? { revealed: true } : {}), ...(v.tally.defectors ? { defectors: v.tally.defectors } : {}),
    ...(ended.partial ? { partial: true } : {}), ...(lossStory(v) ? { story: lossStory(v)! } : {}),
    ...(itemsOf(v).length ? { items: itemsOf(v) } : {}), ...(v.chaperone ? { chaperone: { name: v.chaperone.name, level: v.chaperone.level } } : {}),
    ...(v.terms?.length ? { terms: v.terms.length } : {}), ...(up.filter(Boolean).length ? { upgraded: up.filter(Boolean).length } : {}),
    // v2 P10 (docs/58 §13.5): the timeline, secret rooms, the best moment, Overtime stamps.
    timeline: v.kinds.map(k => TIMELINE_KEY[k] ?? 'f').join('').slice(0, VISIT.maxDay), ...(v.secretDays?.length ? { secretDays: [...v.secretDays] } : {}),
    ...(v.moment ? { moment: { ...v.moment } } : {}), ...(stampsBy(Math.max(0, ended.day), v.tally.bosses) ? { stamps: stampsBy(Math.max(0, ended.day), v.tally.bosses) } : {}),
    ...(v.industry !== undefined ? { industry: v.industry } : {}), ...(buildOf(v).length ? { build: buildOf(v) } : {}),
  };
  if (v.ladder === undefined) return report;
  // Rival ladder (Tommy, 2026-12-27): a completed trip (the CEO beaten) pays the level's gold (the greater of it and the
  // expense claim), its Intel and any milestone crate; a ladder trip opens no chapter pins (the ladder is the progress).
  const pay = ladderPay(c, n, v.ladder, v.tally.bosses > 0);
  const { opened: _pins, ...rest } = report;
  return { ...rest, ladder: pay, gold: Math.max(report.gold, pay.gold), crates: report.crates + pay.crates,
    ...(pay.intel ? { intelPoints: (report.intelPoints ?? 0) + pay.intel } : {}) };
}
/** The visit's build as the share card shows it: Mergers, then actives, then passives and pacts (no hidden helpers), at most 8. */
export function buildOf(v: Pick<SiteVisitState, 'owned'>): string[] {
  const ids = Object.keys(v.owned).filter(id => { const k = visitCard(id); return k && (!k.hidden || k.merger || k.group === 'pact') && id !== 'non_compete'; });
  const rank = (id: string) => (visitCard(id)!.merger ? 0 : visitCard(id)!.active ? 1 : 2);
  return [...ids].sort((a, b) => rank(a) - rank(b)).slice(0, 8);
}
/** v2 P9, Preferred Supplier (docs/58 §9.2): each Field Kit find comes one grade better, 1 in 5 (stream 'sv-kit-up:' + n). */
function itemUpgrades(v: SiteVisitState, dept: SiteVisitDept | null): boolean[] {
  const list = itemsOf(v);
  if (!hasNode(dept, 'lo_4')) return list.map(() => false);
  return list.map((d, n) => baseGrade(d) < 4 && createRng(v.seed, `sv-kit-up:${v.day}:${n}`).nextFloat() < 0.2);
}
/**
 * v2 P8 (docs/58 §5.4): the Field Kit items a visit files: everything found on it, a rare item for a CEO beaten and,
 * for each fixed elite beaten, a common one a quarter of the time (streams 'sv-kit:' + day + ':' + n).
 */
export function itemsOf(v: SiteVisitState): string[] {
  const out = [...(v.found ?? [])];
  const pick = (tier: 'common' | 'rare', n: number) => { const list = VISIT_CARDS.filter(k => k.kit && k.rarity === tier).map(k => k.id).sort(); return list[Math.floor(createRng(v.seed, `sv-kit:${v.day}:${n}`).nextFloat() * list.length)]!; };
  for (let n = 0; n < Math.min(6, v.tally.fixedElites); n++) if (createRng(v.seed, `sv-kit:${v.day}:e${n}`).nextFloat() < 0.25) out.push(pick('common', n));
  for (let n = 0; n < Math.min(3, v.tally.bosses); n++) out.push(pick('rare', 10 + n));
  return out;
}
/** docs/58 §9.1's Intel: a day survived 1, an elite 6, a CEO 25, an Overtime stamp 10, a dossier star 20 (once). */
export const INTEL = { day: 1, elite: 6, ceo: 25, star: STAR_INTEL } as const;
/**
 * The dossier stars a visit holds, the new ones, and all the Intel the visit pays (docs/58 §9.1): days, elites, CEOs,
 * Overtime stamps, new stars, event Intel and the days past the gold cap; then the Performance Bonus and Contract Terms
 * add their %. Never gold.
 */
function intelOf(v: SiteVisitState, dept: SiteVisitDept | null, reached: number, survived: number): Pick<FieldReport, 'stars' | 'newStars' | 'intelPoints' | 'intelFrom'> {
  const owned = v.owned;
  const actives = Object.keys(owned).filter(id => visitCard(id)?.active);
  const depts: Record<string, number> = {};
  for (const id of actives) { const d = visitCard(id)?.dept; if (d) depts[d] = (depts[d] ?? 0) + 1; }
  const mask = v.industry !== undefined ? 0 : starMask(starsEarned(v.chapter, { bossBeaten: v.tally.bosses > 0, day: reached, redTapeSpent: v.tally.redTape ?? 0, owned, actives, depts, cash: v.cash, cls: v.agent.cls,
    hpPct: maxHpOf(v) > 0 ? 100 * v.hp / maxHpOf(v) : 0 }));
  const had = dept?.stars?.[String(v.chapter)] ?? 0;
  const fresh = mask & ~had;
  const stamps = stampsBy(survived, v.tally.bosses) - Math.max(0, v.tally.bosses - 1); // the Acting CEO days pay a CEO's Intel, not a stamp's
  const from: IntelLines = {
    days: INTEL.day * survived, elites: INTEL.elite * v.tally.elites, ceos: INTEL.ceo * v.tally.bosses, milestones: OVERTIME.stampIntel * Math.max(0, stamps),
    stars: INTEL.star * starCount(fresh), events: v.tally.intel ?? 0, capped: v.tally.capDays ?? 0,
    // v2 P7: Performance Bonus; v2 P9: each Contract Terms clause.
    bonusPct: effectSum(owned, 'intelPct') + TERM_INTEL_PCT * (v.terms?.length ?? 0),
  };
  const intel = Math.round((from.days + from.elites + from.ceos + from.milestones + from.stars + from.events + from.capped) * (1 + from.bonusPct / 100));
  return { ...(mask ? { stars: mask } : {}), ...(fresh ? { newStars: fresh } : {}), ...(intel ? { intelPoints: intel } : {}), intelFrom: from };
}
/** What a filed visit did, for the Market Research briefs. */
function factsOf(v: SiteVisitState, r: FieldReport): VisitFacts {
  const deptLevels: VisitFacts['deptLevels'] = {};
  for (const [id, n] of Object.entries(v.owned)) { const k = visitCard(id); if (k?.dept && (k.active || k.merger)) deptLevels[k.dept] = (deptLevels[k.dept] ?? 0) + (k.merger ? SKILL_MAX_LEVEL : n); }
  return { chapter: v.chapter, day: r.day, deptLevels, merger: Object.keys(v.owned).some(id => !!visitCard(id)?.merger), elites: v.tally.elites, secrets: v.tally.secrets ?? 0,
    prize: (v.tally.prizes ?? 0) > 0, setMax: Math.max(0, ...Object.values(setCounts(v.owned)).map(n => n ?? 0)), ceo: v.tally.bosses > 0, ...(v.industry !== undefined ? { industry: v.industry } : {}) };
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
  // v2 P8: the agent's best day at this rival (the Album), kept with the pins.
  const byRival = { ...rec.byRival, [String(v.chapter)]: Math.max(rec.byRival?.[String(v.chapter)] ?? 0, r.day) };
  let out: SiteVisitDept = {
    ...dept, vouchers, nextAt: dept.nextAt ?? (vouchers < VOUCHERS.hold ? now + VOUCHERS.everyMs : null),
    filed: dept.filed + 1, intel: dept.intel + (r.intel ? 1 : 0),
    chapters: Math.max(dept.chapters, r.opened ?? 0),
    best: v.industry !== undefined ? dept.best : { ...dept.best, [String(v.chapter)]: Math.max(dept.best[String(v.chapter)] ?? 0, r.day) },
    agents: v.industry !== undefined ? dept.agents : { ...dept.agents, [v.agent.card]: { ...rec, days: rec.days + Math.max(0, (v.ended?.day ?? 0)), best: Math.max(rec.best, r.day), byRival } },
    last: r,
    ...(r.stars ? { stars: { ...dept.stars, [String(v.chapter)]: (dept.stars?.[String(v.chapter)] ?? 0) | r.stars } } : {}),
    ...(r.intelPoints ? { intelPoints: (dept.intelPoints ?? 0) + r.intelPoints } : {}),
    ...(r.nemesis && c.nemesis ? { nemesisSeen: { ...dept.nemesisSeen, [String(v.chapter)]: c.nemesis.met } } : {}),
    ...(r.revealed ? { revealed: { ...dept.revealed, [String(v.chapter)]: true } } : {}),
    ...(r.defectors ? { defectors: Math.min(VISIT.defectorsMax, (dept.defectors ?? 0) + r.defectors) } : {}),
    // v2 P8: an Exit Interview referral (a CEO beaten with a voucher) also recruits a hero at Seniority 1; the Chaperone's visits.
    ...(r.referral ? { referrals: Math.min(FIELD.referralsMax, (dept.referrals ?? 0) + 1) } : {}),
    ...(v.chaperone ? { chaps: { ...dept.chaps, [v.chaperone.key]: (dept.chaps?.[v.chaperone.key] ?? 0) + 1 } } : {}),
  };
  const up = itemUpgrades(v, dept);
  if (r.items?.length) out = addItems(out, r.items.map((d, n) => ({ d, g: baseGrade(d) + (up[n] ? 1 : 0) })), `${v.seed}:${v.day}`);
  // v2 P9: Industrial Espionage used for this rival; the Market Research briefs move on; P10: the Hall of Records.
  if (r.spied) out = { ...out, spied: { ...out.spied, [String(v.chapter)]: true } };
  out = { ...out, briefs: progressBriefs(briefsAt(c, dept, now), factsOf(v, r)) };
  const hall = { ...out.hall };
  if (r.terms && r.bosses > 0) hall.terms = { ...hall.terms, [String(v.chapter)]: Math.max(hall.terms?.[String(v.chapter)] ?? 0, r.terms) };
  if (r.best) hall.offered = Math.max(hall.offered ?? 0, r.day);
  if (Object.keys(hall).length) out = { ...out, hall };
  if (r.stamps && v.tally.bosses >= 2 && Math.max(0, v.ended?.day ?? 0) >= OVERTIME.centuryDay) out = { ...out, polaroids: (out.polaroids ?? 0) + 1 }; // day 90: the gold-frame polaroid
  const { siteVisit: _done, ...rest } = next;
  // Rival ladder: the level moves on after a completed trip; milestones add Market Share and legendary tickets.
  return r.ladder ? recordLadder({ ...rest, siteVisits: out }, r.ladder) : { ...rest, siteVisits: out };
}

// ---------------------------------------------------------------- Auto (doc 54 §4.3: competent, not optimal)
/** Auto-pick's score for a card: two departments' worth of actives levelled towards evolution, then survivability. */
/** What a passive is mostly about, for Auto (its first effect). */
const AUTO_BASE: Record<string, number> = { lifesteal: 58, heal: 52, revive: 70, hp: 48, atk: 46, def: 40, shieldStart: 42, execute: 55, skillPower: 54, doubleStrike: 38, thorns: 30, crit: 35, dodge: 33, critdmg: 25, spd: 36, gold: 5,
  // v2 P7 (docs/58 §6.2): the new passives' effects (Performance Bonus is no power at all, so Auto ranks it low).
  shop: 12, odds: 18, walkHeal: 40, vsElite: 47, vsEliteMod: 30, afterRest: 36, overtimeAtk: 22, perLevel: 44, fightCash: 20, inbox: 40, reviveAt: 58, synergy: 48, intelPct: 3,
  redTape: 18, chaperone: 15, lowHpAtk: 44, slot: 52 };
/** Auto-pick presets (docs/58 §6.5): what Damage and Survival lean towards (Balanced is v1's scores as they were). */
const DAMAGE_KEYS = new Set(['atk', 'skillPower', 'crit', 'critdmg', 'doubleStrike', 'execute', 'vsElite', 'perLevel', 'afterRest', 'overtimeAtk', 'lowHpAtk', 'synergy', 'inbox', 'spd']);
const SURVIVAL_KEYS = new Set(['lifesteal', 'heal', 'hp', 'def', 'shieldStart', 'revive', 'reviveAt', 'walkHeal', 'dodge', 'thorns', 'vsEliteMod']);
/** Auto-pick's score for a card: two departments' worth of actives levelled towards evolution, then survivability. */
export function autoScore(v: Pick<SiteVisitState, 'owned'> & { preset?: AutoPreset }, id: string, preset: AutoPreset = v.preset ?? 'balanced'): number {
  const c = visitCard(id);
  if (!c) return 0;
  // A Merger never costs anything: Auto always files it (docs/58 §6.5).
  if (c.merger) return 200;
  const owned = v.owned[id] ?? 0;
  const depts = new Map<Dept, number>();
  for (const k of Object.keys(v.owned)) { const d = visitCard(k)?.dept; if (d) depts.set(d, (depts.get(d) ?? 0) + 1); }
  const top = [...depts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const actives = activeCount(v.owned);
  const lean = preset === 'damage' ? 10 : preset === 'survival' ? -8 : 0;
  if (c.active) return (owned ? 52 + 5 * owned : actives < 2 ? 62 : 34) + (c.dept === top ? 12 : 0) + (c.active === 'meteor' || c.active === 'fireball' ? 4 : 0) + lean;
  if (c.cls) return 75;
  const p = c.passive![0]!;
  const key = p.t === 'mod' ? p.key : p.t === 'stat' ? p.stat[0]! : p.t === 'pt' ? p.stat : p.t;
  const tilt = preset === 'damage' ? (DAMAGE_KEYS.has(key) ? 15 : SURVIVAL_KEYS.has(key) ? -10 : 0) : preset === 'survival' ? (SURVIVAL_KEYS.has(key) ? 15 : DAMAGE_KEYS.has(key) ? -5 : 0) : 0;
  // v2 P7: an Epic is worth +12 to Auto (v1's +20 made the visible pity hand every visit the same Epic).
  return (AUTO_BASE[key] ?? 30) + (c.rarity === 'epic' ? 12 : 0) - 4 * owned + tilt;
}
/** The card Auto highlights (its index), or 'reroll' when the hand is weak and a Revise and resubmit is left. */
export function autoPick(v: SiteVisitState): number | 'reroll' {
  const hand = v.offer ?? [];
  let best = 0;
  hand.forEach((id, i) => { if (autoScore(v, id) > autoScore(v, hand[best]!)) best = i; });
  if (hand.length && autoScore(v, hand[best]!) < 40 && v.rerolls > 0) return 'reroll';
  // v2 P7 (docs/58 §14.3: no single card in more than 40% of winning builds): between cards Auto rates within a few
  // points of each other it takes one by the hand's own stream, so a 77-card pool does not collapse to one build.
  // Competent, not optimal (doc 54 §4.3); the highlight is the same card, and the draw is deterministic.
  const top = autoScore(v, hand[best]!);
  const near = hand.map((id, i) => ({ i, s: autoScore(v, id) })).filter(x => x.s >= top - AUTO_NEAR && x.s < 150);
  if (near.length > 1) return near[Math.floor(createRng(v.seed, `sv-auto:${v.day}:${v.offerN}:${v.picks.length}`).nextFloat() * near.length)]!.i;
  return best;
}
/** Cards Auto rates this close to its best count as a tie it breaks by the hand's own stream. */
export const AUTO_NEAR = 6;
/** The card Auto would keep without rerolling (the highlight while a reroll is still possible). */
export const autoHighlight = (v: SiteVisitState): number => { const a = autoPick({ ...v, rerolls: 0 }); return typeof a === 'number' ? a : 0; };
/** Auto picks an envelope at random (cosmetic: the prize comes from the day's own stream either way). */
export const autoPrizePick = (v: Pick<SiteVisitState, 'seed' | 'day'>) => Math.floor(createRng(v.seed, `sv-auto-pick:${v.day}`).nextFloat() * 3);
/** An event under Auto: its own rules (docs/58 §4.2): never a pact, never Red Tape; a prize game picks at random. */
export function autoEvent(v: SiteVisitState): number {
  const e = currentEvent(v);
  return e ? autoChoice(e, v, maxHpOf(v), v.event?.taken, eventDiscount(v)) : 0;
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
