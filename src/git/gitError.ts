export type GitErrorCode =
  | 'GIT_NOT_FOUND'
  | 'NOT_A_REPOSITORY'
  | 'TIMEOUT'
  | 'OUTPUT_TOO_LARGE'
  | 'COMMAND_FAILED';

export interface GitCommandErrorDetails {
  code: GitErrorCode;
  args: readonly string[];
  message: string;
  exitCode?: number | null;
  stderr?: string;
}

export class GitCommandError extends Error {
  readonly code: GitErrorCode;
  readonly args: readonly string[];
  readonly exitCode: number | null;
  readonly stderr: string;

  constructor(details: GitCommandErrorDetails) {
    super(details.message);
    this.name = 'GitCommandError';
    this.code = details.code;
    this.args = details.args;
    this.exitCode = details.exitCode ?? null;
    this.stderr = details.stderr ?? '';
  }
}

const NOT_A_REPOSITORY_PATTERN = /not a git repository/i;

/** Picks the most specific error code for a command that exited with an unexpected status. */
export function classifyFailedExit(stderr: string): GitErrorCode {
  return NOT_A_REPOSITORY_PATTERN.test(stderr) ? 'NOT_A_REPOSITORY' : 'COMMAND_FAILED';
}

export type ComparisonErrorCode = 'BASE_BRANCH_NOT_FOUND' | 'NO_COMMITS_YET';

/** Raised when a comparison cannot be built for a reason the UI should explain to the user. */
export class ComparisonError extends Error {
  readonly code: ComparisonErrorCode;

  constructor(code: ComparisonErrorCode, message: string) {
    super(message);
    this.name = 'ComparisonError';
    this.code = code;
  }
}
