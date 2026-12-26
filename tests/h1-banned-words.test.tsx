// H1 bug 2 (20261226-claude-h1-004): banned words on player-facing controls and chips (LANGUAGE v2 §2, audit F-09).
// The fork and Big Call cards said "AUTO-PATH PICK"; the player-facing word is Autopilot. Add a phrase here when the
// language doc bans one: the scan reads every UI source file's string literals and JSX text (comments are skipped).
// @ts-ignore -- Node built-ins for the source scan; the browser project has no Node types.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChoiceCueRow } from '../src/v04/ui/guide/Cues';
import { bigCallLine } from '../src/v04/ui/ux2/BigCall';

/** Phrases a player must never read on a control, title or chip. */
const BANNED: RegExp[] = [/auto-path(?:['’]s)? pick/i];

const files = (dir: string): string[] => (readdirSync(dir) as string[]).flatMap(f => {
  const p = `${dir}/${f}`;
  return statSync(p).isDirectory() ? files(p) : /\.(tsx?|json)$/.test(f) ? [p] : [];
});
/** The source without its comments (line and block), so a note about the Auto-path mode is not copy. */
const code = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

describe('banned words (LANGUAGE v2 §2)', () => {
  it('no UI source file puts a banned phrase in front of the player', () => {
    const hits = files('src/v04/ui').concat(files('src/v04/content')).flatMap(p => {
      const text = p.endsWith('.json') ? readFileSync(p, 'utf8') : code(readFileSync(p, 'utf8'));
      return BANNED.filter(re => re.test(text)).map(re => `${p}: ${re}`);
    });
    expect(hits).toEqual([]);
  });
  it('the fork and Big Call pick sticker says Autopilot', () => {
    const html = renderToStaticMarkup(<ChoiceCueRow cue={{ tone: 'none', autoPick: true } as never} />);
    expect(html).toContain('Autopilot’s pick');
    const line = bigCallLine({ chosen: 1, recommended: 2, byHand: true, landed: 'Spike Pit' } as never);
    for (const re of BANNED) expect(line).not.toMatch(re);
    expect(line).toContain('against Autopilot’s pick');
  });
});
