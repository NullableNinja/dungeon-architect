import { APPEARANCES, appearanceClass, pickAppearance } from './appearances';
import { CONTENT } from './content';
import { CONTENT05, type StoryParty } from './content05';
import { partiesToClear } from './data05';
import { storyFor, type Hero } from './heroes';
import { newStats } from './lifetime';
import { openChest } from './treasury';
import type { CompanyState } from './company';
import type { RaidState } from './raid';
import { CLASS_IDS, type ChampionId, type ClassId } from './types';

/**
 * v0.7 Case Files (design §6), the Rogues' Gallery. Every hero you down files one copy of its card.
 *
 * Card identity: a hero's appearance id (`Hero.look`, e.g. `knight_a_01`). Looks are stable (picked from a seeded key and
 * stored on the hero), unique across classes (216 in the library), and each belongs to exactly one class, so a class
 * page is that class's looks. Heroes whose class has no art fall back to the bare class id, which is filed but sits on
 * no page. Special Cases are one card per authored story party (`story:<dungeon>:<slug>`) and per champion
 * (`champion:<id>`), filed when your dungeon defeats that party.
 */
export type AlbumPageId = ClassId | 'special';
export const SPECIAL_PAGE = 'special' as const;
export const PAGE_IDS: readonly AlbumPageId[] = [...CLASS_IDS, SPECIAL_PAGE];
export const PAGE_REWARD = { gems: 30, chest: 'rare' as const };
export const SPECIAL_REWARD = { gems: 0, chest: 'legendary' as const };
/** Duplicate copies per gem when shredding. v0.8 X-11: replays of cleared dungeons file new cards only. */
export const SHRED_COPIES = 5;

const slug = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const storyCardId = (s: Pick<StoryParty, 'dungeon' | 'name'>) => `story:${s.dungeon}:${slug(s.name)}`;
export const championCardId = (id: ChampionId | string) => `champion:${id}`;

/** One Special Cases card: who it is and the look to draw it with (the party leader's stable appearance). */
/** `kind` (v0.9): which Case Files frame the card wears (story party, or a champion party or named champion). */
export interface SpecialCard { id: string; name: string; note: string; classId: ClassId; look: string; kind: 'story' | 'champion' }
let specialCache: { stories: unknown; champions: unknown; cards: SpecialCard[] } | null = null;
export function specialCards(): SpecialCard[] {
  if (specialCache && specialCache.stories === CONTENT05.parties.story && specialCache.champions === CONTENT.adventurers.champions) return specialCache.cards;
  const stories = CONTENT05.parties.story.map((s): SpecialCard => {
    const lead = s.members[0]!;
    return { id: storyCardId(s), name: s.name, note: `Dungeon ${s.dungeon} · ${s.slot === 'champion' ? 'champion' : 'story'} party`, classId: lead.classId, kind: s.slot === 'champion' ? 'champion' : 'story',
      look: pickAppearance(lead.classId, `story:${s.dungeon}:${s.name}:${lead.name}`) };
  });
  const champions = CONTENT.adventurers.champions.map((ch): SpecialCard => ({
    id: championCardId(ch.id), name: ch.name, note: 'Champion', classId: ch.classId, look: pickAppearance(ch.classId, `champion:${ch.name}`), kind: 'champion',
  }));
  specialCache = { stories: CONTENT05.parties.story, champions: CONTENT.adventurers.champions, cards: [...stories, ...champions] };
  return specialCache.cards;
}

export interface AlbumPage { id: AlbumPageId; cards: string[] }
export function albumPage(id: AlbumPageId): AlbumPage {
  return { id, cards: id === SPECIAL_PAGE ? specialCards().map(s => s.id) : [...(APPEARANCES[id] ?? [])] };
}
export const albumPages = (): AlbumPage[] => PAGE_IDS.map(albumPage);

/** The page a card id belongs to, or null. */
export function cardPage(cardId: string): AlbumPageId | null {
  if (cardId.startsWith('story:') || cardId.startsWith('champion:')) return specialCards().some(s => s.id === cardId) ? SPECIAL_PAGE : null;
  const cls = appearanceClass(cardId);
  return cls && APPEARANCES[cls].includes(cardId) ? cls : null;
}

export const copies = (c: Pick<CompanyState, 'album'>, cardId: string) => c.album?.[cardId] ?? 0;
export interface PageProgress { owned: number; total: number; complete: boolean; claimed: boolean }
export function pageProgress(c: Pick<CompanyState, 'album' | 'albumClaimed'>, id: AlbumPageId): PageProgress {
  const cards = albumPage(id).cards;
  const owned = cards.filter(card => copies(c, card) > 0).length;
  return { owned, total: cards.length, complete: cards.length > 0 && owned === cards.length, claimed: (c.albumClaimed ?? []).includes(id) };
}
/** Pages complete and not yet claimed. */
export const claimablePages = (c: CompanyState) => PAGE_IDS.filter(id => { const p = pageProgress(c, id); return p.complete && !p.claimed; });

