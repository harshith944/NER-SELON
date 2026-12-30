import { useEffect } from 'react';

const REVEAL_SELECTOR = '.rv, .rv-air, .rv-card, .rv-left, .rv-right';

export function useReveal(): void {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));

    if (reduced || !('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px 40px 0px' }
    );

    // Reveal immediately if already inside the viewport on initial load
    const vh = window.innerHeight || 800;
    const registerNode = (n: HTMLElement) => {
      if (n.classList.contains('in')) return;
      const rect = n.getBoundingClientRect();
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        window.requestAnimationFrame(() => n.classList.add('in'));
      } else {
        observer.observe(n);
      }
    };
    nodes.forEach(registerNode);

    const mutationObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches(REVEAL_SELECTOR)) registerNode(node);
          node.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach(registerNode);
        });
      }
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    // Subtle 3D tilt + pointer/touch champagne spotlight for every .luxury-card
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarsePointer) {
      return () => {
        observer.disconnect();
        mutationObserver.disconnect();
      };
    }

    const maxTilt = 4.6;
    let activeCard: HTMLElement | null = null;
    let rafTilt = 0;

    const applyGlow = (card: HTMLElement, clientX: number, clientY: number) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const ry = (px - 0.5) * maxTilt * 2;
      const rx = (0.5 - py) * maxTilt * 2;
      if (rafTilt) window.cancelAnimationFrame(rafTilt);
      rafTilt = window.requestAnimationFrame(() => {
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        card.classList.add('is-tilting');
      });
    };

    const resetCard = (card: HTMLElement | null) => {
      if (!card) return;
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.classList.remove('is-tilting');
    };

    const onPointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const card = target?.closest('.luxury-card') as HTMLElement | null;
      if (!card) {
        if (activeCard) {
          resetCard(activeCard);
          activeCard = null;
        }
        return;
      }
      if (activeCard && activeCard !== card) {
        resetCard(activeCard);
      }
      activeCard = card;
      applyGlow(card, e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const card = target?.closest('.luxury-card') as HTMLElement | null;
      if (!card) return;
      activeCard = card;
      applyGlow(card, e.clientX, e.clientY);
    };

    const onPointerLeaveOrUp = () => {
      if (activeCard) {
        resetCard(activeCard);
        activeCard = null;
      }
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerup', onPointerLeaveOrUp, { passive: true });
    document.addEventListener('pointercancel', onPointerLeaveOrUp, { passive: true });
    document.addEventListener('mouseleave', onPointerLeaveOrUp);

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      if (rafTilt) window.cancelAnimationFrame(rafTilt);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerup', onPointerLeaveOrUp);
      document.removeEventListener('pointercancel', onPointerLeaveOrUp);
      document.removeEventListener('mouseleave', onPointerLeaveOrUp);
    };
  }, []);
}
