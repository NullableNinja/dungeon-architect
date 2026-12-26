/**
 * Dev-only preview of the rotation mini-games (not in the build: vite builds index.html only). Open
 * /src/v04/ui/liveEvents/games/preview/index.html?game=party_floor (party_floor, expense_reports, budget_wheel,
 * budget_wheel_surplus, vending, vending_cf, envelopes, casual_friday). Plays run the real engines on a fixed seed;
 * the events core does this in the game.
 */
import '@fontsource/caveat-brush'; import '@fontsource/patrick-hand'; import '@fontsource/nunito';
import '../../../theme09.css'; import '../../../system/system.css';
import { Suspense, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { GAMES, freePullReady, vending, type GameCtx, type GameId } from '../../../../engine/liveEvents/events';
import { GAME_SCREENS, CasualFridayBanner, EnvelopeReveal, WriteUp } from '..';
import { noteGesture, setSoundEnabled } from '../../../sound';

const q = new URLSearchParams(location.search);
const which = q.get('game') ?? 'party_floor';
const seed = q.get('seed') ?? 'preview';
const R = 12_400;

function Game({ id, ctx }: { id: GameId; ctx: GameCtx }) {
  const [s, setS] = useState(() => GAMES[id].init(ctx));
  const [tickets, setTickets] = useState(Number(q.get('tickets') ?? 12));
  const Screen = GAME_SCREENS[id] as React.ComponentType<any>;
  const onPlay = () => { if (tickets <= 0) return null; const r = GAMES[id].play(s, ctx); setS(r.s); setTickets((t) => t - 1); return r; };
  const onFreePull = () => { const r = vending.pull(s, ctx, true); setS(r.s); return r; };
  return <Suspense fallback={null}><Screen tickets={tickets} R={R} onPlay={onPlay} state={s} surplus={ctx.lastDay} freeReady={id === 'vending' && freePullReady(s, ctx)} onFreePull={onFreePull} onClose={() => history.back()} /></Suspense>;
}
function App() {
  const base: GameCtx = { companySeed: seed, instance: 'preview@1', localDay: 20460, flashes: which === 'vending_cf' ? ['casual_friday'] : [], lastDay: which === 'budget_wheel_surplus' };
  if (which === 'envelopes') return <div style={{ padding: 12, display: 'grid', gap: 12 }}><EnvelopeReveal envelopes={[{ tier: 'small', gold: 620 }, { tier: 'large', gold: 4340 }, { tier: 'medium', gold: 1490 }]} stubAt={1} onPick={() => {}} /><WriteUp writeUps={2} /></div>;
  if (which === 'casual_friday') return <div style={{ padding: 12, display: 'grid', gap: 12 }}><CasualFridayBanner live hoursLeft={31.5} freePullReady onOpenVending={() => {}} /><CasualFridayBanner live={false} rainCheck onRainCheck={() => {}} /></div>;
  const id = (which.replace(/_(surplus|cf)$/, '') as GameId);
  return <Game id={id} ctx={base} />;
}
addEventListener('pointerdown', () => { noteGesture(); setSoundEnabled(true); }, { once: true });
createRoot(document.getElementById('root')!).render(<App />);
