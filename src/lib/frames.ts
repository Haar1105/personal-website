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

type Entry = { image: HTMLImageElement; ready: boolean };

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

  constructor(private readonly onReady: () => void, private readonly onError: (frame: number) => void, private readonly anchors: number[] = []) {}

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

  prepare(frame: number, target: number) {
    if (this.disposed) return;
    this.center = frame;
    this.destination = Math.round(target);
    if (this.failures.has(frame)) this.onError(frame);
    if (this.failures.has(frame + 1)) this.onError(frame + 1);
    const direction = target >= frame ? 1 : -1;
    // Both neighbors must be ready before drawing a fractional frame.
    const wanted = [frame, frame + 1, Math.round(target)];
    // Sparse future samples arrive first; nearby frames fill in progressively.
    for (const ahead of [6, 12, 18, 24]) wanted.push(frame + direction * ahead);
    for (let i = 1; i <= 24; i++) wanted.push(frame + direction * i);
    for (let i = 1; i <= 4; i++) wanted.push(frame - direction * i);
    this.queue = [...new Set(wanted)].filter(n => n >= 1 && n <= media.totalFrames && !this.entries.has(n) && !this.failures.has(n));
    this.pump();
  }

  retry() { this.failures.clear(); }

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
      const entry = { image, ready: false };
      this.entries.set(frame, entry);
      this.loading++;
      image.onload = async () => {
        // Decode before the animation's draw call, rather than blocking its RAF.
        try { await image.decode(); } catch { /* onerror handles invalid files. */ }
        if (this.disposed) return;
        entry.ready = true;
        this.loading--;
        this.trim();
        this.pump();
        this.onReady();
      };
      image.onerror = () => {
        if (this.disposed) return;
        this.loading--;
        this.entries.delete(frame);
        this.failures.add(frame);
        this.onError(frame);
        this.pump();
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
    for (const { image } of this.entries.values()) { image.onload = null; image.onerror = null; }
    this.entries.clear(); this.queue = [];
  }
}
