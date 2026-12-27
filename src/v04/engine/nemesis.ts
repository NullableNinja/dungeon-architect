// v1.0 "make it special" #2 (docs/50_RIVALS_AND_BOARD_MEETINGS.md): the Nemesis, one named hero party per company that
// returns at raid 3 of every new Headquarters dungeon from Dungeon 4, remembers the last fight and brings one counter
// to whatever beat it. Deterministic from the company seed; everything it remembers is in the optional `nemesis` save
// field (repaired on load; absent = never met). Copy is the lead developer's draft for the narrative owner.
import { createRng } from '../../engine/rng';
import { CONTENT } from './content';
import { featureOn } from './features'; // names2
import { heroName2 } from './names2'; // names2
import { pickAppearance } from './appearances'; // names2
import { trapText } from './content05';
import { STANCE_TEXT, isStanceId, type StanceId } from './battleControls';
import { fileCard } from './album';
import type { CompanyState } from './company';
import type { Hero } from './heroes';
import { CLASSES } from './data';
import { TRAP_IDS, type ClassId, type Stats, type TrapId } from './types';

/** Tuning (docs/50 §2). `on` exists for paired simulations only (the shipped game never turns it off). */
export const NEMESIS = {
  on: true,
  /** The first dungeon it visits, and the raid slot (a raid number, so a retry of that slot meets it again). */
  fromDungeon: 4, raidNo: 3,
  /** Its edge over the slot's ordinary party, % HP and % attack/magic. */
  hpPct: 8, atkPct: 4,
  /** "It levels with you": +% HP and attack for every time you have beaten it, up to `grudgeMax` times. */
  grudgePct: 3, grudgeMax: 2,
  /** The counter to a trap: that trap deals this % of its damage to them. */
  trapCounterPct: 50,
  /** A trap counts as what beat them when it dealt at least this % of the party's total max HP in the raid. */
  trapCausePct: 25,
};

/** What beat the Nemesis last time: a trap, or the stance of the fight that downed the last of them. */
export type NemesisCause = { kind: 'trap'; trap: TrapId } | { kind: 'stance'; stance: StanceId };
export interface NemesisState {
  /** Visits so far (each new dungeon is one visit, however many attempts it takes) and the dungeon of the latest. */
  met: number; at: number;
  /** Times your dungeon beat it, and times it got away (a loss or a Leave). */
  beaten: number; escaped: number;
  /** The last fight with it: where, who won (`won` = your crew won) and, on a win, what beat it. */
  last?: { dungeon: number; won: boolean; by?: NemesisCause };
  /** The counter it brings: the cause of its last defeat (kept until it is beaten again). */
  counter?: NemesisCause;
}
/** Carried on a Nemesis raid (optional; absent on every other raid). */
export interface RaidNemesis {
  visit: number; retry: boolean; counter?: NemesisCause;
  /** HP its heroes lost to each trap this raid, and the stance of the latest fight (for "what beat it"). */
  trapHp?: Partial<Record<TrapId, number>>; stance?: StanceId;
}
/** On the statement of a Nemesis raid. */
export interface NemesisOutcome { defeated: boolean; beaten: number; met: number; by?: NemesisCause; filed?: boolean }

// ---------- identity (deterministic from the company seed) ----------
const PARTY_NAMES = ['The Compliance Committee', 'The Mystery Shoppers', 'The Efficiency Consultants', 'The Health and Safety Board',
  'The Due Diligence Team', 'The Quality Circle', 'The Process Improvement Group', 'The Internal Review'] as const;
/** Each template has a front line and a healer or bard, so the party is never crew-proof (docs/44 §6.6). */
const TRIOS: readonly (readonly ClassId[])[] = [['knight', 'mage', 'cleric'], ['paladin', 'rogue', 'bard'], ['knight', 'ranger', 'cleric'],
  ['paladin', 'mage', 'bard'], ['barbarian', 'ranger', 'cleric'], ['knight', 'rogue', 'bard']];
