import { randomBytes } from 'node:crypto';

export interface WebviewHtmlOptions {
  /** Origin VS Code allows the webview to load local resources from. */
  cspSource: string;
  scriptUri: string;
  styleUri: string;
  nonce: string;
}

/** A fresh random value per page load. Only scripts carrying it are allowed to run. */
export function createNonce(): string {
  return randomBytes(16).toString('base64');
}

function escapeHtmlAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Builds the webview page with a strict Content Security Policy: no inline scripts or styles. */
export function buildWebviewHtml(options: WebviewHtmlOptions): string {
  const { cspSource, scriptUri, styleUri, nonce } = options;

  const contentSecurityPolicy = [
    "default-src 'none'",
    `style-src ${cspSource}`,
    `script-src 'nonce-${nonce}'`,
    `img-src ${cspSource} data:`,
    `font-src ${cspSource}`,
  ].join('; ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy}" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="${escapeHtmlAttribute(styleUri)}" />
  <title>Branch Review</title>
</head>
<body>
  <div id="app"></div>
  <script nonce="${nonce}" src="${escapeHtmlAttribute(scriptUri)}"></script>
</body>
</html>`;
}
