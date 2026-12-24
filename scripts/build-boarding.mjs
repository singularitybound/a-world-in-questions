/** Build the boarding page: one HTML file that works offline -> docs/boarding/index.html */
import * as esbuild from 'esbuild'; import fs from 'node:fs';
const r = await esbuild.build({ entryPoints: ['web/ep002c/main.ts'], bundle: true, minify: true, write: false, format: 'esm', target: 'es2022', legalComments: 'none' });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
fs.mkdirSync('docs/boarding', { recursive: true });
fs.writeFileSync('docs/boarding/index.html', fs.readFileSync('web/ep002c/index.html', 'utf8').replace('/*BUNDLE*/', () => js));
console.log('docs/boarding/index.html', (fs.statSync('docs/boarding/index.html').size / 1024).toFixed(0), 'KB');
