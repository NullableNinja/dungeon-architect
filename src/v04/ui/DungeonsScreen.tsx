import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { monsterText } from '../engine/content';
import { themeText, trapText } from '../engine/content05';
import { addTrapCost, bossSlots, dungeonName, managerCost, partiesToClear, upgradeCost, roomSlots } from '../engine/data05';
import { addTrap, capacity, claimIncome, dungeonOf, hireManager, pendingIncome, postOf, station, stationedIn, trapCount, upgradeTile, type DungeonState, type Post } from '../engine/dungeon';
import { addXp, exitVouchers } from '../engine/actions';
import { abbreviate } from '../engine/format';
import { claimableCount, localDateKey } from '../engine/daily';
import { dismissOutcome, startRaid } from '../engine/raid';
import { monsterStats } from '../engine/stats';
import { TRAP_IDS, type BossGate, type TrapId } from '../engine/types';
import { reviewRaids } from '../engine/data05';
import { EXIT_INTERVIEW } from '../engine/data07'; // v0.8 recruiting D2
import { GearIcon, UiIcon } from './art';
import { BoardTileIcon, MonsterSprite, TrapIcon, companyMapUrl } from './art05';
import type { Act } from './act';
import { RaidView, type Autopilot } from './RaidView';
import { Drawer, Ledger, Sheet, Stamp, useAnyDrawerOpen } from './paper';
import { isUnlocked } from '../engine/unlocks'; // v0.8 rollout
import { directorName } from '../engine/directors';
import { Coach } from './help/Coach';
import { CalmContext } from './help/calm'; // v0.8 WP-04
import { HomeScreen } from './HomeScreen';
import { StaffCameo } from './StaffCameo';
import { GetStronger } from './Threat08'; // v0.8 WP-08
import { roomName } from '../engine/content07'; // v0.8 WP-10
import { autoContinuePrep, relocateSource, relocateTeam } from '../engine/staffing'; // v0.8 WP-09/WP-10
import { LootCeremony } from './LootCeremony'; // art wire: loot ceremony fx
import { directorLine } from '../engine/text07'; // art wire: directors.json lines
import { GrandOpening, SoClose, StatementStinger, YourCalls, outcomeKey } from './juice/StatementJuice'; // v1 juice (docs/43 W3)
import { NemesisStatement, directiveRow } from './special/Special'; // v1.0 docs/50
import { FirstLossPointer, HandPlayInvite } from './guide/Cues'; // v1.0 W4 R-007
import { AUTO_LOSS_PAUSE, LossPause } from './ux2/LossPause'; // v1.0 UX pass 2 (Readiness #2)
import { StopCue, stopReason } from './ux2/StopCue'; // v1.0 UX pass 2 (#15)
import { Term } from './help/Help'; // v1.0 W4 R-046
import { markSeen } from './help/seen'; // v1.0 UX pass 2 (#5)
import { announce, quietFor, setAnnounceQuiet } from './a11y/announce'; // v1.0 W5 R-087
import { DailyBriefingPanel } from './DailyBriefing';
import './draft-recruit-loop.css';


