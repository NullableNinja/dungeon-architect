import { createRng } from '../../engine/rng';
import { CLASSES, DROP_RARITY_WEIGHTS } from './data';
import { RAID, championMultFor, heroLevel, heroScale, raidPot } from './data05';
import { finiteCap } from './finite'; // v0.9.2 R-002
import { CONTENT } from './content';
import { CONTENT05, type StoryParty } from './content05';
import { applyPersonality } from './party';
import { names2 } from './names2Hook'; // names2 (its own chunk)
import { gearStats } from './economy';
import { rollAffix } from './forge';
import { gearDef } from './content';
import { CLASS_RESIST } from './skills';
import { pickAppearance } from './appearances';
import { legacyThemeFor } from './data05';
import { GENERIC_LINES } from './linePools'; // v1.0 W7
import { CLASS_IDS, RARITY_IDS, SLOTS, type ClassId, type Affix, type Rarity, type Slot, type Stats, type StatusId, type ThemeId } from './types';
import LOOT_POOLS from '../content/lootPools.json'; // doc 57 Lords (20261225-claude-lords-001): the new themes' loot

/** Gear a hero carries (and drops). v0.6: may carry an affix, which stays on the item when you loot it. */
export interface HeroItem { defId: string; rarity: Rarity; level: number; affix?: Affix }
export interface Hero {
  id: string; name: string; classId: ClassId; personality: string; look: string; level: number;
  stats: Stats; maxHp: number; hp: number; gear: HeroItem[]; gold: number;
  /** Statuses from traps, applied at the start of the next fight. */
  pending: StatusId[]; line: string;
}
/** v1.0 (docs/50): a party with fixed members and lines (the Nemesis), scaled to the slot like any other. */
export interface PartyCast {
  name: string; goal: string; intro: string; midLine: string; heroesWin: string; heroesLose: string;
  members: { name: string; classId: ClassId; personalityId: string; key: string }[];
}
export interface PartyInfo {
  name: string; goal: string; intro: string; midLine: string; heroesWin: string; heroesLose: string;
  story: StoryParty['slot'] | null; champion: boolean;
}
const SCALED: (keyof Stats)[] = ['hp', 'atk', 'def', 'mag', 'res'];
const ROLE_ORDER = { tank: 0, bruiser: 1, caster: 2, support: 3 } as const;

/**
 * Theme-weighted loot table (Tommy, 2026-12-22): each dungeon theme draws from its own deterministic pool of up to
 * 20 items per slot, with 8 favourites per slot weighted ×3, so duplicates keep coming for 3→1 merges however large
 * the gear catalogue grows.
 */
export function dropPool(n: number, stored?: ThemeId): { id: string; weight: number }[] {
  const theme = lootTheme(n, stored);
  const own = themedPool(theme);
  if (own) return own;
  const rng = createRng('v05-drop-pool', theme);
  const pool: { id: string; weight: number }[] = [];
  for (const slot of SLOTS) {
    const items = CONTENT.gear.filter(g => g.slot === slot).map(g => g.id);
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(rng.nextFloat() * (i + 1)); [items[i], items[j]] = [items[j]!, items[i]!]; }
    items.slice(0, 20).forEach((id, i) => pool.push({ id, weight: i < 8 ? 3 : 1 }));
  }
  return pool.length ? pool : CONTENT.gear.map(g => ({ id: g.id, weight: 1 }));
}
/**
 * Doc 57 Lords (change 20261225-claude-lords-001): whose loot pool dungeon n draws from. A dungeon stored with one of
 * the new themes that has a pool in lootPools.json draws that theme's own pool. Every other dungeon keeps the pool it
 * always had, keyed by the original six-theme cycle: the original six themes at any depth, a save from before doc 57
 * (whose stored theme is that cycle's), divisions and callers with no stored theme. So no existing dungeon of an
 * original theme changes its loot.
 */
export function lootTheme(n: number, stored?: ThemeId): ThemeId {
  return stored && stored in LOOT_POOLS.pools ? stored : legacyThemeFor(n);
}
const THEMED = new Map<string, { id: string; weight: number }[] | null>();
/** A new theme's pool: its eight favourites per slot at ×3, then the slot's other items at ×1 (20 per slot), or null. */
function themedPool(theme: ThemeId): { id: string; weight: number }[] | null {
  if (THEMED.has(theme)) return THEMED.get(theme)!;
  const spec = (LOOT_POOLS.pools as Partial<Record<string, Record<Slot, string[]>>>)[theme];
  let pool: { id: string; weight: number }[] | null = null;
  if (spec) {
    pool = [];
    for (const slot of SLOTS) {
      const items = CONTENT.gear.filter(g => g.slot === slot).map(g => g.id);
      const favourites = (spec[slot] ?? []).filter(id => items.includes(id));
      const rest = items.filter(id => !favourites.includes(id));
      [...favourites, ...rest].slice(0, 20).forEach((id, i) => pool!.push({ id, weight: i < favourites.length ? 3 : 1 }));
    }
    if (!pool.length) pool = null;
  }
  THEMED.set(theme, pool);
  return pool;
}
/** The item a roll `u` in [0, 1) lands on in `pool` (by weight; the caller makes the draw). */
function pickAt(u: number, pool: { id: string; weight: number }[]): string {
  let roll = u * pool.reduce((t, p) => t + p.weight, 0);
  for (const p of pool) { roll -= p.weight; if (roll < 0) return p.id; }
  return pool[pool.length - 1]!.id;
}

