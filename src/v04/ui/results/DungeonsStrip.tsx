/**
 * Package A: the one strip under the Dungeons header (one mount in HomeScreen.tsx): the dungeon's rank track (05) and,
 * from 07, the Special Projects chip. Headquarters only; nothing renders in a division.
 */
import type { CompanyState } from '../../engine/company';
import { activeDivision } from '../../engine/divisions';
import type { Act } from '../act';
import { RankTrack } from './Stars';
import { ProjectsChip } from './Projects';

export function DungeonsStrip({ company, act, n }: { company: CompanyState; act: Act; n: number }) {
  if (activeDivision(company) !== 'hq') return null;
  return <div className="pa-strip" data-pkga="strip"><RankTrack company={company} act={act} n={n} /><ProjectsChip company={company} act={act} /></div>;
}
