import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import VibeCoderKeyboard from './VibeCoderKeyboard';
import HangingIdBadge from './HangingIdBadge';
import ArchitectureCanvas3D from './architecture/ArchitectureCanvas3D';
import HeroAmbientBlueprint from './HeroAmbientBlueprint';
import type { Project, SystemConfig } from '../../types';
import type { KeyItem } from './keyboard/keyData';

interface VibeCoderHeroProps {
  config: SystemConfig;
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onNavigate?: (path: string) => void;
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
 * - Shared outer shell (.hero-shell) aligned with navbar (~4.5% symmetrical wide margins)
 * - Desktop (≥1200px): 32% Real-Time Three.js Architecture | 48% Copy + 3D Keyboard | 20% Hanging ID Card
 * - Tablet & Mobile (<1200px): Copy -> [57% Architecture | 43% Hanging ID Card] -> 3D Keyboard
 * - Zero cursor-follow or magnetic mouse effects; calm, self-sustaining 14s architectural loop.
 */
export default function VibeCoderHero({ config, onNavigate }: VibeCoderHeroProps) {
  const [hoveredKey, setHoveredKey] = useState<KeyItem | null>(null);
  const isDesktop = useIsDesktopHero();

  const email = config.ownerEmail || 'bramastyodevops@gmail.com';
  const avatarUrl = config.ownerAvatar || '/images/profile-hud.webp';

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
      style={{
        background:
          'linear-gradient(180deg, var(--hero-background) 0%, #053A28 65%, var(--hero-background-deep) 100%)',
      }}
      className="relative w-full overflow-x-clip text-[var(--hero-text-primary)]"
    >
      {/* Soft Studio Spotlight + Magnetic Blueprint Micro-Grid (Desktop Fine Pointer) */}
      <HeroAmbientBlueprint />

      <div className="hero-shell relative z-10 pt-[76px] pb-10 sm:pt-[86px] sm:pb-12 min-[1200px]:pt-[76px] min-[1200px]:pb-14">
        <div className="hero-composition-grid">
          {/* 1. LEFT (Desktop 32%) / MIDDLE-LEFT (Mobile 57%): Three.js 3D Isometric Architecture */}
          <div className="hero-area-arch">
            <div className="w-full max-w-[380px] min-[1200px]:max-w-[560px] 2xl:max-w-[600px] min-[1200px]:translate-y-2">
              <ArchitectureCanvas3D />
            </div>
          </div>

          {/* 2. CENTER TOP (Desktop 48%) / TOP (Mobile): Headline, Description & Primary CTA */}
          <div className="hero-area-copy">
            <div className="w-full max-w-[590px] 2xl:max-w-[640px] min-[1200px]:mx-auto">
              <h1
                style={{ fontFamily: 'var(--hero-font-display)' }}
                className="text-[clamp(2.15rem,8vw,3.95rem)] min-[1200px]:text-[clamp(3rem,4.2vw,4.3rem)] font-bold tracking-[-0.036em] leading-[1.03] text-[var(--hero-text-primary)]"
              >
                <span className="block">From interface</span>
                <span className="block">to infrastructure.</span>
              </h1>

              <p
                style={{ fontFamily: 'var(--hero-font-sans)' }}
                className="mt-3.5 min-[1200px]:mt-4 text-[clamp(0.94rem,3.4vw,1.15rem)] min-[1200px]:text-[clamp(1.02rem,1.22vw,1.2rem)] font-normal leading-relaxed text-[var(--hero-text-secondary)]"
              >
                Full-stack web, Flutter and AI development since 2013.
              </p>

              <div className="mt-5 min-[1200px]:mt-6">
                <a
                  href="#projects"
                  onClick={handleSeeWorkClick}
                  style={{ fontFamily: 'var(--hero-font-sans)' }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F7F3E8] px-5 sm:px-6 py-2.5 sm:py-3 text-[13.5px] sm:text-[14.5px] font-semibold tracking-[-0.01em] text-[#171A17] hover:bg-white active:scale-[0.98] transition-colors cursor-pointer group"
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

          {/* 3. CENTER BOTTOM (Desktop 48%) / BOTTOM (Mobile): Interactive 3D Keyboard */}
          <div className="hero-area-kb">
            <div className="w-full max-w-[590px] 2xl:max-w-[640px] mx-auto">
              <div className="min-[1200px]:-ml-[50px] 2xl:-ml-[58px]">
                <VibeCoderKeyboard onHoverKey={setHoveredKey} onNavigate={onNavigate} />
              </div>
              <p
                style={{ fontFamily: 'var(--hero-font-mono)' }}
                className="mt-0.5 min-h-[20px] flex items-center justify-center min-[1200px]:justify-start text-center min-[1200px]:text-left text-[10.5px] sm:text-[11px] tracking-[0.01em] px-2 min-[1200px]:px-0"
              >
                {hoveredKey ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#F7F3E8]">
                    <span className="rounded border border-[#E8E5D5]/30 bg-[#128653]/35 px-1.5 py-0.5 text-[10px]">
                      {hoveredKey.isEnter ? '↵ ENTER' : hoveredKey.char}
                    </span>
                    <span className="text-[#E4E8DD]">
                      → {hoveredKey.label}
                      {hoveredKey.route ? ' ↗' : ''}
                    </span>
                  </span>
                ) : (
                  <span className="lg:hidden text-[#E4E8DD]/60">
                    Yes, the keyboard works. Tap a key.
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* 4. RIGHT (Desktop 20%) / MIDDLE-RIGHT (Mobile 43%): Procedural Woven Lanyard & ID Card */}
          <div className="hero-area-badge">
            {isDesktop ? (
              <div className="-mt-[138px] xl:-mt-[132px] 2xl:-mt-[126px] flex justify-end w-full">
                <HangingIdBadge avatarUrl={avatarUrl} email={email} />
              </div>
            ) : (
              <div
                className="relative w-full flex justify-center overflow-hidden pb-4 -mb-4"
                style={{
                  maskImage: 'linear-gradient(to bottom, transparent 0%, black 16%, black 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, black 16%, black 100%)',
                }}
              >
                <div className="-mt-[96px] sm:-mt-[88px] w-full flex justify-center">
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
