/**
 * Competitor Analysis, its own room (Tommy, 2026-12-26: "Why can't I do competitor analysis?"). It was a row inside HQ ›
 * Company and a mini tile filed under "Rivals". Now it's a room like Branch Offices: the shell's title bar and Back, the visit's
 * status, and one red primary: "Start a Site Visit", "Continue · Day N" or "File the report". Each one opens the Site
 * Visit screen (docs/54, docs/58): a chunk of its own, loaded on the tap, which picks up the visit where it stands.
 */
import { Suspense, lazy, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import type { Act } from '../act';
import { DialogScope } from '../focus';
import { KitButton, LockChip } from '../kit';
import { LiaisonDesk } from '../siteVisit/LiaisonDesk';
import { competitorStatus, farmRead, ladderAgent, ladderRead, VISIT_DAYS } from './competitor';
import { setFarm } from '../../engine/rivalLadderFarm';
import { abbreviate } from '../../engine/format';
import { loadLazyArt } from '../artFiles';
import { loadArtLibrary } from '../../engine/artLibrary';
import './boardroom.css';

// K1 (bundle budget): the visit's own art group loads with the screen (artFiles.ts loadLazyArt), never after it renders.
// A1 (bundle size): and the art library's lazy part (the portrait stages' floor rows and sign plates), loaded the same way.
const Screen = lazy(() => Promise.all([import('../siteVisit/SiteVisitScreen'), loadLazyArt(), loadArtLibrary()]).then(([m]) => ({ default: m.SiteVisitScreen })));

export function CompetitorRoom({ company, act, now = Date.now }: { company: CompanyState; act: Act; now?: () => number }) {
  return <div className="v4-screen bo-room ca-room" data-room="competitor"><CompetitorSection company={company} act={act} now={now} /></div>;
}

/**
 * The Competitor Analysis block on its own, for the Tavern page and the room alike (the six buildings; the rival ladder
 * redesign replaces this block's insides without touching its hosts).
 */
export function CompetitorSection({ company: c, act, now = Date.now }: { company: CompanyState; act: Act; now?: () => number }) {
  const [open, setOpen] = useState(false);
  const s = competitorStatus(c, now());
  // the rival ladder (E9, behind `rivalLadder`): "Run Level N" sends the most senior free agent at once (Auto on) and
  // opens the screen to watch; with nobody signed yet it opens the screen to recruit
  const ladder = s.stage === 'locked' ? null : ladderRead(c);
  const runLadder = ladder && s.stage === 'none' && !s.block;
  const farm = ladder ? farmRead(c, now()) : null; // Farm mode: a cleared level on auto while you're away (the frontier stays by hand)
  const agent = runLadder ? ladderAgent(c, now()) : null;
  const primary = runLadder ? `Run Level ${ladder.level}` : s.primary;
  const sub = runLadder ? `+${abbreviate(ladder.gold)} gold · +${ladder.intel} Intel · Auto on` : s.block ?? s.sub;
  const go = () => {
    if (runLadder && agent) {
      const level = ladder.level, when = Date.now();
      void import('../siteVisit/SiteVisitScreen').then(m => // the screen's chunk carries the engine (K1 bundle pass)
         { act(x => { try { return m.startAgentVisit(x, agent, when, { ladder: level }); } catch { return x; } }, 'card'); setOpen(true); });
      return;
    }
    setOpen(true);
  };
  return <div className="ca-section" data-visit={s.stage}>
    <section className="br-next bo-sum" aria-label="Site Visit status">
      <small className="bo-kicker" data-ladder-kicker={ladder ? '' : undefined}>{ladder ? `${ladder.className} · Level ${ladder.level}${ladder.best ? ` · best ${ladder.best}` : ''}` : 'Site Visits'}</small>
      <b className="ca-title" data-ca-title>{runLadder ? ladder.name : s.title}</b>
      {s.stage === 'visit' && <i className="bo-bar ca-bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (s.day / VISIT_DAYS) * 100)}%` }} /></i>}
      {s.stage === 'locked' ? <span className="ca-line"><LockChip what={s.line} /></span> : <small>{s.line}</small>}
      {ladder && <>
        <small className="ca-mile" data-ladder-milestone>Next milestone · {ladder.milestone}</small>
        <ol className="ca-strip" aria-label={`The rival ladder: best level ${ladder.best} of 1,000`}>{ladder.strip.map(k =>
          <li key={k.name} title={k.locked ? `${k.name}: the Tavern opens it` : k.name} data-done={k.done >= 1 || undefined} data-locked={k.locked || undefined}><i style={{ width: `${Math.round(k.done * 100)}%` }} /></li>)}</ol>
        {ladder.sharePct > 0 && <small className="ca-share" data-market-share>Market Share +{ladder.sharePct}% gold, for good</small>}
      </>}
      {s.stage !== 'locked' && <KitButton variant="primary" wide className="bo-primary" data-ca-primary reason={s.block ?? (runLadder ? ladder.gate : null) ?? undefined} sub={runLadder && ladder.gate ? ladder.gate : sub} onClick={go}>{primary}</KitButton>}
      {/* while "Run Level N" sends an agent at once, the map (Field Agents, Field Kit, the Album) stays one tap away */}
      {runLadder && agent && <KitButton wide className="bo-primary" data-ca-open sub="Field Agents, Field Kit and the Album" onClick={() => setOpen(true)}>Open the map</KitButton>}
      {farm && (farm.running !== null
        ? <><small className="ca-farm" data-farming={farm.running}>Farming Level {farm.running} · {farm.perHour} trips an hour while you're away (up to {farm.maxHours} h){farm.pending.trips ? ` · ${farm.pending.trips} trip${farm.pending.trips === 1 ? '' : 's'} so far` : ''}</small>
          <KitButton wide className="bo-primary" data-farm-stop onClick={() => act(x => setFarm(x, null, Date.now()), 'tap')}>Stop farming</KitButton></>
        : <KitButton wide className="bo-primary" data-farm-start sub={`${farm.perHour} trips an hour while you're away · up to ${farm.maxHours} h`} onClick={() => act(x => { try { return setFarm(x, farm.level, Date.now()); } catch { return x; } }, 'tap')}>Farm Level {farm.level} · auto</KitButton>)}
    </section>
    {s.stage !== 'locked' && <LiaisonDesk company={c} />}{/* docs/58 §9.3: the Liaison wall, looks only */}
    {open && <DialogScope><Suspense fallback={null}><Screen company={c} act={act} onClose={() => setOpen(false)} /></Suspense></DialogScope>}
  </div>;
}
