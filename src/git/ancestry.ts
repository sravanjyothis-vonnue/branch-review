import type { AheadBehind } from '../types/review';
import { runGit } from './exec';

const NO_MERGE_BASE_EXIT_CODE = 1;

/**
 * Finds the best common ancestor of two commits.
 * Returns `null` when none exists: unrelated histories, or a shallow clone that is missing it.
 */
export async function findMergeBase(
  repoRoot: string,
  baseSha: string,
  headSha: string,
): Promise<string | null> {
  const result = await runGit(['merge-base', baseSha, headSha], {
    cwd: repoRoot,
    allowedExitCodes: [0, NO_MERGE_BASE_EXIT_CODE],
  });

  return result.exitCode === 0 ? result.stdout.trim() : null;
}

/**
 * Counts commits unique to each side of `base...head`.
 * `ahead`: on head only. `behind`: on base only.
 */
export async function countAheadBehind(
  repoRoot: string,
  baseSha: string,
  headSha: string,
): Promise<AheadBehind> {
  const result = await runGit(['rev-list', '--left-right', '--count', `${baseSha}...${headSha}`], {
    cwd: repoRoot,
  });

  // Output is "<left>\t<right>", where left is the base side and right is the head side.
  const [behindText = '0', aheadText = '0'] = result.stdout.trim().split(/\s+/);
  return { ahead: Number(aheadText), behind: Number(behindText) };
}
