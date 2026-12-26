import { storeOn } from '../engine/store/gemRules'; // E5
import { renewalVisible } from '../engine/careers';
import type { CompanyState } from '../engine/company';
import { UNLOCKS } from '../engine/data';
import { abbreviate } from '../engine/format';
import { Drawer } from './paper';
import { isUnlocked, opensAtLabel, type FeatureId } from '../engine/unlocks'; // v0.8 rollout

/** v0.8 rollout (docs/35): wallet rows that lead to a department still closed say when it opens instead of linking. */
const ROW_FEATURE: Record<string, FeatureId> = {
  'Merger paperwork': 'merging', 'Strategy Board nodes': 'strategy_board', 'Career Renewal': 'careers', 'Salvage spare gear': 'forge',
  'Upgrade gear at the Forge': 'forge', 'Reforge affixes': 'forge', 'Item Audits': 'item_audits', 'The Daily Briefing': 'daily_briefing',
  'Treasury chests': 'treasury', 'Hiring and Mythic Contracts': 'contracts', 'Change a career path': 'careers',
};
const gated = (c: CompanyState, r: WalletRow): WalletRow => {
  const f = ROW_FEATURE[r.label];
  return !r.note && f && !isUnlocked(c, f) ? { ...r, note: opensAtLabel(f) } : r;
};

/**
 * v0.8 WP-14 (designer brief): every currency chip opens an "Earn here / Spend here" sheet with deep-links, so a new
 * player can always answer "what is this for?". v0.9 C-4: gem dust is not shown anywhere (the engine keeps it).
 */
export type Currency = 'gold' | 'souls' | 'bones' | 'gems';
export type WalletTab = 'home' | 'crew' | 'gear' | 'hire' | 'company';
export interface WalletRow { label: string; tab: WalletTab; note?: string }
export const CURRENCY_NAMES: Record<Currency, string> = { gold: 'Gold', souls: 'Souls', bones: 'Bones', gems: 'Gems' };

/** Where each currency comes from and goes to; rows that are locked say from which rank. */
export function walletGuide(c: Pick<CompanyState, 'rank'>, kind: Currency): { blurb: string; earn: WalletRow[]; spend: WalletRow[] } {
  const from = (rank: number) => (c.rank < rank ? `from rank ${rank}` : undefined);
  switch (kind) {
    case 'gold': return {
      blurb: 'Everyday money. Raids pay it; almost everything costs it.',
      earn: [{ label: 'Win raids (the pot, the loot sack, hero purses)', tab: 'home' }, { label: 'Collect from supervisors', tab: 'home' }, { label: 'Sell spare gear', tab: 'gear' }],
      spend: [{ label: 'Hire monsters', tab: 'hire' }, { label: 'Company training', tab: 'company' }, { label: 'Upgrade rooms and traps', tab: 'home' }, { label: 'Supervisors', tab: 'home' }, { label: 'Merger paperwork', tab: 'crew' }],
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

export function CurrencySheet({ company, kind, onClose, onGo }: { company: CompanyState; kind: Currency | null; onClose: () => void; onGo: (tab: WalletTab) => void }) {
  if (!kind) return null;
  const guide = walletGuide(company, kind);
  const held = { gold: company.gold, souls: company.souls, bones: company.bones ?? 0, gems: company.gems ?? 0 }[kind];
  const row = (r0: WalletRow) => { const r = gated(company, r0); return <li key={r.label}><button type="button" className="v8-wallet-link" disabled={!!r.note} onClick={() => { onGo(r.tab); onClose(); }}>
    <span>{r.label}</span>{r.note ? <small>{r.note}</small> : <span aria-hidden="true">›</span>}</button></li>; };
  return <Drawer open onClose={onClose} title={`${CURRENCY_NAMES[kind]} · ${abbreviate(held)}`}>
    <p className="v4-muted" data-wallet={kind}>{guide.blurb}</p>
    <h4 className="v6-label">Earn here</h4>
    <ul className="v8-wallet-list">{guide.earn.map(row)}</ul>
    <h4 className="v6-label">Spend here</h4>
    <ul className="v8-wallet-list">{guide.spend.filter(r => r.label !== 'Career Renewal' || renewalVisible(company)).map(row)}</ul>{/* v0.9 C-3 */}
  </Drawer>;
}
