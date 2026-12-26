/**
 * The Party Floor (doc 72 §4.2), The Office Party's mini-game: a 20-space loop outside the raid board. One Raffle
 * Ticket = one d6 roll for your party animal. Every space pays: Party hat (Small prize), Gift table (Medium), Photo
 * booth (Swag Bag), Small talk (+1 Red Tape), Secret Santa (+2 stubs), Conga line (move 3 more), Karaoke (a free roll),
 * and The Speech (START) pays the lap prize as you pass it; lap prizes rise over 5 laps on a visible strip.
 * The die and every chained move are drawn when the ticket is spent; the hops only show them.
 * The season's All-Hands reskins this board as the Town Hall (E3c); the rules are the same.
 */
import { forInstance, isObj, nat, playRng, tierGrant, type GameCtx, type MiniGame, type PrizeGrant, type PrizeTier } from './contract';

export type PartySpace = 'speech' | 'hat' | 'gift' | 'booth' | 'talk' | 'santa' | 'conga' | 'karaoke';
/** The loop, START first (doc 72 prototype `festival/`). */
export const PARTY_LOOP: readonly PartySpace[] = ['speech', 'hat', 'talk', 'gift', 'hat', 'conga', 'santa', 'hat', 'booth', 'talk', 'hat', 'karaoke', 'gift', 'hat', 'santa', 'conga', 'talk', 'hat', 'gift', 'booth'];
export const PARTY_SPACE: Readonly<Record<PartySpace, { name: string; pays: string }>> = {
  speech: { name: 'The Speech', pays: 'Lap prize' },
  hat: { name: 'Party hat', pays: 'Small prize' },
  gift: { name: 'Gift table', pays: 'Medium prize' },
  booth: { name: 'Photo booth', pays: '+1 Swag Bag' },
  talk: { name: 'Small talk', pays: '+1 Red Tape' },
  santa: { name: 'Secret Santa', pays: '+2 ticket stubs' },
  conga: { name: 'Conga line', pays: 'Move 3 more' },
  karaoke: { name: 'Karaoke', pays: 'Free roll' },
};
/** Lap prizes for laps 1–5; every lap after the fifth pays Large. */
export const PARTY_LAPS: readonly (PrizeTier | 'swag2')[] = ['medium', 'large', 'large', 'swag2', 'jackpot'];
export const lapPrizeFor = (lap: number): PrizeTier | 'swag2' => (lap >= 1 && lap <= PARTY_LAPS.length ? PARTY_LAPS[lap - 1]! : 'large');
export const PARTY_CONGA = 3;
/** A chain (Conga into Karaoke into Conga…) stops after this many extra moves, so a play always ends. */
export const PARTY_CHAIN_MAX = 4;

export interface PartyFloorState { instance: string; plays: number; pos: number; laps: number }
/** One hop sequence: `from` → `to` (forward), and what the landing paid. */
export interface PartyMove { kind: 'roll' | 'conga' | 'karaoke'; face?: number; from: number; to: number; lapsPassed: number[]; land: PartySpace }
export interface PartyPlay { moves: PartyMove[]; pos: number; laps: number }

function spaceGrant(k: PartySpace): PrizeGrant | null {
  switch (k) {
    case 'hat': return tierGrant('small', 'party_floor:hat');
    case 'gift': return tierGrant('medium', 'party_floor:gift');
    case 'booth': return { source: 'party_floor:booth', swag: 1 };
    case 'talk': return { source: 'party_floor:talk', redTape: 1 };
    case 'santa': return { source: 'party_floor:santa', stubs: 2 };
    default: return null;
  }
}
function lapGrant(lap: number): PrizeGrant {
  const p = lapPrizeFor(lap);
  return p === 'swag2' ? { source: `party_floor:lap${lap}`, swag: 2 } : { ...tierGrant(p, `party_floor:lap${lap}`) };
}

export const partyFloor: MiniGame<PartyFloorState, PartyPlay> = {
  id: 'party_floor',
  headlines: ['office_party', 'all_hands'],
  init: (ctx: GameCtx) => ({ instance: ctx.instance, plays: 0, pos: 0, laps: 0 }),
  play(s0, ctx) {
    const s = forInstance(s0, ctx, partyFloor.init);
    const rng = playRng(ctx, 'party_floor', s.plays);
    const n = PARTY_LOOP.length;
    let pos = s.pos, laps = s.laps;
    const moves: PartyMove[] = [], grants: PrizeGrant[] = [];
    const step = (kind: PartyMove['kind'], steps: number, face?: number) => {
      const from = pos, lapsPassed: number[] = [];
      for (let i = 0; i < steps; i += 1) { pos = (pos + 1) % n; if (pos === 0) { laps += 1; lapsPassed.push(laps); grants.push(lapGrant(laps)); } }
      const land = PARTY_LOOP[pos]!;
      moves.push({ kind, ...(face ? { face } : {}), from, to: pos, lapsPassed, land });
      const g = spaceGrant(land); if (g) grants.push(g);
      return land;
    };
    const d6 = () => 1 + Math.floor(rng.nextFloat() * 6);
    let face = d6();
    let land = step('roll', face, face);
    for (let chain = 0; chain < PARTY_CHAIN_MAX && (land === 'conga' || land === 'karaoke'); chain += 1) {
      if (land === 'conga') land = step('conga', PARTY_CONGA);
      else { face = d6(); land = step('karaoke', face, face); }
    }
    return { s: { instance: s.instance, plays: s.plays + 1, pos, laps }, play: { moves, pos, laps }, grants };
  },
  repair(raw) {
    if (!isObj(raw) || typeof raw.instance !== 'string') return undefined;
    return { instance: raw.instance, plays: nat(raw.plays), pos: nat(raw.pos) % PARTY_LOOP.length, laps: nat(raw.laps) };
  },
};
