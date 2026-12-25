import { CONTENT05, trapText } from '../engine/content05';
import { LINES, fillTrap, type LinePoolId } from '../engine/linePools';
import { SESSION_LINES, type LineBag } from '../engine/lineBag';
import { CAMPFIRE_ASHES, SHRINE_DEALT, type Landing, type RaidState } from '../engine/raid';
import type { BossGate, StatusId } from '../engine/types';

/**
 * v1.0 W7 (R-013, DANA-04, R-020, DANA-05): the raid's narration strip, flavour first and the mechanic second.
 *
 * The engine logs what happened (its `text` and the measured `ev`); this module only decides how to say it. The
 * flavour line is a joke from a pool, the mechanic line is the number. Presentation only: nothing here feeds back
 * into the raid, and the lines come from the session's shuffle bags (`SESSION_LINES`), never from an engine stream.
 *
 * Repeat rules (Dana: "the jokes are the product"; a joke on every hit stops being one):
 * - a trap's flavour shows on its first hit by each trap type in a raid; later hits show the mechanic alone;
 * - every other tile's flavour shows on the first landing of that kind in a raid;
 * - each pool is read in a no-repeat rotation, so a session sees every line of a pool before any line comes back.
 */
export interface Narration {
  /** The joke, or the authored line (an intro, a mid-boss taunt). */
  flavour?: string;
  /** What it did, in numbers. */
  mechanic?: string;
}

const STATUS_WORD: Record<StatusId, string> = { burn: 'burning', freeze: 'frozen', shock: 'shocked', poison: 'poisoned', bleed: 'bleeding' };
const GATE_NAME: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Dungeon Heart' };
const STAT_WORD = { attack: 'attack', defence: 'defence', speed: 'speed', luck: 'luck' } as const;
/** Characters that fit one mechanic line at 360 px in the theme's 12 px hand font; a longer mechanic drops its label. */
export const MECHANIC_ROOM = 52;
const join = (parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' · ');
const minus = (n: number) => `−${Math.abs(Math.round(n))}`;

/** The event key of a log entry within its raid (the strip's "same event, same words" key). */
export const narrationKey = (r: Pick<RaidState, 'seed'>, e: Pick<Landing, 'turn' | 'move' | 'kind' | 'roll'>) => `${r.seed}:${e.turn}:${e.move ?? '-'}:${e.kind}:${e.roll ?? '-'}`;

/** Red Tape and the ticket booth, as a short suffix shared by every landing. */
function notes(e: Landing): string[] {
  const out: string[] = [];
  if (e.bent !== undefined && e.roll !== null) out.push(`Red Tape: ${e.bent} → ${e.roll}`);
  if (e.lap && e.gold) out.push(`+${e.gold} ticket gold`);
  return out;
}

