import type { WebviewToExtensionMessage } from '../types/messages';

/** Runtime check for messages arriving from the webview, which TypeScript cannot verify. */
export function isWebviewMessage(value: unknown): value is WebviewToExtensionMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as { type?: unknown; baseFullRef?: unknown };

  switch (candidate.type) {
    case 'ready':
    case 'refresh':
      return true;
    case 'selectBase':
      return typeof candidate.baseFullRef === 'string' && candidate.baseFullRef.length > 0;
    default:
      return false;
  }
}
