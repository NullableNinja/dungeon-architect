/**
 * Live events · the offline calendar (doc 72 §9, §10). The engine never reads the clock: callers pass the local date
 * key (`localDateKey(new Date())`, yyyy-mm-dd) and the local hour. Week 0 starts Monday 2026-12-28 local; seasons of 7
 * weeks; flashes from `createRng('live-events-calendar', 'week:' + week)`. `weekPlan` matches the designer's reference.
 */
import { createRng } from '../../../engine/rng';

export const DAY_MS = 86_400_000;
export const HEADLINES = ['shred_week', 'office_party', 'performance_review', 'budget_season'] as const;
export type HeadlineId = typeof HEADLINES[number] | 'all_hands';
export type FlashId = 'fire_drill' | 'casual_friday';
export const SEASON_WEEKS = 7;
export const SEASONS = [
  { id: 'onboarding', name: 'Onboarding Season', encores: ['office_party', 'shred_week'] },
  { id: 'restructuring', name: 'The Restructuring', encores: ['performance_review', 'budget_season'] },
  { id: 'hostile_merger', name: 'The Merger', encores: ['budget_season', 'office_party'] },
  { id: 'hell_freezes', name: 'Hell Freezes Over', encores: ['shred_week', 'performance_review'] },
] as const;
/** The anchor: Monday 2026-12-28 as a day number. */
export const ANCHOR_DAY = Math.floor(Date.UTC(2026, 11, 28) / DAY_MS);

/** Days since 1970-01-01 of a yyyy-mm-dd key (the player's local calendar day), or null if it is not a date. */
export function dayNumber(key: string): number | null {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const t = Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8, 10));
  return Number.isFinite(t) ? Math.floor(t / DAY_MS) : null;
}
export const weekIndex = (localDay: number): number => Math.floor((localDay - ANCHOR_DAY) / 7);
/** 0 = Monday … 6 = Sunday. */
export const weekday = (localDay: number): number => (((localDay - ANCHOR_DAY) % 7) + 7) % 7;
export const weekStart = (week: number): number => ANCHOR_DAY + week * 7;

export interface Flash { id: FlashId; day: number; hour: number; hours: number }
export interface WeekPlan { week: number; season: number; seasonName: string; seasonWeek: number; headline: HeadlineId; flashes: Flash[] }

export function weekPlan(week: number): WeekPlan {
  const season = Math.floor(week / SEASON_WEEKS); const sw = ((week % SEASON_WEEKS) + SEASON_WEEKS) % SEASON_WEEKS;
  const theme = SEASONS[((season % SEASONS.length) + SEASONS.length) % SEASONS.length]!;
  const headline: HeadlineId = sw < 4 ? HEADLINES[(((sw + season) % 4) + 4) % 4]! : sw < 6 ? theme.encores[sw - 4]! : 'all_hands';
  const rng = createRng('live-events-calendar', `week:${week}`);
  const drillDay = 1 + Math.floor(rng.nextFloat() * 3); const drillHour = 12 + Math.floor(rng.nextFloat() * 10);
  const flashes: Flash[] = [{ id: 'fire_drill', day: drillDay, hour: drillHour, hours: 1 }];
  if (week % 2 === 0) flashes.push({ id: 'casual_friday', day: 4, hour: 18, hours: 48 });
  return { week, season: season + 1, seasonName: theme.name, seasonWeek: sw + 1, headline, flashes };
}

/** A local moment the caller reads from the device clock. */
export interface LocalClock { day: string; hour: number }
/** Tommy's preview build (doc 78 §6): until the real date reaches week 0, the events calendar reads Monday 2026-12-28. */
export const PREVIEW_CALENDAR = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_PREVIEW === '1';
export function clockOf(d: Date, preview = PREVIEW_CALENDAR): LocalClock {
  const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { day: preview && day < '2026-12-28' ? '2026-12-28' : day, hour: d.getHours() };
}

/** Whether `flash` is live at (weekday, hour) of its week. */
export function flashLive(flash: Flash, wd: number, hour: number): boolean {
  const start = flash.day * 24 + flash.hour, at = wd * 24 + hour;
  return at >= start && at < start + flash.hours;
}
/** Whether the flash window has already passed this week. */
export const flashPast = (flash: Flash, wd: number, hour: number): boolean => wd * 24 + hour >= flash.day * 24 + flash.hour + flash.hours;
