import type { WebviewToExtensionMessage } from '../types/messages';

interface VsCodeApi {
  postMessage(message: WebviewToExtensionMessage): void;
}

/** Provided by VS Code inside every webview. It may only be called once per page. */
declare function acquireVsCodeApi(): VsCodeApi;

const vscodeApi = acquireVsCodeApi();

export function postToExtension(message: WebviewToExtensionMessage): void {
  vscodeApi.postMessage(message);
}
