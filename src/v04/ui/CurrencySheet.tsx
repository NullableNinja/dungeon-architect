import { storeOn } from '../engine/store/gemRules'; // E5
import { renewalVisible } from '../engine/careers';
import type { CompanyState } from '../engine/company';
import { UNLOCKS } from '../engine/data';
import { abbreviate } from '../engine/format';
import { Drawer } from './paper';
import { isUnlocked, opensAtLabel, type FeatureId } from '../engine/unlocks'; // v0.8 rollout
import { levelItemCost } from '../engine/actions';
import { BUYOUT, buyoutShares, deepestCleared, shareMult } from '../engine/buyout';
import { featureOn } from '../engine/features';
import { redTapeOpen, redTapeTokens, RED_TAPE } from '../engine/redTape';
import { UiIcon } from './art';
import { redTapeIconUrl } from './art05';
import { PartnerChip } from './kit';
import { play } from './sound';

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

/**
 * v1.0 E9 (Tommy's merge map): bones fold into gold. True only once the engine itself prices gear with no bones part
 * (the `currencyMerge` switch on and E9's mergedPrice in), so no room says gold while the engine still charges bones.
 */
export const bonesFolded = (): boolean => featureOn('currencyMerge') && levelItemCost({ level: 1, rarity: 'rare' }).bones === 0;
/** What can pay a price the engine calls bones: gold plus any unmigrated bones once folded (E9's bonesHeld), else bones. */
export const bonesHeldUi = (c: Pick<CompanyState, 'gold' | 'bones'>): number => (bonesFolded() ? c.gold + (c.bones ?? 0) : c.bones ?? 0);
/** The word for that money: "gold" once folded, else "bones". */
export const bonesWord = (): string => (bonesFolded() ? 'gold' : 'bones');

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

/* ------------------------------------------------------------------------------------------------ v1.0 wallet (S4) */
const ICON: Record<Currency, 'gold' | 'soul' | 'bones' | 'gems'> = { gold: 'gold', souls: 'soul', bones: 'bones', gems: 'gems' };
const balance = (c: CompanyState, k: Currency) => ({ gold: c.gold, souls: c.souls, bones: c.bones ?? 0, gems: c.gems ?? 0 })[k];

/**
 * The wallet sheet behind every HUD pill and its gold "+" (LANGUAGE §2b, the lead's ruling of 2026-12-26): the five
 * currencies, Gold, Souls, Red Tape, Partners and Gems, each with its balance and one-line job. Gold, Souls and Gems
 * open "earn here / spend here" with links; Red Tape says what it does in a raid; Partners is the kit's chip
 * (doc 70 §3.4: "Partners 34 · +102%", "Partners 0 · offer +34" before the first sale, "Investors: D5" before Dungeon 5).
 * Bones keep a row only while they are still their own currency (E9's merge not in). It never opens a store.
 * Same props as the shell's sheet, so it drops in where that one is mounted.
 */
export function WalletSheet({ company, kind, onPick, onClose, onGo }: { company: CompanyState; kind: Currency | null; onPick: (k: Currency) => void; onClose: () => void; onGo: (tab: WalletTab) => void }) {
  const folded = bonesFolded();
  const k: Currency = kind === null || (kind === 'bones' && folded) ? 'gold' : kind;
  const guide = walletGuide(company, k);
  const row = (r0: WalletRow) => { const r = gated(company, r0); return <li key={r.label}><button type="button" className="v8-wallet-link ds-press" disabled={!!r.note} onClick={() => { onClose(); onGo(r.tab); }}>
    <span>{r.label}</span>{r.note ? <small>{r.note}</small> : <span aria-hidden="true">›</span>}</button></li>; };
  const coin = (c: Currency) => <li key={c}><button type="button" className="ds-wallet-row ds-press" data-wallet-row={c} aria-pressed={c === k} onClick={() => { play('tap'); onPick(c); }}>
    <UiIcon name={ICON[c]} /><span><b>{CURRENCY_NAMES[c]}</b><small>{walletGuide(company, c).blurb}</small></span>
    <span className="ds-num">{abbreviate(c === 'gold' && folded ? company.gold + (company.bones ?? 0) : balance(company, c))}</span></button></li>;
  const tapeOpen = redTapeOpen(company), tape = company.raid ? redTapeTokens(company.raid) : 0, tapeUrl = redTapeIconUrl();
  const deepest = deepestCleared(company), held = Math.max(0, company.shares ?? 0);
  return <Drawer open={kind !== null} onClose={onClose} title="Wallet">
    <ul className="ds-wallet-list" data-wallet-v2>
      {coin('gold')}
      {coin('souls')}
      <li><div className="ds-wallet-row" data-wallet-row="redTape" aria-disabled={!tapeOpen || undefined}>
        {tapeUrl ? <img className="v4-ui-icon" src={tapeUrl} alt="" aria-hidden="true" /> : <UiIcon name="card" />}
        <span><b>Red Tape</b><small>{tapeOpen ? `Nudge a die ±1 in a raid. You start each raid with ${RED_TAPE.start}; paperwork adds more, up to ${RED_TAPE.max}.` : opensAtLabel('red_tape')}</small></span>
        <span className="ds-num">{tapeOpen ? (company.raid ? abbreviate(tape) : '—') : ''}</span></div></li>
      <li><div className="ds-wallet-row" data-wallet-row="partners">
        <UiIcon name="company" /><span><b>Partners</b><small>Shares from an investor buyout: a bonus on everything, kept for good.</small></span>
        <PartnerChip held={held} bonusPct={(shareMult(company) - 1) * 100} offer={held === 0 ? buyoutShares(company) : undefined}
          open={deepest >= BUYOUT.unlockDungeon} opensAt={BUYOUT.unlockDungeon} onOpen={() => { onClose(); onGo('company'); }} /></div></li>
      {coin('gems')}
      {!folded && coin('bones')}
    </ul>
    <h3 className="ds-cap-label" data-wallet={k}>{CURRENCY_NAMES[k]}: earn here</h3>
    <ul className="v8-wallet-list">{guide.earn.map(row)}</ul>
    <h3 className="ds-cap-label">{CURRENCY_NAMES[k]}: spend here</h3>
    <ul className="v8-wallet-list">{guide.spend.filter(r => r.label !== 'Career Renewal' || renewalVisible(company)).map(row)}</ul>
  </Drawer>;
}
