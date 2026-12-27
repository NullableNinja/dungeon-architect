import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid, type Landing, type RaidState } from '../src/v04/engine/raid';
import { trapText, skillText } from '../src/v04/engine/content05';
import { CONTENT } from '../src/v04/engine/content';
import { CARD_BASE_MS, EMPTY_QUEUE, HEADLINE_MIN_MS, FEED_SIZE, MAX_QUEUE, cardDurationMs, cardsForChange, cardsForEntry, queueReducer, type EventCard } from '../src/v04/ui/events/eventCards';
import { EventArt, EventLayer, fxStateFrame } from '../src/v04/ui/events/EventLayer';
import { RaidView } from '../src/v04/ui/RaidView';

const land = (e: Partial<Landing> & Pick<Landing, 'kind'>): Landing => ({ turn: 3, roll: 4, tile: 5, text: 'log text', ...e });
const card = (key: string, stamp?: string): EventCard => ({ key, tone: 'info', icon: { type: 'tile', id: 'corridor' }, headline: key, why: '', tile: null, ...(stamp ? { stamp } : {}) });

/** Play raids to the end, collecting every log entry and every pair of snapshots. */
function playRaids(seeds: string[]) {
  const entries: { e: Landing; before: RaidState; after: RaidState | null }[] = [];
  const pairs: [RaidState, RaidState][] = [];
  for (const seed of seeds) {
    let c: CompanyState = startRaid(newCompany(seed), 1);
    for (let i = 0; i < 400 && c.raid; i++) {
      const r = c.raid;
      const next = r.stage === 'roll' ? rollDie(c) : r.stage === 'battle' ? resolveRaidBattle(c) : r.stage === 'pick' ? pickOffer(c, r.offer![0]!)
        : r.stage === 'build' ? chooseBuild(c, 0) : r.stage === 'memo' ? chooseMemo(c, 0) : choosePath(c, r.fork!.options[0]!);
      const fresh = next.raid ? next.raid.log.filter(e => !r.log.includes(e)) : [];
      for (const e of fresh) entries.push({ e, before: r, after: next.raid });
      if (next.raid) pairs.push([r, next.raid]);
      c = next;
    }
  }
  return { entries, pairs };
}

describe('v0.8 events: log entries carry measured numbers', () => {
  const { entries, pairs } = playRaids(['ev-a', 'ev-b', 'ev-c', 'ev-d', 'ev-e', 'ev-f']);
  it('trap, campfire and vault numbers match the applied HP and sack deltas', () => {
    let checked = 0;
    for (const { e, before, after } of entries) {
      if (!after || !e.ev || !['trap', 'campfire', 'vault'].includes(e.kind)) continue;
      const hp = after.heroes.reduce((t, h, i) => t + h.hp - before.heroes[i]!.hp, 0);
      expect(e.ev.hp).toBe(Math.round(hp));
      if (e.kind === 'trap') expect(e.ev.hp!).toBeLessThanOrEqual(0);
      if (e.kind === 'vault') expect(e.ev.grab).toBe(after.sack - before.sack);
      checked++;
    }
    expect(checked).toBeGreaterThan(3);
  });
  it('every meaningful landing maps to a card with a headline and a why', () => {
    const kinds = new Set<string>();
    for (const { e } of entries) {
      const cards = cardsForEntry(e, 'k');
      if (['corridor', 'fork', 'start'].includes(e.kind) && !e.lap) { expect(cards).toEqual([]); continue; }
      if (e.kind === 'memo' && !e.ev?.memo) continue;
      expect(cards.length, `${e.kind}: ${e.text}`).toBeGreaterThan(0);
      for (const c of cards) { expect(c.headline.length).toBeGreaterThan(3); expect(c.why.length).toBeGreaterThan(3); kinds.add(e.kind); }
    }
    expect(kinds.size).toBeGreaterThanOrEqual(4);
  });
  it('battles, picks and skills between snapshots become cards', () => {
    const all = pairs.flatMap(([a, b]) => cardsForChange(a, b, 'x'));
    expect(all.some(c => /^New skill: |Lv \d → \d|^Card: /.test(c.headline))).toBe(true);
  });
});