const GATE_NAME: Record<BossGate, string> = { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart (final boss)' };
const name = (d: DungeonState) => dungeonName(d.n, themeText(d.theme).name);

export function DungeonsScreen({ company, act, speed, onSpeed, autopilot = 'off', onAutopilot = () => {}, showRaid = true, onRaidOpen = () => {}, onOpenHire, onClockOut, shiftStart = null }: { company: CompanyState; act: Act; speed: number; onSpeed: (s: number) => void; autopilot?: Autopilot; onAutopilot?: (a: Autopilot) => void; showRaid?: boolean; onRaidOpen?: (open: boolean) => void; onOpenHire?: () => void;
  /** v1.0 UX pass 2 (readiness #15): Clock out, and when this shift started (the stop cue) */ onClockOut?: () => void; shiftStart?: number | null }) {
  const [focus, setFocus] = useState<number | undefined>(undefined);
  // v0.8 WP-04: explainers know the autopilot and whether a raid is on screen (calm moments only).
  const shell = useContext(CalmContext); // v0.9.2 R-023: the app shell's sheets (away sheet, Settings) still count
  // v1.0 W5 R-087: raid news is silent under Auto-continue at 4× (the raid and its statements play themselves)
  useEffect(() => { setAnnounceQuiet(quietFor(autopilot, speed)); }, [autopilot, speed]);
  useEffect(() => () => setAnnounceQuiet(false), []);
  const calm = { autopilot, raidOnScreen: !!(company.raid && showRaid) || !!company.lastOutcome, overlay: shell.overlay };
  return <CalmContext.Provider value={calm}>{dungeonsBody()}</CalmContext.Provider>;
  function dungeonsBody() {
  if (company.raid && showRaid) return <RaidView company={company} act={act} speed={speed} onSpeed={onSpeed} autopilot={autopilot} onAutopilot={onAutopilot} onHQ={() => onRaidOpen(false)} />;
  if (company.lastOutcome) return <Outcome company={company} act={act} autopilot={autopilot} onAutopilot={onAutopilot} openStations={n => { act(dismissOutcome); setFocus(n); }} onOpenHire={onOpenHire} onClockOut={onClockOut} shiftStart={shiftStart} />;
  return <HomeScreen company={company} act={act} focus={focus} onFocus={setFocus} />;
  } // end v0.8 WP-04
}

function useNow(ms = 5000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), ms); return () => window.clearInterval(t); }, [ms]);
  return now;
}

function postLabel(company: CompanyState, uid: string): string {
  const at = postOf(company, uid);
  if (!at) return 'Break room';
  const d = dungeonOf(company, at.n);
  return `${name(d)} · ${at.post.kind === 'boss' ? GATE_NAME[at.post.gate].split(' (')[0] : roomName(d, at.post.tile)}`; // v0.8 WP-10
}

/**
 * Auto-continue pauses after this many losses in a row, so an unattended company doesn't bleed gold and items to thieves.
 * v1.0 UX pass 2 (docs/43 decision "Readiness #2"): 3 → 2, with the hand-play invite, why we lost and the one fix.
 */
export const AUTO_LOSS_LIMIT = AUTO_LOSS_PAUSE;
let lossStreak = 0;
/** Count consecutive losses as outcomes are shown (exported for tests). */
export function noteOutcome(won: boolean, key: string, seen: Set<string> = noted): number {
  if (seen.has(key)) return lossStreak;
  seen.add(key);
  lossStreak = won ? 0 : lossStreak + 1;
  return lossStreak;
}
const noted = new Set<string>();

