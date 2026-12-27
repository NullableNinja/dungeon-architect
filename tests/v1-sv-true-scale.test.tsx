// S5: A1's trueScale in Competitor Analysis. Actors standing in the scene (the walking contractor, the fight's hero, foes
// and Chaperone) draw at true relative height while `trueScale` is on; cards, portraits and sheets stay fit-to-box.
// @ts-ignore -- Node built-ins for reading the source
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
import { AgentSprite, FoeSprite, SceneAgent, SceneFoe } from '../src/v04/ui/siteVisit/visitArt';

afterEach(() => setFeature('trueScale', false));
const foe = { type: 'imp_marketing', art: 'imp_marketing' } as never;
const look = 'barbarian_a_01'; // a look with a strip (characters/barbarian_a_01.webp)

describe('trueScale in the Site Visit scene', () => {
  it('off: the scene sprites draw exactly the fit-to-box sprites', () => {
    setFeature('trueScale', false);
    expect(renderToStaticMarkup(createElement(SceneAgent, { look, cls: 'barbarian' }))).toBe(renderToStaticMarkup(createElement(AgentSprite, { look, cls: 'barbarian' })));
    expect(renderToStaticMarkup(createElement(SceneFoe, { foe, index: 0 }))).toBe(renderToStaticMarkup(createElement(FoeSprite, { foe, index: 0 })));
  });
  it('on: scene actors draw at true scale; the card sprites do not', () => {
    setFeature('trueScale', true);
    expect(renderToStaticMarkup(createElement(SceneAgent, { look, cls: 'barbarian' }))).toContain('data-true-scale');
    expect(renderToStaticMarkup(createElement(SceneFoe, { foe, index: 0 }))).toContain('data-true-scale');
    expect(renderToStaticMarkup(createElement(AgentSprite, { look, cls: 'barbarian' }))).not.toContain('data-true-scale');
  });
  it('the scene sets the human unit and drops the box sizes while trueScale is on', () => {
    expect(readFileSync('src/v04/ui/siteVisit/siteVisit.css', 'utf8')).toMatch(/\.sv-actor \{[^}]*--true-human: 96px/);
    const battle = readFileSync('src/v04/ui/siteVisit/SideScrollBattle.tsx', 'utf8');
    expect(battle).toContain("featureOn('trueScale') ? '' : `sv-${s.size");
    for (const scene of [battle, readFileSync('src/v04/ui/siteVisit/SiteVisitScreen.tsx', 'utf8')]) expect(scene).not.toMatch(/<AgentSprite|<FoeSprite[^>]*index=\{k\}/);
  });
});
