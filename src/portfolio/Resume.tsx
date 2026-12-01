import { useState } from 'react';
import { candidate, resumeTracks, type ResumeDirection } from './resume-data';

const directions = ['operations', 'marketing', 'product'] as const;

export function Resume() {
  const [direction, setDirection] = useState<ResumeDirection>('operations');
  const track = resumeTracks[direction];

  return (
    <div className="resume-layout">
      <div className="resume-toolbar">
        <div className="resume-directions choices" role="group" aria-label="求职方向">
          {directions.map(key => (
            <button key={key} className="button secondary" type="button" aria-pressed={direction === key}
              onClick={() => setDirection(key)}>{resumeTracks[key].label}</button>
          ))}
        </div>
        <button type="button" className="button secondary resume-print" onClick={() => window.print()}>打印 / 保存 PDF</button>
      </div>
      <article className="resume-paper" aria-labelledby="candidate-name">
        <header className="resume-header">
          <h2 id="candidate-name">{candidate.name}</h2>
          <p className="resume-target" aria-live="polite">{track.target}</p>
          <p className="resume-summary">{track.summary}</p>
        </header>
        <dl className="resume-metrics" aria-label="经历数据">
          {track.metrics.map(metric => <div key={metric.detail}><dt>{metric.detail}</dt><dd>{metric.value}</dd></div>)}
        </dl>
        <div className="resume-columns">
          <section className="resume-evidence" aria-labelledby="resume-evidence-title">
            <h3 id="resume-evidence-title">相关经历</h3>
            {track.evidence.map(item => (
              <section className="resume-entry" key={`${item.organization}-${item.title}`}>
                <h4>{item.organization}</h4>
                <div className="resume-entry-meta"><span>{item.title}</span><span>{item.date}</span></div>
                <ul>{item.points.map(point => <li key={point}>{point}</li>)}</ul>
              </section>
            ))}
          </section>
          <div className="resume-support">
            <section aria-labelledby="resume-skills-title">
              <h3 id="resume-skills-title">相关技能</h3>
              <dl className="resume-skills">
                {track.skills.map(skill => <div key={skill.title}><dt>{skill.title}</dt><dd>{skill.detail}</dd></div>)}
              </dl>
            </section>
            <section aria-labelledby="resume-education-title">
              <h3 id="resume-education-title">教育背景</h3>
              <ul className="resume-education">
                {candidate.education.map(item => <li key={item.school}><strong>{item.school}</strong><span>{item.program}</span><span>{item.date}</span></li>)}
              </ul>
              <p className="resume-language">英语四级</p>
            </section>
          </div>
        </div>
      </article>
    </div>
  );
}
