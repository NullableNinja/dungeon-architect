// Competitor Analysis v2, phase P8 (docs/58 §5, §16): Field Agents. The heroes of your Case Files, recruited onto a
// roster (8 classes × 2 looks) from the day's applicants (Case Files and Exit Interview walk-ins) or with a referral;
// each with a personal perk from their personality, Seniority milestones, Training Records, a Field Kit paper doll with
// items that merge (three of a grade into one of the next), and a Chaperone from your own crew. The Album counts the
// roster (+0.5% stats an agent, at most +5%). Everything an agent brings into a visit enters the build as a hidden
// card (perk_*, train_*, album_bonus, kit_* at its grade), so a fight's snapshot carries it and replays exactly.
// Pure functions on CompanyState. The main game never makes an agent stronger: crew level, gear and power never count.
import { createRng } from '../../engine/rng';
import type { CompanyState } from './company';
import { CONTENT } from './content';
import { MONSTERS } from './data';
import { appearanceClass } from './appearances';
import type { ClassId, MonsterId } from './types';
import {
  CHAP_SKILLS, FIELD, KIT_SLOTS, PERSONALITY_IDS, VISIT, VISIT_CARDS, visitCard,
  type ChapSkill, type Dept, type KitSlot, type PersonalityId,
} from './siteVisitData';
import { agentStats, seniorityLevel, type Chaperone, type FieldAgent, type KitItem, type SiteVisitDept, type SiteVisitState } from './siteVisitCore';
import { deptAt } from './siteVisitSave';
import { heroRosterBonus } from './buildingsCore'; // H1 h1-043: the entry's part (the table stays lazy)
// H1, building levels (docs/92): the Tavern adds roster slots (Lv 3 +2, Lv 4 +4)

/** How many Field Agents (heroes) the roster holds: 16, plus the Tavern's slots while building levels are on. */
export const rosterCap = (c: CompanyState): number => FIELD.rosterMax + heroRosterBonus(c);

const fail = (message: string): never => { throw new Error(message); };
const deptOf = (c: CompanyState, now: number): SiteVisitDept => deptAt(c, now) ?? fail('Competitor Analysis is not open yet.');

// ---------------------------------------------------------------- identity
/** The roster slot a Case Files look fills: its class and its look family (a or b, docs/58 §5.1). */
export function slotOf(card: string): { cls: ClassId; family: 'a' | 'b' } | null {
  const cls = appearanceClass(card);
  if (!cls) return null;
  return { cls, family: /_b_\d+$/.test(card) ? 'b' : 'a' };
}
export const slotKey = (card: string) => { const s = slotOf(card); return s ? `${s.cls}_${s.family}` : card; };
/** A hero's personality, fixed by the card (the same hero every time; docs/58 §5.2, the game's own twelve). */
export const personalityOf = (card: string): PersonalityId => PERSONALITY_IDS[Math.floor(createRng(card, 'sv-personality').nextFloat() * PERSONALITY_IDS.length)]!;
export const perkCard = (p: PersonalityId) => `perk_${p.toLowerCase()}`;
export const personalityName = (p: PersonalityId) => CONTENT.adventurers.personalities.find(x => x.id === p)?.name ?? p.charAt(0) + p.slice(1).toLowerCase();
export const rosterOf = (d: SiteVisitDept | null | undefined): FieldAgent[] => d?.roster ?? [];
/** v0.22 QA VQ-02: `card` was already filed as a second copy of `agent` (its Training point is paid). */
export const copyFiled = (agent: FieldAgent | undefined, card: string) => !!agent && agent.card !== card && (agent.copies ?? []).includes(card);
/** v0.22 QA VQ-02: recruiting `card` onto a held slot would pay a Training point now (a Case Files card not filed yet). */
export const copyPays = (c: Pick<CompanyState, 'album'>, agent: FieldAgent | undefined, card: string) => !!agent && agent.card !== card && !copyFiled(agent, card) && (c.album?.[card] ?? 0) >= 1;
export const agentOnRoster = (d: SiteVisitDept | null | undefined, card: string) => rosterOf(d).find(a => a.card === card);

