import { FineTuningRow } from '../src/v04/ui/StrategyBoard';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { soulCap } from '../src/v04/engine/actions';
import { choosePath, rollDie, startRaid, type RaidState } from '../src/v04/engine/raid';
import { dungeonOf, gatesFor, station } from '../src/v04/engine/dungeon';
import { groupBeats, beatDelay, EFFECT_MS } from '../src/v04/ui/beats';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { defendState } from '../src/v04/ui/defend';
import { CompanyScreen } from '../src/v04/ui/CompanyScreen';
import { BlacksmithScreen } from '../src/v04/ui/BlacksmithScreen';
import { TavernScreen } from '../src/v04/ui/TavernScreen';
import { CrewScreen } from '../src/v04/ui/CrewScreen';
import { BattleView } from '../src/v04/ui/BattleView';
import { cardText } from '../src/v04/ui/describe';

const act = () => {};
const company = newCompany('ui-test');
/** A raid that has reached its first battle (the mini-boss room is staffed, so the alarm forces one). */
function raidInBattle(): CompanyState {
  let c = startRaid(station(company, 1, { kind: 'boss', gate: 'mini' }, ['m:1']), 1);
  for (let i = 0; i < 40 && c.raid?.stage !== 'battle'; i++) c = c.raid!.stage === 'roll' ? rollDie(c) : c.raid!.stage === 'fork' ? choosePath(c, c.raid!.fork!.options[0]!) : { ...c, raid: { ...c.raid!, stage: 'roll' } as RaidState };
  return c;
}

describe('battle playback beats (the 4× fix)', () => {
  const battle = raidInBattle().raid!.battle!;
  it('groups each action with its hits, heals and knock-outs into one beat', () => {
    const beats = groupBeats(battle.events);
    const actions = battle.events.filter(e => e.kind === 'action').length;
    expect(beats.length).toBe(actions + 2); // + start and end
    for (const beat of beats.slice(1, -1)) expect(beat.events[0]!.kind).toBe('action');
    expect(beats.flatMap(b => b.events)).toEqual(battle.events);
  });
  it('never squeezes a beat below a readable floor, and effects outlast fast beats', () => {
    expect(beatDelay(1)).toBeGreaterThan(beatDelay(4));
    expect(beatDelay(4)).toBeGreaterThanOrEqual(320);
    expect(EFFECT_MS).toBeGreaterThanOrEqual(600);
  });
});

describe('screens', () => {
  it('dungeons screen shows the first dungeon with its raid progress and a way in', () => {
    const html = renderToStaticMarkup(<DungeonsScreen company={company} act={act} speed={1} onSpeed={act} />);
    expect(html).toMatch(/Raid 1 of 5/);
    // v0.10 navigation (docs/42): the way in is the app's Defend button, on every screen; Home keeps no second one.
    expect(html).not.toMatch(/Open for raids/);
    expect(defendState(company).target).toBe(1);
    expect(html).toMatch(/Tap a room/);
  });
  it('raid screen draws the board, the party, the wallet and the roll button', () => {
    const c = startRaid(company, 1);
    const html = renderToStaticMarkup(<DungeonsScreen company={c} act={act} speed={1} onSpeed={act} />);
    expect(html.match(/class="v5-node /g)).toHaveLength(24);
    expect(html).toContain('aria-haspopup="dialog">Controls</button>');
    expect(html).toContain(`aria-label="Gold ${c.gold}"`);
    expect(html).toContain(`aria-label="Souls ${c.souls}"`);
    expect(html).toContain(`aria-label="Boss alarm: turn 0 of ${gatesFor(dungeonOf(c, c.raid!.dungeon))[2]}"`);
    expect(html.match(/class="v5-hero-chip/g)!.length).toBe(c.raid!.heroes.length);
    expect(html).toContain(c.raid!.info.name);
    expect(html).toMatch(/Roll dice/);
  });
  it('company screen lists the five attributes with a free first level', () => {
    const html = renderToStaticMarkup(<CompanyScreen company={company} act={act} />);
    for (const name of ['Might', 'Grit', 'Hustle', 'Luck', 'Sorcery']) expect(html).toContain(name);
    expect(html).toContain('Free');
    expect(html).toMatch(/Intern/);
  });
  it('blacksmith is locked until Manager', () => {
    expect(renderToStaticMarkup(<BlacksmithScreen company={company} act={act} />)).toMatch(/Manager/);
  });
  it('tavern shows three candidates with a hire price', () => {
    const html = renderToStaticMarkup(<TavernScreen company={company} act={act} />);
    expect(html.match(/data-candidate/g)).toHaveLength(3);
    expect(html).toMatch(/Hire/);
  });
  it('crew screen shows every monster and where it is stationed', () => {
    const html = renderToStaticMarkup(<CrewScreen company={company} act={act} />);
    expect(html).toContain('Goblin Grunt');
    expect(html).toContain('Slime Intern');
    expect(html).toContain('Dungeon Heart');
  });
  it('battle view draws every fighter in a fixed slot', () => {
    const battle = raidInBattle().raid!.battle!;
    const html = renderToStaticMarkup(<BattleView battle={battle} speed={1} onDone={act} />);
    expect(html.match(/data-fighter/g)).toHaveLength(battle.units.length);
  });
  it('describes card effects in plain words', () => {
    expect(cardText({ type: 'stat_pct', stat: 'atk', value: 15 })).toBe('+15% attack');
    expect(cardText({ type: 'revive_once', value: 50 })).toMatch(/revive/i);
  });

  it('survives a card offer that names cards which no longer exist', () => {
    const c = startRaid(company, 1);
    const stale: CompanyState = { ...c, raid: { ...c.raid!, stage: 'pick', offer: ['gone_a', 'skill:fireball', 'gone_b'] } };
    const html = renderToStaticMarkup(<DungeonsScreen company={stale} act={act} speed={1} onSpeed={act} />);
    expect(html.match(/class="v4-card /g)).toHaveLength(1);
  });
  it('marks capped soul stats instead of selling useless levels', () => {
    const c: CompanyState = { ...company, rank: 2, souls: 1e9, soulLevels: { ...company.soulLevels, crit: soulCap('crit')! } };
    // v0.9 C-1: fine-tuning lives on the Strategy Board's Fine-Tuning row.
    expect(renderToStaticMarkup(<FineTuningRow company={c} act={act} />)).toContain('Capped');
  });
});
