import { button, dismissSpeaker, expect, readCompany } from './session.mjs';

/** v1.0 UX pass 2: the Big Call card (once per raid, a modal choice at one fork; its corridors are the same "Choose a corridor" group). */
export const bigCallCard = page => page.locator('[data-big-call]');

export function firstOffer(page, stage) {
  switch (stage) {
    // docs/96 (`raidCalm`): no panel over the board; the corridor tiles are the buttons (the Big Call keeps its group)
    case 'fork': return page.getByRole('group', { name: 'Choose a corridor' }).getByRole('button').first()
      .or(page.locator('.v5-raid.is-calm:not(:has([data-big-call])) .bs-tap.fork-option').first());
    // docs/96 (`raidCalm`): a card choice is compact cards in the action zone; a tap opens one and its Pick button takes it
    case 'pick': return page.locator('.v5-sheet').filter({ has: page.getByRole('heading', { name: /^card shrine/i }) }).getByRole('button').first().or(page.locator('[data-calm-cards] [data-calm-card]:not([aria-disabled="true"])').first());
    case 'memo': return page.locator('.v5-memo button:not([disabled])').first().or(page.locator('[data-calm-cards] [data-calm-card]:not([aria-disabled="true"])').first()); // an option can be greyed out (e.g. a heal when nobody is hurt)
    case 'build': return page.getByRole('dialog', { name: /^build site/i }).getByRole('radio').first().or(page.locator('[data-calm-cards] [data-calm-card]:not([aria-disabled="true"])').first());
    // The battle's own "Skip to the result" (S2; was "Skip ›"; the orientation coach chip has a plain "Skip" that can be up at the same time).
    case 'battle': return page.locator('.v4-battle-controls').getByRole('button', { name: /^skip(?: to the result)?\s*›?$/i });
    case 'roll': return button(page, /^(?:boss! )?roll dice$/i); // v1.0 W5: named by its visible text
    default: throw new Error(`Unsupported raid stage: ${stage}`);
  }
}

function raidProgress(company) {
  const raid = company?.raid;
  return raid ? [raid.stage, raid.turn, raid.pos, raid.log.length, raid.fork?.at].join('/') : 'outcome';
}

export async function advanceRaid(page, company, action) {
  await dismissSpeaker(page); // S5: a party's line can hold the screen (a player taps Continue)
  const stage = company.raid.stage;
  const before = raidProgress(company);
  const progressed = async () => raidProgress(await readCompany(page)) !== before;
  if (stage === 'battle') {
    // The battle can finish during a screenshot or between locating Skip and the tap.
    await expect.poll(async () => await action.isVisible() || await progressed()).toBe(true);
    if (await progressed()) return;
    try {
      await action.tap({ timeout: 2_500 });
    } catch (error) {
      if (!await progressed()) throw error;
    }
  } else {
    await action.tap();
  }
  const take = page.locator('[data-calm-take]');
  if (await take.isVisible().catch(() => false)) await take.tap(); // calm: the opened card's Pick
  else if (stage === 'build') await button(page, /^sign off on this job$/i).tap();
  await expect.poll(progressed, { message: `after ${stage} action` }).toBe(true);
}
