import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { startShift } from '../src/v04/engine/actions';
import { groupBeats, beatDelay, EFFECT_MS } from '../src/v04/ui/beats';
import { FloorScreen } from '../src/v04/ui/FloorScreen';
import { CompanyScreen } from '../src/v04/ui/CompanyScreen';
import { BlacksmithScreen } from '../src/v04/ui/BlacksmithScreen';
import { TavernScreen } from '../src/v04/ui/TavernScreen';
import { CrewScreen } from '../src/v04/ui/CrewScreen';
import { BattleView } from '../src/v04/ui/BattleView';
import { cardText } from '../src/v04/ui/describe';

const act = () => {};
const company = newCompany('ui-test');

describe('battle playback beats (the 4× fix)', () => {
  const battle = startShift(company, 1).shift!.battle!;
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
  it('floor screen offers floor 1 with the crew', () => {
    const html = renderToStaticMarkup(<FloorScreen company={company} act={act} speed={1} onSpeed={act} />);
    expect(html).toContain('Floor 1');
    expect(html).toMatch(/Start shift/);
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
  it('crew screen shows the lineup', () => {
    const html = renderToStaticMarkup(<CrewScreen company={company} act={act} />);
    expect(html).toContain('Goblin Grunt');
    expect(html).toContain('Slime Intern');
  });
  it('battle view draws every fighter in a fixed slot', () => {
    const shifted: CompanyState = startShift(company, 1);
    const html = renderToStaticMarkup(<BattleView battle={shifted.shift!.battle!} speed={1} onDone={act} />);
    expect(html.match(/data-fighter/g)).toHaveLength(shifted.shift!.battle!.units.length);
  });
  it('describes card effects in plain words', () => {
    expect(cardText({ type: 'stat_pct', stat: 'atk', value: 15 })).toBe('+15% attack');
    expect(cardText({ type: 'revive_once', value: 50 })).toMatch(/revive/i);
  });
});
