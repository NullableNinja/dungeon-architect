// Competitor Analysis (docs/54, docs/58): the department's vouchers and the save repair, loaded with the main game
// (save.ts repairs a Site Visit on load; the HQ room shows the vouchers). It reads only the light core and the id
// index, never the event library or the rivals' copy, so those stay in the Site Visit screen's own chunk.
import type { CompanyState } from './company';
import { createRng } from '../../engine/rng';
import { appearanceClass, pickAppearance } from './appearances';
import { CONTENT } from './content';
import { CLASSES, MONSTERS } from './data';
import { isEarned } from './unlocks';
import { CLASS_IDS, THEME_IDS, type ClassId, type MonsterId, type StatusId, type ThemeId } from './types';
import { CHAP_SKILLS, EPIC_PITY, FIELD, KIT_SLOTS, PERSONALITY_IDS, VISIT, VOUCHERS, isVisitCard, visitCard, type ChapSkill, type DayKind, type KitSlot, type PersonalityId, type RolledKind } from './siteVisitData';
import { BUFF_KINDS, MYSTERY_IDS, PRIZE_TIER_IDS, RULE_IDS, isEventId, type BuffKind, type MysteryId, type RuleId } from './siteVisitIndex';
import {
  AUTO_PRESETS, BUILD_RULES, PICK_SOURCES, STAGES, STAT_BUFFS, SUDDEN, drawOffer, maxHpOf, mergerReady, offerPool, seniorityLevel, todayFixed, type AutoPreset,
  type Buff, type DayLog, type FieldAgent, type FieldReport, type FoeSpec, type Fight, type KitItem, type PickSource, type SiteVisitDept, type SiteVisitState, type VisitNote,
} from './siteVisitCore';
import { SKILL_MAX_LEVEL } from './skills';
import { BRANCH_IDS, BRIEFS, BRIEF_KINDS, NODES_PER_BRANCH, TERM_IDS, cleanTerms, pinSlotsWith, type Brief, type BriefKind, type BriefTrays } from './siteVisitMeta';

