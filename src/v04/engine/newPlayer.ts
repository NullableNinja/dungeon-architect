// v0.8 WP-03: a player's brand-new company. The first session is staged (firstSession.ts) and, on top, the company seed is
// chosen so the 12-turn first raid actually shows the game: it is WON, the party lands on the staffed minion room at
// least once and on a trap at least once, whichever way the player herds it at the forks (outer corridor always,
// shortcut always, or toward the best landing). The dice stay the real, deterministic dice of that seed.
import { newCompany, type CompanyState } from './company';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from './raid';
import { dungeonOf, layoutOf } from './dungeon';
import { isBranchStart, walk } from './board';
import { featureOn } from './features'; // v1.0 E6
import { newIntro } from './intro/state'; // v1.0 E6
import { buildingsOn, newBuildings } from './buildingsCore'; // H1 h1-035 docs/92 (h1-040: the entry's part)
import { newActs } from './acts/state'; // C3

type ForkPolicy = 'outer' | 'shortcut' | 'landing';
export interface FirstRaidReport { won: boolean; rolls: number; roomFights: number; trapHits: number }

/** Play a company's first raid of dungeon 1 with a simple player model (first card, first build, first memo option). */
export function rehearseFirstRaid(c0: CompanyState, policy: ForkPolicy = 'outer'): FirstRaidReport {
  let c = startRaid(c0, 1);
  const traps0 = c.stats?.trapHits ?? 0;
  let rolls = 0, roomFights = 0;
  const landed = () => { if (c.raid?.stage === 'battle' && c.raid.context?.kind === 'room') roomFights++; };
  for (let guard = 0; c.raid && guard < 400; guard++) {
    const r = c.raid;
    if (r.stage === 'roll') { rolls++; c = rollDie(c); landed(); }
    else if (r.stage === 'fork') {
      const d = dungeonOf(c, 1), layout = layoutOf(d), fork = r.fork!;
      const score = (o: number) => {
        const end = walk(layout, fork.at, fork.steps, o).path.at(-1)!, t = d.tiles[end]!;
        return t.kind === 'minion_room' && (d.rooms[String(end)] ?? []).length ? 3 : t.kind === 'trap' ? 2 : t.kind === 'campfire' || t.kind === 'vault' ? -1 : 0;
      };
      const shortcut = fork.options.find(o => isBranchStart(layout, o)) ?? fork.options[0]!;
      const outer = fork.options.find(o => o !== shortcut) ?? fork.options[0]!;
      const o = policy === 'outer' ? outer : policy === 'shortcut' ? shortcut : fork.options.reduce((b, x) => (score(x) > score(b) ? x : b), fork.options[0]!);
      c = choosePath(c, o); landed();
    } else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
  }
  const trapHits = (c.stats?.trapHits ?? 0) - traps0;
  return { won: !!c.lastOutcome?.won, rolls, roomFights, trapHits };
}

const POLICIES: ForkPolicy[] = ['outer', 'landing'];
/** Whether a staged company's first raid shows the game under every fork policy. */
export const goodFirstRaid = (c: CompanyState): boolean => POLICIES.every(p => {
  const run = rehearseFirstRaid(c, p);
  return run.won && run.roomFights > 0 && run.trapHits > 0 && run.rolls <= 12;
});

/** Seeds tried before settling for the first one (the staging rules alone still apply then). */
export const SEED_TRIES = 48;

/**
 * A brand-new player's company: `newCompany(…, { firstSession: true })` on the first variant of `seed` whose first raid
 * passes `goodFirstRaid`. Deterministic for a given seed.
 */
export function newPlayerCompany(seed: string, now = 0): CompanyState {
  return withBuildings(withIntro(pickFirstCompany(seed, now)));
}
function pickFirstCompany(seed: string, now: number): CompanyState {
  for (let i = 0; i < SEED_TRIES; i++) {
    const c = newCompany(i === 0 ? seed : `${seed}~${i}`, now, { firstSession: true });
    if (goodFirstRaid(c)) return c;
  }
  return newCompany(seed, now, { firstSession: true });
}
/** v1.0 E6 (docs/74 §7): with the `intro` switch on, a brand-new company starts the Dungeon 1 walkthrough at b0. */
// The v0.8 coach chips ("1/4 Tap Roll …") stand down: the walkthrough is the one guide voice in D1 (docs/74 §8,
// Q1-021). `orientation` in `seen` is the coach's own "finished" mark (help/seen.ts coachActive); `spot:first-home` is
// the first-Home Spotlight's (guide/Cues.tsx FIRST_HOME_MARK, DEMO-2: it showed after Skip tour). Both stay quiet after a skip.
/** H1 h1-035 (docs/92): with `buildingLevels` on, a new company starts every Town building at Lv 1. */
const withBuildings = (c: CompanyState): CompanyState => (buildingsOn() ? { ...c, buildings: newBuildings() } : c);
const INTRO_QUIET = ['orientation', 'spot:first-home'];
const withIntro = (c: CompanyState): CompanyState => withActs(featureOn('intro') ? { ...c, intro: newIntro(), seen: [...new Set([...(c.seen ?? []), ...INTRO_QUIET])] } : c);
/** C3 (docs/90): with `acts` on, a brand-new company starts in Act 1 (its premise card is the walkthrough's when that runs). */
const withActs = (c: CompanyState): CompanyState => (featureOn('acts') ? { ...c, acts: newActs(!!c.intro) } : c);
// end v0.8 WP-03
