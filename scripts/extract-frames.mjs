import { spawn } from 'node:child_process';
import { readFile, writeFile, mkdir, readdir, rename, rm, stat } from 'node:fs/promises';
import { resolve, basename, sep } from 'node:path';

const input = process.argv[2];
if (!input) throw new Error('Usage: npm run frames -- "path/to/video.mp4"');
const root = resolve(import.meta.dirname, '..');
const publicRoot = resolve(root, 'public');
const manifestPath = resolve(root, 'src/config/media.json');
const media = JSON.parse(await readFile(manifestPath, 'utf8'));
const safePublicPath = name => {
  const path = resolve(publicRoot, name);
  if (!path.startsWith(publicRoot + sep)) throw new Error('Frame paths must stay inside public/.');
  return path;
};
const output = safePublicPath(media.directory);
const stamp = Date.now();
const staging = safePublicPath(`.frames-stage-${stamp}`);
const backup = safePublicPath(`.frames-backup-${stamp}`);
const run = (command, args) => new Promise((resolvePromise, reject) => {
  const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'inherit'] });
  let result = '';
  child.stdout.on('data', chunk => result += chunk);
  child.on('error', () => reject(new Error(`Cannot run ${command}; install FFmpeg or set FFMPEG_PATH / FFPROBE_PATH.`)));
  child.on('close', code => code === 0 ? resolvePromise(result) : reject(new Error(`${command} exited with ${code}`)));
});
const probe = JSON.parse(await run(process.env.FFPROBE_PATH || 'ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,duration:format=duration', '-of', 'json', resolve(input)]));
const stream = probe.streams?.[0];
if (!stream) throw new Error('No video stream found.');
await mkdir(staging);
try {
  await run(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', resolve(input), '-vf', `fps=${media.fps},scale=min(1922\\,iw):-2`, '-c:v', 'libwebp', '-quality', '76', resolve(staging, 'frame_%04d.webp')]);
  const files = (await readdir(staging)).filter(name => /^frame_\d{4}\.webp$/.test(name));
  if (files.length < 5) throw new Error('Video is too short for five chapters.');
  const existed = await stat(output).then(() => true, () => false);
  if (existed) await rename(output, backup);
  try {
    await rename(staging, output);
    await writeFile(manifestPath, JSON.stringify({ ...media, totalFrames: files.length, version: `video-${stamp}`, width: stream.width, height: stream.height, source: basename(input), sourceDuration: Number(stream.duration || probe.format?.duration) }, null, 2) + '\n');
  } catch (error) {
    await rm(output, { recursive: true, force: true });
    if (existed) await rename(backup, output);
    throw error;
  }
  if (existed) await rm(backup, { recursive: true, force: true });
  console.log(`Extracted ${files.length} frames as optimized WebP images. Updated src/config/media.json.`);
} finally {
  await rm(staging, { recursive: true, force: true });
}
