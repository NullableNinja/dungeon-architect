// S2, the lead (Tommy kept missing the yellow strip's "I am a committee of one…"): a line with a named speaker is a dialogue
// card over the board, not a strip. The speaker's portrait, name and role, the whole line (never cut), one Continue. It is
// a popup in the overlay queue's modal lane (RaidView's RAID_DIALOGS), so it waits behind other modals and never stacks;
// the raid's dice and autopilot wait while it is up. Once per speaker per raid. On Autopilot or at ×4 it closes itself after
// 5 s, so idle play never stalls; by hand it waits for the tap. Lines with no speaker stay in the strip. Copy stays in
// content (the party's own lines); this module only decides who says them.
import { useEffect, useRef } from 'react';
import type { CompanyState } from '../../engine/company';
import type { Landing, RaidState } from '../../engine/raid';
import { CONTENT } from '../../engine/content';
import { nemesisIdentity } from '../../engine/nemesis';
import { HeroFace, championIdOf } from '../art05';
import { reducedMotion } from '../system/feel';
import { play } from '../sound';

export interface Speech { key: string; heroId: string; name: string; role: string; line: string }
/** Auto-dismiss on Autopilot or at ×4 (the lead: idle play never stalls). */
export const SPEECH_AUTO_MS = 5000;

type Hero = RaidState['heroes'][number];
/** Who speaks for the party: the champion, the Nemesis's leader, else the first hero (a story party's lead, a pool quote's voice). */
export function partyVoice(c: Pick<CompanyState, 'seed'>, r: RaidState): Hero | undefined {
  if (r.nemesis) return r.heroes.find(h => h.name === nemesisIdentity(c.seed).leader) ?? r.heroes[0];
  if (r.info.champion) return r.heroes.find(h => championIdOf(r, h)) ?? r.heroes[0];
  return r.heroes[0];
}
function roleOf(r: RaidState, h: Hero): string {
  const cls = CONTENT.adventurers.classes.find(x => x.id === h.classId)?.name ?? h.classId;
  return `${r.nemesis ? 'Your Nemesis' : r.info.champion ? 'Champion' : 'Party leader'} · ${cls} · ${r.info.name}`;
}
const said = (r: RaidState, h: Hero, key: string, line: string): Speech => ({ key, heroId: h.id, name: h.name, role: roleOf(r, h), line });

/** The party's opening line, once the doors open: a quote in its leader's voice (not the bare description of who came). */
export function introSpeech(c: Pick<CompanyState, 'seed'>, r: RaidState): Speech | null {
  const line = r.info.intro?.trim();
  const h = partyVoice(c, r);
  if (!line || !h || line === r.info.goal) return null;
  return said(r, h, `${r.seed}:intro`, line);
}
/** The leader's line as the party gets past the Mid-boss (the log's `midLine`). */
export function landingSpeech(c: Pick<CompanyState, 'seed'>, r: RaidState, e: Landing): Speech | null {
  if (e.kind !== 'boss' || e.gate !== 'mid' || (e.ev as { step?: string } | undefined)?.step !== 'past' || !e.text?.trim()) return null;
  const h = partyVoice(c, r);
  return h ? said(r, h, `${r.seed}:${e.turn}:mid`, e.text.trim()) : null;
}

/** Once per speaker per raid (this tab), and the lines each raid's speakers said (for a raid diary). */
const spoken = new Map<string, Speech[]>();
export function claimSpeech(r: Pick<RaidState, 'seed'>, s: Speech): boolean {
  const list = spoken.get(r.seed) ?? [];
  if (list.some(x => x.heroId === s.heroId)) return false;
  spoken.set(r.seed, [...list, s]);
  while (spoken.size > 6) spoken.delete(spoken.keys().next().value!);
  return true;
}
export const spokenLines = (seed: string): readonly Speech[] => spoken.get(seed) ?? [];
/** Tests. */
export const resetSpeech = () => spoken.clear();

export function SpeakerCard({ r, speech, auto, onDone }: { r: RaidState; speech: Speech; /** Autopilot or ×4: close after 5 s */ auto: boolean; onDone: () => void }) {
  const go = useRef<HTMLButtonElement>(null);
  const done = useRef(onDone); done.current = onDone;
  const still = useRef(reducedMotion()).current;
  useEffect(() => { go.current?.focus({ preventScroll: true }); play('card'); }, []);
  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => done.current(), SPEECH_AUTO_MS);
    return () => window.clearTimeout(t);
  }, [auto]);
  const h = r.heroes.find(x => x.id === speech.heroId);
  return <div className={`v5-overlay s2-speech${still ? ' is-still' : ''}`} role="dialog" aria-modal="true" aria-labelledby="s2-speech-name" aria-describedby="s2-speech-line" data-speech={speech.key}>
    <div className="s2-speech-card">
      <div className="s2-speech-who">
        {h && <span className="s2-speech-face" aria-hidden="true"><HeroFace raid={r} hero={h} pose="action" /></span>}
        <span><b id="s2-speech-name">{speech.name}</b><small>{speech.role}</small></span>
      </div>
      <p id="s2-speech-line" className="s2-speech-line">“{speech.line}”</p>
      <button type="button" ref={go} className="k-btn k-btn--primary s2-speech-go" data-speech-go onClick={() => onDone()}>Continue</button>
      {auto && <i className="s2-speech-timer" aria-hidden="true" style={{ animationDuration: `${SPEECH_AUTO_MS}ms` }} />}
    </div>
  </div>;
}
