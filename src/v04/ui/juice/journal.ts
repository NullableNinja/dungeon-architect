/**
 * v1 juice: the raid journal. A UI-only notebook that watches the raid states the screen already receives and keeps the
 * small facts the presentation needs and the engine does not record: the trap combo (R-035), the last Bullseye / So close
 * (R-009), the player's own calls (R-041) and the last snapshot before the raid ended (R-015's "So close"). It lives in
 * memory only: no save field, nothing sent anywhere. After a reload the statement simply shows less.
 */
import { useSyncExternalStore } from 'react';
import { CONTENT } from '../../engine/content';
import { skillText } from '../../engine/content05';
import { reachableTiles, walk } from '../../engine/board';
import type { CompanyState } from '../../engine/company';
import { dungeonOf, layoutOf } from '../../engine/dungeon';
import { isSkillOffer, offerSkill, type Landing, type RaidOutcome, type RaidState } from '../../engine/raid';
import type { BossGate, SkillId } from '../../engine/types';
import { hopeOf, hopeRead, rollCallout, tileLabel, type RollCallout } from './hope';

export interface PlayerCalls {
  /** Forks herded by hand onto a trap or staffed room: tile name → times and the heroes' total HP lost there (% of max). */
  herded: Record<string, { times: number; pct: number }>;
  /** Forks herded by hand away from a tile that helps the heroes (campfire, shrine, vault): tile name → times. */
  avoided: Record<string, number>;
  /** Rolls bent with Red Tape by hand. */
  bent: number;
  /** Cards and skills picked by hand, memos signed by hand ("Union Break: Approve"), build jobs signed off by hand. */
  cards: string[]; memos: string[]; builds: number;
}
export interface RaidJournal {
  seed: string; dungeon: number; raidNo: number; party: string;
  /** The company's seed (a new company in the same tab never reads an old company's notes). */
  company: string;
  /** Log entries already read (turn:move:kind). */
  seen: string[];
  /** Where the party stood before the roll of `turn`. */
  rollFrom: { turn: number; pos: number } | null;
  combo: number; bestCombo: number;
  /** The entry that last changed the combo, and whether that entry broke a combo of 2 or more. */
  comboKey: string; comboBroke: boolean;
  callout: (RollCallout & { key: string }) | null;
  calls: PlayerCalls;
  /** Healing the heroes got from campfires and shrines (counts), and the boss gates they strolled past unstaffed. */
  campfires: number; campfirePct: number; shrines: number; unstaffed: BossGate[];
  /** S5 (redesign C, the Statement's route strip): each fight's post (`room:<tile>` or `boss:<gate>`) and who won it. */
  route?: Record<string, 'held' | 'breached'>;
  /** S5 (redesign C, the Statement's one spend): trap tiles the party landed on, how often and the HP they took. */
  traps?: Record<number, { times: number; hp: number }>;
  /** The last raid state seen (the final boss fight, when the heroes won). */
  last: RaidState;
}

export const entryKey = (e: Pick<Landing, 'turn' | 'move' | 'kind'> | undefined) => (e ? `${e.turn}:${e.move ?? '-'}:${e.kind}` : '');
const emptyCalls = (): PlayerCalls => ({ herded: {}, avoided: {}, bent: 0, cards: [], memos: [], builds: 0 });

export function startJournal(r: RaidState, company = ''): RaidJournal {
  return {
    seed: r.seed, company, dungeon: r.dungeon, raidNo: r.raidNo, party: r.info.name, seen: r.log.map(entryKey),
    rollFrom: r.stage === 'roll' ? { turn: r.turn + 1, pos: r.pos } : null,
    combo: 0, bestCombo: 0, comboKey: '', comboBroke: false, callout: null, calls: emptyCalls(),
    campfires: 0, campfirePct: 0, shrines: 0, unstaffed: [], route: {}, traps: {}, last: r,
  };
}

/** The offer a pick stage resolved into: a skill that levelled, or a stat card added. */
function pickedName(prev: RaidState, next: RaidState): string | null {
  for (const id of prev.offer ?? []) {
    if (isSkillOffer(id)) { const s = offerSkill(id) as SkillId; if ((next.skills[s] ?? 0) > (prev.skills[s] ?? 0)) return skillText(s).name; }
    else if (next.cardIds.length > prev.cardIds.length && next.cardIds.at(-1) === id) return CONTENT.cards.find(c => c.id === id)?.name ?? null;
  }
  return null;
}

/**
 * Read one raid state into the journal. `level` is the autopilot level the screen ran at (0 off, 1 Auto-roll, 2
 * Auto-path, 3 Auto-continue): a fork is the player's call below 2, a card, memo or build below 3, a Red Tape nudge at 0.
 * Idempotent: the same state twice (StrictMode) changes nothing.
 */
