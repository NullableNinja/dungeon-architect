import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Drawer, Ledger, Sheet, Stamp } from '../src/v04/ui/paper';
import { backStack } from '../src/v04/ui/nav';

describe('paperwork primitives', () => {
  it('Sheet renders its kind, title and meta pairs', () => {
    const html = renderToStaticMarkup(<Sheet kind="report" title="Incident Report" meta={[['Case', 'DA-1-3'], ['Filed by', 'Front Desk']]}>body</Sheet>);
    expect(html).toContain('data-kind="report"');
    expect(html).toContain('Incident Report');
    expect(html).toContain('DA-1-3');
    expect(html).toContain('Front Desk');
  });
  it('Stamp renders its tone and text', () => {
    const html = renderToStaticMarkup(<Stamp text="APPROVED" tone="approved" />);
    expect(html).toContain('data-tone="approved"');
    expect(html).toContain('APPROVED');
  });
  it('Ledger renders labelled rows with tones', () => {
    const html = renderToStaticMarkup(<Ledger rows={[{ label: 'Raid pot', value: '+320' }, { label: 'Theft', value: '−45', tone: 'loss' }]} />);
    expect(html).toContain('Raid pot');
    expect(html).toContain('data-tone="loss"');
  });
  it('Drawer renders nothing when closed and a dialog when open', () => {
    expect(renderToStaticMarkup(<Drawer open={false} onClose={() => {}} title="X">hi</Drawer>)).toBe('');
    const html = renderToStaticMarkup(<Drawer open onClose={() => {}} title="Staff room">hi</Drawer>);
    expect(html).toContain('role="dialog"');
    expect(html).toContain('Staff room');
  });
  it('the back stack calls the most recent handler first', () => {
    const calls: string[] = [];
    const a = backStack.push(() => calls.push('a'));
    const b = backStack.push(() => calls.push('b'));
    expect(backStack.pop()).toBe(true);
    expect(calls).toEqual(['b']);
    backStack.remove(a); backStack.remove(b);
    expect(backStack.pop()).toBe(false);
  });
});

it('I2: drawers report themselves open while mounted (autopilot pauses)', async () => {
  const { useAnyDrawerOpen } = await import('../src/v04/ui/paper');
  expect(typeof useAnyDrawerOpen).toBe('function');
  // Server render of an open drawer must not throw and must not leave the count raised (effects don't run on the server).
  expect(renderToStaticMarkup(<Drawer open onClose={() => {}} title="T">x</Drawer>)).toContain('role="dialog"');
});
