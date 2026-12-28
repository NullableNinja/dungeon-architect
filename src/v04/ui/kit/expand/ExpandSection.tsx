/**
 * K1, building levels (docs/92 "How it feels"): the "Expand" section at the top of a building page. The level track
 * (1 to 5, each step's unlocks named), then the next level's cost, requirement and timer with Upgrade; while an
 * upgrade runs, a countdown and "Finish now" for gems. Lazy (BuildingExpand loads it); 44 px targets; the track is an
 * ordered list with the current level marked `aria-current="step"`, and the countdown is a `timer`. H1 h1-049 (BL2
 * copy): a level's name, when the engine gives one, rides on its Lv chip and on the next level's card, and the card says
 * its one line of flavour above Upgrade (the lead: the flavour belongs where the gold is committed).
 */
import { useEffect, useId, useState } from 'react';
import type { CompanyState } from '../../../engine/company';
import { abbreviate } from '../../../engine/format';
import { featureUnlock, type FeatureId } from '../../../engine/unlocks';
import type { Act } from '../../act';
import type { HubId } from '../../town/hub';
import { KitButton } from '../Kit';
import { countdownText, requirementText, timerText, type BuildingLevelsApi } from './api';
import './expand.css';

/** A feature's player-facing name (an id the table names that the game does not know shows as itself). */
const unlockName = (id: FeatureId): string => { try { return featureUnlock(id)?.name ?? id; } catch { return id; } };

export default function ExpandSection({ company: c, act, building, name, api }: { company: CompanyState; act: Act; building: HubId; name: string; api: BuildingLevelsApi }) {
  const headId = useId();
  const [now, setNow] = useState(() => Date.now());
  const level = api.buildingLevel(c, building);
  const rows = api.buildingLevels(building);
  const max = rows.length ? Math.max(...rows.map(r => r.level)) : level;
  const upgrading = api.buildingUpgrade?.(c, building);
  // the countdown ticks once a second, only while an upgrade runs
  useEffect(() => {
    if (!upgrading) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [upgrading?.doneAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = upgrading ? null : api.nextBuildingLevel(c, building);
  const check = next ? api.canUpgradeBuilding(c, building, now) : null;
  const finishCost = upgrading && api.finishUpgradeCost && api.finishBuildingUpgrade ? api.finishUpgradeCost(c, building, now) : null;
  const left = upgrading ? upgrading.doneAt - now : 0;
  const current = rows.find(r => r.level === level);

  return <section className="k-expand" aria-labelledby={headId} data-expand={building} data-level={level}>
    <h2 className="k-expand-h" id={headId}>Expand <small>{name} · Lv {level}{current?.title ? ` ${current.title}` : ''}{level >= max ? ' · fully expanded' : ''}</small></h2>
    <ol className="k-expand-track" aria-label={`${name} levels`}>
      {rows.map(r => {
        const state = r.level <= level ? 'done' : upgrading?.to === r.level ? 'building' : r.level === level + 1 ? 'next' : 'later';
        return <li key={r.level} className="k-expand-step" data-step={state} aria-current={r.level === level ? 'step' : undefined}>
          <b className="k-expand-lv">Lv {r.level}{r.title && <span className="k-expand-title"> {r.title}</span>}</b>
          <span className="k-expand-opens">{r.unlocks.length ? r.unlocks.map(unlockName).join(', ') : '—'}</span>
          {state === 'done' ? <span className="ds-sr">, open</span> : state === 'building' ? <span className="ds-sr">, upgrading</span> : null}
        </li>;
      })}
    </ol>
    {upgrading ? <div className="k-expand-run" data-upgrading={upgrading.to}>
      <p className="k-expand-line">Upgrading to Lv {upgrading.to} · <span role="timer" aria-label={`${countdownText(left)} left`}>{left > 0 ? countdownText(left) : 'finishing…'}</span></p>
      {finishCost !== null && left > 0 && <KitButton variant="secondary" wide reason={(c.gems ?? 0) < finishCost ? `Needs ${abbreviate(finishCost)} gems` : undefined}
        onClick={() => act(x => api.finishBuildingUpgrade!(x, building, Date.now()), 'level')} data-expand-finish>Finish now · {abbreviate(finishCost)} gems</KitButton>}
    </div> : next ? <div className="k-expand-next" data-next={next.level}>
      <p className="k-expand-line"><b>Lv {next.level}{next.title ? ` · ${next.title}` : ''}</b> {next.opens ?? `opens ${next.unlocks.map(unlockName).join(', ') || 'more'}`}</p>
      {next.flavour && <p className="k-expand-flavour" data-expand-flavour>{next.flavour}</p>}
      <p className="k-expand-meta">
        <span>{abbreviate(next.cost)} gold</span><span>{timerText(next.timerMs)}</span>
        {requirementText(next.requires) && <span>Needs {requirementText(next.requires)}</span>}
      </p>
      <KitButton variant="buy" wide reason={check && !check.ok ? check.reason : undefined}
        onClick={() => act(x => api.startBuildingUpgrade(x, building, Date.now()), 'level')} data-expand-upgrade>
        Upgrade to Lv {next.level} · {abbreviate(next.cost)} gold</KitButton>
    </div> : <p className="k-expand-line k-expand-max">Every level is open.</p>}
  </section>;
}
