import type { FileDiff } from './diff';
import type { BranchComparison, BranchRef, HeadState } from './review';

/**
 * Message contract between the extension host and the webview.
 * Both sides import these types, so a typo becomes a compile error instead of a silent bug.
 */

export interface RepositoryInfo {
  repositoryName: string;
  head: HeadState;
  branches: BranchRef[];
  /** Full ref of the base branch currently selected, or `null` if none is selected yet. */
  selectedBaseFullRef: string | null;
}

export type WebviewToExtensionMessage =
  /** Sent once the webview has loaded and is listening. Also asks for a fresh load. */
  | { type: 'ready' }
  | { type: 'selectBase'; baseFullRef: string }
  | { type: 'refresh' };

export type ExtensionToWebviewMessage =
  | { type: 'loading' }
  | { type: 'repositoryLoaded'; repository: RepositoryInfo }
  /** The file list and totals. Line-by-line diffs follow separately in `diffsLoaded`. */
  | { type: 'comparisonLoaded'; comparison: BranchComparison }
  | { type: 'diffsLoaded'; diffs: FileDiff[] }
  | { type: 'diffsFailed'; message: string }
  | { type: 'error'; message: string; code: string | null };
