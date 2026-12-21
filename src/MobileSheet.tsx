import { useLayoutEffect, useRef, type ReactNode } from 'react';

/** A native dialog provides keyboard focus containment and Escape dismissal.
 * It is scoped visually to the game's portrait frame, not a new route.
 */
export function MobileSheet({ title, onClose, children, variant = 'sheet' }: {
  title: string; onClose: () => void; children: ReactNode; variant?: 'sheet' | 'theater' | 'receipt' | 'company' | 'detail';
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);
  return (
    <dialog ref={dialog} className={`mobile-sheet ${variant === 'sheet' ? '' : variant==='company'?'company-dialog':`scene-dialog ${variant}-dialog`}`} aria-labelledby="sheet-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}>
      <div className="sheet-header">
        <div className="sheet-grip" aria-hidden="true" />
        <h2 id="sheet-title">{title}</h2>
        <button type="button" className="sheet-close" aria-label={variant==='theater'?'Return to board':'Close panel'} onClick={onClose}>×</button>
      </div>
      <div className="sheet-content board-actions">{children}</div>
    </dialog>
  );
}
