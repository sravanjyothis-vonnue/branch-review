import type { FileChangeStatus } from '../types/review';
import { splitNulDelimited } from '../utils/output';
import { createTokenReader } from '../utils/tokenReader';
import { hasOldPath, mapStatusLetter } from './statusLetter';

export interface NameStatusEntry {
  path: string;
  oldPath: string | null;
  status: FileChangeStatus;
}

/**
 * Parses `git diff --name-status -z` output.
 *
 * Normal records are `STATUS\0path\0`. Renames and copies carry two paths:
 * `R100\0oldPath\0newPath\0`.
 */
export function parseNameStatus(output: string): NameStatusEntry[] {
  const reader = createTokenReader(splitNulDelimited(output));
  const entries: NameStatusEntry[] = [];

  while (reader.hasMore()) {
    const status = mapStatusLetter(reader.next());

    if (hasOldPath(status)) {
      const oldPath = reader.next();
      const path = reader.next();
      entries.push({ status, oldPath, path });
    } else {
      entries.push({ status, oldPath: null, path: reader.next() });
    }
  }

  return entries;
}