// ---------------------------------------------------------------- recruiting (docs/58 §5.1 [C7])
export interface RecruitResult { company: CompanyState; agent: FieldAgent; duplicate: boolean }
/**
 * Recruit a hero onto the roster. An empty slot takes them; a second copy of a slot's class and look family adds a
 * Training Record point to the agent already there instead (docs/58 §5.1). `seniority1`: a referral recruits at
 * Seniority 1 (15 days on file).
 */
export function recruitHero(c: CompanyState, hero: { card: string; cls: ClassId; name: string; look: string }, now: number, opts: { seniority1?: boolean } = {}): RecruitResult {
  const dept = deptOf(c, now);
  const roster = rosterOf(dept);
  const key = slotKey(hero.card);
  const held = roster.find(a => slotKey(a.card) === key);
  if (held) {
    if (held.card === hero.card && !opts.seniority1) fail('Already on the roster.');
    // v0.22 QA VQ-02 (change 20261225-claude-qa-vera-002): a second copy pays its Training point once; the same
    // applicant came back every visit and paid again. A referral (it spends one) still pays.
    // Walk-ins (no Case Files card) are not copies: docs/58 §5.1 takes agents from beaten heroes filed in Case Files.
    if (!opts.seniority1 && copyFiled(held, hero.card)) fail('Already filed as a second copy.');
    if (!opts.seniority1 && !((c.album?.[hero.card] ?? 0) >= 1)) fail('Only a hero in your Case Files can be filed as a second copy.');
    const copies = held.card === hero.card || (held.copies ?? []).includes(hero.card) ? held.copies : [...(held.copies ?? []), hero.card];
    const agent = { ...held, points: (held.points ?? 0) + 1, ...(copies?.length ? { copies } : {}) };
    return { company: { ...c, siteVisits: { ...dept, roster: roster.map(a => (a === held ? agent : a)) } }, agent, duplicate: true };
  }
  if (roster.length >= rosterCap(c)) fail('The roster is full.');
  const agent: FieldAgent = { card: hero.card, cls: hero.cls, name: hero.name, look: hero.look, personality: personalityOf(hero.card) };
  const agents = { ...dept.agents };
  if (opts.seniority1) agents[hero.card] = { ...(agents[hero.card] ?? { days: 0, best: 0 }), days: Math.max(agents[hero.card]?.days ?? 0, VISIT.seniorityDays) };
  return { company: { ...c, siteVisits: { ...dept, roster: [...roster, agent], agents } }, agent, duplicate: false };
}
/** Recruit with a referral (an Exit Interview referral or a defector's file): at Seniority 1. */
export function recruitReferral(c: CompanyState, hero: { card: string; cls: ClassId; name: string; look: string }, now: number): RecruitResult {
  const dept = deptOf(c, now);
  const refs = dept.referrals ?? 0, defs = dept.defectors ?? 0;
  if (refs + defs < 1) fail('No referral to use.');
  // A referral first, else a defector's file (P6's rare event R4).
  const paid: SiteVisitDept = refs ? { ...dept, referrals: refs - 1 } : { ...dept, defectors: defs - 1 };
  if (!paid.referrals) delete paid.referrals;
  if (!paid.defectors) delete paid.defectors;
  return recruitHero({ ...c, siteVisits: paid }, hero, now, { seniority1: true });
}
/** Referrals and defectors' files waiting. */
export const referralsHeld = (d: SiteVisitDept | null | undefined) => (d?.referrals ?? 0) + (d?.defectors ?? 0);

