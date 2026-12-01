import { useState, type CSSProperties } from 'react';
import { ContentPanel, type Section } from '../portfolio/ContentPanel';
import roomAmbient from '../assets/room-ambient.png';
import { SceneImage } from './SceneImage';

const objects = [
  { id: 'projects', name: '项目作品', left: 7, top: 14, width: 41, height: 41, dotX: 49, dotY: 52 },
  { id: 'experience', name: '学习与工作经历', left: 71, top: 33, width: 26, height: 17, dotX: 35, dotY: 54 },
  { id: 'daily', name: '日常记录', left: 11, top: 53, width: 17, height: 12, dotX: 27, dotY: 62 },
  { id: 'piano', name: '电钢琴', left: 1, top: 64, width: 20, height: 20, dotX: 58, dotY: 41 },
  { id: 'resume', name: '个人简历', left: 39, top: 71, width: 16, height: 14, dotX: 54, dotY: 50 },
] as const;

export function Room({ active }: { active: boolean }) {
  const [section, setSection] = useState<Section | null>(null);
  return (
    <main className="scene room" aria-label="Haar 的房间" inert={!active} aria-hidden={!active || undefined}
      style={{ '--scene-image': `url(${roomAmbient})` } as CSSProperties}>
      <div className="scene-plane room-plane">
        <SceneImage name="room" />
        {objects.map(object => (
          <button type="button" className={`object object-${object.id}`} aria-label={object.name} key={object.id}
            onClick={() => setSection(object.id)} style={{ left: `${object.left}%`, top: `${object.top}%`,
              width: `${object.width}%`, height: `${object.height}%`, '--dot-x': `${object.dotX}%`, '--dot-y': `${object.dotY}%` } as CSSProperties}>
            <span className="object-dot" aria-hidden="true" />
            <span className="object-label" aria-hidden="true">{object.name}</span>
          </button>
        ))}
      </div>
      {section && <ContentPanel section={section} onClose={() => setSection(null)} />}
    </main>
  );
}
