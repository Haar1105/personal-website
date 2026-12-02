import { useEffect, useRef } from 'react';
import type { Project } from '../config/projects';
import { site } from '../config/site';
import { LifeInterests } from './LifeInterests';

const category = {
  experience: { label: 'Experience', image: 'experience.webp' },
  campus: { label: 'Campus', image: 'campus-generated.webp' },
  about: { label: 'About', image: 'about-generated.webp' },
};
export function ProjectDetail({ project }: { project?: Project }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const back = project?.chapter ?? 'experience';
  const section = category[back];
  useEffect(() => {
    document.title = `${project?.title ?? 'Page not found'} — ${site.name}`;
    scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [project]);
  const life = project?.id === 'life-personality';
  const experienceLayout = back === 'experience' || back === 'campus';
  return <div className={`project-page detail-${back}${experienceLayout ? ' experience-layout' : ''}${life ? ' life-page' : ''}`}>
    <div className="detail-backdrop" aria-hidden="true" style={{ backgroundImage: `url("${import.meta.env.BASE_URL}backgrounds/${section.image}")` }} />
    <header className="detail-header">
      <a className="detail-brand" href="#/home">{site.name}<span aria-hidden="true">✧</span></a>
      <a className="text-link" href={`#/${back}`}>Back to {section.label}</a>
    </header>
    {project ? <main className="detail-main">
      <div className="detail-hero">
        <p className="detail-kicker">{section.label}<span /></p>
        <h1 ref={heading} tabIndex={-1}>
          {project.emblem ? <>{project.title.replace(' University', '')}{' '}<br /><span className="university-line">University<span className={`emblem-frame ${project.id}`}><img className="university-emblem" src={`${import.meta.env.BASE_URL}${project.emblem.file}`} alt={project.emblem.alt} /></span></span></>
            : project.id === 'east-buy-community' ? <>Community{' '}<br />at East Buy</> : project.title}
        </h1>
        <p className="detail-role" lang="zh-CN">{project.role}</p>
        {!life && <p className="detail-period">{project.period}</p>}
        <p className="detail-intro" lang="zh-CN">{project.overview}</p>
      </div>
      {!experienceLayout && !life && project.metrics.length > 0 && <dl className="detail-metrics">{project.metrics.map(metric => <div key={metric.label}>
        <dt lang="zh-CN">{metric.label}</dt><dd>{metric.value}</dd>
      </div>)}</dl>}
      {life ? <LifeInterests /> : <div className={`detail-sections${project.metrics.length ? '' : ' detail-sections-no-metrics'}`}>{project.sections.map(item => <section key={item.title}>
        <h2>{item.title}</h2><p lang="zh-CN">{item.body}</p>
      </section>)}</div>}
      <div className="detail-return"><a className="text-link" href={`#/${back}`}>Back to {section.label}</a></div>
    </main> : <main className="detail-main"><h1 ref={heading} tabIndex={-1}>Page not found</h1><p lang="zh-CN">暂未找到这个页面，请返回查看其他经历。</p></main>}
  </div>;
}
