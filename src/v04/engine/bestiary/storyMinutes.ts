import type { ThemeId } from '../types';

/**
 * E4b (docs/75 §6, cycle two): the Board minutes. From Dungeon 14 the climb repeats in a second building; the player is
 * Acting Chairman and the Landlord wants the rent the old Chairman never paid. Each second-building clear gets one
 * line of minutes from that floor's Lord, so nothing repeats; the top floor gets a full beat again. Later buildings
 * reuse these with the building's number (the Landlord owns them all).
 *
 * DRAFT canon, written by E4b at the lead's request (2026-12-26) to replace the placeholder; for the narrative owner
 * and Tommy (doc 10, V9). House voice: no exclamation marks, no emoji, no "bones".
 */
export interface MinuteLine { speaker: string; line: string }

/** One minute per floor of the second building (D14–D25). Speakers are the Lords' names in bestiary.json. */
export const CYCLE_TWO_MINUTES: Readonly<Partial<Record<ThemeId, MinuteLine>>> = {
  basement: { speaker: 'Baron Grundel of the Boiler', line: 'The second boiler is not switched on either. The Landlord\'s surveyor asked to see it. Motion to lose the surveyor: carried.' },
  crypt: { speaker: 'Countess Morta Ledgerbone', line: 'Six hundred years of rent, plus interest, plus my fee for working it out. I have not enjoyed a sum this much in centuries.' },
  vault: { speaker: 'Grand Treasurer Brassmaw', line: 'The rent was never paid. The money was never spent either. Where it went is not for the minutes.' },
  sewer: { speaker: 'Lady Sludgemire', line: 'The Landlord\'s letters come down the pipe from the Executive Floor. I have asked them to wipe their feet.' },
  foundry: { speaker: 'Forge Lord Clangrift', line: 'Built the Acting Chairman a second chair. Same as the first. Nobody sits in either until the shift is over.' },
  tower: { speaker: 'Archdirector Vellumspark', line: 'A counter-claim against the Landlord, on form 401-B. Thirty pages. Page thirty says no.' },
  parking: { speaker: 'Warden Clampjaw', line: 'Ticketed the Landlord\'s carriage. He paid it at once. The Board finds that more worrying than if he had not.' },
  callcentre: { speaker: 'Duchess Queuella Holdwell', line: 'The Landlord is on hold. He has been very patient. Too patient, if you ask me.' },
  servers: { speaker: 'Lord Rootkit Vexbyte', line: 'Restored the old Chairman\'s calendar. Six centuries of one entry: back in five minutes. Switched it off and on again. Same entry.' },
  hr: { speaker: 'Madame Grievance Thornquill', line: 'Opened a file on the Landlord. One already existed. It is older than the building.' },
  marketing: { speaker: 'Vicereine Spinwell Glossmaw', line: 'The arrears are now a long-term partnership. The Landlord has asked for that in writing, which is a bad sign.' },
  legal: { speaker: 'Archbarrister Clauseworth Hexwrit', line: 'Clause 1 of the lease: the tenant pays rent. Clause 401: the tenant becomes Chairman. The Board would like to meet whoever drafted both.' },
};

/** The full beat at the second building's top floor (D26), and at every later building's top floor. */
export const TOP_FLOOR_AGAIN: { memo: MinuteLine[]; next: string } = {
  memo: [
    { speaker: 'Office of the Chairman', line: 'This message was scheduled for the top of the second building. I am back in five minutes. Please keep the chair warm.' },
    { speaker: 'Lord Tarquin Gilt-Hornsby', line: 'Uncle\'s office has a second door. It says Landlord on it. It only opens from his side.' },
    { speaker: 'Ms Pennywhistle Sharpe', line: 'A letter came under it, addressed to the Acting Chairman, care of the Chairman. It is a final notice.' },
  ],
  next: 'The Landlord owns the next building as well. It starts in the Basement. So does the rent.',
};

/** Roman numerals for building numbers ("Basement III"). */
const roman = (n: number) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] ?? String(n);

/**
 * The minute for a floor in building `cycle` (2 or more). The second building reads as written; later buildings keep
 * the floor's line and add which building it is, so a long climb never shows a bare repeat.
 */
export function minuteFor(theme: ThemeId, cycle: number): MinuteLine | undefined {
  const m = CYCLE_TWO_MINUTES[theme];
  if (!m) return undefined;
  return cycle <= 2 ? m : { speaker: m.speaker, line: `Building ${roman(cycle)}, for the record: ${m.line}` };
}
