import * as vscode from 'vscode';

import { OPEN_REVIEW_COMMAND_ID } from '../constants';
import { ReviewPanel } from '../providers/reviewPanel';
import { resolveRepositoryRoot } from '../repositoryContext';

export function registerOpenReviewCommand(context: vscode.ExtensionContext): vscode.Disposable {
  return vscode.commands.registerCommand(OPEN_REVIEW_COMMAND_ID, async () => {
    try {
      const repositoryRoot = await resolveRepositoryRoot();

      if (repositoryRoot !== undefined) {
        ReviewPanel.show(context.extensionUri, repositoryRoot);
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      void vscode.window.showErrorMessage(`Branch Review: ${reason}`);
    }
  });
}
