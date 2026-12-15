import media from '../config/media.json';

export type FrameRange = { start: number; end: number };
export function splitFrames(total: number, count: number): FrameRange[] {
  if (!Number.isInteger(total) || !Number.isInteger(count) || count < 1 || total < count) {
    throw new Error('Each chapter needs at least one frame.');
  }
  return Array.from({ length: count }, (_, i) => ({
    start: Math.round(i * total / count) + 1,
    end: Math.round((i + 1) * total / count),
  }));
}

export const frameUrl = (frame: number) =>
  `${import.meta.env.BASE_URL}${media.directory}/frame_${String(Math.round(frame)).padStart(4, '0')}.webp?v=${media.version}`;

type Entry = { image: HTMLImageElement; ready: boolean; timer?: number };

/** Bounded, directional image loading; no eager decoding of the whole film. */
export class FrameCache {
  private entries = new Map<number, Entry>();
  private failures = new Set<number>();
  private queue: number[] = [];
  private loading = 0;
  private center = 1;
  private destination = 1;
  private disposed = false;
  private readonly compact = matchMedia('(max-width:700px), (pointer:coarse)').matches;

  constructor(private readonly onReady: (frame: number) => void, private readonly onError: (frame: number) => void, private readonly anchors: number[] = []) {}

  get(frame: number): HTMLImageElement | undefined {
    const entry = this.entries.get(frame);
    return entry?.ready ? entry.image : undefined;
  }

  /** Use the closest decoded samples when the network is behind the animation.
   * The endpoints stay pinned, so timing never depends on every intermediate file. */
  surrounding(position: number): [number, number] | undefined {
    let lower = -Infinity, upper = Infinity;
    for (const [frame, entry] of this.entries) if (entry.ready) {
      if (frame <= position) lower = Math.max(lower, frame);
      if (frame >= position) upper = Math.min(upper, frame);
    }
    return Number.isFinite(lower) && Number.isFinite(upper) ? [lower, upper] : undefined;
  }

  prepare(frame: number, target: number, moving = false) {
    if (this.disposed) return;
    this.center = frame;
    this.destination = Math.round(target);
    const direction = target >= frame ? 1 : -1;
    const wanted = [this.destination];
    if (moving) {
      wanted.push(frame, frame + 1);
      const limit = this.compact ? 10 : 24;
      for (let i = 5; i <= limit; i += 5) wanted.push(frame + direction * i);
      for (let i = 1; i <= limit; i++) wanted.push(frame + direction * i);
      for (let i = 1; i <= 3; i++) wanted.push(frame - direction * i);
    } else if (this.get(target) && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Keep the idle set smaller than the cache, even with every anchor pinned.
      for (let i = 1; i <= (this.compact ? 3 : 6); i++) wanted.push(frame + i, frame - i);
    }
    this.queue = [...new Set(wanted)].filter(n => n >= 1 && n <= media.totalFrames && !this.entries.has(n) && !this.failures.has(n));
    this.pump();
  }

  retry(frame: number) { this.failures.delete(frame); }

  resetFailures() { this.failures.clear(); }

  private pump() {
    while (!this.disposed && this.queue.length) {
      const critical = this.queue.findIndex(n => n === this.destination);
      // Only destination anchors may use the reserved slot. Intermediate centers
      // must not consume it, or a slow connection could block the next chapter.
      const concurrent = this.compact ? 4 : 6;
      if (this.loading >= concurrent + 1 || (this.loading >= concurrent && critical < 0)) break;
      const frame = this.queue.splice(critical >= 0 ? critical : 0, 1)[0];
      if (this.entries.has(frame)) continue;
      const image = new Image();
      image.decoding = 'async';
      image.fetchPriority = frame === this.center || frame === this.destination ? 'high' : 'low';
      const entry: Entry = { image, ready: false };
      this.entries.set(frame, entry);
      this.loading++;
      const finish = (ready: boolean) => {
        // Timeout, error and asynchronous decode may race. Release the slot once.
        if (this.disposed || this.entries.get(frame) !== entry || entry.ready) return;
        clearTimeout(entry.timer);
        image.onload = image.onerror = null;
        this.loading--;
        if (ready) {
          entry.ready = true;
          this.trim();
          this.onReady(frame);
        } else {
          this.entries.delete(frame);
          image.removeAttribute('src');
          this.failures.add(frame);
          this.onError(frame);
        }
        this.pump();
      };
      // The UI can proceed after four seconds, but keep slow chapter images
      // alive to restore the picture when the download finally completes.
      entry.timer = window.setTimeout(() => finish(false), this.anchors.includes(frame) ? 30000 : 5000);
      image.onerror = () => finish(false);
      image.onload = async () => {
        try { await image.decode(); } catch { /* Some engines reject decode for otherwise valid images. */ }
        finish(image.complete && image.naturalWidth > 0);
      };
      image.src = frameUrl(frame);
    }
  }

  private trim() {
    const candidates = [...this.entries.keys()]
      .filter(n => !this.anchors.includes(n) && n !== this.center && n !== this.center + 1 && n !== this.destination && this.entries.get(n)?.ready)
      .sort((a, b) => Math.abs(b - this.center) - Math.abs(a - this.center));
    while (this.entries.size > (this.compact ? 20 : 40) && candidates.length) this.entries.delete(candidates.shift()!);
  }

  dispose() {
    this.disposed = true;
    for (const { image, timer, ready } of this.entries.values()) {
      clearTimeout(timer);
      image.onload = image.onerror = null;
      if (!ready) image.removeAttribute('src');
    }
    this.entries.clear(); this.queue = [];
  }
}