// ---------------------------------------------------------------- Seniority and Training Records (docs/58 §5.3)
export const seniorityOf = (d: SiteVisitDept | null | undefined, card: string) => seniorityLevel(d?.agents[card]?.days ?? 0);
export type TrainingId = 'start' | 'kit' | 'redTape' | 'secondWind' | 'specialism';
export const TRAINING_IDS: readonly TrainingId[] = ['start', 'kit', 'redTape', 'secondWind', 'specialism'];
const spent = (a: FieldAgent) => TRAINING_IDS.filter(t => a.training?.[t] !== undefined).length;
/** Training points: one every two Seniority levels plus a duplicate's, less the records bought. */
export function trainingPoints(d: SiteVisitDept | null | undefined, a: FieldAgent): number {
  return Math.floor(seniorityOf(d, a.card) / FIELD.trainingEvery) + (a.points ?? 0) - spent(a);
}
/** Cards a Starting card record can name: commons the agent could be dealt (no class signatures, no Mergers). */
export const startCards = () => VISIT_CARDS.filter(k => !k.hidden && !k.cls && k.rarity === 'common');
export function train(c: CompanyState, card: string, record: TrainingId, now: number, choice?: string): CompanyState {
  const dept = deptOf(c, now);
  const a = agentOnRoster(dept, card) ?? fail('Not on the roster.');
  if (a.training?.[record] !== undefined) fail('That record is already filed.');
  if (trainingPoints(dept, a) < 1) fail('No Training Record point to spend.');
  let value: string | boolean;
  if (record === 'start') { if (!startCards().some(k => k.id === choice)) fail('Pick a common card.'); value = choice!; }
  else if (record === 'kit') { if (!(KIT_SLOTS as readonly string[]).includes(choice ?? '')) fail('Pick a Field Kit slot.'); value = choice!; }
  else if (record === 'specialism') { if (!['paperwork', 'facilities', 'compliance'].includes(choice ?? '')) fail('Pick a department.'); value = choice!; }
  else value = true;
  const agent: FieldAgent = { ...a, training: { ...a.training, [record]: value } };
  return { ...c, siteVisits: { ...dept, roster: rosterOf(dept).map(x => (x === a ? agent : x)) } };
}

