import { CONTENT } from '../../engine/content';
import { CONTENT05, skillText, tileText, trapText } from '../../engine/content05';
import { CAMPFIRE_ASHES, type Landing, type RaidState } from '../../engine/raid'; // v0.8 WP-01: CAMPFIRE_ASHES
import { SKILL_MAX_LEVEL } from '../../engine/skills';
import type { BossGate, SkillId, StatusId, TileId, TrapId } from '../../engine/types';
import { cardText } from '../describe';
import { RAID } from '../../engine/data05';
import { floorLine, floorText } from './floor';

/**
 * v0.8 board events (Tommy: "events on the board need to be EVENTS"). Pure mapping from raid log entries and raid
 * state changes to short event cards: an icon or effect, a bold headline and one line of WHY. The numbers come from the
 * engine's measured `Landing.ev` deltas; an entry without them (an older save) falls back to its log text.
 */

/** good = good for the dungeon (you), bad = good for the heroes, info = neutral. */
export type EventTone = 'good' | 'bad' | 'info';
export type EventIcon =
  | { type: 'tile'; id: TileId | BossGate | 'sack' | 'alarm' }
  | { type: 'trap'; id: TrapId }
  | { type: 'skill'; id: SkillId }
  | { type: 'ui'; id: 'gold' | 'soul' | 'card' | 'crew' | 'might' | 'alert' | 'tavern' | 'handbook' | 'hustle' | 'leave' | 'promotion' | 'roll' | 'crit' }
  /** v1.0 polish: a ui-kit emblem (the paper-kit stand-ins until the incident emblems of docs/48 arrive). */
  | { type: 'emblem'; id: 'red_tape' }
  /** Doc 48 B5: a Workplace Incident's emblem (v1/incident_<id>.webp), with the stand-in it replaces as the fallback. */
  | { type: 'incident'; id: string; fallback: EventIcon };
/** An fx-library effect to play over the icon; `state` names one frame of a 'states' entry (sack/vault). */
export interface EventFx { id: string; state?: string }
export interface EventCard {
  key: string; tone: EventTone; icon: EventIcon; fx?: EventFx;
  headline: string; why: string;
  /** Big moments get a rubber stamp and a little longer on screen. */
  stamp?: string;
  /** Board tile the event happened on (the card pops near it), or null for party-wide events. */
  tile: number | null;
}

const s = (n: number, one: string, many = one.endsWith('o') ? `${one}es` : `${one}s`) => `${n} ${n === 1 ? one : many}`;
const abs = (n: number | undefined) => Math.abs(Math.round(n ?? 0));
const GATE_NAME: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };
const STAT_NAME: Record<string, string> = { attack: 'attack', defence: 'defence', speed: 'speed', luck: 'luck' };
const STATUS_VERB: Partial<Record<StatusId, string>> = { burn: 'set burning', freeze: 'frozen', shock: 'shocked', poison: 'poisoned', bleed: 'bleeding' };

/** Where an entry happened, for the cards that need it (the floor change). */
export interface EntryCtx { floor?: number; name?: string }
/** The floor change (a lap: the lift back to the lobby): floorLine's words, then the ticket gold and the heroes' lap power. */
function lapCard(e: Landing, key: string, ctx: EntryCtx): EventCard | null {
  if (!e.lap || !e.gold) return null;
  const floor = ctx.floor ?? 2;
  return { key: `${key}:lap`, tone: 'good', icon: { type: 'tile', id: 'start' }, fx: { id: 'coin_shower' }, tile: 0,
    headline: floorText(floorLine(floor, ctx.name)),
    why: `They took the lift back to the lobby and paid for another lap: +${e.gold} ticket gold. Heroes hit ${Math.round(RAID.lapPower * (floor - 1) * 100)}% harder down here.` };
}

/** The cards one log entry produces (0–2: the floor change, then the landing itself). */
export function cardsForEntry(e: Landing, key: string, ctx: EntryCtx = {}): EventCard[] {
  const out: EventCard[] = [];
  const lap = lapCard(e, key, ctx); if (lap) out.push(lap);
  const card = landingCard(e, key);
  if (card) out.push(card);
  return out;
}

