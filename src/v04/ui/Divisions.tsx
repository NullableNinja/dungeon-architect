import type { CompanyState } from '../engine/company';
import type { RaidState } from '../engine/raid';
import { HEAT, PARCELS, divisionTabs, divisionsUnlocked, switchDivision } from '../engine/divisions';
import type { Act } from './act';
import { divisionText } from '../engine/text07'; // art wire: divisions.json description and rule
import { v1ArtUrl } from './art05';
import './v07b.css';
import './hq/divisions.css'; // S5 (audit B47): the Divisions sheet's rows

/**
 * v0.7b Expansion Divisions (design v0.7 §9). Mount `DivisionSwitcher` at the top of the Home screen; it swaps the
 * Home dungeon list between Headquarters and the two division branches. Locked tabs say why.
 */
export function DivisionSwitcher({ company, act, now }: { company: CompanyState; act: Act; now?: () => number }) {
  const tabs = divisionTabs(company);
  return <div className="v7b-switcher" role="tablist" aria-label="Divisions">
    {tabs.map(t => {
      const locked = t.id !== 'hq' && !divisionsUnlocked(company);
      const note = t.active ? (t.opened ? `${t.opened} dungeon${t.opened === 1 ? '' : 's'} open` : 'Open') : t.block ?? (t.opened ? `${t.cleared} cleared` : 'Not opened yet');
      const art = v1ArtUrl(`tab_${t.id}`); // doc 48 A6: the printed folder index tab with the division's emblem
      return <button key={t.id} type="button" role="tab" className="v7b-tab" data-division={t.id} data-locked={locked} aria-selected={t.active}
        style={art ? { ['--tab-art' as string]: `url("${art}") left bottom / 100% 100% no-repeat` } : undefined}
        disabled={!t.active && t.block !== null} title={t.block ?? (t.id === 'hq' ? t.name : `${t.name}: ${divisionText(t.id).description}`)}
        onClick={() => { if (!t.active) act(c => switchDivision(c, t.id, now ? now() : Date.now())); }}>
        <b>{t.name}</b>
        <small>{note}</small>
      </button>;
    })}
    {(() => { const t = tabs.find(x => x.active && x.id !== 'hq'); const rule = t ? divisionText(t.id as 'postal' | 'kitchen').rule : ''; return rule ? <small className="v8-division-rule">{rule}</small> : null; })()}
  </div>;
}

/**
 * S5 (the lead's audit B47, the Head Office owner): the Divisions sheet. The folder-tab cards printed the name and status
 * over their art at about 9 px. Here each division is a full-width row: the art as a thumbnail on the left, the name and
 * status on their own surface beside it, and Switch (or "Here" for the active one); a blocked division says why, in
 * words. The active division's description and rule sit under its row.
 */
export function DivisionList({ company, act, now }: { company: CompanyState; act: Act; now?: () => number }) {
  const tabs = divisionTabs(company);
  return <ul className="dv-list" aria-label="Divisions">
    {tabs.map(t => {
      const locked = t.id !== 'hq' && !divisionsUnlocked(company);
      const status = t.opened ? `${t.opened} dungeon${t.opened === 1 ? '' : 's'} open${t.cleared ? ` · ${t.cleared} cleared` : ''}` : 'Not opened yet';
      const art = v1ArtUrl(`tab_${t.id}`);
      const text = t.id === 'hq' ? null : divisionText(t.id);
      return <li key={t.id} className="dv-row" data-division={t.id} data-active={t.active || undefined} data-locked={locked || undefined}>
        <span className="dv-art" aria-hidden="true">{art ? <img src={art} alt="" draggable={false} /> : null}</span>
        <span className="dv-text"><b>{t.name}</b><small>{status}</small>{!t.active && t.block && <small className="dv-why">{t.block}</small>}</span>
        {t.active ? <span className="dv-here">Here</span>
          : <button type="button" className="ds-btn dv-go" disabled={t.block !== null} aria-label={`Switch to ${t.name}`}
            onClick={() => act(c => switchDivision(c, t.id, now ? now() : Date.now()))}>Switch</button>}
        {t.active && text && <p className="dv-about">{text.description}{text.rule ? <><br /><span className="dv-rule">{text.rule}</span></> : null}</p>}
      </li>;
    })}
  </ul>;
}

/** Raid strip (Purgatory Postal Service): parcels the party still carries and parcels your crew has stolen. */
export function ParcelCounter({ raid }: { raid: RaidState | null | undefined }) {
  if (!raid || raid.division !== 'postal') return null;
  const carried = raid.parcels ?? 0, stolen = raid.parcelsStolen ?? 0, gems = stolen * PARCELS.gemsEach;
  return <span className="v7b-parcels" title="Parcels: land the party on a Dead Letter Office to steal one. Parcels pay when your crew fights." aria-label={`Parcels: ${carried} carried, ${stolen} stolen`}>
    {Array.from({ length: carried }, (_, i) => <i key={`c${i}`} className="v7b-parcel" aria-hidden="true" />)}
    {Array.from({ length: stolen }, (_, i) => <i key={`s${i}`} className="v7b-parcel" data-stolen="true" aria-hidden="true" />)}
    <span>{carried} carried · {stolen} stolen</span>
    {gems > 0 && <small>+{gems} gem{gems === 1 ? '' : 's'}{raid.fought?.length ? '' : ' once your crew fights'}</small>}{/* v0.8 X-01 */}
  </span>;
}

/** Raid strip (Hell's Kitchen): the heat meter; at 100 every battle starts in Overtime. */
export function HeatMeter({ raid }: { raid: RaidState | null | undefined }) {
  if (!raid || raid.division !== 'kitchen') return null;
  const heat = Math.min(HEAT.max, Math.max(0, raid.heat ?? 0)), full = heat >= HEAT.max;
  return <span className="v7b-heat" data-overtime={full} role="meter" aria-label="Kitchen heat" aria-valuemin={0} aria-valuemax={HEAT.max} aria-valuenow={heat}>
    <span>Heat</span>
    <span className="v7b-heat-bar"><i style={{ width: `${(heat / HEAT.max) * 100}%` }} /></span>
    <span>{heat}/{HEAT.max}</span>
    {full ? <small>Overtime from the first swing</small> : <small>+{HEAT.perTurn} a turn</small>}
  </span>;
}
