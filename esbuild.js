const esbuild = require('esbuild');

const isWatchMode = process.argv.includes('--watch');
const isProduction = process.argv.includes('--production');

/** @type {import('esbuild').BuildOptions} */
const extensionBuildOptions = {
  entryPoints: ['src/extension.ts'],
  outfile: 'dist/extension.js',
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node20',
  // The `vscode` module is provided by the editor at runtime, never bundled.
  external: ['vscode'],
  sourcemap: !isProduction,
  minify: isProduction,
  logLevel: 'info',
};

async function main() {
  const buildContext = await esbuild.context(extensionBuildOptions);

  if (isWatchMode) {
    await buildContext.watch();
    return;
  }

  await buildContext.rebuild();
  await buildContext.dispose();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
