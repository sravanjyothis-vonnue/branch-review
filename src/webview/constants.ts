import type { DiffViewMode } from '../types/diff';
import type { FileChangeStatus } from '../types/review';

/** One-letter badges shown next to each changed file. */
export const STATUS_BADGES: Readonly<Record<FileChangeStatus, string>> = {
  added: 'A',
  modified: 'M',
  deleted: 'D',
  renamed: 'R',
  copied: 'C',
  typeChanged: 'T',
};

export const SHORT_SHA_LENGTH = 7;
export const BASE_PLACEHOLDER_LABEL = 'Select base branch…';

/** Files with more changed lines than this start collapsed, like GitLab's "large diff" handling. */
export const LARGE_DIFF_LINE_THRESHOLD = 600;

export const DEFAULT_DIFF_VIEW_MODE: DiffViewMode = 'inline';

export const VIEW_MODE_OPTIONS: ReadonlyArray<{ mode: DiffViewMode; label: string }> = [
  { mode: 'inline', label: 'Inline' },
  { mode: 'sideBySide', label: 'Side-by-side' },
];