export interface NemesisMember { name: string; classId: ClassId; personalityId: string; key: string }
export interface NemesisIdentity { name: string; slug: string; leader: string; members: NemesisMember[] }
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cache = new Map<string, NemesisIdentity>();
/** The company's own seed, before any buyout suffix (`seed~b2`): the Nemesis follows the company through a sale. */
export const companyRoot = (seed: string) => seed.split('~')[0]!;
export function nemesisIdentity(companySeed: string): NemesisIdentity {
  const seed = companyRoot(companySeed);
  const hit = cache.get(seed);
  if (hit) return hit;
  const rng = createRng(seed, 'v1-nemesis');
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rng.nextFloat() * list.length)]!;
  const name = pick(PARTY_NAMES);
  const used = new Set<string>();
  const members = pick(TRIOS).map((classId, i): NemesisMember => {
    const title = pick(CONTENT.adventurers.classes.find(c => c.id === classId)?.titles ?? ['']);
    let first = pick(CONTENT.adventurers.firstNames);
    for (let k = 0; k < 5 && used.has(first); k++) first = pick(CONTENT.adventurers.firstNames);
    used.add(first);
    const personalityId = pick(CONTENT.adventurers.personalities).id;
    // names2: the draws above stay (so the trio and its personalities are unchanged); the name and title agree with each
    // other and with the look keyed by the name (heroes.ts keys a cast member's look by its key).
    const full = !featureOn('names2') ? `${title} ${first}`.trim()
      : heroName2(`nemesis:${seed}:${i}`, classId, personalityId, f => pickAppearance(classId, `nemesis:${slug(name)}:${i}:${f}`)).full;
    return { name: full, classId, personalityId, key: `nemesis:${slug(name)}:${i}:${full}` };
  });
  const id: NemesisIdentity = { name, slug: slug(name), leader: members[0]!.name, members };
  cache.set(seed, id);
  return id;
}
/** The Case Files entry a win files (once): not on any page, so it never counts towards a page or a shred. */
export const nemesisCardId = (seed: string) => `nemesis:${nemesisIdentity(seed).slug}`;

// ---------- when it comes ----------
/** Whether raid `raidNo` of HQ dungeon `n` (not a replay, not a division) is the Nemesis's slot. */
export function isNemesisSlot(n: number, raidNo: number, total: number, replay: boolean, hq: boolean): boolean {
  return NEMESIS.on && hq && !replay && n >= NEMESIS.fromDungeon && raidNo === NEMESIS.raidNo && total > NEMESIS.raidNo;
}
/** The visit a raid in dungeon `n` would be (a retry in the same dungeon is the same visit). */
export function nemesisVisit(c: Pick<CompanyState, 'nemesis'>, n: number): { visit: number; retry: boolean } {
  const s = c.nemesis;
  if (s && s.at === n) return { visit: Math.max(1, s.met), retry: true };
  return { visit: (s?.met ?? 0) + 1, retry: false };
}
// ---------- the counter ----------
const TRAP_GEAR: Record<TrapId, string> = {
  spikes: 'steel-toed boots', fire_jet: 'fireproof blankets', ice_floor: 'traction boots', lightning_rod: 'insulated soles', poison_gas: 'respirators', net: 'net shears',
};
const STANCE_GEAR: Record<StanceId, { item: string; what: string; stats: Partial<Record<keyof Stats, number>>; role?: 'support' }> = {
  allout: { item: 'reinforced shields', what: 'armour +25%', stats: { def: 25, res: 25 } },
  hold: { item: 'a portable ram', what: 'attack +15%', stats: { atk: 15, mag: 15 } },
  protect: { item: 'sprint boots', what: 'speed +15%', stats: { spd: 15 } },
  focus_healer: { item: 'a dedicated healer’s guard', what: 'their healer +40% HP', stats: { hp: 40 }, role: 'support' },
  balanced: { item: 'a fortifying tonic', what: 'HP +10%', stats: { hp: 10 } },
};
/** "steel-toed boots" and what they do ("Your Spikes deal half damage to them"). */
export function counterText(cause: NemesisCause): { item: string; effect: string } {
  if (cause.kind === 'trap') return { item: TRAP_GEAR[cause.trap], effect: `Damage from ${trapText(cause.trap).name}: ${NEMESIS.trapCounterPct === 50 ? 'half' : `${NEMESIS.trapCounterPct}%`} against this party.` };
  const g = STANCE_GEAR[cause.stance];
  return { item: g.item, effect: `Counter to ${STANCE_TEXT[cause.stance].name}: ${g.what}.` };
}
export const causeName = (cause: NemesisCause) => (cause.kind === 'trap' ? trapText(cause.trap).name : STANCE_TEXT[cause.stance].name);
/** Damage multiplier for `trap` against this raid's heroes (the counter to a trap; 1 otherwise). */
export const nemesisTrapMult = (r: { nemesis?: RaidNemesis }, trap: TrapId): number =>
  (r.nemesis?.counter?.kind === 'trap' && r.nemesis.counter.trap === trap ? NEMESIS.trapCounterPct / 100 : 1);

