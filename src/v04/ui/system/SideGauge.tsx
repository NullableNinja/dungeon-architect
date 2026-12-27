// E9 leapfrog (the lead's ruling, 2026-12-27; system/, the shared component folder): the Head Office tug-of-war gauge, Villains ↔ Heroes. S5 places it on Head
// Office. Lazy: import with React.lazy (it reads leapfrogView, which reads the hero roster and E8's caps). Renders nothing
// while the `leapfrog` switch is off.
import type { CompanyState } from '../../engine/company';
import { leapfrogOn } from '../../engine/leapfrog';
import { sideCaps } from '../../engine/leapfrogView';
import './leapfrog.css';

/** The gauge's five marks: villains 2 ahead … even … heroes 2 ahead (the gap never passes 2). */
const SPAN = 2;
export const gaugeText = (lead: number) =>
  (lead === 0 ? 'Even' : lead > 0 ? `Villains lead by ${lead}` : `Heroes lead by ${-lead}`);
export function SideGauge({ company }: { company: CompanyState }) {
  if (!leapfrogOn()) return null;
  const s = sideCaps(company);
  const lead = Math.max(-SPAN, Math.min(SPAN, s.steps.villain - s.steps.hero));
  const text = gaugeText(lead);
  return <section className="lf-gauge" data-side-gauge data-leading={s.leading} aria-label="Villains and heroes">
    <div className="lf-gauge-ends"><span>Villains<small>{s.steps.villain} dungeons cleared</small></span>
      <span>Heroes<small>{s.steps.hero} rival steps</small></span></div>
    <div className="lf-gauge-track" role="meter" aria-label="Hero lead" aria-valuemin={-SPAN} aria-valuemax={SPAN} aria-valuenow={-lead} aria-valuetext={text}>
      {Array.from({ length: 2 * SPAN + 1 }, (_, i) => <i key={i} data-mark={SPAN - i} data-on={SPAN - i === lead || undefined} />)}
    </div>
    <p className="lf-gauge-text" data-gauge-text>{text}</p>
    {s.line && <p className="lf-gauge-line" data-gauge-line>{s.line}</p>}
  </section>;
}
export default SideGauge;
