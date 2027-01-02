/**
 * S5, M4 (docs/99 M4; DA-044, DA-045): a Guild fight. The shared battle stage with the party of four (front and back rows)
 * against a dungeon floor, a nameplate for the floor before the first blow, and on every action the tactics rule that
 * chose it ("Rule 2: Greater Heal → Lowest ally"), so a wipe can be explained and one rule changed.
 */
import { BattleStage, type StageSpeed } from '../../../shift/ui/stage/BattleStage';
import { INVASION_CAP_MS } from '../../../shift/ui/stage/pace';
import { kindName } from '../../../shift/ui/names';
import { withRuleTags, type GuildStageBattle } from './rules';

export interface GuildBattleProps {
  battle: GuildStageBattle;
  floor: number;
  /** The route's plain name ("Endless descent", a regional route). */
  route: string;
  boss?: boolean;
  speed?: StageSpeed; onSpeed?: (s: StageSpeed) => void;
  autoContinue?: boolean;
  /** The fight's length at 1× in ms (later exchanges merge into summary beats; Finish once decided): about 12 s by
   *  default, like Defense and Expedition fights; 0 plays every beat. */
  capMs?: number;
  onDone: (winner: 'crew' | 'enemy') => void;
}

export function GuildBattle({ battle, floor, route, boss = false, speed, onSpeed, autoContinue, capMs = INVASION_CAP_MS, onDone }: GuildBattleProps) {
  const foes = battle.units.filter(u => u.side === 'enemy');
  const count = new Map<string, number>(); for (const f of foes) count.set(f.kind, (count.get(f.kind) ?? 0) + 1);
  const sub = [...count].map(([k, n]) => (n > 1 ? `${n} × ${kindName(k)}` : kindName(k))).join(' · ');
  return <BattleStage battle={withRuleTags(battle)} kind={boss ? 'boss' : 'battle'} title={`Floor ${floor} · ${route}`}
    verdict={[boss ? 'Floor boss defeated' : 'Floor cleared', 'The party retreats']}
    intro={{ kicker: `Floor ${floor}${boss ? ' · Boss' : ''}`, title: route, sub }}
    speed={speed} onSpeed={onSpeed} autoContinue={autoContinue} capMs={capMs} onDone={onDone} />;
}
