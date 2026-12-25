/**
 * v0.10 battle controls, company layer (docs/40_BATTLE_CONTROLS.md): which stance each post fights in, setting one,
 * and whether stances and Workplace Incidents are open. The tables live in battleControls.ts (a leaf for battle.ts).
 */
import type { CompanyState } from './company';
import { dungeonOf, postKey, type DungeonState, type Post } from './dungeon';
import { isEarned } from './unlocks';
import { STANCES, STANCE_IDS, isStanceId, type StanceId } from './battleControls';

/**
 * Battle stances open after the Dungeon 3 clear (the rollout's `stances` department, or grandfathered). Engine rules read
 * `isEarned`: v0.9.2 R-051 made "Show all features" view-only, so the toggle shows stances locked but never opens them.
 */
export const stancesOpen = (c: CompanyState) => isEarned(c, 'stances');
/** Raids started now carry Workplace Incidents (the rollout's `incidents` department: from Dungeon 2; earned, not previewed). */
export const incidentsOpen = (c: CompanyState) => isEarned(c, 'incidents');
/** The stances a post offers: Protect only where there is a boss to protect. */
export const stanceOptions = (post: Post): StanceId[] => STANCE_IDS.filter(id => post.kind === 'boss' || !STANCES[id].bossOnly);
/** The stance a post fights in (absent, unknown or not offered at this post = Balanced). */
export function stanceAt(d: DungeonState, post: Post): StanceId {
  const id = d.stances?.[postKey(post)];
  return isStanceId(id) && stanceOptions(post).includes(id) ? id : 'balanced';
}
const fail = (message: string): never => { throw new Error(message); };
/** Set post's stance in dungeon n. Balanced is stored as absent, so an untouched save never changes shape. */
export function setStance(c: CompanyState, n: number, post: Post, stance: StanceId): CompanyState {
  if (!stancesOpen(c)) fail('Battle stances open after Dungeon 3.');
  if (!stanceOptions(post).includes(stance)) fail('That stance is not available at this post.');
  const d = dungeonOf(c, n), key = postKey(post);
  const { [key]: _old, ...rest } = d.stances ?? {};
  const stances = stance === 'balanced' ? rest : { ...rest, [key]: stance };
  const { stances: _was, ...bare } = d;
  const next: DungeonState = Object.keys(stances).length ? { ...bare, stances } : bare;
  return { ...c, dungeons: c.dungeons.map(x => (x.n === n ? next : x)) };
}
/**
 * Save repair: known stances on well-formed post keys only; Balanced entries dropped; nothing left = absent. Pass the
 * dungeon and a stance must also name a post it has (a boss room, or a slot that is a minion room now): a stance left on
 * a slot whose room was removed or moved would otherwise come back the day that slot became a room again
 * (20261225-claude-remodel-drag-001, soak bot finding).
 */
export function repairStances(raw: unknown, d?: Pick<DungeonState, 'tiles'>): Record<string, StanceId> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const out = Object.fromEntries(Object.entries(raw as Record<string, unknown>).filter(([key, id]) =>
    isStanceId(id) && id !== 'balanced' && (/^room:\d+$/.test(key) || (/^boss:(mini|mid|final)$/.test(key))) && (!STANCES[id].bossOnly || key.startsWith('boss:'))
    && (!d || key.startsWith('boss:') || d.tiles[Number(key.slice(5))]?.kind === 'minion_room')));
  return Object.keys(out).length ? (out as Record<string, StanceId>) : undefined;
}
/** The dungeon without stances on posts it no longer has (after a remodel); unchanged when there are none. */
export function dropStaleStances(d: DungeonState): DungeonState {
  if (!d.stances) return d;
  const kept = repairStances(d.stances, d);
  if (kept && Object.keys(kept).length === Object.keys(d.stances).length) return d;
  const { stances: _old, ...bare } = d;
  return kept ? { ...bare, stances: kept } : bare;
}
