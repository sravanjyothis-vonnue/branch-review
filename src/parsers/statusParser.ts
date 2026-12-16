import type { WorkingTreeStatus } from '../types/review';
import { splitNulDelimited } from '../utils/output';
import { createTokenReader } from '../utils/tokenReader';
import { mapStatusLetter } from './statusLetter';

const UNTRACKED_CODE = '?';
const IGNORED_CODE = '!';
const UNCHANGED_CODE = ' ';
const UNMERGED_CODE = 'U';
/** Length of the `XY ` prefix that starts every porcelain record. */
const STATUS_PREFIX_LENGTH = 3;

function isRenameOrCopy(code: string): boolean {
  return code === 'R' || code === 'C';
}

/** Git marks conflicts with `U` on either side, or with both sides added (`AA`) or deleted (`DD`). */
function isConflict(indexCode: string, worktreeCode: string): boolean {
  return (
    indexCode === UNMERGED_CODE ||
    worktreeCode === UNMERGED_CODE ||
    (indexCode === 'A' && worktreeCode === 'A') ||
    (indexCode === 'D' && worktreeCode === 'D')
  );
}

/**
 * Parses `git status --porcelain=v1 -z` output.
 *
 * Each record is `XY path\0`, where X is the index (staged) state and Y the working tree state.
 * Renames are followed by an extra token holding the original path.
 */
export function parseWorkingTreeStatus(output: string): WorkingTreeStatus {
  const reader = createTokenReader(splitNulDelimited(output));
  const status: WorkingTreeStatus = { staged: [], unstaged: [], untracked: [], conflicted: [] };

  while (reader.hasMore()) {
    const record = reader.next();
    const indexCode = record.charAt(0);
    const worktreeCode = record.charAt(1);
    const path = record.slice(STATUS_PREFIX_LENGTH);
    const hasOriginalPath = isRenameOrCopy(indexCode) || isRenameOrCopy(worktreeCode);
    const originalPath = hasOriginalPath ? reader.next() : null;

    if (indexCode === UNTRACKED_CODE) {
      status.untracked.push(path);
    } else if (indexCode === IGNORED_CODE) {
      continue;
    } else if (isConflict(indexCode, worktreeCode)) {
      status.conflicted.push(path);
    } else {
      if (indexCode !== UNCHANGED_CODE) {
        status.staged.push({
          path,
          oldPath: isRenameOrCopy(indexCode) ? originalPath : null,
          status: mapStatusLetter(indexCode),
        });
      }

      if (worktreeCode !== UNCHANGED_CODE) {
        status.unstaged.push({
          path,
          oldPath: isRenameOrCopy(worktreeCode) ? originalPath : null,
          status: mapStatusLetter(worktreeCode),
        });
      }
    }
  }

  return status;
}
