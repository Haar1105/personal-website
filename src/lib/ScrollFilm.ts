import media from '../config/media.json';
import { FrameCache, frameUrl } from './frames';
import { motion } from '../config/motion';

export type FilmState = { page: number; frame: number; loading: boolean; error: string };
export const initialFilmState: FilmState = { page: 0, frame: 1, loading: true, error: '' };

/** Owns canvas, wheel/touch/keyboard input and the five chapter transitions. */
export class ScrollFilm {
  private readonly context: CanvasRenderingContext2D | null;
  private readonly keyframes: number[];
  private readonly cache: FrameCache;
  private readonly events = new AbortController();
  private readonly animations = new Set<number>();
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly previousRestoration = history.scrollRestoration;
  private state: FilmState = { ...initialFilmState };
  private position = 1;
  private target = 1;
  private waitingFor: number | null = null;
  private retryTimer?: number;
  private deadline?: number;
  private retried = false;
  private transitioning = false;
  private disposed = false;
  private touchY: number | null = null;
  private touchX = 0;
  private sectionTops: number[] = [];
  private touchUsed = false;
  private lastWheelAt = -Infinity;
  private wheelUsed = false;
  private wheelDirection = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly sections: HTMLElement[],
    private readonly onUpdate: (state: FilmState) => void,
    initialPage = 0,
  ) {
    this.context = canvas.getContext('2d');
    // Five page anchors span the complete film, including its last frame.
    this.keyframes = sections.map((_, i) => sections.length === 1 ? 1 :
      1 + Math.round(i * (media.totalFrames - 1) / (sections.length - 1)));
    const page = Math.max(0, Math.min(sections.length - 1, initialPage));
    this.position = this.target = this.keyframes[page];
    this.state = { ...initialFilmState, page, frame: this.position };
    this.onUpdate(this.state);
    this.canvas.dataset.transitioning = 'false';
    this.cache = new FrameCache(this.onReady, this.onFailure, this.keyframes);
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    this.bindEvents();
    this.resize();
    this.requestPage(page);
  }

  private update(change: Partial<FilmState>) {
    if (this.disposed) return;
    if (Object.entries(change).every(([key, value]) => this.state[key as keyof FilmState] === value)) return;
    this.state = { ...this.state, ...change };
    this.onUpdate(this.state);
  }

  private raf(callback: FrameRequestCallback) {
    if (this.disposed) return;
    const id = requestAnimationFrame(time => {
      this.animations.delete(id);
      if (!this.disposed) callback(time);
    });
    this.animations.add(id);
  }

  private resize = () => {
    this.sectionTops = this.sections.map(section => section.offsetTop);
    // The film is 1080p: larger backing stores waste fill rate on Retina/4K screens.
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2_100_000 / (innerWidth * innerHeight)));
    this.canvas.width = Math.round(innerWidth * ratio);
    this.canvas.height = Math.round(innerHeight * ratio);
    if (this.context) this.context.imageSmoothingEnabled = true;
    if (this.cache.get(this.position) || this.transitioning) this.draw(this.position);
    if (!this.transitioning) scrollTo(0, this.sections[this.state.page].offsetTop);
  };

  private paint(image: HTMLImageElement, alpha = 1) {
    if (!this.context) return;
    const scale = Math.max(this.canvas.width / image.naturalWidth, this.canvas.height / image.naturalHeight);
    const width = Math.round(image.naturalWidth * scale), height = Math.round(image.naturalHeight * scale);
    this.context.globalAlpha = alpha;
    this.context.drawImage(image, Math.round((this.canvas.width - width) / 2), Math.round((this.canvas.height - height) / 2), width, height);
    this.context.globalAlpha = 1;
  }

  private draw(position: number): boolean {
    const pair = this.cache.surrounding(position);
    if (!pair) return false;
    const [lower, upper] = pair;
    const first = this.cache.get(lower), second = this.cache.get(upper);
    if (!first || !second) return false;
    this.paint(first);
    if (upper !== lower) this.paint(second, (position - lower) / (upper - lower));
    this.recordPosition(position);
    return true;
  }

  private recordPosition(position: number) {
    const frame = Math.round(position);
    this.canvas.dataset.frame = String(frame);
    this.canvas.dataset.position = position.toFixed(4);
    // Frame diagnostics stay on canvas; React only needs settled anchors and status.
    if (!this.transitioning || position === this.target) this.update({ frame, loading: false, error: '' });
  }

  private requestPage(next: number) {
    if (this.disposed || (this.transitioning && this.waitingFor === null)) return;
    clearTimeout(this.retryTimer);
    clearTimeout(this.deadline);
    this.retried = false;
    this.waitingFor = next;
    this.target = this.keyframes[next];
    this.transitioning = next !== this.state.page;
    this.canvas.dataset.transitioning = String(this.transitioning);
    this.update({ error: '', loading: !this.canvas.dataset.frame });
    if (!this.context || this.cache.get(this.target)) this.onReady(this.target);
    else {
      // Release input even when the request never resolves.
      this.deadline = window.setTimeout(() => this.showWithoutImage(), 4000);
      this.cache.retry(this.target);
      this.cache.prepare(this.position, this.target);
    }
  }

  private onFailure = (frame: number) => {
    if (frame !== this.target || this.waitingFor === null) return;
    if (!this.retried && navigator.onLine) {
      this.retried = true;
      this.retryTimer = window.setTimeout(() => {
        this.cache.retry(frame);
        this.cache.prepare(this.position, frame);
      }, 350);
      return;
    }
    this.showWithoutImage();
  };

  private showWithoutImage() {
    if (this.waitingFor === null) return;
    clearTimeout(this.retryTimer);
    clearTimeout(this.deadline);
    const next = this.waitingFor;
    this.waitingFor = null;
    this.position = this.target;
    this.transitioning = false;
    this.canvas.dataset.transitioning = 'false';
    this.update({page: next, loading: false, error: 'Background unavailable.'});
    scrollTo(0, this.sectionTops[next]);
  }

  private onReady = (frame: number) => {
    if (frame !== this.target) return;
    if (this.waitingFor === null) {
      if (this.state.error) this.finishPage(this.state.page);
      return;
    }
    clearTimeout(this.deadline);
    const next = this.waitingFor;
    this.waitingFor = null;
    if (!this.context || !this.transitioning || !this.cache.get(this.position) || this.reducedMotion.matches) {
      this.finishPage(next);
      return;
    }
    this.animatePage(next, frame);
  };

  private finishPage(next: number) {
    this.position = this.target;
    this.transitioning = false;
    this.canvas.dataset.transitioning = 'false';
    this.canvas.style.backgroundImage = 'url("' + frameUrl(this.target) + '")';
    if (this.context) {
      this.draw(this.target);
      this.cache.prepare(this.target, this.target);
    } else this.recordPosition(this.target);
    this.update({page:next});
    scrollTo(0, this.sectionTops[next]);
  }

  private animatePage(next: number, frame: number) {
    const fromPage = this.state.page;
    const fromPosition = this.position;
    this.cache.prepare(this.position, frame, true);
    let previousTime: number | null = null;
    let elapsed = 0;
    const duration = motion.chapterTransitionMs;
    const animate = (now: number) => {
      const dt = previousTime === null ? 0 : Math.max(0, now - previousTime);
      previousTime = now;
      const nextElapsed = Math.min(duration, elapsed + dt);
      const t = duration ? nextElapsed / duration : 1;
      const ease = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      const position = fromPosition + (frame - fromPosition) * ease;
      if (t >= 1) { this.finishPage(next); return; }
      if (Math.floor(position) !== Math.floor(this.position)) this.cache.prepare(Math.floor(position), frame, true);
      this.draw(position);
      elapsed = nextElapsed;
      this.position = position;
      this.update({ page: next });
      const from = this.sectionTops[fromPage];
      scrollTo(0, from + (this.sectionTops[next] - from) * ease);
      this.raf(animate);
    };
    this.raf(animate);
  }

  private step(direction: number) {
    if (this.transitioning || !direction) return;
    const next = this.state.page + Math.sign(direction);
    if (next >= 0 && next < this.keyframes.length) this.requestPage(next);
  }

  goTo = (page: number) => {
    if (!Number.isInteger(page) || page < 0 || page >= this.keyframes.length) return;
    if (page !== this.state.page || this.waitingFor !== null || this.state.error) this.requestPage(page);
  };

  restart = () => {
    this.goTo(0);
  };

  retry = () => this.requestPage(this.state.page);

  private bindEvents() {
    const signal = this.events.signal;
    // A native scroll already in flight can outlive a detail-page navigation.
    // Between film transitions, keep the viewport at its active chapter anchor.
    addEventListener('scroll', () => {
      if (this.transitioning) return;
      const top = this.sections[this.state.page].offsetTop;
      if (Math.abs(scrollY - top) > 0.5) scrollTo(0, top);
    }, { passive: true, signal });
    addEventListener('wheel', event => {
      if (event.ctrlKey) return;
      event.preventDefault();
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || !event.deltaY) return;
      const now = performance.now();
      const direction = Math.sign(event.deltaY);
      if (now - this.lastWheelAt > motion.wheelGestureGapMs || (!this.transitioning && direction !== this.wheelDirection)) this.wheelUsed = false;
      this.lastWheelAt = now;
      this.wheelDirection = direction;
      if (this.transitioning) { this.wheelUsed = true; return; }
      if (this.wheelUsed) return;
      this.wheelUsed = true;
      this.step(direction);
    }, { passive: false, signal });
    addEventListener('touchstart', event => {
      this.touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
      this.touchX = event.touches[0]?.clientX ?? 0;
      this.touchUsed = false;
    }, { passive: true, signal });
    addEventListener('touchmove', event => {
      if (this.touchY === null || event.touches.length !== 1) return;
      if ((window.visualViewport?.scale ?? 1) > 1.05) return;
      const y = event.touches[0].clientY;
      if (Math.abs(event.touches[0].clientX - this.touchX) > Math.abs(this.touchY - y)) return;
      event.preventDefault();
      if (this.touchUsed || Math.abs(this.touchY - y) < motion.touchThresholdPx) return;
      this.touchUsed = true;
      this.step(this.touchY - y);
    }, { passive: false, signal });
    addEventListener('touchend', () => { this.touchY = null; }, { signal });
    addEventListener('touchcancel', () => { this.touchY = null; }, { signal });
    addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || (event.target as Element)?.closest('button,a,input,textarea,select,[contenteditable]')) return;
      const deltas: Record<string, number> = { ArrowDown: 144, ArrowUp: -144, PageDown: 600, PageUp: -600, ' ': event.shiftKey ? -600 : 600 };
      if (event.key in deltas) { event.preventDefault(); if (!event.repeat) this.step(deltas[event.key]); }
      if (event.key === 'Home') { event.preventDefault(); this.restart(); }
      if (event.key === 'End') { event.preventDefault(); if (!event.repeat) this.goTo(this.keyframes.length - 1); }
    }, { signal });
    addEventListener('resize', this.resize, { signal });
    const restore = () => {
      this.resize();
      if (this.state.error && navigator.onLine) this.retry();
    };
    this.canvas.addEventListener('contextrestored', restore, {signal});
    addEventListener('pageshow', event => { if (event.persisted) restore(); }, { signal });
    addEventListener('online', () => {
      this.cache.resetFailures();
      if (this.state.error) this.retry();
    }, {signal});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) restore(); }, {signal});
  }

  dispose() {
    this.disposed = true;
    clearTimeout(this.retryTimer);
    clearTimeout(this.deadline);
    this.events.abort();
    this.animations.forEach(cancelAnimationFrame);
    this.animations.clear();
    this.cache.dispose();
    history.scrollRestoration = this.previousRestoration;
  }
}
