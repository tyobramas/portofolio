import { useEffect, useRef } from 'react';

interface PulseWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
}

interface BlueprintTrace {
  points: Array<{ x: number; y: number }>;
  side: 'left' | 'right';
}

// Deterministic PRNG so architectural circuit traces stay composed across reloads
function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * KineticSignalCanvas
 * Architectural Blueprint & Magnetic Vector Field engineered for a Senior Full-Stack & AI Hero:
 * - Calm Swiss architectural drafting grid over warm ivory canvas
 * - Spring-tracked Cursor Optical Lens: illuminates blueprint lines, reveals orthogonal
 *   system-architecture circuit traces (X-ray reveal), and rotates nearby micro-needles
 *   toward the pointer using magnetic compass physics
 * - Keyboard Acoustic Radar: 3D Mechanical Keyboard presses emit crisp concentric emerald pulses
 * - Center typography sanctuary stays ultra-legible while cursor lens glides smoothly everywhere
 * - Auto-pauses when offscreen or hidden; honors prefers-reduced-motion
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
    let step = 44;
    let traces: BlueprintTrace[] = [];

    const pointer = {
      tx: -9999,
      ty: -9999,
      sx: -9999,
      sy: -9999,
      vx: 0,
      vy: 0,
      active: false,
      energy: 0, // smooth 0..1 fade in/out for optical lens
    };

    const pulses: PulseWave[] = [];

    const buildTraces = (w: number, h: number, gridStep: number) => {
      const rand = createSeededRandom(20130526);
      const next: BlueprintTrace[] = [];
      const cols = Math.floor(w / gridStep);
      const rows = Math.floor(h / gridStep);
      if (cols < 8 || rows < 6) return next;

      const makeTrace = (side: 'left' | 'right') => {
        const startCol =
          side === 'left'
            ? 1 + Math.floor(rand() * Math.max(2, Math.floor(cols * 0.24)))
            : Math.floor(cols * 0.72) + Math.floor(rand() * Math.max(2, Math.floor(cols * 0.22)));
        const startRow = 1 + Math.floor(rand() * Math.max(2, rows - 2));

        let c = startCol;
        let r = startRow;
        const pts: Array<{ x: number; y: number }> = [{ x: c * gridStep, y: r * gridStep }];
        const segs = 3 + Math.floor(rand() * 3);

        for (let s = 0; s < segs; s++) {
          const dir = Math.floor(rand() * 3);
          const len = 1 + Math.floor(rand() * 3);
          if (dir === 0) {
            // Horizontal orthogonal run
            c += (side === 'left' ? 1 : -1) * (rand() > 0.35 ? len : -1);
          } else if (dir === 1) {
            // Vertical orthogonal run
            r += rand() > 0.5 ? len : -len;
          } else {
            // 45-degree architectural chamfer
            const d = rand() > 0.5 ? 1 : -1;
            c += side === 'left' ? 1 : -1;
            r += d;
          }
          c = Math.max(1, Math.min(cols - 1, c));
          r = Math.max(1, Math.min(rows - 1, r));
          const prev = pts[pts.length - 1];
          const nx = c * gridStep;
          const ny = r * gridStep;
          if (prev.x !== nx || prev.y !== ny) {
            pts.push({ x: nx, y: ny });
          }
        }
        if (pts.length >= 2) {
          next.push({ points: pts, side });
        }
      };

      const countPerSide = w < 768 ? 4 : 9;
      for (let i = 0; i < countPerSide; i++) {
        makeTrace('left');
        makeTrace('right');
      }
      return next;
    };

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
      step = width < 768 ? 36 : 44;
      traces = buildTraces(width, height, step);
    };

    resize();

    const spawnKeyPulse = (strength = 1) => {
      if (reducedMotion || !inView) return;
      pulses.push({
        x: width * 0.5,
        y: height * 0.56,
        radius: 34,
        maxRadius: Math.hypot(width, height) * 0.65,
        strength,
      });
      if (pulses.length > 5) pulses.shift();
    };

    const onKeyPulse = (e: Event) => {
      const custom = e as CustomEvent<{ user?: boolean }>;
      spawnKeyPulse(custom.detail?.user ? 1.0 : 0.44);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || !inView) return;
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (nx < -60 || nx > width + 60 || ny < -60 || ny > height + 60) {
        pointer.active = false;
        return;
      }
      if (!pointer.active && pointer.energy < 0.05) {
        pointer.sx = nx;
        pointer.sy = ny;
      }
      pointer.tx = nx;
      pointer.ty = ny;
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

      // Smooth spring-follow cursor position & optical lens opacity
      const lerpFactor = 1 - Math.pow(0.0009, dt);
      if (pointer.active) {
        const dx = pointer.tx - pointer.sx;
        const dy = pointer.ty - pointer.sy;
        pointer.vx = dx * 0.25;
        pointer.vy = dy * 0.25;
        pointer.sx += dx * lerpFactor;
        pointer.sy += dy * lerpFactor;
        pointer.energy += (1 - pointer.energy) * Math.min(1, dt * 8.5);
      } else {
        pointer.vx *= 0.88;
        pointer.vy *= 0.88;
        pointer.energy += (0 - pointer.energy) * Math.min(1, dt * 4.5);
      }

      // Advance acoustic precision radar pulses from keyboard
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.radius += dt * 460;
        p.strength *= Math.pow(0.22, dt);
        if (p.radius >= p.maxRadius || p.strength < 0.025) {
          pulses.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      const scrollFade = Math.max(0, 1 - scrollY / 580);
      if (scrollFade <= 0.01) return;

      const isCompact = width < 768;
      const centerX = width * 0.5;
      const centerY = height * 0.46;
      const lensRadius = isCompact ? 180 : 280;
      const lensActive = pointer.energy > 0.01;
      const parallaxY = -scrollY * 0.035;

      // 1. Subtle Warm Emerald + Champagne Optical Spotlight Aura Following Cursor
      if (lensActive && !reducedMotion) {
        const aura = ctx.createRadialGradient(
          pointer.sx,
          pointer.sy,
          6,
          pointer.sx,
          pointer.sy,
          lensRadius * 1.15
        );
        const e = pointer.energy * scrollFade;
        aura.addColorStop(0, `rgba(6, 95, 70, ${(0.072 * e).toFixed(4)})`);
        aura.addColorStop(0.42, `rgba(196, 164, 100, ${(0.048 * e).toFixed(4)})`);
        aura.addColorStop(0.75, `rgba(6, 95, 70, ${(0.016 * e).toFixed(4)})`);
        aura.addColorStop(1, 'rgba(6, 95, 70, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(
          pointer.sx - lensRadius * 1.2,
          pointer.sy - lensRadius * 1.2,
          lensRadius * 2.4,
          lensRadius * 2.4
        );
      }

      // 2. Calm Architectural Drafting Grid (Hairline Warm Stone)
      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;

      ctx.save();
      ctx.lineWidth = 0.75;
      // Vertical drafting hairlines
      for (let c = 1; c < cols; c++) {
        const x = c * step + 0.5;
        const edgeX = Math.min(x / 72, (width - x) / 72, 1);
        if (edgeX <= 0.05) continue;
        const distCursorX = lensActive ? Math.abs(x - pointer.sx) : 9999;
        const cursorBoost =
          distCursorX < lensRadius ? (1 - distCursorX / lensRadius) * pointer.energy : 0;
        const alpha = (0.055 * edgeX + cursorBoost * 0.085) * scrollFade;
        ctx.strokeStyle =
          cursorBoost > 0.25
            ? `rgba(6, 95, 70, ${alpha.toFixed(4)})`
            : `rgba(160, 150, 132, ${alpha.toFixed(4)})`;
        ctx.beginPath();
        ctx.moveTo(x, 12);
        ctx.lineTo(x, height - 12);
        ctx.stroke();
      }

      // Horizontal drafting hairlines
      for (let r = 1; r < rows; r++) {
        const y = r * step + 0.5 + parallaxY;
        const edgeY = Math.min(y / 64, (height - y) / 64, 1);
        if (edgeY <= 0.05) continue;
        const distCursorY = lensActive ? Math.abs(y - pointer.sy) : 9999;
        const cursorBoost =
          distCursorY < lensRadius ? (1 - distCursorY / lensRadius) * pointer.energy : 0;
        const alpha = (0.052 * edgeY + cursorBoost * 0.08) * scrollFade;
        ctx.strokeStyle =
          cursorBoost > 0.25
            ? `rgba(6, 95, 70, ${alpha.toFixed(4)})`
            : `rgba(160, 150, 132, ${alpha.toFixed(4)})`;
        ctx.beginPath();
        ctx.moveTo(16, y);
        ctx.lineTo(width - 16, y);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Orthogonal System-Architecture Blueprint Traces (Subtle Ambient + Crisp Spotlight Reveal)
      if (!isCompact && traces.length > 0) {
        ctx.save();
        for (let t = 0; t < traces.length; t++) {
          const tr = traces[t];
          const pts = tr.points;
          if (pts.length < 2) continue;

          // Compute closest distance from trace midpoint/vertices to cursor & pulses
          let minCursorDist = 9999;
          let maxPulseHit = 0;
          for (let k = 0; k < pts.length; k++) {
            const px = pts[k].x;
            const py = pts[k].y + parallaxY;
            if (lensActive) {
              const d = Math.hypot(px - pointer.sx, py - pointer.sy);
              if (d < minCursorDist) minCursorDist = d;
            }
            for (let pi = 0; pi < pulses.length; pi++) {
              const p = pulses[pi];
              const band = Math.abs(Math.hypot(px - p.x, py - p.y) - p.radius);
              if (band < 60) {
                const v = (1 - band / 60) * p.strength;
                if (v > maxPulseHit) maxPulseHit = v;
              }
            }
          }

          const revealCursor =
            minCursorDist < lensRadius * 1.05
              ? Math.pow(1 - minCursorDist / (lensRadius * 1.05), 1.45) * pointer.energy
              : 0;
          const energy = Math.min(1, revealCursor + maxPulseHit * 0.85);
          const baseAlpha = 0.075 * scrollFade;
          const activeAlpha = (baseAlpha + energy * 0.34) * scrollFade;

          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y + parallaxY);
          for (let k = 1; k < pts.length; k++) {
            ctx.lineTo(pts[k].x, pts[k].y + parallaxY);
          }
          ctx.strokeStyle =
            energy > 0.08
              ? `rgba(6, 95, 70, ${activeAlpha.toFixed(3)})`
              : `rgba(155, 144, 124, ${baseAlpha.toFixed(3)})`;
          ctx.lineWidth = energy > 0.15 ? 1.15 : 0.85;
          ctx.stroke();

          // Terminal hollow architectural junction nodes
          const endPt = pts[pts.length - 1];
          const startPt = pts[0];
          const drawTerminal = (tx: number, ty: number) => {
            ctx.beginPath();
            ctx.arc(tx, ty + parallaxY, energy > 0.2 ? 2.8 : 2.1, 0, Math.PI * 2);
            ctx.fillStyle = '#FAF8F4';
            ctx.fill();
            ctx.strokeStyle =
              energy > 0.08
                ? `rgba(6, 95, 70, ${Math.min(0.68, activeAlpha * 1.45).toFixed(3)})`
                : `rgba(155, 144, 124, ${(baseAlpha * 1.4).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          };
          drawTerminal(startPt.x, startPt.y);
          drawTerminal(endPt.x, endPt.y);
        }
        ctx.restore();
      }

      // 4. Precision Magnetic Vector Field at Grid Intersections (Follows Cursor!)
      const clearRx = isCompact ? width * 0.36 : Math.min(360, width * 0.28);
      const clearRy = isCompact ? height * 0.34 : height * 0.35;

      for (let r = 1; r < rows; r++) {
        const baseY = r * step + parallaxY;
        const edgeY = Math.min(baseY / 58, (height - baseY) / 58, 1);
        if (edgeY <= 0.04) continue;

        for (let c = 1; c < cols; c++) {
          const baseX = c * step;
          const edgeX = Math.min(baseX / 54, (width - baseX) / 54, 1);
          if (edgeX <= 0.04) continue;

          // Center sanctuary softness: calm when idle, softly responsive when cursor passes
          const dxC = (baseX - centerX) / clearRx;
          const dyC = (baseY - centerY) / clearRy;
          const distC = Math.hypot(dxC, dyC);
          const centerCalm = Math.max(0, Math.min(1, (distC - 0.52) / 0.6));

          // Cursor magnetic influence
          let cursorInfluence = 0;
          let angleToCursor = 0;
          if (lensActive) {
            const dxM = pointer.sx - baseX;
            const dyM = pointer.sy - baseY;
            const distM = Math.hypot(dxM, dyM);
            if (distM < lensRadius) {
              const t = 1 - distM / lensRadius;
              cursorInfluence = t * t * (3 - 2 * t) * pointer.energy;
              angleToCursor = Math.atan2(dyM, dxM);
            }
          }

          // Keyboard acoustic radar pulse influence
          let pulseInfluence = 0;
          let pulseAngle = 0;
          for (let i = 0; i < pulses.length; i++) {
            const p = pulses[i];
            const dxP = baseX - p.x;
            const dyP = baseY - p.y;
            const distP = Math.hypot(dxP, dyP);
            const band = Math.abs(distP - p.radius);
            if (band < 52) {
              const val = (1 - band / 52) * p.strength;
              if (val > pulseInfluence) {
                pulseInfluence = val;
                pulseAngle = Math.atan2(dyP, dxP);
              }
            }
          }

          // Keep center ultra-clean if neither cursor nor pulse is activating this node
          const visibility = Math.max(centerCalm, cursorInfluence * 0.72, pulseInfluence * 0.55);
          if (visibility <= 0.04) continue;

          const edgeMask = edgeX * edgeY * scrollFade;

          if (cursorInfluence > 0.06 || pulseInfluence > 0.08) {
            // Magnetic Vector Needle pointing smoothly toward cursor (or radiating on keystroke)
            const activeStrength = Math.min(1, cursorInfluence + pulseInfluence * 0.9);
            const angle =
              cursorInfluence >= pulseInfluence
                ? angleToCursor + Math.sin(time * 0.9 + c * 0.4 + r * 0.4) * 0.04
                : pulseAngle;

            // Gentle magnetic pull toward cursor
            const pull = cursorInfluence * 4.2;
            const drawX = baseX + Math.cos(angleToCursor) * pull;
            const drawY = baseY + Math.sin(angleToCursor) * pull;

            const halfLen = 2.4 + activeStrength * 6.8;
            const alpha = Math.min(0.78, (0.18 + activeStrength * 0.62) * edgeMask * (0.45 + 0.55 * visibility));

            ctx.save();
            ctx.translate(drawX, drawY);
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.moveTo(-halfLen * 0.45, 0);
            ctx.lineTo(halfLen, 0);
            ctx.strokeStyle =
              activeStrength > 0.35
                ? `rgba(6, 95, 70, ${alpha.toFixed(3)})`
                : `rgba(116, 110, 96, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.05 + activeStrength * 0.45;
            ctx.lineCap = 'round';
            ctx.stroke();

            // Tiny precision tip dot on closest magnetic needles
            if (activeStrength > 0.52) {
              ctx.beginPath();
              ctx.arc(halfLen, 0, 1.35, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(6, 95, 70, ${Math.min(0.9, alpha * 1.25).toFixed(3)})`;
              ctx.fill();
            }
            ctx.restore();
          } else if ((c % 3 === 0 && r % 3 === 0) && centerCalm > 0.35) {
            // Major architectural registration crosshair (+) at 3x3 intersections
            const a = 0.26 * edgeMask * centerCalm;
            ctx.strokeStyle = `rgba(145, 136, 120, ${a.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(baseX - 3, baseY);
            ctx.lineTo(baseX + 3, baseY);
            ctx.moveTo(baseX, baseY - 3);
            ctx.lineTo(baseX, baseY + 3);
            ctx.stroke();
          } else {
            // Subtle baseline architectural intersection dot
            const a = 0.22 * edgeMask * centerCalm;
            ctx.fillStyle = `rgba(155, 146, 130, ${a.toFixed(3)})`;
            ctx.fillRect(baseX - 0.8, baseY - 0.8, 1.6, 1.6);
          }
        }
      }

      // 5. Crisp Acoustic Pulse Ring Outlines on Keyboard Press
      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        const a = Math.min(0.24, p.strength * 0.26) * scrollFade;
        if (a <= 0.006) continue;
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(6, 95, 70, ${a.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      // 6. Whisper-Thin CAD Optical Reticle & Coordinate Micro-Readout on Cursor Lens
      if (lensActive && !isCompact && !reducedMotion) {
        const e = pointer.energy * scrollFade;
        const reticleR = 46;
        ctx.save();
        ctx.translate(pointer.sx, pointer.sy);

        // Delicate architectural dashed ring
        ctx.beginPath();
        ctx.setLineDash([3, 7]);
        ctx.arc(0, 0, reticleR, time * 0.25, time * 0.25 + Math.PI * 2);
        ctx.strokeStyle = `rgba(6, 95, 70, ${(0.16 * e).toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();
        ctx.setLineDash([]);

        // 4 tiny cardinal ticks on reticle
        ctx.strokeStyle = `rgba(6, 95, 70, ${(0.28 * e).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-reticleR - 4, 0);
        ctx.lineTo(-reticleR + 3, 0);
        ctx.moveTo(reticleR - 3, 0);
        ctx.lineTo(reticleR + 4, 0);
        ctx.moveTo(0, -reticleR - 4);
        ctx.lineTo(0, -reticleR + 3);
        ctx.moveTo(0, reticleR - 3);
        ctx.lineTo(0, reticleR + 4);
        ctx.stroke();

        // Subtle live CAD coordinate stamp offset below-right
        ctx.font = '500 9px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = `rgba(6, 95, 70, ${(0.34 * e).toFixed(3)})`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        const coordX = String(Math.max(0, Math.round(pointer.sx))).padStart(4, '0');
        const coordY = String(Math.max(0, Math.round(pointer.sy))).padStart(4, '0');
        ctx.fillText(`X:${coordX} Y:${coordY}`, reticleR * 0.72, reticleR * 0.72);
        ctx.restore();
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
