// Small helpers the Town's street, cards and compact line share (kept out of TownScreen so the compact chunk can use
// them without importing the screen).
import { featureOn } from '../../engine/features';
import { artIdOf, stageArtId, standsIn } from './buildings';
import { TAVERN_ACT1, type HubAction, type HubCard } from './hub';

/** docs/93: the compact Town shows the Act 1 Tavern as itself, dimmed, with its "Under new management" notice. */
export const actClosed = (h: HubCard): boolean => h.locked === TAVERN_ACT1 && featureOn('townCompact') && artIdOf(h.art) !== 'lot';
/** The notice's words ("Under new management"). */
export const closedNotice = TAVERN_ACT1.split(' · ')[0]!;
/** The art a building draws: its own facade, else the lot as a stand-in with its name on the board. */
export const artOf = (h: HubCard): string => (actClosed(h) ? artIdOf(h.art) : h.locked ? 'lot' : stageArtId(artIdOf(h.art), h.lv?.level)); // A1 BL1 (DEMO-1 merge): the facade for the building's level
/** The Mixer and S5 facades stand in until their files land. */
export const standIn = (h: HubCard): boolean => !h.locked && (h.art === 'lot' || standsIn(h.art));
/** An action's button text, with its price. */
export const actionText = (a: HubAction): string => (a.price ? `${a.label} · ${a.price}` : a.label);
