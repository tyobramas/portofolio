import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Project } from '../../types';

interface HeroShowcaseDeckProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

/**
 * HeroShowcaseDeck
 * Precision 3D Magnetic Case-Study Window on the left flank of the Hero (Desktop XL+):
 * - Replaces the masking-tape Polaroid stack with a machined architectural showcase frame
 * - Real-time spring-damped 3D perspective tilt + cursor-tracking specular glass glare
 * - Subtle geometric deck depth behind the active window with tactile prev/next & dot switching
 * - Clicking the active window opens the full project case study modal
 */
export default function HeroShowcaseDeck({
  projects,
  onSelectProject,
}: HeroShowcaseDeckProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  const cardWrapRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const borderGlowRef = useRef<HTMLDivElement>(null);

  const tiltRef = useRef({
    curRx: 1.5,
    curRy: 4.5,
    targetRx: 1.5,
    targetRy: 4.5,
    curGx: 24,
    curGy: 18,
    targetGx: 24,
    targetGy: 18,
    curGlow: 0,
    targetGlow: 0,
    rafId: 0,
    running: false,
  });

  // Select 3 real flagship projects with screenshots (100% data-driven)
  const featured = useMemo(() => {
    const withImage = projects.filter((p) => Boolean(p.image));
    const preferredIds = ['proj-dbram', 'proj-016', 'proj-012'];
    const picked: Project[] = [];
    for (const id of preferredIds) {
      const found = withImage.find((p) => p.id === id);
      if (found) picked.push(found);
    }
    for (const p of withImage) {
      if (picked.length >= 3) break;
      if (!picked.some((x) => x.id === p.id)) picked.push(p);
    }
    return picked.slice(0, 3);
  }, [projects]);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const s = tiltRef.current;

    const apply = () => {
      if (cardWrapRef.current) {
        cardWrapRef.current.style.transform = `perspective(920px) rotateX(${s.curRx.toFixed(2)}deg) rotateY(${s.curRy.toFixed(2)}deg) translate3d(0, ${(-s.curGlow * 4).toFixed(2)}px, 0)`;
      }
      if (glareRef.current) {
        glareRef.current.style.opacity = (0.28 + s.curGlow * 0.65).toFixed(3);
        glareRef.current.style.background = `radial-gradient(240px circle at ${s.curGx.toFixed(1)}% ${s.curGy.toFixed(1)}%, rgba(255,255,255,0.62) 0%, rgba(229,201,139,0.16) 36%, rgba(6,95,70,0.06) 62%, transparent 82%)`;
      }
      if (borderGlowRef.current) {
        borderGlowRef.current.style.opacity = (s.curGlow * 0.95).toFixed(3);
        borderGlowRef.current.style.background = `radial-gradient(190px circle at ${s.curGx.toFixed(1)}% ${s.curGy.toFixed(1)}%, rgba(6,95,70,0.48), rgba(229,201,139,0.22) 45%, transparent 72%)`;
      }
    };

    // Apply initial poised resting angle toward center keyboard
    apply();

    const tick = () => {
      const ease = 0.14;
      s.curRx += (s.targetRx - s.curRx) * ease;
      s.curRy += (s.targetRy - s.curRy) * ease;
      s.curGx += (s.targetGx - s.curGx) * 0.18;
      s.curGy += (s.targetGy - s.curGy) * 0.18;
      s.curGlow += (s.targetGlow - s.curGlow) * 0.14;

      apply();

      const settled =
        Math.abs(s.targetRx - s.curRx) < 0.02 &&
        Math.abs(s.targetRy - s.curRy) < 0.02 &&
        Math.abs(s.targetGx - s.curGx) < 0.08 &&
        Math.abs(s.targetGy - s.curGy) < 0.08 &&
        Math.abs(s.targetGlow - s.curGlow) < 0.006;

      if (settled) {
        s.curRx = s.targetRx;
        s.curRy = s.targetRy;
        s.curGx = s.targetGx;
        s.curGy = s.targetGy;
        s.curGlow = s.targetGlow;
        apply();
        s.running = false;
        return;
      }

      s.rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (s.running) return;
      s.running = true;
      s.rafId = requestAnimationFrame(tick);
    };

    // Expose wake via ref closure
    wakeFnRef.current = wake;

    return () => {
      cancelAnimationFrame(s.rafId);
      s.running = false;
    };
  }, []);

  const wakeFnRef = useRef<() => void>(() => {});

  if (featured.length === 0) return null;

  const total = featured.length;
  const activeProj = featured[activeIdx % total];
  const shortTitle = activeProj.title.split('—')[0].trim();
  const metricLabel =
    activeProj.metrics?.[0]?.value || activeProj.category || 'Production System';
  const subCaption =
    activeProj.metrics?.[0]?.label || activeProj.category || 'Shipped Product';

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width; // 0..1
    const py = (e.clientY - rect.top) / rect.height; // 0..1
    const nx = (px - 0.5) * 2; // -1..1
    const ny = (py - 0.5) * 2; // -1..1

    const s = tiltRef.current;
    s.targetRy = nx * 9.5;
    s.targetRx = -ny * 8.5;
    s.targetGx = px * 100;
    s.targetGy = py * 100;
    s.targetGlow = 1;
    wakeFnRef.current();
  };

  const handlePointerEnter = () => {
    setHovered(true);
    tiltRef.current.targetGlow = 1;
    wakeFnRef.current();
  };

  const handlePointerLeave = () => {
    setHovered(false);
    const s = tiltRef.current;
    // Rest poised slightly toward center keyboard
    s.targetRx = 1.5;
    s.targetRy = 4.5;
    s.targetGx = 24;
    s.targetGy = 18;
    s.targetGlow = 0;
    wakeFnRef.current();
  };

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev - 1 + total) % total);
  };

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev + 1) % total);
  };

  return (
    <aside
      className="hidden xl:block absolute left-[3%] xl:left-[3.2%] 2xl:left-[7.5%] top-[20%] z-20 select-none"
      aria-label="Featured shipped software showcase"
    >
      <div
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        className="relative w-[214px] 2xl:w-[228px]"
      >
        {/* Clean Geometric Architectural Depth Plates (Zero Scrapbook Tilt) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 -bottom-[14px] h-16 rounded-[13px] border border-[#E2DACB] bg-[#EFE9DC]/85 shadow-[0_10px_22px_-12px_rgba(20,20,19,0.16)] transition-transform duration-500 ease-out"
          style={{
            transform: hovered ? 'translate3d(0, 4px, 0) scale(0.92)' : 'translate3d(0, 0, 0) scale(0.92)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1.5 -bottom-[7px] h-20 rounded-[13px] border border-[#DDD4C3] bg-[#F7F3EA]/95 shadow-[0_12px_24px_-12px_rgba(20,20,19,0.2)] transition-transform duration-500 ease-out"
          style={{
            transform: hovered ? 'translate3d(0, 2px, 0) scale(0.96)' : 'translate3d(0, 0, 0) scale(0.96)',
          }}
        />

        {/* 3D Magnetic Perspective Chassis */}
        <div
          ref={cardWrapRef}
          className="relative rounded-[14px] p-[1px] will-change-transform"
        >
          {/* Cursor-Tracking Emerald/Champagne Rim Highlight */}
          <div
            ref={borderGlowRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[14px] opacity-0 transition-opacity duration-300"
          />

          {/* Main Machined Studio Window */}
          <div className="relative rounded-[13px] border border-[#D8CFC0] bg-gradient-to-b from-[#FFFFFF] via-[#FDFBF7] to-[#F4EFE4] ring-1 ring-inset ring-white/95 shadow-[0_1px_0_#EAE3D4,0_22px_40px_-16px_rgba(20,20,19,0.24),0_4px_12px_rgba(20,20,19,0.06)] overflow-hidden">
            {/* Dynamic Cursor-Following Specular Glass Reflection */}
            <div
              ref={glareRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 mix-blend-soft-light"
            />

            {/* Precision Micro Window Top Bar */}
            <div className="relative z-10 flex items-center justify-between px-3 py-2 border-b border-[#EAE3D5] bg-[#FAF7F1]/90">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="relative flex h-1.5 w-1.5 shrink-0">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[#065F46]/45 animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#065F46]" />
                </span>
                <span className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-[#065F46]">
                  Shipped
                </span>
              </div>

              {total > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous flagship project"
                    className="flex h-4 w-4 items-center justify-center rounded border border-transparent text-[#787368] hover:border-[#DED6C6] hover:bg-white hover:text-[#161614] transition-colors cursor-pointer"
                  >
                    <ChevronLeft size={10} />
                  </button>
                  <span className="font-mono text-[9px] tabular-nums text-[#6E695E] px-0.5">
                    0{activeIdx + 1}/0{total}
                  </span>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next flagship project"
                    className="flex h-4 w-4 items-center justify-center rounded border border-transparent text-[#787368] hover:border-[#DED6C6] hover:bg-white hover:text-[#161614] transition-colors cursor-pointer"
                  >
                    <ChevronRight size={10} />
                  </button>
                </div>
              )}
            </div>

            {/* Interactive Case-Study Body */}
            <button
              type="button"
              onClick={() => onSelectProject(activeProj)}
              className="group relative z-10 block w-full text-left p-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#065F46] cursor-pointer"
              title={`Inspect ${shortTitle} case study`}
            >
              {/* Crisp Dark-Bezel Product Viewport */}
              <div className="relative w-full aspect-[16/10.5] rounded-[8px] border border-[#DDD5C6] bg-[#141816] overflow-hidden shadow-[inset_0_1px_3px_rgba(0,0,0,0.35)]">
                {activeProj.image && (
                  <img
                    key={activeProj.id}
                    src={activeProj.image}
                    alt={activeProj.title}
                    width={206}
                    height={135}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.045]"
                  />
                )}
                {/* Subtle Editorial Bottom Scrim + Live Metric Tag */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0D110F]/75 via-[#0D110F]/25 to-transparent"
                />
                <span className="pointer-events-none absolute bottom-1.5 left-2 inline-flex items-center rounded-[4px] border border-white/15 bg-[#111513]/75 backdrop-blur-sm px-1.5 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.1em] text-[#EFECE4] max-w-[85%] truncate">
                  {metricLabel}
                </span>
              </div>

              {/* Editorial Footer */}
              <div className="mt-2.5 px-0.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-brand text-[15px] font-semibold tracking-[-0.015em] text-[#161614] leading-tight truncate group-hover:text-[#065F46] transition-colors">
                    {shortTitle}
                  </p>
                  <p className="font-sans text-[10.5px] text-[#746F65] truncate mt-0.5">
                    {subCaption}
                  </p>
                </div>

                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#DFD7C8] bg-[#FAF8F4] text-[#065F46] shadow-[0_1px_2px_rgba(20,20,19,0.06)] group-hover:border-[#065F46] group-hover:bg-[#065F46] group-hover:text-[#FAF8F4] group-hover:scale-105 transition-all">
                  <ArrowUpRight size={12} />
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Minimalist Architectural Index Rail Below Deck */}
        {total > 1 && (
          <div className="mt-5 flex items-center justify-center gap-1.5">
            {featured.map((proj, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Show ${proj.title}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'w-6 bg-[#065F46]'
                      : 'w-1.5 bg-[#D4CCBC] hover:bg-[#9D9587]'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