function landingCard(e: Landing, key: string): EventCard | null {
  const ev = e.ev ?? {};
  const base = { key, tile: e.tile } as const;
  switch (e.kind) {
    case 'trap': {
      const trap = ev.trap ?? 'spikes', name = trapText(trap).name;
      if (!ev.heroes) return { ...base, tone: 'good', icon: { type: 'trap', id: trap }, fx: { id: 'hit_spark' }, headline: `${name}!`, why: e.text };
      const downed = ev.downed ?? 0;
      const status = ev.status && ev.statused ? `; ${s(ev.statused, 'hero')} ${STATUS_VERB[ev.status] ?? ev.status}` : '';
      const bones = ev.bones ? ` +${ev.bones} bones.` : '';
      return { ...base, tone: 'good', icon: { type: 'trap', id: trap }, fx: { id: downed ? 'crit_burst' : 'hit_spark' },
        headline: `${name}! −${abs(ev.pct)}% HP to ${s(ev.heroes, 'hero')}`,
        why: downed ? `Your Lv ${ev.level ?? 1} trap knocked out ${s(downed, 'hero')}: their gear drops for you.${bones}` : `Your Lv ${ev.level ?? 1} trap fired as they landed${status}.${bones}`,
        ...(downed ? { stamp: 'Knocked out' } : {}) };
    }
    case 'campfire': {
      if (e.text === CAMPFIRE_ASHES) return { ...base, tone: 'info', icon: { type: 'tile', id: 'campfire' }, headline: 'Cold ashes', why: 'This campfire already burnt out this raid, so nothing happens.' }; // v0.8 WP-01 Burn-out
      if (!ev.heroes) return { ...base, tone: 'bad', icon: { type: 'tile', id: 'campfire' }, fx: { id: 'heal_sparkle' }, headline: 'Campfire', why: e.text };
      const revived = ev.revived ?? 0;
      return { ...base, tone: 'bad', icon: { type: 'tile', id: 'campfire' }, fx: { id: 'heal_sparkle' },
        headline: revived ? `Campfire: ${s(revived, 'hero')} back on their feet` : `Campfire: heroes heal +${abs(ev.pct)}%`,
        why: `They rested by the fire (+${abs(ev.hp)} HP across ${s(ev.heroes, 'hero')}). Herd them away from campfires at forks.`,
        ...(revived ? { stamp: 'Revived' } : {}) };
    }
    case 'vault': {
      const grab = ev.grab ?? e.gold ?? 0;
      const heal = ev.heroes ? ` and patch up +${abs(ev.pct)}%` : '';
      return { ...base, tone: 'bad', icon: { type: 'tile', id: 'vault' }, fx: { id: 'vault_door_states', state: grab > 0 ? 'open_glowing' : 'ajar' },
        headline: `Vault: the party grabbed ${grab} gold`, stamp: grab > 0 ? 'Looted' : undefined,
        why: `They stuff it in their loot sack${ev.sack ? ` (${ev.sack} gold)` : ''}${heal}. Win and you take it back with 50% interest.` };
    }
    case 'shrine': {
      const stat = ev.stat ? STAT_NAME[ev.stat] : null;
      return { ...base, tone: 'bad', icon: { type: 'tile', id: 'shrine' }, fx: { id: 'shield_bubble' },
        headline: stat && ev.buff ? `Shrine: heroes +${ev.buff}% ${stat}` : 'Shrine blessing', why: stat ? `${e.text.split(':')[0]} blessed them for the rest of this raid.` : e.text };
    }
    case 'minion_room':
      if (ev.step === 'empty' || e.text.startsWith('An empty')) return { ...base, tone: 'info', icon: { type: 'tile', id: 'minion_room' }, headline: 'Empty minion room', why: 'Nobody was on shift. Post staff here from the floor plan.' };
      return { ...base, tone: 'good', icon: { type: 'tile', id: 'minion_room' }, fx: { id: 'crit_burst' }, stamp: 'Ambush!',
        headline: ev.monsters ? `Ambush! ${s(ev.monsters, 'monster')} ${ev.monsters === 1 ? 'jumps' : 'jump'} the party` : 'Ambush!', /* v0.9.2 R-066 */ why: 'They landed on a staffed minion room, so your crew springs out to fight.' };
    case 'boss': {
      const gate = e.gate ?? 'mini', name = CONTENT05.board.bosses[gate];
      const step = ev.step ?? (e.text.startsWith('The boss alarm') ? 'alarm' : /unstaffed|empty/.test(e.text) ? 'unstaffed' : 'past');
      if (step === 'alarm') return { ...base, tile: null, tone: 'good', icon: { type: 'tile', id: gate }, fx: { id: 'crit_burst' }, stamp: 'Boss alarm',
        headline: `Boss alarm! ${name}`, why: `The alarm reached turn ${e.turn}, so the party is dragged into your ${GATE_NAME[gate]} room.` };
      if (step === 'door') return { ...base, tile: null, tone: 'good', icon: { type: 'tile', id: gate }, fx: { id: 'crit_burst' }, stamp: 'The Heart', // v0.12 run boards
        headline: `The end of the road: ${name}`, why: 'On a long road the Heart waits at the end: the party walked up to its door, and your final boss is there.' };
      if (step === 'unstaffed') return { ...base, tile: null, tone: 'bad', icon: { type: 'tile', id: gate }, headline: `${name}: nobody home`, why: 'The boss room is unstaffed, so they stroll past. Post a boss there.' };
      return { ...base, tile: null, tone: 'bad', icon: { type: 'tile', id: gate }, fx: { id: 'dodge_whoosh' }, headline: `The party got past ${name}`, why: 'They beat your boss crew. Their next boss alarm is further on.' };
    }
    case 'net':
      return { ...base, tone: 'good', icon: { type: 'trap', id: 'net' }, headline: 'Netted! They lose a turn', why: 'Your net trap is still holding them in place.' };
    case 'build':
      if (ev.redTape !== undefined) return { ...base, tone: 'good', icon: { type: 'tile', id: 'build' }, headline: `Paperwork filed: +${ev.redTape} Red Tape`, why: 'Spend a token after a roll to move the party one tile less or more.' }; // v0.9 WP-02
      return { ...base, tone: 'good', icon: { type: 'tile', id: 'build' }, fx: { id: 'shield_bubble' },
        headline: e.text.includes('fully') ? 'Build site: nothing left to build' : 'Build site: one free job', why: e.text.includes('fully') ? e.text : 'The contractors offer a free upgrade to your dungeon.' };
    case 'card_shrine':
      return { ...base, tone: 'good', icon: { type: 'tile', id: 'card_shrine' }, headline: 'Card shrine!', why: 'Your monsters learn a new trick for this raid.' };
    case 'memo':
      return e.ev?.memo ? memoCard(e, key) : null; // the memo's landing opens its own sheet; its outcome gets the card
    case 'start': case 'corridor': case 'fork':
      return null; // the lap card covers the ticket booth; corridors and forks are not events
    default:
      // v0.7b division tiles and lost turns: their own text is the why.
      return { ...base, tone: 'info', icon: { type: 'tile', id: e.kind as TileId }, headline: tileName(e.kind), why: e.text };
  }
}
function tileName(kind: string): string {
  try { return tileText(kind as TileId).name; } catch { return kind.replace(/_/g, ' '); }
}

