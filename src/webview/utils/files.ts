import type { ChangedFile } from '../../types/review';
import { LARGE_DIFF_LINE_THRESHOLD } from '../constants';

/** Shows `old → new` for renames and copies, otherwise just the path. */
export function describeFilePath(file: ChangedFile): string {
  return file.oldPath === null ? file.path : `${file.oldPath} → ${file.path}`;
}

/** Element id of a file's diff block. Index-based because paths can contain any character. */
export function fileAnchorId(index: number): string {
  return `file-diff-${index}`;
}

export function isLargeDiff(file: ChangedFile): boolean {
  return (file.additions ?? 0) + (file.deletions ?? 0) > LARGE_DIFF_LINE_THRESHOLD;
}
