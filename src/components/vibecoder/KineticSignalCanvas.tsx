import { useEffect, useRef } from 'react';

interface PulseWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
}

/**
 * KineticSignalCanvas
 * Out-of-the-box, ultra-lightweight architectural oscilloscope & kinetic glyph lattice
 * designed specifically for a Senior Software & AI Engineer hero:
 * - Outer left/right flanks render a calm harmonic signal wave of precision glyphs (· ─ +)
 * - Center stays completely clean for headline, bio, and 3D mechanical keyboard
 * - Reacts smoothly to cursor velocity (subtle magnetic displacement + emerald ink highlight)
 * - Reacts live to 3D Mechanical Keyboard keystrokes via `bram:keypulse` acoustic ripple waves
 * - Subtle outward parallax drift on scroll; pauses automatically when scrolled out of view
 */
export default function KineticSignalCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let inView = true;
    let time = 0;
    let lastTs = 0;
    let scrollY = window.scrollY;

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const pulses: PulseWave[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const spawnKeyPulse = (strength = 1) => {
      if (reducedMotion || !inView) return;
      // Originate from the 3D keyboard focal center (slightly below vertical midpoint)
      pulses.push({
        x: width * 0.5,
        y: height * 0.56,
        radius: 36,
        maxRadius: Math.hypot(width, height) * 0.62,
        strength,
      });
      if (pulses.length > 5) pulses.shift();
    };

    const onKeyPulse = (e: Event) => {
      const custom = e as CustomEvent<{ user?: boolean }>;
      // User keystrokes emit a clearer acoustic ripple; idle auto-typing emits a whisper-soft pulse
      spawnKeyPulse(custom.detail?.user ? 1.0 : 0.42);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || !inView) return;
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (nx < -40 || nx > width + 40 || ny < -40 || ny > height + 40) {
        pointer.active = false;
        return;
      }
      if (pointer.active) {
        pointer.vx = Math.max(-28, Math.min(28, (nx - pointer.x) * 0.65));
        pointer.vy = Math.max(-28, Math.min(28, (ny - pointer.y) * 0.65));
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = !!entry?.isIntersecting;
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(canvas);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('bram:keypulse', onKeyPulse as EventListener);
    if (finePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);
    }

    const drawFrame = (ts: number) => {
      rafId = requestAnimationFrame(drawFrame);
      if (!inView || document.hidden) {
        lastTs = ts;
        return;
      }

      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      if (!reducedMotion) {
        time += dt;
      }

      // Smoothly decay cursor velocity
      pointer.vx *= 0.88;
      pointer.vy *= 0.88;

      // Advance acoustic keystroke ripple rings
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.radius += dt * 440;
        p.strength *= Math.pow(0.24, dt);
        if (p.radius >= p.maxRadius || p.strength < 0.03) {
          pulses.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      const scrollFade = Math.max(0, 1 - scrollY / 560);
      if (scrollFade <= 0.01) return;

      const isCompact = width < 768;
      const step = isCompact ? 30 : 28;
      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;

      const centerX = width * 0.5;
      const centerY = height * 0.48;
      // Clear calm sanctuary in the middle so headline + 3D keyboard breathe freely
      const clearRx = isCompact ? width * 0.36 : Math.min(390, width * 0.3);
      const clearRy = isCompact ? height * 0.36 : height * 0.38;

      // Scroll-driven subtle outward parallax on left/right flanks
      const parallaxShift = Math.min(scrollY * 0.16, 72);

      // Delicate architectural oscilloscope sine-wave ribbon on outer left/right flanks
      if (!isCompact) {
        ctx.save();
        const innerGap = Math.min(340, width * 0.27);
        const yLine = Math.round(height * 0.56) + 0.5;
        ctx.strokeStyle = `rgba(170, 160, 142, ${(0.28 * scrollFade).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(24 - parallaxShift * 0.5, yLine);
        ctx.lineTo(Math.max(24, centerX - innerGap - parallaxShift * 0.35), yLine);
        ctx.moveTo(Math.min(width - 24, centerX + innerGap + parallaxShift * 0.35), yLine);
        ctx.lineTo(width - 24 + parallaxShift * 0.5, yLine);
        ctx.stroke();

        // Living harmonic sine trace across the flanks (fades smoothly into center clearance)
        const drawFlankWave = (startX: number, endX: number, sign: number) => {
          ctx.beginPath();
          for (let x = startX; x <= endX; x += 6) {
            const wy =
              centerY +
              Math.sin(x * 0.011 - time * 1.15) * (height * 0.13) +
              Math.cos(x * 0.023 + time * 0.72) * (height * 0.055) -
              scrollY * 0.04;
            const px = x + sign * parallaxShift * 0.45;
            if (x === startX) ctx.moveTo(px, wy);
            else ctx.lineTo(px, wy);
          }
          ctx.strokeStyle = `rgba(6, 95, 70, ${(0.14 * scrollFade).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        };
        drawFlankWave(16, Math.max(24, centerX - innerGap * 0.92), -1);
        drawFlankWave(Math.min(width - 24, centerX + innerGap * 0.92), width - 16, 1);
        ctx.restore();
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '500 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

      for (let r = 0; r < rows; r++) {
        const baseY = r * step + step * 0.5;
        // Soft vertical edge vignette
        const edgeY = Math.min(baseY / 68, (height - baseY) / 68, 1);
        if (edgeY <= 0.02) continue;

        for (let c = 0; c < cols; c++) {
          const baseX = c * step + step * 0.5;
          const edgeX = Math.min(baseX / 44, (width - baseX) / 44, 1);
          if (edgeX <= 0.02) continue;

          // Elliptical center clearance mask (keeps text & keyboard ultra-crisp)
          const dxC = (baseX - centerX) / clearRx;
          const dyC = (baseY - centerY) / clearRy;
          const distC = Math.hypot(dxC, dyC);
          const centerMask = Math.max(0, Math.min(1, (distC - 0.68) / 0.58));
          if (centerMask <= 0.03) continue;

          // Subtle parallax parting left/right on scroll
          const sideSign = baseX < centerX ? -1 : 1;
          let drawX = baseX + sideSign * parallaxShift * centerMask * 0.65;
          let drawY = baseY - scrollY * 0.04;

          // Multi-harmonic oscilloscope wave along X
          const waveY =
            centerY +
            Math.sin(baseX * 0.011 - time * 1.15) * (height * 0.13) +
            Math.cos(baseX * 0.023 + time * 0.72) * (height * 0.055);
          const distToWave = Math.abs(baseY - waveY);
          const waveEnergy = Math.exp(-(distToWave * distToWave) / (2 * 64 * 64));

          // Acoustic keystroke ripple energy
          let pulseEnergy = 0;
          for (let i = 0; i < pulses.length; i++) {
            const p = pulses[i];
            const distP = Math.hypot(baseX - p.x, baseY - p.y);
            const band = Math.abs(distP - p.radius);
            if (band < 48) {
              const ringVal = (1 - band / 48) * p.strength;
              if (ringVal > pulseEnergy) pulseEnergy = ringVal;
              // Tiny outward kinetic nudge as the acoustic ring crosses this node
              if (distP > 1) {
                const push = ringVal * 3.8;
                drawX += ((baseX - p.x) / distP) * push;
                drawY += ((baseY - p.y) / distP) * push;
              }
            }
          }

          // Cursor kinetic wake (subtle magnetic deflection + ink highlight)
          let cursorEnergy = 0;
          if (pointer.active) {
            const dxM = drawX - pointer.x;
            const dyM = drawY - pointer.y;
            const distM = Math.hypot(dxM, dyM);
            const influenceR = 138;
            if (distM < influenceR) {
              const t = 1 - distM / influenceR;
              const smooth = t * t * (3 - 2 * t);
              cursorEnergy = smooth;
              if (distM > 1) {
                // Gentle radial breathing + directional velocity wake
                const radialPush = smooth * 5.5;
                drawX += (dxM / distM) * radialPush + pointer.vx * smooth * 0.24;
                drawY += (dyM / distM) * radialPush + pointer.vy * smooth * 0.24;
              }
            }
          }

          const totalEnergy = Math.min(1, waveEnergy * 0.62 + pulseEnergy * 0.95 + cursorEnergy * 0.9);
          const alphaBase = edgeX * edgeY * centerMask * scrollFade;

          if (totalEnergy > 0.52) {
            // Active harmonic / interactive crest -> crisp emerald-ink cross tick
            const a = Math.min(0.72, (0.32 + totalEnergy * 0.4) * alphaBase);
            ctx.fillStyle =
              cursorEnergy > 0.42 || pulseEnergy > 0.32
                ? `rgba(6, 95, 70, ${a.toFixed(3)})`
                : `rgba(98, 92, 80, ${(a * 0.85).toFixed(3)})`;
            ctx.fillText(totalEnergy > 0.75 ? '+' : '─', drawX, drawY);
          } else if (totalEnergy > 0.25) {
            // Mid wave shoulder -> crisp warm horizontal dash
            const a = Math.min(0.5, (0.2 + totalEnergy * 0.3) * alphaBase);
            ctx.fillStyle = `rgba(130, 120, 102, ${a.toFixed(3)})`;
            ctx.fillRect(drawX - 2.5, drawY - 0.5, 5, 1);
          } else {
            // Calm baseline lattice dot
            const a = Math.min(0.36, 0.28 * alphaBase);
            ctx.fillStyle = `rgba(155, 145, 128, ${a.toFixed(3)})`;
            ctx.fillRect(drawX - 0.85, drawY - 0.85, 1.7, 1.7);
          }
        }
      }
    };

    if (reducedMotion) {
      drawFrame(0);
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('bram:keypulse', onKeyPulse as EventListener);
      if (finePointer) {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full z-0"
      aria-hidden="true"
    />
  );
}