function memoCard(e: Landing, key: string): EventCard {
  const ev = e.ev!, why = e.text, base = { key, tile: null, why } as const;
  switch (ev.memo) {
    case 'gold_gain': return { ...base, tone: 'good', icon: { type: 'ui', id: 'gold' }, fx: { id: 'coin_shower' }, headline: `Memo: +${abs(ev.gold)} gold` };
    case 'gold_loss': return { ...base, tone: 'bad', icon: { type: 'ui', id: 'gold' }, headline: `Memo: −${abs(ev.gold)} gold` };
    case 'party_heal': return { ...base, tone: 'bad', icon: { type: 'tile', id: 'memo' }, fx: { id: 'heal_sparkle' }, headline: ev.heroes ? `Memo: heroes heal +${abs(ev.pct)}%` : 'Memo: heroes already at full HP' };
    case 'party_damage': return { ...base, tone: 'good', icon: { type: 'tile', id: 'memo' }, fx: { id: 'hit_spark' }, headline: ev.heroes ? `Memo: heroes −${abs(ev.pct)}% HP` : 'Memo: no hero hurt' };
    case 'party_buff': return { ...base, tone: 'bad', icon: { type: 'tile', id: 'memo' }, headline: `Memo: heroes +${ev.buff ?? 0}% attack` };
    case 'monster_heal': return { ...base, tone: 'good', icon: { type: 'ui', id: 'crew' }, fx: { id: 'heal_sparkle' },
      headline: ev.monsters ? `Memo: your crew heals +${abs(ev.monsterHp)} HP` : 'Memo: your crew is already fresh', why: ev.monsters ? `${why} (${s(ev.monsters, 'monster')} patched up)` : why };
    case 'trap_upgrade': return { ...base, tone: 'good', icon: { type: 'tile', id: 'trap' }, headline: ev.traps ? `Memo: +${s(ev.traps, 'trap level')}` : 'Memo: no trap to upgrade' };
    case 'card_draw': return { ...base, tone: 'good', icon: { type: 'ui', id: 'card' }, headline: 'Memo: draw a card' };
    case 'soul_gain': return { ...base, tone: 'good', icon: { type: 'ui', id: 'soul' }, fx: { id: 'soul_gain' }, headline: `Memo: +${s(abs(ev.souls), 'soul')}` };
    case 'red_tape': return { ...base, tone: 'good', icon: { type: 'tile', id: 'memo' }, headline: ev.redTape ? `Memo: +${ev.redTape} Red Tape` : 'Memo: Red Tape already full' }; // v0.9 WP-02
    default: return { ...base, tone: 'info', icon: { type: 'tile', id: 'memo' }, headline: 'Memo filed' };
  }
}

