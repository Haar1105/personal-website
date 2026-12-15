import { useEffect, useRef, useState } from 'react';

function savedMute() {
  try { return localStorage.getItem('haar-music-muted') === 'true'; } catch { return false; }
}

export function BackgroundMusic({ detail }: { detail: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const preference = useRef(savedMute());
  const requestedMute = useRef<boolean | null>(null);
  const [silent, setSilent] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = audio.current!;
    element.volume = .32;
    element.muted = preference.current;
    let disposed = false;
    const sync = () => { if (!disposed) setSilent(element.muted || element.paused || !!element.error); };
    const attempt = () => {
      if (preference.current || element.error || !element.paused) { sync(); return; }
      void element.play().then(sync).catch(sync);
    };
    const unlock = (event: Event) => {
      if ((event.target as Element)?.closest?.('.music-control')) return;
      attempt();
    };
    const events = new AbortController();
    for (const type of ['playing', 'pause', 'volumechange']) element.addEventListener(type, sync, { signal: events.signal });
    element.addEventListener('error', () => { setFailed(true); sync(); }, { signal: events.signal });
    element.addEventListener('playing', () => setFailed(false), { signal: events.signal });
    window.addEventListener('online', () => {
      if (!element.error || preference.current) return;
      element.load();
      setFailed(false);
      attempt();
    }, { signal: events.signal });
    for (const type of ['pointerdown', 'keydown', 'touchend', 'wheel']) window.addEventListener(type, unlock, { passive: true, signal: events.signal });
    attempt();
    return () => { disposed = true; events.abort(); };
  }, []);
  const toggle = () => {
    const element = audio.current!;
    if (element.error) { element.load(); setFailed(false); }
    // Honor the action the visitor saw when pressing, even if audio starts meanwhile.
    const muted = requestedMute.current ?? !silent;
    requestedMute.current = null;
    preference.current = muted;
    element.muted = muted;
    try { localStorage.setItem('haar-music-muted', String(muted)); } catch { /* Audio remains usable without storage. */ }
    setSilent(muted || element.paused);
    if (!muted) void element.play().then(() => setSilent(element.muted || element.paused)).catch(() => setSilent(true));
  };
  return <>
    <audio ref={audio} id="background-music" src={`${import.meta.env.BASE_URL}audio/winter.mp3?v=compact-1`} preload="metadata" loop />
    <button className="music-control" data-detail={detail} onPointerDown={() => { requestedMute.current = !silent; }}
      onPointerCancel={() => { requestedMute.current = null; }}
      onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') requestedMute.current = !silent; }}
      onClick={toggle} aria-pressed={silent}
      aria-label={failed ? '重试背景音乐' : silent ? '取消静音并播放背景音乐' : '静音背景音乐'}
      title={failed ? '音乐暂时无法加载，点击重试' : silent ? '取消静音 · JVKE — this is what winter feels like' : '静音 · JVKE — this is what winter feels like'}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3">
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        {silent ? <path d="m17 9 5 6m0-6-5 6" /> : <path d="M16 8q5 4 0 8M19 5q8 7 0 14" />}
      </svg><span>{silent ? 'Unmute' : 'Mute'}</span>
    </button>
  </>;
}
