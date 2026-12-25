/**
 * v0.8 WP-06 reward moments: pure builders that turn an engine action (company before → after) into one
 * `RewardMoment` for the shared reveal (RewardReveal.tsx). No React state here, so the builders are unit-tested.
 */
import type { ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import { gearDef, monsterText } from '../../engine/content';
import { themeText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { dungeonOf, postOf } from '../../engine/dungeon';
import { monsterRarity, rarityIndex } from '../../engine/recruit';
import { autoMergeMonsters, monsterPower } from '../../engine/staffing'; // v1 juice R-028
import { monsterStats } from '../../engine/stats'; // v1 juice R-028
import type { BossGate, ItemInstance, MonsterId, MonsterInstance, MonsterRarity, Rarity } from '../../engine/types';
import { RARITY_IDS } from '../../engine/types';
import { isInterim } from '../../engine/firstSession'; // v1.0 B8
import type { Sfx } from '../sound'; // v1.0 B8

export type RewardKind = 'contract' | 'merger' | 'chest' | 'claim' | 'collect';
export interface RewardMonster { uid: string; type: MonsterId; look?: string | null; name: string; rarity: MonsterRarity; level: number; post: string }
export interface RewardItem { uid: string; defId: string; rarity: Rarity; name: string }
export type CurrencyId = 'gold' | 'souls' | 'gems' | 'bones';
export interface RewardAmount { id: CurrencyId; label: string; value: number }
export interface RewardAction { label: string; run: () => void; primary?: boolean }
export interface RewardMoment {
  /** Identity for de-duplication (StrictMode runs `act` updaters twice): the same key is shown once. */
  key: string;
  kind: RewardKind;
  title: string;
  subtitle?: string;
  /** Rubber-stamp text (FILED, COLLECTED, HIRED, CASE CLOSED…). */
  stamp?: string;
  /** The beat's rarity: foil colour and paper confetti from rare up. */
  rarity?: Rarity;
  monster?: RewardMonster;
  /** Merger: the two coworkers merged into `monster`, and the rarity stars before → after. */
  donors?: RewardMonster[];
  stars?: { from: number; to: number };
  /** v1 juice R-028: the merged monster's stats before → after ("Power 93 → 108 · HP 120 → 160 · ATK 20 → 26"). */
  statLine?: string;
  /** Cards flip one at a time, rarest last (already ordered by the builders). */
  items?: RewardItem[];
  amounts?: RewardAmount[];
  /** Optional art above the cards (the chest). */
  art?: ReactNode;
  actions?: RewardAction[];
  /** Package D §7: the tier on the reward ladder (S, M, B, H); unset, the rarity picks it (system/ladder.ts). */
  tier?: import('../system/ladder').Tier;
  /** Runs once when the reveal closes (or at once if no reveal host is mounted). */
  onClose?: () => void;
  /** v1.0 B8 (docs/68): the stamp's cue for a claim or collect moment (default `stamp`). */
  cue?: Sfx;
}

const CURRENCY_LABEL: Record<CurrencyId, string> = { gold: 'Gold', souls: 'Souls', gems: 'Gems', bones: 'Bones' };
const GATE: Record<BossGate, string> = { mini: 'the Mini-boss room', mid: 'the Mid-boss room', final: 'the Heart' };
export const RARE_BEAT = rarityIndex('rare');
/** True when a rarity earns the foil beat and confetti (rare and above). */
export const isRareBeat = (r: Rarity | undefined) => !!r && RARITY_IDS.indexOf(r) >= RARE_BEAT;

const nameOf = (m: MonsterInstance) => m.name ?? monsterText(m.type).name;
/** "posted to the Heart of The Mailroom", "posted to Minion room 4 of …" or "in the break room". */
export function postText(c: CompanyState, uid: string): string {
  const at = postOf(c, uid);
  if (!at) return 'in the break room';
  const d = dungeonOf(c, at.n);
  const where = dungeonName(d.n, themeText(d.theme).name);
  return `posted to ${at.post.kind === 'boss' ? GATE[at.post.gate] : `Minion room ${at.post.tile}`} · ${where}`;
}
export function rewardMonster(c: CompanyState, m: MonsterInstance): RewardMonster {
  return { uid: m.uid, type: m.type, look: m.look, name: nameOf(m), rarity: monsterRarity(m), level: m.level, post: postText(c, m.uid) };
}
const byRarity = (a: Rarity, b: Rarity) => RARITY_IDS.indexOf(a) - RARITY_IDS.indexOf(b);
/** Item cards for a reveal, rarest LAST (the flip order builds to the best card). */
export function rewardItems(items: readonly ItemInstance[]): RewardItem[] {
  return items.map((i, n) => ({ i, n })).sort((a, b) => byRarity(a.i.rarity, b.i.rarity) || a.n - b.n)
    .map(({ i }) => ({ uid: i.uid, defId: i.defId, rarity: i.rarity, name: gearDef(i.defId).name }));
}
const best = (rs: Rarity[]): Rarity | undefined => rs.slice().sort(byRarity).at(-1);

/** What an action paid out: currency gains, new items and new monsters. */
export function diffReward(before: CompanyState, after: CompanyState) {
  const amounts: RewardAmount[] = [];
  for (const id of ['gold', 'souls', 'gems', 'bones'] as const) {
    const gain = Math.round((after[id] ?? 0) - (before[id] ?? 0));
    if (gain > 0) amounts.push({ id, label: CURRENCY_LABEL[id], value: gain });
  }
  const had = new Set(before.inventory.map(i => i.uid));
  const items = after.inventory.filter(i => !had.has(i.uid));
  const crew = new Set(before.monsters.map(m => m.uid));
  const monsters = after.monsters.filter(m => !crew.has(m.uid));
  return { amounts, items, monsters };
}

/** Hiring or Mythic Contract: the new recruit, its rarity and where autoStation put it. */
export function contractMoment(before: CompanyState, after: CompanyState): RewardMoment | null {
  const m = diffReward(before, after).monsters[0];
  if (!m) return null;
  const recruit = rewardMonster(after, m);
  return {
    key: `contract:${after.seed}:${m.uid}`, kind: 'contract', rarity: recruit.rarity, monster: recruit, stamp: 'HIRED',
    title: recruit.rarity === 'mythic' ? 'Mythic Contract signed' : 'Hiring Contract signed',
    subtitle: `${recruit.name} joined · ${recruit.post}`,
  };
}

/** v1 juice R-028: an honest before → after line for a merged monster (power, HP and its main attack stat). */
export function mergeStatLine(before: CompanyState, was: MonsterInstance, after: CompanyState, now: MonsterInstance): string {
  const a = monsterStats(before, was), b = monsterStats(after, now);
  const atk = b.mag > b.atk ? (['MAG', a.mag, b.mag] as const) : (['ATK', a.atk, b.atk] as const);
  const n = (x: number) => Math.round(x).toLocaleString('en-US');
  return `Power ${n(monsterPower(before, was))} → ${n(monsterPower(after, now))} · HP ${n(a.hp)} → ${n(b.hp)} · ${atk[0]} ${n(atk[1])} → ${n(atk[2])}`;
}
/** Merger (rarity merge): two coworkers fold into the kept one; the stars fill to the new rarity. */
export function mergerMoment(before: CompanyState, after: CompanyState, keepUid: string): RewardMoment | null {
  const was = before.monsters.find(m => m.uid === keepUid), now = after.monsters.find(m => m.uid === keepUid);
  if (!was || !now) return null;
  const gone = before.monsters.filter(m => m.uid !== keepUid && !after.monsters.some(x => x.uid === m.uid));
  const merged = rewardMonster(after, now);
  return {
    key: `merger:${after.seed}:${keepUid}:${merged.rarity}`, kind: 'merger', rarity: merged.rarity, monster: merged,
    donors: gone.slice(0, 2).map(m => rewardMonster(before, m)),
    stars: { from: rarityIndex(monsterRarity(was)) + 1, to: rarityIndex(merged.rarity) + 1 },
    stamp: 'MERGED', title: 'Merger approved', subtitle: `${merged.name} is now ${merged.rarity} · Lv ${merged.level}`,
    statLine: mergeStatLine(before, was, after, now), // v1 juice R-028
  };
}
/**
 * v1 juice R-028 (DANA-07): Auto-merge gets the same merge moment. The reveal shows the biggest merger of the batch
 * (highest new rarity, then the last one); the subtitle counts the rest.
 */
export function autoMergerMoment(before: CompanyState, after: CompanyState): RewardMoment | null {
  const merges = autoMergeMonsters(before).merges;
  if (!merges.length) return null;
  const top = merges.reduce((best, m) => (rarityIndex(m.to) >= rarityIndex(best.to) ? m : best), merges[0]!);
  const was = before.monsters.find(m => m.uid === top.keep.uid), now = after.monsters.find(m => m.uid === top.keep.uid);
  if (!was || !now) return null;
  const merged = rewardMonster(after, now), more = merges.length - 1;
  return {
    key: `automerge:${after.seed}:${top.keep.uid}:${merged.rarity}:${merges.length}`, kind: 'merger', rarity: merged.rarity, monster: merged,
    donors: top.donors.slice(0, 2).map(m => rewardMonster(before, m)),
    stars: { from: rarityIndex(monsterRarity(was)) + 1, to: rarityIndex(merged.rarity) + 1 },
    stamp: 'MERGED', title: more ? `${merges.length} mergers approved` : 'Merger approved',
    subtitle: `${merged.name} is now ${merged.rarity} · Lv ${merged.level}${more ? ` · and ${more} more merger${more === 1 ? '' : 's'}` : ''}`,
    statLine: mergeStatLine(before, was, after, now),
  };
}

/** A chest's items, flipped one at a time with the rarest last. */
export function chestMoment(chestName: string, items: readonly ItemInstance[], extra: Partial<RewardMoment> = {}): RewardMoment {
  const cards = rewardItems(items);
  return { key: `chest:${items.map(i => i.uid).join(',')}`, kind: 'chest', title: chestName, rarity: best(cards.map(c => c.rarity)), items: cards, ...extra };
}

/** A claim or a collection: a stamp, a count-up tally of the currencies and any items (a free chest). */
export function claimMoment(before: CompanyState, after: CompanyState, opts: { key: string; title: string; subtitle?: string; stamp?: string; kind?: 'claim' | 'collect' }): RewardMoment | null {
  const { amounts, items } = diffReward(before, after);
  if (!amounts.length && !items.length) return null;
  const cards = rewardItems(items);
  return {
    key: opts.key, kind: opts.kind ?? 'claim', title: opts.title, subtitle: opts.subtitle,
    stamp: opts.stamp ?? (opts.kind === 'collect' ? 'COLLECTED' : 'FILED'), amounts, items: cards, rarity: best(cards.map(c => c.rarity)),
  };
}

/**
 * v1.0 B8 (docs/68, C7): the Interim Supervisor made permanent. It had no moment (only the generic level blip); now a
 * small reveal: the PERMANENT stamp lands with sound pack 2's `review_stamp`, still under reduced motion. Null unless
 * dungeon `n` went from an interim to a real supervisor.
 */
export function permanentMoment(before: CompanyState, after: CompanyState, n: number): RewardMoment | null {
  const was = before.dungeons.find(d => d.n === n), now = after.dungeons.find(d => d.n === n);
  if (!was || !now || !isInterim(was) || !now.manager || isInterim(now)) return null;
  const t = themeText(now.theme);
  return {
    key: `permanent:${after.seed}:${n}`, kind: 'collect', title: 'Supervisor made permanent', stamp: 'PERMANENT', cue: 'review_stamp',
    subtitle: `${t.managerName} runs ${dungeonName(n, t.name)} at full pay: gold, souls and gems every hour, even while you are away.`,
  };
}