/** Copies beyond the first of every card. */
export const duplicates = (c: Pick<CompanyState, 'album'>) => Object.values(c.album ?? {}).reduce((t, n) => t + Math.max(0, n - 1), 0);
/** Gems a shred would pay now. */
export const shredValue = (c: Pick<CompanyState, 'album'>) => Math.floor(duplicates(c) / SHRED_COPIES);

const fail = (message: string): never => { throw new Error(message); };
export function fileCard(c: CompanyState, cardId: string, n = 1): CompanyState {
  return { ...c, album: { ...c.album, [cardId]: copies(c, cardId) + n } };
}

/**
 * Heroes that just went down: one card each, plus the lifetime "heroes downed" counters. v0.8 exploit fix X-11: on a
 * replay of an already-cleared dungeon (`replay`), a card is filed only if it is new; its duplicates don't pile up for
 * shredding (the "heroes downed" counters and dailies still count every hero).
 */
export function fileDowned(c: CompanyState, heroes: Pick<Hero, 'look' | 'classId'>[], replay = false): CompanyState {
  if (!heroes.length) return c;
  const album = { ...c.album };
  const stats = { ...(c.stats ?? newStats()) };
  const byClass = { ...stats.heroesDownedByClass };
  for (const h of heroes) {
    const card = h.look || h.classId;
    if (!replay || !album[card]) album[card] = (album[card] ?? 0) + 1;
    byClass[h.classId] = (byClass[h.classId] ?? 0) + 1;
  }
  return { ...c, album, stats: { ...stats, heroesDowned: stats.heroesDowned + heroes.length, heroesDownedByClass: byClass } };
}

/** The Special Cases card a defeated raid earns (story party or champion), if any. Replays never are. */
export function specialCaseFor(r: Pick<RaidState, 'dungeon' | 'raidNo' | 'replay' | 'info'>): string | null {
  if (r.replay) return null;
  const story = storyFor(r.dungeon, r.raidNo, partiesToClear(r.dungeon));
  if (story) return storyCardId(story);
  if (!r.info.champion) return null;
  const champions = CONTENT.adventurers.champions;
  const leader = champions[(r.dungeon - 1) % champions.length];
  return leader ? championCardId(leader.id) : null;
}

/** Shred duplicates: every 5 spare copies become 1 gem (the most-duplicated cards go first; one copy of each is kept). */
export function shredDuplicates(c: CompanyState): CompanyState {
  const gems = shredValue(c);
  if (gems < 1) fail(`Shredding needs ${SHRED_COPIES} duplicate copies (${duplicates(c)} so far).`);
  let left = gems * SHRED_COPIES;
  const album = { ...c.album };
  const order = Object.keys(album).filter(k => album[k]! > 1).sort((a, b) => album[b]! - album[a]! || (a < b ? -1 : 1));
  for (const id of order) {
    if (left <= 0) break;
    const take = Math.min(left, album[id]! - 1);
    album[id] = album[id]! - take;
    left -= take;
  }
  return { ...c, album, gems: (c.gems ?? 0) + gems };
}

/** Claim a completed page: 30 gems and a free Rare Chest; Special Cases: a free Legendary Chest. */
export function claimPageReward(c: CompanyState, id: AlbumPageId): CompanyState {
  if (!PAGE_IDS.includes(id)) fail('Unknown page.');
  const p = pageProgress(c, id);
  if (p.claimed) fail('That page reward was already claimed.');
  if (!p.complete) fail(`File every card on this page first (${p.owned}/${p.total}).`);
  const reward = id === SPECIAL_PAGE ? SPECIAL_REWARD : PAGE_REWARD;
  const paid = { ...c, gems: (c.gems ?? 0) + reward.gems, albumClaimed: [...(c.albumClaimed ?? []), id] };
  return openChest(paid, reward.chest, { free: true }).company;
}

/** Save repair: card counts are whole numbers ≥ 1 (zeros dropped); claimed pages are known page ids, once each. */
export function repairAlbum(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) if (typeof v === 'number' && Number.isFinite(v) && v >= 1) out[k] = Math.floor(v);
  return out;
}
export function repairAlbumClaimed(raw: unknown): AlbumPageId[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((x): x is AlbumPageId => typeof x === 'string' && (PAGE_IDS as readonly string[]).includes(x)))];
}
