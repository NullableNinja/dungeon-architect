/**
 * S3 (the lead, 2026-12-28; behind `flatHires`, with H1's h1-050): "Bring your stars" for the dungeon just opened. One tap
 * calls H1's `bringStars`: the company's strongest monsters move in, boss rooms first, and the desks they leave refill
 * from the break room, then with free commons (engine/refill.ts, registered in main.tsx). The confirm line names who
 * moves (`starsToBring`). Shown on the room sheet of the dungeon just opened while nobody is posted there; E6's walkthrough
 * points at `[data-bring-stars]`.
 */
import { featureOn } from '../../engine/features';
import type { CompanyState } from '../../engine/company';
import { dungeonOf, stationedIn } from '../../engine/dungeon';
import { dname } from '../../engine/nextStep';
import { bringStars, starsToBring } from '../../engine/staffing';
import { monsterName } from '../drag/staffDrop';
import type { Act } from '../act';

/** "Grim, Bonk and 3 more": the first two names, then a count. */
export function starsLine(c: CompanyState, uids: string[]): string {
  const names = uids.slice(0, 2).map(uid => monsterName(c, uid));
  const more = uids.length - names.length;
  return more > 0 ? `${names.join(', ')} and ${more} more` : names.join(' and ');
}

export function BringStarsButton({ company, act, n, onDone }: { company: CompanyState; act: Act; n: number; onDone?: (line: string) => void }) {
  if (!featureOn('flatHires') || company.raid) return null;
  const d = dungeonOf(company, n);
  // Only the dungeon just opened, while nobody is posted there (GO's post-clear read): once the stars are in, free commons
  // hired by the refill can outrank some of them, and the step is done all the same.
  if (d.cleared || !company.dungeons.some(x => x.cleared) || stationedIn(d).some(uid => company.monsters.some(m => m.uid === uid))) return null;
  const stars = starsToBring(company, n);
  if (!stars.length) return null;
  const who = starsLine(company, stars);
  return <button type="button" className="v4-secondary" data-bring-stars={n} onClick={() => {
    act(c => bringStars(c, n, Date.now()), 'coin');
    onDone?.(`${who} moved to ${dname(d)}.`);
  }}>Bring your stars · Free<small>{who} move{stars.length === 1 ? 's' : ''} to {dname(d)}, boss rooms first</small></button>;
}
