import * as vscode from 'vscode';

const OPEN_REVIEW_COMMAND_ID = 'branchReview.open';

export function activate(context: vscode.ExtensionContext): void {
  const openReviewCommand = vscode.commands.registerCommand(OPEN_REVIEW_COMMAND_ID, () => {
    void vscode.window.showInformationMessage('Branch Review is set up. The review panel arrives in Milestone 2.');
  });

  context.subscriptions.push(openReviewCommand);
}

export function deactivate(): void {
  // Nothing to clean up yet. Disposables are released via context.subscriptions.
}