function Outcome({ company, act, openStations, autopilot, onAutopilot, onOpenHire, onClockOut, shiftStart = null }: { company: CompanyState; act: Act; openStations: (n: number) => void; autopilot: Autopilot; onAutopilot: (a: Autopilot) => void; onOpenHire?: () => void; onClockOut?: () => void; shiftStart?: number | null }) {
  const o = company.lastOutcome!;
  const d = dungeonOf(company, o.dungeon);
  const nextN = o.newDungeon ?? o.dungeon;
  // v0.8 WP-09: under Auto-continue the next raid starts after the free-hire and fill-the-desks step, so judge "staffed" after it.
  const nextStaffed = stationedIn(dungeonOf(autopilot === 'continue' ? autoContinuePrep(company, nextN) : company, nextN)).length > 0;
  const relocateFrom = relocateSource(company, nextN); // v0.8 WP-10
  const counted = noteOutcome(o.won, `${o.dungeon}:${o.raidNo ?? ''}:${company.counters.raids}`);
  const streak = o.won ? 0 : company.lossStreak ?? counted; // v0.9.2 R-071: the saved streak (survives a reload); older saves count on screen
  const tooManyLosses = streak >= AUTO_LOSS_LIMIT;
  // Tommy's bug (v0.9): a raid the player left by hand is a stop signal; Auto-continue must not start the next one.
  const leftByHand = !!o.abandoned;
  const drawerOpen = useAnyDrawerOpen();
  const [panel, setPanel] = useState<'details' | 'briefing' | null>(null);
  const today = localDateKey(new Date());
  const readyBriefing = isUnlocked(company, 'daily_briefing') && company.daily?.date === today ? claimableCount(company) : 0;
  const voucher = !!o.exitVoucher && exitVouchers(company) > 0;
  // v1.0 UX pass 2 (readiness #15): Clock out on this statement holds the countdown (Auto-continue stays on for next time).
  const [clocked, setClocked] = useState(false);
  const stop = useMemo(() => stopReason(company, o, shiftStart, Date.now(), outcomeKey(company, o)), [o, shiftStart]); // eslint-disable-line react-hooks/exhaustive-deps
  const clockOut = onClockOut ? () => { setClocked(true); onClockOut(); } : undefined;
  // Auto-continue keeps the company working: the next raid opens by itself (a new, unstaffed dungeon stops it).
  const gateOpen = autopilot === 'continue' && nextStaffed && !tooManyLosses && !leftByHand && !clocked;
  const [countdown, setCountdown] = useState(gateOpen ? 4 : 0);
  // v0.9.2 R-021 (REX-02): the countdown re-arms when the gate opens on this statement (Relocate team staffs the new
  // dungeon), instead of waiting forever with no note.
  const wasOpen = useRef(gateOpen);
  useEffect(() => { if (gateOpen && !wasOpen.current) setCountdown(4); wasOpen.current = gateOpen; }, [gateOpen]);
  useEffect(() => {
    if (autopilot !== 'continue' || !nextStaffed || tooManyLosses || leftByHand || clocked) { setCountdown(0); return; }
    if (countdown <= 0 || drawerOpen || panel !== null) return; // UI review: never launch a raid over an open drawer
    const t = window.setTimeout(() => { if (countdown === 1) act(c => (c.lastOutcome ? startRaid(autoContinuePrep(dismissOutcome(c), nextN), nextN) : c), 'card'); /* v0.8 WP-09: free hires and empty desks first */ setCountdown(countdown - 1); }, 1000);
    return () => window.clearTimeout(t);
  }, [autopilot, countdown, nextStaffed, nextN, act, tooManyLosses, drawerOpen, panel, leftByHand, clocked]);
  const bones = (o as { bones?: number }).bones ?? 0, gems = (o as { gems?: number }).gems ?? 0;
  const netGold = o.gold + (o.voucherGold ?? 0) - o.stolenGold - (o.franchiseFee ?? 0);
  const quick = [
    ...(o.won || netGold !== 0 ? [{ label: 'Net gold', value: netGold < 0 ? `−${abbreviate(-netGold)}` : netGold ? `+${abbreviate(netGold)}` : '0', loss: netGold < 0 }] : []),
    ...(o.souls ? [{ label: 'Souls', value: `+${abbreviate(o.souls)}` }] : []),
    ...(gems ? [{ label: 'Gems', value: `+${abbreviate(gems)}` }] : []),
    ...(bones ? [{ label: 'Bones', value: `+${abbreviate(bones)}` }] : []),
    ...(o.items.length ? [{ label: 'Gear', value: `+${o.items.length}` }] : []),
  ];
  // v1.0 W5 R-087: the result, once per statement (it must not be dropped by the rate limit)
  useEffect(() => { announce(`${o.won ? 'Raid repelled' : o.abandoned ? 'Raid abandoned' : 'Raid lost: the heroes got away'}. ${o.partyName}. ${o.won ? `+${abbreviate(o.gold)} gold` : ''}`, { priority: 2 }); }, [o]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (countdown === 4) announce('Auto-continue: next raid in 4 seconds.', { priority: 0 }); }, [countdown]);
  const rows = [
    ...(o.won ? [{ label: 'Raid pot, loot sack & hero purses', value: `+${abbreviate(o.gold)} gold`, tone: 'gain' as const }] : o.gold > 0 ? [{ label: 'Consolation (heroes downed)', value: `+${abbreviate(o.gold)} gold`, tone: 'gain' as const }] : []),
    ...(o.stolenGold ? [{ label: <Term word="Theft" />, value: `−${abbreviate(o.stolenGold)} gold`, tone: 'loss' as const }] : []),
    ...(o.stolenItem ? [{ label: 'Treasure stolen', value: `${o.stolenItem.rarity} item`, tone: 'loss' as const }] : []),
    ...(o.souls ? [{ label: 'Souls collected', value: `+${abbreviate(o.souls)}`, tone: 'gain' as const }] : []),
    ...(bones ? [{ label: <><Term word="Bones" /> (board actions)</>, value: `+${abbreviate(bones)}`, tone: 'gain' as const }] : []),
    ...(gems ? [{ label: 'Gems', value: `+${gems}`, tone: 'gain' as const }] : []),
    { label: 'Staff training (XP)', value: `+${abbreviate(o.xp)}` },
    ...(o.items.length ? [{ label: 'Assets acquired', value: `${o.items.length} item${o.items.length === 1 ? '' : 's'}` }] : []),
    ...(o.milestoneCrate ? [{ label: `Milestone crate (raid ${o.milestoneCrate.raids} here)`, value: `Supply Crate: ${o.milestoneCrate.items} item${o.milestoneCrate.items === 1 ? '' : 's'}`, tone: 'gain' as const }] : []), // v0.10.3 (docs/44 §5)
    ...(o.director && isUnlocked(company, 'directors') /* v0.8 rollout: Lords join quietly until the Board opens */ ? [{ label: o.director.joined ? 'Joined the Board of Directors' : 'Director tenure', value: o.director.joined ? directorName(o.director.id) : `${directorName(o.director.id)} · tenure ${o.director.tenure}`, tone: 'gain' as const }] : []),
    ...(o.temps ? [{ label: `Temp payroll (${o.temps} temp${o.temps === 1 ? '' : 's'})`, value: `−${abbreviate(o.salary ?? 0)}`, tone: 'loss' as const }] : []),
    ...(o.issued ? [{ label: 'Issued to crew (auto-equip)', value: `${o.issued} change${o.issued === 1 ? '' : 's'}` }] : []),
    ...(o.exitVoucher ? [{ label: 'Exit Interview voucher', value: `${o.exitVoucher}/${EXIT_INTERVIEW.cap}`, tone: 'gain' as const }] : []), // v0.8 recruiting D2
    ...(o.voucherGold ? [{ label: `Exit Interview (vouchers full at ${EXIT_INTERVIEW.cap}): paid as a hire`, value: `+${abbreviate(o.voucherGold)}`, tone: 'gain' as const }] : []), // v1.0 readiness #12
    ...(o.franchiseFee ? [{ label: 'Franchise fee', value: `−${abbreviate(o.franchiseFee)} gold`, tone: 'loss' as const }] : []),
    ...(directiveRow(o) ? [directiveRow(o)!] : []), // v1.0 R-061: the Board Meeting directive this raid ran under
  ];
  // v0.9.2 R-022 (REX-07): why Auto-continue stopped, in one sticky banner at the top of the statement (it used to sit
  // below the fold, under the ledger and the cameos, so the stop looked like a stall).
  const paused: { key: string; text: string } | null = autopilot !== 'continue' ? null
    : leftByHand ? { key: 'left', text: 'you left the raid. Start the next one when you\u2019re ready and Auto-continue picks up from there.' }
    : tooManyLosses ? null /* v1.0 UX pass 2: the LossPause card below says why, the one fix and invites hand play */
    : !nextStaffed ? { key: 'staff', text: `staff the new dungeon first${relocateFrom !== null ? ' (one tap: Relocate team)' : ''}.` }
    : null;
  return <div className={`v4-screen v5-outcome draft-outcome ${o.won ? 'won' : 'lost'}`}>
    {paused && <p className="v92-auto-banner" role="status" data-auto-paused={paused.key}><b>Auto-continue paused:</b> {paused.text}</p>}
    {countdown > 0 && <p className="v5-autonext v92-auto-banner">Auto-continue: next raid in {countdown}… <button type="button" className="v4-secondary" onClick={() => onAutopilot('path')}>Stop</button></p>}
    {clocked && <p className="v92-auto-banner ux2-clocked" role="status">Clocked out. Your shift report waits for you next time.{autopilot === 'continue' ? ' Auto-continue picks up when you start the next raid.' : ''}</p>}
    <Sheet kind="statement" title="Quarterly Statement" level={2} className="draft-outcome-summary" meta={[['Account', name(d)], ['Re', o.partyName]]}
      stamp={<Stamp text={o.won ? 'Approved' : o.abandoned ? 'Void' : 'Written off'} tone={o.won ? 'approved' : 'void'} />}>
      <p className="v6-outcome-headline">{o.won ? 'Raid repelled.' : o.abandoned ? 'Raid abandoned.' : 'The heroes got away with it.'}</p>
      {quick.length > 0 && <dl className="draft-outcome-rewards" aria-label="Raid rewards">
        {quick.map(({ label, value, loss }) => <div key={label} data-loss={loss || undefined}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>}
      {voucher && <div className="v8-exit-interview draft-outcome-voucher" data-exit-voucher={o.exitVoucher}>
        {onOpenHire ? <>
          <div><b>Free hire earned</b><small>Exit Interview voucher · {exitVouchers(company)}/{EXIT_INTERVIEW.cap} held</small></div>
          <button type="button" className="v4-primary" aria-label="Use voucher in Hire" onClick={() => {
            if (autopilot === 'continue') onAutopilot('path');
            onOpenHire();
          }}>Use voucher</button>
        </> : <div><b>Exit Interview:</b> one of the heroes wants a job. Voucher for a free hire ({exitVouchers(company)}/{EXIT_INTERVIEW.cap}). <small>Use the <Term word="Voucher">voucher</Term> in Hire.</small></div>}
      </div>}
      {/* v1 juice R-015 */}<SoClose company={company} o={o} hideWhy={autopilot !== 'off' && tooManyLosses && nextStaffed} />
      <NemesisStatement company={company} o={o} />{/* v1.0 docs/50: "Nemesis defeated", or they got away */}
      {o.cleared && <p className="v4-unlock">Dungeon cleared. {o.newDungeon ? `${name(dungeonOf(company, o.newDungeon))} is now open, and ` : ''}you can hire a supervisor to run {name(d)} for passive income.</p>}
      <div className="draft-outcome-links">
        {readyBriefing > 0 && <button type="button" className="v4-secondary" onClick={() => setPanel('briefing')}>Daily rewards ({readyBriefing})</button>}
        <button type="button" className="v4-secondary" onClick={() => setPanel('details')}>View raid details</button>
      </div>
    </Sheet>
    <Drawer open={panel === 'details'} onClose={() => setPanel(null)} title="Raid details">
      <div className="draft-outcome-detail">
        <YourCalls company={company} o={o} />
        <blockquote>“{o.line}”</blockquote>
        <LootCeremony won={o.won} abandoned={!!o.abandoned} gold={o.gold} souls={o.souls ?? 0} items={o.items.length} stolen={!!o.stolenGold || !!o.stolenItem} />
        <Ledger rows={rows} />
        {o.director && isUnlocked(company, 'directors') && (() => { const line = directorLine(o.director.id, o.director.joined ? 'join' : 'tenure', `${o.dungeon}:${o.raidNo ?? ''}`); return line ? <blockquote className="v8-director-line">{directorName(o.director.id)}: “{line}”</blockquote> : null; })()}
        {o.items.length > 0 && <div className="v5-loot-pour" role="img" aria-label="Gear acquired">{o.items.map((it, i) => <span key={i} style={{ animationDelay: `${i * 110}ms` }}><GearIcon defId={it.defId} rarity={it.rarity} /></span>)}</div>}
      </div>
    </Drawer>
    <Drawer open={panel === 'briefing'} onClose={() => setPanel(null)} title="Daily Shift Briefing">
      <DailyBriefingPanel company={company} act={act} today={today} />
      <button type="button" className="v4-secondary" onClick={() => setPanel(null)}>Back to statement</button>
    </Drawer>
    {autopilot !== 'off' && !o.won && !o.abandoned && tooManyLosses && nextStaffed && <LossPause company={company} o={o} streak={streak} act={act}
      onHand={() => { onAutopilot('off'); act(c => (c.lastOutcome ? startRaid(dismissOutcome(c), nextN) : c), 'card'); }} />}
    {autopilot !== 'off' && o.newDungeon && nextStaffed && <HandPlayInvite line="Next up: a brand-new floor plan. Play its first raid by hand to learn where the traps and forks are."
      action="Play the next raid by hand" onHand={() => onAutopilot('off')} />}
    {/* v1.0 UX pass 2 (readiness #15): a good place to stop (after a clear, or 20 minutes in); never a pause by itself */}
    {stop && clockOut && !clocked && (countdown > 0 ? <StopCue compact reason={stop} onClockOut={clockOut} /> : <StopCue reason={stop} onClockOut={clockOut} supervisors={company.dungeons.some(x => !!x.manager)} />)}
    <FirstLossPointer company={company} onBack={() => openStations(o.dungeon)} />
    {o.won && o.items.length > 0 && <StaffCameo roles={['appraiser']} staffKey="appraiser" line={`${o.items.length} piece${o.items.length === 1 ? '' : 's'} of gear logged into the vault.`} className="compact" />}
    {!o.won && !o.abandoned && <StaffCameo roles={['security']} staffKey={`stations#${company.seed}:${o.dungeon}:${o.raidNo}:${company.counters.raids}` /* v1.0 W7 (DANA-05): a new line per loss */} fallbackLine="In my defence, they had a very convincing clipboard." className="compact" />}
    {/* v0.8 WP-08 */}{!o.won && <GetStronger company={company} act={act} n={o.dungeon} />}
    <Coach company={company} act={act} />
    {/* v1 juice R-008: the stingers, and the Grand Opening on a clear */}<StatementStinger company={company} o={o} /><GrandOpening company={company} o={o} autopilot={autopilot} onFiled={() => act(c => markSeen(c, 'managers'))} />
    <div className="v5-outcome-actions draft-outcome-actions">
      <button type="button" className="v4-secondary" onClick={() => act(dismissOutcome, 'tap')}>Back to the dungeon</button>
      {nextStaffed
        ? <button type="button" className="v4-primary" onClick={() => act(c => startRaid(dismissOutcome(c), nextN), 'card')}>{o.newDungeon ? 'Next dungeon' : 'Next raid'}</button>
        : relocateFrom !== null
          ? <button type="button" className="v4-primary" data-relocate={relocateFrom} onClick={() => act(c => relocateTeam(c, relocateFrom, nextN, Date.now()), 'level')}>Relocate team from {name(dungeonOf(company, relocateFrom))}</button>
          : <button type="button" className="v4-primary" onClick={() => openStations(nextN)}>Staff the new dungeon</button>}
    </div>
  </div>;
}