/** Cards for what happened between two raid snapshots that the log does not record: a battle's aftermath and a pick. */
export function cardsForChange(prev: RaidState, next: RaidState, key: string): EventCard[] {
  if (prev.seed !== next.seed) return [];
  const out: EventCard[] = [];
  // Battle aftermath: heroes downed, your crew patched up after the fight (Overtime card, career perks).
  if (prev.stage === 'battle' && prev.battle && next.stage !== 'battle') {
    const battle = prev.battle;
    const downed = next.heroes.filter((h, i) => h.hp <= 0 && (prev.heroes[i]?.hp ?? 0) > 0).length;
    if (downed) out.push({ key: `${key}:down`, tone: 'good', icon: { type: 'ui', id: 'soul' }, fx: { id: 'ko_puff' }, tile: null, stamp: downed > 1 ? 'Souls!' : undefined,
      headline: `${s(downed, 'hero')} down`, why: 'Your crew collected their souls, and everything they carried drops for you.' });
    const crew = battle.units.filter(u => u.side === 'crew');
    let healed = 0, hp = 0;
    for (const u of crew) { const after = next.monsterHp[u.id], end = battle.finalHp[u.id] ?? 0; if (after !== undefined && end > 0 && after > end) { healed++; hp += after - end; } }
    if (healed) {
      const overtime = next.cards.some(c => c.type === 'heal_after_wave');
      out.push({ key: `${key}:patch`, tone: 'good', icon: { type: 'ui', id: 'crew' }, fx: { id: 'heal_sparkle' }, tile: null,
        headline: `Your crew patches up +${Math.round(hp)} HP`, why: `${overtime ? 'Overtime card' : 'Career perk'}: ${s(healed, 'survivor')} heal after each fight.` });
    }
    const out_ = crew.filter(u => (battle.finalHp[u.id] ?? 0) <= 0 && (prev.monsterHp[u.id] ?? 1) > 0).length;
    if (out_ && heroesLeft(next)) out.push({ key: `${key}:ko`, tone: 'bad', icon: { type: 'ui', id: 'crew' }, tile: null,
      headline: `${s(out_, 'monster')} knocked out`, why: 'They sit out until this raid ends. Other posts still fight.' });
  }
  // A pick at a card shrine or boss room: new skill, level-up or a stat card.
  const newCard = next.cardIds.length > prev.cardIds.length ? next.cardIds.at(-1) : undefined;
  if (newCard) {
    const card = CONTENT.cards.find(c => c.id === newCard);
    if (card) out.push({ key: `${key}:card`, tone: 'good', icon: { type: 'ui', id: 'card' }, tile: null, headline: `Card: ${card.name}`, why: cardText(card.effect) });
  }
  for (const [id, level] of Object.entries(next.skills) as [SkillId, number][]) {
    const was = prev.skills[id] ?? 0;
    if (level <= was) continue;
    const text = skillText(id), evolved = level >= SKILL_MAX_LEVEL;
    out.push({ key: `${key}:skill:${id}`, tone: 'good', icon: { type: 'skill', id }, tile: null, ...(evolved ? { stamp: 'Evolved!' } : {}),
      headline: evolved ? `${text.evolvedName}!` : was ? `${text.name} Lv ${was} → ${level}` : `New skill: ${text.name}`,
      why: evolved ? text.evolvedFlavor : `Your monsters cast it in every battle this raid. ${text.flavor}` });
  }
  return out;
}
const heroesLeft = (r: RaidState) => r.heroes.some(h => h.hp > 0);

// ---------- timing and queue ----------
export const CARD_BASE_MS = 1200;
/** S5 (the lead's readability ruling, 2026-12-27): every headline holds at least this long, at any speed. */
export const HEADLINE_MIN_MS = 1200;
/** On-screen time for a card: ~1.2 s at 1×, longer for a stamped moment, never under HEADLINE_MIN_MS. Autopilot and a
 *  backlog used to shorten it; now a backlog merges at 2× and up (readableAtSpeed) and the oldest plain cards skip. */
