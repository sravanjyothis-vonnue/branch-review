import { spawn } from 'node:child_process';

import {
  DEFAULT_COMMAND_TIMEOUT_MS,
  GIT_ENVIRONMENT_OVERRIDES,
  GIT_EXECUTABLE,
  MAX_OUTPUT_BYTES,
} from './constants';
import { classifyFailedExit, GitCommandError } from './gitError';

export interface GitExecOptions {
  /** Directory the command runs in (normally the repository root). */
  cwd: string;
  timeoutMs?: number;
  /**
   * Exit codes treated as success. Some Git commands use non-zero codes as
   * meaningful answers, e.g. `merge-base` exits with 1 when there is no common ancestor.
   */
  allowedExitCodes?: readonly number[];
}

export interface GitExecResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

/**
 * Runs `git <args>` without a shell, so arguments are never interpreted or
 * expanded. Rejects with a {@link GitCommandError} on any failure.
 */
export function runGit(args: readonly string[], options: GitExecOptions): Promise<GitExecResult> {
  const { cwd, timeoutMs = DEFAULT_COMMAND_TIMEOUT_MS, allowedExitCodes = [0] } = options;

  return new Promise<GitExecResult>((resolve, reject) => {
    const child = spawn(GIT_EXECUTABLE, [...args], {
      cwd,
      env: { ...process.env, ...GIT_ENVIRONMENT_OVERRIDES },
      shell: false,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let collectedBytes = 0;
    let isSettled = false;
    let timeoutHandle: NodeJS.Timeout | undefined;

    const fail = (error: GitCommandError): void => {
      if (isSettled) {
        return;
      }
      isSettled = true;
      clearTimeout(timeoutHandle);
      child.kill();
      reject(error);
    };

    const collectChunk = (chunks: Buffer[], chunk: Buffer): void => {
      collectedBytes += chunk.length;
      if (collectedBytes > MAX_OUTPUT_BYTES) {
        fail(
          new GitCommandError({
            code: 'OUTPUT_TOO_LARGE',
            args,
            message: `git ${args[0] ?? ''} produced more than ${MAX_OUTPUT_BYTES} bytes of output.`,
          }),
        );
        return;
      }
      chunks.push(chunk);
    };

    timeoutHandle = setTimeout(() => {
      fail(
        new GitCommandError({
          code: 'TIMEOUT',
          args,
          message: `git ${args[0] ?? ''} timed out after ${timeoutMs} ms.`,
        }),
      );
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => collectChunk(stdoutChunks, chunk));
    child.stderr.on('data', (chunk: Buffer) => collectChunk(stderrChunks, chunk));

    child.on('error', (spawnError: NodeJS.ErrnoException) => {
      const isGitMissing = spawnError.code === 'ENOENT';
      fail(
        new GitCommandError({
          code: isGitMissing ? 'GIT_NOT_FOUND' : 'COMMAND_FAILED',
          args,
          message: isGitMissing
            ? 'Git executable was not found. Please install Git and make sure it is on your PATH.'
            : spawnError.message,
        }),
      );
    });

    child.on('close', (exitCode) => {
      if (isSettled) {
        return;
      }
      isSettled = true;
      clearTimeout(timeoutHandle);

      const stdout = Buffer.concat(stdoutChunks).toString('utf8');
      const stderr = Buffer.concat(stderrChunks).toString('utf8');

      if (exitCode !== null && allowedExitCodes.includes(exitCode)) {
        resolve({ stdout, stderr, exitCode });
        return;
      }

      reject(
        new GitCommandError({
          code: classifyFailedExit(stderr),
          args,
          exitCode,
          stderr,
          message: `git ${args.join(' ')} failed (exit ${exitCode}): ${stderr.trim()}`,
        }),
      );
    });
  });
}
