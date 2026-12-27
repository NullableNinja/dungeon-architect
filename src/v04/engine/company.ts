import type { ActiveStreak } from './activeStreak'; // v1.0 W2 R-074
import { STARTER_MONSTERS } from './data';
import { EMPIRE_RULES } from './branchRules'; // Package C rules batch 1 (leaf module)
import { newDungeon, type DungeonState } from './dungeon';
import type { CoreId, ItemInstance, MonsterId, MonsterInstance, MonsterRarity, SubId } from './types';
import { rollIdentity, type MonsterIdentity } from './names';
import { recruitRarity } from './recruit';
import type { RaidOutcome, RaidState } from './raid';
import type { DirectorState } from './directors';
import type { Milestones } from './milestones';
import type { AuditRun } from './audit';
import type { AlbumPageId } from './album';
import type { DailyState } from './daily';
import { newStats, type LifetimeStats } from './lifetime';
import { newTalents, type Talents } from './talents';
import type { DivisionId } from './divisionsText'; // v0.7b divisions
import { stageFirstDungeon } from './firstSession'; // v0.8 WP-03
import type { NemesisState } from './nemesis'; // v1.0 docs/50
import type { BoardMeetingState } from './boardMeeting'; // v1.0 R-061
import type { SiteVisitDept, SiteVisitState } from './siteVisit'; // v1 docs/54
import { econStamp, useSaveEcon } from './econV2'; // E1b: economy v2 for new companies only

/** v1.0 S3: a common recruit on a free trial shift (engine/trials.ts). */
export interface TrialShift {
  uid: string;
  /** The fee to keep them, fixed when the trial started. */
  fee: number;
  /** Raids finished since the trial started; the trial ends after one. */
  raids: number;
  /** The trial is over: off duty until kept or sent home. */
  ended?: boolean;
}

