// E9 leapfrog (the lead's ruling, 2026-12-27): the Dungeons card's line while the frontier gate holds the next dungeon
// ("Market Research clearance"). S5 places it with S2/S7; `onOpen` goes to the Tavern's Competitor Analysis. Lazy (import
// with React.lazy). Renders nothing unless the gate is holding.
import type { CompanyState } from '../../engine/company';
import { clearanceLevel } from '../../engine/leapfrogView';
import './leapfrog.css';

export const clearanceText = (level: number) => `Expansion on hold: clear rival level ${level} for Market Research`;
export function ClearanceLine({ company, onOpen }: { company: CompanyState; onOpen?: () => void }) {
  const level = clearanceLevel(company);
  if (level === null) return null;
  return <p className="lf-clearance" data-clearance-line role="status">
    <span>{clearanceText(level)}</span>
    {onOpen && <button type="button" className="lf-clearance-go" data-clearance-go onClick={onOpen}>Go to the Tavern</button>}
  </p>;
}
export default ClearanceLine;
