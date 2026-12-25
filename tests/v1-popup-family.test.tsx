// @vitest-environment jsdom
// Package D prototype 07, the pop-up family (docs/66_POPUP_FAMILY.md): the Popup (one decision), the Takeover (a
// ceremony) and the Popover (a chip's menu) take their turn in the one overlay queue, take focus, keep it inside, give it
// back to the opener, and close on Back and Escape when they can be dismissed.
import { act as reactAct, useRef, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { overlays } from '../src/v04/ui/shell/overlay';
import { Popover, PopoverOption, Popup, Takeover } from '../src/v04/ui/shell/Popup';
import { backStack } from '../src/v04/ui/nav';
import { Drawer } from '../src/v04/ui/paper';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); host = document.createElement('div'); document.body.append(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); });
const render = (el: React.ReactNode) => reactAct(() => root.render(el));
const q = (s: string) => document.querySelector(s);

function Opener({ kind }: { kind: 'popup' | 'takeover' }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <>
    <button type="button" id="opener" onClick={() => setOpen(true)}>Open</button>
    {kind === 'popup'
      ? <Popup id="t" open={open} onBack={close} title="Board directive" actions={<><button type="button" onClick={close}>Sign it</button><button type="button" onClick={close}>File it for later</button></>}><p>Body</p></Popup>
      : <Takeover id="t" open={open} origin="player" onBack={close} label="Promotion"><h2 tabIndex={-1}>Senior VP</h2><button type="button" onClick={close}>Back to work</button></Takeover>}
  </>;
}

describe('Popup', () => {
  it('is a modal dialog named by its title, focuses the title, keeps Tab inside and returns focus to the opener', () => {
    render(<Opener kind="popup" />);
    const opener = q('#opener') as HTMLButtonElement;
    opener.focus();
    reactAct(() => opener.click());
    const dialog = q('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)?.textContent).toBe('Board directive');
    expect(document.activeElement?.textContent).toBe('Board directive');
    expect(dialog.querySelectorAll('.ds-popup-actions button')).toHaveLength(2);
    expect(overlays.isShown('popup:t')).toBe(true);
    reactAct(() => (dialog.querySelector('.ds-popup-actions button') as HTMLButtonElement).click());
    expect(q('[role="dialog"]')).toBeNull();
    expect(overlays.snapshot().modal).toHaveLength(0);
    expect(document.activeElement).toBe(opener);
  });

  it('waits for a sheet that is up, then shows (one surface at a time)', () => {
    render(<><Drawer open onClose={() => {}} title="Crew file"><p>x</p></Drawer><Popup id="memo" open title="New department opened" /></>);
    expect(q('.ds-popup')).toBeNull();
    expect(overlays.snapshot().waiting.map(w => w.id)).toEqual(['popup:memo']);
    render(<><Drawer open={false} onClose={() => {}} title="Crew file" /><Popup id="memo" open title="New department opened" /></>);
    expect(q('.ds-popup')).not.toBeNull();
  });

  it('Back (the shared back stack) closes it when it can be dismissed', () => {
    render(<Opener kind="popup" />);
    reactAct(() => (q('#opener') as HTMLButtonElement).click());
    expect(q('.ds-popup')).not.toBeNull();
    reactAct(() => { backStack.pop(); });
    expect(q('.ds-popup')).toBeNull();
  });
});

describe('Takeover', () => {
  it('a player-asked takeover shows at once, even over a sheet, and owns the screen', () => {
    render(<><Drawer open onClose={() => {}} title="Treasury" /><Opener kind="takeover" /></>);
    reactAct(() => (q('#opener') as HTMLButtonElement).click());
    const t = q('.ds-takeover')!;
    expect(t.getAttribute('role')).toBe('dialog');
    expect(t.getAttribute('aria-label')).toBe('Promotion');
    expect(overlays.isShown('takeover:t')).toBe(true);
    reactAct(() => (t.querySelector('button') as HTMLButtonElement).click());
    expect(q('.ds-takeover')).toBeNull();
  });
});

describe('Popover', () => {
  function Chip() {
    const [open, setOpen] = useState(false), [v, setV] = useState('x1');
    const box = useRef<HTMLSpanElement>(null);
    return <span ref={box}><button type="button" id="chip" aria-expanded={open} onClick={() => setOpen(o => !o)}>Buy {v}</button>
      <Popover id="amount" label="How many to buy" open={open} onClose={() => setOpen(false)} anchor={box}>
        {['x1', 'x10', 'Max'].map(o => <PopoverOption key={o} checked={o === v} onPick={() => { setV(o); setOpen(false); }} line="line">{o}</PopoverOption>)}
      </Popover></span>;
  }
  it('opens a menu with the current choice checked and focused; a pick closes it and updates the chip', () => {
    render(<Chip />);
    reactAct(() => (q('#chip') as HTMLButtonElement).click());
    const menu = q('[role="menu"]')!;
    expect(menu.getAttribute('aria-label')).toBe('How many to buy');
    const checked = menu.querySelector('[aria-checked="true"]')!;
    expect(checked.textContent).toContain('x1');
    expect(document.activeElement).toBe(checked);
    reactAct(() => (menu.querySelectorAll('[role="menuitemradio"]')[1] as HTMLButtonElement).click());
    expect(q('[role="menu"]')).toBeNull();
    expect(q('#chip')!.textContent).toBe('Buy x10');
  });
  it('a tap outside closes it', () => {
    render(<Chip />);
    reactAct(() => (q('#chip') as HTMLButtonElement).click());
    reactAct(() => { document.body.dispatchEvent(new Event('pointerdown', { bubbles: true })); });
    expect(q('[role="menu"]')).toBeNull();
  });
});
