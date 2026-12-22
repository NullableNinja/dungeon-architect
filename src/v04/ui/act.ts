import type { CompanyState } from '../engine/company';
import type { play } from './sound';

/** Apply an engine action to the company; errors become a toast. */
export type Act = (fn: (c: CompanyState) => CompanyState, sfx?: Parameters<typeof play>[0]) => void;
