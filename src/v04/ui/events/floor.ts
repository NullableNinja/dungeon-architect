/**
 * S5 with S2 (the lead's ruling for Tommy, 2026-12-27): the floor change. At the end of the road the party takes the lift
 * back to the lobby (a lap: `RaidState.laps` +1, the Landing's `lap`), so the token jumps back to the start. Each lap
 * is a floor. This line is the one wording for it: S2's board banner shows it first, while the token is still, and the
 * raid ticker then takes the same words (no stamp, no second announcement). Neutral: the board and the ticker both
 * import it.
 */
export interface FloorLine { title: string; sub: string }
/** `floor` = laps + 1 (the first lap takes the party to Floor 2); `name` = the dungeon's display name. */
export function floorLine(floor: number, name?: string): FloorLine {
  return { title: `Floor ${floor}`, sub: name ? `Deeper into ${name}` : 'Deeper in' };
}
export const floorText = (l: FloorLine): string => `${l.title} · ${l.sub}`;
