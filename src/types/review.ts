/**
 * Shared data contracts for Branch Review.
 *
 * These types describe what the Git layer returns. The webview and the
 * extension host depend on them, so keep them free of VS Code and Node imports.
 */

// ---------------------------------------------------------------------------
// Branches and HEAD
// ---------------------------------------------------------------------------

export type BranchKind = 'local' | 'remote';

export interface BranchRef {
  /** Short, display-friendly name, e.g. `feature/login` or `origin/main`. */
  name: string;
  /** Fully qualified ref, e.g. `refs/heads/feature/login`. Safe to pass to Git. */
  fullRef: string;
  kind: BranchKind;
  /** Remote name for remote-tracking branches (e.g. `origin`), otherwise `null`. */
  remoteName: string | null;
}

export type HeadState =
  | { kind: 'branch'; branchName: string; commitSha: string }
  | { kind: 'detached'; commitSha: string }
  /** A repository that has no commits yet. */
  | { kind: 'unborn'; branchName: string };

// ---------------------------------------------------------------------------
// Changed files
// ---------------------------------------------------------------------------

export type FileChangeStatus =
  | 'added'
  | 'modified'
  | 'deleted'
  | 'renamed'
  | 'copied'
  | 'typeChanged';

export interface ChangedFile {
  path: string;
  /** Previous path for renamed or copied files, otherwise `null`. */
  oldPath: string | null;
  status: FileChangeStatus;
  /** `null` for binary files, where Git reports no line counts. */
  additions: number | null;
  deletions: number | null;
  isBinary: boolean;
}

export interface DiffTotals {
  additions: number;
  deletions: number;
}

// ---------------------------------------------------------------------------
// Commits and ancestry
// ---------------------------------------------------------------------------

export interface CommitInfo {
  sha: string;
  shortSha: string;
  subject: string;
  authorName: string;
  /** Author date in strict ISO 8601 format. */
  authoredAt: string;
}

export interface AheadBehind {
  /** Commits on the current branch that the base does not have. */
  ahead: number;
  /** Commits on the base that the current branch does not have. */
  behind: number;
}

// ---------------------------------------------------------------------------
// Comparison results
// ---------------------------------------------------------------------------

export interface BranchComparison {
  head: HeadState;
  base: BranchRef;
  /** `null` when the two histories share no common ancestor (or history is shallow). */
  mergeBaseSha: string | null;
  aheadBehind: AheadBehind;
  files: ChangedFile[];
  totals: DiffTotals;
  /** Commits introduced by the current branch, newest first. */
  commits: CommitInfo[];
  /** Shallow clones may lack history, which can hide the merge-base or skew counts. */
  isShallowRepository: boolean;
}

// ---------------------------------------------------------------------------
// Working tree
// ---------------------------------------------------------------------------

export interface WorkingTreeEntry {
  path: string;
  oldPath: string | null;
  status: FileChangeStatus;
}

export interface WorkingTreeStatus {
  staged: WorkingTreeEntry[];
  unstaged: WorkingTreeEntry[];
  untracked: string[];
  conflicted: string[];
}
