import type { BranchRef } from '../types/review';
import { LOCAL_BRANCH_REF_PREFIX, REMOTE_BRANCH_REF_PREFIX } from './constants';
import { runGit } from './exec';
import { parseBranchRefs } from '../parsers/branchRefParser';
import { splitLines } from '../utils/output';

export async function listRemoteNames(repoRoot: string): Promise<string[]> {
  const result = await runGit(['remote'], { cwd: repoRoot });
  return splitLines(result.stdout);
}

/**
 * Lists every local branch and remote-tracking branch, sorted by ref name.
 * Works with any number of remotes. Nothing is fetched, so remote-tracking
 * branches reflect the last time the user fetched.
 */
export async function listBranches(repoRoot: string): Promise<BranchRef[]> {
  const remoteNames = await listRemoteNames(repoRoot);
  const result = await runGit(
    [
      'for-each-ref',
      '--format=%(refname)',
      '--sort=refname',
      LOCAL_BRANCH_REF_PREFIX.replace(/\/$/, ''),
      REMOTE_BRANCH_REF_PREFIX.replace(/\/$/, ''),
    ],
    { cwd: repoRoot },
  );

  return parseBranchRefs(result.stdout, remoteNames);
}