/** Which authored story (if any) plays raid `raid` of `total` in dungeon n. */
export function storyFor(n: number, raid: number, total: number): StoryParty | null {
  const stories = CONTENT05.parties.story.filter(s => s.dungeon === n);
  if (!stories.length) return null;
  if (raid === 1) return stories.find(s => s.slot === 'first') ?? null;
  if (raid === total) return stories.find(s => s.slot === 'champion') ?? null;
  const mids = stories.filter(s => s.slot === 'mid');
  for (let k = 0; k < mids.length; k++) {
    const at = Math.min(total - 1, Math.max(2, Math.round(((k + 1) * total) / (mids.length + 1))));
    if (at === raid) return mids[k]!;
  }
  return null;
}

function rollRarity(rng: { nextFloat(): number }, n: number, champion: boolean): Rarity {
  const boost = 1 + 0.35 * (n - 1) + (champion ? 1.5 : 0);
  const weights = RARITY_IDS.map(r => DROP_RARITY_WEIGHTS[r] * (r === 'common' ? 1 : boost));
  let roll = rng.nextFloat() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) { roll -= weights[i]!; if (roll < 0) return RARITY_IDS[i]!; }
  return 'common';
}

/**
 * v0.10.3 (docs/44 §5): past the escalation cap the hero step splits by stat. Attack and magic keep `lateDungeonPower` a
 * dungeon (the step inside `heroScale`); HP grows by `lateHpPower` and armour (def, res) by `lateDefPower`, and a small
 * party's armour takes the square-rooted size bonus, as its damage does (full size bonus on HP and armour squared a solo
 * hero's toughness). On the old step a D8 hero took 1,000+ crew hits to down, so only percent damage decided fights and
 * doubling the crew moved nothing. 1 for every stat up to the cap.
 */
export function lateStatMult(n: number, key: keyof Stats, size: number): number {
  const late = Math.max(0, Math.floor(n) - RAID.escalationCap);
  if (!late || key === 'atk' || key === 'mag') return 1;
  if (key === 'hp') return (RAID.lateHpPower / RAID.lateDungeonPower) ** late;
  if (key === 'def' || key === 'res') return (RAID.lateDefPower / RAID.lateDungeonPower) ** late / (RAID.lateDefSizeRoot ? Math.sqrt(RAID.sizeMult[Math.max(1, Math.min(4, size))]!) : 1);
  return 1;
}

/**
 * The raiding party for raid `raid` (1-based) of dungeon n. Authored stories where they exist, otherwise a generated
 * who + why. Deterministic per seed. `replay` raids in a cleared dungeon are always generated.
 * v0.8 exploit fix X-02: `gearSeed` (the attempt's own raid seed) rolls the gear and affixes the heroes carry and
 * drop, so a raid slot keeps its party (composition, names, looks and stats) on every retry but never carries the
 * same loot twice. It defaults to `seed`, which leaves every other caller exactly as before.
 */