// ---------------------------------------------------------------- the department and its vouchers
export const siteVisitsOpen = (c: CompanyState) => isEarned(c, 'site_visits');
/** A Competitor Analysis Field Report is waiting to be filed (the visit is over); H1's next task ranks "File the report" from this. Light: no visit engine. */
export const visitReadyToFile = (c: Pick<CompanyState, 'siteVisit'>): boolean => c.siteVisit?.stage === 'over';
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
  // v2 P7: a Merger replaced its active; a save holding both keeps the Merger.
  for (const id of Object.keys(out)) { const m = visitCard(id)?.merger; if (m) delete out[m.active]; }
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
const CHAP_SKILL_IDS = Object.keys(CHAP_SKILLS) as ChapSkill[];
function repairChapSnap(raw: unknown): { type: MonsterId; level: number; skill: ChapSkill; mult?: number } | undefined {
  if (!isObj(raw) || typeof raw.type !== 'string' || !(raw.type in MONSTERS) || !CHAP_SKILL_IDS.includes(raw.skill as ChapSkill)) return undefined;
  const mult = int(raw.mult, 2, 4, 0);
  return { type: raw.type as MonsterId, level: int(raw.level, 1, FIELD.chapMaxLevel, 1), skill: raw.skill as ChapSkill, ...(mult ? { mult } : {}) };
}
function repairFight(raw: unknown): Fight | undefined {
  if (!isObj(raw) || !Array.isArray(raw.foes) || !isObj(raw.hero)) return undefined;
  const foes = raw.foes.map(repairFoe);
  const h = raw.hero;
  if (!foes.length || foes.length > 5 || !foes.every(Boolean) || num(h.hp, 0, 1e12) === null) return undefined;
  const statuses = Array.isArray(h.statuses) ? STATUS_KEYS.filter(k => (h.statuses as unknown[]).includes(k)) : [];
  const buffs = Array.isArray(h.buffs) ? h.buffs.filter(isObj).filter(b => STAT_BUFFS.includes(b.k as BuffKind) && num(b.v, -1000, 1000) !== null).slice(0, 40).map(b => ({ k: b.k as BuffKind, v: b.v as number })) : [];
  const rules = int(h.rules, 2, BUILD_RULES, 0); // v2 P7: absent (or unknown) is the v1 rules, so a saved fight replays as it was played
  const chap = repairChapSnap(h.chap); // v2 P8: the Chaperone in the fight
  const out: Fight = { foes: foes as FoeSpec[], hero: { hp: h.hp as number, level: int(h.level, 1, 999, 1), owned: repairOwned(h.owned), revive: h.revive === true, ...(num(h.xp, 0, 1e9) !== null ? { xp: h.xp as number } : {}), ...(statuses.length ? { statuses } : {}), ...(buffs.length ? { buffs } : {}), ...(rules ? { rules } : {}), ...(chap ? { chap } : {}) }, won: raw.won === true };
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
    if ((p.game === 'envelopes' || p.game === 'slots') && PRIZE_TIER_IDS.includes(p.tier as string) && Array.isArray(p.faces))
      out.prize = { game: p.game, tier: p.tier as string, re: num(p.re, 0, 10) ?? 0, faces: (p.faces as unknown[]).filter((f): f is string => typeof f === 'string').slice(0, 3).map(f => f.slice(0, 20)), pick: int(p.pick, 0, 2) };
  }
  return out;
}
const LEGACY_MYSTERY: Record<MysteryId, string> = { suggestion_box: 'M1', wellness: 'M2', non_compete: 'M3', rivals: 'M4', rumour: 'M5' };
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
 * REX22-07: a visit's agent with one unreadable field is repaired, not dropped (the visit's voucher is spent). The card
 * is the look (both are an appearance id; a walk-in's too), so either stands in for the other; the class is read from
 * the card or the look; a lost name is the card's own. Only an agent with no readable class is unrepairable.
 */
function repairAgent(raw: Record<string, unknown>, seed: string): SiteVisitState['agent'] | undefined {
  const s = (x: unknown) => (typeof x === 'string' ? x : undefined);
  const card0 = s(raw.card), look0 = s(raw.look);
  const cls = (CLASS_IDS as readonly unknown[]).includes(raw.cls) ? raw.cls as ClassId
    : (card0 !== undefined ? appearanceClass(card0) : null) ?? (look0 !== undefined ? appearanceClass(look0) : null);
  if (!cls) return undefined;
  const card = card0 ?? look0 ?? pickAppearance(cls, `${seed}:sv-agent-repair`);
  const look = look0 ?? (appearanceClass(card) ? card : pickAppearance(cls, card));
  return { card, cls, name: (s(raw.name) ?? agentName(card, cls)).slice(0, 60), look };
}
/** Save repair for the visit in progress: anything the visit can't go on from means no visit (absent). */
export function repairSiteVisit(raw: unknown): SiteVisitState | undefined {
  if (!isObj(raw) || typeof raw.seed !== 'string' || !raw.seed || !isObj(raw.agent)) return undefined;
  const agent = repairAgent(raw.agent, raw.seed);
  if (!agent) return undefined;
  // v1 saves wait at Procurement ('shop') or a mystery: both are events now (P1 and M1–M5).
  const legacy = raw.stage === 'shop' ? 'P1' : raw.stage === 'mystery' ? LEGACY_MYSTERY[raw.mystery as MysteryId] : undefined;
  const stage = legacy ? 'event' : STAGES.find(s => s === raw.stage);
  const day = int(raw.day, 1, VISIT.maxDay, 0);
  if (!stage || !day) return undefined;
  const t = isObj(raw.tally) ? raw.tally : {};
  const v: SiteVisitState = {
    seed: raw.seed, no: int(raw.no, 0, 1e9), agent, chapter: int(raw.chapter, 1, VISIT.chapters, 1),
    seniority: int(raw.seniority, 0, VISIT.seniorityMax), day, stage, hp: 0, level: int(raw.level, 1, 999, 1), xp: int(raw.xp, 0, 1e9),
    // Rival ladder (rivalLadder.ts): the trip's level (1–1,000) and the agent's power fixed at its start.
    ...(num(raw.ladder, 1, 1000) !== null ? { ladder: Math.floor(raw.ladder as number) } : {}), ...(num(raw.ladderPower, 1, 1e300) !== null ? { ladderPower: raw.ladderPower as number } : {}),
    owned: repairOwned(raw.owned), revive: raw.revive === true, rerolls: int(raw.rerolls, 0, VISIT.rerolls + 6), redTape: int(raw.redTape, 0, VISIT.redTapeMax), cash: int(raw.cash, 0, 1e9),
    kinds: Array.isArray(raw.kinds) ? raw.kinds.slice(0, day).map(k => (KINDS.includes(k as DayKind) ? k as DayKind : 'enemy')) : [],
    picks: Array.isArray(raw.picks) ? raw.picks.filter((p): p is PickSource => PICK_SOURCES.includes(p as PickSource)).slice(0, 20) : [],
    offerN: int(raw.offerN, 0, 1000),
    notes: Array.isArray(raw.notes) ? raw.notes.filter((n): n is VisitNote => isObj(n) && typeof n.s === 'string' && num(n.d, 1, VISIT.maxDay) !== null).slice(-6).map(n => ({ d: n.d, s: n.s.slice(0, 200), ...(n.post === true ? { post: true } : {}) })) : [],
    tally: { fights: int(t.fights, 0, 1e6), kills: int(t.kills, 0, 1e7), elites: int(t.elites, 0, 1e6), fixedElites: int(t.fixedElites, 0, 1e6), bosses: int(t.bosses, 0, 1e6), picks: int(t.picks, 0, 1e6), re: num(t.re, 0, 1e6) ?? 0, ambushes: int(t.ambushes, 0, 1e6),
      ...(int(t.redTape, 0, 1e6) ? { redTape: int(t.redTape, 0, 1e6) } : {}), ...(t.nemesis === 1 ? { nemesis: 1 } : {}),
      ...(int(t.intel, 0, 1e6) ? { intel: int(t.intel, 0, 1e6) } : {}), ...(num(t.prizes, 0.001, 1e3) !== null ? { prizes: num(t.prizes, 0, 1e3)! } : {}),
      ...(int(t.defectors, 0, 100) ? { defectors: int(t.defectors, 0, 100) } : {}), ...(int(t.secrets, 0, 1e4) ? { secrets: int(t.secrets, 0, 1e4) } : {}),
      ...(num(t.unpaid, 0.001, 100) !== null ? { unpaid: num(t.unpaid, 0, 100)! } : {}), ...(int(t.capDays, 0, 1e4) ? { capDays: int(t.capDays, 0, 1e4) } : {}) },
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
  { const r = int(raw.reveal, 1, VISIT.maxDay, 0); if (r) v.reveal = r; } // a past reveal shows nothing, but is kept so a save round-trips
  if (isObj(raw.forced) && int(raw.forced.day, 1, VISIT.maxDay, 0) > day - (stage === 'morning' || stage === 'roll' ? 1 : 0) && (['enemy', 'treasure', 'shrine', 'ambush'] as const).includes(raw.forced.kind as 'enemy')) v.forced = { day: int(raw.forced.day, 1, VISIT.maxDay), kind: raw.forced.kind as RolledKind };
  if (Array.isArray(raw.later)) { const l = raw.later.map(d => int(d, 1, VISIT.maxDay, 0)).filter(d => d >= day).slice(0, 10); if (l.length) v.later = l; }
  for (const k of ['noPay', 'prizeBlank', 'revealed'] as const) if (raw[k] === true) v[k] = true;
  { const n = int(raw.stapler, 0, 9); if (n) v.stapler = n; }
  // v2 P7 fields (docs/58 §6.5): each optional; anything unreadable is dropped.
  { const n = int(raw.epicPity, 0, EPIC_PITY.max); if (n) v.epicPity = n; }
  { const pins = ids(raw.pins, isVisitCard, 2).filter(id => !visitCard(id)!.hidden); if (pins.length) v.pins = pins; }
  if (AUTO_PRESETS.includes(raw.preset as AutoPreset) && raw.preset !== 'balanced') v.preset = raw.preset as AutoPreset;
  if (Array.isArray(raw.setGrants)) { const g = [...new Set(raw.setGrants.map(x => int(x, 1, 99, 0)).filter(Boolean))].slice(0, 30); if (g.length) v.setGrants = g; }
  if (raw.fullHeal === true) v.fullHeal = true;
  // v2 P8 fields (docs/58 §5): the Chaperone along, Field Kit finds, Second wind used.
  if (isObj(raw.chaperone)) { const s = repairChapSnap(raw.chaperone); const key = str(raw.chaperone.key, 40), name = str(raw.chaperone.name, 60); if (s && key && name) v.chaperone = { key, name, type: s.type, level: s.level, skill: s.skill }; }
  { const f = Array.isArray(raw.found) ? raw.found.filter((id): id is string => typeof id === 'string' && visitCard(id)?.group === 'kit').slice(-12) : []; if (f.length) v.found = f; }
  if (raw.secondWind === true) v.secondWind = true;
  // v2 P9/P10 fields (docs/58 §9–§13): each optional; anything unreadable is dropped.
  { const t = cleanTerms(raw.terms); if (t.length) v.terms = t; }
  for (const k of ['opinions', 'supply'] as const) { const n = int(raw[k], 0, 3); if (n) v[k] = n; }
  if (raw.mergerAt === 4) v.mergerAt = 4;
  { const w = int(raw.industry, 0, 1e7, -1); if (w >= 0 && typeof raw.industry === 'number') v.industry = w; }
  if (Array.isArray(raw.secretDays)) { const d = [...new Set(raw.secretDays.map(x => int(x, 1, VISIT.maxDay, 0)).filter(x => x && x <= day))].slice(-40); if (d.length) v.secretDays = d; }
  if (isObj(raw.moment)) { const m = raw.moment, d0 = int(m.d, 1, VISIT.maxDay, 0), n = num(m.n, 1, 1e15), foe = str(m.foe, 60); if (d0 && n !== null && foe) v.moment = { d: d0, n: Math.round(n), foe, ...(str(m.by, 40) ? { by: str(m.by, 40)! } : {}) }; }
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
    const ready = mergerReady(v.owned, v.mergerAt); // v2 P7: a Merger proposal is in the hand without being in the pool
    const pool = new Set([...offerPool(v).map(card => card.id), ...(ready ? [ready.id] : [])]);
    const offer = Array.isArray(raw.offer) ? raw.offer.filter((id): id is string => typeof id === 'string' && pool.has(id)) : [];
    if (!v.picks.length) v.picks = ['level'];
    v.offer = offer.length && new Set(offer).size === offer.length ? offer.slice(0, 3) : drawOffer(v);
    // v0.22 QA VQ-01: nothing can be offered (an Exclusivity Deal with every active slot maxed): the picks lapse and the
    // visit waits at the end of the day (its pay for the day is not added here), never at an empty hand.
    if (!v.offer.length) { v.picks = []; delete v.offer; v.stage = 'dusk'; }
  }
  // Today's event (and a v1 counter or mystery): an unknown one falls back to the end of the day.
  const ev = legacy ? { id: legacy, taken: raw.stage === 'shop' && isObj(raw.shop) && Array.isArray(raw.shop.bought) ? [...new Set(raw.shop.bought.map(x => (x === 'espresso' ? 0 : x === 'course' ? 1 : -1)).filter(i => i >= 0))] : [] }
    : isObj(raw.event) && isEventId(raw.event.id) ? { id: raw.event.id, taken: Array.isArray(raw.event.taken) ? [...new Set(raw.event.taken.map(i => int(i, 0, 9, -1)).filter(i => i >= 0))] : [], discount: num(raw.event.discount, 0.1, 1), free: raw.event.free === true && !!v.supply } : undefined;
  if (ev && (stage === 'event' || stage === 'pick')) v.event = { id: ev.id, ...(ev.taken.length ? { taken: ev.taken } : {}), ...('discount' in ev && ev.discount !== null && ev.discount !== undefined && ev.discount !== 1 ? { discount: ev.discount } : {}), ...('free' in ev && ev.free ? { free: true } : {}) };
  if (stage === 'event' && !v.event) v.stage = 'dusk';
  if (stage === 'pick' && v.stage === 'dusk' && v.event) v.stage = 'event'; // VQ-01: a lapsed pick bought at a counter goes back to it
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
  // v2 P9: the Intelligence Division first (Second Pin decides how many pins an agent keeps).
  const tree: NonNullable<SiteVisitDept['tree']> = {};
  if (isObj(raw.tree)) for (const b of BRANCH_IDS) { const n = int(raw.tree[b], 0, NODES_PER_BRANCH); if (n) tree[b] = n; }
  const agents: SiteVisitDept['agents'] = {};
  if (isObj(raw.agents)) for (const [k, rec] of Object.entries(raw.agents)) if (isObj(rec) && k.length <= 80) {
    agents[k] = { days: int(rec.days, 0, 1e7), best: int(rec.best, 0, VISIT.maxDay) };
    // v2 P7: the agent's pinned cards (as many as its Seniority allows; setPins checks the class).
    const pins = Array.isArray(rec.pins) ? [...new Set(rec.pins.filter((id): id is string => isVisitCard(id) && !visitCard(id)!.hidden))].slice(0, pinSlotsWith(seniorityLevel(agents[k]!.days), { tree } as SiteVisitDept)) : [];
    if (pins.length) agents[k]!.pins = pins;
    if (isObj(rec.byRival)) { const m: Record<string, number> = {}; for (const [ch, d] of Object.entries(rec.byRival)) { const n = int(Number(ch), 1, VISIT.chapters, 0), x = int(d, 1, VISIT.maxDay, 0); if (n && x) m[String(n)] = x; } if (Object.keys(m).length) agents[k]!.byRival = m; } // v2 P8
  }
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
  if (AUTO_PRESETS.includes(raw.preset as AutoPreset) && raw.preset !== 'balanced') out.preset = raw.preset as AutoPreset; // v2 P7
  // v2 P8 (docs/58 §5): the roster, the Field Kit inventory, referrals, the Chaperones' visits.
  if (Array.isArray(raw.items)) {
    const seen = new Set<string>();
    const items = raw.items.filter(isObj).filter(i => typeof i.u === 'string' && i.u.length <= 12 && !seen.has(i.u) && visitCard(i.d as string)?.group === 'kit' && seen.add(i.u as string)).slice(0, FIELD.itemsMax)
      .map((i): KitItem => ({ u: i.u as string, d: i.d as string, g: int(i.g, 1, 4, 1) }));
    if (items.length) out.items = items;
  }
  if (Array.isArray(raw.roster)) {
    const slots = new Set<string>();
    const ids = new Set((out.items ?? []).map(i => i.u)), worn = new Set<string>();
    const roster = raw.roster.filter(isObj).map((a): FieldAgent | null => {
      if (typeof a.card !== 'string' || a.card.length > 80 || !(CLASS_IDS as readonly unknown[]).includes(a.cls) || typeof a.name !== 'string' || typeof a.look !== 'string') return null;
      const cls = a.cls as ClassId;
      const slot = `${cls}_${/_b_\d+$/.test(a.card) ? 'b' : 'a'}`;
      if (slots.has(slot)) return null;
      slots.add(slot);
      const ag: FieldAgent = { card: a.card, cls, name: a.name.slice(0, 60), look: a.look.slice(0, 80), personality: (PERSONALITY_IDS as readonly unknown[]).includes(a.personality) ? a.personality as PersonalityId : 'METHODICAL' };
      const pts = int(a.points, 0, 99); if (pts) ag.points = pts;
      if (Array.isArray(a.copies)) { const cp = [...new Set(a.copies.filter((k): k is string => typeof k === 'string' && k.length <= 80 && k !== a.card))].slice(0, 64); if (cp.length) ag.copies = cp; } // VQ-02
      if (isObj(a.training)) {
        const t = a.training, tr: NonNullable<FieldAgent['training']> = {};
        if (typeof t.start === 'string' && visitCard(t.start) && !visitCard(t.start)!.hidden && !visitCard(t.start)!.cls) tr.start = t.start;
        if ((KIT_SLOTS as readonly unknown[]).includes(t.kit)) tr.kit = t.kit as KitSlot;
        if (t.redTape === true) tr.redTape = true;
        if (t.secondWind === true) tr.secondWind = true;
        if ((['paperwork', 'facilities', 'compliance'] as const).includes(t.specialism as 'paperwork')) tr.specialism = t.specialism as 'paperwork';
        if (Object.keys(tr).length) ag.training = tr;
      }
      if (isObj(a.kit)) {
        const kit: Partial<Record<KitSlot, string>> = {};
        for (const sl of KIT_SLOTS) { const u = a.kit[sl]; const item = typeof u === 'string' ? itemOf(u) : undefined; if (item && visitCard(item.d)?.kit === sl && !worn.has(item.u)) { kit[sl] = item.u; worn.add(item.u); } }
        if (Object.keys(kit).length) ag.kit = kit;
      }
      if (typeof a.chap === 'string' && a.chap.length <= 40) ag.chap = a.chap;
      return ag;
    }).filter((a): a is FieldAgent => !!a).slice(0, FIELD.rosterMax + FIELD.rosterBonusMax); // the Tavern's slots (building levels) survive a reload
    function itemOf(u: string) { return ids.has(u) ? out.items!.find(i => i.u === u) : undefined; }
    if (roster.length) out.roster = roster;
  }
  { const r = int(raw.referrals, 0, FIELD.referralsMax); if (r) out.referrals = r; }
  if (isObj(raw.chaps)) { const m: Record<string, number> = {}; for (const [k, n] of Object.entries(raw.chaps)) { const x = int(n, 1, 1e6, 0); if (k.length <= 40 && x) m[k] = x; } if (Object.keys(m).length) out.chaps = m; }
  if (isObj(raw.last) && isObj(raw.last.agent) && typeof raw.last.agent.name === 'string' && (CLASS_IDS as readonly unknown[]).includes(raw.last.agent.cls)) out.last = raw.last as unknown as FieldReport;
  // v2 P9/P10 (docs/58 §9, §11, §12): the Division, the briefs, Industrial Espionage, the Hall of Records, polaroids.
  if (Object.keys(tree).length) out.tree = tree;
  { const b = repairBriefs(raw.briefs); if (b) out.briefs = b; }
  if (isObj(raw.spied)) { const m: Record<string, boolean> = {}; for (const [k, x] of Object.entries(raw.spied)) { const ch = Number(k) <= VISIT.chapters ? int(Number(k), 1, VISIT.chapters, 0) : 0; if (ch && x === true) m[String(ch)] = true; } if (Object.keys(m).length) out.spied = m; }
  if (isObj(raw.hall)) {
    const terms = perChapter(raw.hall.terms, TERM_IDS.length), offered = int(raw.hall.offered, 0, VISIT.maxDay);
    if (terms || offered) out.hall = { ...(terms ? { terms } : {}), ...(offered ? { offered } : {}) };
  }
  { const n = int(raw.polaroids, 0, 1e4); if (n) out.polaroids = n; }
  return out;
}
const DEPT_IDS = ['paperwork', 'facilities', 'compliance'] as const;
function repairBrief(raw: unknown, weekly: boolean): Brief | null {
  if (!isObj(raw) || !BRIEF_KINDS.includes(raw.k as BriefKind) || (raw.k === 'industry') !== weekly) return null;
  const u = int(raw.u, 0, 1e9, -1), n = int(raw.n, 1, VISIT.maxDay, 0), intel = int(raw.intel, 1, 100, 0);
  if (u < 0 || typeof raw.u !== 'number' || !n || !intel) return null;
  const b: Brief = { u, k: raw.k as BriefKind, n, p: int(raw.p, 0, n), intel };
  if (b.k === 'reach') { const ch = int(raw.ch, 1, VISIT.chapters, 0); if (!ch) return null; b.ch = ch; }
  if (b.k === 'dept') { if (!(DEPT_IDS as readonly unknown[]).includes(raw.dept)) return null; b.dept = raw.dept as Brief['dept']; }
  if (b.k === 'industry') { if (typeof raw.week !== 'number') return null; b.week = int(raw.week, 0, 1e7); }
  if (raw.done === true || b.p >= b.n) { b.done = true; b.p = b.n; }
  return b;
}
/** Market Research trays: briefs that can't be read are dropped (a tray with room deals again tomorrow). */
function repairBriefs(raw: unknown): BriefTrays | undefined {
  if (!isObj(raw)) return undefined;
  const list = (x: unknown, weekly: boolean, hold: number) => { const seen = new Set<number>(); return (Array.isArray(x) ? x.map(b => repairBrief(b, weekly)) : []).filter((b): b is Brief => !!b && !seen.has(b.u) && !!seen.add(b.u)).slice(0, hold); };
  const daily = list(raw.daily, false, BRIEFS.dailyHold), weekly = list(raw.weekly, true, BRIEFS.weeklyHold);
  const nd = num(raw.nextDay, 0, 1e7), nw = num(raw.nextWeek, 0, 1e7);
  return { daily, weekly, nextDay: nd === null ? null : Math.floor(nd), nextWeek: nw === null ? null : Math.floor(nw), dealt: Math.max(int(raw.dealt, 0, 1e9), 1 + Math.max(-1, ...[...daily, ...weekly].map(b => b.u))) };
}
