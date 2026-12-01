import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { experiences, journal, projects } from './data';
import { Piano } from './Piano';
import { Resume } from './Resume';

const titles = {
  projects: '精选项目', experience: '学习与工作经历', resume: '个人简历', daily: '日常记录', piano: '电钢琴',
};
export type Section = keyof typeof titles;

export function ContentPanel({ section, onClose }: { section: Section; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const current = dialog.current;
    if (current && !current.open) current.showModal();
  }, []);

  function closeOutside(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <dialog ref={dialog} className={`content-dialog${section === 'resume' ? ' resume-dialog' : ''}`} aria-labelledby="panel-title" onClose={onClose} onClick={closeOutside}>
      <article className="content-panel">
        <button className="close-panel" type="button" aria-label="关闭并回到房间" onClick={() => dialog.current?.close()}>×</button>
        <h1 id="panel-title">{titles[section]}</h1>
        {section === 'projects' && <Projects />}
        {section === 'experience' && <Experience />}
        {section === 'resume' && <Resume />}
        {section === 'daily' && <Daily />}
        {section === 'piano' && <Piano />}
      </article>
    </dialog>
  );
}

function Projects() {
  const [category, setCategory] = useState('全部');
  const [selection, setSelection] = useState<(typeof projects)[number] | null>(null);
  if (selection) return (
    <div className="project-detail">
      <button className="button secondary" type="button" onClick={() => setSelection(null)}>返回项目列表</button>
      <div className="project-detail-grid">
        <div><h2>{selection.title}</h2><p>{selection.summary}</p><h3>我的贡献</h3><p>{selection.result}</p></div>
        <img src={selection.image} alt={selection.alt} decoding="async" />
      </div>
    </div>
  );
  return (
    <>
      <div className="choices" aria-label="项目分类">
        {['全部', '个人项目', '团队项目'].map(option => (
          <button key={option} type="button" className="button secondary" aria-pressed={option === category} onClick={() => setCategory(option)}>{option}</button>
        ))}
      </div>
      <div className="project-list">
        {projects.filter(project => category === '全部' || project.category === category).map(project => (
          <button key={project.title} className="project-card" type="button" onClick={() => setSelection(project)}>
            <img src={project.image} alt={project.alt} loading="lazy" decoding="async" /><span>{project.category}</span><strong>{project.title}</strong>
          </button>
        ))}
      </div>
    </>
  );
}

function Experience() {
  const [selected, setSelected] = useState(0);
  const detail = experiences[selected];
  return (
    <div className="experience-layout">
      <ol className="timeline">
        {experiences.map((item, index) => (
          <li key={item.title}><button type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>
            <span>{item.date}</span><strong>{item.title}</strong>
          </button></li>
        ))}
      </ol>
      <section className="inset detail" aria-live="polite"><h2>{detail.title}</h2><p>{detail.summary}</p></section>
    </div>
  );
}

function Daily() {
  const [selected, setSelected] = useState(0);
  const item = journal[selected];
  function move(delta: number) { setSelected(index => (index + delta + journal.length) % journal.length); }
  return (
    <div className="daily-layout">
      <div className="journal-list">
        {journal.map((entry, index) => (
          <button key={entry.title} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>
            <img src={entry.thumbnail} alt="" loading="lazy" decoding="async" /><span>{entry.title}</span>
          </button>
        ))}
      </div>
      <figure className="journal-figure">
        <img src={item.image} alt={item.alt} decoding="async" />
        <figcaption><span aria-live="polite">{item.title}</span><div className="choices">
          <button className="button secondary" type="button" onClick={() => move(-1)}>上一张</button>
          <button className="button secondary" type="button" onClick={() => move(1)}>下一张</button>
        </div></figcaption>
      </figure>
    </div>
  );
}
