import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { startRaid } from '../src/v04/engine/raid';
import { COACH, COACH_IDS, EXPLAINERS, EXPLAINER_IDS, GLOSSARY, GLOSSARY_TERMS, HANDBOOK, LIMITS, PAGE_IDS, PLACEHOLDER, glossaryLine, handbookPage, mergeHandbook } from '../src/v04/ui/help/handbook';
import { coachStep, explainerDue, hasSeen, markSeen, orientationOfferDue, pageHidden, requestOrientation } from '../src/v04/ui/help/seen';
import { Explainer, HelpButton, OrientationOffer, Term } from '../src/v04/ui/help/Help';
import { HandbookDrawer } from '../src/v04/ui/help/HandbookDrawer';
import { questionOf } from '../src/v04/ui/help/questions'; // v1.0 S6 // v1.0 W8 C10: the drawer is its own chunk
import { PH_PAGE_TITLES, pageSection, pageTitle } from '../src/v04/ui/help/handbookCore';
import { Coach } from '../src/v04/ui/help/Coach';

const noop = () => {};
const withSeen = (c: CompanyState, seen: string[]) => ({ ...c, seen }) as CompanyState;
// v0.8 rollout: every department open, so the triggers are tested on their own (tests/v08-unlocks covers the gating).
const fresh = () => withSeen({ ...newCompany('help-seed'), prefs: { autoEquip: true, showAllFeatures: true } }, []);
const inRaid = () => startRaid(fresh(), 1);

describe('handbook copy', () => {
  it('every page id has a non-empty title, body and example within the limits', () => {
    expect(HANDBOOK.map(p => p.id)).toEqual([...PAGE_IDS]);
    for (const p of PLACEHOLDER.pages) {
      expect(p.title.trim(), p.id).not.toBe('');
      expect(p.body.trim(), p.id).not.toBe('');
      expect(p.example.trim(), p.id).not.toBe('');
      expect(p.title.length, `${p.id}.title`).toBeLessThanOrEqual(LIMITS.pageTitle);
      expect(p.body.length, `${p.id}.body`).toBeLessThanOrEqual(LIMITS.pageBody);
      expect(p.example.length, `${p.id}.example`).toBeLessThanOrEqual(LIMITS.pageExample);
    }
  });
  it('every coach mark and explainer is non-empty and within the limits', () => {
    for (const id of COACH_IDS) {
      expect(COACH[id]?.trim(), id).toBeTruthy();
      expect(PLACEHOLDER.coach[id].length, id).toBeLessThanOrEqual(LIMITS.coach);
    }
    for (const id of EXPLAINER_IDS) {
      expect(EXPLAINERS[id]?.title.trim(), id).toBeTruthy();
      expect(EXPLAINERS[id]?.body.trim(), id).toBeTruthy();
      expect(PLACEHOLDER.explainers[id].title.length, id).toBeLessThanOrEqual(LIMITS.explainerTitle);
      expect(PLACEHOLDER.explainers[id].body.length, id).toBeLessThanOrEqual(LIMITS.explainerBody);
    }
  });
  it('the glossary covers every term, case-insensitively', () => {
    for (const term of GLOSSARY_TERMS) {
      expect(GLOSSARY[term]?.trim(), term).toBeTruthy();
      expect(PLACEHOLDER.glossary[term].length, term).toBeLessThanOrEqual(LIMITS.glossary);
    }
    expect(glossaryLine('ticket booth')).toBe(GLOSSARY['Ticket Booth']);
    expect(glossaryLine('Paperclip')).toBeUndefined(); // v1.0 W4: Synergy is a term now
  });
  it('no emoji in the copy', () => {
    const all = JSON.stringify(PLACEHOLDER);
    expect(/\p{Extended_Pictographic}/u.test(all)).toBe(false);
  });
});

