// S2 (Tommy's six buildings, the lead's brief): the Dungeons page is board first, and every tool that sat in the Office
// sheet is a chip under the board: Chair, Supervisor, Staffing, Remodel, Projects, Investor Buyout (plus the
// Temp Agency until the Monster Mixer takes it as trial shifts, Market Intelligence, Divisions and Goals). Each chip
// says its state and opens that tool's own sheet; there is no Office sheet any more.
import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import { pendingIncome, type DungeonState } from '../../engine/dungeon';
import { abbreviate } from '../../engine/format';
import { directorName, directorsOf, findDirector } from '../../engine/directors';
import { idleMonsters } from '../../engine/staffing';
import { permitsLeft } from '../../engine/franchise';
import { buyoutShares } from '../../engine/buyout';
import { activeDivision, divisionsUnlocked } from '../../engine/divisions';
import { isInterim } from '../../engine/firstSession';
import { isUnlocked } from '../../engine/unlocks';
import type { Act } from '../act';
import { Drawer } from '../paper';
import { play } from '../sound';
import { StaffingPlanLazy as StaffingPlan } from '../lazyScreens'; // S3: the plan's own chunk (it renders nothing until opened)
import { TempAgency } from '../TempAgency';
import { DirectorChair } from '../Directors';
import { DivisionList } from '../Divisions';
import { MarketIntelChip } from '../siteVisit/Liaison';
import { ProjectsChip } from '../results/Projects';
import { GoalsStrip, type HomeLink } from '../AwayGoals';
import { RankTrack } from '../results/Stars'; // Package A 05: the dungeon's rank (HQ dungeons only)
import { BuildingExpand } from '../kit/expand/BuildingExpand'; // K1, building levels (docs/92)
import { useBuildingLevels } from '../kit/expand/api';
import { featureOn } from '../../engine/features';
const SilentPartners = lazy(() => import('../Buyout').then(m => ({ default: m.SilentPartners }))); // the HQ chunk, loaded when opened
// S3's "Refill desks · Free" (the lead, behind `flatHires`) as a chip in this row (no board height): its own small chunk,
// fetched only while the switch is on.
const RefillChip = lazy(() => import('./RefillChip').then(m => ({ default: m.RefillChip })));

