/**
 * E2 · the Endless floor-plan editor (doc 71 §3.4): **the Remodel editor as it is** (`FranchiseEditor`), mounted on the
 * engine's shim (`endlessShim`): the Endless floor plan is the only dungeon it sees, so every rule, preview, tray and
 * layout code is Remodel's. Its act brings each confirmed edit back with `endlessUnshim` (which also refuses a shape
 * renovation: the shape comes with the board).
 */
import { lazy, Suspense, useCallback, useMemo } from 'react';
import type { CompanyState } from '../../engine/company';
import { boardDef, endlessShim, endlessUnshim } from '../../engine/endless';
import { boardName } from './BoardPicker';
import type { Act } from '../act';
import { useMusicRoute } from '../music';

const FranchiseEditor = lazy(() => import('../FranchiseEditor').then(m => ({ default: m.FranchiseEditor })));

export function EndlessBuilder({ company, act, onClose }: { company: CompanyState; act: Act; onClose: () => void }) {
  const view = useMemo(() => endlessShim(company), [company]);
  useMusicRoute('endless.builder'); // doc 77: the builder (= Remodel) bed
  const shimAct: Act = useCallback((fn, sfx) => act(c => {
    const s = endlessShim(c);
    if (!s) throw new Error('The Endless Dungeon is not open yet.');
    return endlessUnshim(c, fn(s.company));
  }, sfx), [act]);
  if (!view) return null;
  const b = boardDef(company.endless!.board);
  return <div className="ed-builder" data-endless-builder><Suspense fallback={null}><FranchiseEditor company={view.company} act={shimAct} n={view.n} onClose={onClose} endless={{ title: b ? boardName(b) : 'The Endless Dungeon' }} /></Suspense></div>;
}