export function generateRaidParty(seed: string, n: number, raid: number, total: number, replay = false, gearSeed = seed, cast?: PartyCast,
  /** Doc 57 Lords: the dungeon's stored theme, for its loot pool (`lootTheme`); absent = the original six-theme cycle. */ theme?: ThemeId): { info: PartyInfo; heroes: Hero[]; pot: number } {
  const rng = createRng(seed, `v05-party:${n}:${raid}:${replay ? 'r' : 's'}`);
  const gearRng = createRng(gearSeed, `v08-party-gear:${n}:${raid}:${replay ? 'r' : 's'}`);
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rng.nextFloat() * list.length)]!;
  const story = replay || cast ? null : storyFor(n, raid, total);
  const champion = !replay && !cast && raid === total;
  const { personalities, firstNames, classes, champions } = CONTENT.adventurers;
  /** Identity key per member: the same story hero or champion always has the same appearance. */
  let members: { name: string; classId: ClassId; personalityId: string; line: string; key?: string }[];
  let info: PartyInfo;
  if (cast) {
    // v1.0 (docs/50): a cast party (the Nemesis) brings its own people and lines; stats and gear follow the slot as usual.
    members = dedupeLines(cast.members.map(m => ({ ...m, line: personalities.find(p => p.id === m.personalityId)?.barks.enter[0] ?? cast.intro })), personalities);
    info = { name: cast.name, goal: cast.goal, intro: cast.intro, midLine: cast.midLine, heroesWin: cast.heroesWin, heroesLose: cast.heroesLose, story: null, champion: false };
  } else if (story) {
    members = story.members.map(m => ({ ...m, key: `story:${n}:${story.name}:${m.name}` }));
    info = { name: story.name, goal: story.goal, intro: story.intro, midLine: story.midLine, heroesWin: story.heroesWin, heroesLose: story.heroesLose, story: story.slot, champion };
  } else {
    const who = pick(CONTENT05.parties.who), why = pick(CONTENT05.parties.why);
    const leader = champion ? champions[(n - 1) % champions.length] : undefined;
    const classIds: ClassId[] = leader ? [leader.classId, ...who.classes.slice(0, 2)] : [...who.classes];
    members = classIds.map((classId, i) => {
      const personality = pick(personalities);
      const title = pick(classes.find(c => c.id === classId)?.titles ?? ['']);
      // Today's draws, exactly as before: no first-name draw for the champion leader (Q2: an extra draw here shifted every
      // later roll of a leader party). names2 then renames from its own stream, so turning it on moves no other roll.
      const old = i === 0 && leader ? leader.name : `${title} ${pick(firstNames)}`.trim();
      // names2: a name whose title agrees with it, and with the look it will get (looks are keyed by name, below).
      const n2 = names2();
      const name = i === 0 && leader ? leader.name : !n2 ? old
        : n2.heroName2(`${seed}:${n}:${raid}:${replay ? 'r' : 's'}:${i}`, classId, personality.id, full => pickAppearance(classId, `${seed}:${n}:${raid}:${replay ? 'r' : 's'}:${i}:${full}`)).full;
      return { name, classId, personalityId: personality.id, line: pick(personality.barks.enter), key: i === 0 && leader ? `champion:${leader.name}` : undefined };
    });
    members = dedupeLines(members, personalities); // v1.0 W7 (DANA-05): no two heroes in one party say the same line
    const name = leader ? `${leader.name}’s Elite` : who.text;
    info = {
      // v1.0 W7: these generic lines are the pools' fallbacks; startRaid swaps them for pool lines (linePools.partyQuotes).
      name, goal: `${who.text} ${why}`, intro: leader?.intro ?? `${who.text} ${why}`, midLine: GENERIC_LINES.midTaunt,
      heroesWin: GENERIC_LINES.lossQuote, heroesLose: leader?.defeat ?? GENERIC_LINES.winQuote, story: null, champion,
    };
  }
  const size = Math.max(1, Math.min(4, members.length));
  // The very first raid of the game is a gentle tutorial: a new player should win their first fight.
  // Dungeon 1 is an on-ramp: 45% → 70% → 80% → 90% → a 100% champion (economy audit: was 60/70/80/85 before stronger desks).
  const tutorial = n === 1 && !replay ? ([RAID.tutorialMult, ...RAID.onRamp][raid - 1] ?? 1) : 1;
  const base = heroScale(n, raid) * (champion ? championMultFor(n) : 1) * tutorial; // v0.8 WP-15: 1.0 on dungeons 1–2
  // Small parties: full toughness bonus on HP, square-rooted on damage (two bonuses multiplied would square the threat).
  // v1.0 readiness #11: a party with no tank and no healer gets a toughness bonus (HP and armour, like the size bonus).
  const bare = sustainlessAt(n, members.map(m => m.classId)) ? RAID.sustainlessToughness : 1;
  const hpScale = base * RAID.heroHpMult * RAID.sizeMult[size]! * bare, hitScale = base * Math.sqrt(RAID.sizeMult[size]!);
  const scaleOf = (key: keyof Stats) => (key === 'atk' || key === 'mag' ? hitScale : hpScale) * lateStatMult(n, key, size); // v0.10.3
  const pot = raidPot(n, raid, champion);
  const heroes = members.slice(0, 4).map((m, i): Hero => {
    const classId = (CLASS_IDS as readonly string[]).includes(m.classId) ? m.classId : 'knight';
    const spec = CLASSES[classId];
    const personality = personalities.find(p => p.id === m.personalityId) ?? personalities[0]!;
    const stats = { ...spec.base };
    for (const key of SCALED) stats[key] *= scaleOf(key);
    stats.spd *= Math.min(2, 1 + 0.04 * (n - 1));
    applyPersonality(stats, personality?.statEffect);
    // Every adventurer carries gear (Soda Dungeon rule): one piece, champions two. It drops the moment they go down.
    const items = champion ? 2 : 1;
    // Doc 57 Lords: a hero's stats come from the original cycle's pool (`statPool`), so the tuned difficulty is the same
    // in every theme; what it carries and drops comes from the dungeon's own pool (`lootPool`), on the same draw.
    const statPool = dropPool(n), lootPool = lootTheme(n, theme) === legacyThemeFor(n) ? statPool : dropPool(n, theme);
    const rollGear = (from: { nextFloat(): number }, affixSeed: string): { stat: HeroItem; loot: HeroItem }[] => Array.from({ length: items }, (_, k) => {
      const u = from.nextFloat();
      const def = gearDef(pickAt(u, statPool));
      const rarity = rollRarity(from, n, champion), level = Math.max(1, Math.round(heroLevel(n, raid) / 2));
      // Affixes use their own stream so the v0.5 party rolls (and the tuned difficulty) are unchanged.
      const affix = rollAffix(`${affixSeed}:${n}:${raid}:${replay ? 'r' : 's'}:${i}:${k}`, rarity, level);
      const stat = { defId: def.id, rarity, level, ...(affix ? { affix } : {}) };
      return { stat, loot: lootPool === statPool ? stat : { ...stat, defId: gearDef(pickAt(u, lootPool)).id } };
    });
    // v0.8 X-02: the slot's own roll sets the hero's stats (so a retry faces the same party, at the tuned difficulty);
    // what the hero actually carries, and drops, is rolled for this attempt.
    const slotRoll = rollGear(rng, seed), slotGear = slotRoll.map(x => x.stat);
    const gear = (gearSeed === seed ? slotRoll : rollGear(gearRng, gearSeed)).map(x => x.loot);
    for (const item of slotGear) for (const [stat, value] of Object.entries(gearStats(gearDef(item.defId).statProfile, item.rarity, item.level))) {
      if (stat in stats) stats[stat as keyof Stats] += value ?? 0;
    }
    for (const key of Object.keys(stats) as (keyof Stats)[]) stats[key] = finiteCap(Math.round(stats[key] * 10) / 10); // v0.9.2 R-002
    const maxHp = Math.max(1, finiteCap(Math.round(stats.hp)));
    return {
      id: `h:${i}`, name: m.name, classId, personality: personality?.id ?? '', look: pickAppearance(classId, m.key ?? `${seed}:${n}:${raid}:${replay ? 'r' : 's'}:${i}:${m.name}`),
      level: heroLevel(n, raid), stats, maxHp, hp: maxHp, gear, gold: Math.round(pot * RAID.heroGoldPct / 100 / size), pending: [], line: m.line,
    };
  });
  heroes.sort((a, b) => ROLE_ORDER[CLASSES[a.classId].role] - ROLE_ORDER[CLASSES[b.classId].role]);
  return { info, heroes: heroes.map((h, i) => ({ ...h, id: `h:${i}` })), pot };
}

