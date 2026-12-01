import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Atmosphere } from './Atmosphere';
import exteriorAmbient from '../assets/exterior-ambient.png';
import welcome from '../assets/welcome.png';
import doorLeft from '../assets/door-left.png';
import doorRight from '../assets/door-right.png';
import { requestRoomImage, SceneImage } from './SceneImage';
import type { EntryGeometry } from './entryMotion';

const sceneSize = { width: 1672, height: 941 };
// Pixel coordinates of the inside edges in the entrance PNG, clockwise from the top left.
const jamb = [[832, 533], [907, 534], [907, 679], [831.5, 676]];
const doorBounds = { x: 831.5, y: 533, width: 75.5, height: 146 };

function polygon(corners: number[][], bounds: { x: number; y: number; width: number; height: number }) {
  return corners.map(([x, y]) => `${(x - bounds.x) / bounds.width * 100}% ${(y - bounds.y) / bounds.height * 100}%`);
}

const sourceOutline = polygon(jamb, { x: 0, y: 0, ...sceneSize });
const leafOutline = polygon(jamb, doorBounds);
const innerRim = polygon([[833.4, 534.4], [905.6, 535.4], [905.6, 677.6], [832.9, 674.6]], doorBounds);
const entranceStyle = {
  '--scene-image': `url(${exteriorAmbient})`,
  '--door-left': `${doorBounds.x / sceneSize.width * 100}%`, '--door-top': `${doorBounds.y / sceneSize.height * 100}%`,
  '--door-width': `${doorBounds.width / sceneSize.width * 100}%`, '--door-height': `${doorBounds.height / sceneSize.height * 100}%`,
  '--door-opening': `polygon(${leafOutline.join(',')})`,
  '--door-highlight': `polygon(evenodd, ${[...leafOutline, leafOutline[0], ...innerRim, innerRim[0], leafOutline[0]].join(',')})`,
  '--door-cutout': `polygon(evenodd, 0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,${[...sourceOutline, sourceOutline[0], '0% 0%'].join(',')})`,
} as CSSProperties;

export function Entrance({ opening, onEnter }: { opening: boolean; onEnter: (geometry: EntryGeometry) => void }) {
  const [ready, setReady] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const door = useRef<HTMLDivElement>(null);
  const roomImage = useRef<HTMLImageElement>(undefined);
  const entering = useRef(false);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!ready || connection?.saveData) return;
    const timer = window.setTimeout(() => {
      if (!entering.current) roomImage.current = requestRoomImage('low', roomImage.current);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [ready]);

  async function activate() {
    if (entering.current || opening) return;
    entering.current = true;
    setWaiting(true);
    roomImage.current = requestRoomImage('high', roomImage.current);
    const image = roomImage.current;
    try {
      await image.decode();
    } catch {
      roomImage.current = undefined;
    }
    const viewport = scene.current?.getBoundingClientRect();
    const portal = door.current?.getBoundingClientRect();
    if (!viewport || !portal) return;
    setWaiting(false);
    const aspect = sceneSize.width / sceneSize.height;
    const roomWidth = window.matchMedia('(max-aspect-ratio: 1 / 1)').matches
      ? viewport.width : Math.max(viewport.width, viewport.height * aspect);
    const roomHeight = roomWidth / aspect;
    onEnter({
      offsetX: portal.left + portal.width / 2 - (viewport.left + viewport.width / 2),
      offsetY: portal.top + portal.height / 2 - (viewport.top + viewport.height / 2),
      previewScale: Math.max((portal.width + 1) / roomWidth, (portal.height + 1) / roomHeight),
      finalZoom: Math.max(viewport.width / portal.width, viewport.height / portal.height) / .87,
    });
  }

  return (
    <main ref={scene} className="scene entrance" data-opening={opening} data-ready={ready} style={entranceStyle}>
      <div className="scene-plane entrance-plane">
        <SceneImage name="exterior" onLoad={() => setReady(true)} />
        <Atmosphere running={!opening} />
        <div ref={door} className="wood-door" aria-hidden="true">
          <span className="door-leaves">
            <img className="door-leaf leaf-left" src={doorLeft} alt="" draggable={false} decoding="async" fetchPriority="low" />
            <img className="door-leaf leaf-right" src={doorRight} alt="" draggable={false} decoding="async" fetchPriority="low" />
          </span>
          <span className="door-rim" aria-hidden="true" />
        </div>
      </div>
      <div className="entrance-shade" aria-hidden="true" />
      <h1 className="welcome"><img src={welcome} alt="Welcome To Haar's World" draggable={false} decoding="async" /></h1>
      <button className="entrance-trigger" type="button" aria-label="打开木门，进入 Haar 的世界"
        onClick={activate} aria-busy={waiting} disabled={opening} />
    </main>
  );
}
