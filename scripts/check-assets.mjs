import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const media = JSON.parse(await readFile(resolve(root, 'src/config/media.json'), 'utf8'));
const directory = resolve(root, 'public', media.directory);
const files = (await readdir(directory)).filter(name => /^frame_\d{4}\.webp$/.test(name));
if (files.length !== media.totalFrames) throw new Error(`Expected ${media.totalFrames} frames; found ${files.length}.`);
for (let i = 1; i <= media.totalFrames; i++) {
  const name = `frame_${String(i).padStart(4, '0')}.webp`;
  if ((await stat(resolve(directory, name))).size === 0) throw new Error(`Empty frame: ${name}`);
}
console.log(`Verified all ${media.totalFrames} sequential video frames.`);
for (const name of ['experience.webp','campus-generated.webp','about-generated.webp']) {
  if ((await stat(resolve(root,'src/assets/backgrounds',name))).size === 0) throw new Error(`Empty detail background: ${name}`);
}
for (const asset of ['emblems/tianjin.svg', 'emblems/hunan.png', 'fonts/HaarKai-subset.woff2', 'fonts/GreatVibes-Regular.woff2', 'fonts/LXGWWenKaiGBLite-Regular.woff2']) {
  if ((await stat(resolve(root, 'public', asset))).size === 0) throw new Error(`Empty asset: ${asset}`);
}
console.log('Verified detail backgrounds, university emblems and local fonts.');

for (const asset of ['photos/life-1.webp','photos/life-2.webp','photos/life-3.webp','icons/infp.svg','icons/valorant.png','icons/naraka.jpg','audio/winter.mp3']) { if ((await stat(resolve(root,'public',asset))).size === 0) throw new Error(`Empty asset: ${asset}`); }
console.log('Verified life photos, game/personality icons and background music.');
