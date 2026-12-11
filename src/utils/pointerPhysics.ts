import { useEffect } from 'react';

/**
 * Lightweight, zero-dependency pointer physics engine (inspired by ScrollCraft):
 * - [data-magnet]: subtle magnetic pull toward pointer on buttons/links
 * - [data-tilt]: smooth 3D perspective tilt on OS dialogs/cards
 * - [data-spotlight]: updates --mx / --my for soft surface sheen
 * Strictly disabled on touch devices and prefers-reduced-motion.
 */
export function usePointerPhysics() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    let activeMagnet: HTMLElement | null = null;
    let activeTilt: HTMLElement | null = null;
    let activeSpot: HTMLElement | null = null;

    const resetMagnet = (el: HTMLElement) => {
      el.style.transform = '';
      el.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
    };

    const resetTilt = (el: HTMLElement) => {
      el.style.transform = '';
      el.style.transition = 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)';
    };

    const onPointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;

      // 1. Magnetic buttons
      const magEl = target?.closest<HTMLElement>('[data-magnet]') ?? null;
      if (activeMagnet && activeMagnet !== magEl) {
        resetMagnet(activeMagnet);
        activeMagnet = null;
      }
      if (magEl) {
        activeMagnet = magEl;
        const rect = magEl.getBoundingClientRect();
        const strength = Number(magEl.dataset.magnet || 0.22);
        const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
        const clampX = Math.max(-10, Math.min(10, dx));
        const clampY = Math.max(-8, Math.min(8, dy));
        magEl.style.transition = 'transform 90ms ease-out';
        magEl.style.transform = `translate3d(${clampX.toFixed(1)}px, ${(clampY - 1.5).toFixed(1)}px, 0)`;
      }

      // 2. 3D Spring Tilt surfaces
      const tiltEl = target?.closest<HTMLElement>('[data-tilt]') ?? null;
      if (activeTilt && activeTilt !== tiltEl) {
        resetTilt(activeTilt);
        activeTilt = null;
      }
      if (tiltEl) {
        activeTilt = tiltEl;
        const rect = tiltEl.getBoundingClientRect();
        const maxDeg = Number(tiltEl.dataset.tilt || 4.5);
        const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        const rx = (-ny * maxDeg * 2).toFixed(2);
        const ry = (nx * maxDeg * 2).toFixed(2);
        tiltEl.style.transition = 'transform 110ms ease-out';
        tiltEl.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      }

      // 3. Spotlight surface tracking
      const spotEl = target?.closest<HTMLElement>('[data-spotlight]') ?? null;
      if (activeSpot && activeSpot !== spotEl) {
        activeSpot.style.removeProperty('--mx');
        activeSpot.style.removeProperty('--my');
        activeSpot = null;
      }
      if (spotEl) {
        activeSpot = spotEl;
        const rect = spotEl.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
        const py = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
        spotEl.style.setProperty('--mx', `${px.toFixed(1)}%`);
        spotEl.style.setProperty('--my', `${py.toFixed(1)}%`);
      }
    };

    const onLeaveWindow = () => {
      if (activeMagnet) { resetMagnet(activeMagnet); activeMagnet = null; }
      if (activeTilt) { resetTilt(activeTilt); activeTilt = null; }
      if (activeSpot) {
        activeSpot.style.removeProperty('--mx');
        activeSpot.style.removeProperty('--my');
        activeSpot = null;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onLeaveWindow);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onLeaveWindow);
      onLeaveWindow();
    };
  }, []);
}
