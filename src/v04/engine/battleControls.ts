/**
 * v0.10 battle controls (docs/40_BATTLE_CONTROLS.md; Tommy: "more modes / tweaks / controls over auto battle ... once
 * every 5 turns an event happens that helps or hurts either the heroes or the villains"). A leaf module: tables and
 * pure helpers only, so battle.ts can read them without importing the company layer (see stances.ts for that).
 *
 * A battle "turn" is one fighter's action, the same unit the battle log, the playback beats and Overtime count in.
 */
import type { SeededRng } from '../../engine/rng';

// ---------- stances ----------
export const STANCE_IDS = ['balanced', 'hold', 'allout', 'protect', 'focus_healer'] as const;
export type StanceId = typeof STANCE_IDS[number];
export const isStanceId = (id: unknown): id is StanceId => typeof id === 'string' && (STANCE_IDS as readonly string[]).includes(id);
export interface StanceSpec {
  /**
   * Percent change to the crew's attack and magic (ATK), and DEF: hits on the crew do ÷ (1 + DEF%) damage, as if DEF
   * were their whole defence (the defence stat itself is diluted by the 100 / (100 + DEF) curve; docs/40 §3).
   */
  atkPct: number; defPct: number;
  /** Protect: the share (percent) of each hero hit aimed at the boss that the healthiest other crew member takes. */
  guardPct?: number;
  /** Focus healer: crew attacks go to a hero healer first, else the most wounded hero (through a taunt). */
  focusHealer?: boolean;
  /** Offered only at boss posts (Protect needs a boss to protect). */
  bossOnly?: boolean;
}
/** Tuned with tools/sim/battleControls.sim.ts so no stance wins at every dungeon tier (docs/40 §3). */
export const STANCES: Readonly<Record<StanceId, StanceSpec>> = {
  balanced: { atkPct: 0, defPct: 0 },
  // v1.0 readiness #10 (docs/44 §6.6): All-out +20/−15 → +15/−35 and Hold −10/+25 → −5/+35, Protect ATK −10 → −5. All-out
  // was the best stance in 12 of 16 party slots (3 h to 40 h); now 7, and Hold and Balanced take some back.
  hold: { atkPct: -5, defPct: 35 },
  allout: { atkPct: 15, defPct: -35 },
  protect: { atkPct: -5, defPct: 0, guardPct: 50, bossOnly: true },
  focus_healer: { atkPct: -20, defPct: 0, focusHealer: true },
};
/** Hero specials that make a hero a healer for Focus healer (clerics, and any hero that heals another). */
export const HEALER_SPECIALS: readonly string[] = ['heal_ally', 'cleanse', 'raise'];
export const STANCE_TEXT: Readonly<Record<StanceId, { name: string; line: string }>> = {
  balanced: { name: 'Balanced', line: 'Standard operating procedure.' },
  hold: { name: 'Hold the line', line: 'DEF +35%, ATK −5%. Dig in and outlast them.' },
  allout: { name: 'All-out', line: 'ATK +15%, DEF −35%. Hit first, file the injury forms later.' },
  protect: { name: 'Protect the boss', line: 'The crew takes half of every hit aimed at the boss. ATK −5%.' },
  focus_healer: { name: 'Focus the healer', line: 'Cleric first, then the most wounded hero, past any shield wall. ATK −20%.' },
};
/** Short chip labels (44 px chips, five to a row at 390 px). */
export const STANCE_CHIP: Readonly<Record<StanceId, string>> = { balanced: 'Balanced', hold: 'Hold', allout: 'All-out', protect: 'Protect', focus_healer: 'Healer' };

