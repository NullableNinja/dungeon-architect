import { ANCHOR_DAY, DAY_MS, SEASON_WEEKS, dayNumber, weekIndex, weekPlan, weekday, type WeekPlan } from '../calendar';
import { SEASON_THEMES, type SeasonTheme } from './content';

/**
 * E3c · the season layer over E3's offline calendar (doc 72 §8–§9). E3's `weekPlan` (liveEvents/calendar.ts, matching the
 * designer's reference) decides the headline of every week; this adds what a season needs: its theme, its dates, the
 * encores, the finale week and the featured album pages. Week 0 starts Monday 2026-12-28 local. The engine never
 * reads the clock: callers pass a local day number (`dayNumber(localDateKey(new Date()))`).
 */
export { ANCHOR_DAY, DAY_MS, weekIndex };
/** 'yyyy-mm-dd' (a local date) → days since 1970-01-01; NaN for anything else. */
export const localDayNumber = (dateKey: string): number => dayNumber(dateKey) ?? Number.NaN;
/** Days since 1970-01-01 → 'yyyy-mm-dd'. */
export const dateKeyOf = (localDay: number): string => new Date(localDay * DAY_MS).toISOString().slice(0, 10);
/** 0 = Monday … 6 = Sunday. */
export const dayOfWeek = weekday;

/** Season number (1-based) of a week or day; 0 or less means before Season 1. */
export const seasonOfWeek = (week: number): number => Math.floor(week / SEASON_WEEKS) + 1;
export const seasonOfDay = (localDay: number): number => seasonOfWeek(weekIndex(localDay));
/** The rotating theme of season n (season 1 = Onboarding Season). */
export function themeOf(season: number): SeasonTheme {
  const i = (((season - 1) % SEASON_THEMES.length) + SEASON_THEMES.length) % SEASON_THEMES.length;
  return SEASON_THEMES[i]!;
}
/** First local day (a Monday) of season n. */
export const seasonStartDay = (season: number): number => ANCHOR_DAY + (season - 1) * SEASON_WEEKS * 7;
/** Last local day of season n: the All-Hands' last Sunday, when the finale opens (doc 72 §8.4). */
export const seasonEndDay = (season: number): number => seasonStartDay(season + 1) - 1;
export const finaleDay = seasonEndDay;

export interface SeasonWeek extends WeekPlan {
  seasonId: SeasonTheme['id'];
  encore: boolean;
  finale: boolean;
  /** Album pages (0..3) drawn at ×2 this week. */
  featuredPages: number[];
}
/** Featured page by season week (doc 72 §8.3): 0,1,2,3 then 1,2,3 (the All-Hands features the last page). */
const FEATURED = [0, 1, 2, 3, 1, 2, 3] as const;
export function seasonPlan(week: number): SeasonWeek {
  const plan = weekPlan(week);
  const sw = plan.seasonWeek - 1;
  const base = FEATURED[sw]!;
  // Budget Season features two pages (doc 72 §5.3).
  const featuredPages = plan.headline === 'budget_season' ? [base, (base + 1) % 4] : [base];
  return { ...plan, seasonId: themeOf(plan.season).id, encore: sw === 4 || sw === 5, finale: sw === 6, featuredPages };
}
export const seasonPlanForDay = (localDay: number): SeasonWeek => seasonPlan(weekIndex(localDay));
/** The seven weeks of season n, in order. */
export const seasonWeeks = (season: number): SeasonWeek[] => Array.from({ length: SEASON_WEEKS }, (_, i) => seasonPlan((season - 1) * SEASON_WEEKS + i));
