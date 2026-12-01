import { useEffect, useEffectEvent, useRef, useState } from 'react';

const natural = [
  { letter: 'a', name: 'C4', pitch: 261.63 }, { letter: 's', name: 'D4', pitch: 293.66 },
  { letter: 'd', name: 'E4', pitch: 329.63 }, { letter: 'f', name: 'F4', pitch: 349.23 },
  { letter: 'g', name: 'G4', pitch: 392 }, { letter: 'h', name: 'A4', pitch: 440 },
  { letter: 'j', name: 'B4', pitch: 493.88 }, { letter: 'k', name: 'C5', pitch: 523.25 },
  { letter: 'l', name: 'D5', pitch: 587.33 },
];
const sharps = [
  { letter: 'w', name: 'C♯4', pitch: 277.18, after: 1 }, { letter: 'e', name: 'D♯4', pitch: 311.13, after: 2 },
  { letter: 't', name: 'F♯4', pitch: 369.99, after: 4 }, { letter: 'y', name: 'G♯4', pitch: 415.30, after: 5 },
  { letter: 'u', name: 'A♯4', pitch: 466.16, after: 6 }, { letter: 'o', name: 'C♯5', pitch: 554.37, after: 8 },
];
const keys = [...natural, ...sharps];

export function Piano() {
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolume] = useState(60);
  const [active, setActive] = useState<string | null>(null);
  const [audioError, setAudioError] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const clearKey = useRef<number | undefined>(undefined);

  useEffect(() => () => {
    window.clearTimeout(clearKey.current);
    const context = audio.current;
    audio.current = null;
    if (context && context.state !== 'closed') void context.close().catch(() => {});
  }, []);

  async function toggleAudio() {
    if (enabled) {
      if (audio.current?.state === 'running') await audio.current.suspend();
      setEnabled(false);
      return;
    }
    try {
      const context = audio.current ?? new AudioContext();
      audio.current = context;
      await context.resume();
      setAudioError(false);
      setEnabled(true);
    } catch { setAudioError(true); }
  }

  function play(note: (typeof keys)[number]) {
    setActive(note.name);
    window.clearTimeout(clearKey.current);
    clearKey.current = window.setTimeout(() => setActive(null), 290);
    const context = audio.current;
    if (!enabled || !context || context.state !== 'running' || volume === 0) return;
    const start = context.currentTime;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(.001, start);
    envelope.gain.exponentialRampToValueAtTime(.26 * volume / 100, start + .018);
    envelope.gain.exponentialRampToValueAtTime(.001, start + .74);
    envelope.connect(context.destination);
    const partials = [1, 2, 3].map((multiple, index) => {
      const harmonic = context.createOscillator();
      const gain = context.createGain();
      harmonic.frequency.value = note.pitch * multiple;
      gain.gain.value = [1, .28, .09][index];
      harmonic.connect(gain).connect(envelope);
      harmonic.start(start);
      harmonic.stop(start + .77);
      harmonic.onended = () => { harmonic.disconnect(); gain.disconnect(); };
      return harmonic;
    });
    partials.at(-1)!.addEventListener('ended', () => envelope.disconnect(), { once: true });
  }

  const playFromKeyboard = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || (event.target instanceof HTMLInputElement)) return;
    const note = keys.find(key => key.letter === event.key.toLowerCase());
    if (note) { event.preventDefault(); play(note); }
  });

  useEffect(() => {
    const listen = (event: KeyboardEvent) => playFromKeyboard(event);
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);

  return (
    <div className="piano-layout">
      <section className="instrument" aria-label="可演奏的琴键">
        <div className="keybed">
          {natural.map(note => <button key={note.name} className="white-key" type="button" aria-label={note.name}
            data-active={active === note.name} onClick={() => play(note)}>{note.letter.toUpperCase()}</button>)}
          {sharps.map(note => <button key={note.name} className="black-key" type="button" aria-label={note.name}
            data-active={active === note.name} style={{ left: `${note.after * 100 / natural.length}%` }} onClick={() => play(note)} />)}
        </div>
        <div className="key-caption"><span>键盘 A 至 L，或点按琴键</span><span aria-live="polite">{active ?? '–'}</span></div>
      </section>
      <section className="inset sound-controls"><h2>声音</h2>
        <button className="button" type="button" aria-pressed={enabled} onClick={() => void toggleAudio()}>{enabled ? '关闭声音' : '开启声音'}</button>
        {audioError && <p role="status">当前浏览器未能开启声音。</p>}
        <label htmlFor="piano-volume">音量 {volume}%</label>
        <input id="piano-volume" type="range" min="0" max="100" value={volume} onChange={event => setVolume(event.currentTarget.valueAsNumber)} />
      </section>
    </div>
  );
}
