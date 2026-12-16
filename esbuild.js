const esbuild = require('esbuild');

const isWatchMode = process.argv.includes('--watch');
const isProduction = process.argv.includes('--production');

const sharedOptions = {
  bundle: true,
  target: 'es2022',
  sourcemap: !isProduction,
  minify: isProduction,
  logLevel: 'info',
};

/** Runs inside the VS Code extension host (Node.js). */
const extensionBuildOptions = {
  ...sharedOptions,
  entryPoints: ['src/extension.ts'],
  outfile: 'dist/extension.js',
  platform: 'node',
  format: 'cjs',
  // The `vscode` module is provided by the editor at runtime, never bundled.
  external: ['vscode'],
};

/** Runs inside the webview (a browser sandbox). Also emits dist/webview.css from the CSS import. */
const webviewBuildOptions = {
  ...sharedOptions,
  entryPoints: ['src/webview/main.ts'],
  outdir: 'dist',
  entryNames: 'webview',
  platform: 'browser',
  format: 'iife',
};

async function main() {
  const buildContexts = await Promise.all([
    esbuild.context(extensionBuildOptions),
    esbuild.context(webviewBuildOptions),
  ]);

  if (isWatchMode) {
    await Promise.all(buildContexts.map((buildContext) => buildContext.watch()));
    return;
  }

  await Promise.all(buildContexts.map((buildContext) => buildContext.rebuild()));
  await Promise.all(buildContexts.map((buildContext) => buildContext.dispose()));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
