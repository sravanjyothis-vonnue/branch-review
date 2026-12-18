import * as vscode from 'vscode';

import { registerOpenReviewCommand } from './commands/openReview';

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(registerOpenReviewCommand(context));
}

export function deactivate(): void {
  // Nothing to clean up. Disposables are released through context.subscriptions.
}
