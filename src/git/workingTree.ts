import type { WorkingTreeStatus } from '../types/review';
import { runGit } from './exec';
import { parseWorkingTreeStatus } from '../parsers/statusParser';

/**
 * Reports staged, unstaged, untracked and conflicted paths.
 * Kept separate from branch comparison on purpose: these changes are never part of a branch diff.
 */
export async function getWorkingTreeStatus(repoRoot: string): Promise<WorkingTreeStatus> {
  const result = await runGit(['status', '--porcelain=v1', '-z', '--untracked-files=all'], {
    cwd: repoRoot,
  });

  return parseWorkingTreeStatus(result.stdout);
}
