import { parseUnifiedDiff } from '../parsers/unifiedDiffParser';
import type { FileDiff } from '../types/diff';
import type { ChangedFile } from '../types/review';
import { UNIFIED_DIFF_FLAGS, UNQUOTED_PATHS_CONFIG } from './constants';
import { runGit } from './exec';

/**
 * Line-by-line changes for every file between the merge-base and head.
 * Uses one Git call for the whole branch. Read-only and independent of the working tree.
 */
export async function getBranchFileDiffs(
  repoRoot: string,
  mergeBaseSha: string,
  headSha: string,
  files: readonly ChangedFile[],
): Promise<FileDiff[]> {
  const result = await runGit(
    [...UNQUOTED_PATHS_CONFIG, 'diff', ...UNIFIED_DIFF_FLAGS, mergeBaseSha, headSha, '--'],
    { cwd: repoRoot },
  );

  return parseUnifiedDiff(result.stdout, files);
}
