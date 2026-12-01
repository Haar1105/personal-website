import { readFile, writeFile } from 'node:fs/promises';

const source = new URL('../dist/index.html', import.meta.url);
let html = await readFile(source, 'utf8');
const scriptTag = html.match(/<script\b[^>]*\btype="module"[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
const styleTag = html.match(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/);
if (!scriptTag || !styleTag) throw new Error('Expected a single-script Vite build in dist/.');

const scriptUrl = new URL(scriptTag[1], source);
let script = await readFile(scriptUrl, 'utf8');
const pngReference = /new URL\("([^"/]+\.png)",\s*import\.meta\.url\)\.href/g;
const images = new Map();
for (const match of script.matchAll(pngReference)) {
  if (!images.has(match[1])) images.set(match[1], await readFile(new URL(match[1], scriptUrl), 'base64'));
}
script = script.replace(pngReference, (_, asset) => JSON.stringify(`data:image/png;base64,${images.get(asset)}`));
if (!images.size || /import\.meta\.url/.test(script)) throw new Error('The bundle contains unsupported offline asset references.');

const css = await readFile(new URL(styleTag[1], source), 'utf8');
html = html.replace(scriptTag[0], () => `<script type="module">${script.replace(/<\/script/gi, '<\\/script')}</script>`);
html = html.replace(styleTag[0], () => `<style>${css}</style>`);
await writeFile(new URL('../preview-local.html', import.meta.url), html);
process.stdout.write(`Created preview-local.html with ${images.size} embedded PNG assets.\n`);
