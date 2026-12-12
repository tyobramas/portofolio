import { useEffect, useRef } from 'react';

/**
 * HeroAmbientBlueprint
 * Restrained dark-emerald architectural background combining:
 * - Soft Studio Spotlight Reveal: spring-damped emerald/ivory light pool revealing subtle
 *   hairline blueprint grid intersections only near the cursor
 * - Subtle Magnetic Micro-Ticks: grid intersections inside the light pool gently elongate and
 *   orient toward the cursor, relaxing smoothly back to calm micro-dots when the pointer moves away
 *
 * Performance & Restraint:
 * - Native system cursor untouched (no custom cursor ring)
 * - Auto-sleeps rAF loop (0% idle CPU) once settled, offscreen, or hidden
 * - Static minimal dot surface on touch devices & prefers-reduced-motion
 */
export default function HeroAmbientBlueprint() {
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
    let step = 42;
    let rafId = 0;
    let running = false;
    let inView = true;
    let lastTs = 0;

    const ptr = {
      tx: -9999,
      ty: -9999,
      sx: -9999,
      sy: -9999,
      active: false,
      energy: 0, // smooth 0..1 reveal envelope
    };

    const draw = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;
      const lensR = Math.min(340, Math.max(250, width * 0.22));
      const magR = lensR * 0.78;
      const hasLens = finePointer && !reducedMotion && ptr.energy > 0.008;

      // 1. Soft Volumetric Studio Spotlight (warm emerald + faint ivory sheen)
      if (hasLens) {
        const e = ptr.energy;
        const grad = ctx.createRadialGradient(ptr.sx, ptr.sy, 8, ptr.sx, ptr.sy, lensR);
        grad.addColorStop(0, `rgba(38, 174, 114, ${(0.095 * e).toFixed(4)})`);
        grad.addColorStop(0.38, `rgba(247, 243, 232, ${(0.042 * e).toFixed(4)})`);
        grad.addColorStop(0.72, `rgba(18, 134, 83, ${(0.022 * e).toFixed(4)})`);
        grad.addColorStop(1, 'rgba(6, 61, 43, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(ptr.sx - lensR, ptr.sy - lensR, lensR * 2, lensR * 2);

        // 2. Hairline Blueprint Grid Lines Revealed Gently Inside Spotlight Radius
        ctx.save();
        ctx.lineWidth = 0.7;
        const minC = Math.max(1, Math.floor((ptr.sx - lensR) / step));
        const maxC = Math.min(cols - 1, Math.ceil((ptr.sx + lensR) / step));
        for (let c = minC; c <= maxC; c++) {
          const x = c * step + 0.5;
          const dx = Math.abs(x - ptr.sx);
          if (dx >= lensR) continue;
          const lineFade = Math.pow(1 - dx / lensR, 1.6) * e;
          const span = Math.sqrt(Math.max(0, lensR * lensR - dx * dx));
          const y1 = Math.max(8, ptr.sy - span);
          const y2 = Math.min(height - 8, ptr.sy + span);
          const lg = ctx.createLinearGradient(x, y1, x, y2);
          const a = (0.095 * lineFade).toFixed(4);
          lg.addColorStop(0, 'rgba(232, 229, 213, 0)');
          lg.addColorStop(0.5, `rgba(232, 229, 213, ${a})`);
          lg.addColorStop(1, 'rgba(232, 229, 213, 0)');
          ctx.strokeStyle = lg;
          ctx.beginPath();
          ctx.moveTo(x, y1);
          ctx.lineTo(x, y2);
          ctx.stroke();
        }

        const minR = Math.max(1, Math.floor((ptr.sy - lensR) / step));
        const maxR = Math.min(rows - 1, Math.ceil((ptr.sy + lensR) / step));
        for (let r = minR; r <= maxR; r++) {
          const y = r * step + 0.5;
          const dy = Math.abs(y - ptr.sy);
          if (dy >= lensR) continue;
          const lineFade = Math.pow(1 - dy / lensR, 1.6) * e;
          const span = Math.sqrt(Math.max(0, lensR * lensR - dy * dy));
          const x1 = Math.max(8, ptr.sx - span);
          const x2 = Math.min(width - 8, ptr.sx + span);
          const lg = ctx.createLinearGradient(x1, y, x2, y);
          const a = (0.095 * lineFade).toFixed(4);
          lg.addColorStop(0, 'rgba(232, 229, 213, 0)');
          lg.addColorStop(0.5, `rgba(232, 229, 213, ${a})`);
          lg.addColorStop(1, 'rgba(232, 229, 213, 0)');
          ctx.strokeStyle = lg;
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Calm Architectural Micro-Dots + Magnetic Compass Micro-Ticks Near Cursor
      for (let r = 1; r < rows; r++) {
        const y = r * step;
        const edgeY = Math.min(y / 56, (height - y) / 56, 1);
        if (edgeY <= 0.04) continue;

        for (let c = 1; c < cols; c++) {
          const x = c * step;
          const edgeX = Math.min(x / 56, (width - x) / 56, 1);
          if (edgeX <= 0.04) continue;

          const edgeMask = edgeX * edgeY;
          let mag = 0;
          let angle = 0;

          if (hasLens) {
            const dx = ptr.sx - x;
            const dy = ptr.sy - y;
            const dist = Math.hypot(dx, dy);
            if (dist < magR) {
              const u = 1 - dist / magR;
              mag = u * u * (3 - 2 * u) * ptr.energy;
              angle = Math.atan2(dy, dx);
            }
          }

          if (mag > 0.05) {
            // Subtle magnetic compass tick orienting smoothly toward cursor
            const pull = mag * 2.8;
            const drawX = x + Math.cos(angle) * pull;
            const drawY = y + Math.sin(angle) * pull;
            const halfLen = 1.8 + mag * 4.8;
            const alpha = (0.1 + mag * 0.42) * edgeMask;

            ctx.save();
            ctx.translate(drawX, drawY);
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.moveTo(-halfLen * 0.45, 0);
            ctx.lineTo(halfLen, 0);
            ctx.strokeStyle =
              mag > 0.45
                ? `rgba(247, 243, 232, ${alpha.toFixed(3)})`
                : `rgba(182, 224, 198, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9 + mag * 0.35;
            ctx.lineCap = 'round';
            ctx.stroke();

            // Whisper-tiny ivory tip dot on closest active nodes
            if (mag > 0.56) {
              ctx.beginPath();
              ctx.arc(halfLen, 0, 1.15, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(247, 243, 232, ${(alpha * 1.15).toFixed(3)})`;
              ctx.fill();
            }
            ctx.restore();
          } else if (c % 4 === 0 && r % 4 === 0) {
            // Quiet architectural registration crosshair (+) at major intersections
            const a = 0.11 * edgeMask;
            ctx.strokeStyle = `rgba(232, 229, 213, ${a.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(x - 2.5, y);
            ctx.lineTo(x + 2.5, y);
            ctx.moveTo(x, y - 2.5);
            ctx.lineTo(x, y + 2.5);
            ctx.stroke();
          } else {
            // Whisper-faint baseline micro-dot (keeps hero matte & calm at rest)
            const a = 0.075 * edgeMask;
            ctx.fillStyle = `rgba(232, 229, 213, ${a.toFixed(3)})`;
            ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
          }
        }
      }
    };

    const tick = (ts: number) => {
      if (!inView || document.hidden) {
        running = false;
        lastTs = 0;
        return;
      }

      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      const follow = 1 - Math.pow(0.0012, dt);
      const targetEnergy = ptr.active ? 1 : 0;
      const energyRate = ptr.active ? 8.5 : 4.2;

      if (ptr.active) {
        ptr.sx += (ptr.tx - ptr.sx) * follow;
        ptr.sy += (ptr.ty - ptr.sy) * follow;
      }
      ptr.energy += (targetEnergy - ptr.energy) * Math.min(1, dt * energyRate);

      draw();

      const posSettled =
        !ptr.active ||
        (Math.abs(ptr.tx - ptr.sx) < 0.25 && Math.abs(ptr.ty - ptr.sy) < 0.25);
      const energySettled = Math.abs(targetEnergy - ptr.energy) < 0.004;

      if (posSettled && energySettled) {
        if (ptr.active) {
          ptr.sx = ptr.tx;
          ptr.sy = ptr.ty;
        }
        ptr.energy = targetEnergy;
        draw();
        running = false;
        lastTs = 0;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (running || reducedMotion || !finePointer || !inView || document.hidden) return;
      running = true;
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      step = width < 768 ? 38 : 42;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || reducedMotion || !inView) return;
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (nx < -60 || nx > width + 60 || ny < -60 || ny > height + 60) {
        if (ptr.active) {
          ptr.active = false;
          wake();
        }
        return;
      }
      if (!ptr.active && ptr.energy < 0.05) {
        ptr.sx = nx;
        ptr.sy = ny;
      }
      ptr.tx = nx;
      ptr.ty = ny;
      ptr.active = true;
      wake();
    };

    const onPointerLeave = () => {
      if (!ptr.active) return;
      ptr.active = false;
      wake();
    };

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = !!entry?.isIntersecting;
        if (!inView && running) {
          cancelAnimationFrame(rafId);
          running = false;
        }
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(canvas);

    if (finePointer && !reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      if (finePointer && !reducedMotion) {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