type Sheet = null | 'chair' | 'plan' | 'divisions' | 'buyout' | 'goals' | 'more' | 'expand';
/** Tour steps that point into a chip's sheet open that sheet (the Office sheet used to open for them). */
const TOUR_SHEET: [RegExp, Sheet][] = [[/v7-chair/, 'chair'], [/data-fill-all/, 'plan'], [/data-goal="(briefing|long)|vg-next-open|data-next-steps/, 'goals']];

function Chip({ label, value, onClick, disabled, dot, attrs }: { label: string; value: ReactNode; onClick: () => void; disabled?: boolean; dot?: boolean; attrs?: Record<string, string | boolean | undefined> }) {
  return <button type="button" className="s2-dchip" disabled={disabled} onClick={() => { play('tap'); onClick(); }} {...attrs}>
    <small>{label}</small><b>{value}</b>{dot && <i className="v8-goal-dot" aria-hidden="true" />}</button>;
}

export function DungeonChips({ company, act, d, raidNo, total, isFrontier, now, tourTarget, onSupervisor, onRemodel, onHome }: {
  company: CompanyState; act: Act; d: DungeonState; raidNo: number; total: number; isFrontier: boolean; now: number; tourTarget?: string;
  onSupervisor: () => void; onRemodel: () => void; onHome: (link: HomeLink) => void;
}) {
  const [sheet, setSheet] = useState<Sheet>(null);
  useEffect(() => { const hit = tourTarget && TOUR_SHEET.find(([re]) => re.test(tourTarget)); if (hit) setSheet(hit[1]); }, [tourTarget]);
  const close = () => setSheet(null);
  const raidHere = company.raid?.dungeon === d.n;
  const hasDirectors = directorsOf(company).length > 0 && isUnlocked(company, 'directors');
  const seated = d.director ? findDirector(company, d.director) : undefined;
  const income = pendingIncome(company, d, now);
  const claim = !!d.manager && (income.gold > 0 || income.souls > 0);
  const idle = idleMonsters(company).length;
  const offer = isUnlocked(company, 'buyout') ? buyoutShares(company) : null;
  // I2 / the lead: building levels on the board-first page take no board height: a chip here, the Expand section in its sheet
  const levels = useBuildingLevels();
  const sup = isInterim(d) ? 'Interim · 25%' : d.manager ? (claim ? `Collect ${abbreviate(income.gold)}` : `Lv ${d.manager.level}`) : d.cleared ? 'Hire' : 'Clear to hire';
  // Everything but the three most-used chips: in the More sheet (each still opens its own sheet).
  const more = <>
    <RankTrack company={company} act={act} n={d.n} />
    {levels && <Chip label="Expand" value={`Dungeons · Lv ${levels.buildingLevel(company, 'dungeons')}`} dot={levels.canUpgradeBuilding(company, 'dungeons', now).ok} onClick={() => setSheet('expand')} attrs={{ 'data-dchip': 'expand' }} />}
    {hasDirectors && <Chip label="Chair" value={seated ? directorName(seated.id) : 'Empty'} dot={!seated} onClick={() => setSheet('chair')} attrs={{ 'data-dchip': 'chair' }} />}
    {activeDivision(company) === 'hq' && <ProjectsChip company={company} act={act} />}
    {/* S6 (lead): Replay is the page's main action above the row (dungeons/ReplayAction), never a chip */}
    {offer !== null && <Chip label="Investor Buyout" value={offer > 0 ? `Offer ${offer}` : 'No offer yet'} onClick={() => setSheet('buyout')} attrs={{ 'data-dchip': 'buyout' }} />}
    {isUnlocked(company, 'temp_agency') && <TempAgency company={company} act={act} n={d.n} />}{/* until the Monster Mixer's trial shifts */}
    <MarketIntelChip company={company} n={d.n} raidNo={raidNo} total={total} cleared={d.cleared} />
    {divisionsUnlocked(company) && <Chip label="Divisions" value="Switch" onClick={() => setSheet('divisions')} attrs={{ 'data-dchip': 'divisions' }} />}
    <Chip label="Goals" value="Today · Long" onClick={() => setSheet('goals')} attrs={{ 'data-dchip': 'goals' }} />
  </>;
  // "More · N" counts what the panel holds (some chips render nothing). The panel stays mounted (hidden when shut), so a chip
  // that runs its own screen (Projects' takeover, the Temp Agency) keeps it open at the top level, never under a sheet.
  const box = useRef<HTMLDivElement>(null);
  const [moreN, setMoreN] = useState(1), [moreDot, setMoreDot] = useState(false);
  useLayoutEffect(() => { const el = box.current; if (!el) return; setMoreN(el.children.length); setMoreDot(!!el.querySelector('.v8-goal-dot')); });
  return <>
    {/* S6 (the lead's ruling b): one line, the most-used chips, then "More · N", which opens the rest in a panel just under it */}
    <div className="s2-dchips" role="group" aria-label={`Dungeon ${d.n} tools`} data-dungeon-chips data-stars-slot={d.n}>
      <Chip label="Supervisor" value={sup} dot={claim} onClick={onSupervisor} attrs={{ 'data-dchip': 'supervisor' }} />
      <Chip label="Staffing" value={`${idle} idle`} dot={idle > 0} onClick={() => setSheet('plan')} attrs={{ 'data-dchip': 'staffing', 'data-staffing-chip': true }} />
      {featureOn('flatHires') && <Suspense fallback={null}><RefillChip company={company} act={act} n={d.n} /></Suspense>}
      {isUnlocked(company, 'remodel') && <Chip label="Remodel" value={raidHere ? 'Locked: raid on' : `${permitsLeft(d)} permits`} disabled={raidHere} onClick={onRemodel}
        attrs={{ 'data-dchip': 'remodel', 'data-remodel-open': true, 'aria-label': raidHere ? 'Remodel: locked during the raid' : undefined }} />}
      {moreN > 0 && <Chip label="More" value={`+${moreN}`} dot={moreDot} onClick={() => setSheet(sheet === 'more' ? null : 'more')} attrs={{ 'data-dchip': 'more', 'aria-expanded': sheet === 'more' ? 'true' : 'false', 'aria-controls': `dtools-${d.n}` }} />}
    </div>
    <div ref={box} id={`dtools-${d.n}`} className="s2-dchips" role="group" aria-label={`Dungeon ${d.n}: more tools`} data-more-tools hidden={sheet !== 'more'} style={{ flexWrap: 'wrap', display: sheet === 'more' ? undefined : 'none' }}>{more}</div>
    <StaffingPlan company={company} act={act} variant="none" open={sheet === 'plan'} onClose={close} />
    <Drawer open={sheet === 'chair'} onClose={close} title={`Director’s Chair · Dungeon ${d.n}`}><DirectorChair company={company} act={act} n={d.n} /></Drawer>
    <Drawer open={sheet === 'divisions'} onClose={close} title="Divisions"><DivisionList company={company} act={act} /></Drawer>{/* S5 (audit B47): rows, text off the art */}
    <Drawer open={sheet === 'goals'} onClose={close} title="Goals"><GoalsStrip company={company} act={act} onHome={link => { close(); onHome(link); }} /></Drawer>
    {levels && <Drawer open={sheet === 'expand'} onClose={close} title="Expand Dungeons"><BuildingExpand company={company} act={act} building="dungeons" name="Dungeons" /></Drawer>}
    {sheet === 'buyout' && <Drawer open onClose={close} title="Investor Buyout" wide><Suspense fallback={null}><SilentPartners company={company} act={act} onNotice={() => {}} onDone={close} /></Suspense></Drawer>}
  </>;
}
