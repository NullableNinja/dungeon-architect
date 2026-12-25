// Competitor Analysis v2 (docs/58 §15): every art stand-in the mode draws until the ChatGPT art lands (queue item 18,
// batches CA-1 to CA-5), in one table so each swap is one line. Everything here is the game's own existing art or a CSS
// shape; nothing new was generated. When a CA batch lands, point its row at the new file and keep the stand-in as the
// fallback (docs/58 §16 P11). The CEOs' battle stand-ins are content (`ceo.art` in src/v04/content/siteVisitRivals.json).
import type { StageKind } from '../../engine/artLibrary';

export const STAND_INS = {
  /** The Competitor Map's backdrop (docs/58 §3.5): the game's own company map. CA: AV-7b pins over it. */
  map: { group: 'backgrounds', id: 'company_map', width: 390, height: 585 },
  /**
   * The walk's rooms per biome (AV-1 walk panels replace these): the biome library's stages that exist today. A biome
   * with no stage yet (doc 57's seven) borrows another (docs/58 §3.1: Pandemonium and Infernal Holdings borrow the
   * Postal floor and the Vault; the rest play their first premises).
   */
  rooms: {
    basement: ['boss_mini', 'boss_mid'], sewer: ['battle', 'boss_mini', 'boss_mid'], postal: ['battle', 'boss_mini', 'boss_mid'],
    crypt: ['boss_mini', 'boss_mid'], vault: ['boss_mini', 'boss_mid'], kitchen: ['battle', 'boss_mini', 'boss_mid'],
    foundry: ['battle', 'boss_mini', 'boss_mid'], tower: ['battle', 'boss_mini', 'boss_mid'],
  } as Record<string, readonly StageKind[]>,
  /** Where a biome without art borrows its rooms. */
  borrow: { parking: 'basement', legal: 'crypt', servers: 'foundry', marketing: 'tower', callcentre: 'postal', hr: 'postal', executive: 'vault' } as Record<string, string>,
  /** The CEO's room (day 30): the biome's final boss stage. */
  ceoRoom: 'boss_final' as StageKind,
  /** The secret room behind a Bullseye door (AV-1c): the sewer's final stage, dimmed in CSS, as the prototype does. */
  secretRoom: { kit: 'sewer', kind: 'boss_final' as StageKind },
  /** Rival logos (AV-7a): a CSS dot in the rival's accent colour (siteVisitRivals.json `accent`) with its initial. */
  logo: 'css-dot',
  /** Dossier and pin portraits (AV-6b busts): the CEO's roster stand-in (`ceo.art`), drawn as a monster sprite. */
  portrait: 'ceo.art',
  /** Dossier stars and the CLEARED stamp: CSS stars and the ui-kit stamp. */
  cleared: { kind: 'stamp', id: 'cleared' },
  locked: { kind: 'ui', id: 'lock' },
  /** The Intel folder (AV-7c cell 0): an inline SVG folder in sky. */
  intel: 'svg-folder',
} as const;
