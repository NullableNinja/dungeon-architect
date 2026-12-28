/**
 * S5, redesign C step 1 (docs/98, Tommy 2026-12-28; frames 06 Raid won and 07 Raid lost): the results reads, kept pure so
 * they test without a screen. The route strip (Held / Breached per room), the one spend a won raid ends on (tied to what
 * this raid did), the replay to run while you save up, and the odds before and after a fix. No rule changes: every number
 * is read from the outcome, the raid journal (memory only) and the engine's own selectors.
 */
import type { CompanyState } from '../../engine/company';
import { roomName } from '../../engine/content07';
import { themeText, trapText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { dungeonOf, postsOf, tempsAt, tileUpgradeCost, upgradeTile } from '../../engine/dungeon';
import { ODDS_SIMS, nextRaidOdds, oddsWord, oddsLevel } from '../../engine/odds';
import { dismissOutcome, startRaid, type RaidOutcome } from '../../engine/raid';
import type { BossGate } from '../../engine/types';
import type { RaidJournal } from '../juice/journal';

export type RouteMark = 'held' | 'breached' | 'unreached';
export interface RouteCell { key: string; name: string; mark: RouteMark }
/** The strip's cells at 360 px. */
export const ROUTE_MAX = 5;
const GATE_NAME: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };
const GATE_ORDER: readonly BossGate[] = ['mini', 'mid', 'final'];

/**
 * The route strip: the rooms the party fought in (board order), the three boss rooms and the Heart. Held = the crew won
 * that fight; Breached = the party got past; Not reached = the raid ended first. A won raid never reached the Heart; a
 * lost one breached it. Null without the journal (a reload): the strip would only guess, so it is left out.
 */
export function routeCells(c: CompanyState, o: RaidOutcome, j: RaidJournal | null): RouteCell[] | null {
  if (!j?.route || o.abandoned) return null;
  const d = dungeonOf(c, o.dungeon);
  const rooms: RouteCell[] = Object.entries(j.route).filter(([k]) => k.startsWith('room:')).map(([k, mark]) => ({ key: k, tile: Number(k.slice(5)), mark }))
    .sort((a, b) => a.tile - b.tile).map(({ key, tile, mark }) => ({ key, name: roomName(d, tile), mark }));
  const gates: RouteCell[] = GATE_ORDER.map(g => {
    const k = `boss:${g}`, mark = j.route![k];
    return { key: k, name: GATE_NAME[g], mark: mark ?? (o.won ? 'unreached' : 'breached') };
  });
  const heart: RouteCell = { key: 'heart', name: 'Heart', mark: o.won ? 'unreached' : 'breached' };
  const tail = [...gates, heart];
  return [...rooms.slice(Math.max(0, rooms.length - (ROUTE_MAX - tail.length))), ...tail];
}
export const ROUTE_WORD: Record<RouteMark, string> = { held: 'Held', breached: 'Breached', unreached: 'Not reached' };

/** One spend a won raid ends on: upgrade what did the work this raid (Rule 5, frame 06). */
export interface RaidSpend { title: string; why: string; gold: number; leaves: number; apply: (c: CompanyState) => CompanyState }
const times = (k: number) => (k === 1 ? 'once' : k === 2 ? 'twice' : `${k} times`);
/**
 * The trap that hurt the party most this raid (ties: the one that fired more), else the room that held, if its next level
 * is affordable. Null when nothing this raid did can be upgraded with the gold you hold.
 */
export function raidSpend(c: CompanyState, o: RaidOutcome, j: RaidJournal | null): RaidSpend | null {
  if (!o.won || !j) return null;
  const n = o.dungeon, d = dungeonOf(c, n);
  const traps = Object.entries(j.traps ?? {}).map(([tile, t]) => ({ tile: Number(tile), ...t }))
    .filter(t => d.tiles[t.tile]?.kind === 'trap').sort((a, b) => b.hp - a.hp || b.times - a.times);
  for (const t of traps) {
    const cost = tileUpgradeCost(c, n, t.tile), trap = d.tiles[t.tile]!.trap;
    if (!(cost <= c.gold)) continue;
    const name = trap ? trapText(trap).name : 'trap';
    return { title: `Upgrade the ${name}`, why: `it fired ${times(t.times)} this raid`, gold: cost, leaves: c.gold - cost, apply: x => tryApply(x, y => upgradeTile(y, n, t.tile)) };
  }
  const held = Object.entries(j.route ?? {}).filter(([k, m]) => m === 'held' && k.startsWith('room:')).map(([k]) => Number(k.slice(5)));
  for (const tile of held) {
    const cost = tileUpgradeCost(c, n, tile);
    if (!(cost <= c.gold)) continue;
    return { title: `Upgrade ${roomName(d, tile)}`, why: 'it held this raid', gold: cost, leaves: c.gold - cost, apply: x => tryApply(x, y => upgradeTile(y, n, tile)) };
  }
  return null;
}
const tryApply = (c: CompanyState, f: (c: CompanyState) => CompanyState) => { try { return f(c); } catch { return c; } };

/** Rule 6: a spend above half your gold needs a hold to confirm. */
export const needsHold = (gold: number, held: number) => gold > held / 2;

/** "While you save up": the most recent cleared, staffed dungeon below this one (the advice engine's replay pick). */
export function replayPick(c: CompanyState, n: number): { n: number; name: string; apply: (c: CompanyState) => CompanyState } | null {
  const easier = c.dungeons.filter(x => x.n < n && x.cleared).sort((a, b) => b.n - a.n)
    .find(x => postsOf(x).some(p => (p.kind === 'boss' ? x.bosses[p.gate] ?? [] : x.rooms[String(p.tile)] ?? []).length > 0 || tempsAt(x, p, c) > 0));
  if (!easier) return null;
  return { n: easier.n, name: dungeonName(easier.n, themeText(easier.theme).name), apply: x => tryApply(x, y => startRaid(y.lastOutcome ? dismissOutcome(y) : y, easier.n)) };
}

/** The odds read the statement shows (one selector, engine/odds.ts): the word and the share. */
export interface OddsRead { word: string; pct: number; level: ReturnType<typeof oddsLevel> }
/** Scratch raids per read: the shared read (ODDS_SIMS), so the card, Retry, the forecast and GO name the same band (Rule 6). */
export const STATEMENT_SIMS = ODDS_SIMS;
export function oddsRead(c: CompanyState, n: number): OddsRead | null {
  const o = nextRaidOdds(c, n, STATEMENT_SIMS);
  if (!o) return null;
  const level = oddsLevel(o.win);
  return { word: oddsWord(level), pct: Math.round(o.win * 100), level };
}
/** The odds of the next raid now and after `apply` (null after: the fix no longer applies or the read is still building). */
export function oddsBeforeAfter(c: CompanyState, n: number, apply: (c: CompanyState) => CompanyState): { before: OddsRead | null; after: OddsRead | null } {
  const before = oddsRead(c, n);
  let next: CompanyState | null = null;
  try { next = apply(c); } catch { next = null; }
  return { before, after: next && next !== c ? oddsRead(next, n) : null };
}
export const oddsText = (r: OddsRead | null) => (r ? `${r.word} ${r.pct}%` : '');
