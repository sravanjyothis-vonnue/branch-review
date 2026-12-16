import { runGit } from './exec';

const NOT_FOUND_EXIT_CODE = 1;

/**
 * Resolves any revision (branch ref, tag, `HEAD`, `<sha>^`) to a full commit SHA.
 * Returns `null` when the revision does not exist, e.g. `HEAD` in a repository with no commits.
 */
export async function resolveCommitSha(repoRoot: string, revision: string): Promise<string | null> {
  const result = await runGit(['rev-parse', '--verify', '--quiet', `${revision}^{commit}`], {
    cwd: repoRoot,
    allowedExitCodes: [0, NOT_FOUND_EXIT_CODE],
  });

  return result.exitCode === 0 ? result.stdout.trim() : null;
}
