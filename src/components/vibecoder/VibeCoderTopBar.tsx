import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface VibeCoderTopBarProps {
  onAdminClick?: () => void;
  onNavigate?: (path: string) => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#projects' },
  { label: 'Stack', href: '#expertise' },
  { label: 'Career', href: '#career' },
  { label: 'Credentials', href: '#certificates' },
];

export default function VibeCoderTopBar({ onAdminClick, onNavigate }: VibeCoderTopBarProps) {
  const clickCountRef = useRef(0);
  const progressRef = useRef<HTMLDivElement>(null);

  // Smooth GPU-composited reading progress hairline (zero React re-renders)
  useEffect(() => {
    let ticking = false;
    const updateProgress = () => {
      const el = progressRef.current;
      if (el) {
        const scrollTop = window.scrollY;
        const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const ratio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);
        el.style.transform = `scaleX(${ratio})`;
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateProgress();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogoClick = () => {
    clickCountRef.current += 1;
    if (clickCountRef.current >= 3) {
      if (onAdminClick) onAdminClick();
      clickCountRef.current = 0;
      return;
    }
    setTimeout(() => {
      clickCountRef.current = 0;
    }, 1000);
  };

  const handleNavClick = (href: string, isRoute?: boolean) => {
    if (isRoute && onNavigate) {
      onNavigate(href);
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#E6E0D4]/90 bg-[#FAF8F4]/88 backdrop-blur-xl transition-colors">
      <div className="shell flex h-14 sm:h-[66px] items-center justify-between gap-3">
        {/* 1. Signature Brand Wordmark (Click 3x for Admin Console) */}
        <button
          onClick={handleLogoClick}
          title="Klik 3x untuk konsol admin"
          className="flex items-center gap-1 text-left focus:outline-none group cursor-pointer shrink-0"
        >
          <span className="font-['Zentronix','Plus_Jakarta_Sans',sans-serif] text-base sm:text-xl tracking-[0.14em] text-[#141413] group-hover:text-[#065F46] transition-colors uppercase">
            bramastyo<span className="text-[#A67C37]">.</span>
          </span>
        </button>

        {/* 2. Center: Subtle Editorial Nav + Live Availability Pill */}
        <div className="flex items-center gap-4 xl:gap-6">
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5">
            {NAV_LINKS.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => handleNavClick(item.href)}
                className="text-[12px] font-medium tracking-[0.02em] text-[#57544D] hover:text-[#141413] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="hidden lg:block h-3.5 w-px bg-[#DFD8CA]" aria-hidden="true" />

          {/* Live Executive Availability Pill */}
          <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-full border border-[#E2DBD0] bg-white/85 shadow-[0_1px_2px_rgba(20,20,19,0.04)] whitespace-nowrap shrink-0">
            <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-emerald-600" />
            </span>

            <span className="hidden xl:inline-flex items-center font-mono text-[10.5px] font-medium text-[#2E2D29] tracking-tight select-none">
              available for project &amp; remote overseas
              <span className="terminal-cursor w-[5px] h-[10px] ml-1.5 bg-[#065F46]/80 align-middle" />
            </span>

            <span className="hidden sm:inline-flex xl:hidden items-center font-mono text-[10.5px] font-medium text-[#2E2D29] tracking-tight select-none">
              available for remote
              <span className="terminal-cursor w-[5px] h-[10px] ml-1 bg-[#065F46]/80 align-middle" />
            </span>

            <span className="inline-flex sm:hidden items-center font-mono text-[10px] font-medium text-[#2E2D29] tracking-tight select-none">
              available remote
              <span className="terminal-cursor w-[4px] h-[9px] ml-1 bg-[#065F46]/80 align-middle" />
            </span>
          </div>
        </div>

        {/* 3. Prestige Obsidian CTA */}
        <div className="flex items-center shrink-0">
          <button
            onClick={() => handleNavClick('#contact')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141517] px-3.5 sm:px-5 py-1.5 sm:py-2 text-[11px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#FAF8F4] shadow-[0_6px_18px_-6px_rgba(20,21,23,0.45)] hover:bg-[#064E3B] active:scale-[0.98] transition-all cursor-pointer group shrink-0"
          >
            <span className="hidden xs:inline">Inquire</span>
            <span className="xs:hidden">Talk</span>
            <ArrowUpRight size={13} className="text-[#D4AF6A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Subtle Scroll Progress Hairline */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-transparent overflow-hidden" aria-hidden="true">
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#065F46] via-[#C59B50] to-[#065F46] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </header>
  );
}
