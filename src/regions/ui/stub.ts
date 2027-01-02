/**
 * The regions views' stand-in data (dev page and tests). Role-only labels (the lead, M8 item 14: no invented canon), placeholder
 * amounts in Enterprise Revenue. One region: the player's district, two rivals above, one overtaken (its district open to
 * an offer), one district already kept as a branded subsidiary.
 * DA-054 (the lead's ruling): absorb gives a bigger boost now; keeping the brand gives a lasting income share that
 * survives investor restarts. The numbers are placeholders until Q2's model.
 */
import type { Quote, RegionView } from './types';

export function stubRegion(): RegionView {
  return {
    you: { name: 'Your company', rate: 4.1e6, cash: 2.6e9 },
    rivals: [
      { id: 'foundry', name: 'The second district\u2019s rival firm', rate: 9.8e6, seal: 'slagworks' },
      { id: 'glass', name: 'The third district\u2019s rival firm', rate: 5.5e6, seal: 'spire' },
      { id: 'boiler', name: 'The fourth district\u2019s rival firm', rate: 2.2e6, seal: 'brimstone' },
      { id: 'temps', name: 'The fifth district\u2019s rival firm', rate: 0.9e6, seal: 'holdings' },
    ],
    districts: [
      { id: 'home', name: 'Your street', status: 'yours', value: 0, art: 'headoffice' },
      { id: 'furnace', name: 'Second district', status: 'rival', rival: 'foundry', value: 41e9, overtakeAt: 9.8e6, art: 'mergers' },
      { id: 'lens', name: 'Third district', status: 'rival', rival: 'glass', value: 18e9, overtakeAt: 5.5e6, art: 'treasury' },
      { id: 'boilers', name: 'Fourth district', status: 'open', rival: 'boiler', value: 1.2e9, art: 'clinic' },
      { id: 'agency', name: 'Fifth district', status: 'owned', rival: 'temps', value: 0.4e9, kept: 'brand', art: 'tempagency' },
    ],
  };
}

export function stubQuote(): Quote {
  return {
    district: 'boilers', rival: 'boiler', cost: 1.2e9,
    gains: ['The rival\u2019s workshop and its crew', '20 remaining contracts in the fourth district', 'The rival\u2019s signed log (kept either way)'],
    choices: [
      { id: 'absorb', label: 'Absorb it', effects: ['A bigger boost now: +40% Revenue/s', 'The rival\u2019s sign comes down'] },
      { id: 'brand', label: 'Keep the brand', effects: ['A lasting share: +15% Revenue/s', 'Survives investor restarts', 'The sign stays, with your seal'] },
    ],
  };
}
