import { useEffect, useRef, useState } from 'react';
import { chapters, site } from './config/site';
import { frameUrl } from './lib/frames';
import { useScrollFilm } from './hooks/useScrollFilm';
import { Header } from './components/Header';
import { ChapterSection } from './components/ChapterSection';
import { ProjectDetail } from './components/ProjectDetail';
import { projects } from './config/projects';
import media from './config/media.json';
import { BackgroundMusic } from './components/BackgroundMusic';
import { HomeEntrance } from './components/HomeEntrance';
import { prepareBackground } from './lib/detailBackgrounds';

export default function App() {
  const [route, setRoute] = useState(location.hash);
  useEffect(() => {
    const update = () => setRoute(location.hash);
    addEventListener('hashchange', update);
    return () => removeEventListener('hashchange', update);
  }, []);
  const current = ({ '#/approach': '#/experience', '#/work': '#/campus', '#/projects/campus-events': '#/projects/campus-content' } as Record<string, string>)[route] ?? route;
  const detail = current.startsWith('#/projects/');
  const page = Math.max(0, chapters.findIndex(chapter => current === `#/${chapter.id}`));
  return <><BackgroundMusic detail={detail} />{detail
    ? <ProjectDetail project={projects.find(project => `#/projects/${project.id}` === current)} />
    : <Portfolio key={route} initialPage={page} />}</>;
}

function Portfolio({ initialPage }: { initialPage: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sections = useRef<(HTMLElement | null)[]>([]);
  const { state, goTo, retry } = useScrollFilm(canvas, sections, initialPage);
  useEffect(() => { document.title = site.title; }, []);
  useEffect(() => { prepareBackground(chapters[state.page].id); }, [state.page]);
  useEffect(() => {
    if (!location.hash.startsWith('#/projects/')) history.replaceState(null, '', `#/${chapters[state.page].id}`);
  }, [state.page]);
  return <>
    <canvas ref={canvas} id="scene" aria-hidden="true" style={{ backgroundImage: `url("${frameUrl(1 + Math.round(initialPage * (media.totalFrames - 1) / (chapters.length - 1)))}")` }} />
    <Header active={state.page} onNavigate={goTo} />
    <HomeEntrance active={state.page === 0} ready={!state.loading && !state.error && state.frame === 1} />
    <main>{chapters.map((chapter, index) => <ChapterSection key={chapter.id} chapter={chapter} index={index} active={index === state.page} sectionRef={element => { sections.current[index] = element; }} onNavigate={goTo} />)}</main>
    <div id="load-status" role="status" aria-live="polite">
      {state.error ? <>{state.error} <button className="text-link" onClick={retry}>Retry</button></> : state.loading ? 'Preparing your journey…' : null}
    </div>
  </>;
}
