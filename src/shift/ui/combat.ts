/**
 * K1, M1 shell: the combat port the shell hands the engine. H1's adapter over production `simulateBattle` registers
 * itself here (`setCombat`); until then a deterministic placeholder fights, so the shell runs end to end. The
 * placeholder is seeded by the battle's seed (same seed, same result at any speed), weighs the crew's HP against the
 * party's levels, and honours trap charges (each softens the opening hits).
 */
import { int, seedFrom } from '../engine/rng';
import type { CombatPort } from '../engine/types';
import { shiftCombatPort, shiftCombatWith } from '../combat';
import type { ModsOf } from '../../roster/api';

export const placeholderCombat: CombatPort = {
  fight(crew, enemies, seed, _mutations, traps) {
    let rng = seedFrom(seed);
    const threat = enemies.reduce((t, e) => t + e.level * (e.boss ? 3 : 1), 0);
    const power = crew.reduce((t, c) => t + c.hp, 0) / 60;
    const [roll, r1] = int(rng, 100); rng = r1;
    const won = power + roll / 25 > threat * 1.2;
    const out = crew.map(c => {
      const [bite, r] = int(rng, 10); rng = r;
      const loss = Math.max(0, Math.round((threat * 9 + bite) * (won ? 1 : 3)) - traps * 6);
      return { id: c.id, hp: Math.max(0, c.hp - loss), energy: Math.min(100, c.energy + 25) };
    });
    return { won, crew: out, log: [won ? 'The crew held' : 'The crew broke'] };
  },
};

/** Production combat (H1's adapter over simulateBattle) by default; tests may swap in the placeholder. */
let combat: CombatPort = shiftCombatPort;
/** H1's adapter: register the production combat port (or null for the placeholder again). */
export function setCombat(port: CombatPort | null): void { combat = port ?? shiftCombatPort; }
/** The port in use; production combat plays the roster's stat mods when given them (M5), a test's port as it is. */
export const currentCombat = (modsOf?: ModsOf): CombatPort => (modsOf && combat === shiftCombatPort ? shiftCombatWith(modsOf) : combat);
