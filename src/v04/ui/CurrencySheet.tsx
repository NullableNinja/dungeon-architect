import { storeOn } from '../engine/store/gemRules'; // E5
import type { CompanyState } from '../engine/company';
import { UNLOCKS } from '../engine/data';
import { bonesHeld, currencyLabel, currencyMerged } from '../engine/currency'; // v1.0 E9
// K1 (bundle budget): the wallet sheets themselves (CurrencySheet, WalletSheet) are a chunk of their own, ./WalletSheet;
// this file keeps the types, names and `walletGuide` data the HUD pills read on every screen.

/**
 * v0.8 WP-14 (designer brief): every currency chip opens an "Earn here / Spend here" sheet with deep-links, so a new
 * player can always answer "what is this for?". v0.9 C-4: gem dust is not shown anywhere (the engine keeps it).
 */
export type Currency = 'gold' | 'souls' | 'bones' | 'gems';
export type WalletTab = 'home' | 'crew' | 'gear' | 'hire' | 'company';
export interface WalletRow { label: string; tab: WalletTab; note?: string }
export const CURRENCY_NAMES: Record<Currency, string> = { gold: 'Gold', souls: 'Souls', bones: 'Bones', gems: 'Gems' };

/**
 * v1.0 E9 (Tommy's merge map): bones fold into gold behind the `currencyMerge` switch. These are E9's own reads
 * (engine/currency.ts), named for the rooms: the switch, what pays a "bones" price, and the word for it.
 */
export const bonesFolded = (): boolean => currencyMerged();
export const bonesHeldUi = (c: Pick<CompanyState, 'gold' | 'bones'>): number => bonesHeld(c as CompanyState);
export const bonesWord = (): string => currencyLabel('bones', { lower: true });

/** Where each currency comes from and goes to; rows that are locked say from which rank. */
export function walletGuide(c: Pick<CompanyState, 'rank'>, kind: Currency): { blurb: string; earn: WalletRow[]; spend: WalletRow[] } {
  const from = (rank: number) => (c.rank < rank ? `from rank ${rank}` : undefined);
  switch (kind) {
    case 'gold': return {
      blurb: 'Everyday money. Raids pay it; almost everything costs it.',
      earn: [{ label: 'Win raids (the pot, the loot sack, hero purses)', tab: 'home' }, { label: 'Collect from supervisors', tab: 'home' }, { label: 'Sell spare gear', tab: 'gear' },
        ...(bonesFolded() ? [{ label: 'Salvage spare gear', tab: 'gear' as const, note: from(UNLOCKS.blacksmith) }] : [])],
      spend: [{ label: 'Hire monsters', tab: 'hire' }, { label: 'Company training', tab: 'company' }, { label: 'Upgrade rooms and traps', tab: 'home' }, { label: 'Supervisors', tab: 'home' }, { label: 'Merger paperwork', tab: 'crew' },
        ...(bonesFolded() ? [{ label: 'Upgrade gear at the Forge', tab: 'gear' as const, note: from(UNLOCKS.forgeUpgrade) }, { label: 'Reforge affixes', tab: 'gear' as const, note: from(UNLOCKS.blacksmith) }] : [])],
    };
    case 'souls': return {
      blurb: 'Collected from every hero your crew downs. Permanent upgrades.',
      earn: [{ label: 'Down heroes in raids', tab: 'home' }, { label: 'Collect from supervisors', tab: 'home' }],
      spend: [{ label: 'Strategy Board nodes', tab: 'company' }, { label: 'Strategy Board Fine-Tuning', tab: 'company', note: from(UNLOCKS.soulTuning) }, { label: 'Career Renewal', tab: 'crew' }],
    };
    case 'bones': return {
      blurb: 'Gear money, kept win or lose. Earned on every move of the board.',
      earn: [{ label: 'Every step, trap hit, battle and downed hero', tab: 'home' }, { label: 'Salvage spare gear', tab: 'gear', note: from(UNLOCKS.blacksmith) }],
      spend: [{ label: 'Upgrade gear at the Forge', tab: 'gear', note: from(UNLOCKS.forgeUpgrade) }, { label: 'Reforge affixes', tab: 'gear', note: from(UNLOCKS.blacksmith) }, { label: 'Item Audits', tab: 'gear' }],
    };
    case 'gems': return storeOn() ? { // E5 (DEMO-2 ruling): with the Store on, gems buy no power and supervisors pay none
      blurb: 'The rare currency, earned in play. Gems buy convenience and looks, never power: chests cost gold and contracts souls.',
      earn: [{ label: 'First clears and champion raids', tab: 'home' }, { label: 'Company promotions', tab: 'company' }, { label: 'The Daily Briefing', tab: 'home' }],
      spend: [{ label: 'Change a career path', tab: 'crew' }],
    } : {
      blurb: 'The rare currency. Supervisors trickle it in slowly.',
      earn: [{ label: 'First clears and champion raids', tab: 'home' }, { label: 'Company promotions', tab: 'company' }, { label: 'The Daily Briefing', tab: 'home' }, { label: 'Supervisors', tab: 'home' }],
      spend: [{ label: 'Treasury chests', tab: 'gear' }, { label: 'Hiring and Mythic Contracts', tab: 'hire' }, { label: 'Change a career path', tab: 'crew' }],
    };
  }
}
