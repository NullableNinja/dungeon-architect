import { startTransition, Suspense, useEffect, useMemo, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { monsterText } from '../engine/content';
import { themeText } from '../engine/content05';
import { dungeonName } from '../engine/data05';
import { dungeonOf, emptyDesks, hireTemps, stationedIn, tempCount, type Post } from '../engine/dungeon';
import { abbreviate } from '../engine/format';
import { autoMergeMonsters, deskCount, idleMonsters, mergeLedger, monsterPower, staffAll, type AutoMerge, type StaffResult } from '../engine/staffing';
import './bulk/bulk.css'; // Package B merge ledger
import { ECON } from '../engine/econFlag'; // Package B Lite + R6
import { planStaffEveryDesk, staffEveryDesk } from '../engine/bulk';
import type { MonsterInstance } from '../engine/types';
import { UiIcon } from './art';
import { MonsterSprite } from './art05';
import { RarityBadge, rarityFrameClass } from './RosterUi';
import { Drawer } from './paper';
import type { Act } from './act';
import { isEarned } from '../engine/unlocks'; // v0.9.2 R-036
import { fillAllReason, fillDungeonReason } from '../engine/whyNot'; // v1.0 W4 R-018
import { WhyNot } from './guide/Cues';
import { Term } from './help/Help'; // v1.0 W4 R-046
import './v072.css';
import { withReward } from './reward/store'; // v1 juice R-028
import { autoMergerMoment } from './reward/moments'; // v1 juice R-028
import { lazyScreen } from './lazyScreens';
// 20261225-claude-staffdrag-001 (Package A prototype 04): the Arrange posts board. Bundle budget (lead, 2026-12-26): it
// loads as its own chunk when the Staffing plan opens, so it never weighs on the first screen.
const staffBoard = lazyScreen(() => import('./drag/StaffingBoard'), m => m.StaffingBoard);

const GATE: Record<string, string> = { final: 'Dungeon Heart', mid: 'Mid-boss room', mini: 'Mini-boss room' };
const nameOf = (m: MonsterInstance) => m.name ?? monsterText(m.type).name;
const dname = (c: CompanyState, n: number) => { const d = dungeonOf(c, n); return dungeonName(d.n, themeText(d.theme).name); };
/** Minion rooms by their order along the route ("Minion room #2"), not their tile index. */
const roomOrder = (c: CompanyState, n: number, tile: number) => Object.keys(dungeonOf(c, n).rooms).map(Number).sort((a, b) => a - b).indexOf(tile) + 1;
const postLabel = (c: CompanyState, n: number, post: Post) => `D${n} · ${post.kind === 'boss' ? GATE[post.gate] : `Minion room #${roomOrder(c, n, post.tile)}`}`;
const Portrait = ({ m }: { m: Pick<MonsterInstance, 'look' | 'type'> }) => <span className="v5-portrait tiny"><MonsterSprite look={m.look} type={m.type} /></span>;

/**
 * Package B (docs/proposals/pkg-B §3, §6), only with back-office hiring: one tap posts every idle monster, then hires
 * for the desks still open (cheapest seat first), as far as the gold goes. The button states the whole order first.
 * It sits at the top of the Crew screen's Staffing plan (prototype 05: "All posts the idle, then hires the rest").
 */
export function StaffEveryDesk({ company, act, onNotice }: { company: CompanyState; act: Act; onNotice: (m: string) => void }) {
  // Perf (docs/47 §7 style): the quote prices every hire it would make, so it is worked out a frame after Crew paints
  // (in jsdom and server rendering, with no requestAnimationFrame, at once).
  const now = !(typeof requestAnimationFrame === 'function');
  const [late, setLate] = useState<{ for: CompanyState; plan: ReturnType<typeof planStaffEveryDesk> } | null>(null);
  useEffect(() => {
    if (now) return;
    const id = requestAnimationFrame(() => startTransition(() => setLate({ for: company, plan: planStaffEveryDesk(company) })));
    return () => cancelAnimationFrame(id);
  }, [company, now]);
  const plan = now ? planStaffEveryDesk(company) : late?.plan ?? null; // the last quote stands in until the new one lands
  const stale = !now && late?.for !== company;
  if (!plan) return <button type="button" className="v4-buy bk-staff-all" data-staff-every-desk disabled>Staff every desk<small>Counting desks…</small></button>;
  const { posted, hires } = plan;
  const short = hires.target > hires.n;
  const nothing = !posted && !hires.n;
  const reason = nothing ? (hires.openDesks ? (hires.target ? 'Not enough gold for a hire' : 'Nothing to do') : 'Every desk is filled') : null;
  const parts = [posted ? `post ${posted} idle` : '', hires.n ? `hire ${hires.n}${short ? ` of ${hires.target}` : ''} · ${abbreviate(hires.gold)} gold` : ''].filter(Boolean).join(' · ');
  return <button type="button" className="v4-buy bk-staff-all" data-staff-every-desk disabled={stale || !!reason || !!company.raid && company.raid.stage === 'battle'} onClick={() => {
    act(c => staffEveryDesk(c).company, 'coin');
    onNotice(`Staffed: ${posted} posted, ${hires.n} hired for ${abbreviate(hires.gold)} gold.${short ? ` ${hires.target - hires.n} desks still open: not enough gold.` : ''}`);
  }}>Staff every desk<small>{reason ?? parts}</small></button>;
}

/** The idle count line (a leaf module, so the Temp Agency chip needn't load this one); re-exported for older imports. */
export { idleLine } from './staffingLines';

/**
 * v0.7.2 Staffing plan (Tommy: "a better system for filling rooms with monsters we own"): every dungeon's desks, the
 * break room, and one tap to post the strongest idle monsters at the most important open desks (frontier first, Dungeon
 * Heart first). Optional rebalance moves minion-room monsters from cleared, supervised dungeons to the frontier.
 */
/**
 * v1.0 S3 (the six-buildings plan: "inside a building, its jobs are sections on one scrolling page, never drawers"):
 * in `inline` mode a body expands in place under its section's toggle instead of opening a drawer.
 */
function Panel({ inline, open, onClose, title, children }: { inline: boolean; open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!inline) return <Drawer open={open} onClose={onClose} title={title} wide>{children}</Drawer>;
  return open ? <div className="mx-body" data-inline-panel={title}>{children}</div> : null;
}
/** The inline section toggle: the section's title, its one-line state, and whether it is open. */
function Toggle({ title, line, open, onToggle, data }: { title: string; line: string; open: boolean; onToggle: () => void; data: string }) {
  return <button type="button" className="mx-toggle ds-press" aria-expanded={open} data-mx-toggle={data} onClick={onToggle}>
    <span><b>{title}</b><small>{line}</small></span><span className="mx-chev" aria-hidden="true">{open ? '−' : '+'}</span></button>;
}

export function StaffingPlan({ company, act, variant = 'chip', initialOpen = false, initialRebalance = false, open: openProp, onClose }: { company: CompanyState; act: Act; variant?: 'chip' | 'button' | 'none' | 'inline'; initialOpen?: boolean; initialRebalance?: boolean;
  /** Package B prototype 02: opened from the Crew actions menu (variant "none" draws no button of its own). */ open?: boolean; onClose?: () => void }) {
  const [openState, setOpenState] = useState(initialOpen);
  const open = openProp ?? openState;
  const setOpen = (v: boolean) => { if (openProp === undefined) setOpenState(v); else if (!v) onClose?.(); };
  const [rebalance, setRebalance] = useState(initialRebalance);
  const [note, setNote] = useState<string | null>(null);
  const [arrange, setArrange] = useState(false); // the drag-and-drop board (Package A prototype 04)
  useEffect(() => { if (open) staffBoard.fetch().catch(() => { /* retried when Arrange opens */ }); }, [open]); // fetch while the plan is read
  const idle = useMemo(() => idleMonsters(company), [company]);
  // v0.9.2 R-005: the plan and every monster's power are only needed in the open drawer (on a late-game roster they
  // cost ~100 ms at 4× throttle on every Home and Crew render).
  const plan = useMemo((): StaffResult => (open ? staffAll(company, { rebalance }) : { company, moves: [], leftovers: [] }), [company, rebalance, open]);
  const power = useMemo(() => (open ? new Map(company.monsters.map(m => [m.uid, monsterPower(company, m)])) : new Map<string, number>()), [company, open]);
  const byUid = new Map(company.monsters.map(m => [m.uid, m]));
  const dungeons = [...company.dungeons].reverse();
  const openDesks = dungeons.reduce((t, d) => t + deskCount(d, company) - stationedIn(d).length, 0);
  const fighting = (n: number) => company.raid?.dungeon === n && company.raid.stage === 'battle';
  const frontier = company.dungeons.at(-1)!;
  // After filling: desks still empty (no monster, no temp) can go to the Temp Agency.
  const tempable = dungeons.filter(d => emptyDesks(d, company) > 0 && company.raid?.dungeon !== d.n);
  const fill = (only?: number) => {
    const preview = staffAll(company, { rebalance: only === undefined && rebalance, only });
    act(c => staffAll(c, { rebalance: only === undefined && rebalance, only }).company, 'tap');
    const left = preview.leftovers.length;
    setNote(`Posted ${preview.moves.length} monster${preview.moves.length === 1 ? '' : 's'}.${left ? ` ${left} still in the break room: every desk is taken.` : ''}`);
  };
  const summary = idle.length ? `${idle.length} idle · ${openDesks} open desk${openDesks === 1 ? '' : 's'}` : openDesks ? `${openDesks} open desk${openDesks === 1 ? '' : 's'}` : 'Every desk staffed';
  return <>
    {variant === 'inline' ? <div className="mx-togglerow"><Toggle title="Staffing plan" line={summary} open={open} data="staffing" onToggle={() => { setNote(null); setOpen(!open); }} />
      {/* v1.0 S3 (nav depth: Town → Mixer → Arrange, 2 taps): the board straight from the section's row */}
      {!(open && arrange) && <button type="button" className="v4-secondary mx-arrange" data-arrange-quick onClick={() => { setNote(null); setOpen(true); setArrange(true); }}>Arrange</button>}</div>
      : variant === 'none' ? null : variant === 'chip'
      ? <button type="button" className="v72-staff-chip" data-staffing-chip onClick={() => { setNote(null); setOpen(true); }}><span className="v6-label">Staffing plan</span><b>{summary}</b></button>
      : <button type="button" className="v4-secondary v72-tool" data-staffing-open onClick={() => { setNote(null); setOpen(true); }}>Staffing plan <small>{summary}</small></button>}
    <Panel inline={variant === 'inline'} open={open} onClose={() => setOpen(false)} title="Staffing plan">
      <p className="v4-muted">Posts the strongest monsters from the break room at the most important open desks: the newest dungeon first, its Dungeon Heart first, then the mid and mini boss rooms, then the minion rooms along the route.</p>
      {ECON.liteR6 && <StaffEveryDesk company={company} act={act} onNotice={m => setNote(m)} />}
      {variant === 'inline'
        ? <button type="button" className="v4-secondary v72-tool" data-arrange-open aria-expanded={arrange} onClick={() => setArrange(!arrange)}>{arrange ? 'Close the board' : 'Arrange posts by drag'}<small>{arrange ? 'The board stays as you left it' : 'Drag monsters onto posts, swap guards, bench them'}</small></button>
        : <button type="button" className="v4-secondary v72-tool" data-arrange-open onClick={() => setArrange(true)}>Arrange posts by drag<small>Drag monsters onto posts, swap guards, bench them</small></button>}
      {variant === 'inline' && arrange ? <Suspense fallback={<p className="v4-muted" role="status">Opening the board…</p>}><staffBoard.Component company={company} act={act} /></Suspense> : <>{/* v1.0 S3: inline, the board takes the plan's place under its button */}
      <section className="v72-dungeons" aria-label="Dungeons">
        {dungeons.map(d => {
          const total = deskCount(d, company), filled = stationedIn(d).length, temps = tempCount(d, company);
          const canFill = idle.length > 0 && filled < total && !fighting(d.n);
          return <div key={d.n} className={`v72-dungeon ${filled >= total ? 'full' : ''}`} data-plan-dungeon={d.n}>
            <span className="v5-dungeon-num">#{d.n}</span>
            <span><b>{dname(company, d.n)}</b><small>{filled}/{total} desks{temps ? ` · ${temps} temp${temps === 1 ? '' : 's'}` : ''}{d.n === frontier.n ? ' · frontier' : d.cleared ? (d.manager ? ' · cleared, supervised' : ' · cleared') : ''}{fighting(d.n) ? ' · fight on' : ''}</small>
              <i className="v72-meter" aria-hidden="true"><i style={{ width: `${total ? (filled / total) * 100 : 0}%` }} /></i></span>
            <button type="button" className="v4-secondary" disabled={!canFill} onClick={() => fill(d.n)}>{filled >= total ? 'Full' : 'Fill this dungeon'}<WhyNot reason={fillDungeonReason(idle.length, filled, total, fighting(d.n))} /></button>
          </div>;
        })}
      </section>
      <h4 className="v6-label">Break room · {idle.length} idle</h4>
      {idle.length
        ? <div className="v72-idle">{idle.slice(0, 12).map(m => <span key={m.uid} className={`v72-idle-card ${rarityFrameClass(m)}`}><Portrait m={m} /><small>{nameOf(m)}<br />{abbreviate(power.get(m.uid) ?? 0)} Power</small></span>)}{idle.length > 12 && <small className="v4-muted">and {idle.length - 12} more</small>}</div>
        : <p className="v4-muted">Nobody idle. Everyone hired is posted somewhere.</p>}
      <label className="v4-toggle v72-rebalance"><input type="checkbox" checked={rebalance} onChange={e => setRebalance(e.target.checked)} disabled={company.raid?.stage === 'battle'} />
        <span>Rebalance to the frontier<small>Also moves minion-room monsters from cleared, supervised dungeons to Dungeon {frontier.n}. Each keeps at least as many monsters as its boss rooms have desks; nobody leaves a dungeon under raid.</small></span></label>
      <h4 className="v6-label">Who goes where · {plan.moves.length}</h4>
      {plan.moves.length
        ? <ol className="v72-moves" data-plan-moves>{plan.moves.slice(0, 30).map(mv => {
            const m = byUid.get(mv.uid)!;
            return <li key={mv.uid}><Portrait m={m} /><span><b>{nameOf(m)}</b> <small>{abbreviate(mv.power)} Power</small><br /><small>{mv.from ? `${postLabel(company, mv.from.n, mv.from.post)} → ` : 'Break room → '}<b>{postLabel(company, mv.n, mv.post)}</b></small></span></li>;
          })}{plan.moves.length > 30 && <li className="v4-muted">and {plan.moves.length - 30} more</li>}</ol>
        : <p className="v4-muted">{idle.length ? 'Every desk is taken. Upgrade minion rooms (a 2nd desk at Lv 15) or merge duplicates in Crew.' : rebalance ? 'Nothing to move: no cleared, supervised dungeon has more staff than its boss-room desks.' : 'Nobody to post. Hire at the Monster Mixer, or turn on Rebalance.'}</p>}
      {note && <p className="v61-note" role="status" data-plan-note>{note}</p>}
      <button type="button" className="v4-primary v72-fill" data-fill-all disabled={!plan.moves.length} onClick={() => fill()}>Fill every empty desk{plan.moves.length ? ` (${plan.moves.length})` : ''}<WhyNot reason={fillAllReason(idle.length, plan.moves.length)} /></button>
      {/* v0.9.2 R-036 (JUN-14): no Temp Agency offer before the Dungeon 3 clear opens it */}{idle.length === 0 && tempable.length > 0 && isEarned(company, 'temp_agency') && <div className="v72-temps">
        <p className="v4-muted v72-temps-note">Desks still empty and nobody left to post. The Temp Agency can cover them (<Term word="Temp">temps</Term> fight at 70% and draw a salary each raid).</p>
        {tempable.slice(0, 3).map(d => <button key={d.n} type="button" className="v4-secondary" onClick={() => act(c => hireTemps(c, d.n), 'tap')}>Temps for D{d.n} · {emptyDesks(d, company)} desk{emptyDesks(d, company) === 1 ? '' : 's'}</button>)}
      </div>}
      </>}
    </Panel>
    {/* the chip and button variants keep the board as one full-screen detail; inline it sits in the plan (above) */}
    <Panel inline={false} open={variant !== 'inline' && open && arrange} onClose={() => setArrange(false)} title="Arrange posts">
      {open && arrange && <Suspense fallback={<p className="v4-muted" role="status">Opening the board…</p>}><staffBoard.Component company={company} act={act} /></Suspense>}
    </Panel>
  </>;
}

/** Package B (docs/proposals/pkg-B §7): "Velvet is stronger" / "Both are stronger" when a donor out-powers the keeper. */
function strongerNote(mg: AutoMerge): string | null {
  const strong = mg.donors.filter((_, i) => (mg.donorPowers?.[i] ?? 0) > (mg.keepPower ?? Infinity));
  return strong.length === 2 ? 'Both who leave are stronger' : strong.length === 1 ? `${nameOf(strong[0]!)} is stronger` : null;
}
const pct = (a: number, b: number) => (a > 0 ? Math.round((b / a - 1) * 100) : 0);
const signed = (n: number) => `${n > 0 ? '+' : ''}${n}%`;

/**
 * v0.7.2 monster auto-merge (Tommy): one button that merges every three-of-a-kind up to epic, after a preview. Package B
 * (docs/proposals/pkg-B §7) puts the cost on top: who leaves, desks that go empty and crew power before and after,
 * then one row per Merger. Pinned monsters and raid defenders are left out; it stops at the first fee gold can't cover.
 */
export function AutoMergeButton({ company, act, onNotice, initialOpen = false, open: openProp, onClose, hideButton = false, inline = false, closedLine, onOpen, order = 'cheap' }: { /** v1.0 S3: 'best' runs the rarest, strongest merges first (the Mixer) */ order?: 'cheap' | 'best'; company: CompanyState; act: Act; onNotice: (message: string) => void; initialOpen?: boolean; /** v1.0 S3: the Monster Mixer's Mergers section (expands in place) */ inline?: boolean; /** the closed toggle's line (the ledger is only worked out while open) */ closedLine?: string; /** controlled and inline: asked to open */ onOpen?: () => void;
  /** Package B prototype 02: opened from the Crew actions menu, with no button of its own (the plan is only worked out while open). */ open?: boolean; onClose?: () => void; hideButton?: boolean }) {
  const [openState, setOpenState] = useState(initialOpen);
  const open = openProp ?? openState;
  const setOpen = (v: boolean) => { if (openProp === undefined) setOpenState(v); else if (!v) onClose?.(); else onOpen?.(); };
  const live = inline ? open : !hideButton || open;
  const ledger = useMemo(() => mergeLedger(live ? company : { ...company, monsters: [] }, { order }), [company, live, order]);
  const preview = ledger, fee = ledger.fees, n = ledger.merges.length;
  const reason = n ? '' : preview.stopped ? `Short of gold: ${preview.stopped}` : 'Nothing to merge: no three of a kind.';
  const why = n ? undefined : `${reason} Pinned monsters, raid defenders and the Item Audit crew are left out.`;
  const vouchers = ledger.vouchersAfter - ledger.vouchersBefore;
  const powerPct = pct(ledger.powerBefore, ledger.powerAfter);
  useEffect(() => { if (hideButton && open && !n) { onNotice(reason); onClose?.(); } }, [hideButton, open, n]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>
    {inline && <Toggle title="Mergers" line={open ? (n ? `${n} merger${n === 1 ? '' : 's'} · ${ledger.leave} leave · ${abbreviate(fee)} gold` : reason) : closedLine ?? 'Three of a kind become one of the next rarity'} open={open} data="mergers" onToggle={() => setOpen(!open)} />}
    {inline && open && !n && <p className="v4-muted" data-merge-none>{why}</p>}
    {!hideButton && !inline && <button type="button" className="v4-secondary v72-tool" data-auto-merge disabled={!n} title={why} aria-label={why ? `Auto-merge. ${why}` : undefined} onClick={() => setOpen(true)}>
      Auto-merge <small>{n ? `${n} merger${n === 1 ? '' : 's'} · ${ledger.leave} leave · ${abbreviate(fee)} gold` : reason}</small></button>}
    <Panel inline={inline} open={open && n > 0} onClose={() => setOpen(false)} title="Auto-merge">
      <p className="v4-muted">Three of one type and rarity become one of the next rarity (up to Epic) with about +15% stats. The strongest of the three stays (name, look, career, gear) and takes the highest level of the three; the other two leave the payroll and their gear goes to the stockroom. Pinned monsters, raid defenders and the Item Audit crew are left out.</p>
      <dl className="bk-ledger" data-merge-ledger>
        <div className="loss"><dt>Payroll</dt><dd>{ledger.staffBefore} → {ledger.staffAfter}<small> · {ledger.leave} leave</small></dd></div>
        <div className={ledger.emptied ? 'loss' : ''}><dt>Desks filled</dt><dd>{ledger.filledBefore} → {ledger.filledAfter}<small> · {ledger.emptied ? `${ledger.emptied} left empty` : 'none empty'}</small></dd></div>
        <div className={powerPct < 0 ? 'loss' : 'gain'}><dt>Crew power</dt><dd>{abbreviate(ledger.powerBefore)} → {abbreviate(ledger.powerAfter)}<small> · {signed(powerPct)}</small></dd></div>
        <div><dt>Next hire</dt><dd><UiIcon name="gold" />{abbreviate(ledger.nextHireBefore)} → {abbreviate(ledger.nextHireAfter)}</dd></div>
        {vouchers > 0 && <div className="gain"><dt>Free-hire vouchers</dt><dd>+{vouchers}<small>{ledger.vouchersAfter} held</small></dd></div>}
      </dl>
      <ol className="v72-merges bk-merges" data-merge-preview>{preview.merges.map((mg, i) => {
        const note = strongerNote(mg), posted = mg.postedDonors ?? 0;
        return <li key={`${mg.keep.uid}:${i}`}>
          <span className="v72-trio"><span className={rarityFrameClass(mg.keep)}><Portrait m={mg.keep} /></span>{mg.donors.map(d => <span key={d.uid} className={`v72-donor ${rarityFrameClass(d)}`}><Portrait m={d} /></span>)}</span>
          <span className="bk-merge-row"><b>{nameOf(mg.keep)} stays <small>Lv {mg.level}</small> <RarityBadge rarity={mg.to} /></b>
            {mg.keepPower !== undefined && <small className="bk-gain">Power {abbreviate(mg.keepPower)} → {abbreviate(mg.resultPower ?? mg.keepPower)}</small>}
            <small className="bk-loss">{mg.donors.map(nameOf).join(' and ')} leave{posted ? ` · ${posted} desk${posted === 1 ? '' : 's'} freed` : ''}</small>
            {note && <small className="bk-warn">{note}</small>}</span>
          <small className="v72-fee"><UiIcon name="gold" />{abbreviate(mg.fee)}</small>
        </li>;
      })}</ol>
      {preview.stopped && <p className="v61-note">Stops here. {preview.stopped}</p>}
      <p className="v72-total"><span>Total fee</span><b><UiIcon name="gold" />{abbreviate(fee)}</b></p>
      <button type="button" className="v4-primary v72-fill" data-merge-confirm onClick={() => {
        act(withReward(c => autoMergeMonsters(c, { order }).company, autoMergerMoment), 'rankup'); // v1 juice R-028: the merge moment
        onNotice(`Auto-merge: ${n} promotion${n === 1 ? '' : 's'} filed for ${abbreviate(fee)} gold. ${ledger.leave} left the payroll.`);
        setOpen(false);
      }}>Confirm · {n} merger{n === 1 ? '' : 's'}<small>{ledger.leave} leave · {ledger.emptied ? `${ledger.emptied} desk${ledger.emptied === 1 ? '' : 's'} go empty` : 'no desk goes empty'} · {abbreviate(fee)} gold</small></button>
    </Panel>
  </>;
}
