import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PREVIEW_ENTRIES, PreviewHub, previewHubHidden } from '../src/v04/ui/preview/PreviewHub';
import { FEATURES, setFeature } from '../src/v04/engine/features';
import { newCompany, type CompanyState } from '../src/v04/engine/company';

describe('doc 78 §6: the preview hub', () => {
  it('every previewEntry is gated by a real switch', () => {
    for (const e of PREVIEW_ENTRIES) expect(Object.keys(FEATURES)).toContain(e.id);
  });
});

describe('Q1-020: the "New · N" button never covers a raid, its results or the walkthrough', () => {
  const base = newCompany('q1-020');
  afterEach(() => { setFeature('store', null); setFeature('intro', null); });
  it('hides during a raid, on the Dungeons results and while the walkthrough runs', () => {
    expect(previewHubHidden(base, 'town')).toBe(false);
    expect(previewHubHidden({ ...base, raid: {} as CompanyState['raid'] }, 'town')).toBe(true);
    const done = { ...base, lastOutcome: {} as CompanyState['lastOutcome'] };
    expect(previewHubHidden(done, 'dungeons')).toBe(true);
    expect(previewHubHidden(done, 'crew')).toBe(false);
    setFeature('intro', true);
    expect(previewHubHidden({ ...base, intro: { done: false, skipped: false } as unknown as CompanyState['intro'] }, 'town')).toBe(true);
    expect(previewHubHidden({ ...base, intro: { done: false, skipped: true } as unknown as CompanyState['intro'] }, 'town')).toBe(false);
  });
  it('renders no button when hidden; its name starts with its visible text', () => {
    setFeature('store', true);
    const shown = renderToStaticMarkup(<PreviewHub company={base} act={() => {}} />);
    const m = /aria-label="([^"]+)">([^<]+)<\/button>/.exec(shown.replace(/<!-- -->/g, ''));
    expect(m?.[1]).toMatch(/^New · \d+: new features in preview$/);
    expect(m![1]!.startsWith(m![2]!)).toBe(true);
    expect(renderToStaticMarkup(<PreviewHub company={base} act={() => {}} hidden />)).not.toContain('pv-fab');
  });
});