export interface CompanyState {
  version: 2;
  seed: string;
  gold: number;
  souls: number;
  rank: number;
  attributes: Record<CoreId, number>;
  soulLevels: Record<SubId, number>;
  monsters: MonsterInstance[];
  inventory: ItemInstance[];
  /** Recruits on offer; `offers[i]` is the exact identity (name, look, personality) of `candidates[i]`. */
  tavern: { candidates: MonsterId[]; refresh: number; offers?: MonsterIdentity[]; /** v0.7: the rarity of each recruit on offer. */ rarities?: MonsterRarity[] };
  nextUid: number;
  counters: { raids: number; raidsWon: number; raidsLost: number; kills: number; promotions: number; laps: number };
  /** Every dungeon opened so far, in order (dungeon n is at index n − 1). */
  dungeons: DungeonState[];
  raid: RaidState | null;
  /** The last finished raid, for the outcome ceremony. */
  lastOutcome: RaidOutcome | null;
  /** v0.6 player preferences that belong to the company save. */
  prefs: { autoEquip: boolean; /** v0.8 rollout (docs/35): Settings "Show all features"; absent = off. */ showAllFeatures?: boolean };
  /** v0.6 Forge & Treasury (design §17.1): bones from every board action, rare gems, fractional manager gems. */
  bones: number;
  gems: number;
  gemDust: number;
  /** Legendary chests opened since the last one that held a legendary-or-better item. */
  chestPity: number;
  /** Chests opened so far: seeds the next chest, so a reload never re-rolls one. */
  chestsOpened: number;
  /** v0.6 onboarding: ids of explanations the player has already seen. */
  seen: string[];
  /** v0.7 Directors: the theme Lords who joined the board (repaired to [] on load). */
  directors?: DirectorState[];
  /** v0.7 Item Audits: the run in progress, if any (a reload resumes it). */
  audit?: AuditRun | null;
  /** Audits opened so far: seeds the next run, so a retry is a fresh set of auditors. */
  auditsRun?: number;
  /** v0.7 Case Files (design §6): copies filed per card id (hero look id, or `story:…` / `champion:…`). */
  album: Record<string, number>;
  /** v0.7 Case Files pages whose completion reward was claimed. */
  albumClaimed: AlbumPageId[];
  /** v0.7 Daily Shift Briefing (design §7); null until the first briefing is rolled. */
  daily: DailyState | null;
  /** v0.7 Strategy Board (design §8): nodes owned per branch. */
  talents: Talents;
  /** v0.7 lifetime counters (design §7, §10): never reset. */
  stats: LifetimeStats;
  /** v0.7 Hiring Contracts signed in a row that brought a legendary type already on staff (pity). */
  contractPity: number;
  /** v0.7 Mythic Contracts signed in a row that brought a type already on staff at mythic (pity). */
  mythicPity: number;
  /** v0.7 Investor Buyout: shares held (+2% gold, XP, bones, monster stats each) and buyouts completed. */
  shares?: number;
  buyouts?: number;
  /** v0.8 exploit fix X-07: lifetime high-water marks for milestone gems (kept across buyouts). */
  milestones?: Milestones;
  // v0.7b divisions (design v0.7 §9): `dungeons` is the active division's track; the others are parked here.
  /** The active division (absent = 'hq'). */
  division?: DivisionId;
  /** Parked tracks of the divisions that are not active (never the active one). */
  divisions?: Partial<Record<DivisionId, DungeonState[]>>;
  /** v0.12 (docs/53 §7.1): the board-reshape update note, until the Dungeons screen dismisses it. Absent = none. */
  boardNote?: import('./reshape').BoardNote;
  // end v0.7b divisions
  /** v0.8 recruiting D2 (docs/36): Exit Interview vouchers held, each one free tavern hire (0–3; absent = 0). */
  exitVouchers?: number;
  /** v1.0 E9 currency merge (LANGUAGE §2b, doc 72 §9): Red Tape held in the wallet (absent = 0). Rules in redTape.ts. */
  redTape?: number;
  /** v1.0 S3 (recruitTiers, doc 43): free trial shifts at the Monster Mixer, kept for a fee or sent home. Rules and repair in trials.ts (absent = none). */
  trials?: TrialShift[];
  /** v1.0 S3: trials started since the board's last refresh (`tavern.refresh`), for the per-raid cap in recruitTiers.ts (absent = none). */
  trialPace?: { refresh: number; n: number };
  /** v1.0 (Tommy, 2026-12-26): monsters that started a career automatically and are not yet announced (careerAuto.ts). */
  careerNotice?: { uid: string; career: string }[];
  /**
   * Competitor Analysis's rival ladder (Tommy, 2026-12-27; engine/rivalLadder.ts): the highest level cleared, the level
   * the next trip runs, permanent Market Share (+1% all gold each), legendary recruit tickets and the Head Office Intel
   * bonuses bought. Absent = never started. It survives a Buyout (the sale keeps every field it does not reset).
   */
  rivalLadder?: { best: number; current: number; farm?: { level: number; since: number }; farmLast?: { at: number; hours: number; trips: number; gold: number; intel: number };
    /** The hero roster (heroRoster.ts): gold-trained levels and worn gear per hero card, and the forged hero gear. */
    heroes?: Record<string, { trained?: number; gear?: Partial<Record<import('./types').Slot, string>> }>; heroGear?: ItemInstance[];
    /** Leapfrog (leapfrog.ts): the villains' step when the first ladder trip was filed; absent = no leapfrog cap yet. */
    lfBase?: number;
    /** Leapfrog: the dungeon the heroes' step opens for the villains (leapfrogSteps.ts, written with each ladder trip). */
    lfAt?: number;
    marketShare?: number; tickets?: number; forged?: number; recruited?: number; hq?: Partial<Record<'ledger' | 'fieldwork', number>> };
  /** v0.9.2 R-071 (REX-08): raids lost in a row, for Auto-continue's three-loss pause (absent = 0; a win clears it). */
  lossStreak?: number;
  /**
   * v1.0 readiness #1 (docs/44 §6): when the player last did something (ms; the app stamps it after every action). The
   * offline taper starts here, so supervisors pay full rate while you play, Collect or not. Absent = the last Collect.
   */
  lastActive?: number;
  /** v1.0 W2 R-074 (Decision 9): the active-play streak (raids played to the end in a row while present). Absent = none. */
  activeStreak?: ActiveStreak;
  /** v1.0 (docs/50): the Nemesis party's memory of you (absent = never met). Repaired on load. */
  nemesis?: NemesisState;
  /** v1.0 R-061 (docs/50): Board Meeting envelopes on the HQ desk and the directive in force (absent = none yet). */
  boardMeeting?: BoardMeetingState;
  /** v1 Competitor Analysis (docs/54): the Site Visit in progress (absent = none) and the department (absent = never visited). Repaired on load. */
  siteVisit?: SiteVisitState;
  siteVisits?: SiteVisitDept;
  /** Package C rules batch 1: supervisor levels are Branch Offices levels (absent = an older save, migrated on load). */
  branchRules?: number;
  /** H1 h1-035 (docs/92): Town building levels, with at most one upgrade running (buildings.ts). Absent = every building at Lv 1. */
  buildings?: import('./buildings').BuildingsState;
  /** v1.0 E6 (docs/74): the Dungeon 1 walkthrough, new companies only (absent = never started: nothing is hidden). */
  intro?: import('./intro/state').IntroState;
  /** C3 (docs/90): the three acts (absent = a pre-acts save, migrated on first sync while `acts` is on). Repaired by `repairActs`. */
  acts?: import('./acts/state').ActsState;
  /** v1.0 E3 live events (doc 72 §10): the event slice (absent = never started). Repaired by `repairLiveEvents`. */
  liveEvents?: import('./liveEvents/state').LiveEventsState;
  /** E1b economy v2 (doc 70 option D): 2 = this company runs economy v2 (started, or sold to investors, with the switch on). Absent = today's economy. */
  econ?: 2;
}