// ---------- Workplace Incidents ----------
/** An incident every this many turns (actions), telegraphed one turn ahead; at most INCIDENT_MAX in one battle. */
export const INCIDENT_EVERY = 5;
export const INCIDENT_MAX = 3;
export const INCIDENT_IDS = ['fire_drill', 'coffee_break', 'team_building', 'hr_complaint', 'double_shift', 'walkout', 'audit', 'performance_review', 'power_cut', 'mandatory_fun'] as const;
export type IncidentId = typeof INCIDENT_IDS[number];
export const isIncidentId = (id: unknown): id is IncidentId => typeof id === 'string' && (INCIDENT_IDS as readonly string[]).includes(id);
/** Who an incident helps: your crew, the heroes, or nobody in particular. */
export type IncidentSide = 'crew' | 'heroes' | 'none';
export interface IncidentSpec { weight: number; side: IncidentSide }
/** Tuned so the table is close to neutral on average (docs/40 §4). Percent values live in INCIDENT_TUNING. */
export const INCIDENTS: Readonly<Record<IncidentId, IncidentSpec>> = {
  fire_drill: { weight: 2, side: 'none' },
  coffee_break: { weight: 2, side: 'crew' },
  team_building: { weight: 1, side: 'heroes' },
  hr_complaint: { weight: 2, side: 'crew' },
  double_shift: { weight: 2, side: 'crew' }, // v0.10 on v0.9.2: 1 → 2 keeps the D2/D3 pace on the v0.9.2 curve (docs/40 §3)
  walkout: { weight: 1, side: 'heroes' },
  audit: { weight: 2, side: 'crew' },
  performance_review: { weight: 2, side: 'heroes' },
  power_cut: { weight: 2, side: 'none' },
  mandatory_fun: { weight: 2, side: 'none' },
};
/** Hero heals are worth more than crew heals (hero HP carries across the whole board), so Team-building heals half. */
export const INCIDENT_TUNING = { healPct: 10, heroHealPct: 5, funAtkPct: -10, durationTurns: 2 } as const;
/** Authored copy: the warning a turn ahead, the log line when it lands, and the card's one line of why. */
export const INCIDENT_TEXT: Readonly<Record<IncidentId, { name: string; warn: string; fire: string; why: string }>> = {
  fire_drill: { name: 'Fire drill', warn: 'Memo from Facilities: fire drill next turn.', fire: 'Fire drill! Everyone files out to the car park and loses a turn.', why: 'Everyone skips their next turn.' },
  coffee_break: { name: 'Coffee break', warn: 'Somebody has put the kettle on. Coffee break next turn.', fire: 'Coffee break! Your crew tops up on something hot and bitter.', why: 'Your monsters heal 10% of their HP.' },
  team_building: { name: 'Team-building', warn: 'The adventurers are planning a trust exercise. Team-building next turn.', fire: 'Team-building! The adventurers catch each other and feel much better about it.', why: 'The heroes heal 5% of their HP.' },
  hr_complaint: { name: 'HR complaint', warn: 'HR has received a complaint about the heroes. A ruling next turn.', fire: 'HR complaint upheld! Hero shields are confiscated and their momentum is minuted.', why: 'Hero shields end and their turn meters reset.' },
  double_shift: { name: 'Double shift', warn: 'Payroll has approved a double shift. Next turn.', fire: 'Double shift! Every monster clocks in for an extra turn.', why: 'Each monster acts again right away.' },
  walkout: { name: 'Walkout', warn: 'The crew is muttering about break times. Walkout next turn.', fire: 'Walkout! Your crew downs tools and has to start the next task from scratch.', why: 'Your monsters\' turn meters reset.' },
  audit: { name: 'Audit', warn: 'An auditor is on the way up. Audit next turn.', fire: 'Audit! The party\'s heaviest hitter is stuck explaining their receipts.', why: 'The strongest hero is stunned for 1 turn.' },
  performance_review: { name: 'Performance review', warn: 'Your best monster has a meeting invite. Performance review next turn.', fire: 'Performance review! Your star employee is in a meeting about synergy.', why: 'Your strongest monster is stunned for 1 turn.' },
  power_cut: { name: 'Power cut', warn: 'The lights are flickering. Power cut next turn.', fire: 'Power cut! Nobody can see well enough to land a critical hit.', why: 'No critical hits for everyone\'s next 2 turns.' },
  mandatory_fun: { name: 'Mandatory fun', warn: 'A party hat has been spotted. Mandatory fun next turn.', fire: 'Mandatory fun! Everyone is wearing a paper hat and nobody can concentrate.', why: 'Everyone deals 10% less for their next 2 turns.' },
};
/** One weighted draw from the incident stream (one rng draw per incident, so the sequence never depends on the fight). */
export function drawIncident(rng: SeededRng): IncidentId {
  let roll = rng.nextFloat() * INCIDENT_IDS.reduce((t, id) => t + INCIDENTS[id].weight, 0);
  for (const id of INCIDENT_IDS) { roll -= INCIDENTS[id].weight; if (roll < 0) return id; }
  return INCIDENT_IDS.at(-1)!;
}
/** The incident rng stream of a battle: derived from the battle's own seed (the raid seed and fight index). */
export const INCIDENT_STREAM = 'v10-incidents';

// ---------- Red Tape intervention ----------
/** Once per battle, at the battle intro: one Red Tape token serves the strongest hero a complaint (stunned 1 turn). */
export const RED_TAPE_STUN = { cost: 1, turns: 1 } as const;
