import type { ChangedFile } from '../types/review';
import { NAME_STATUS_FLAGS, NUMSTAT_FLAGS } from './constants';
import { runGit } from './exec';
import { mergeChangedFiles } from '../parsers/changedFilesMerger';
import { parseNameStatus } from '../parsers/nameStatusParser';
import { parseNumstat } from '../parsers/numstatParser';

/**
 * Lists changed files for any diff-like command, e.g. `['diff']` with two revisions.
 * Status and line counts come from two separate Git calls and are merged by path.
 */
export async function readChangedFiles(
  repoRoot: string,
  command: readonly string[],
  revisions: readonly string[],
): Promise<ChangedFile[]> {
  const [nameStatusResult, numstatResult] = await Promise.all([
    runGit([...command, ...NAME_STATUS_FLAGS, ...revisions, '--'], { cwd: repoRoot }),
    runGit([...command, ...NUMSTAT_FLAGS, ...revisions, '--'], { cwd: repoRoot }),
  ]);

  return mergeChangedFiles(
    parseNameStatus(nameStatusResult.stdout),
    parseNumstat(numstatResult.stdout),
  );
}

/** Files changed between two commits (`git diff <from> <to>`). Read-only. */
export function getChangedFilesBetween(
  repoRoot: string,
  fromRevision: string,
  toRevision: string,
): Promise<ChangedFile[]> {
  return readChangedFiles(repoRoot, ['diff'], [fromRevision, toRevision]);
}
