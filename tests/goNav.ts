// K1: unit-test navigation in the GO-bar world (v0.34: ‹ Back · GO · Town, six buildings on the Town). A player reaches
// a room from the Town: the bar's Town button, then the building's card. The Blacksmith and Rank open from Head Office's
// desk and the HUD's rank ring. Used by the app-level jsdom tests that walked the old tab bar.
export type GoRoom = 'town' | 'dungeons' | 'crew' | 'hq' | 'hire' | 'gear' | 'company';
const HUB: Partial<Record<GoRoom, string>> = { dungeons: 'dungeons', crew: 'mixer', hq: 'headoffice', hire: 'tavern' };

export const goBar = () => document.querySelector<HTMLElement>('nav[aria-label="Main"].k-gobar');
export const goTown = () => document.querySelector<HTMLButtonElement>('.k-gobar-town');
export const goBack = () => document.querySelector<HTMLButtonElement>('.k-gobar-back');
export const goButton = () => document.querySelector<HTMLButtonElement>('.k-gobar-go');

/** Walk to `room` as a player would; `click` is the test's own act-wrapped click (it settles the app). */
export async function goTo(room: GoRoom, click: (el: Element | null | undefined) => Promise<void>): Promise<void> {
  if (room === 'company') { await click(document.querySelector('.ds-hud .ds-rank')); return; }
  if (room === 'gear') {
    await goTo('hq', click);
    await click(document.querySelector('[data-hq="gear"]'));
    return;
  }
  await click(goTown());
  if (room === 'town') return;
  // S7 (docs/93, `townCompact` live): the compact Town shows one detail card for the selected building; its tab selects it.
  const tab = document.querySelector(`[role="tab"][data-hub-tab="${HUB[room]}"]`);
  if (tab && tab.getAttribute('aria-selected') !== 'true') await click(tab);
  await click(document.querySelector(`.tw-card[data-hub="${HUB[room]}"] .tw-card-body, .tw-dcard[data-hub="${HUB[room]}"] .tw-card-body`));
}
