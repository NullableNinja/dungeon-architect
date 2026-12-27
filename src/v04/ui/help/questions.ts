/**
 * v1.0 S6 (doc 69 lane 5, Handbook HB-1): the Handbook as the player's questions. Each chapter groups questions; each
 * question opens an existing Handbook page (./handbook), whose first sentence is the answer shown under it. Copy is a
 * functional draft for the narrative owner (AGENTS.md): it adds no rule, only asks for the page that states one.
 *
 * Every page the Contents shows appears exactly once (tests/help-hub.test.ts).
 */
import type { NavTarget } from '../rooms';
import type { PageId } from './handbookCore';

export interface Question { q: string; page: PageId }
export interface Chapter { id: string; title: string; rows: readonly Question[] }

export const CHAPTERS: readonly Chapter[] = [
  { id: 'raids', title: 'Defending a raid', rows: [
    { q: 'How does a raid work?', page: 'raids' },
    { q: 'Which way do I send them at a fork?', page: 'forks' },
    { q: 'Why did the boss alarm ring?', page: 'alarm' },
    { q: 'What are cards and skills?', page: 'cards' },
    { q: 'What do I keep if I win or lose?', page: 'loot' },
    { q: 'What does Autopilot do?', page: 'autopilot' },
    { q: 'What is Red Tape?', page: 'red_tape' },
    { q: 'What is a memo in a raid?', page: 'memos' },
    { q: 'What is a Build Site?', page: 'build_sites' },
    { q: 'What are Performance Stars?', page: 'stars' },
    { q: 'Why does the same party keep coming back?', page: 'nemesis' },
  ] },
  { id: 'rooms', title: 'Rooms and staffing', rows: [
    { q: 'Where do my monsters fight?', page: 'stations' },
    { q: 'How do I choose who guards where?', page: 'staffing_board' },
    { q: 'How do traps and upgrades work?', page: 'traps' },
    { q: 'What does a room level do?', page: 'room_levels' },
    { q: 'How do I change my floor plan?', page: 'remodel' },
    { q: 'Why are dungeons different shapes?', page: 'board_shapes' },
    { q: 'What are temps?', page: 'temp_agency' },
  ] },
  { id: 'crew', title: 'Hiring and crew', rows: [
    { q: 'How do I hire monsters?', page: 'tavern' },
    { q: 'How do I equip my crew?', page: 'crew' },
    { q: 'What are Hiring Contracts?', page: 'contracts' },
    { q: 'What is an Exit Interview voucher?', page: 'vouchers' },
    { q: 'How do I merge monsters?', page: 'ranked_monsters' },
    { q: 'What are careers and titles?', page: 'careers' },
    { q: 'What does a Director do?', page: 'directors' },
  ] },
  { id: 'money', title: 'Gear and money', rows: [
    { q: 'What does the Forge do?', page: 'forge' },
    { q: 'How do I merge, reforge or salvage gear?', page: 'blacksmith' },
    { q: 'What are gems for?', page: 'treasury' },
    { q: 'What is an Item Audit?', page: 'item_audits' },
    { q: 'What is Petty Cash?', page: 'petty_cash' },
  ] },
  { id: 'company', title: 'Your company', rows: [
    { q: 'What is in the Town?', page: 'town' },
    { q: 'How do I get promoted?', page: 'promotion' },
    { q: 'How do I earn while I am away?', page: 'managers' },
    { q: 'What are Branch Offices?', page: 'branch_offices' },
    { q: 'What is the Strategy Board?', page: 'strategy_board' },
    { q: 'What is the Briefing on the Notice Board?', page: 'daily_briefing' },
    { q: 'How do Case Files pay?', page: 'case_files' },
    { q: 'What does the Board’s envelope do?', page: 'board_meetings' },
    { q: 'What are Divisions?', page: 'divisions' },
    { q: 'Should I sell the company?', page: 'buyout' },
    { q: 'What is a Silent Partner?', page: 'silent_partners' },
  ] },
  { id: 'projects', title: 'Projects and rivals', rows: [
    { q: 'What is Overtime?', page: 'overtime_shifts' },
    { q: 'What is a Hostile Takeover?', page: 'hostile_takeover' },
    { q: 'What is Competitor Analysis?', page: 'site_visits' },
    { q: 'What does the Intelligence Division do?', page: 'intel_division' },
    { q: 'What is Market Research?', page: 'market_research' },
    { q: 'What are Contract Terms?', page: 'contract_terms' },
    { q: 'What is the Hall of Records?', page: 'hall_of_records' },
  ] },
  { id: 'events', title: 'Events', rows: [
    { q: 'What are live events?', page: 'live_events' },
  ] },
];

