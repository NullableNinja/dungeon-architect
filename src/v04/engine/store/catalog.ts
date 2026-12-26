/**
 * E5 Store catalogue (doc 73 §1.2, §1.5, §1.6, §2.3; LANGUAGE §2 names). Data only, no money anywhere: v1.0 is the web
 * build, so every money product (gem packs, the Welcome Packet, the Expense Account, the Do Not Disturb sign) is listed
 * with its proposed price and the state `app` ("coming with the app"): visible, never purchasable. Prices are doc 73
 * proposals and stay placeholders until Tommy signs up to a store (doc 73 §8).
 *
 * Every gem item states its PvP effect ("none") and that nothing in it is random (T1, T2); `tests/store-*.test.ts`
 * holds the catalogue to both.
 */
import type { CompanyState } from '../company';
import { DAILY_REWARD } from '../daily';
import { GEMS, firstClearGems } from '../data05';
import { PAGE_REWARD } from '../album';
import { RESPEC_GEMS } from '../careers';
import { bestCleared } from '../milestones';

/** `app`: shown, sold only in the phone apps (not yet). `open`: usable in this build. `soon`: shown, not built yet. */
export type OfferState = 'app' | 'open' | 'soon';

export interface MoneyOffer {
  id: string; name: string; line: string;
  /** Proposed US price, display only (the stores set local prices). */
  usd: string;
  gems: number;
  bonus?: string;
  kind: 'pack' | 'welcome' | 'expense' | 'adfree';
  state: 'app';
}
export const GEM_PACKS: MoneyOffer[] = [
  { id: 'pack-handful', name: 'Handful of gems', line: '80 gems', usd: '$0.99', gems: 80, kind: 'pack', state: 'app' },
  { id: 'pack-pouch', name: 'Pouch', line: '420 gems', usd: '$4.99', gems: 420, bonus: '+5% gems', kind: 'pack', state: 'app' },
  { id: 'pack-strongbox', name: 'Strongbox', line: '900 gems', usd: '$9.99', gems: 900, bonus: '+13% gems', kind: 'pack', state: 'app' },
  { id: 'pack-vault', name: 'Vault', line: '1,900 gems', usd: '$19.99', gems: 1900, bonus: '+19% gems', kind: 'pack', state: 'app' },
  { id: 'pack-reserve', name: 'Treasury reserve', line: '5,000 gems', usd: '$49.99', gems: 5000, bonus: '+25% gems', kind: 'pack', state: 'app' },
];
export const WELCOME_PACKET: MoneyOffer = { id: 'welcome', name: 'Welcome Packet', line: 'Once · 300 gems and a board skin', usd: '$2.99', gems: 300, kind: 'welcome', state: 'app' };
export const EXPENSE_ACCOUNT: MoneyOffer = { id: 'expense', name: 'Expense Account', line: '30 days · 100 gems now and 15 a day, banked while you’re away · does not renew', usd: '$4.99', gems: 550, kind: 'expense', state: 'app' };
export const DO_NOT_DISTURB: MoneyOffer = { id: 'adfree', name: 'Do Not Disturb sign', line: 'No sponsored memos, and their bonuses arrive by themselves, within the same daily limits', usd: '$4.99', gems: 0, kind: 'adfree', state: 'app' };

/** The Welcome Packet shows from the Dungeon 2 clear, in the Store only (never a pop-up). */
export const welcomeVisible = (c: CompanyState) => bestCleared(c) >= 2;
/** Every money offer this company sees, in shelf order. */
export const moneyOffers = (c: CompanyState): MoneyOffer[] => [...(welcomeVisible(c) ? [WELCOME_PACKET] : []), ...GEM_PACKS, EXPENSE_ACCOUNT, DO_NOT_DISTURB];

export interface GemItem {
  id: string; name: string; line: string; gems: number;
  bucket: 'convenience' | 'time' | 'cosmetic' | 'endless' | 'event';
  state: OfferState;
  /** Doc 73 §1.1 audit: every gem item says so. */
  pvp: 'none';
  /** T2: nothing a gem buys is random. */
  random: false;
  /** Where an `open` item is used (a room id the shell knows). */
  room?: string;
  /** How a free player can earn it instead, when there is a way. */
  orEarn?: string;
}
export const GEM_ITEMS: GemItem[] = [
  { id: 'career-change', name: 'Career change', line: 'Move one monster’s career path', gems: RESPEC_GEMS, bucket: 'convenience', state: 'open', pvp: 'none', random: false, room: 'crew' },
  { id: 'expedite', name: 'Expedite', line: 'Two hours of supervisor takings, now · 3 a day', gems: 20, bucket: 'time', state: 'soon', pvp: 'none', random: false },
  { id: 'layout-slot', name: 'Layout slot', line: 'Save one more Endless layout', gems: 150, bucket: 'endless', state: 'soon', pvp: 'none', random: false, orEarn: 'Executive Track tier' },
  { id: 'uniform', name: 'Uniform', line: 'Night-shift overalls · looks only', gems: 200, bucket: 'cosmetic', state: 'soon', pvp: 'none', random: false, orEarn: 'a season tier' },
  { id: 'board-skin', name: 'Board skin', line: 'Tax Season · looks only', gems: 400, bucket: 'cosmetic', state: 'soon', pvp: 'none', random: false, orEarn: 'a season tier' },
];

/** What pays gems in this build (read from the engine's own tables, so the list never drifts from the rules). */
export interface GemSource { name: string; gems: string }
export const gemSources = (): GemSource[] => [
  { name: 'Daily Briefing, each objective', gems: `${DAILY_REWARD.perObjective}` },
  { name: `Every ${DAILY_REWARD.streakDays}th full day`, gems: `+${DAILY_REWARD.streakGems}` },
  { name: 'A dungeon’s first clear', gems: `${firstClearGems(1)}–${firstClearGems(13)}` },
  { name: 'A champion beaten', gems: `${GEMS.champion}` },
  { name: 'A promotion', gems: `${GEMS.promotion}` },
  { name: 'A Case Files page filed', gems: `${PAGE_REWARD.gems}` },
];
