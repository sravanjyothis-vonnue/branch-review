import type { BranchComparison, BranchRef } from '../types/review';
import { countAheadBehind, findMergeBase } from './ancestry';
import { getBranchCommits } from './commits';
import { getChangedFilesBetween } from './diff';
import { ComparisonError } from './gitError';
import { sumDiffTotals } from '../parsers/changedFilesMerger';
import { getHeadState, isShallowRepository } from './repository';
import { resolveCommitSha } from './revisions';

/**
 * Compares the current HEAD against `base` using three-dot semantics:
 * the diff runs from the merge-base to HEAD, so changes that landed on the base
 * after the branch was created are not counted as this branch's changes.
 *
 * Working tree changes are never included. If the histories share no common
 * ancestor, `mergeBaseSha` is `null` and `files` is empty rather than misleading.
 */
export async function compareBranches(repoRoot: string, base: BranchRef): Promise<BranchComparison> {
  const head = await getHeadState(repoRoot);

  if (head.kind === 'unborn') {
    throw new ComparisonError('NO_COMMITS_YET', 'The current branch has no commits yet.');
  }

  const baseSha = await resolveCommitSha(repoRoot, base.fullRef);

  if (baseSha === null) {
    throw new ComparisonError('BASE_BRANCH_NOT_FOUND', `Base branch "${base.name}" could not be found.`);
  }

  const [mergeBaseSha, aheadBehind, commits, isShallow] = await Promise.all([
    findMergeBase(repoRoot, baseSha, head.commitSha),
    countAheadBehind(repoRoot, baseSha, head.commitSha),
    getBranchCommits(repoRoot, baseSha, head.commitSha),
    isShallowRepository(repoRoot),
  ]);

  const files =
    mergeBaseSha === null ? [] : await getChangedFilesBetween(repoRoot, mergeBaseSha, head.commitSha);

  return {
    head,
    base,
    mergeBaseSha,
    aheadBehind,
    files,
    totals: sumDiffTotals(files),
    commits,
    isShallowRepository: isShallow,
  };
}
