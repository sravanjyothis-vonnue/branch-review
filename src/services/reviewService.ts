import { basename } from 'node:path';

import {
  ComparisonError,
  GitCommandError,
  compareBranches,
  getBranchFileDiffs,
  getHeadState,
  listBranches,
} from '../git';
import type { ExtensionToWebviewMessage, WebviewToExtensionMessage } from '../types/messages';
import type { BranchComparison, BranchRef } from '../types/review';

export type PostMessage = (message: ExtensionToWebviewMessage) => void;

interface DescribedError {
  message: string;
  code: string | null;
}

function describeError(error: unknown): DescribedError {
  if (error instanceof ComparisonError || error instanceof GitCommandError) {
    return { message: error.message, code: error.code };
  }

  return { message: error instanceof Error ? error.message : String(error), code: null };
}

/**
 * Turns webview requests into Git work and replies through `post`.
 * Has no `vscode` imports, so it is tested against real temporary repositories.
 */
export class ReviewService {
  private selectedBase: BranchRef | null = null;
  private latestComparisonRequestId = 0;

  constructor(
    private readonly repoRoot: string,
    private readonly post: PostMessage,
  ) {}

  async handleMessage(message: WebviewToExtensionMessage): Promise<void> {
    try {
      switch (message.type) {
        case 'ready':
        case 'refresh':
          await this.loadRepository();
          break;
        case 'selectBase':
          await this.selectBase(message.baseFullRef);
          break;
      }
    } catch (error) {
      this.post({ type: 'error', ...describeError(error) });
    }
  }

  private async loadRepository(): Promise<void> {
    this.post({ type: 'loading' });

    const [head, branches] = await Promise.all([getHeadState(this.repoRoot), listBranches(this.repoRoot)]);
    const stillAvailableBase = branches.find((branch) => branch.fullRef === this.selectedBase?.fullRef) ?? null;
    const removedBase = stillAvailableBase === null ? this.selectedBase : null;

    this.selectedBase = stillAvailableBase;
    this.post({
      type: 'repositoryLoaded',
      repository: {
        repositoryName: basename(this.repoRoot),
        head,
        branches,
        selectedBaseFullRef: stillAvailableBase?.fullRef ?? null,
      },
    });

    if (removedBase !== null) {
      this.post({
        type: 'error',
        message: `The base branch "${removedBase.name}" no longer exists. Please select another one.`,
        code: 'BASE_BRANCH_NOT_FOUND',
      });
      return;
    }

    if (stillAvailableBase !== null) {
      await this.loadComparison(stillAvailableBase);
    }
  }

  private async selectBase(baseFullRef: string): Promise<void> {
    // Only refs that Git actually lists are accepted, never arbitrary strings from the webview.
    const branches = await listBranches(this.repoRoot);
    const base = branches.find((branch) => branch.fullRef === baseFullRef);

    if (base === undefined) {
      this.post({ type: 'error', message: 'The selected base branch could not be found.', code: 'BASE_BRANCH_NOT_FOUND' });
      return;
    }

    this.selectedBase = base;
    await this.loadComparison(base);
  }

  private async loadComparison(base: BranchRef): Promise<void> {
    const requestId = ++this.latestComparisonRequestId;
    this.post({ type: 'loading' });

    try {
      const comparison = await compareBranches(this.repoRoot, base);

      // A newer request started while this one ran, so this result is stale.
      if (requestId !== this.latestComparisonRequestId) {
        return;
      }

      this.post({ type: 'comparisonLoaded', comparison });
      await this.loadDiffs(comparison, requestId);
    } catch (error) {
      if (requestId === this.latestComparisonRequestId) {
        this.post({ type: 'error', ...describeError(error) });
      }
    }
  }

  /** Sent after the file list so the page shows up immediately and the line changes fill in. */
  private async loadDiffs(comparison: BranchComparison, requestId: number): Promise<void> {
    const headSha = comparison.head.kind === 'unborn' ? null : comparison.head.commitSha;

    try {
      const diffs =
        comparison.mergeBaseSha === null || headSha === null || comparison.files.length === 0
          ? []
          : await getBranchFileDiffs(this.repoRoot, comparison.mergeBaseSha, headSha, comparison.files);

      if (requestId === this.latestComparisonRequestId) {
        this.post({ type: 'diffsLoaded', diffs });
      }
    } catch (error) {
      if (requestId === this.latestComparisonRequestId) {
        this.post({ type: 'diffsFailed', message: describeError(error).message });
      }
    }
  }
}
