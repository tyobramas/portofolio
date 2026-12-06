import { useRef, useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';

interface TechItem {
  id: string;
  name: string;
  category: string;
  glowColor: string;
  iconUrl: string;
}

const TECH_SATELLITES: TechItem[] = [
  {
    id: 'flutter',
    name: 'Flutter',
    category: 'Mobile Apps (iOS & Android)',
    glowColor: 'rgba(2, 132, 199, 0.22)',
    iconUrl: '/images/tech/flutter.svg',
  },
  {
    id: 'react',
    name: 'React / TS',
    category: 'Modern Web Frontend',
    glowColor: 'rgba(56, 189, 248, 0.22)',
    iconUrl: '/images/tech/react.svg',
  },
  {
    id: 'laravel',
    name: 'Laravel',
    category: 'Enterprise Backend & APIs',
    glowColor: 'rgba(244, 63, 94, 0.2)',
    iconUrl: '/images/tech/laravel.svg',
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'High-Throughput Services',
    glowColor: 'rgba(34, 197, 94, 0.22)',
    iconUrl: '/images/tech/nodejs.svg',
  },
  {
    id: 'python',
    name: 'Python / AI',
    category: 'Autonomous Agents & LLMs',
    glowColor: 'rgba(180, 138, 60, 0.25)',
    iconUrl: '/images/tech/python.svg',
  },
  {
    id: 'postgres',
    name: 'PostgreSQL',
    category: 'High-Concurrency DB Architecture',
    glowColor: 'rgba(59, 130, 246, 0.22)',
    iconUrl: '/images/tech/postgresql.svg',
  },
];

interface TechOrbitAvatarProps {
  avatarUrl: string;
  ownerName: string;
  ownerSubtitle?: string;
  ownerLocation?: string;
}

export default function TechOrbitAvatar({
  avatarUrl,
  ownerName,
  ownerSubtitle,
  ownerLocation,
}: TechOrbitAvatarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const satellitesRef = useRef<(HTMLDivElement | null)[]>([]);
  const [activeTooltip, setActiveTooltip] = useState<TechItem | null>(null);
  const isHoveredRef = useRef(false);

  useEffect(() => {
    let animId = 0;
    let running = false;
    let inView = true;
    let angle = 0;

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionMq.matches;
    const mobileMq = window.matchMedia('(max-width: 639px)');
    let isMobile = mobileMq.matches;

    const renderFrame = () => {
      const rx = isMobile ? 110 : 140;
      const ry = isMobile ? 68 : 78;
      const rad = (angle * Math.PI) / 180;
      const count = TECH_SATELLITES.length;

      satellitesRef.current.forEach((el, index) => {
        if (!el) return;
        const itemAngle = rad + (index * 2 * Math.PI) / count;
        const x = Math.cos(itemAngle) * rx;
        const y = Math.sin(itemAngle) * ry;
        const depth = Math.sin(itemAngle);
        const scale = 0.88 + (depth + 1) * 0.12;
        const opacity = 0.82 + (depth + 1) * 0.09;
        const zIndex = depth > 0 ? 30 : 10;

        el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) scale(${scale})`;
        el.style.zIndex = String(zIndex);
        el.style.opacity = String(opacity);
      });
    };

    const tick = () => {
      if (!running) return;
      if (!isHoveredRef.current && !prefersReducedMotion) {
        angle = (angle + 0.25) % 360;
      }
      renderFrame();
      animId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || prefersReducedMotion || !inView || document.hidden) return;
      running = true;
      animId = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(animId);
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) stop();
      else start();
    };

    const onMobileChange = (e: MediaQueryListEvent) => {
      isMobile = e.matches;
      renderFrame();
    };

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };

    motionMq.addEventListener('change', onMotionChange);
    mobileMq.addEventListener('change', onMobileChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    let io: IntersectionObserver | null = null;
    if (containerRef.current && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(([entry]) => {
        inView = !!entry?.isIntersecting;
        if (inView) start();
        else stop();
      });
      io.observe(containerRef.current);
    }

    renderFrame();
    start();

    return () => {
      stop();
      io?.disconnect();
      motionMq.removeEventListener('change', onMotionChange);
      mobileMq.removeEventListener('change', onMobileChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[360px] sm:max-w-[390px] rounded-[28px] border border-[#E5DEC9] bg-white/95 backdrop-blur-md p-6 sm:p-8 shadow-[0_24px_60px_-28px_rgba(20,20,19,0.16),0_1px_2px_rgba(20,20,19,0.04)] flex flex-col items-center text-center overflow-visible select-none mx-auto"
    >
      {/* Subtle Top Champagne Hairline Accent */}
      <div
        className="pointer-events-none absolute top-0 left-10 right-10 h-[2px] bg-gradient-to-r from-transparent via-[#C59B50]/60 to-transparent"
        aria-hidden="true"
      />

      {/* Dossier Header Micro-Label */}
      <div className="mb-2 flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A857A]">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
        <span>Principal Profile · Active</span>
      </div>

      {/* 3D Tech Orbit Arena */}
      <div
        className="relative w-full max-w-[280px] sm:max-w-[320px] h-[220px] sm:h-[248px] flex items-center justify-center mx-auto"
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
          setActiveTooltip(null);
        }}
      >
        {/* Architectural Concentric Orbit Guide Rings */}
        <div
          className="pointer-events-none absolute w-[224px] h-[136px] sm:w-[282px] sm:h-[158px] rounded-[50%] border border-dashed border-[#DFD7C8] z-0"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute w-40 h-40 rounded-full bg-[radial-gradient(circle,rgba(197,155,80,0.16)_0%,rgba(6,95,70,0.06)_50%,transparent_72%)] blur-xl z-0"
          aria-hidden="true"
        />

        {/* 6 Orbiting Tech Stack Satellites */}
        {TECH_SATELLITES.map((tech, index) => (
          <div
            key={tech.id}
            ref={(el) => {
              satellitesRef.current[index] = el;
            }}
            onMouseEnter={() => setActiveTooltip(tech)}
            onMouseLeave={() => setActiveTooltip(null)}
            className="absolute left-1/2 top-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#E4DDD0] bg-white/95 backdrop-blur-sm flex items-center justify-center cursor-pointer transition-shadow duration-200 will-change-transform"
            style={{
              boxShadow: `0 8px 20px -6px rgba(20,20,19,0.14), 0 0 18px ${tech.glowColor}`,
            }}
            title={`${tech.name} — ${tech.category}`}
          >
            <img
              src={tech.iconUrl}
              alt={tech.name}
              className="w-5 h-5 sm:w-[24px] sm:h-[24px] object-contain pointer-events-none select-none"
              loading="eager"
              draggable={false}
            />
          </div>
        ))}

        {/* Central Portrait */}
        <div className="relative z-20">
          <div className="p-1.5 rounded-[22px] bg-gradient-to-b from-[#EDE6D6] to-[#F7F4EC] border border-[#DDD4C1] shadow-[0_14px_30px_-14px_rgba(20,20,19,0.22)]">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[16px] bg-[#FAF6EE] overflow-hidden flex items-end justify-center">
              <img
                src={avatarUrl}
                alt={ownerName}
                className="w-full h-full object-cover object-center scale-105 origin-bottom select-none pointer-events-none"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          </div>
        </div>

        {/* Floating Tooltip Pill */}
        <div
          className={`pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full border border-[#2C2D31] bg-[#141517] text-[#FAF8F4] text-[11px] font-mono font-medium shadow-[0_12px_28px_-8px_rgba(20,20,19,0.45)] whitespace-nowrap transition-all duration-200 ${
            activeTooltip
              ? 'opacity-100 scale-100 translate-y-0'
              : 'opacity-0 scale-95 translate-y-1.5'
          }`}
        >
          {activeTooltip && (
            <span className="flex items-center gap-2">
              <img
                src={activeTooltip.iconUrl}
                alt={activeTooltip.name}
                className="w-3.5 h-3.5 object-contain shrink-0"
              />
              <span className="text-[#D4AF6A] font-semibold">{activeTooltip.name}</span>
              <span className="text-white/30">·</span>
              <span className="text-white/80">{activeTooltip.category}</span>
            </span>
          )}
        </div>
      </div>

      {/* Profile Identity Footer */}
      <div className="mt-4 pt-4 border-t border-[#EFEAE0] w-full space-y-1">
        <h3 className="font-sans text-xl sm:text-2xl font-bold text-[#141413] tracking-[-0.025em]">
          {ownerName}
        </h3>

        <p className="text-xs sm:text-[13px] font-semibold text-[#065F46]">
          {ownerSubtitle || 'Senior Full-Stack · Mobile · AI Systems Engineer'}
        </p>

        <div className="pt-1 flex items-center justify-center gap-1.5 text-xs text-[#6E6A61] font-medium">
          <MapPin size={13} className="text-[#A67C37] shrink-0" />
          <span>{ownerLocation || 'Jakarta, Indonesia'} · Worldwide Remote</span>
        </div>
      </div>
    </div>
  );
}