describe('handbook.json merge', () => {
  it('a valid handbook.json-shaped object overrides a page, a coach line, an explainer and a glossary term', () => {
    const merged = mergeHandbook({
      pages: [{ id: 'forks', title: 'Corridor Policy', body: 'Choose the corridor.', example: 'Left, into the spikes.' }],
      coach: [{ id: 'roll', line: 'Roll the die, please.' }],
      explainers: [{ id: 'cards', title: 'Training Day', body: 'Pick one of three.' }],
      glossary: { Overtime: 'Hits harder after action 60.' },
    });
    expect(merged.problems).toEqual([]);
    expect(merged.pages.find(p => p.id === 'forks')).toEqual({ id: 'forks', title: 'Corridor Policy', body: 'Choose the corridor.', example: 'Left, into the spikes.' });
    expect(merged.pages.find(p => p.id === 'raids')).toEqual(PLACEHOLDER.pages.find(p => p.id === 'raids'));
    expect(merged.coach.roll).toBe('Roll the die, please.');
    expect(merged.coach.fork).toBe(PLACEHOLDER.coach.fork); // v0.8 WP-04: 4 chips
    expect(merged.explainers.cards.title).toBe('Training Day');
    expect(merged.glossary.Overtime).toBe('Hits harder after action 60.');
    expect(merged.glossary.Shatter).toBe(PLACEHOLDER.glossary.Shatter);
  });
  it('rejects unknown ids, duplicates and over-long text per entry, keeping placeholders', () => {
    const merged = mergeHandbook({
      pages: [{ id: 'synergy', title: 'x', body: 'y', example: 'z' }, { id: 'raids', title: 'x'.repeat(40), body: 'y', example: 'z' }],
      coach: [{ id: 'roll', line: 'One.' }, { id: 'roll', line: 'Two.' }],
      glossary: { Paperclip: 'No.' }, // v1.0 W4: Synergy is a term now
    });
    expect(merged.problems.length).toBe(4);
    expect(merged.pages.find(p => p.id === 'raids')).toEqual(PLACEHOLDER.pages.find(p => p.id === 'raids'));
    expect(merged.coach.roll).toBe('One.');
    expect(mergeHandbook(null).problems).toEqual(['handbook.json must be an object']);
    expect(mergeHandbook(undefined).problems).toEqual([]);
  });
});

describe('seen flags', () => {
  it('markSeen is idempotent and hasSeen tolerates saves without the list', () => {
    const c = fresh();
    const once = markSeen(c, 'forks');
    expect(hasSeen(once, 'forks')).toBe(true);
    expect(markSeen(once, 'forks')).toBe(once);
    expect((markSeen(once, 'forks') as CompanyState & { seen: string[] }).seen).toEqual(['forks']);
    const { seen: _dropped, ...rest } = newCompany('legacy') as CompanyState & { seen?: string[] };
    const legacy = rest as CompanyState;
    expect(hasSeen(legacy, 'forks')).toBe(false);
    expect(hasSeen(markSeen(legacy, 'forks'), 'forks')).toBe(true);
  });
  it('requestOrientation clears the coach progress and asks for the tour', () => {
    const c = withSeen(fresh(), ['orientation', 'coach:intro', 'forks']);
    const asked = requestOrientation(c) as CompanyState & { seen: string[] };
    expect(asked.seen).toEqual(['forks', 'orientation-requested']);
  });
});

describe('Explainer', () => {
  it('renders nothing when seen and a dialog when not', () => {
    const c = fresh();
    expect(renderToStaticMarkup(<Explainer id="blacksmith" company={markSeen(c, 'blacksmith')} act={noop} />)).toBe('');
    const html = renderToStaticMarkup(<Explainer id="blacksmith" company={c} act={noop} />);
    expect(html).toContain('role="dialog"');
    expect(html).toContain(EXPLAINERS.blacksmith.title);
    expect(html).toContain('Got it');
    expect(renderToStaticMarkup(<Explainer id="blacksmith" company={c} act={noop} when={false} />)).toBe('');
  });
  it('explainerDue follows the triggers and stays quiet during the guided raid', () => {
    const veteran = withSeen({ ...fresh(), rank: 3, counters: { ...fresh().counters, raids: 5 } }, ['orientation']);
    expect(explainerDue(veteran, 'blacksmith')).toBe(true);
    expect(explainerDue(veteran, 'soul_tuning')).toBe(true);
    expect(explainerDue(veteran, 'managers')).toBe(false);
    expect(explainerDue(veteran, 'treasury', { chestAffordable: true })).toBe(true);
    expect(explainerDue(markSeen(veteran, 'blacksmith'), 'blacksmith')).toBe(false);
    expect(explainerDue({ ...fresh(), rank: 3 }, 'blacksmith')).toBe(false);
  });
});

