// @vitest-environment jsdom
// C3 (docs/90): the acts layer — an act's cards, a beat line once, nothing over a raid, and the walkthrough's premise
// carrying Act 1's opening card.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { setFeature } from '../src/v04/engine/features';
import { actsSync } from '../src/v04/engine/acts/sync';
import { ACTS } from '../src/v04/engine/acts/content';
import { ActsLayer, BEAT_MS } from '../src/v04/ui/acts/ActsLayer';
import { IntroLayer } from '../src/v04/ui/intro/IntroLayer';
import { resetGuide } from '../src/v04/ui/guide/queue';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement, root: Root;
let company: CompanyState;
const act = vi.fn((fn: (c: CompanyState) => CompanyState) => { company = actsSync(fn(company)); });
const draw = () => reactAct(() => { root.render(<ActsLayer company={company} act={act} />); });
const click = (el: Element | null) => reactAct(() => { (el as HTMLElement).click(); });

beforeEach(() => {
  setFeature('acts', true);
  setFeature('intro', false); // v0.36.1: the walkthrough ships live; the cases that want it set it on
  resetGuide();
  act.mockClear();
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
});
afterEach(() => {
  reactAct(() => root.unmount()); host.remove();
  setFeature('acts', null); setFeature('intro', null);
  vi.useRealTimers();
});

describe('ActsLayer', () => {
  it('an old save lands in Act 2: its arrival cards, then the first beat line, each once', async () => {
    company = actsSync(newCompany('v1-acts-ui', 0));
    await draw();
    const card = document.querySelector('[data-act-card="a2.intro"]');
    expect(card?.textContent).toContain(ACTS[1]!.intro_cards[0]!.title);
    click(document.querySelector('.ix-go')); await draw();
    expect(document.querySelector('[data-act-card="a2.intro"]')?.textContent).toContain(ACTS[1]!.intro_cards[1]!.title);
    click(document.querySelector('.ix-go')); await draw();
    expect(company.acts?.seen).toContain('a2.intro');
    const beat = document.querySelector('[data-act-beat="a2:0"]');
    expect(beat?.textContent).toContain(ACTS[1]!.beats[0]!.line);
    click(beat); await draw();
    expect(company.acts?.seen).toContain('a2:0');
    expect(document.querySelector('[data-act-beat], [data-act-card]')).toBeNull();
  });
  it('a beat line files itself after a while', async () => {
    vi.useFakeTimers();
    company = actsSync(newPlayerCompany('v1-acts-ui'));
    company = { ...company, acts: { ...company.acts!, seen: ['a1.intro'] } };
    await draw();
    expect(document.querySelector('[data-act-beat="a1:0"]')).not.toBeNull();
    await reactAct(async () => { vi.advanceTimersByTime(BEAT_MS + 10); });
    expect(company.acts?.seen).toContain('a1:0');
  });
  it('the cards wait while another modal is open (the away sheet), then show', async () => {
    company = actsSync(newCompany('v1-acts-ui', 0));
    const sheet = document.createElement('div'); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); document.body.appendChild(sheet);
    await draw();
    expect(document.querySelector('[data-act-card]')).toBeNull();
    await reactAct(async () => { sheet.remove(); await Promise.resolve(); });
    await draw();
    expect(document.querySelector('[data-act-card="a2.intro"]')).not.toBeNull();
  });
  it('nothing shows over a raid or a result', async () => {
    company = actsSync(newCompany('v1-acts-ui', 0));
    company = { ...company, lastOutcome: {} as never };
    await draw();
    expect(document.querySelector('[data-act-card]')).toBeNull();
  });
  it('with the walkthrough on, the premise is Act 1\'s opening card and the acts layer stays quiet', async () => {
    setFeature('intro', true);
    company = newPlayerCompany('v1-acts-ui');
    await reactAct(() => { root.render(<><IntroLayer company={company} act={act} onDefend={() => {}} /><ActsLayer company={company} act={act} /></>); });
    const premise = document.querySelector('.ix-premise');
    expect(premise?.textContent).toContain(ACTS[0]!.intro_cards[0]!.title);
    expect(premise?.textContent).toContain(ACTS[0]!.intro_cards[1]!.body);
    expect(document.querySelectorAll('[data-act-beat]').length).toBe(0);
  });
});
