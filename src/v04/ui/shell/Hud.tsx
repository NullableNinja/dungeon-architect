// The 52 px HUD (Package D §4, prototype 02; v2 look from the K1 kit's RankRing and WalletPill): the rank in its review ring (Career), the two currencies that matter on
// this screen as ticket stubs with a +, and the menu (Settings, Handbook, Everything A to Z). Every other
// currency is in the wallet sheet behind any +. Presentation only.
import { Suspense, useEffect, useRef, useState } from 'react';
import { WalletSheetScreen } from '../lazyScreens';
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import { rankTitle } from '../../engine/content';
import { MAX_RANK } from '../../engine/data';
import { reviewRaids } from '../../engine/data05';
import { renewalVisible } from '../../engine/careers';
import { isUnlocked, opensAtLabel, type FeatureId } from '../../engine/unlocks';
import { RankBadge, UiIcon, uiIconUrl, type UiIconName } from '../art';
import { Odometer } from '../system/Odometer'; // Package D §6: the one odometer
import { spendFloat } from '../system/collect';
import { CURRENCY_NAMES, walletGuide, type Currency, type WalletRow, type WalletTab } from '../CurrencySheet';
import { useDialogFocus } from '../focus';
import { useBack } from '../nav';
import { Drawer } from '../paper';
import { play } from '../sound';
import { haptic, recentPress } from '../system/feel';
import { Icon } from '../system/primitives';
import { useOverlay } from './overlay';
import { kitNum, RankRing, WalletPill } from '../kit';
import { currencyMerged } from '../../engine/currency';
import type { Room } from '../rooms';

/**
 * The HUD's number (lead, 2026-12-26; doc 70 §3.6.1, LANGUAGE §3): full digits under 10,000, then 3 significant figures
 * with doc 70's names ("47.2K", "123K", "1.5Qa"), so a pill never shows a raw "47,168". E9's `formatAmount` replaces `abbreviate` here once it lands.
 */
export function hudText(n: number): string {
  return kitNum(n); // full digits under 10,000; 3 significant figures and doc 70's names (K … Dc, aa …) above (N1–N2)
}

export const COIN_ICON: Record<Currency, UiIconName> = { gold: 'gold', souls: 'soul', bones: 'bones', gems: 'gems' };
const held = (c: CompanyState, k: Currency) => ({ gold: c.gold, souls: c.souls, bones: c.bones ?? 0, gems: c.gems ?? 0 })[k];
/**
 * The two currencies a screen shows (Q1-009, LANGUAGE §5 / C5), one rule: gold always; the second pill is souls,
 * except inside a room whose own currency it is: gems in the Treasury, bones in the Forge (until E9 folds bones into
 * gold). Every other room, the Tavern and the inventory included, shows souls, so the pill never flips between rooms
 * for no reason. The Tavern never shows gems (lead, 2026-12-26): contracts cost souls with the Store on (`contractTerms`).
 * A new room currency (Red Tape in events) joins ROOM_CURRENCY.
 */
export type GearTab = 'inventory' | 'forge' | 'treasury';
const ROOM_CURRENCY: Partial<Record<string, Currency>> = { 'gear:treasury': 'gems', 'gear:forge': 'bones' };
export function coinsFor(room: Room, gear?: GearTab): [Currency, Currency] {
  const own = ROOM_CURRENCY[room === 'gear' ? `gear:${gear ?? 'inventory'}` : room];
  // E9 (S4): with the currency merge on, bones are gold, so the Forge shows the hub's souls, never "Bones 0"
  return ['gold', own === 'bones' && currencyMerged() ? 'souls' : own ?? 'souls'];
}

/** The review ring: raids won toward this rank's performance review (full at the top rank). */
export const reviewProgress = (c: CompanyState) => (c.rank >= MAX_RANK ? 1 : Math.min(1, c.counters.raidsWon / Math.max(1, reviewRaids(c.rank))));

/** Package D §6: a spend floats "−N" at the control that spent it, while the wallet ticks down (250 ms, red, a 2% dip). */
function useSpendFloat(gold: number) {
  const last = useRef(gold);
  useEffect(() => {
    const before = last.current; last.current = gold;
    if (gold < before) spendFloat(recentPress(), before - gold);
  }, [gold]);
}

export function Hud({ company, coins, onRank, onCoin, menu }: { company: CompanyState; coins: readonly Currency[]; onRank: () => void; onCoin: (k: Currency) => void; menu: React.ReactNode }) {
  const review = reviewProgress(company);
  useSpendFloat(company.gold);
  return <header className="ds-hud v4-hud">
    <RankRing rank={company.rank} progress={review} pin={<RankBadge rank={company.rank} />} onOpen={onRank}
      label={`Career: ${rankTitle(company.rank)}, rank ${company.rank}${company.rank < MAX_RANK ? `, review ${Math.min(company.counters.raidsWon, reviewRaids(company.rank))} of ${reviewRaids(company.rank)} raids` : ''}. Open Company`} />
    <WalletPills company={company} coins={coins} onOpen={onCoin} />
    {menu}
  </header>;
}

/**
 * The wallet pills (gold plus the room's currency), as in the HUD. AwayGoals' coin flight lands on `.v4-wallet
 * [data-currency]`. Exported so other screens can show the same pills (the raid HUD: see `useWallet`).
 */
export function WalletPills({ company, coins, onOpen }: { company: CompanyState; coins: readonly Currency[]; onOpen: (k: Currency) => void }) {
  return <div className="ds-wallet v4-wallet">
    {coins.map(k => <WalletPill key={k} currency={k} icon={<UiIcon name={COIN_ICON[k]} />} label={`${CURRENCY_NAMES[k]} ${hudText(held(company, k))}`}
      title={Math.abs(held(company, k)) <= Number.MAX_SAFE_INTEGER ? `${held(company, k).toLocaleString('en-US')} ${k}` : undefined}
      value={<Odometer value={held(company, k)} hold={k} sound={k === 'gold'} format={hudText} className="v8-odo" />}
      onOpen={e => { play('tap'); haptic('light', e.currentTarget); onOpen(k); }} />)}{/* K1: the kit's pill; "+" kept (doc 43 decisions-008), a tap opens the wallet */}
  </div>;
}

/**
 * The wallet anywhere (I1 for S2: the raid HUD). Returns `open(k)` for a pill and the `sheet` to render once. `onGo`
 * follows a wallet row to its room; without it (e.g. mid-raid) the rows read as text and the sheet only informs.
 *   const wallet = useWallet(company, t => go(targetOfTab(t)));
 *   <WalletPills company={company} coins={['gold', 'souls']} onOpen={wallet.open} />{wallet.sheet}
 */
export function useWallet(company: CompanyState, onGo?: (tab: WalletTab) => void) {
  const [kind, setKind] = useState<Currency | null>(null);
  const close = () => setKind(null);
  return { kind, open: setKind, close, sheet: <WalletSheet company={company} kind={kind} onPick={setKind} onClose={close} onGo={onGo} /> };
}

/**
 * The wallet sheet behind every + (K1, bundle budget): one implementation, S4's five-currency wallet (../WalletSheet), a
 * chunk of its own loaded on the first tap (prefetched once the first screen has painted). Nothing renders while closed.
 * Without `onGo` (mid-raid) the rows read as text and the sheet only informs.
 */
export function WalletSheet(p: { company: CompanyState; kind: Currency | null; onPick: (k: Currency) => void; onClose: () => void; onGo?: (tab: WalletTab) => void }) {
  if (p.kind === null) return null;
  return <Suspense fallback={null}><WalletSheetScreen {...p} /></Suspense>;
}
