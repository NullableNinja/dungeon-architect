/**
 * S7, M6 (DA-056): the journal's entry point, a book in the map's header. It opens S5's JournalPaper (./JournalPaper),
 * which shows the story threads as facts: nothing says what to do next, links to a place, ranks or counts down.
 */
import { v05File } from '../../v04/ui/artFiles';

export const journalIcon = (): string | undefined => v05File('ui', 'ui-handbook');

export function JournalButton({ onOpen, btnRef }: { onOpen: () => void; btnRef?: React.Ref<HTMLButtonElement> }) {
  const icon = journalIcon();
  return <button type="button" className="wm-journal-btn" data-journal-open onClick={onOpen} ref={btnRef}>
    {icon ? <img src={icon} alt="" draggable={false} /> : <i className="wm-book" aria-hidden="true" />}
    <span>Journal</span>
  </button>;
}