// ---------------------------------------------------------------- the Field Kit (docs/58 §5.4)
export const itemSlot = (i: KitItem): KitSlot => visitCard(i.d)!.kit!;
/** An item's starting grade: a common item 1, a rare one 2. */
export const baseGrade = (def: string) => (visitCard(def)?.rarity === 'rare' ? 2 : 1);
/** In the build an item is its definition at `grade − baseGrade + 1` copies (a find, at its own grade, is one copy). */
export const kitCopies = (def: string, grade: number) => Math.max(1, grade - baseGrade(def) + 1);
export const kitGradeOf = (def: string, copies: number) => baseGrade(def) + Math.max(1, copies) - 1;
const uidFor = (dept: SiteVisitDept, salt: string) => {
  const used = new Set((dept.items ?? []).map(i => i.u));
  for (let n = 0; ; n++) { const u = createRng(`${dept.started}:${dept.filed}:${salt}:${n}`, 'sv-item').nextUint32().toString(36).slice(0, 6); if (!used.has(u)) return u; }
};
/** Add items to the inventory (each a definition and grade); past the cap, Merge all runs, then the lowest go. */
export function addItems(dept: SiteVisitDept, found: { d: string; g: number }[], salt: string): SiteVisitDept {
  let d: SiteVisitDept = dept;
  for (const [n, f] of found.entries()) d = { ...d, items: [...(d.items ?? []), { u: uidFor(d, `${salt}:${n}`), d: f.d, g: Math.max(1, Math.min(KIT_GRADES_N, f.g)) }] };
  if ((d.items ?? []).length > FIELD.itemsMax) d = mergeAllIn(d);
  if ((d.items ?? []).length > FIELD.itemsMax) {
    const worn = new Set(rosterOf(d).flatMap(a => Object.values(a.kit ?? {})));
    const keep = [...d.items!].sort((a, b) => Number(worn.has(b.u)) - Number(worn.has(a.u)) || b.g - a.g).slice(0, FIELD.itemsMax);
    d = { ...d, items: d.items!.filter(i => keep.includes(i)) };
  }
  return d;
}
const KIT_GRADES_N = 4;
function wearer(d: SiteVisitDept, uid: string): FieldAgent | undefined { return rosterOf(d).find(a => Object.values(a.kit ?? {}).includes(uid)); }
export function equip(c: CompanyState, card: string, uid: string | null, slot: KitSlot, now: number): CompanyState {
  const dept = deptOf(c, now);
  const a = agentOnRoster(dept, card) ?? fail('Not on the roster.');
  if (uid !== null) {
    const item = (dept.items ?? []).find(i => i.u === uid) ?? fail('No such item.');
    if (itemSlot(item) !== slot) fail('That item goes in another slot.');
    const other = wearer(dept, uid);
    if (other && other.card !== card) fail(`${other.name} is wearing that.`);
  }
  const kit = { ...a.kit };
  if (uid === null) delete kit[slot]; else kit[slot] = uid;
  const agent: FieldAgent = { ...a, kit };
  if (!Object.keys(kit).length) delete agent.kit;
  return { ...c, siteVisits: { ...dept, roster: rosterOf(dept).map(x => (x === a ? agent : x)) } };
}
/** "Auto-equip best" (charter M10): each slot takes the best free item (highest grade, then a rare design). */
export function autoEquip(c: CompanyState, card: string, now: number): CompanyState {
  let out = c;
  for (const slot of KIT_SLOTS) {
    const dept = deptOf(out, now);
    const free = (dept.items ?? []).filter(i => itemSlot(i) === slot && (!wearer(dept, i.u) || wearer(dept, i.u)!.card === card));
    const best = [...free].sort((a, b) => b.g - a.g || baseGrade(b.d) - baseGrade(a.d) || a.d.localeCompare(b.d) || a.u.localeCompare(b.u))[0];
    if (best) out = equip(out, card, best.u, slot, now);
  }
  return out;
}
/** Merge three of one item and grade into one of the next grade, as often as it goes (worn items keep their wearer). */
function mergeAllIn(dept: SiteVisitDept): SiteVisitDept {
  let items = [...(dept.items ?? [])];
  let roster = rosterOf(dept);
  for (let pass = 0; pass < 20; pass++) {
    const groups = new Map<string, KitItem[]>();
    for (const i of items) if (i.g < KIT_GRADES_N) groups.set(`${i.d}:${i.g}`, [...(groups.get(`${i.d}:${i.g}`) ?? []), i]);
    const trio = [...groups.values()].find(g => g.length >= 3);
    if (!trio) break;
    const worn = new Set(roster.flatMap(a => Object.values(a.kit ?? {})));
    const use = [...trio].sort((a, b) => Number(worn.has(b.u)) - Number(worn.has(a.u)) || a.u.localeCompare(b.u)).slice(0, 3);
    const keep = use[0]!;
    const up: KitItem = { ...keep, g: keep.g + 1 };
    const gone = new Set(use.slice(1).map(i => i.u));
    items = items.filter(i => !gone.has(i.u)).map(i => (i.u === keep.u ? up : i));
    roster = roster.map(a => { if (!a.kit) return a; const kit = { ...a.kit }; for (const [s, u] of Object.entries(kit)) if (gone.has(u!)) delete kit[s as KitSlot]; return { ...a, kit }; });
  }
  return { ...dept, items, ...(dept.roster ? { roster } : {}) };
}
/** "Merge all" (charter M10). */
export const mergeAll = (c: CompanyState, now: number): CompanyState => ({ ...c, siteVisits: mergeAllIn(deptOf(c, now)) });
/** The kit an agent wears, as the visit's build cards: an item's definition at its grade (+1 from a Training Record, at most Executive). */
export function kitCards(d: SiteVisitDept, a: FieldAgent): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [slot, uid] of Object.entries(a.kit ?? {})) {
    const item = (d.items ?? []).find(i => i.u === uid);
    if (!item || itemSlot(item) !== slot) continue;
    out[item.d] = kitCopies(item.d, Math.min(KIT_GRADES_N, item.g + (a.training?.kit === slot ? 1 : 0)));
  }
  return out;
}

