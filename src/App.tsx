import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Entrance } from './scenes/Entrance';
import { playEntryMotion, type EntryGeometry } from './scenes/entryMotion';
import { Room } from './scenes/Room';

export function App() {
  const [inside, setInside] = useState(window.location.hash === '#room');
  const [entry, setEntry] = useState<EntryGeometry | null>(null);
  const world = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function syncRoute() {
      setInside(window.location.hash === '#room');
      setEntry(null);
    }
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  useLayoutEffect(() => {
    if (!entry) return;
    const exterior = world.current?.querySelector<HTMLElement>('.entrance-plane');
    const room = world.current?.querySelector<HTMLElement>('.room-plane');
    if (!exterior || !room || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.location.hash = 'room';
      return;
    }
    const animations = playEntryMotion(exterior, room, entry);
    let cancelled = false;
    void Promise.all(animations.map(animation => animation.finished)).then(() => {
      if (!cancelled) window.location.hash = 'room';
    }, () => {});
    return () => {
      cancelled = true;
      animations.forEach(animation => animation.cancel());
    };
  }, [entry]);

  return (
    <div className="world" ref={world}>
      {(inside || entry) && <Room active={inside} />}
      {!inside && <Entrance opening={entry !== null} onEnter={setEntry} />}
    </div>
  );
}
