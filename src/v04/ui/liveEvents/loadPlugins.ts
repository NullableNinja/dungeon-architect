/**
 * Live events · loads the sibling streams' registrations, if their folders exist on this branch: E3c's season
 * (engine `season/index.ts`, UI `season/register.tsx`) and E3b's rotation (engine `events/register.ts`, UI
 * `games/register.tsx`). A glob, so the core neither imports their files nor breaks when they are absent.
 */
import.meta.glob(['../../engine/liveEvents/season/index.ts', '../../engine/liveEvents/events/register.ts', './season/register.tsx', './games/register.tsx'], { eager: true });
import './eager'; // E6's walkthrough check
export {};
