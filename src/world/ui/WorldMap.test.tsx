// @vitest-environment jsdom
// S7, M6 groundwork: the world map reads each mode's save as it is, shows every place the same way, opens the mode the
// player taps, and never recommends one (DA-055: no GO button, no "recommended" mark, no forced rotation).
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { KV } from '../../shift/ui/store';
import { saveProfile, saveShift, startShift } from '../../shift/ui/store';
import { newProfile } from '../../shift/engine/save';
import { crewFor } from '../../shift/ui/roster';
import { saveTrip, startTrip } from '../../shift/ui/expedition/store';
import { RECRUITS } from '../../shift/ui/expedition/travelers';
import { saveEnterprise } from '../../shift/ui/enterprise/store';
import { newEnterprise } from '../../enterprise/engine/enterprise';
import { dispatch, newGuild, setParty } from '../../guild/engine/guild';
import { GUILD_KEY, serializeGuild } from '../../guild/engine/save';
import { newRoster } from '../../roster/engine/roster';
import { ROSTER_KEY, serializeRoster } from '../../roster/engine/save';
import { PLACES, readPlaces, stubPlaces, type WorldMode } from './places';
import { WorldMap, worldArtUrls } from './WorldMap';
import { stubJournal } from './threads';
import { UNLOCKS } from '../engine/content';
import { WORLD_KEY, readWorld } from '../engine/world';
import { LEGACY_VISITED_KEY, MAP_ORDER, World, drawOrder, freshPlaces } from './WorldMap';
import { markLeft } from './presence';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const memory = (): KV & { map: Map<string, string> } => { const map = new Map<string, string>(); return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v), removeItem: k => void map.delete(k) }; };
const T0 = 10_000_000;

describe('the places read each mode save without changing it', () => {
  it('with no saves every place shows its resting line, in map order, none busy or flagged; the engine locks two', () => {
    const places = readPlaces(memory());
    expect(places.map(p => p.id)).toEqual(PLACES.map(p => p.id));
    expect(places.every(p => !p.busy && !p.flag && p.line.length > 0)).toBe(true);
    expect(places.filter(p => p.locked).map(p => [p.id, p.locked])).toEqual([['guild', UNLOCKS.guild.why], ['district', UNLOCKS.district.why]]);
  });

  it('a shift, a trip, a company, a party away and a roster each show their own live line', () => {
    const kv = memory();
    saveShift(kv, startShift(crewFor(newProfile(), 'goblin_grunt', ['slime_intern', 'goblin_shaman']), 'world'));
    saveTrip(kv, startTrip(RECRUITS[0]!, 'stormcaller', 0, 'world'));
    saveEnterprise(kv, newEnterprise(T0));
    kv.setItem(GUILD_KEY, serializeGuild(dispatch(setParty(newGuild(T0), ['r0', 'r1', 'r2', 'r3']), { kind: 'regional', id: 'mushroom_grotto' }, 'push', T0)));
    kv.setItem(ROSTER_KEY, serializeRoster(newRoster('world')));
    const before = new Map(kv.map);
    const by = Object.fromEntries(readPlaces(kv).map(p => [p.id, p]));
    expect(by.gate!.line).toMatch(/^Shift in progress · lap 1 of \d$/);
    expect(by.gate!.busy).toBe(true);
    expect(by.road!.line).toMatch(/^Trip in progress · day 1 of \d+$/);
    expect(by.district!.line).toMatch(/^Revenue .+ · \d+ business(es)? open$/);
    expect(by.guild!.line).toMatch(/^Party away · floor \d+$/);
    expect(by.forge!.line).toMatch(/^\d+ hero(es)? · \d+ monsters?$/);
    expect(kv.map).toEqual(before); // read only
  });

  it('a corrupt save reads as the resting line, never an error', () => {
    const kv = memory();
    kv.setItem(GUILD_KEY, '{not json'); kv.setItem(ROSTER_KEY, '{"v":"x"}'); // junk (a numeric newer v is a newer build's save: fh-h1-042)
    const by = Object.fromEntries(readPlaces(kv).map(p => [p.id, p]));
    expect(by.guild!.line).toBe('Party at the hall');
    expect(by.forge!.line).toBe('Roster and gear');
  });
});