/** Its edge, the grudge and a stance counter on the slot's heroes (no rng: the party is otherwise the slot's own). */
export function nemesisHeroes(heroes: Hero[], beaten: number, counter?: NemesisCause): Hero[] {
  const grudge = NEMESIS.grudgePct * Math.min(NEMESIS.grudgeMax, Math.max(0, beaten));
  const hpPct = NEMESIS.hpPct + grudge, atkPct = NEMESIS.atkPct + grudge;
  const gear = counter?.kind === 'stance' ? STANCE_GEAR[counter.stance] : null;
  return heroes.map(h => {
    const extra = gear && (!gear.role || CLASSES[h.classId].role === gear.role) ? gear.stats : {};
    const mult = (key: keyof Stats, base: number) => 1 + (base + (extra[key] ?? 0)) / 100;
    const stats = { ...h.stats };
    stats.hp = Math.round(stats.hp * mult('hp', hpPct) * 10) / 10;
    stats.atk = Math.round(stats.atk * mult('atk', atkPct) * 10) / 10;
    stats.mag = Math.round(stats.mag * mult('mag', atkPct) * 10) / 10;
    for (const key of ['def', 'res', 'spd'] as const) if (extra[key]) stats[key] = Math.round(stats[key] * mult(key, 0) * 10) / 10;
    const maxHp = Math.max(1, Math.round(h.maxHp * mult('hp', hpPct)));
    return { ...h, stats, maxHp, hp: maxHp };
  });
}

// ---------- what it says ----------
/**
 * The leader's mid-raid aside, one per raid against it in turn (v1 W7 line-pool rule: no line repeats within a
 * session). Indexed by the raids it has played (met + beaten + escaped), so a run of retries walks the list.
 */
const NEMESIS_MID: readonly ((leader: string) => string)[] = [
  l => `${l} is noting the boss room on the inspection form.`,
  l => `${l} has found a second clipboard and is using both.`,
  l => `${l} is photographing your fire exits. All of them.`,
  l => `${l} is measuring the corridor against the notes from last time.`,
  l => `${l} asks who signed off on the traps, and writes the answer down.`,
  l => `${l} is timing your crew with a stopwatch.`,
];
export const nemesisMidLine = (leader: string, raids: number) => NEMESIS_MID[((Math.floor(raids) % NEMESIS_MID.length) + NEMESIS_MID.length) % NEMESIS_MID.length]!(leader);
export interface NemesisLines { intro: string; goal: string; midLine: string; heroesWin: string; heroesLose: string }
/** The party's lines for this visit, from what it remembers. */
export function nemesisLines(c: Pick<CompanyState, 'seed' | 'nemesis'>, retry: boolean): NemesisLines {
  const id = nemesisIdentity(c.seed), s = c.nemesis, last = s?.last;
  let intro: string;
  if (!s || !last) intro = `We’re ${id.name}, here on a Head Office inspection. Please direct us to the vault.`;
  else if (retry && !last.won) intro = 'We left the file open. Shall we resume the inspection?';
  else if (last.won && last.by) intro = `Our last report cited ${last.by.kind === 'trap' ? `the ${causeName(last.by)}` : `your ${causeName(last.by)} crew`}. We brought ${counterText(last.by).item}.`;
  else if (last.won) intro = 'We reviewed the last inspection. This one has a revised plan.';
  else intro = `We took gold from Dungeon ${last.dungeon}. The receipt is attached.`;
  return {
    intro, goal: `${id.name} has opened another inspection.`,
    midLine: nemesisMidLine(id.leader, (s?.met ?? 0) + (s?.beaten ?? 0) + (s?.escaped ?? 0)),
    heroesWin: 'We’ll file the receipt and see you at the next dungeon.',
    heroesLose: (s?.beaten ?? 0) >= 2 ? 'Put this dungeon on the standing agenda.' : 'Add a follow-up to the agenda.',
  };
}

