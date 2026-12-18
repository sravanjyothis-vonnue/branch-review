/** Name of the Git executable resolved from the user's PATH. */
export const GIT_EXECUTABLE = 'git';

/** Maximum time a single Git command may run before it is killed. */
export const DEFAULT_COMMAND_TIMEOUT_MS = 30_000;

/** Maximum combined stdout and stderr size accepted from a single command. */
export const MAX_OUTPUT_BYTES = 50 * 1024 * 1024;

/** Separator used by Git when `-z` is passed. Safe for filenames with spaces or newlines. */
export const NUL_SEPARATOR = '\0';

/**
 * Environment overrides applied to every Git process.
 *
 * - GIT_TERMINAL_PROMPT=0: never block waiting for credentials.
 * - GIT_OPTIONAL_LOCKS=0: keep read-only commands (like `status`) from taking the index lock.
 * - LC_ALL=C: stable, English error messages that we can classify reliably.
 */
export const GIT_ENVIRONMENT_OVERRIDES: Readonly<Record<string, string>> = {
  GIT_TERMINAL_PROMPT: '0',
  GIT_OPTIONAL_LOCKS: '0',
  LC_ALL: 'C',
};

/** Ref namespaces used when listing branches. */
export const LOCAL_BRANCH_REF_PREFIX = 'refs/heads/';
export const REMOTE_BRANCH_REF_PREFIX = 'refs/remotes/';

/** The symbolic `<remote>/HEAD` ref points at a branch and is not a branch itself. */
export const REMOTE_HEAD_NAME = 'HEAD';

/** ASCII "unit separator". It never appears in commit metadata, so it is safe between fields. */
export const COMMIT_FIELD_SEPARATOR = '\x1f';

/** Number of fields in {@link COMMIT_LOG_FORMAT}. Must match the template below. */
export const COMMIT_FIELD_COUNT = 5;

/** `git log --format` template: full SHA, short SHA, author name, author date (ISO), subject. */
export const COMMIT_LOG_FORMAT = ['%H', '%h', '%an', '%aI', '%s'].join('%x1f');

/** Output flags shared by every changed-file listing. `-M` turns on rename detection. */
export const NAME_STATUS_FLAGS = ['--name-status', '-z', '-M', '--no-color'] as const;
export const NUMSTAT_FLAGS = ['--numstat', '-z', '-M', '--no-color'] as const;

/** Keeps non-ASCII filenames readable in diff headers instead of octal-escaping them. */
export const UNQUOTED_PATHS_CONFIG = ['-c', 'core.quotepath=false'] as const;

/**
 * Flags for line-by-line diffs: no colors, no external diff or textconv programs
 * (so output is identical on every machine), rename detection, and 3 lines of context.
 */
export const UNIFIED_DIFF_FLAGS = ['--no-color', '--no-ext-diff', '--no-textconv', '-M', '-U3'] as const;
