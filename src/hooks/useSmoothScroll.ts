import { useEffect, type RefObject } from 'react';
import Lenis from 'lenis';

export function useSmoothScroll(
  progressBarRef: RefObject<HTMLDivElement | null>,
  paused: boolean
): void {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
      wheelMultiplier: 0.92,
    });

    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    const updateProgress = (scroll: number, limit: number) => {
      const bar = progressBarRef.current;
      if (!bar) return;
      const ratio = limit > 0 ? Math.max(0, Math.min(1, scroll / limit)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    lenis.on('scroll', ({ scroll, limit }) => {
      updateProgress(scroll, limit);
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    }
    rafId = window.requestAnimationFrame(raf);

    // Smooth Lenis anchor scrolling for hash links
    const onAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const link = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const dest = document.querySelector(hash);
      if (dest instanceof HTMLElement) {
        e.preventDefault();
        lenis.scrollTo(dest, { offset: -72, duration: 1.15 });
      }
    };
    document.addEventListener('click', onAnchorClick);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, [progressBarRef]);

  // Pause/resume inertial page scroll while modals or drawers are open
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (!lenis) return;
    if (paused) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [paused]);
}
