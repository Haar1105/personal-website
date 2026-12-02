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
  `${import.meta.env.BASE_URL}${media.directory}/frame_${String(Math.round(frame)).padStart(4, '0')}.jpg?v=${media.version}`;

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

  constructor(private readonly onReady: () => void, private readonly onError: (frame: number) => void) {}

  get(frame: number): HTMLImageElement | undefined {
    const entry = this.entries.get(frame);
    return entry?.ready ? entry.image : undefined;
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
    for (let i = 1; i <= 12; i++) wanted.push(frame + direction * i);
    for (let i = 1; i <= 4; i++) wanted.push(frame - direction * i);
    this.queue = [...new Set(wanted)].filter(n => n >= 1 && n <= media.totalFrames && !this.entries.has(n) && !this.failures.has(n));
    this.pump();
  }

  retry() { this.failures.clear(); }

  private pump() {
    while (!this.disposed && this.loading < 4 && this.queue.length) {
      const frame = this.queue.shift()!;
      if (this.entries.has(frame)) continue;
      const image = new Image();
      const entry = { image, ready: false };
      this.entries.set(frame, entry);
      this.loading++;
      image.onload = () => {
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
      .filter(n => n !== this.center && n !== this.center + 1 && n !== this.destination && this.entries.get(n)?.ready)
      .sort((a, b) => Math.abs(b - this.center) - Math.abs(a - this.center));
    while (this.entries.size > 32 && candidates.length) this.entries.delete(candidates.shift()!);
  }

  dispose() {
    this.disposed = true;
    for (const { image } of this.entries.values()) { image.onload = null; image.onerror = null; }
    this.entries.clear(); this.queue = [];
  }
}