/**
 * v0.8 WP-03: pass `{ firstSession: true }` for a player's brand-new company (the app does): a 12-turn first raid with a
 * staffed room and a Spikes trap, and an Interim Supervisor from the first win. Without it (tests, the simulator,
 * fixtures) the company starts exactly as before.
 */
export function newCompany(seed: string, now = 0, opts: { firstSession?: boolean } = {}): CompanyState {
  const monsters: MonsterInstance[] = STARTER_MONSTERS.map((type, i) => ({ uid: `m:${i + 1}`, type, level: 1, xp: 0, gear: {}, rarity: 'common' as const, ...rollIdentity(type, `${seed}:starter:${i}`) }));
  const candidates: MonsterId[] = ['skeleton_clerk', 'goblin_grunt', 'slime_intern'];
  const first = newDungeon(seed, 1, now);
  // The starting crew guards the Dungeon Heart; the player spreads them out from there.
  first.bosses.final = monsters.map(m => m.uid);
  const dungeon1 = opts.firstSession ? stageFirstDungeon(first, monsters) : first; // v0.8 WP-03
  return useSaveEcon({ // E1b: the new company's economy is the one in force
    version: 2, seed, gold: 0, souls: 0, rank: 1,
    attributes: { might: 0, grit: 0, hustle: 0, luck: 0, sorcery: 0 },
    soulLevels: { atk: 0, critdmg: 0, hp: 0, def: 0, spd: 0, dodge: 0, crit: 0, goldfind: 0, mag: 0, res: 0 },
    monsters, inventory: [],
    tavern: { candidates, refresh: 0, offers: candidates.map((type, i) => rollIdentity(type, `${seed}:tavern:0:${i}`)),
      rarities: candidates.map((type, i) => recruitRarity(type, 1, `${seed}:tavern:0:${i}`)) },
    nextUid: monsters.length + 1,
    counters: { raids: 0, raidsWon: 0, raidsLost: 0, kills: 0, promotions: 0, laps: 0 },
    dungeons: [dungeon1], raid: null, lastOutcome: null, prefs: { autoEquip: true },
    bones: 0, gems: 0, gemDust: 0, chestPity: 0, chestsOpened: 0, seen: [], contractPity: 0, mythicPity: 0, shares: 0, buyouts: 0,
    directors: [], audit: null, auditsRun: 0,
    album: {}, albumClaimed: [], daily: null, talents: newTalents(), stats: newStats(),
    ...(EMPIRE_RULES.branches ? { branchRules: 1 } : {}), // Package C rules batch 1
    ...econStamp(), // E1b (lead ruling 2026-12-26): economy v2 for new companies only, when the switch is on
  });
}
