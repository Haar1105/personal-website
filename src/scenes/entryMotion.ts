const duration = 2320;
const segments = Math.ceil(duration / 16);

export type EntryGeometry = {
  offsetX: number;
  offsetY: number;
  previewScale: number;
  finalZoom: number;
};

function easeBetween(progress: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return t * t * t * (t * (6 * t - 15) + 10);
}

function settleScale(scale: number) {
  const start = .72;
  const t = Math.max(0, Math.min(1, (scale - start) / (1 - start)));
  return Math.min(start, scale) + (1 - start) * t * (1 + t * (1 - t));
}

function transform(x: number, y: number, scale: number) {
  return `translate(-50%, -50%) translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0) scale(${scale.toFixed(5)})`;
}

export function playEntryMotion(exterior: HTMLElement, room: HTMLElement, geometry: EntryGeometry) {
  const exteriorFrames: Keyframe[] = [];
  const roomFrames: Keyframe[] = [];
  const { offsetX, offsetY, previewScale, finalZoom } = geometry;

  // Both layers share the same lens and center at every point in the transition.
  for (let frame = 0; frame <= segments; frame++) {
    const offset = frame / segments;
    const travel = easeBetween(offset, .16, .64);
    const zoom = finalZoom ** (easeBetween(offset, .12, .97) ** 1.7);
    exteriorFrames.push({ offset, transform: transform(-offsetX * travel, -offsetY * travel, zoom) });
    roomFrames.push({ offset, transform: transform(offsetX * (1 - travel), offsetY * (1 - travel), settleScale(previewScale * zoom)) });
  }

  const timing: KeyframeAnimationOptions = { duration, fill: 'both', easing: 'linear' };
  const start = document.timeline.currentTime;
  const animations = [exterior.animate(exteriorFrames, timing), room.animate(roomFrames, timing)];
  if (start !== null) animations.forEach(animation => { animation.startTime = start; });
  return animations;
}
