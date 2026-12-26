import { createRng } from '../../../../engine/rng';
import type { CompanyState } from '../../company';
import { openChest } from '../../treasury';
import type { ItemInstance } from '../../types';
import { seasonPlanForDay, themeOf } from './calendar';
import { ALBUM, ALBUM_SIZE, SEASON_THEMES, pageOf, starOf, type SeasonId } from './content';
import { emptyAlbum, getSeason, withSeason, type SeasonAlbum, type SeasonState } from './state';

/**
 * E3c · the season album in the Swag Binder (doc 72 §5.3): 4 pages × 9 stickers; a Swag Bag holds 3; the week's
 * featured page draws ×2; duplicates trade in for Swap Points (N★ → N); a missing N★ sticker of your choice costs
 * 10/15/22/32/45. A filed page pays 30 gems + a Supply Crate; the whole album a Legendary Crate + the season's frame.
 * Bags are seeded by the company seed and `bagsOpened`, so a reload never re-rolls a bag.
 */
export const albumOf = (s: SeasonState, id: SeasonId): SeasonAlbum => s.albums[id] ?? emptyAlbum();
export const pageDone = (a: SeasonAlbum, page: number): boolean => a.have.slice(page * ALBUM.perPage, (page + 1) * ALBUM.perPage).every(n => n > 0);
export const stickersHeld = (a: SeasonAlbum): number => a.have.filter(n => n > 0).length;
export const duplicatePoints = (a: SeasonAlbum): number => a.have.reduce((t, n, i) => t + Math.max(0, n - 1) * starOf(i), 0);

/** Weighted draw of one sticker index for the album at the featured pages. */
export function drawSticker(rng: { nextFloat(): number }, featured: readonly number[]): number {
  const w = (i: number) => ALBUM.starWeight[starOf(i)]! * (featured.includes(pageOf(i)) ? ALBUM.featuredBoost : 1);
  let total = 0;
  for (let i = 0; i < ALBUM_SIZE; i++) total += w(i);
  let x = rng.nextFloat() * total;
  for (let i = 0; i < ALBUM_SIZE; i++) { x -= w(i); if (x < 0) return i; }
  return ALBUM_SIZE - 1;
}

export interface FiledPrize { page?: number; album?: boolean; gems: number; items: ItemInstance[]; frame?: string }
/** Pay any page (and album) prize newly earned in album `id`. */
function filePrizes(c: CompanyState, id: SeasonId): { company: CompanyState; prizes: FiledPrize[] } {
  let company = c;
  const prizes: FiledPrize[] = [];
  for (let page = 0; page < ALBUM.pages; page++) {
    const s = getSeason(company)!; const a = albumOf(s, id);
    if (a.filed.includes(page) || !pageDone(a, page)) continue;
    company = withSeason(company, { ...s, albums: { ...s.albums, [id]: { ...a, filed: [...a.filed, page].sort() } } });
    const r = openChest(company, 'supply', { free: true });
    company = { ...r.company, gems: (r.company.gems ?? 0) + ALBUM.pageGems };
    prizes.push({ page, gems: ALBUM.pageGems, items: r.items });
  }
  const s = getSeason(company)!; const a = albumOf(s, id);
  if (!a.done && a.filed.length === ALBUM.pages) {
    const frame = SEASON_THEMES.find(t => t.id === id)!.frame.id;
    company = withSeason(company, { ...s, albums: { ...s.albums, [id]: { ...a, done: true } }, cosmetics: s.cosmetics.includes(frame) ? s.cosmetics : [...s.cosmetics, frame] });
    const r = openChest(company, 'legendary', { free: true });
    company = r.company;
    prizes.push({ album: true, gems: 0, items: r.items, frame });
  }
  return { company, prizes };
}

/**
 * Open one Swag Bag (E3 holds them in `liveEvents.swag`) into the album of the season running on `localDay` (before
 * Season 1, Season 1's: bags never wait for a calendar). Returns the stickers drawn and any page prizes. Throws with no bag to open.
 */
export function openSwagBag(c: CompanyState, localDay: number): { company: CompanyState; stickers: { index: number; fresh: boolean }[]; prizes: FiledPrize[]; album: SeasonId } {
  const s = getSeason(c);
  const held = c.liveEvents?.swag ?? 0;
  if (!s || held < 1) throw new Error('No Swag Bag to open.');
  const plan = seasonPlanForDay(localDay);
  const id = plan.season >= 1 ? plan.seasonId : themeOf(1).id;
  const featured = plan.season >= 1 ? plan.featuredPages : [0];
  const rng = createRng(c.seed, `season:bag:${s.bagsOpened}`);
  const a = albumOf(s, id);
  const have = [...a.have];
  const stickers: { index: number; fresh: boolean }[] = [];
  for (let k = 0; k < ALBUM.perBag; k++) {
    const index = drawSticker(rng, featured);
    stickers.push({ index, fresh: have[index] === 0 });
    have[index] = have[index]! + 1;
  }
  const opened = { ...c, liveEvents: { ...c.liveEvents!, swag: held - 1 } };
  const next = withSeason(opened, { ...s, bagsOpened: s.bagsOpened + 1, albums: { ...s.albums, [id]: { ...a, have } } });
  const filed = filePrizes(next, id);
  return { company: filed.company, stickers, prizes: filed.prizes, album: id };
}

/** Trade every duplicate in album `id` for Swap Points (N★ → N points). One copy of each sticker always stays. */
export function tradeInDuplicates(c: CompanyState, id: SeasonId): { company: CompanyState; points: number } {
  const s = getSeason(c);
  if (!s) return { company: c, points: 0 };
  const a = albumOf(s, id);
  const points = duplicatePoints(a);
  if (!points) return { company: c, points: 0 };
  return { company: withSeason(c, { ...s, swapPoints: s.swapPoints + points, albums: { ...s.albums, [id]: { ...a, have: a.have.map(n => Math.min(1, n)) } } }), points };
}

/** Swap Points for one missing sticker of the player's choice (the last sticker never depends on luck). */
export const swapPrice = (sticker: number): number => ALBUM.swapCost[starOf(sticker)]!;
export function swapFor(c: CompanyState, id: SeasonId, sticker: number): { company: CompanyState; prizes: FiledPrize[] } {
  const s = getSeason(c);
  if (!s) throw new Error('No season album yet.');
  if (!Number.isInteger(sticker) || sticker < 0 || sticker >= ALBUM_SIZE) throw new Error('Unknown sticker.');
  const a = albumOf(s, id);
  if (a.have[sticker]! > 0) throw new Error('Already in the album.');
  const price = swapPrice(sticker);
  if (s.swapPoints < price) throw new Error(`Not enough Swap Points (${price} needed).`);
  const have = [...a.have]; have[sticker] = 1;
  const next = withSeason(c, { ...s, swapPoints: s.swapPoints - price, albums: { ...s.albums, [id]: { ...a, have } } });
  return filePrizes(next, id);
}
