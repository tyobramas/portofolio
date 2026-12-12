import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import VibeCoderKeyboard from './VibeCoderKeyboard';
import HangingIdBadge from './HangingIdBadge';
import ArchitectureScene from './architecture/ArchitectureScene';
import type { Project, SystemConfig } from '../../types';
import type { KeyItem } from './keyboard/keyData';

interface VibeCoderHeroProps {
  config: SystemConfig;
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

function useIsDesktopHero() {
  const query = '(min-width: 1200px)';
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

/**
 * VibeCoderHero
 * Deep forest-green technical editorial hero using single-instance intrinsic CSS Grid areas:
 * - Desktop (≥1200px): 31% Architecture | 49% Copy + 3D Keyboard | 20% Hanging ID Card
 * - Tablet & Mobile (<1200px): Copy -> [56% Architecture | 44% Hanging ID Card] -> 3D Keyboard
 * Zero duplicated WebGL contexts, zero duplicated rAF loops, zero display:none hiding of architecture.
 */
export default function VibeCoderHero({ config }: VibeCoderHeroProps) {
  const [hoveredKey, setHoveredKey] = useState<KeyItem | null>(null);
  const isDesktop = useIsDesktopHero();
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const email = config.ownerEmail || 'bramastyodevops@gmail.com';
  const avatarUrl = config.ownerAvatar || '/images/profile-hud.webp';

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    pointerTargetRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    };
  }, []);

  const handlePointerLeave = useCallback(() => {
    pointerTargetRef.current = { x: 0, y: 0 };
  }, []);

  const handleSeeWorkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById('projects');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="home"
      data-cursor-dark="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        background:
          'linear-gradient(180deg, var(--hero-background) 0%, #053A28 65%, var(--hero-background-deep) 100%)',
      }}
      className="relative w-full overflow-x-clip text-[var(--hero-text-primary)]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-[var(--hero-gutter)] pt-4 pb-10 sm:pt-6 sm:pb-12 min-[1200px]:pt-2 min-[1200px]:pb-14">
        <div className="hero-composition-grid">
          {/* 1. LEFT (Desktop 31%) / MIDDLE-LEFT (Mobile 56%): Animated Isometric Architecture */}
          <div className="hero-area-arch">
            <div className="w-full max-w-[360px] min-[1200px]:max-w-[440px]">
              <ArchitectureScene pointerTargetRef={pointerTargetRef} />
            </div>
          </div>

          {/* 2. CENTER TOP (Desktop 49%) / TOP (Mobile): Headline, Description & Primary CTA */}
          <div className="hero-area-copy">
            <div className="w-full max-w-[620px]">
              <h1
                style={{ fontFamily: 'var(--hero-font-display)' }}
                className="text-[clamp(2.15rem,8vw,3.95rem)] min-[1200px]:text-[clamp(2.85rem,4.05vw,3.95rem)] font-bold tracking-[-0.036em] leading-[1.03] text-[var(--hero-text-primary)]"
              >
                <span className="block">From interface</span>
                <span className="block">to infrastructure.</span>
              </h1>

              <p
                style={{ fontFamily: 'var(--hero-font-sans)' }}
                className="mt-3.5 min-[1200px]:mt-4 text-[clamp(0.94rem,3.4vw,1.15rem)] min-[1200px]:text-[clamp(0.98rem,1.2vw,1.16rem)] font-normal leading-relaxed text-[var(--hero-text-secondary)]"
              >
                Full-stack web, Flutter and AI development since 2013.
              </p>

              <div className="mt-5 min-[1200px]:mt-6">
                <a
                  href="#projects"
                  data-magnet="0.18"
                  onClick={handleSeeWorkClick}
                  style={{ fontFamily: 'var(--hero-font-sans)' }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F7F3E8] px-5 sm:px-6 py-2.5 sm:py-3 text-[13.5px] sm:text-[14px] font-semibold tracking-[-0.01em] text-[#171A17] hover:bg-white active:scale-[0.98] transition-colors cursor-pointer group"
                >
                  <span>See my work</span>
                  <ArrowUpRight
                    size={15}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* 3. CENTER BOTTOM (Desktop 49%) / BOTTOM (Mobile): Interactive 3D Keyboard */}
          <div className="hero-area-kb">
            <div className="w-full max-w-[630px] mx-auto min-[1200px]:mx-0">
              <VibeCoderKeyboard onHoverKey={setHoveredKey} />
              <p
                style={{ fontFamily: 'var(--hero-font-mono)' }}
                className="mt-0.5 min-h-[20px] flex items-center justify-center min-[1200px]:justify-start text-center min-[1200px]:text-left text-[10.5px] sm:text-[11px] tracking-[0.01em] px-2"
              >
                {hoveredKey ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#F7F3E8]">
                    <span className="rounded border border-[#E8E5D5]/30 bg-[#128653]/35 px-1.5 py-0.5 text-[10px]">
                      {hoveredKey.isEnter ? '↵ ENTER' : hoveredKey.char}
                    </span>
                    <span className="text-[#E4E8DD]">→ {hoveredKey.label}</span>
                  </span>
                ) : (
                  <span className="text-[#E4E8DD]/55">
                    {isDesktop
                      ? 'Click any key or press your keyboard to jump to a section'
                      : 'Tap any key to jump to a section'}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* 4. RIGHT (Desktop 20%) / MIDDLE-RIGHT (Mobile 44%): Hanging Lanyard ID Card */}
          <div className="hero-area-badge">
            {isDesktop ? (
              <div className="-mt-[185px] 2xl:-mt-[175px] flex justify-center w-full">
                <HangingIdBadge avatarUrl={avatarUrl} email={email} />
              </div>
            ) : (
              <div
                className="relative w-full flex justify-center overflow-hidden pb-4 -mb-4"
                style={{
                  maskImage: 'linear-gradient(to bottom, transparent 0%, black 14%, black 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, black 14%, black 100%)',
                }}
              >
                <div className="-mt-[138px] sm:-mt-[130px] w-full flex justify-center">
                  <HangingIdBadge avatarUrl={avatarUrl} email={email} compact />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
