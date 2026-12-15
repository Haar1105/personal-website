import { useLayoutEffect, useRef } from 'react';
import media from '../config/media.json';

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => 1 - (1 - clamp(x)) ** 3;
type Point = { x: number; y: number };

// Catmull–Rom converted to cubic Bézier spans: shared tangents remove corners
// while passing through the approved H-hook, upper arc and lantern anchors.
function smoothCurve(points: Point[]) {
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(0, i - 1)], b = points[i], c = points[i + 1], e = points[Math.min(points.length - 1, i + 2)];
    d += ` C ${b.x + (c.x-a.x)/6} ${b.y + (c.y-a.y)/6} ${c.x - (e.x-b.x)/6} ${c.y - (e.y-b.y)/6} ${c.x} ${c.y}`;
  }
  return d;
}

/** One entrance clock keeps the moving H and its spark together. No route/video capture is used. */
export function HomeEntrance({ active, ready }: { active: boolean; ready: boolean }) {
  const surface = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (!active || !ready) return;
    const canvas = surface.current!;
    const ctx = canvas.getContext('2d');
    const heading = document.querySelector<HTMLElement>('#title-home');
    if (!ctx || !heading || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const movers = [
      ['.brand', .05, 80], ['nav', .16, 80], ['#title-home', .12, 80],
      ['.signature-rule', .45, 130], ['.home-quote', .62, 120], ['#home .text-link', .82, 80],
    ].map(([selector, delay, distance]) => ({ el: document.querySelector<HTMLElement>(String(selector)), delay: Number(delay), distance: Number(distance) }));
    let frame = 0, disposed = false;
    const restore = () => movers.forEach(({ el }) => { if (el) { el.style.removeProperty('opacity'); el.style.removeProperty('transform'); } });
    movers.forEach(({ el }) => { if (el) el.style.opacity = '0'; });
    const stop = () => { disposed = true; clearTimeout(fontTimeout); cancelAnimationFrame(frame); restore(); ctx.clearRect(0, 0, canvas.width, canvas.height); canvas.dataset.phase = 'idle'; };
    // A blocked font must not leave the navigation and title invisible.
    const fontTimeout = window.setTimeout(stop, 1200);
    const events = new AbortController();
    window.addEventListener('resize', stop, { signal: events.signal });
    document.fonts.load('48px HaarSignature').then(() => {
      if (disposed) return;
      clearTimeout(fontTimeout);
      const rect = heading.getBoundingClientRect();
      const fontScale = parseFloat(getComputedStyle(heading).fontSize) / 259.2;
      const hx = (x: number) => rect.left + (x - 72) * fontScale;
      const hy = (y: number) => rect.top + (y - 362.02) * fontScale;
      const scale = Math.max(innerWidth / media.width, innerHeight / media.height);
      // Flame center in frame_0001.jpg, mapped through the same cover crop as ScrollFilm.
      const lamp = { x: 1503.4 * scale + (innerWidth - media.width * scale) / 2, y: 434.4 * scale + (innerHeight - media.height * scale) / 2 };
      const crest = Math.max(140, Math.min(hy(219), innerHeight * .27));
      const crestX = hx(714);
      const point = (x: number, y: number) => ({ x: hx(x), y: hy(y) });
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', smoothCurve([
        point(110,475), point(88,512), point(108,560), point(177,584),
        point(245,539), point(315,462), point(378,355), point(503,258),
        {x:crestX,y:crest},
        {x:crestX+(lamp.x-crestX)*.55,y:crest+27*fontScale},
        {x:lamp.x-30*fontScale,y:crest+71*fontScale}, lamp,
      ]));
      const length = path.getTotalLength();
      // SVG geometry queries are expensive: sample once and interpolate during flight.
      const samples = Array.from({ length: 513 }, (_, i) => {
        const p = path.getPointAtLength(i * length / 512);
        return { x: p.x, y: p.y };
      });
      const at = (progress: number) => {
        const p = clamp(progress) * 512, index = Math.floor(p), mix = p - index;
        const a = samples[index], b = samples[Math.min(index + 1, 512)];
        return { x: a.x + (b.x - a.x) * mix, y: a.y + (b.y - a.y) * mix };
      };
      const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2_100_000 / (innerWidth * innerHeight)));
      canvas.width = Math.round(innerWidth * ratio); canvas.height = Math.round(innerHeight * ratio);
      ctx.scale(ratio, ratio);
      const start = performance.now();
      const glow = (x: number, y: number, radius: number, alpha: number) => {
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `rgba(255,244,192,${alpha})`);
        gradient.addColorStop(.25, `rgba(255,190,72,${alpha * .55})`);
        gradient.addColorStop(1, '#ff990000');
        ctx.shadowBlur = 0; ctx.fillStyle = gradient; ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
      };
      const tick = (now: number) => {
        if (disposed) return;
        const t = (now - start) / 1000;
        for (const { el, delay, distance } of movers) if (el && (t < delay + 1.2 || el.style.opacity !== '1')) {
          const p = ease((t-delay)/1.15);
          el.style.opacity = String(p); el.style.transform = `translateX(${-distance*(1-p)}px)`;
        }
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        canvas.dataset.phase = t < .12 ? 'entering' : t < 3.62 ? 'flying' : 'landed';
        if (t >= .12 && t < 3.62) {
          const flight = clamp((t-.12)/3.45), progress = flight*flight*(3-2*flight);
          ctx.save(); ctx.translate(-80*(1-ease((t-.12)/1.15)), 0);
          // One glow pass for the entire trail replaces 43 separate blur filters.
          ctx.beginPath();
          for (let i=42;i>=0;i--) {
            const q=at(progress-i*.0029);
            if(i===42)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);
          }
          ctx.lineWidth=2;ctx.strokeStyle='rgba(255,177,59,.25)';
          ctx.shadowColor='#ffb13b';ctx.shadowBlur=18;ctx.stroke();
          for (let i=42;i>=0;i--) {
            const p=progress-i*.0029; if(p<0)continue;
            const q=at(p), alpha=(1-i/43)*.76;
            ctx.strokeStyle=`rgba(255,${Math.round(155+80*(1-i/43))},85,${alpha})`;ctx.shadowBlur=0;
            const previous=at(p-.0029);
            ctx.lineWidth=Math.max(.7,4.4*(1-i/43));ctx.lineCap='round';
            ctx.beginPath();ctx.moveTo(previous.x,previous.y);ctx.lineTo(q.x,q.y);ctx.stroke();
            if(i%4===0){ctx.beginPath();ctx.fillStyle=`rgba(255,211,119,${alpha*.7})`;ctx.arc(q.x+Math.sin(i*8)*i*.42,q.y+Math.cos(i*3)*i*.36,1.2,0,Math.PI*2);ctx.fill();}
          }
          const q=at(progress);
          glow(q.x,q.y,30,.85);
          ctx.save();ctx.translate(q.x,q.y);ctx.rotate(.2*Math.sin(t*10));ctx.fillStyle='#fff5c7';ctx.shadowColor='#ffad22';ctx.shadowBlur=16;
          ctx.beginPath();ctx.moveTo(0,-12);ctx.bezierCurveTo(1,-5,8,-1,5,5);ctx.bezierCurveTo(1,11,-8,6,-5,0);ctx.quadraticCurveTo(-2,-5,0,-12);ctx.fill();ctx.restore();ctx.restore();
        }
        if(t>3.48){const a=clamp((t-3.48)/.15)*Math.exp(-Math.max(0,t-3.65)*1.4);glow(lamp.x,lamp.y,67,a*.85);}
        if(t<6.6) frame=requestAnimationFrame(tick); else {restore();ctx.clearRect(0,0,innerWidth,innerHeight);canvas.dataset.phase='complete';}
      };
      frame=requestAnimationFrame(tick);
    }).catch(stop);
    return () => { events.abort(); stop(); };
  }, [active, ready]);
  return <canvas ref={surface} className="home-flame" aria-hidden="true" />;
}