export function journalStep(j: RaidJournal | null, c: CompanyState, level: number): RaidJournal | null {
  const r = c.raid;
  if (!r) return j;
  if (!j || j.seed !== r.seed) j = startJournal(r, c.seed);
  const prev = j.last;
  if (prev === r) return j;
  const d = dungeonOf(c, r.dungeon), layout = layoutOf(d);
  const out: RaidJournal = { ...j, last: r, calls: { ...j.calls, herded: { ...j.calls.herded }, avoided: { ...j.calls.avoided }, cards: [...j.calls.cards], memos: [...j.calls.memos] }, unstaffed: [...j.unstaffed], seen: [...j.seen], route: { ...j.route }, traps: { ...j.traps } };
  // S5 (redesign C): a fight on screen is already decided; file who holds the post (the crew) or breaks through.
  if (r.stage === 'battle' && r.battle && r.context) out.route![r.context.kind === 'room' ? `room:${r.context.tile}` : `boss:${r.context.gate}`] = r.battle.winner === 'crew' ? 'held' : 'breached';
  // Choices the player resolved since the last state.
  if (prev.stage === 'pick' && r.offer !== prev.offer && level < 3) { const name = pickedName(prev, r); if (name) out.calls.cards.push(name); }
  if (prev.stage === 'build' && r.stage !== 'build' && level < 3) out.calls.builds += 1;
  const fresh = r.log.filter(e => !out.seen.includes(entryKey(e)));
  for (const e of fresh) {
    const key = entryKey(e);
    out.seen.push(key);
    if (e.kind === 'memo' && !e.path && prev.stage === 'memo' && level < 3) out.calls.memos.push(e.text.replace(/\.$/, ''));
    if (e.kind === 'boss' && e.ev?.step === 'unstaffed' && e.gate && !out.unstaffed.includes(e.gate)) out.unstaffed.push(e.gate);
    if (e.kind === 'boss' && e.gate && (e.ev?.step === 'unstaffed' || e.ev?.step === 'empty' || e.ev?.step === 'past')) out.route![`boss:${e.gate}`] ??= 'breached'; // S5
    if (!e.path || e.kind === 'fork') continue;
    // A landing: the end of this turn's move.
    if (e.bent !== undefined && level === 0) out.calls.bent += 1;
    if (e.kind === 'campfire' && (e.ev?.hp ?? 0) > 0) { out.campfires += 1; out.campfirePct += Math.max(0, e.ev?.pct ?? 0); }
    if (e.kind === 'shrine' && e.ev?.buff) out.shrines += 1;
    if (e.kind === 'trap') { const t = out.traps![e.tile] ?? { times: 0, hp: 0 }; out.traps![e.tile] = { times: t.times + 1, hp: t.hp + Math.max(0, -(e.ev?.hp ?? 0)) }; } // S5
    const wasCombo = out.combo;
    out.combo = e.kind === 'trap' ? out.combo + 1 : 0;
    out.bestCombo = Math.max(out.bestCombo, out.combo);
    out.comboKey = key; out.comboBroke = e.kind !== 'trap' && wasCombo >= 2;
    // Bullseye / So close: the reachable tiles from where this turn's roll started, read on the state before it.
    const from = out.rollFrom && out.rollFrom.turn === e.turn ? out.rollFrom.pos : null;
    if (from !== null) {
      const reach = reachableTiles(layout, from);
      const call = rollCallout(hopeRead(c, d, reach, prev.monsterHp, prev.burnt ?? []), reach, e.tile);
      out.callout = call ? { ...call, key } : null;
    } else out.callout = null;
    // A fork the player herded by hand: where it led, and the hero aid the other corridors would have reached.
    if (prev.stage === 'fork' && prev.fork && prev.fork.at !== undefined && level < 2) {
      const landed = hopeOf(c, d, e.tile, prev.monsterHp, prev.burnt ?? []);
      if (landed.hope === 'good') {
        const name = tileLabel(d, e.tile), had = out.calls.herded[name] ?? { times: 0, pct: 0 };
        out.calls.herded[name] = { times: had.times + 1, pct: had.pct + Math.max(0, -(e.ev?.pct ?? 0)) };
      }
      for (const option of prev.fork.options) {
        const w = walk(layout, prev.fork.at, prev.fork.steps, option);
        const alt = w.stop ? null : w.path.at(-1) ?? null;
        if (alt === null || alt === e.tile) continue;
        const h = hopeOf(c, d, alt, prev.monsterHp, prev.burnt ?? []);
        if (h.hope === 'bad' && landed.hope !== 'bad') { out.calls.avoided[h.name] = (out.calls.avoided[h.name] ?? 0) + 1; break; }
      }
    }
  }
  if (r.stage === 'roll') out.rollFrom = { turn: r.turn + 1, pos: r.pos };
  return out;
}

// ---------- the store (memory only) ----------
const journals = new Map<string, RaidJournal>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());
/** Feed the raid state the screen just rendered (RaidView). */
export function feedJournal(c: CompanyState, level: number): void {
  const r = c.raid;
  if (!r) return;
  const before = journals.get(r.seed) ?? null;
  const next = journalStep(before, c, level);
  if (!next || next === before) return;
  journals.delete(r.seed); journals.set(r.seed, next);
  while (journals.size > 4) journals.delete(journals.keys().next().value!);
  emit();
}
export const journalFor = (seed: string | undefined): RaidJournal | null => (seed ? journals.get(seed) ?? null : null);
/** The journal of the raid a statement reports on (matched by dungeon, raid number and party), if this tab saw it. */
export function journalForOutcome(o: Pick<RaidOutcome, 'dungeon' | 'raidNo' | 'partyName'>, company?: string): RaidJournal | null {
  let found: RaidJournal | null = null;
  for (const j of journals.values()) if (j.dungeon === o.dungeon && j.raidNo === o.raidNo && j.party === o.partyName && (company === undefined || j.company === company)) found = j;
  return found;
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
/** Re-render with the journal of raid `seed`. */
export function useJournal(seed: string | undefined): RaidJournal | null {
  return useSyncExternalStore(subscribe, () => journalFor(seed), () => null);
}
/** Test helper. */
export function resetJournals(): void { journals.clear(); emit(); }