export function cardDurationMs(card: Pick<EventCard, 'stamp'>, speed: number, autopilot: boolean, backlog = 0): number {
  const base = CARD_BASE_MS * (card.stamp ? 1.3 : 1) * (autopilot ? 0.7 : 1) * (backlog >= 2 ? 0.7 : 1) / Math.max(1, speed);
  return Math.max(HEADLINE_MIN_MS, Math.round(base));
}

const FIGHT_TILES: readonly string[] = ['minion_room', 'mini', 'mid', 'final'];
/** At 2× and up only room fights (an ambush, a boss room) and the Heart keep their stamp, the strip's flash. */
export const keepsFlash = (c: EventCard): boolean => !!c.stamp && c.icon.type === 'tile' && FIGHT_TILES.includes(c.icon.id);
/**
 * S5, readability at speed (the lead's ruling for Tommy, "a lot of things lit up at once"): at 1× every card plays as
 * before. At 2× and up the other stamps drop (the headline still says it), and a run of two or more plain cards from one
 * batch merges into one headline ("Trap hall: 3 traps fired", "Shrine · Campfire"), so the strip changes less often.
 */
export function readableAtSpeed(cards: EventCard[], speed: number): EventCard[] {
  if (speed < 2 || !cards.length) return cards;
  const out: EventCard[] = [];
  let run: EventCard[] = [];
  const close = () => { if (run.length) out.push(run.length === 1 ? run[0]! : mergeCards(run)); run = []; };
  for (const c0 of cards) {
    const c = c0.stamp && !keepsFlash(c0) ? { ...c0, stamp: undefined } : c0;
    if (c.stamp) { close(); out.push(c); } else run.push(c);
  }
  close();
  return out;
}
function mergeCards(run: EventCard[]): EventCard {
  const n = run.length, first = run[0]!;
  const good = run.filter(c => c.tone === 'good').length, bad = run.filter(c => c.tone === 'bad').length;
  const tone: EventTone = good > bad ? 'good' : bad > good ? 'bad' : first.tone;
  const traps = run.every(c => c.icon.type === 'trap');
  const headline = traps ? `Trap hall: ${n} traps fired` : n === 2 ? `${first.headline} · ${run[1]!.headline}` : `${first.headline} · +${n - 1} more`;
  return { key: run.map(c => c.key).join('+'), tone, icon: first.icon, tile: null, headline, why: run.map(c => c.headline.replace(/[.!]$/, '')).join('; ') + '.' };
}
export const MAX_QUEUE = 4;
export const FEED_SIZE = 3;
export interface EventQueue { current: EventCard | null; queue: EventCard[]; feed: EventCard[] }
export const EMPTY_QUEUE: EventQueue = { current: null, queue: [], feed: [] };
export type QueueAction = { type: 'push'; cards: EventCard[] } | { type: 'next' } | { type: 'flush' } | { type: 'reset' };
/**
 * One card at a time; the rest wait. A backlog past MAX_QUEUE skips its oldest plain cards straight into the feed
 * (stamped cards are never skipped), so cards never overlap or fall far behind the board.
 */
export function queueReducer(s: EventQueue, a: QueueAction): EventQueue {
  const toFeed = (feed: EventCard[], ...cards: EventCard[]) => [...cards.reverse(), ...feed].slice(0, FEED_SIZE);
  switch (a.type) {
    case 'push': {
      const fresh = a.cards.filter(c => c.key !== s.current?.key && !s.queue.some(q => q.key === c.key));
      if (!fresh.length) return s;
      let queue = [...s.queue, ...fresh], feed = s.feed, current = s.current;
      if (!current) { current = queue[0]!; queue = queue.slice(1); }
      while (queue.length > MAX_QUEUE) {
        const i = queue.findIndex(c => !c.stamp);
        const drop = i >= 0 ? i : 0;
        feed = toFeed(feed, queue[drop]!);
        queue = queue.filter((_, k) => k !== drop);
      }
      return { current, queue, feed };
    }
    case 'next': {
      const feed = s.current ? toFeed(s.feed, s.current) : s.feed;
      return { current: s.queue[0] ?? null, queue: s.queue.slice(1), feed };
    }
    case 'flush': return { current: null, queue: [], feed: toFeed(s.feed, ...(s.current ? [s.current] : []), ...s.queue) };
    case 'reset': return EMPTY_QUEUE;
  }
}
