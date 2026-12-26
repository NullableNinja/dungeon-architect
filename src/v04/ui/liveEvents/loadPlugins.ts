/**
 * Live events · loads the sibling streams' registrations, if their folders exist on this branch: E3c's season
 * (engine `season/index.ts`, UI `season/register.tsx`) and E3b's rotation (engine `events/register.ts`, UI
 * `games/register.tsx`). A glob, so the core neither imports their files nor breaks when they are absent.
 */
import.meta.glob(['../../engine/liveEvents/season/index.ts', '../../engine/liveEvents/events/register.ts', './season/register.tsx', './games/register.tsx'], { eager: true });
import type { CompanyState } from '../../engine/company';
import { registerHiddenCheck } from '../../engine/liveEvents/plugins';
// Q1-021: E6's walkthrough (engine/intro/progress.ts `introActive`) hides every event surface while it runs.
const intro = import.meta.glob<{ introActive?: (c: CompanyState) => boolean }>('../../engine/intro/progress.ts', { eager: true });
for (const m of Object.values(intro)) if (typeof m.introActive === 'function') registerHiddenCheck(c => m.introActive!(c));
export {};