// ---------------------------------------------------------------- the Chaperone (docs/58 §5.5)
/** The species skill a monster brings along, by its special (the mode sets the strength, never the crew member). */
export function chapSkillOf(type: MonsterId): ChapSkill {
  const sp = MONSTERS[type]?.special ?? 'shield_self';
  if (['shield_self', 'heal_ally', 'regrow', 'self_heal', 'cleanse', 'raise', 'drain'].includes(sp)) return 'mop';
  if (['double_strike', 'rage', 'stun_attacker', 'opening_crit', 'counter', 'multi', 'pierce'].includes(sp)) return 'trip';
  if (['poison', 'charm', 'scream', 'gaze', 'trapcraft'].includes(sp)) return 'file';
  return 'market';
}
export const CHAP_TEXT: Record<ChapSkill, { verb: string; line: string }> = {
  mop: { verb: 'mops up', line: 'clears a status off the agent and dabs the worst of it' },
  trip: { verb: 'trips', line: 'trips the strongest foe, who loses a turn' },
  file: { verb: 'files a complaint', line: 'serves the front foe a complaint: its attack is down' },
  market: { verb: 'markets the agent', line: 'talks the agent up: everyone on your side hits 20% harder for two actions' },
};
/** The Chaperone an agent brings: the crew member named (if still on the crew) or the Slime Intern on work experience. */
export function chaperoneFor(c: CompanyState, d: SiteVisitDept, a: FieldAgent): Chaperone {
  const m = a.chap ? c.monsters.find(x => x.uid === a.chap) : undefined;
  const key = m ? m.uid : 'intern';
  const type: MonsterId = m ? m.type : 'slime_intern';
  const name = m ? (m.name ?? CONTENT.monsters.find(x => x.id === m.type)?.name ?? m.type) : 'The Slime Intern';
  return { key, type, name, level: Math.min(FIELD.chapMaxLevel, 1 + (d.chaps?.[key] ?? 0)), skill: chapSkillOf(type) };
}
export function setChaperone(c: CompanyState, card: string, uid: string | null, now: number): CompanyState {
  const dept = deptOf(c, now);
  const a = agentOnRoster(dept, card) ?? fail('Not on the roster.');
  if (uid !== null && !c.monsters.some(m => m.uid === uid)) fail('Not on your crew.');
  const agent: FieldAgent = { ...a };
  if (uid === null) delete agent.chap; else agent.chap = uid;
  return { ...c, siteVisits: { ...dept, roster: rosterOf(dept).map(x => (x === a ? agent : x)) } };
}
/** The special a Chaperone fights with (CHAP_SKILLS): each needs no stats, so its 1 attack never matters. */
export const chapSpecial = (s: ChapSkill) => CHAP_SKILLS[s];

// ---------------------------------------------------------------- the Album (docs/58 §5.6)
/** The owned-agents bonus: +0.5% to every stat per recruited agent, at most +5%. */
export const albumCopies = (d: SiteVisitDept | null | undefined) => Math.min(FIELD.albumMax, rosterOf(d).length);
export const albumPct = (d: SiteVisitDept | null | undefined) => albumCopies(d) * FIELD.albumPct;
/** A class's page is CASE CLOSED once both its looks are on the roster. */
export const pageClosed = (d: SiteVisitDept | null | undefined, cls: ClassId) => ['a', 'b'].every(f => rosterOf(d).some(a => slotKey(a.card) === `${cls}_${f}`));

// ---------------------------------------------------------------- into a visit
/**
 * What a roster agent brings into a visit, as the visit's own fields: the perk, Training Records and Album as hidden
 * build cards, the Field Kit at its grades, the starting card, Red Tape and rerolls, and the Chaperone.
 */
export function fieldStart(c: CompanyState, d: SiteVisitDept, a: FieldAgent, sen: number): Pick<SiteVisitState, 'owned'> & { redTape: number; rerolls: number; chaperone: Chaperone } {
  const owned: Record<string, number> = { [perkCard(a.personality)]: 1, ...kitCards(d, a) };
  const album = albumCopies(d);
  if (album) owned.album_bonus = album;
  if (a.training?.secondWind) owned.train_second_wind = 1;
  if (a.training?.specialism) owned[`train_spec_${a.training.specialism as Dept}`] = 1;
  if (a.training?.start && visitCard(a.training.start)) owned[a.training.start] = 1;
  const perk = visitCard(perkCard(a.personality))!.passive ?? [];
  const rerolls = VISIT.rerolls + (sen >= FIELD.rerollAt ? 1 : 0) + perk.reduce((t, p) => t + (p.t === 'reroll' ? p.n : 0), 0);
  const redTape = Math.min(VISIT.redTapeMax, VISIT.redTapeStart + (a.training?.redTape ? 1 : 0));
  return { owned, redTape, rerolls, chaperone: chaperoneFor(c, d, a) };
}
/** One big number for the paper doll (docs/58 §5.4): the agent's build-free power with perk, kit and Album. */
export function fieldRating(c: CompanyState, d: SiteVisitDept, a: FieldAgent): number {
  const sen = seniorityOf(d, a.card);
  const f = fieldStart(c, d, a, sen);
  const s = agentStats({ agent: a, level: 1, owned: f.owned, revive: false, seniority: sen }).stats;
  const hit = Math.max(s.atk, s.mag);
  return Math.round(s.hp / 4 + hit * 3 + (s.def + s.res) + s.spd);
}
