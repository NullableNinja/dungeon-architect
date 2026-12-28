import { MONSTERS, monsterTier } from '../data';
import type { CompanyState } from '../company';
import { pageProgress as albumProgress } from '../album';
import { rarityIndex } from '../recruit';
import type { ChampionId, ClassId, MonsterId, ThemeId } from '../types';
import {
  BEATEN_FOR_DOSSIER, DOWNED_FOR_DOSSIER, NEMESIS_SECRET_CAUSES, POSTED_FOR_DOSSIER, SEATED_FOR_SECRET,
  bestiaryLayers, typeStats, type EntryId, type Layer,
} from './bestiary';

/**
 * E4 (docs/75 §3, C8): every locked layer says what opens it, and the entry's one primary button is that next step.
 * `where` names the room the step happens in (the UI maps it to a link); null when nothing is left to open.
 */
export interface NextStep { text: string; where: 'tavern' | 'defend' | 'hr' | 'boardroom' | 'contracts' | null; progress?: [number, number] }

/** Field note unlocks (docs/75 §3): hired, 10 raids posted, level 25, 50 heroes downed, promoted (legendary: mythic). */
export const FIELD_NOTE_RULES = ['hired', 'posted10', 'level25', 'downs50', 'promoted'] as const;
export function fieldNotesOpen(c: CompanyState, type: MonsterId): boolean[] {
  const t = typeStats(c, type), tier = monsterTier(type);
  const promoted = tier === 'legendary' ? t.bestGrade === 'mythic' : rarityIndex(t.bestGrade) > rarityIndex(tier);
  return [t.hired > 0 || t.onStaff > 0, t.posted >= POSTED_FOR_DOSSIER, t.bestLevel >= 25, t.downs >= 50, promoted];
}

const step = (text: string, where: NextStep['where'], progress?: [number, number]): NextStep => ({ text, where, ...(progress ? { progress } : {}) });

export function nextStep(c: CompanyState, id: EntryId, layer: Layer = bestiaryLayers(c)[id]): NextStep {
  if (layer >= 4) return step('Everything on file', null);
  const [kind, key] = id.includes(':') ? id.split(':') as [string, string] : [id, ''];
  switch (kind) {
    case 'monster': {
      const type = key as MonsterId, tier = monsterTier(type), t = typeStats(c, type);
      if (layer === 0) return tier === 'legendary' ? step('Opens with Hiring Contracts, in Dungeon 3', 'contracts') : step(`Opens at rank ${MONSTERS[type].unlockRank}`, 'defend');
      if (layer === 1) return tier === 'legendary' ? step('Sign a Hiring Contract for the basics', 'contracts') : step('Hire one at the Monster Mixer for the basics', 'tavern');
      if (layer === 2) return step(`Post one and repel raids · ${Math.min(t.posted, POSTED_FOR_DOSSIER)} of ${POSTED_FOR_DOSSIER}`, 'defend', [Math.min(t.posted, POSTED_FOR_DOSSIER), POSTED_FOR_DOSSIER]);
      return tier === 'legendary' ? step('Sign one at mythic for the secret', 'contracts') : step('Merge three at HR for the secret', 'hr');
    }
    case 'class': {
      const cls = key as ClassId, downed = c.stats?.heroesDownedByClass?.[cls] ?? 0;
      if (layer < 2) return step('Down one in your dungeon', 'defend');
      if (layer === 2) return step(`Down ${DOWNED_FOR_DOSSIER} · ${Math.min(downed, DOWNED_FOR_DOSSIER)} of ${DOWNED_FOR_DOSSIER}`, 'defend', [Math.min(downed, DOWNED_FOR_DOSSIER), DOWNED_FOR_DOSSIER]);
      const p = albumProgress(c, cls);
      return step(`File every mugshot · ${p.owned} of ${p.total}`, 'defend', [p.owned, p.total]);
    }
    case 'champion': {
      const beaten = c.bestiary?.champions[key as ChampionId]?.beaten ?? 0;
      if (layer < 2) return step('Defeat their party', 'defend');
      if (layer === 2) return step(`Beat them ${BEATEN_FOR_DOSSIER} times · ${Math.min(beaten, BEATEN_FOR_DOSSIER)} of ${BEATEN_FOR_DOSSIER}`, 'defend', [Math.min(beaten, BEATEN_FOR_DOSSIER), BEATEN_FOR_DOSSIER]);
      return step('Beat them with no monster knocked out', 'defend');
    }
    case 'nemesis': {
      const beaten = c.nemesis?.beaten ?? 0, causes = c.bestiary?.nemesisBy.length ?? 0;
      if (layer === 0) return step('They will find you', 'defend');
      if (layer === 1) return step('Beat them once', 'defend');
      if (layer === 2) return step(`Beat them ${BEATEN_FOR_DOSSIER} times · ${Math.min(beaten, BEATEN_FOR_DOSSIER)} of ${BEATEN_FOR_DOSSIER}`, 'defend', [Math.min(beaten, BEATEN_FOR_DOSSIER), BEATEN_FOR_DOSSIER]);
      return step(`Beat them ${NEMESIS_SECRET_CAUSES} different ways · ${Math.min(causes, NEMESIS_SECRET_CAUSES)} of ${NEMESIS_SECRET_CAUSES}`, 'defend', [Math.min(causes, NEMESIS_SECRET_CAUSES), NEMESIS_SECRET_CAUSES]);
    }
    case 'lord': {
      const wins = c.bestiary?.lords[key as ThemeId]?.seatedWins ?? 0;
      if (layer === 0) return step('Unlock their dungeon', 'defend');
      if (layer === 1) return step('Fight in their dungeon', 'defend');
      if (layer === 2) return step('Clear their dungeon to bring them on the Board', 'defend');
      return step(`Seat them and repel raids · ${Math.min(wins, SEATED_FOR_SECRET)} of ${SEATED_FOR_SECRET}`, 'boardroom', [Math.min(wins, SEATED_FOR_SECRET), SEATED_FOR_SECRET]);
    }
    default: { // site
      if (layer === 0) return step('Unlock it', 'defend');
      if (layer === 1) return step('Defend it once', 'defend');
      if (layer === 2) return step('Clear it', 'defend');
      return step('Clear its second visit', 'defend');
    }
  }
}