// ---------- settling a raid ----------
/** What beat it: the trap that took most of its HP (≥ `trapCausePct`% of the party), else the last fight's stance. */
export function nemesisCause(r: { nemesis?: RaidNemesis; heroes: Pick<Hero, 'maxHp'>[] }): NemesisCause {
  const total = r.heroes.reduce((t, h) => t + h.maxHp, 0);
  const hits = Object.entries(r.nemesis?.trapHp ?? {}) as [TrapId, number][];
  const top = hits.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
  if (top && total > 0 && (top[1] / total) * 100 >= NEMESIS.trapCausePct) return { kind: 'trap', trap: top[0] };
  return { kind: 'stance', stance: r.nemesis?.stance ?? 'balanced' };
}
/** Record the end of a Nemesis raid: who won, what beat it, and its Case Files entry (filed once, the first win). */
export function settleNemesis(c: CompanyState, r: { dungeon: number; nemesis?: RaidNemesis; heroes: Pick<Hero, 'maxHp'>[] }, won: boolean): { company: CompanyState; outcome?: NemesisOutcome } {
  if (!r.nemesis) return { company: c };
  const s: NemesisState = c.nemesis ?? { met: r.nemesis.visit, at: r.dungeon, beaten: 0, escaped: 0 };
  if (!won) {
    const next: NemesisState = { ...s, escaped: s.escaped + 1, last: { dungeon: r.dungeon, won: false } };
    return { company: { ...c, nemesis: next }, outcome: { defeated: false, beaten: next.beaten, met: next.met } };
  }
  const by = nemesisCause(r);
  const next: NemesisState = { ...s, beaten: s.beaten + 1, last: { dungeon: r.dungeon, won: true, by }, counter: by };
  const card = nemesisCardId(c.seed);
  const filed = !(c.album?.[card]);
  const company = filed ? fileCard({ ...c, nemesis: next }, card) : { ...c, nemesis: next };
  return { company, outcome: { defeated: true, beaten: next.beaten, met: next.met, by, ...(filed ? { filed: true } : {}) } };
}

// ---------- saves ----------
const whole = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n >= 0 ? Math.floor(n) : null);
export function repairCause(raw: unknown): NemesisCause | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as { kind?: unknown; trap?: unknown; stance?: unknown };
  if (o.kind === 'trap' && (TRAP_IDS as readonly unknown[]).includes(o.trap)) return { kind: 'trap', trap: o.trap as TrapId };
  if (o.kind === 'stance' && isStanceId(o.stance)) return { kind: 'stance', stance: o.stance };
  return undefined;
}
/** Save repair: whole, non-negative counts and known causes; anything unreadable means "never met" (absent). */
export function repairNemesis(raw: unknown): NemesisState | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const o = raw as Record<string, unknown>;
  const met = whole(o.met), at = whole(o.at);
  if (met === null || at === null || met < 1) return undefined;
  const last = o.last && typeof o.last === 'object' ? o.last as Record<string, unknown> : null;
  const lastDungeon = last ? whole(last.dungeon) : null;
  const by = last ? repairCause(last.by) : undefined;
  const counter = repairCause(o.counter);
  return {
    met: Math.min(met, 100_000), at, beaten: Math.min(whole(o.beaten) ?? 0, 100_000), escaped: Math.min(whole(o.escaped) ?? 0, 1_000_000),
    ...(last && lastDungeon !== null && typeof last.won === 'boolean' ? { last: { dungeon: lastDungeon, won: last.won, ...(last.won && by ? { by } : {}) } } : {}),
    ...(counter ? { counter } : {}),
  };
}
/** A saved raid's Nemesis record: kept when it is well formed, else dropped (the raid goes on as an ordinary one). */
export function repairRaidNemesis(raw: unknown): RaidNemesis | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const o = raw as Record<string, unknown>;
  const visit = whole(o.visit);
  if (visit === null || visit < 1 || typeof o.retry !== 'boolean') return undefined;
  const counter = repairCause(o.counter);
  const trapHp: Partial<Record<TrapId, number>> = {};
  if (o.trapHp && typeof o.trapHp === 'object') for (const [k, v] of Object.entries(o.trapHp as Record<string, unknown>)) {
    const hp = typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0;
    if ((TRAP_IDS as readonly string[]).includes(k) && hp > 0) trapHp[k as TrapId] = hp;
  }
  return { visit, retry: o.retry, ...(counter ? { counter } : {}), ...(Object.keys(trapHp).length ? { trapHp } : {}), ...(isStanceId(o.stance) ? { stance: o.stance } : {}) };
}
