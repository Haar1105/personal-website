import { useEffect, useRef } from 'react';

const width = 1672;
const height = 941;
const rainPeriod = 7.4;

const meteors = [
  { start: .75, x: 1550, y: 10, vx: -390, vy: 195, tail: .24, life: .69, glow: .70 },
  { start: .95, x: 1330, y: -14, vx: -455, vy: 232, tail: .26, life: .75, glow: .88 },
  { start: 1.09, x: 1602, y: 69, vx: -550, vy: 239, tail: .25, life: .66, glow: .84 },
  { start: 1.23, x: 1085, y: -9, vx: -455, vy: 207, tail: .22, life: .77, glow: .58 },
  { start: 1.41, x: 1456, y: 35, vx: -408, vy: 198, tail: .22, life: .63, glow: .61 },
  { start: 1.58, x: 1238, y: 12, vx: -547, vy: 242, tail: .29, life: .80, glow: .93 },
  { start: 1.72, x: 1655, y: 42, vx: -765, vy: 255, tail: .31, life: .73, glow: .94 },
  { start: 1.87, x: 1175, y: -16, vx: -442, vy: 211, tail: .25, life: .79, glow: .79 },
  { start: 2.20, x: 1503, y: -20, vx: -490, vy: 245, tail: .24, life: .68, glow: .69 },
  { start: 4.86, x: 1591, y: 8, vx: -477, vy: 209, tail: .24, life: .72, glow: .66 },
  { start: 5.05, x: 1290, y: -14, vx: -459, vy: 251, tail: .22, life: .71, glow: .59 },
  { start: 5.20, x: 1456, y: 32, vx: -520, vy: 240, tail: .25, life: .66, glow: .74 },
];

const fountains = [
  { x: 391, left: 348, right: 437, rim: 628, fall: 79, poolY: 705, poolX: 55, poolDepth: 12, count: 27 },
  { x: 1299, left: 1220, right: 1366, rim: 684, fall: 121, poolY: 811, poolX: 100, poolDepth: 23, count: 41 },
];

function drawMeteors(context: CanvasRenderingContext2D, elapsed: number) {
  const phase = elapsed % rainPeriod;
  context.save();
  context.beginPath();
  context.moveTo(670, 0);
  context.lineTo(width, 0);
  context.lineTo(width, 222);
  context.lineTo(1560, 200);
  context.lineTo(1230, 165);
  context.lineTo(1060, 179);
  context.lineTo(875, 219);
  context.lineTo(714, 263);
  context.closePath();
  context.clip();
  for (const meteor of meteors) {
    const step = phase - meteor.start;
    if (step < 0 || step >= meteor.life) continue;
    const x = meteor.x + meteor.vx * step;
    const y = meteor.y + meteor.vy * step;
    const tail = Math.min(step, meteor.tail);
    if (tail < .012) continue;
    const fromX = x - meteor.vx * tail;
    const fromY = y - meteor.vy * tail;
    const alpha = Math.min(1, step * 18, (meteor.life - step) * 4.8) * meteor.glow;
    const color = context.createLinearGradient(fromX, fromY, x, y);
    color.addColorStop(0, 'rgba(130,177,244,0)');
    color.addColorStop(.65, `rgba(172,213,255,${alpha * .30})`);
    color.addColorStop(1, `rgba(235,248,255,${alpha})`);
    context.strokeStyle = color;
    context.lineWidth = 1.8;
    context.beginPath();
    context.moveTo(fromX, fromY);
    context.lineTo(x, y);
    context.stroke();
    context.fillStyle = `rgba(255,250,228,${alpha * .85})`;
    context.beginPath();
    context.arc(x, y, 1.6, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawFountains(context: CanvasRenderingContext2D, seconds: number) {
  for (const spec of fountains) {
    for (let i = 0; i < spec.count; i++) {
      const across = i / (spec.count - 1);
      const x = spec.left + (spec.right - spec.left) * across;
      const curve = Math.sin(across * Math.PI);
      const phase = (seconds * (.95 + (i % 7) * .11) + ((i * 83) % 101) / 101) % 1;
      const streamY = spec.rim + curve * 7 + phase * (spec.fall - curve * 11);
      const endY = Math.min(spec.poolY - 4, streamY + 8 + (i % 6) * 2);
      const shimmer = .12 + Math.sin(phase * Math.PI) * .38;
      context.strokeStyle = `rgba(255,225,177,${shimmer})`;
      context.lineWidth = i % 5 === 0 ? 1.35 : .8;
      context.beginPath();
      context.moveTo(x, streamY);
      context.lineTo(x + (across - .5) * (endY - streamY) * .13, endY);
      context.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const phase = (seconds * .64 + i / 3) % 1;
      context.beginPath();
      context.ellipse(spec.x, spec.poolY, spec.poolX * (.32 + phase * .65), spec.poolDepth * (.22 + phase * .71), 0, .02, Math.PI * 1.9);
      context.strokeStyle = `rgba(255,219,160,${.24 * (1 - phase)})`;
      context.lineWidth = 1.35;
      context.stroke();
    }
  }
}

export function Atmosphere({ running }: { running: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!running || !canvas || !context) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const start = performance.now();
    let animation = 0;

    function resize() {
      const bounds = canvas!.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
      canvas!.width = Math.max(1, Math.round(bounds.width * ratio));
      canvas!.height = Math.max(1, Math.round(bounds.height * ratio));
    }

    function paint(time: number) {
      context!.setTransform(1, 0, 0, 1, 0, 0);
      context!.clearRect(0, 0, canvas!.width, canvas!.height);
      context!.setTransform(canvas!.width / width, 0, 0, canvas!.height / height, 0, 0);
      const elapsed = (time - start) / 1000;
      drawMeteors(context!, elapsed);
      drawFountains(context!, elapsed);
      animation = window.requestAnimationFrame(paint);
    }

    function syncMotion() {
      window.cancelAnimationFrame(animation);
      if (media.matches || document.hidden) context!.clearRect(0, 0, width, height);
      else animation = window.requestAnimationFrame(paint);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    syncMotion();
    media.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncMotion);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animation);
      media.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncMotion);
    };
  }, [running]);

  return <canvas ref={canvasRef} className="atmosphere" aria-hidden="true" />;
}
