/**
 * Live events · the art intake (doc 72 §11; ChatGPT queue item 33, batch E1; spec art-source/events-library/spec.json).
 * A1's processor writes `src/v04/art/v05/events/<id>.webp`. Every lookup falls back to the stand-in SVG (icons.tsx)
 * while a file is missing, so art can land one file at a time with no code change.
 */
import { v05File } from '../artFiles';
import type { HeadlineId } from '../../engine/liveEvents/calendar';

export type EventArtId =
  | 'icon-brownie_point' | 'icon-raffle_ticket' | 'icon-ticket_stub' | 'icon-swag_bag'
  | 'sticker-confidential_bin' | 'sticker-party_invite' | 'sticker-receipt' | 'sticker-budget_line' | 'sticker-agenda_item'
  | 'jackpot-big_bin' | 'jackpot-punch_bowl' | 'jackpot-filing_cabinet' | 'jackpot-discretionary_fund' | 'jackpot-podium'
  | 'shredder-machine' | 'shredder-mouth' | 'shredder-peg' | 'shredder-memo' | 'shredder-bin'
  | 'banner-shred_week' | 'banner-fire_drill' | 'banner-rain_check' | 'finale-shred_week';
/** Every E1 id, in the spec's order (tests compare this list with spec.json). */
export const EVENT_ART_E1: readonly EventArtId[] = ['icon-brownie_point', 'icon-raffle_ticket', 'icon-ticket_stub', 'icon-swag_bag',
  'sticker-confidential_bin', 'sticker-party_invite', 'sticker-receipt', 'sticker-budget_line', 'sticker-agenda_item',
  'jackpot-big_bin', 'jackpot-punch_bowl', 'jackpot-filing_cabinet', 'jackpot-discretionary_fund', 'jackpot-podium',
  'shredder-machine', 'shredder-mouth', 'shredder-peg', 'shredder-memo', 'shredder-bin', 'banner-shred_week', 'banner-fire_drill', 'banner-rain_check', 'finale-shred_week'];

/** The runtime URL of an event art file, or undefined while it has not landed. (`shredder-bin` has frames: see `shredderBinArt`.) */
export const eventArt = (id: EventArtId): string | undefined => v05File('events', id);
/** The Shredder's bins: 9 frames, `shredder-bin-1` … `shredder-bin-9`, left to right (A1). `bin` is 0–8. */
export const shredderBinArt = (bin: number): string | undefined => v05File('events', `shredder-bin-${bin + 1}`);
export const STICKER_ART: Record<HeadlineId, EventArtId> = { shred_week: 'sticker-confidential_bin', office_party: 'sticker-party_invite', performance_review: 'sticker-receipt', budget_season: 'sticker-budget_line', all_hands: 'sticker-agenda_item' };
export const JACKPOT_ART: Record<HeadlineId, EventArtId> = { shred_week: 'jackpot-big_bin', office_party: 'jackpot-punch_bowl', performance_review: 'jackpot-filing_cabinet', budget_season: 'jackpot-discretionary_fund', all_hands: 'jackpot-podium' };
/** Headline banners and finale backdrops (E1 has Shred Week's; later batches add the rest). */
export const bannerArt = (h: HeadlineId): string | undefined => (h === 'shred_week' ? eventArt('banner-shred_week') : undefined);
export const finaleArt = (h: HeadlineId): string | undefined => (h === 'shred_week' ? eventArt('finale-shred_week') : undefined);