describe('the map', () => {
  let root: Root | null = null, host: HTMLElement | null = null;
  const render = (el: React.ReactElement) => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); reactAct(() => root!.render(el)); return host; };
  afterEach(() => { reactAct(() => root?.unmount()); host?.remove(); root = null; host = null; });

  it('shows one button per place with its name and state, and no GO button or recommendation anywhere', () => {
    const el = render(<WorldMap places={stubPlaces()} open={{ defense: () => {}, expedition: () => {}, enterprise: () => {}, guild: () => {}, roster: () => {} }} />);
    const buttons = [...el.querySelectorAll<HTMLButtonElement>('button[data-place]')];
    expect(buttons.map(b => b.dataset.place)).toEqual([...MAP_ORDER]); // the fixed map order
    expect(buttons.find(b => b.dataset.place === 'gate')!.textContent).toContain('Shift in progress · lap 3 of 5');
    expect(el.textContent).not.toMatch(/\bGO\b|recommend|next up|suggest/i);
    expect(el.querySelector('.k-gobar, [data-recommended]')).toBeNull();
    expect(buttons.filter(b => b.closest('.is-busy')).length).toBe(3); // busy is a fact per place, not a ranking
  });

  it('tapping a place opens its own mode; a place whose mode is not mounted says so and opens nothing', () => {
    const opened: WorldMode[] = [];
    const open = { defense: () => opened.push('defense'), expedition: () => opened.push('expedition'), enterprise: () => opened.push('enterprise') };
    const el = render(<WorldMap places={stubPlaces()} open={open} />);
    const tap = (id: string) => reactAct(() => el.querySelector<HTMLButtonElement>(`button[data-place="${id}"]`)!.click());
    tap('road'); tap('gate'); tap('district'); tap('guild'); tap('forge'); // stub: nothing locked
    expect(opened).toEqual(['expedition', 'defense', 'enterprise']);
    const guild = el.querySelector<HTMLButtonElement>('button[data-place="guild"]')!;
    expect(guild.getAttribute('aria-disabled')).toBe('true');
    expect(guild.textContent).toContain('Not open yet');
    expect(guild.textContent).not.toContain('Party back'); // no flag on a place that cannot open
  });

  it('a flag is a plain fact on its place (the party is back), shown as text the player can ignore', () => {
    const el = render(<WorldMap places={stubPlaces()} open={{ guild: vi.fn() }} />);
    expect(el.querySelector('button[data-place="guild"] .wm-chip')!.textContent).toBe('Party back');
    expect(el.querySelectorAll('.wm-chip')).toHaveLength(1);
  });

  it('names the art it can show (for the shift build list), every place facade included', () => {
    const urls = worldArtUrls();
    for (const p of PLACES) expect(urls.some(u => u.includes(`/town/${p.art}-base`))).toBe(true);
    expect(urls.some(u => u.includes('/town/elevator-lit'))).toBe(true);
  });

  it('a locked place draws closed and unlit, says its condition as plain text and opens nothing', () => {
    const opened: string[] = [];
    const all = { defense: () => opened.push('defense'), expedition: () => opened.push('expedition'), enterprise: () => opened.push('enterprise'), guild: () => opened.push('guild'), roster: () => opened.push('roster') };
    const el = render(<WorldMap places={stubPlaces('early')} open={all} />);
    const guild = el.querySelector<HTMLButtonElement>('button[data-place="guild"]')!;
    expect(guild.textContent).toContain(UNLOCKS.guild.why);
    expect(guild.getAttribute('aria-disabled')).toBe('true');
    expect(guild.closest('.is-locked')).not.toBeNull();
    reactAct(() => guild.click()); reactAct(() => el.querySelector<HTMLButtonElement>('button[data-place="district"]')!.click());
    reactAct(() => el.querySelector<HTMLButtonElement>('button[data-place="gate"]')!.click());
    expect(opened).toEqual(['defense']);
    expect(el.querySelector('.wm-place--gate .wm-lit')).not.toBeNull(); // the gate's shift is lit
  });

  it('the journal: no book without threads; the book opens the threads as facts, Escape closes and returns focus', () => {
    expect(render(<WorldMap places={stubPlaces()} open={{}} />).querySelector('[data-journal-open]')).toBeNull();
    reactAct(() => root?.unmount()); host?.remove();
    const el = render(<WorldMap places={stubPlaces()} open={{}} journal={stubJournal()} />);
    const book = el.querySelector<HTMLButtonElement>('[data-journal-open]')!;
    expect(book.textContent).toBe('Journal 1 new'); // the stub has one thread with unread beats
    reactAct(() => book.click());
    const sheet = el.querySelector('[data-journal]')!;
    expect(sheet.getAttribute('role')).toBe('dialog');
    expect(document.activeElement?.textContent).toBe('Close');
    expect([...sheet.querySelectorAll('[data-thread]')].map(t => (t as HTMLElement).dataset.thread)).toEqual(['gate', 'boots', 'ledger', 'first-shift']);
    expect(sheet.querySelector('.is-closed [data-thread="first-shift"]')).not.toBeNull();
    expect(sheet.querySelectorAll('.jp-new')).toHaveLength(1);
    expect(sheet.textContent).not.toMatch(/\bGO\b|go to|head to|next step|recommend|you should/i);
    expect(sheet.querySelector('a, button[data-place]')).toBeNull(); // no link that sends the player to a place
    reactAct(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
    expect(el.querySelector('[data-journal]')).toBeNull();
    expect(document.activeElement).toBe(book);
  });

  it('on real saves: the journal shows the engine\'s open beats as threads, New the first time only, and records them seen', () => {
    const kv = memory();
    saveShift(kv, startShift(crewFor(newProfile(), 'goblin_grunt', ['slime_intern', 'goblin_shaman']), 'world'));
    const el = render(<World kv={kv} open={{ defense: () => {} }} />);
    expect(el.querySelector('button[data-place="guild"]')!.textContent).toContain(UNLOCKS.guild.why); // no Defense clear yet
    expect(el.querySelector('[data-journal-new]')!.textContent).toMatch(/^\d+ new$/); // unread beats, findable from the map
    expect(el.querySelector('[data-journal-open]')!.textContent).toMatch(/^Journal \d+ new$/);
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-journal-open]')!.click());
    const first = el.querySelector('[data-journal]')!;
    expect(first.querySelectorAll('[data-thread]').length).toBeGreaterThan(0);
    expect(first.querySelectorAll('.jp-new').length).toBeGreaterThan(0); // still shown while reading
    const seen = readWorld(kv.getItem(WORLD_KEY)).state!.seen;
    expect(seen.length).toBeGreaterThan(0);
    reactAct(() => el.querySelector<HTMLButtonElement>('.jp-close')!.click());
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-journal-open]')!.click());
    expect(el.querySelectorAll('[data-journal] .jp-new')).toHaveLength(0);
    expect(el.querySelector('[data-journal-new]')).toBeNull(); // read: the count is gone
    expect(readWorld(kv.getItem(WORLD_KEY)).state!.seen).toEqual(seen); // once
  });

  it('a fixed map order, Gate first, whatever is locked (players learn where things are); sides alternate', () => {
    const fixed = ['gate', 'road', 'forge', 'guild', 'district'];
    expect(drawOrder(stubPlaces('early')).map(p => p.id)).toEqual(fixed);
    expect(drawOrder(stubPlaces('busy')).map(p => p.id)).toEqual(fixed);
    const el = render(<WorldMap places={stubPlaces('early')} open={{ defense: () => {} }} />);
    expect([...el.querySelectorAll('[data-place]')].map(b => (b as HTMLElement).dataset.place)).toEqual(fixed);
    expect([...el.querySelectorAll('.wm-place')].map(li => li.classList.contains('is-left') ? 'L' : 'R').join('')).toBe('LRLRL');
  });

  it('"New" on a place that opened during play until the first visit; never on one open from the start', () => {
    expect(freshPlaces(stubPlaces('early'), [])).toEqual([]); // the Guild and the district are still locked
    expect(freshPlaces(stubPlaces('busy'), [])).toEqual(['guild', 'district']);
    expect(freshPlaces(stubPlaces('busy'), ['guild'])).toEqual(['district']);
    const visits: string[] = [], opened: string[] = [];
    const el = render(<WorldMap places={stubPlaces('busy')} open={{ guild: () => opened.push('guild') }} fresh={['guild']} onVisit={id => visits.push(id)} />);
    expect(el.querySelector('[data-place="guild"] [data-new-place]')!.textContent).toBe('New');
    expect(el.querySelectorAll('[data-new-place]')).toHaveLength(1);
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-place="guild"]')!.click());
    expect(visits).toEqual(['guild']); expect(opened).toEqual(['guild']);
  });

  it('the wallet in the header, as Gold; none when the host gives none', () => {
    const el = render(<WorldMap places={stubPlaces()} open={{}} gold={12345.6} />);
    expect(el.querySelector('[data-wallet]')!.textContent).toBe('12,345 Gold');
    reactAct(() => root?.unmount()); host?.remove();
    expect(render(<WorldMap places={stubPlaces()} open={{}} />).querySelector('[data-wallet]')).toBeNull();
  });

  it('after a Defense shift without a clear, the Gate says so and what a clear opens (a fact: no arrow, no try again)', () => {
    const kv = memory();
    saveProfile(kv, newProfile()); // a shift was played to its end: a profile, no clear, nothing in progress
    const el = render(<World kv={kv} open={{ defense: () => {} }} />);
    const gate = el.querySelector('[data-place="gate"]')!.textContent!;
    expect(gate).toContain('Not cleared yet · a clear opens the Guild Hall');
    expect(gate).not.toMatch(/try again|→|›/i);
    expect(el.querySelector('[data-wallet]')).not.toBeNull();
  });

  it('visits live in the world save: an older map\'s key is folded in once and removed; a new visit is written there', () => {
    const kv = memory();
    kv.setItem(LEGACY_VISITED_KEY, JSON.stringify(['guild', 'nowhere']));
    const opened: string[] = [];
    const el = render(<World kv={kv} open={{ defense: () => opened.push('defense'), expedition: () => {} }} />);
    expect(kv.getItem(LEGACY_VISITED_KEY)).toBeNull();
    expect(readWorld(kv.getItem(WORLD_KEY)).state!.visited).toEqual(['guild']);
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-place="gate"]')!.click());
    expect(opened).toEqual(['defense']);
    expect(readWorld(kv.getItem(WORLD_KEY)).state!.visited).toEqual(['guild', 'gate']);
  });

  it('the Gate\'s not-cleared line comes from the engine, once', () => {
    const kv = memory(); saveProfile(kv, newProfile());
    const gate = render(<World kv={kv} open={{ defense: () => {} }} />).querySelector('[data-place="gate"]')!.textContent!;
    expect(gate.split('Not cleared yet').length).toBe(2);
  });

  it('a visit written after the page went away keeps the presence record (the map re-reads the world save)', () => {
    const kv = memory();
    const el = render(<World kv={kv} open={{ defense: () => {} }} />);
    markLeft(kv, 777); // the page listener writes while the map's view is already loaded
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-place="gate"]')!.click());
    const w = readWorld(kv.getItem(WORLD_KEY)).state!;
    expect(w.visited).toEqual(['gate']);
    expect(w.presence!.left).toBe(777);
  });
});
