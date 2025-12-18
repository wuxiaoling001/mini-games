export const WIDTH = 8;
export const HEIGHT = 8;
export const COLORS = [
  '#ef4444', // Red
  '#3b82f6', // Blue
  '#22c55e', // Green
  '#eab308', // Yellow
  '#a855f7', // Purple
  '#ec4899', // Pink
];

export interface M3Cell {
  id: number;
  color: string;
  row: number;
  col: number;
  isRemoving?: boolean;
  isNew?: boolean;
}

let idCounter = 0;

export const createInitialBoard = (): M3Cell[] => {
  const cells: M3Cell[] = [];
  for (let r = 0; r < HEIGHT; r++) {
    for (let c = 0; c < WIDTH; c++) {
      cells.push({
        id: idCounter++,
        row: r,
        col: c,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        isNew: true
      });
    }
  }
  return cells;
};

export const getCellAt = (cells: M3Cell[], r: number, c: number) => 
  cells.find(cell => cell.row === r && cell.col === c && !cell.isRemoving);

export const findConnectedGroup = (cells: M3Cell[], startCell: M3Cell): M3Cell[] => {
  const targetColor = startCell.color;
  const visited = new Set<number>();
  const group: M3Cell[] = [];
  const stack = [startCell];

  while (stack.length > 0) {
    const current = stack.pop()!;
    if (visited.has(current.id)) continue;
    visited.add(current.id);
    group.push(current);

    const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (const [dr, dc] of directions) {
      const neighbor = getCellAt(cells, current.row + dr, current.col + dc);
      if (neighbor && neighbor.color === targetColor && !visited.has(neighbor.id)) {
        stack.push(neighbor);
      }
    }
  }
  return group;
};

export const processGravity = (currentCells: M3Cell[], removingIds: Set<number>): { 
  updatedCells: M3Cell[], 
  scoreChange: number 
} => {
  // 1. Filter out removed cells
  let remaining = currentCells.filter(c => !removingIds.has(c.id));
  
  // 2. Process each column to apply gravity and fill top
  const newCells: M3Cell[] = [];
  const processedRemaining: M3Cell[] = [];

  for (let c = 0; c < WIDTH; c++) {
    // Get cells in this column, sort top to bottom (row ascending)
    const colCells = remaining
        .filter(cell => cell.col === c)
        .sort((a, b) => a.row - b.row);
    
    // Bottom-up fill
    let writeRow = HEIGHT - 1;
    
    // Existing cells fall down
    for (let i = colCells.length - 1; i >= 0; i--) {
      const cell = colCells[i];
      // Create a new object to trigger updates if needed, keeping ID
      processedRemaining.push({
        ...cell,
        row: writeRow,
        isNew: false
      });
      writeRow--;
    }
    
    // Fill empty space at top
    while (writeRow >= 0) {
      newCells.push({
        id: idCounter++,
        col: c,
        row: writeRow,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        isNew: true
      });
      writeRow--;
    }
  }
  
  const finalCells = [...processedRemaining, ...newCells];
  
  // Score Rule: At least 2 to clear.
  const count = removingIds.size;
  const scoreChange = count * 10 + (count > 2 ? (count - 2) * 15 : 0);

  return { updatedCells: finalCells, scoreChange };
};