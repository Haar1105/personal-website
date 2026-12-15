import experience from '../assets/backgrounds/experience.webp';
import experiencePhone from '../assets/backgrounds/experience-portrait.webp';
import campus from '../assets/backgrounds/campus-generated.webp';
import campusPhone from '../assets/backgrounds/campus-generated-portrait.webp';
import about from '../assets/backgrounds/about-generated.webp';
import aboutPhone from '../assets/backgrounds/about-generated-portrait.webp';
import { portraitQuery } from '../config/detailImages';

export const backgrounds = {
  experience: { label: 'Experience', wide: experience, phone: experiencePhone },
  campus: { label: 'Campus', wide: campus, phone: campusPhone },
  about: { label: 'About', wide: about, phone: aboutPhone },
};

const prepared = new Map<string, HTMLImageElement>();

// Start just the relevant scene while the chapter is visible. Retain one
// decoded image per category so consecutive details share the same resource.
export function prepareBackground(chapter: string) {
  if (chapter !== 'experience' && chapter !== 'campus' && chapter !== 'about') return;
  const scene = backgrounds[chapter];
  const src = matchMedia(portraitQuery).matches ? scene.phone : scene.wide;
  const existing = prepared.get(chapter);
  if (existing?.src === new URL(src, document.baseURI).href) return;
  const image = new Image();
  prepared.set(chapter, image);
  image.decoding = 'async';
  image.fetchPriority = 'low';
  image.onload = () => { void image.decode().catch(() => {}); };
  image.onerror = () => { if (prepared.get(chapter) === image) prepared.delete(chapter); };
  image.src = src;
}
