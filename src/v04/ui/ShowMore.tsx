import { useEffect, useState } from 'react';

/**
 * v0.9.2 R-005 (REX-04, doc 32 §4.2): late-game lists (1,681 items, 499 monsters) froze the main thread for seconds
 * because every cell rendered at once. Render the first `PAGE` and add "Show more"; sorting and filtering still run
 * over the whole list first, so the first page is always the best of everything. Full windowing can come later.
 */
export const PAGE = 60;
/** How many of a list to render; starts again at one page whenever `reset` (the filter and sort) changes. */
export function usePaged(reset: string, page = PAGE): [number, () => void] {
  const [limit, setLimit] = useState(page);
  useEffect(() => { setLimit(page); }, [reset, page]);
  return [limit, () => setLimit(l => l + page)];
}
/** The "Show more" button under a paged list, or nothing when everything is on screen. */
export function ShowMore({ shown, total, onMore, noun }: { shown: number; total: number; onMore: () => void; noun: string }) {
  if (shown >= total) return null;
  return <button type="button" className="v4-secondary v92-show-more" data-show-more onClick={onMore}>
    Show more <small>{shown} of {total} {noun} shown</small>
  </button>;
}
