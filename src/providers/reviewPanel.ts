import { basename } from 'node:path';
import * as vscode from 'vscode';

import {
  DIST_FOLDER_NAME,
  REVIEW_PANEL_TITLE_PREFIX,
  REVIEW_PANEL_VIEW_TYPE,
  WEBVIEW_SCRIPT_FILE_NAME,
  WEBVIEW_STYLE_FILE_NAME,
} from '../constants';
import { isWebviewMessage } from '../services/messageGuards';
import { ReviewService } from '../services/reviewService';
import type { ExtensionToWebviewMessage } from '../types/messages';
import { buildWebviewHtml, createNonce } from './webviewHtml';

/** Owns the single review webview panel and connects it to the {@link ReviewService}. */
export class ReviewPanel {
  private static currentPanel: ReviewPanel | undefined;

  private readonly disposables: vscode.Disposable[] = [];
  private readonly service: ReviewService;
  private isDisposed = false;

  /** Opens the panel for `repoRoot`, or brings the existing one to the front. */
  static show(extensionUri: vscode.Uri, repoRoot: string): void {
    const existingPanel = ReviewPanel.currentPanel;

    if (existingPanel?.repoRoot === repoRoot) {
      existingPanel.panel.reveal();
      return;
    }

    existingPanel?.dispose();

    const panel = vscode.window.createWebviewPanel(
      REVIEW_PANEL_VIEW_TYPE,
      `${REVIEW_PANEL_TITLE_PREFIX}: ${basename(repoRoot)}`,
      vscode.ViewColumn.Active,
      {
        enableScripts: true,
        localResourceRoots: [vscode.Uri.joinPath(extensionUri, DIST_FOLDER_NAME)],
      },
    );

    ReviewPanel.currentPanel = new ReviewPanel(panel, extensionUri, repoRoot);
  }

  private constructor(
    private readonly panel: vscode.WebviewPanel,
    extensionUri: vscode.Uri,
    private readonly repoRoot: string,
  ) {
    this.service = new ReviewService(repoRoot, (message) => this.postToWebview(message));
    this.panel.webview.html = this.buildHtml(extensionUri);

    this.disposables.push(
      this.panel.webview.onDidReceiveMessage((message: unknown) => {
        if (isWebviewMessage(message)) {
          void this.service.handleMessage(message);
        }
      }),
      this.panel.onDidDispose(() => this.cleanUp()),
    );
  }

  dispose(): void {
    this.panel.dispose();
  }

  private buildHtml(extensionUri: vscode.Uri): string {
    const { webview } = this.panel;
    const toWebviewUri = (fileName: string): string =>
      webview.asWebviewUri(vscode.Uri.joinPath(extensionUri, DIST_FOLDER_NAME, fileName)).toString();

    return buildWebviewHtml({
      cspSource: webview.cspSource,
      scriptUri: toWebviewUri(WEBVIEW_SCRIPT_FILE_NAME),
      styleUri: toWebviewUri(WEBVIEW_STYLE_FILE_NAME),
      nonce: createNonce(),
    });
  }

  private postToWebview(message: ExtensionToWebviewMessage): void {
    if (!this.isDisposed) {
      void this.panel.webview.postMessage(message);
    }
  }

  private cleanUp(): void {
    this.isDisposed = true;

    if (ReviewPanel.currentPanel === this) {
      ReviewPanel.currentPanel = undefined;
    }

    this.disposables.forEach((disposable) => disposable.dispose());
    this.disposables.length = 0;
  }
}
