import { LOCAL_BRANCH_REF_PREFIX } from './constants';
import { runGit } from './exec';
import { GitCommandError } from './gitError';
import { resolveCommitSha } from './revisions';
import { trimTrailingNewline } from '../utils/output';
import type { HeadState } from '../types/review';

const NOT_SYMBOLIC_EXIT_CODE = 1;

/** Returns the repository root containing `startDirectory`, or `null` if it is not inside a repository. */
export async function findRepositoryRoot(startDirectory: string): Promise<string | null> {
  try {
    const result = await runGit(['rev-parse', '--show-toplevel'], { cwd: startDirectory });
    return trimTrailingNewline(result.stdout);
  } catch (error) {
    if (error instanceof GitCommandError && error.code === 'NOT_A_REPOSITORY') {
      return null;
    }
    throw error;
  }
}

/** Reads the branch `HEAD` points at (e.g. `refs/heads/main`), or `null` when HEAD is detached. */
async function readSymbolicHeadRef(repoRoot: string): Promise<string | null> {
  const result = await runGit(['symbolic-ref', '--quiet', 'HEAD'], {
    cwd: repoRoot,
    allowedExitCodes: [0, NOT_SYMBOLIC_EXIT_CODE],
  });

  return result.exitCode === 0 ? result.stdout.trim() : null;
}

/** Describes where HEAD is: on a branch, detached at a commit, or on a branch with no commits yet. */
export async function getHeadState(repoRoot: string): Promise<HeadState> {
  const symbolicRef = await readSymbolicHeadRef(repoRoot);
  const commitSha = await resolveCommitSha(repoRoot, 'HEAD');

  if (symbolicRef === null) {
    if (commitSha === null) {
      throw new Error('HEAD is detached but does not point at a commit.');
    }
    return { kind: 'detached', commitSha };
  }

  const branchName = symbolicRef.startsWith(LOCAL_BRANCH_REF_PREFIX)
    ? symbolicRef.slice(LOCAL_BRANCH_REF_PREFIX.length)
    : symbolicRef;

  return commitSha === null
    ? { kind: 'unborn', branchName }
    : { kind: 'branch', branchName, commitSha };
}

export async function isShallowRepository(repoRoot: string): Promise<boolean> {
  const result = await runGit(['rev-parse', '--is-shallow-repository'], { cwd: repoRoot });
  return result.stdout.trim() === 'true';
}
