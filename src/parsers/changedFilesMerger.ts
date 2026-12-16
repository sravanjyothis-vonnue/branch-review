import type { ChangedFile, DiffTotals } from '../types/review';
import type { NameStatusEntry } from './nameStatusParser';
import type { NumstatEntry } from './numstatParser';

/** Combines status information (what happened) with line counts (how much), keyed by path. */
export function mergeChangedFiles(
  nameStatusEntries: readonly NameStatusEntry[],
  numstatEntries: readonly NumstatEntry[],
): ChangedFile[] {
  const numstatByPath = new Map(numstatEntries.map((entry) => [entry.path, entry]));

  return nameStatusEntries.map((entry) => {
    const lineCounts = numstatByPath.get(entry.path);

    return {
      path: entry.path,
      oldPath: entry.oldPath,
      status: entry.status,
      additions: lineCounts?.additions ?? null,
      deletions: lineCounts?.deletions ?? null,
      isBinary: lineCounts?.isBinary ?? false,
    };
  });
}

/** Adds up line counts. Binary files have no counts and contribute zero. */
export function sumDiffTotals(files: readonly ChangedFile[]): DiffTotals {
  return files.reduce<DiffTotals>(
    (totals, file) => ({
      additions: totals.additions + (file.additions ?? 0),
      deletions: totals.deletions + (file.deletions ?? 0),
    }),
    { additions: 0, deletions: 0 },
  );
}