describe('v0.8 events: mapping', () => {
  it('trap card says what hit how many heroes and why', () => {
    const [c] = cardsForEntry(land({ kind: 'trap', ev: { trap: 'spikes', level: 2, heroes: 3, hp: -54, pct: -18, bones: 2 } }), 'k');
    expect(c!.headline).toBe(`${trapText('spikes').name}! −18% HP to 3 heroes`);
    expect(c!.why).toMatch(/Lv 2 trap/);
    expect(c!.why).toMatch(/\+2 bones/);
    expect(c!.fx?.id).toBe('hit_spark');
    expect(c!.tone).toBe('good');
  });
  it('a knockout gets a stamp and the crit burst', () => {
    const [c] = cardsForEntry(land({ kind: 'trap', ev: { trap: 'fire_jet', level: 1, heroes: 2, hp: -40, pct: -30, downed: 1 } }), 'k');
    expect(c!.stamp).toBeTruthy();
    expect(c!.fx?.id).toBe('crit_burst');
  });
  it('campfire, vault, lap and memo cards', () => {
    expect(cardsForEntry(land({ kind: 'campfire', ev: { heroes: 3, hp: 60, pct: 15 } }), 'k')[0]!.headline).toBe('Campfire: heroes heal +15%');
    const vault = cardsForEntry(land({ kind: 'vault', ev: { grab: 120, sack: 200, heroes: 0 } }), 'k')[0]!;
    expect(vault.headline).toBe('Vault: the party grabbed 120 gold');
    expect(vault.fx).toEqual({ id: 'vault_door_states', state: 'open_glowing' });
    expect(vault.why).toMatch(/50% interest/);
    const lap = cardsForEntry(land({ kind: 'campfire', lap: true, gold: 40, ev: { heroes: 1, hp: 5, pct: 15 } }), 'k');
    expect(lap.map(c => c.headline)).toEqual(['Floor 2 · Deeper in', 'Campfire: heroes heal +15%']);
    expect(cardsForEntry(land({ kind: 'start', lap: true, gold: 40 }), 'k').map(c => c.headline)).toEqual(['Floor 2 · Deeper in']);
    expect(cardsForEntry(land({ kind: 'memo', roll: null, text: 'Pizza Party: Monsters only.', ev: { memo: 'monster_heal', monsters: 2, monsterHp: 33 } }), 'k')[0]!.headline).toBe('Memo: your crew heals +33 HP');
    expect(cardsForEntry(land({ kind: 'memo', text: 'Memo: Pizza Party' }), 'k')).toEqual([]);
  });
  it('boss steps, ambush and old entries without numbers', () => {
    expect(cardsForEntry(land({ kind: 'boss', gate: 'mini', roll: null, ev: { step: 'alarm' } }), 'k')[0]!.stamp).toBe('Boss alarm');
    expect(cardsForEntry(land({ kind: 'boss', gate: 'mid', roll: null, ev: { step: 'past' } }), 'k')[0]!.headline).toMatch(/got past/);
    expect(cardsForEntry(land({ kind: 'minion_room', ev: { step: 'ambush', monsters: 2 } }), 'k')[0]!.headline).toBe('Ambush! 2 monsters jump the party');
    expect(cardsForEntry(land({ kind: 'corridor' }), 'k')).toEqual([]);
    const old = cardsForEntry(land({ kind: 'campfire', text: 'They roast marshmallows.' }), 'k')[0]!;
    expect(old.why).toBe('They roast marshmallows.');
  });
  it('a battle aftermath explains why your crew healed', () => {
    const c = startRaid(newCompany('heal'), 1);
    const r = c.raid!;
    const battle = { units: [{ id: 'm1', side: 'crew' as const, name: 'Gob', kind: 'goblin_grunt', maxHp: 100, slot: 0 }], finalHp: { m1: 40 } } as unknown as NonNullable<RaidState['battle']>;
    const before: RaidState = { ...r, stage: 'battle', battle, cards: [{ type: 'heal_after_wave', value: 20 }] as RaidState['cards'] };
    const after: RaidState = { ...before, stage: 'roll', battle: null, monsterHp: { m1: 60 } };
    const cards = cardsForChange(before, after, 'b');
    expect(cards.map(x => x.headline)).toContain('Your crew patches up +20 HP');
    expect(cards.find(x => x.headline.startsWith('Your crew'))!.why).toMatch(/Overtime card/);
  });
  it('a skill pick names the skill and its level', () => {
    const r = startRaid(newCompany('sk'), 1).raid!;
    const next = { ...r, skills: { ...r.skills, fireball: (r.skills.fireball ?? 0) + 1 } };
    const [c] = cardsForChange(r, next, 's');
    expect(c!.headline).toContain(skillText('fireball').name);
    const card = CONTENT.cards[0]!;
    expect(cardsForChange(r, { ...r, cardIds: [card.id] }, 'c')[0]!.headline).toBe(`Card: ${card.name}`);
  });
});

