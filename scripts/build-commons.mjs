/** Build the lake page: one HTML file that works offline -> docs/commons/index.html */
import * as esbuild from 'esbuild'; import fs from 'node:fs';
const r = await esbuild.build({ entryPoints: ['web/ep003/main.ts'], bundle: true, minify: true, write: false, format: 'esm', target: 'es2022', legalComments: 'none' });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
fs.mkdirSync('docs/commons', { recursive: true });
fs.writeFileSync('docs/commons/index.html', fs.readFileSync('web/ep003/index.html', 'utf8').replace('/*BUNDLE*/', () => js));
console.log('docs/commons/index.html', (fs.statSync('docs/commons/index.html').size / 1024).toFixed(0), 'KB');
