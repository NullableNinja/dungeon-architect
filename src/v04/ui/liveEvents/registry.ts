/**
 * Live events · UI plug-in points: E3c adds a Season tab, E3b supplies the week's game screen (the Shredder stays the
 * Shred Week game and the fallback). Register once at module load; the hub reads them on every render.
 */
import type { ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import type { Act } from '../act';

export interface HubTab { id: string; label: string; order?: number; show?: (c: CompanyState) => boolean; render: (c: CompanyState, act: Act) => ReactNode }
const tabs: HubTab[] = [];
export function registerHubTab(tab: HubTab): void { const i = tabs.findIndex(t => t.id === tab.id); if (i >= 0) tabs[i] = tab; else tabs.push(tab); }
export const hubTabs = (c: CompanyState): HubTab[] => tabs.filter(t => t.show?.(c) ?? true).sort((a, b) => (a.order ?? 50) - (b.order ?? 50));

/** The week's game: return a screen for this company's week, or null to keep The Shredder. */
export type GameScreen = { label: (c: CompanyState) => string | null; render: (c: CompanyState, act: Act) => ReactNode };
let game: GameScreen | null = null;
export function registerGameScreen(g: GameScreen | null): void { game = g; }
export const gameScreen = (): GameScreen | null => game;
