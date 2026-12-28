// S3 (the flatHires live flip, 2026-12-28): a test of the old price ladder (head-count growth, the 5-free-hire grant,
// the rate card, vouchers, temps filling desks a free common would take) runs with flatHires off, for that test only.
import { onTestFinished } from 'vitest';
import { setFeature } from '../../src/v04/engine/features';

export function oldPrices(): void {
  setFeature('flatHires', false);
  onTestFinished(() => setFeature('flatHires', null));
}
