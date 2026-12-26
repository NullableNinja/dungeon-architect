/**
 * v1.0 automatic careers (Tommy, 2026-12-26: "The first career path for a monster should be automatic and free for the
 * first change"). Pure. No switch: it ships for everyone.
 *
 * - **Automatic first path.** Once Careers are open (`isEarned(c, 'careers')`, the Dungeon 5 clear), every monster at
 *   `CAREER_UNLOCK_LEVEL` (10) or above with no career gets the best path for where it works:
 *   - on a boss post (mini, mid or the Heart): the tank / boss-guard path;
 *   - on a room post, a support-role monster: the support path;
 *   - otherwise, or when the type has no path of that kind: the type's best general path (the ranking the simulator
 *     has always used, so the guards model what players now get).
 *   Nothing is assigned during a raid (a career never changes mid-raid). The app runs this after every action and on
 *   load (save.ts repair), so levels from raids, supervisors, merges and hires are all covered.
 * - **The first change is free.** `careerChangeCost(m)` is 0 while `m.careerChanges` is 0 (absent), then `RESPEC_GEMS`.
 * - **One notice, not one per monster.** `autoCareers` records who started on `careerNotice`; the app shows
 *   `careerNoticeText` once and clears it with `clearCareerNotice`.
 */
import type { CompanyState } from './company';
import { MONSTERS } from './data';
import { CAREER_UNLOCK_LEVEL, RESPEC_GEMS, careerPath, careerPaths, type CareerEffect, type CareerEffectKind, type CareerPath } from './careers';
import { postOf } from './dungeon';
import { isEarned } from './unlocks';
import type { MonsterInstance } from './types';

/** The general ranking (was simulate.ts `CAREER_PRIORITY`): a path ranks by its best effect, lower is better. */
export const CAREER_PRIORITY: CareerEffectKind[] = ['post_stat_pct', 'stat_pct', 'shield_start', 'enemy_stat_pct', 'lifesteal', 'heal_pct', 'heal_post', 'ignore_def', 'splash',
  'taunt', 'weaken_on_hit', 'skill_level', 'poison_stack', 'cleanse_once', 'xp_pct', 'trap_pct', 'gold_pct', 'loot_upgrade', 'bones_per_fight', 'vault_guard', 'room_cost_pct', 'memo_pct', 'hire_pct'];
export const pathScore = (path: CareerPath) => Math.min(...path.effects.map(e => CAREER_PRIORITY.indexOf(e.kind)));

const TANK_STATS = new Set(['hp', 'def', 'res']);
/** A path that holds the line: taunt, a starting shield, or more HP / defence / resistance. */
const isTankEffect = (e: CareerEffect) => e.kind === 'taunt' || e.kind === 'shield_start'
  || ((e.kind === 'stat_pct' || e.kind === 'post_stat_pct') && TANK_STATS.has(e.stat));
/** A path that keeps coworkers going: heals, cleanses, buffs for the post, or debuffs on the heroes. */
const isSupportEffect = (e: CareerEffect) => e.kind === 'heal_pct' || e.kind === 'heal_post' || e.kind === 'cleanse_once'
  || e.kind === 'post_stat_pct' || e.kind === 'enemy_stat_pct';

const best = (paths: CareerPath[]) => [...paths].sort((a, b) => pathScore(a) - pathScore(b))[0];
/** Where a monster works, for the choice: a boss post, a room post, or idle. */
export type CareerRole = 'boss' | 'support' | 'general';
export function careerRole(c: CompanyState, m: Pick<MonsterInstance, 'uid' | 'type'>): CareerRole {
  const at = postOf(c, m.uid);
  if (at?.post.kind === 'boss') return 'boss';
  if (at && MONSTERS[m.type]?.role === 'support') return 'support';
  return 'general';
}
/** The path a monster gets automatically (deterministic: the same company and monster always give the same path). */
export function autoCareerPath(c: CompanyState, m: Pick<MonsterInstance, 'uid' | 'type'>): CareerPath | undefined {
  const paths = careerPaths(m.type);
  if (!paths.length) return undefined;
  const role = careerRole(c, m);
  const fit = role === 'boss' ? paths.filter(p => p.effects.some(isTankEffect))
    : role === 'support' ? paths.filter(p => p.effects.some(isSupportEffect)) : [];
  return best(fit.length ? fit : paths);
}

