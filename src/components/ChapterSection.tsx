import { site, type Chapter } from '../config/site';
import { projects } from '../config/projects';
export function ChapterSection({ chapter, index, active, sectionRef, onNavigate }: {
  chapter: Chapter; index: number; active: boolean;
  sectionRef: (section: HTMLElement | null) => void;
  onNavigate: (page: number) => void;
}) {
  const Heading = index === 0 ? 'h1' : 'h2';
  return <section ref={sectionRef} id={chapter.id} className={`chapter chapter-${chapter.id}`} aria-labelledby={`title-${chapter.id}`} inert={!active}>
    <div className="chapter-content">
      <div className="chapter-intro"><div>
        {index !== 0 && <p className="eyebrow"><span className="short-line" />{chapter.eyebrow}</p>}
        <Heading id={`title-${chapter.id}`} className={index === 0 ? 'signature-heading' : undefined}>
          {chapter.title[0]}{chapter.title[1] && <><br />{' '}{chapter.title[1]}</>}
        </Heading>
      </div></div>
      {index === 0 && <svg className="signature-rule" viewBox="0 0 720 48" fill="none" aria-hidden="true"><path d="M5 18C175 62 469 29 712 4" /></svg>}
      <div className={`chapter-bottom${chapter.projectIds ? ' project-list' : ''}`}>
        {index === 0 && <p className="home-quote">{site.quote[0]}<br />{site.quote[1]}</p>}
        {chapter.projectIds?.map(id => {
          const project = projects.find(item => item.id === id)!;
          return <a className="project-preview" href={`#/projects/${project.id}`} key={id}>
            <h3><span>{project.title}</span><span className="detail-arrow" aria-hidden="true">↗</span></h3><p lang="zh-CN">{project.summary}</p>
          </a>;
        })}
        {chapter.fields.map(field => <div className="content-field" key={field.label}>
          <span className="field-label">{field.label}</span>
          <p className="field-value">{field.href ? <a className="contact-link" href={field.href}>{field.value}</a> : field.value}</p>
        </div>)}
        {chapter.action && <button className="text-link" id={chapter.action.target === 0 ? 'back-top' : undefined} onClick={() => {
          if (chapter.action!.target === 0) document.querySelector<HTMLAnchorElement>('.brand')?.focus({ preventScroll: true });
          onNavigate(chapter.action!.target);
        }}>{chapter.action.label}</button>}
      </div>
    </div>
  </section>;
}