export const heroResist = (classId: ClassId) => CLASS_RESIST[classId];
/** v1.0 readiness #11: a party with no tank (a taunting class) and no healer (a class whose special heals). */
export const isSustainless = (classes: readonly ClassId[]): boolean => classes.length > 0 && classes.every(id => !CLASSES[id]?.taunt && CLASSES[id]?.special !== 'heal_ally' && CLASSES[id]?.special !== 'self_heal');
/** v1.0 readiness #11: whether dungeon n's party of these classes gets the sustainless rule. */
export const sustainlessAt = (n: number, classes: readonly ClassId[]): boolean => n >= RAID.sustainlessFromDungeon && isSustainless(classes);

/**
 * v1.0 W7 (DANA-05: two heroes in one party both said "We can skip the briefing."): a member whose line an earlier
 * member already said takes the first unused entrance line of their own personality, starting from their seat, else
 * keeps it. No rng: the party's own stream (and so every stat, look and item) is exactly as before; only the words move.
 */
export function dedupeLines<M extends { personalityId: string; line: string }>(members: M[], personalities: readonly { id: string; barks: { enter: readonly string[] } }[]): M[] {
  const said = new Set<string>();
  return members.map((m, i) => {
    let line = m.line;
    if (said.has(line)) {
      const lines = personalities.find(p => p.id === m.personalityId)?.barks.enter ?? [];
      for (let k = 0; k < lines.length; k++) { const alt = lines[(i + k) % lines.length]!; if (!said.has(alt)) { line = alt; break; } }
    }
    said.add(line);
    return line === m.line ? m : { ...m, line };
  });
}
