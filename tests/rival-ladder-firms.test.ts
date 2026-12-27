// C2 (ChatGPT's catalog, the lead's ruling 2026-12-27): the rival ladder's 100 firms. Each class's ten firms map to its
// levels 1–100, ten levels a firm ending in its CEO trip; a ladder trip's visit names the firm, plays in its premises,
// hangs its signs and speaks its CEO's lines over the chapter's fight; the milestone line shows on a 10th level.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { CLASSIFICATIONS, ladderChapter, ladderName } from '../src/v04/engine/rivalLadder';
import { LADDER_CLASSES, LADDER_FIRMS, ladderClassInfo, ladderFirm, ladderMilestoneLine, ladderRival } from '../src/v04/engine/rivalLadderFirms';
import { beginVisit, phaseLine, reportMilestone, reportRival, visitRival } from '../src/v04/engine/siteVisit';
import { rivalOf } from '../src/v04/engine/siteVisitRivals';
import { siteCompany } from '../tools/sim/siteVisit';

const hero = { card: 'card-mage', cls: 'mage' as const, name: 'Agent', look: 'a' };
beforeEach(() => { setFeature('rivalLadder', true); });
afterEach(() => { setFeature('rivalLadder', null); });

describe('C2 firms on the ladder', () => {
  it('each class\u2019s ten firms map to its levels 1\u2013100, in order, ten levels each', () => {
    expect(LADDER_CLASSES.map(c => c.name)).toEqual([...CLASSIFICATIONS]);
    for (let k = 0; k < 10; k++) {
      const own = LADDER_FIRMS.filter(f => f.class === LADDER_CLASSES[k]!.id);
      expect(own).toHaveLength(10);
      const seen = Array.from({ length: 100 }, (_, i) => ladderFirm(k * 100 + i + 1));
      expect([...new Set(seen.map(f => f.id))]).toEqual(own.map(f => f.id));
      for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) expect(seen[j * 10 + i]!.id).toBe(own[j]!.id);
      expect(ladderClassInfo(k * 100 + 1)).toBe(LADDER_CLASSES[k]);
    }
    expect(ladderFirm(1001).id).toBe(ladderFirm(1000).id);
  });
  it('the level\u2019s name is its class, number and firm; the milestone line shows on every 10th level only', () => {
    expect(ladderName(1)).toBe(`Startups 1 \u00b7 ${LADDER_FIRMS[0]!.name}`);
    expect(ladderName(115)).toBe(`Local Firms 15 \u00b7 ${LADDER_FIRMS[11]!.name}`);
    for (let l = 1; l <= 1000; l++) expect(ladderMilestoneLine(l)).toBe(l % 10 === 0 ? ladderFirm(l).milestone : null);
  });
  it('the overlay keeps the chapter\u2019s fight, takes the firm\u2019s copy, and never names the chapter\u2019s firm', () => {
    for (const level of [1, 10, 57, 101, 999]) {
      const base = rivalOf(ladderChapter(level)), f = ladderFirm(level), r = ladderRival(level, base);
      expect(r).toMatchObject({ id: base.id, chapter: base.chapter, name: f.name, short: f.short, tune: base.tune, elites: base.elites, events: base.events });
      expect(r.premises).toEqual([f.premises[0], f.premises[1] ?? f.premises[0]]);
      expect(r.ceo).toMatchObject({ name: f.ceo.name, title: f.ceo.title, quote: f.ceo.intro, exit: f.ceo.defeat, phases: base.ceo.phases, stats: base.ceo.stats });
      expect(r.ceo.lines?.victory).toBe(f.ceo.victory);
      const copy = JSON.stringify([r.story, r.gossip, r.dossier, r.line, r.trade]);
      expect(copy.includes(base.name), `${level}: ${base.name}`).toBe(false);
    }
  });
});

describe('C2 firms in a ladder trip', () => {
  it('the visit and its report name the firm; the CEO phase card names the firm\u2019s CEO; a chapter visit is unchanged', () => {
    const c: CompanyState = { ...siteCompany('c2-trip'), rivalLadder: { best: 9, current: 10 } };
    const v = beginVisit(c, hero, 0).siteVisit!;
    expect(v.ladder).toBe(10);
    const f = ladderFirm(10);
    expect(visitRival(v).name).toBe(f.name);
    expect(phaseLine({ ...v, day: 30 }, 1)).toContain(f.ceo.name);
    const chapterVisit = beginVisit(c, hero, 0, { chapter: 1 }).siteVisit!; // a named chapter plays as before
    expect(chapterVisit.ladder).toBeUndefined();
    expect(visitRival(chapterVisit)).toBe(rivalOf(chapterVisit.chapter));
    const report = { chapter: v.chapter, ladder: { level: 10, completed: true } } as Parameters<typeof reportRival>[0];
    expect(reportRival(report).name).toBe(f.name);
    expect(reportMilestone(report)).toBe(f.milestone);
    expect(reportMilestone({ ladder: { level: 10, completed: false } } as never)).toBeNull();
    expect(reportMilestone({ ladder: { level: 9, completed: true } } as never)).toBeNull();
  });
});

describe('C2 firms stay out of the entry bundle', () => {
  it('only lazy modules import the firm catalog', () => {
    const importers = ['src/v04/engine/rivalLadderFirms.ts'];
    for (const f of ['src/v04/engine/rivalLadder.ts', 'src/v04/engine/siteVisit.ts']) expect(readFileSync(f, 'utf8')).toMatch(/from '\.\/rivalLadderFirms'/);
    expect(readFileSync(importers[0]!, 'utf8')).toMatch(/content\/rivalLadder\/firms\.json/);
    for (const eager of ['src/v04/engine/save.ts', 'src/v04/engine/raid.ts', 'src/v04/engine/caps.ts', 'src/v04/engine/leapfrog.ts', 'src/v04/ui/V04App.tsx', 'src/main.tsx']) {
      expect(readFileSync(eager, 'utf8'), eager).not.toMatch(/rivalLadderFirms|rivalLadder\/firms\.json/);
    }
  });
});
