// Refreshes the bits borrowed from other repos: the Clackbox photos and 3D model, and the SlangLang compiler.
// The results are committed, so only run this (npm run pull-projects) when one of those projects changes.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import * as esbuild from 'esbuild';
import { packBox } from './pack-box.mjs';

const get = async (repo, file) => {
  const res = await fetch(`https://raw.githubusercontent.com/in03/${repo}/HEAD/${file}`);
  if (!res.ok) throw new Error(`${res.status} ${repo}/${file}`);
  return Buffer.from(await res.arrayBuffer());
};
const put = async (file, data) => { await mkdir(path.dirname(file), { recursive: true }); await writeFile(file, data); };

for (const [from, to] of [
  ['docs/photos/clackbox.jpg', 'clackbox.jpg'], ['docs/app-text-to-morse.png', 'clackbox-send.png'],
  ['docs/app-morse-to-text.png', 'clackbox-receive.png'], ['docs/demo-thumb.jpg', 'clackbox-demo.jpg'],
]) await put(`src/assets/${to}`, await get('clackbox', from));
await put('public/media/clackbox/f1b.bin', packBox((await get('clackbox', 'site/box/f1b.html')).toString()));

await put('.cache/slang/package.json', '{"type":"commonjs"}');
for (const f of ['lexer.js', 'compiler.js', 'grammar.js']) await put(`.cache/slang/${f}`, await get('SlangLang', f));
await esbuild.build({
  stdin: { contents: "module.exports = require('./compiler.js')", resolveDir: '.cache/slang' },
  bundle: true, format: 'iife', globalName: 'Slang', platform: 'browser', minify: true,
  nodePaths: [path.resolve('node_modules')], outfile: 'public/vendor/slang.js',
});
