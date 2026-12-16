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
