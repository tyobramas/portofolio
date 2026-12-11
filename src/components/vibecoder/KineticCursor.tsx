import { useEffect, useRef } from 'react';

/**
 * KineticCursor
 * Ultra-refined, restrained kinetic companion pointer for desktop fine pointers:
 * - Preserves native OS cursor for zero input lag & familiar precision
 * - Hairline 24px spring-trailing reticle ring with aerodynamic velocity stretch (squash & stretch)
 * - Auto-adapts tone between Warm Ivory (Forest Emerald ink) and Dark Emerald sections (Champagne ink)
 * - Softly expands on interactive elements, hides cleanly over text inputs
 * - Emits a single restrained 1px expanding ripple on click (zero neon/confetti/clutter)
 * - Auto-sleeps rAF loop when settled (0% idle CPU); disabled on touch & prefers-reduced-motion
 */
export default function KineticCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const ringEl = ringRef.current;
    const rippleEl = rippleRef.current;
    if (!ringEl || !rippleEl) return;

    let tx = -100;
    let ty = -100;
    let rx = -100;
    let ry = -100;
    let curScale = 1;
    let targetScale = 1;
    let visible = false;
    let isInteractive = false;
    let isTextInput = false;
    let isDarkSurface = false;
    let isPressed = false;
    let running = false;
    let rafId = 0;

    const updateVisualStyle = () => {
      if (!visible || isTextInput) {
        ringEl.style.opacity = '0';
        return;
      }

      ringEl.style.opacity = '1';

      if (isDarkSurface) {
        ringEl.style.borderColor = isInteractive
          ? 'rgba(229, 201, 139, 0.82)'
          : 'rgba(229, 201, 139, 0.54)';
        ringEl.style.backgroundColor = isInteractive
          ? 'rgba(229, 201, 139, 0.10)'
          : 'transparent';
      } else {
        ringEl.style.borderColor = isInteractive
          ? 'rgba(6, 95, 70, 0.68)'
          : 'rgba(6, 95, 70, 0.38)';
        ringEl.style.backgroundColor = isInteractive
          ? 'rgba(6, 95, 70, 0.06)'
          : 'transparent';
      }
    };

    const tick = () => {
      const dx = tx - rx;
      const dy = ty - ry;

      // Silky spring follow
      rx += dx * 0.19;
      ry += dy * 0.19;

      // Smooth scale interpolation
      const goalScale = isPressed ? 0.82 : isInteractive ? 1.44 : 1;
      targetScale = goalScale;
      curScale += (targetScale - curScale) * 0.2;

      const speed = Math.hypot(dx, dy);

      // Subtle aerodynamic kinetic stretch along movement vector (only when moving freely)
      let angleRad = 0;
      let sx = curScale;
      let sy = curScale;
      if (!isInteractive && !isPressed && speed > 1.2) {
        angleRad = Math.atan2(dy, dx);
        const stretch = Math.min(0.32, speed * 0.0085);
        const squash = Math.min(0.18, speed * 0.0048);
        sx = curScale * (1 + stretch);
        sy = curScale * (1 - squash);
      }

      ringEl.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${angleRad.toFixed(3)}rad) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;

      const settled =
        speed < 0.08 && Math.abs(targetScale - curScale) < 0.004;

      if (settled) {
        rx = tx;
        ry = ty;
        curScale = targetScale;
        ringEl.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%) scale(${curScale.toFixed(3)})`;
        running = false;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(tick);
    };

    const inspectTarget = (target: HTMLElement | null) => {
      if (!target) {
        isInteractive = false;
        isTextInput = false;
        isDarkSurface = false;
        return;
      }

      isTextInput = !!target.closest('input, textarea, select, [contenteditable="true"]');
      isInteractive =
        !isTextInput &&
        !!target.closest('a, button, [role="button"], [data-magnet], canvas');
      isDarkSurface = !!target.closest('#projects, #contact, footer, [data-cursor-dark]');
    };

    const onPointerMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        rx = tx;
        ry = ty;
        visible = true;
      }
      inspectTarget(e.target as HTMLElement | null);
      updateVisualStyle();
      wake();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      isPressed = true;
      tx = e.clientX;
      ty = e.clientY;
      inspectTarget(e.target as HTMLElement | null);
      updateVisualStyle();
      wake();

      // Emit a single restrained 1px hairline click ripple
      if (!isTextInput) {
        rippleEl.style.borderColor = isDarkSurface
          ? 'rgba(229, 201, 139, 0.58)'
          : 'rgba(6, 95, 70, 0.42)';
        rippleEl.style.left = `${e.clientX}px`;
        rippleEl.style.top = `${e.clientY}px`;
        rippleEl.getAnimations().forEach((a) => a.cancel());
        rippleEl.animate(
          [
            { transform: 'translate(-50%, -50%) scale(0.45)', opacity: 0.85 },
            { transform: 'translate(-50%, -50%) scale(1.9)', opacity: 0 },
          ],
          {
            duration: 380,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
          }
        );
      }
    };

    const onPointerUp = () => {
      if (!isPressed) return;
      isPressed = false;
      updateVisualStyle();
      wake();
    };

    const onPointerLeave = () => {
      visible = false;
      isPressed = false;
      ringEl.style.opacity = '0';
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] hidden lg:block" aria-hidden="true">
      {/* Velocity-Stretch Spring Companion Ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-6 w-6 rounded-full border will-change-transform transition-[opacity,border-color,background-color] duration-150"
        style={{ opacity: 0 }}
      />

      {/* Single Hairline Click Ripple */}
      <div
        ref={rippleRef}
        className="fixed top-0 left-0 h-6 w-6 rounded-full border will-change-transform"
        style={{ opacity: 0 }}
      />
    </div>
  );
}
