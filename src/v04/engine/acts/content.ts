// C3: the acts' copy (ChatGPT's content/acts/acts.json, docs/90). Lazy only: imported by the acts layer (ui/acts) and
// the walkthrough's premise card (ui/intro, itself lazy), never by the entry chunk (tests/v1-acts.test.ts checks).
import raw from '../../content/acts/acts.json';
import type { ActItem } from './items';

export interface ActCard { title: string; body: string }
export type ActSpeaker = 'board' | 'ceo' | 'pip';
export interface ActBeat { trigger: { event: string; atLeast?: Record<string, number> }; speaker: ActSpeaker; line: string }
export interface ActContent { id: string; name: string; open_buildings: string[]; gate: Record<string, number> | null; intro_cards: ActCard[]; outro_card: ActCard; beats: ActBeat[] }
export const ACTS = raw as ActContent[];
export const SPEAKER: Record<ActSpeaker, string> = { board: 'The Board', ceo: 'The CEO', pip: 'Pip' };

/** The cards an item shows (an act's two intro cards, or its outro), or its beat. */
export const cardsOf = (it: ActItem): ActCard[] => (it.kind === 'intro' ? ACTS[it.act - 1]!.intro_cards : it.kind === 'outro' ? [ACTS[it.act - 1]!.outro_card] : []);
export const beatOf = (it: ActItem): ActBeat | null => (it.kind === 'beat' ? ACTS[it.act - 1]!.beats[it.beat!] ?? null : null);
