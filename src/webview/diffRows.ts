import type { DiffLine } from '../types/diff';

export interface SideBySideRow {
  left: DiffLine | null;
  right: DiffLine | null;
}

/**
 * Lays a hunk out in two columns. Context lines appear on both sides. A block of
 * deleted lines followed by added lines is paired row by row, so edits line up,
 * and the shorter side is padded with empty cells.
 */
export function buildSideBySideRows(lines: readonly DiffLine[]): SideBySideRow[] {
  const rows: SideBySideRow[] = [];
  let pendingDeleted: DiffLine[] = [];
  let pendingAdded: DiffLine[] = [];

  const flushChangeBlock = (): void => {
    const rowCount = Math.max(pendingDeleted.length, pendingAdded.length);

    for (let index = 0; index < rowCount; index += 1) {
      rows.push({ left: pendingDeleted[index] ?? null, right: pendingAdded[index] ?? null });
    }

    pendingDeleted = [];
    pendingAdded = [];
  };

  for (const line of lines) {
    switch (line.type) {
      case 'deleted':
        if (pendingAdded.length > 0) {
          flushChangeBlock();
        }
        pendingDeleted.push(line);
        break;
      case 'added':
        pendingAdded.push(line);
        break;
      default:
        flushChangeBlock();
        rows.push({ left: line, right: line });
    }
  }

  flushChangeBlock();
  return rows;
}
