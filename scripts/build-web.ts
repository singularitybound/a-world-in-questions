/**
 * Builds the interactive web page: esbuild bundles web/src/<page>.ts and the engine into one JS file, inlined into HTML,
 * output web/dist/<page>/index.html (a single file; open it directly or put it on any static host).
 * Usage: node scripts/build-web.ts [page=ants]
 */
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const page = process.argv[2] ?? 'ants';
const res = await build({
  entryPoints: [`web/src/${page}.ts`],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: true,
  write: false,
  legalComments: 'none',
});
const js = res.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = readFileSync(`web/src/${page}.html`, 'utf8').replace('<!--APP-->', `<script>${js}</script>`);
mkdirSync(`web/dist/${page}`, { recursive: true });
writeFileSync(`web/dist/${page}/index.html`, html);
console.log(`web/dist/${page}/index.html`, (html.length / 1024).toFixed(0) + ' KB');
