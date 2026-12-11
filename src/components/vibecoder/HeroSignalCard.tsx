import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { KEY_BY_ID } from './keyboard/keyData';

/**
 * HeroSignalCard
 * Left-flank editorial hardware instrument balancing the right-flank Hanging ID Badge:
 * - Diagonally anchors the left hero gutter on desktop XL+ so both flanks feel intentional
 * - Embedded live dark-emerald OLED mini-oscilloscope reacting in real time to 3D keyboard strokes
 * - Displays live key telemetry (`KEY: B -> PROJECTS`) with zero gimmicks or fake stats
 */
export default function HeroSignalCard() {
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);
  const pulseAmpRef = useRef(0.35);
  const [lastSignal, setLastSignal] = useState<{ char: string; label: string } | null>(null);

  useEffect(() => {
    const onKeyPulse = (e: Event) => {
      const custom = e as CustomEvent<{ id?: string; user?: boolean }>;
      const id = custom.detail?.id;
      pulseAmpRef.current = custom.detail?.user ? 1.0 : 0.62;
      if (id && KEY_BY_ID[id]) {
        const key = KEY_BY_ID[id];
        setLastSignal({
          char: key.isEnter ? '↵' : key.char,
          label: key.label,
        });
      }
    };

    window.addEventListener('bram:keypulse', onKeyPulse as EventListener);
    return () => window.removeEventListener('bram:keypulse', onKeyPulse as EventListener);
  }, []);

  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 152;
    const h = 44;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let t = 0;
    let inView = true;

    const io = new IntersectionObserver(([entry]) => {
      inView = !!entry?.isIntersecting;
    });
    io.observe(canvas);

    const draw = () => {
      rafId = requestAnimationFrame(draw);
      if (!inView || document.hidden) return;

      if (!reduced) {
        t += 0.065;
        pulseAmpRef.current = Math.max(0.22, pulseAmpRef.current * 0.945);
      }

      ctx.clearRect(0, 0, w, h);

      // Subtle center reference hairline
      ctx.strokeStyle = 'rgba(229, 201, 139, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2 + 0.5);
      ctx.lineTo(w, h / 2 + 0.5);
      ctx.stroke();

      // Harmonic live oscilloscope waveform
      const amp = pulseAmpRef.current * 14;
      ctx.strokeStyle = '#6EE7B7';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const env = Math.sin((x / w) * Math.PI);
        const y =
          h / 2 +
          (Math.sin(x * 0.095 - t * 2.1) * 0.65 + Math.cos(x * 0.19 + t * 1.4) * 0.35) *
            amp *
            env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary champagne harmonic echo
      ctx.strokeStyle = 'rgba(229, 201, 139, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const env = Math.sin((x / w) * Math.PI);
        const y =
          h / 2 +
          Math.sin(x * 0.075 - t * 1.5 + 1.1) * (amp * 0.55) * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    draw();
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, []);

  return (
    <aside
      data-tilt="4.5"
      className="hidden xl:block absolute left-[4.5%] xl:left-[6%] 2xl:left-[9.5%] top-[34%] z-20 w-[184px] -rotate-[2.2deg] will-change-transform"
      aria-label="Live keyboard signal monitor"
    >
      <div className="rounded-[18px] border border-[#D4CCB9] bg-gradient-to-br from-[#FFFFFF] via-[#FDFBF7] to-[#F2ECE0] p-3 ring-1 ring-inset ring-white/95 shadow-[0_1px_0_#EAE3D4,0_3px_0_#CFC5B2,0_24px_42px_-16px_rgba(20,20,19,0.22),0_5px_12px_rgba(20,20,19,0.06)]">
        {/* Top Hardware Header */}
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#6E6A61]">
            IO · SIGNAL
          </span>
          <span className="font-mono text-[9px] font-semibold text-[#065F46] tabular">
            {lastSignal ? `KEY [${lastSignal.char}]` : 'READY'}
          </span>
        </div>

        {/* Embedded Dark-Emerald OLED Waveform Screen */}
        <div
          data-cursor-dark="true"
          className="rounded-xl bg-[#052B21] border border-[#031B15] px-2 py-2 shadow-inner overflow-hidden"
        >
          <canvas
            ref={waveCanvasRef}
            className="w-full h-[44px] block"
            aria-hidden="true"
          />
          <div className="mt-1.5 pt-1.5 border-t border-white/10 flex items-center justify-between font-mono text-[9px] text-white/75">
            <span className="truncate text-[#E5C98B]">
              {lastSignal ? `→ ${lastSignal.label}` : 'Type B-R-A-M'}
            </span>
            <span className="text-white/40 shrink-0">60Hz</span>
          </div>
        </div>

        {/* Clean Grounded Spec Footer */}
        <div className="mt-2.5 pt-2 border-t border-[#EAE4D8] flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#161614] leading-tight">
              Jakarta · Remote
            </p>
            <p className="font-mono text-[9px] text-[#78746A] truncate">
              Web · Flutter · AI
            </p>
          </div>
          <a
            href="#projects"
            title="Jump to shipped work"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#065F46] text-[#FAF8F4] hover:bg-[#161614] transition-colors"
          >
            <ArrowUpRight size={12} />
          </a>
        </div>
      </div>
    </aside>
  );
}