/** The narration for one log entry of raid `r`. `bag` is the session's (tests pass their own). */
export function narrate(r: Pick<RaidState, 'seed' | 'info'>, e: Landing, bag: LineBag = SESSION_LINES): Narration {
  const event = narrationKey(r, e);
  const raid = r.seed;
  const once = (pool: LinePoolId | 'vault' | 'campfire' | 'lap', occasion = pool as string) =>
    bag.once(pool, pool === 'vault' || pool === 'campfire' || pool === 'lap' ? CONTENT05.heroEvents[pool] : LINES[pool], `${raid}:${occasion}`, event);
  const ev = e.ev;
  const tail = notes(e);
  const lap = () => (e.lap ? once('lap') : undefined);
  /** The first mechanic part is its label ("Treasure Vault"): dropped when the line would not fit (the Here line names the tile). */
  const out = (flavour: string | undefined, label?: string | false | null, ...facts: (string | false | null | undefined)[]): Narration => {
    const full = join([label, ...facts, ...tail]);
    const m = full.length > MECHANIC_ROOM && facts.some(Boolean) ? join([...facts, ...tail]) : full;
    return { ...(flavour ? { flavour } : {}), ...(m ? { mechanic: m } : {}) };
  };

  switch (e.kind) {
    case 'start':
      if (e.turn === 0) return { flavour: e.text || r.info.intro };
      return out(once('ticketBooth') ?? lap(), 'Ticket Booth');
    case 'trap': {
      const id = ev?.trap;
      if (!id) return { mechanic: e.text };
      const name = trapText(id).name;
      const each = ev.heroes ? `${minus((ev.hp ?? 0) / ev.heroes)} HP each` : 'no damage';
      const fatigue = /below (\d+)% HP/.exec(e.text)?.[1];
      const line = once('trapHit', `trap:${id}`);
      return out(line ? fillTrap(line, name) : lap(), `${name} lv ${ev.level ?? 1}`, each, ev.statused && ev.status ? `${ev.statused} ${STATUS_WORD[ev.status]}` : null,
        id === 'net' && ev.heroes ? 'loses a turn' : null, ev.downed ? `${ev.downed} down` : null, e.text.includes('Chain reaction') && 'chain reaction', fatigue && `fatigue floor ${fatigue}%`);
    }
    case 'vault':
      if (!ev) return { mechanic: e.text };
      return out(once('vault') ?? lap(), 'Treasure Vault', `${minus(ev.grab ?? 0)} gold into their loot sack`);
    case 'campfire':
      if (e.text.endsWith(CAMPFIRE_ASHES)) return out(once('ashes') ?? lap(), 'Campfire', 'already used, no healing');
      return out(once('campfire') ?? lap(), 'Campfire', ev?.hp ? `heroes +${Math.round(ev.hp)} HP` : 'heroes rest', ev?.revived ? `${ev.revived} back on their feet` : null, 'burns out');
    case 'shrine': {
      if (!ev?.stat) return { mechanic: e.text }; // the Rigged Shrine (franchise) says it all
      const shrine = CONTENT05.heroEvents.shrines.find(s => s.id === ev.stat)?.name ?? 'Hero Shrine';
      return out(once('heroShrine') ?? lap(), shrine, `heroes +${ev.buff ?? 0}% ${STAT_WORD[ev.stat]}`);
    }
    case 'card_shrine':
      if (e.text.endsWith(SHRINE_DEALT)) return out(lap(), 'Card shrine', 'already dealt this raid');
      return out(once('cardShrine') ?? lap(), 'Card shrine', 'pick a new trick for the crew');
    case 'memo':
      if (!e.path) return { mechanic: e.text }; // the choice: "Union Break: Approve it."
      return out(once('memoArrival') ?? lap(), null, /Memo: .*$/.exec(e.text)?.[0] ?? 'Memo');
    case 'build':
      if (!e.path) return { mechanic: e.text }; // paperwork filed, or the upgrade chosen
      if (/fully kitted out/.test(e.text)) return out(lap(), 'Build site', 'nothing left to build');
      return out(once('buildSite') ?? lap(), 'Build site', 'one free upgrade');
    case 'minion_room':
      if (ev?.step === 'ambush') return out(once('ambush') ?? lap(), 'Minion room', `${ev.monsters ?? 0} of your crew fight`);
      return out(once('emptyRoom') ?? lap(), 'Minion room', 'nobody on shift');
    case 'corridor':
      return out(once('corridor') ?? lap(), 'Empty corridor');
    case 'net':
      return out(once('netted'), 'Netted', 'the party loses this turn');
    case 'boss': {
      const gate = e.gate ? GATE_NAME[e.gate] : 'Boss';
      if (ev?.step === 'alarm') {
        const room = /pulled into (.+?)\./.exec(e.text)?.[1];
        const winded = / Winded ×\d+: [^.]*\./.exec(e.text)?.[0]?.trim().replace(/\.$/, '');
        const named = `${gate} fight${room ? `: ${room}` : ''}`;
        return out(once('bossAlarm'), join([named, winded, ...tail]).length <= MECHANIC_ROOM ? named : `${gate} fight`, winded);
      }
      if (ev?.step === 'door') return out(undefined, `${gate} fight: the end of the road`); // v0.12 run boards
      if (ev?.step === 'past') return e.gate === 'mid' ? { flavour: e.text, mechanic: `Past the ${gate}` } : { mechanic: `Past the ${gate}` };
      return { mechanic: e.text };
    }
    case 'fork':
      return out(lap() ?? (tail.length ? undefined : 'The corridor forks. Which way do you herd them?'), tail.length ? 'The corridor forks' : null, null);
    default:
      // Division and franchise tiles, skip turns: their own authored sentence, as it is.
      return { flavour: e.text };
  }
}
