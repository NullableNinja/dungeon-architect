/**
 * Dungeon Enterprise content (M3; DA-003, 013, 058–060): the businesses and the tunables. Data only; ids are roles
 * (working copy, no canon). Values are this project's own starting points for the sim (src/enterprise/sim) and Q2 to
 * tune. Enterprise Revenue is its own balance: nothing here is adventure Gold (DA-013, DA-058).
 */
export interface BusinessDef {
  id: string;
  name: string;
  /** Revenue for the first level; each level costs `growth` times the one before. */
  cost: number; growth: number;
  /** One cycle's length (ms) and what one level earns per cycle. */
  cycleMs: number; revenue: number;
  /** The supervisor's price: once hired, the business cycles by itself, online and away. */
  supervisor: number;
}

export const BUSINESSES: Record<string, BusinessDef> = {
  slime_farm:      { id: 'slime_farm',      name: 'Slime Farm',         cost: 5,         growth: 1.08,  cycleMs: 1_200,   revenue: 1.5,       supervisor: 3_000 },
  mimic_pawnshop:  { id: 'mimic_pawnshop',  name: 'Mimic Pawnshop',     cost: 75,        growth: 1.14,  cycleMs: 4_000,   revenue: 75,        supervisor: 12_000 },
  goblin_courier:  { id: 'goblin_courier',  name: 'Goblin Couriers',    cost: 1_100,     growth: 1.13,  cycleMs: 9_000,   revenue: 900,       supervisor: 150_000 },
  bone_quarry:     { id: 'bone_quarry',     name: 'Bone Quarry',        cost: 16_000,    growth: 1.125, cycleMs: 20_000,  revenue: 9_500,     supervisor: 1_600_000 },
  ember_foundry:   { id: 'ember_foundry',   name: 'Ember Foundry',      cost: 240_000,   growth: 1.12,  cycleMs: 45_000,  revenue: 130_000,   supervisor: 20_000_000 },
  hoard_bank:      { id: 'hoard_bank',      name: 'Hoard Bank',         cost: 3_600_000, growth: 1.11,  cycleMs: 120_000, revenue: 1_900_000, supervisor: 250_000_000 },
  crypt_hotel:     { id: 'crypt_hotel',     name: 'Crypt Hotel',        cost: 5.4e7,     growth: 1.10,  cycleMs: 300_000, revenue: 2.6e7,     supervisor: 3.5e9 },
  lich_law:        { id: 'lich_law',        name: 'Lich & Partners',    cost: 8e8,       growth: 1.09,  cycleMs: 700_000, revenue: 3.6e8,     supervisor: 5e10 },
  portal_rail:     { id: 'portal_rail',     name: 'Portal Rail',        cost: 1.2e10,    growth: 1.08,  cycleMs: 1_600_000, revenue: 5e9,     supervisor: 7e11 },
  dragon_exchange: { id: 'dragon_exchange', name: 'Dragon Exchange',    cost: 1.8e11,    growth: 1.07,  cycleMs: 3_600_000, revenue: 7e10,    supervisor: 1e13 },
};
/** Display and sim order (cheapest first). */
export const BUSINESS_ORDER = Object.keys(BUSINESSES);

export const ENTERPRISE = {
  /** The most away time one settlement pays (docs: "within the declared limit"), seconds. */
  awayCapSec: 8 * 3600,
  /** Levels at which a business's cycle gets `milestoneSpeed` times faster. */
  milestones: [10, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000],
  milestoneSpeed: 2,
};

/**
 * Investor prestige (DA-059, DA-060): investors offered = floor(k × √(all-time earnings ÷ unit)) less those already
 * held; each held investor adds `pctEach`% to every business's profit. Accepting starts only the businesses over.
 */
export const INVESTORS = { k: 10, unit: 1e8, pctEach: 2 };
