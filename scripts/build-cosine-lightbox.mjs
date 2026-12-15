import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// The Cosine page is served directly from public/, outside Next's React tree.
const require = createRequire(import.meta.url);
const { webpack } = require('next/dist/compiled/webpack/webpack');
const { loadBindings, minify } = require('next/dist/build/swc');
const output = new URL('../public/cosine/', import.meta.url);

await new Promise((resolve, reject) => {
  webpack({
    mode: 'production',
    optimization: { minimize: false },
    entry: fileURLToPath(new URL('../src/cosine-lightbox.js', import.meta.url)),
    output: {
      path: fileURLToPath(output),
      filename: 'lightbox.generated.js',
    },
  }, (error, stats) => {
    if (error) return reject(error);
    if (stats.hasErrors()) return reject(new Error(stats.toString('errors-only')));
    resolve();
  });
});

const bundle = new URL('lightbox.generated.js', output);
await loadBindings();
const { code } = await minify(await readFile(bundle, 'utf8'), { compress: true, mangle: true });
await writeFile(bundle, code);

await copyFile(
  require.resolve('yet-another-react-lightbox/styles.css'),
  new URL('lightbox.generated.css', output),
);
