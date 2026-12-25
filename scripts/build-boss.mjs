/** Build the bosses page: one HTML file that works offline -> docs/boss/index.html */
import * as esbuild from 'esbuild'; import fs from 'node:fs';
const r = await esbuild.build({ entryPoints: ['web/ep004/main.ts'], bundle: true, minify: true, write: false, format: 'esm', target: 'es2022', legalComments: 'none' });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
fs.mkdirSync('docs/boss', { recursive: true });
fs.writeFileSync('docs/boss/index.html', fs.readFileSync('web/ep004/index.html', 'utf8').replace('/*BUNDLE*/', () => js));
console.log('docs/boss/index.html', (fs.statSync('docs/boss/index.html').size / 1024).toFixed(0), 'KB');
