/**
 * S7, M7 groundwork (DA-052, DA-053, DA-054; docs/foldhaven/ENTERPRISE.md "Who owns the street?"): the regional
 * competition's view model, typed so the UI builds and tests before H1's src/regions engine and Q2's economy land.
 * Every amount is Enterprise Revenue (shown through `formatRevenue`), never Gold. Names are roles, not canon.
 * Nothing here is automatic: an acquisition is always the player's confirmed tap, and a rival can be left alone forever.
 */
export type Revenue = number;
export type RivalId = string;

/** One rival firm on the ladder and the map. */
export interface Rival {
  id: RivalId;
  /** A role ("The Foundry Rival"), not a canon name. */
  name: string;
  /** Its Revenue per second. */
  rate: Revenue;
  /** Its seal art (a production Competitor logo id, e.g. 'slagworks'), or none for a plain seal. */
  seal?: string;
}

/**
 * A district on the region map. `yours`: the player's own. `rival`: a rival holds it and the player has not overtaken
 * them (`overtakeAt` is the Revenue/s that overtakes them). `open`: the player has overtaken the rival, so its owner will
 * sell (the acquisition sheet). `owned`: acquired, absorbed or kept as a branded subsidiary.
 */
export type DistrictStatus = 'yours' | 'rival' | 'open' | 'owned';
export interface District {
  id: string;
  /** A role ("Furnace Row"). */
  name: string;
  status: DistrictStatus;
  /** The rival that holds (or held) it. */
  rival?: RivalId;
  /** What the district is worth (the rival's valuation), in Revenue. */
  value: Revenue;
  /** `rival`: the player's Revenue/s that overtakes its holder. */
  overtakeAt?: Revenue;
  /** `owned`: how it was taken (DA-054). */
  kept?: DealChoice['id'];
  /** The Town facade it draws (production art id). */
  art: string;
}

/** DA-054: absorb for an immediate economic benefit, or keep the brand for a longer-term strategic one. */
export interface DealChoice { id: 'absorb' | 'brand'; label: string; effects: string[] }

/** The acquisition sheet's quote: the price, what transfers, and both choices. Spends nothing until confirmed. */
export interface Quote {
  district: string;
  rival: RivalId;
  /** Price in Revenue (asset price plus the remaining contracts, from the engine). */
  cost: Revenue;
  /** What transfers either way ("The workshop and its crew", "20 remaining contracts"). */
  gains: string[];
  choices: [DealChoice, DealChoice];
}

/** The regional view: the player's own firm, the rivals, the districts. */
export interface RegionView {
  you: { name: string; rate: Revenue; cash: Revenue };
  rivals: Rival[];
  districts: District[];
}

/** A ladder row: the player and every rival by Revenue/s, highest first. */
export interface LadderRow { id: 'you' | RivalId; name: string; rate: Revenue; rank: number; /** Rivals above the player: the rate that overtakes them. */ overtakeAt?: Revenue; seal?: string }

/** The ladder, derived from the view (ties keep the player below the rival: overtaking means passing). */
export function ladderOf(v: RegionView): LadderRow[] {
  const rows = [{ id: 'you' as const, name: v.you.name, rate: v.you.rate }, ...v.rivals.map(r => ({ id: r.id, name: r.name, rate: r.rate, seal: r.seal }))]
    .sort((a, b) => b.rate - a.rate || (a.id === 'you' ? 1 : b.id === 'you' ? -1 : 0));
  return rows.map((r, i) => ({ ...r, rank: i + 1, ...(r.id !== 'you' && r.rate >= v.you.rate ? { overtakeAt: r.rate } : {}) }));
}
