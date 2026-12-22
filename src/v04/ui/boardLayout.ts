/**
 * Board geometry: tiles run clockwise around a portrait rectangle, START in the bottom-left corner.
 * For N tiles (N even) the perimeter of a cols × rows grid is 2(cols + rows) − 4 = N.
 */
export interface BoardGrid { cols: number; rows: number; cells: { x: number; y: number }[] }

export function boardGrid(count: number): BoardGrid {
  const half = Math.max(4, Math.ceil(count / 2) + 2);
  const cols = Math.max(3, Math.min(half - 3, Math.floor(half * 0.38)));
  const rows = half - cols;
  const cells: { x: number; y: number }[] = [];
  // Up the left side (from the bottom-left corner), across the top, down the right, back along the bottom.
  for (let y = rows - 1; y >= 0; y--) cells.push({ x: 0, y });
  for (let x = 1; x < cols; x++) cells.push({ x, y: 0 });
  for (let y = 1; y < rows; y++) cells.push({ x: cols - 1, y });
  for (let x = cols - 2; x >= 1; x--) cells.push({ x, y: rows - 1 });
  return { cols, rows, cells: cells.slice(0, count) };
}

/** The tiles a token passes through moving from `from` forward `steps` tiles (inclusive of the destination). */
export function hopPath(from: number, steps: number, size: number): number[] {
  return Array.from({ length: Math.max(0, steps) }, (_, i) => (from + i + 1) % size);
}
