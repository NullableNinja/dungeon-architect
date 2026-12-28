// v1.0 E6 (I1, entry budget): the walkthrough layer's own copy (the premise card, the Skip tour sheet, the tour chip).
// Only the lazy IntroLayer reads it, so it loads with that layer, not in the entry.
import type { BeatId } from './beats';

/** Premise copy (b0). */
export const PREMISE = {
  title: 'Welcome to middle management',
  line: 'Heroes want your gold. Your monsters disagree. We bill both.',
  action: 'Continue', // docs/95: Pip's first pop-up (b0.pip) carries "Defend the Basement"
  skip: "I've played before · skip the tour",
} as const;
/** The Skip tour confirm sheet (§7). */
export const SKIP_COPY = { chip: 'Skip tour', menu: 'Tour {n} of {total} · I know my way around', confirm: 'Skip the tour? Everything it would show opens now.', yes: 'Skip tour', no: 'Keep going' } as const;
/** "Tour n of 12" for the walkthrough's top chip (the prototype's numbering: one step per main beat). */
export const TOUR_STEPS = 12;
export const TOUR_STEP: Record<BeatId, number> = { b0: 1, b1: 2, b1a: 2, b1b: 2, b1c: 2, b2: 3, b4: 4, b5: 5, b3: 6, b6: 7, b7: 8, b8: 9, b9: 10, b9c: 10, b10: 11, b11: 12 };
/** The lead's audit A05: Skip tour lives in the Menu (no floating pill). The Menu row fires this; IntroLayer opens the confirm. */
export const INTRO_SKIP_EVENT = 'da:intro-skip';
