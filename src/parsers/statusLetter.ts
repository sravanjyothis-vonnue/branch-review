import type { FileChangeStatus } from '../types/review';

const STATUS_BY_LETTER: Readonly<Record<string, FileChangeStatus>> = {
  A: 'added',
  M: 'modified',
  D: 'deleted',
  R: 'renamed',
  C: 'copied',
  T: 'typeChanged',
};

/**
 * Maps a Git status token to a {@link FileChangeStatus}.
 * Accepts tokens with a similarity score such as `R100`. Unknown letters fall back to `modified`.
 */
export function mapStatusLetter(statusToken: string): FileChangeStatus {
  return STATUS_BY_LETTER[statusToken.charAt(0)] ?? 'modified';
}

/** Renames and copies are the only statuses where Git also reports the original path. */
export function hasOldPath(status: FileChangeStatus): boolean {
  return status === 'renamed' || status === 'copied';
}