describe('v0.8 events: queue and timing', () => {
  it('shows one card at a time and files finished cards into the feed', () => {
    let q = queueReducer(EMPTY_QUEUE, { type: 'push', cards: [card('a'), card('b')] });
    expect(q.current?.key).toBe('a');
    expect(q.queue.map(c => c.key)).toEqual(['b']);
    q = queueReducer(q, { type: 'push', cards: [card('a')] }); // duplicate ignored
    expect(q.queue).toHaveLength(1);
    q = queueReducer(q, { type: 'next' });
    expect(q.current?.key).toBe('b');
    expect(q.feed.map(c => c.key)).toEqual(['a']);
    q = queueReducer(q, { type: 'next' });
    expect(q.current).toBeNull();
    expect(q.feed.map(c => c.key)).toEqual(['b', 'a']);
  });
  it('a backlog skips plain cards into the feed but never a stamped one', () => {
    const many = [card('now'), card('s1', 'Boss'), ...Array.from({ length: MAX_QUEUE + 3 }, (_, i) => card(`p${i}`))];
    const q = queueReducer(EMPTY_QUEUE, { type: 'push', cards: many });
    expect(q.queue.length).toBe(MAX_QUEUE);
    expect(q.queue.some(c => c.key === 's1')).toBe(true);
    expect(q.feed.length).toBeLessThanOrEqual(FEED_SIZE);
    const f = queueReducer(q, { type: 'flush' });
    expect(f.current).toBeNull();
    expect(f.queue).toEqual([]);
    expect(f.feed).toHaveLength(FEED_SIZE);
  });
  it('about 1.2 s at 1×; every headline holds at least 1.2 s at any speed (S5, the lead\'s readability rule)', () => {
    expect(cardDurationMs({}, 1, false)).toBe(CARD_BASE_MS);
    expect(cardDurationMs({}, 2, false)).toBe(HEADLINE_MIN_MS);
    expect(cardDurationMs({}, 4, false)).toBe(HEADLINE_MIN_MS);
    expect(cardDurationMs({}, 1, true)).toBe(HEADLINE_MIN_MS);
    expect(cardDurationMs({}, 4, true)).toBe(HEADLINE_MIN_MS);
    expect(cardDurationMs({ stamp: 'Boss' }, 1, false)).toBeGreaterThan(CARD_BASE_MS);
    expect(cardDurationMs({}, 1, false, 3)).toBe(HEADLINE_MIN_MS);
  });
});

describe('v0.8 events: rendering', () => {
  it('loot states are addressable by name', () => {
    expect(fxStateFrame('vault_door_states', 'open')).toBe(2);
    expect(fxStateFrame('loot_sack_states', 'bursting')).toBe(3);
    expect(fxStateFrame('vault_door_states', 'nope')).toBeNull();
  });
  it('event art falls back to the tile icon when an fx strip is not processed', () => {
    const html = renderToStaticMarkup(<EventArt card={{ ...card('v'), icon: { type: 'tile', id: 'vault' }, fx: { id: 'not_yet_delivered_fx' as never } }} ms={800} />); // an fx with no processed strip
    expect(html).toContain('event-art');
    expect(html).toMatch(/v5-icon/);
    const hit = renderToStaticMarkup(<EventArt card={{ ...card('t'), icon: { type: 'trap', id: 'spikes' }, fx: { id: 'hit_spark' } }} ms={800} />);
    expect(hit).toContain('data-fx="hit_spark"');
  });
  it('the raid board no longer floats event cards over the tiles: they take the ticker (Package D §7); the layer still renders alone', () => {
    const c = startRaid(newCompany('mount'), 1);
    const html = renderToStaticMarkup(<RaidView company={c} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />);
    expect(html).not.toContain('event-layer');
    expect(html).toContain('w7-strip'); // the ticker strip, showing the narration between events
    expect(renderToStaticMarkup(<EventLayer company={c} raid={c.raid!} speed={1} autopilot={false} ready blocked={false} />)).toContain('event-layer');
  });
});
