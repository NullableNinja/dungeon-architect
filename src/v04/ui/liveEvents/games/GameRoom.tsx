/**
 * Live events, stream E3b: the week's rotation game wired to the company (the events hub opens this). It picks the
 * game from the headline (`currentGame`), or the Vending Machine between events and in Shred Week, and hands the
 * screen an `onPlay` that runs `playGame` through `act`. The outcome the screen animates is the one the engine paid:
 * `playGame` is pure, so the result computed here and the one `act` applies are the same.
 */
import { Suspense, useRef, type ComponentType } from 'react';
import type { CompanyState } from '../../../engine/company';
import { frontierWinGold } from '../../../engine/liveEvents';
import { casualFridayHoursLeft, casualFridayOn, casualRainCheckOpen, currentGame, gameCtx, playGame, startCasualRainCheck } from '../../../engine/liveEvents/events/play';
import { freePullReady } from '../../../engine/liveEvents/events/vending';
import type { GameId } from '../../../engine/liveEvents/events/contract';
import type { Act } from '../../act';
import { useClock } from '../store';
import { CasualFridayBanner } from './CasualFridayBanner';
import { GAME_SCREENS } from './index';
import type { PlayOutcome } from './shared';
import './games.css';

export function GameRoom({ company, act, game, onClose }: { company: CompanyState; act: Act; game?: GameId; onClose?(): void }) {
  const { clock } = useClock();
  const latest = useRef(company); latest.current = company;
  const ev = company.liveEvents;
  if (!ev) return null;
  const id = game ?? currentGame(company);
  const run = (free: boolean): PlayOutcome<unknown> | null => {
    const c = latest.current;
    try {
      const r = playGame(c, id, clock, { free });
      latest.current = r.company; // a Roll ×5 chains before React re-renders
      act((now) => (now === c ? r.company : playGame(now, id, clock, { free }).company));
      return { play: r.play, grants: r.grants };
    } catch { return null; }
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Screen = GAME_SCREENS[id] as unknown as ComponentType<any>;
  const ctx = gameCtx(company, clock);
  const cfLive = casualFridayOn(company, clock);
  return (
    <div className="eg-room">
      <CasualFridayBanner live={cfLive} hoursLeft={casualFridayHoursLeft(company, clock) ?? undefined} rainCheck={casualRainCheckOpen(company, clock)}
        onRainCheck={() => act((c) => startCasualRainCheck(c, clock))} freePullReady={id !== 'vending' && freePullReady(ev.games?.vending, ctx)} />
      <Suspense fallback={<p className="eg-loading">Setting up the Break Room…</p>}>
        <Screen tickets={ev.tickets} R={frontierWinGold(company)} onPlay={() => run(false)} onClose={onClose}
          state={id === 'party_floor' ? ev.games?.party_floor : undefined} surplus={id === 'budget_wheel' && ctx.lastDay}
          freeReady={id === 'vending' && freePullReady(ev.games?.vending, ctx)} onFreePull={() => run(true)} />
      </Suspense>
    </div>
  );
}
export default GameRoom;
