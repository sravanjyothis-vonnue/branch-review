import type { ChangedFile, CommitInfo } from '../types/review';
import { COMMIT_LOG_FORMAT } from './constants';
import { getChangedFilesBetween, readChangedFiles } from './diff';
import { runGit } from './exec';
import { parseCommitLog } from '../parsers/commitLogParser';
import { resolveCommitSha } from './revisions';

/** Commits reachable from `headSha` but not from `baseSha` (`base..head`), newest first. */
export async function getBranchCommits(
  repoRoot: string,
  baseSha: string,
  headSha: string,
): Promise<CommitInfo[]> {
  const result = await runGit(
    ['log', '-z', `--format=${COMMIT_LOG_FORMAT}`, `${baseSha}..${headSha}`, '--'],
    { cwd: repoRoot },
  );

  return parseCommitLog(result.stdout);
}

/**
 * Files changed by a single commit, compared with its first parent.
 * Root commits (no parent) list every file as added. Merge commits show what the merge brought in.
 */
export async function getCommitChangedFiles(repoRoot: string, commitSha: string): Promise<ChangedFile[]> {
  const parentSha = await resolveCommitSha(repoRoot, `${commitSha}^`);

  if (parentSha !== null) {
    return getChangedFilesBetween(repoRoot, parentSha, commitSha);
  }

  return readChangedFiles(repoRoot, ['diff-tree', '--root', '--no-commit-id', '-r'], [commitSha]);
}
