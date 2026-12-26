/**
 * Live events (doc 72) · the tunables. These numbers are the designer's reference (tools/sim/proposals/live-events/
 * liveEvents.ts, branch claude/live-events @ 09bd220); tests/live-events-engine.test.ts asserts they match it exactly.
 * Gold is in R (one won raid at the frontier, read at claim time), souls in one frontier win's souls, gems flat.
 */

/** §3: the board hooks. */
export const HOOKS = {
  /** Stickers on a board of N tiles: round(N / 8), never START or the Jackpot; re-stuck every raid. */
  tilesPerSticker: 8,
  bpEventTile: 10,
  bpJackpot: 40,
  /** A Jackpot landing drops one ticket stub; 5 stubs = 1 Raffle Ticket. */
  stubsPerTicket: 5,
  /** Pending Tray: stopping one tile short of a sticker files a slip (max 5); the next sticker pays +5 BP per slip. */
  traySlipBp: 5,
  trayMax: 5,
  /** Productivity streak: the second sticker in a row +50%, the third and on +100%. */
  streakBonus: [0, 0.5, 1.0] as const,
  /** Multiplier ×2 / ×5 in Red Tape: ×2 costs 1, ×5 costs 4. */
  multiplierCost: { 2: 1, 5: 4 } as Readonly<Record<2 | 5, number>>,
  /** Event Red Tape: +20 a day into a tray that holds 60. */
  redTapePerDay: 20,
  redTapeCap: 60,
  bpRepelFrontier: 50,
  bpEscapeFrontier: 20,
  bpRepelElsewhere: 10,
  bpEscapeElsewhere: 0,
  bpFirstClear: 250,
  /** Today's Job: 400 BP + 5 Red Tape. */
  bpJob: 400,
  redTapeJob: 5,
  /** After step 30, one Overtime Envelope every 600 BP, each 10% dearer. */
  overflowStep: 600,
  overflowStepGrowth: 1.1,
  /** Fire Drill: corners pay ×3 Jackpot BP and every sticker drops a stub. */
  fireDrillJackpotMult: 3,
} as const;

/** Auto Smart (§3.1): ×5 when the roll's expected BP ≥ 15, ×2 at ≥ 7, only with Red Tape for it. */
export const AUTO_SMART = { x5: 15, x2: 7 } as const;

/** One milestone: the BP to reach it from the previous one, and what it pays. `redTape` is event Red Tape. */
export interface Step { cost: number; gold?: number; souls?: number; gems?: number; redTape?: number; tickets?: number; swag?: number; crate?: 'supply' | 'rare' | 'legendary'; cosmetic?: string }

/** §7.1: the shared 30-step track, 200 → 600 BP (12,000 BP). */
export const TRACK: readonly Step[] = Array.from({ length: 30 }, (_, i): Step => {
  const n = i + 1;
  const s: Step = { cost: Math.round(200 + (400 * i) / 29) };
  switch (n % 6) {
    case 1: s.redTape = 10; break;
    case 2: if (n === 8 || n === 26) s.swag = 1; else s.gold = 0.12 + 0.01 * n; break;
    case 3: s.tickets = 2; break;
    case 4: if (n === 4 || n === 16 || n === 22 || n === 28) s.swag = 1; else s.gold = 0.12 + 0.01 * n; break;
    case 5: s.souls = 1.0; break;
    case 0: s.redTape = 10; break;
  }
  if (n === 10) { s.crate = 'supply'; delete s.gold; }
  if (n === 15) s.gems = 5;
  if (n === 20) s.crate = 'rare';
  if (n === 25) s.tickets = (s.tickets ?? 0) + 3;
  if (n === 30) { s.crate = 'legendary'; s.gems = 5; s.gold = (s.gold ?? 0) + 1.0; s.cosmetic = 'die_skin'; }
  return s;
});
export const TRACK_TOTAL = TRACK.reduce((a, s) => a + s.cost, 0);
/** §9: a player who opens mid-week gets a short welcome week: the first 15 steps. */
export const WELCOME_STEPS = 15;
export const OVERFLOW_ENVELOPE = { gold: 0.06, redTape: 3 } as const;

/** §5.2: the shared prize table (every mini-game). No blanks. */
export type PrizeTier = 'small' | 'medium' | 'large' | 'jackpot';
export interface Prize { id: PrizeTier; w: number; gold: number; redTape?: number; stubs?: number; swag?: number }
export const PRIZES: readonly Prize[] = [
  { id: 'small', w: 62, gold: 0.05, redTape: 1 },
  { id: 'medium', w: 28, gold: 0.10, stubs: 2 },
  { id: 'large', w: 8.5, gold: 0.3, swag: 1 },
  { id: 'jackpot', w: 1.5, gold: 1.0, swag: 2 },
];
export const PRIZE_EV_GOLD = PRIZES.reduce((a, p) => a + p.w * p.gold, 0) / PRIZES.reduce((a, p) => a + p.w, 0);

/** §9 D11: events open after 10 raids. */
export const OPEN_AFTER_RAIDS = 10;