/** A page's question (the first that opens it). */
export const questionOf = (page: PageId): string | undefined => CHAPTERS.flatMap(ch => ch.rows).find(r => r.page === page)?.q;
export const chapterOf = (page: PageId): Chapter | undefined => CHAPTERS.find(ch => ch.rows.some(r => r.page === page));

/** Where a page's "Go there" leads (pages without one explain something seen only in a raid, or everywhere). */
export const PAGE_TARGET: Partial<Record<PageId, NavTarget>> = {
  raids: { room: 'dungeons' }, stations: { room: 'dungeons' }, staffing_board: { room: 'dungeons' }, traps: { room: 'dungeons' },
  room_levels: { room: 'dungeons' }, remodel: { room: 'dungeons' }, temp_agency: { room: 'dungeons' }, divisions: { room: 'dungeons' },
  tavern: { room: 'crew' }, contracts: { room: 'crew' }, vouchers: { room: 'crew' }, /* S3 c42722a9: hiring, contracts and vouchers are the Monster Mixer's */ crew: { room: 'crew' }, ranked_monsters: { room: 'crew' }, careers: { room: 'crew' },
  forge: { room: 'gear', gear: 'forge' }, blacksmith: { room: 'gear', gear: 'forge' }, treasury: { room: 'gear', gear: 'treasury' }, item_audits: { room: 'gear', gear: 'inventory' },
  town: { room: 'town' }, promotion: { room: 'company' }, managers: { room: 'dungeons' },
  strategy_board: { room: 'company', company: 'strategy_board' }, directors: { room: 'company', company: 'directors' },
  daily_briefing: { room: 'hq', sheet: 'briefing' }, case_files: { room: 'company', company: 'case_files' },
  board_meetings: { room: 'company', company: 'board_meeting' }, buyout: { room: 'company', company: 'buyout' },
  site_visits: { room: 'company', company: 'site_visit' },
};

/** The answer's first sentence (the bold line under a question and at the top of its page). */
export function firstSentence(body: string): string {
  const m = /^(.+?[.!?])(\s|$)/.exec(body.trim());
  return (m ? m[1]! : body).trim();
}

/** Lower-case words for search (punctuation dropped). */
const norm = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/** Whether every word of the query starts a word in the text ("brief" finds "Daily Briefing"). */
export function matches(query: string, ...texts: (string | undefined)[]): boolean {
  const q = norm(query).split(' ').filter(Boolean);
  if (!q.length) return false;
  const words = norm(texts.filter(Boolean).join(' ')).split(' ');
  return q.every(w => words.some(t => t.startsWith(w)));
}

/** A page body as the answer (first sentence), up to two more sentences, and the rest. */
export function pageParts(body: string): { lead: string; short: string; rest: string } {
  const lead = firstSentence(body);
  const after = body.trim().slice(lead.length).trim();
  const sentences = after.match(/[^.!?]+[.!?]+(\s+|$)/g) ?? (after ? [after] : []);
  const short = sentences.slice(0, 2).join('').trim();
  return { lead, short, rest: after.slice(short.length).trim() };
}
