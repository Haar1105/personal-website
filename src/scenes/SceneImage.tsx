import exterior from '../assets/exterior.png';
import exterior640 from '../assets/exterior-640.png';
import exterior960 from '../assets/exterior-960.png';
import exterior1280 from '../assets/exterior-1280.png';
import room from '../assets/room.png';
import room640 from '../assets/room-640.png';
import room960 from '../assets/room-960.png';
import room1280 from '../assets/room-1280.png';

const compactPortrait = '(max-aspect-ratio: 1 / 1) and (max-width: 640px)';
const landscapeSizes = '(max-aspect-ratio: 1672 / 941) 177.684svh, 100vw';
const scenes = {
  exterior: { src: exterior, compact: `${exterior640} 640w, ${exterior960} 960w`,
    large: `${exterior1280} 1280w, ${exterior} 1672w`, portraitSize: '111vw' },
  room: { src: room, compact: `${room640} 640w, ${room960} 960w`,
    large: `${room1280} 1280w, ${room} 1672w`, portraitSize: '100vw' },
};

function responsiveImage(name: keyof typeof scenes, compact = false) {
  const image = scenes[name];
  return compact
    ? { src: image.src, srcSet: image.compact, sizes: image.portraitSize }
    : { src: image.src, srcSet: `${image.compact}, ${image.large}`,
        sizes: `(max-aspect-ratio: 1 / 1) ${image.portraitSize}, ${landscapeSizes}` };
}

export function SceneImage({ name, onLoad }: { name: keyof typeof scenes; onLoad?: () => void }) {
  const compact = responsiveImage(name, true);
  return (
    <picture className="scene-image">
      <source media={compactPortrait} srcSet={compact.srcSet} sizes={compact.sizes} />
      <img {...responsiveImage(name)} alt="" fetchPriority="high" decoding="async" onLoad={onLoad} />
    </picture>
  );
}

export function requestRoomImage(priority: 'low' | 'high', previous?: HTMLImageElement) {
  const source = responsiveImage('room', window.matchMedia(compactPortrait).matches);
  const image = previous?.srcset === source.srcSet ? previous : new Image();
  image.fetchPriority = priority;
  if (image !== previous) {
    image.sizes = source.sizes;
    image.srcset = source.srcSet;
    image.src = source.src;
  }
  return image;
}
