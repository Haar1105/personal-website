import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

// Regenerate from the approved desktop WebPs with "node scripts/detail-images.mjs".
// Only encode the area that a centered cover image can show on a tall phone.
const root = resolve(import.meta.dirname, '../src/assets/backgrounds');
const fingerprints = {};
for (const name of ['experience','campus-generated','about-generated']) {
  const source = resolve(root, name + '.webp');
  fingerprints[name] = createHash('sha256').update(readFileSync(source)).digest('hex');
  for (const [suffix,filter,quality] of [
    ['portrait','crop=trunc(ih*3/8)*2:trunc(ih/2)*2',66],
    ['preview','scale=128:-2:flags=lanczos',35],
  ]) {
    const result = spawnSync(process.env.FFMPEG_PATH || 'ffmpeg', [
      '-hide_banner','-loglevel','error','-y','-i',source,'-vf',filter,
      '-frames:v','1','-c:v','libwebp','-quality',String(quality),'-compression_level','6',
      resolve(root, name + '-' + suffix + '.webp'),
    ],{stdio:'inherit'});
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error('Failed to optimize ' + name);
  }
}
writeFileSync(resolve(root,'sources.json'), JSON.stringify(fingerprints,null,2)+'\n');
