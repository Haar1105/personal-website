import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { initialFilmState, ScrollFilm } from '../lib/ScrollFilm';

export function useScrollFilm(canvas: RefObject<HTMLCanvasElement | null>, sections: RefObject<(HTMLElement | null)[]>, initialPage = 0) {
  const controller = useRef<ScrollFilm | null>(null);
  const [state, setState] = useState({ ...initialFilmState, page: initialPage });
  useEffect(() => {
    if (!canvas.current) return;
    // Stop native scroll momentum when returning from a freely scrolling detail page.
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    try {
      const film = new ScrollFilm(canvas.current, sections.current.filter((section): section is HTMLElement => section !== null), setState, initialPage);
      controller.current = film;
      return () => {
        film.dispose(); controller.current = null;
        document.documentElement.style.overflow = previousOverflow;
      };
    } catch (error) {
      document.documentElement.style.overflow = previousOverflow;
      setState({ ...initialFilmState, loading: false, error: error instanceof Error ? error.message : 'Unable to start the film.' });
    }
  }, [canvas, sections, initialPage]);
  return { state, goTo: (page: number) => controller.current?.goTo(page), retry: () => controller.current?.retry() };
}
