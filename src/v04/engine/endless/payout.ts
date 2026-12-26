/**
 * E2 · paying an Overtime shift's bank (doc 71 §2.2 step 6): Clock out, or the floor the crew can't hold. Nothing is
 * lost: the whole bank is paid either way. Records the best floor, which earns the milestone boards and the permits.
 * E2b's run calls it once per shift (see contract.ts).
 */
import type { CompanyState } from '../company';
import { finiteCap } from '../finite';
import { openChest, type ChestId } from '../treasury';
import type { ItemInstance } from '../types';
import type { EndlessBank } from './contract';
import { PAY } from './pay';
import { syncEarned } from './build';

export interface Payout { company: CompanyState; items: ItemInstance[] }
/** Pay `bank` and record `floorsHeld` as a best floor. Never throws on an empty bank. */
export function payBank(c: CompanyState, bank: EndlessBank, floorsHeld: number): Payout {
  if (!c.endless) throw new Error('The Endless Dungeon is not open yet.');
  const whole = (v: number) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  let next: CompanyState = { ...c, gold: finiteCap(c.gold + whole(bank.gold)), souls: finiteCap(c.souls + whole(bank.souls)) };
  const items: ItemInstance[] = [];
  const open = (chest: ChestId, count: number) => { for (let k = 0; k < Math.min(100, whole(count)); k++) { const o = openChest(next, chest, { free: true }); next = o.company; items.push(...o.items); } };
  open(PAY.crate, bank.crates);
  open(PAY.nemesisCrate, bank.rareCrates);
  const e = next.endless!;
  const paid = e.paid ?? { gold: 0, souls: 0, crates: 0 };
  next = { ...next, endless: { ...e, best: Math.max(e.best, whole(floorsHeld)), paid: { gold: finiteCap(paid.gold + whole(bank.gold)), souls: paid.souls + whole(bank.souls), crates: paid.crates + whole(bank.crates) + whole(bank.rareCrates) } } };
  return { company: syncEarned(next), items };
}