/** Whether this monster is due its automatic first path now. */
export const careerDue = (c: CompanyState, m: MonsterInstance) => !m.career && m.level >= CAREER_UNLOCK_LEVEL;
/**
 * Give every due monster its automatic path and record them on `careerNotice` (appended, so several actions before the
 * notice is shown add up). Returns the same object when nobody is due, so callers can compare by reference.
 */
export function autoCareers(c: CompanyState, opts: { gated?: boolean } = {}): CompanyState {
  // `gated: false` is for the simulator, whose caller already decides when Careers are open (its rollout option).
  if (c.raid || (opts.gated !== false && !isEarned(c, 'careers'))) return c;
  const due = c.monsters.filter(m => careerDue(c, m));
  if (!due.length) return c;
  const picks = new Map<string, string>();
  for (const m of due) { const path = autoCareerPath(c, m); if (path) picks.set(m.uid, path.id); }
  if (!picks.size) return c;
  return {
    ...c,
    monsters: c.monsters.map(m => (picks.has(m.uid) ? { ...m, career: picks.get(m.uid)! } : m)),
    careerNotice: [...(c.careerNotice ?? []), ...[...picks].map(([uid, career]) => ({ uid, career }))],
  };
}

/** Gems a career change costs this monster: the first change is free. */
export const careerChangeCost = (m: Pick<MonsterInstance, 'careerChanges'>) => ((m.careerChanges ?? 0) > 0 ? RESPEC_GEMS : 0);
/** The Crew label for the change control: "Change path · Free" or "Change path · 30 gems". */
export const careerChangeLabel = (m: Pick<MonsterInstance, 'careerChanges'>) => `Change path · ${careerChangeCost(m) ? `${careerChangeCost(m)} gems` : 'Free'}`;

/**
 * The one notice for `careerNotice`: "3 monsters started careers: Celia → Bouncer, Grub → Enforcer, Pip → Medic …
 * · Change any time · first change free". `nameOf` gives a monster's display name (the UI passes its own). Null when
 * there is nothing to say (an entry whose monster left is dropped).
 */
export function careerNoticeText(c: CompanyState, nameOf: (m: MonsterInstance) => string, shown = 3): string | null {
  const rows = (c.careerNotice ?? []).flatMap(({ uid, career }) => {
    const m = c.monsters.find(x => x.uid === uid);
    const path = m && careerPath(m.type, career);
    return m && path ? [`${nameOf(m)} → ${path.name}`] : [];
  });
  if (!rows.length) return null;
  const head = rows.length === 1 ? '1 monster started a career' : `${rows.length} monsters started careers`;
  const list = rows.slice(0, shown).join(', ') + (rows.length > shown ? ', …' : '');
  return `${head}: ${list} · Change any time · first change free`;
}
/** Drop the notice once shown. */
export const clearCareerNotice = (c: CompanyState): CompanyState => {
  if (!c.careerNotice) return c;
  const { careerNotice: _shown, ...rest } = c;
  return rest as CompanyState;
};
/** Save repair for `careerNotice`: well-formed entries only; absent or empty stays absent. */
export function repairCareerNotice(raw: unknown): CompanyState['careerNotice'] {
  if (!Array.isArray(raw)) return undefined;
  const rows = raw.filter((x): x is { uid: string; career: string } => !!x && typeof x === 'object' && typeof (x as { uid?: unknown }).uid === 'string' && typeof (x as { career?: unknown }).career === 'string')
    .map(({ uid, career }) => ({ uid, career }));
  return rows.length ? rows : undefined;
}
/** Save repair for `careerChanges`: a whole number ≥ 0; absent (or 0) stays absent, so the first change is free. */
export const repairCareerChanges = (raw: unknown): number | undefined =>
  (typeof raw === 'number' && Number.isFinite(raw) && raw >= 1 ? Math.min(1_000_000, Math.floor(raw)) : undefined);