describe('Coach', () => {
  // v0.8 WP-04: four one-line chips (roll, fork, battle, report) that advance on the action.
  it('renders the roll chip for a new company in a raid at turn 0', () => {
    const c = inRaid();
    expect(c.raid?.turn).toBe(0);
    const html = renderToStaticMarkup(<Coach company={c} act={noop} />);
    expect(html).toContain('role="status"');
    expect(html).toContain('data-step="roll"');
    expect(html).toContain('1/4');
    expect(html).toContain('Skip');
    expect(html).not.toContain('v6-drawer-scrim');
  });
  it('renders nothing when orientation is seen', () => {
    expect(renderToStaticMarkup(<Coach company={markSeen(inRaid(), 'orientation')} act={noop} />)).toBe('');
  });
  it('shows roll, fork and battle at their moments, and nothing for veterans unless forced', () => {
    const c = inRaid();
    expect(coachStep(c)).toBe('roll');
    expect(coachStep(markSeen(c, 'coach:roll'))).toBeNull();
    const fork = { ...c, raid: { ...c.raid!, stage: 'fork' as const } };
    expect(coachStep(fork)).toBe('fork');
    const battle = { ...c, raid: { ...c.raid!, stage: 'battle' as const } };
    expect(coachStep(battle)).toBe('battle');
    const pick = { ...c, raid: { ...c.raid!, stage: 'pick' as const } };
    expect(coachStep(pick)).toBeNull();
    const veteran = { ...c, counters: { ...c.counters, raids: 4 } };
    expect(coachStep(veteran)).toBeNull();
    expect(coachStep(veteran, true)).toBe('roll');
    expect(coachStep(requestOrientation(veteran))).toBe('roll');
  });
});

describe('OrientationOffer and help drawers', () => {
  it('OrientationOffer shows for a company with 3 raids and no seen flags', () => {
    const c = withSeen({ ...fresh(), counters: { ...fresh().counters, raids: 3 } }, []);
    expect(orientationOfferDue(c)).toBe(true);
    const html = renderToStaticMarkup(<OrientationOffer company={c} act={noop} onStart={noop} />);
    expect(html).toContain('Take the 2-minute orientation');
    expect(html).toContain('No thanks');
    expect(renderToStaticMarkup(<OrientationOffer company={markSeen(c, 'orientation-offer')} act={noop} onStart={noop} />)).toBe('');
    expect(renderToStaticMarkup(<OrientationOffer company={fresh()} act={noop} onStart={noop} />)).toBe('');
  });
  it('HelpButton, HandbookDrawer and Term render', () => {
    const markupText = (text: string) => renderToStaticMarkup(<>{text}</>);
    const helpLabel = markupText(`Help: ${handbookPage('forks').title}`);
    expect(renderToStaticMarkup(<HelpButton topic="forks" />)).toContain(`aria-label="${helpLabel}"`);
    const book = renderToStaticMarkup(<HandbookDrawer open onClose={noop} onReplayOrientation={noop} />);
    for (const p of HANDBOOK) if (!pageHidden(undefined, p.id)) expect(book).toContain(markupText(questionOf(p.id)!)); // v1.0 B7: Package A pages wait for their feature; v1.0 S6: listed by their question
    expect(book).toContain('Replay orientation');
    const page = renderToStaticMarkup(<HandbookDrawer open onClose={noop} initial="treasury" />);
    expect(page).toContain(markupText(handbookPage('treasury').example));
    expect(renderToStaticMarkup(<Term word="Overtime" />)).toContain('v6h-term-word');
    expect(renderToStaticMarkup(<Term word="Paperclip" />)).toBe('Paperclip'); // v1.0 W4: Synergy is a term now
  });
  it('v1.0 W8 C10: the first-screen half agrees with the page bodies (titles, sections, order)', () => {
    expect(Object.keys(PH_PAGE_TITLES)).toEqual([...PAGE_IDS]);
    expect(PLACEHOLDER.pages.map(p => [p.id, p.title])).toEqual(Object.entries(PH_PAGE_TITLES));
    HANDBOOK.forEach((p, i) => { expect(pageTitle(p.id)).toBe(p.title); expect(pageSection(p.id)).toBe(`§${i + 1}`); });
  });
});
