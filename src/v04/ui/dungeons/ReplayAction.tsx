/**
 * S6 (lead-routed, 2026-12-27; Tommy couldn't find Replay): a cleared dungeon's page leads with one big cream button,
 * "Replay the Basement · ~N gold a raid", above the chips, never off-screen in the chip row. It is always there on a
 * cleared dungeon (the lead's ruling):
 *  - nobody posted: "Replay · post a crew first", which opens that dungeon's staffing;
 *  - a raid in progress elsewhere: a small choice, "Resume the D2 raid" or "Leave the D2 raid and replay …". Leaving is
 *    the engine's abandonRaid (never mid-fight), and the sheet says what that costs in the raid screen's own words
 *    (leavePreview: what the party carries out; no consolation pay; counts as a loss).
 * Presentation only: every action is the engine's startRaid / abandonRaid.
 */
import { useMemo, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { stationedIn, type DungeonState } from '../../engine/dungeon';
import { abbreviate } from '../../engine/format';
import { abandonRaid, dismissOutcome, leavePreview, startRaid } from '../../engine/raid';
import type { Act } from '../act';
import { KitButton } from '../kit';
import { Drawer } from '../paper';
import { play } from '../sound';

export type ReplayMode = 'go' | 'crew' | 'elsewhere';

const nameOf = (c: CompanyState, n: number) => { const d = c.dungeons.find(x => x.n === n); return d ? dungeonName(d.n, themeText(d.theme).name) : `Dungeon ${n}`; };

/** What the button does for this cleared dungeon right now. */
export function replayMode(c: CompanyState, d: DungeonState): ReplayMode {
  if (stationedIn(d).length === 0) return 'crew';
  if (c.raid && c.raid.dungeon !== d.n) return 'elsewhere';
  return 'go';
}

/** The prize pot a replay of `n` would put up (its party's pot; the statement adds the sack and purses), or null. */
export function replayPot(c: CompanyState, n: number): number | null {
  try { const free: CompanyState = { ...c, raid: null, lastOutcome: null }; return startRaid(free, n).raid?.pot ?? null; } catch { return null; }
}

/** Leave the raid in progress and start a replay of `n` (the raid screen's Leave, then a replay). */
export const leaveAndReplay = (n: number) => (c: CompanyState): CompanyState => startRaid(dismissOutcome(abandonRaid(c)), n);

export function ReplayAction({ company: c, act, d, onStaff, onResume }: {
  company: CompanyState; act: Act; d: DungeonState;
  /** Open this dungeon's staffing (the board's crew tray). */ onStaff: () => void;
  /** Reopen the raid in progress (Defend's Resume). */ onResume: () => void;
}) {
  const [choosing, setChoosing] = useState(false);
  const mode = replayMode(c, d);
  const here = nameOf(c, d.n);
  const pot = useMemo(() => (mode === 'crew' ? null : replayPot(c, d.n)), [c, d.n, mode]);
  const sub = mode === 'crew' ? here : pot ? `~${abbreviate(pot)} gold a raid` : 'Raid it again';
  const tap = () => {
    play('tap');
    if (mode === 'crew') onStaff();
    else if (mode === 'elsewhere') setChoosing(true);
    else act(x => startRaid(x, d.n), 'card');
  };
  return <>
    <KitButton variant="secondary" wide className="dr-replay" sub={sub} onClick={tap} data-replay={mode} data-dungeon={d.n}
      aria-label={mode === 'crew' ? `Replay ${here}: post a crew first` : `Replay ${here}${pot ? `, about ${abbreviate(pot)} gold a raid` : ''}`}>
      {mode === 'crew' ? `Replay · post a crew first` : `Replay ${here}`}
    </KitButton>
    {choosing && c.raid && <ReplayChoice company={c} n={d.n} onResume={() => { setChoosing(false); onResume(); }}
      onLeave={() => { setChoosing(false); act(leaveAndReplay(d.n), 'card'); }} onClose={() => setChoosing(false)} />}
  </>;
}

/** A raid is on elsewhere: finish it, or leave it (with what that costs) and replay this dungeon. */
export function ReplayChoice({ company: c, n, onResume, onLeave, onClose }: { company: CompanyState; n: number; onResume: () => void; onLeave: () => void; onClose: () => void }) {
  const r = c.raid!;
  const there = `D${r.dungeon}`, here = nameOf(c, n);
  const midFight = r.stage === 'battle';
  const { gold, item } = leavePreview(c);
  const carried = [...(gold > 0 ? [`${abbreviate(gold)} gold`] : []), ...(item ? ['one item'] : [])];
  return <Drawer open onClose={onClose} title={`A raid is on at ${there}`}>
    <div className="dr-choice" data-replay-choice>
      <KitButton variant="primary" wide onClick={onResume} data-replay-resume>{`Resume the ${there} raid`}</KitButton>
      <KitButton variant="outline" wide onClick={onLeave} data-replay-leave reason={midFight ? 'You cannot leave in the middle of a fight.' : undefined}>
        {`Leave the ${there} raid and replay ${here}`}</KitButton>
      <p className="dr-cost" data-replay-cost>{midFight ? 'Finish the fight first: you cannot leave in the middle of one.'
        : `Leaving counts as a loss. The party leaves with ${carried.length ? carried.join(' and ') : 'nothing of yours'}, and there is no consolation pay.`}</p>
    </div>
  </Drawer>;
}
