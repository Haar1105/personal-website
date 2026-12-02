import { chapters, site } from '../config/site';

export function Header({ active, onNavigate }: { active: number; onNavigate: (page: number) => void }) {
  return <header className="masthead">
    <a className="brand" href="#home" aria-label="Return to home" onClick={event => { event.preventDefault(); onNavigate(0); }}>
      <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 0 18 13 32 16 18 19 16 32 14 19 0 16 14 13Z" fill="currentColor" /></svg>
      {site.name}<span className="brand-detail">{site.subtitle}</span>
    </a>
    <nav aria-label="Main navigation">{chapters.map((chapter, index) =>
      <button key={chapter.id} data-section={index} aria-current={active === index ? 'page' : undefined} onClick={() => onNavigate(index)}>{chapter.nav}</button>
    )}</nav>
  </header>;
}
