import {readFileSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist-single');
let html = readFileSync(resolve(dist, 'index.html'), 'utf8');
const js = readFileSync(resolve(dist, 'app.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
let css = '';
try { css = readFileSync(resolve(dist, 'app.css'), 'utf8'); } catch { /* optional */ }
html = html.replace(/<link[^>]+rel="stylesheet"[^>]*>/i, css ? `<style>${css}</style>` : '');
html = html.replace(/<script[^>]+src="[^"]*app\.js"[^>]*><\/script>/i, `<script type="module">${js}</script>`);
const output = resolve(root, 'IA-Low-Code-Workshop.html');
writeFileSync(output, html, 'utf8');
console.log(`OK → ${output}`);
