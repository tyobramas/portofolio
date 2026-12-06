import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Download, Menu, X } from 'lucide-react';
import { downloadCvPdf } from '../../utils/downloadCv';

interface VibeCoderTopBarProps {
  onAdminClick?: () => void;
  onNavigate?: (path: string) => void;
}

const NAV_LINKS = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'projects', label: 'Work', href: '#projects' },
  { id: 'expertise', label: 'Stack', href: '#expertise' },
  { id: 'career', label: 'Career', href: '#career' },
  { id: 'certificates', label: 'Credentials', href: '#certificates' },
];

export default function VibeCoderTopBar({ onAdminClick, onNavigate }: VibeCoderTopBarProps) {
  const clickCountRef = useRef(0);
  const progressRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Smooth scroll progress hairline + floating dock state + active section scroll-spy
  useEffect(() => {
    let ticking = false;

    const updateOnScroll = () => {
      const scrollTop = window.scrollY;
      setScrolled(scrollTop > 36);

      const el = progressRef.current;
      if (el) {
        const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const ratio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);
        el.style.transform = `scaleX(${ratio})`;
      }

      // Active section scroll-spy
      const offset = 140;
      let current = '';
      for (const link of NAV_LINKS) {
        const section = document.getElementById(link.id);
        if (section) {
          const top = section.getBoundingClientRect().top;
          if (top <= offset) {
            current = link.id;
          }
        }
      }
      setActiveSection(current);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateOnScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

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
    setMobileMenuOpen(false);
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
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'pt-2.5 sm:pt-3 px-3 sm:px-5' : 'pt-0 px-0'
      }`}
    >
      <div
        className={`relative mx-auto transition-all duration-300 ${
          scrolled
            ? 'max-w-6xl rounded-2xl sm:rounded-full border border-[#DFD8CA]/95 bg-[#FAF8F4]/92 backdrop-blur-xl shadow-[0_14px_38px_-14px_rgba(20,20,19,0.16),0_1px_2px_rgba(20,20,19,0.04)] px-4 sm:px-5'
            : 'w-full border-b border-[#E6E0D4]/85 bg-[#FAF8F4]/88 backdrop-blur-xl'
        }`}
      >
        <div
          className={`flex items-center justify-between gap-2.5 sm:gap-4 transition-all duration-300 ${
            scrolled ? 'h-[52px] sm:h-[58px]' : 'shell h-14 sm:h-[68px]'
          }`}
        >
          {/* 1. Brand Wordmark + Live Availability Dot (3x click for Admin Console) */}
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <button
              onClick={handleLogoClick}
              title="Klik 3x untuk konsol admin"
              className="flex items-center gap-1 text-left focus:outline-none group cursor-pointer shrink-0"
            >
              <span className="font-['Zentronix','Plus_Jakarta_Sans',sans-serif] text-[15px] sm:text-lg tracking-[0.14em] text-[#141413] group-hover:text-[#065F46] transition-colors uppercase">
                bramastyo<span className="text-[#A67C37]">.</span>
              </span>
            </button>

            <span className="hidden sm:inline-block h-3.5 w-px bg-[#DFD8CA]" aria-hidden="true" />

            {/* Subtle Executive Mandate Status Pill */}
            <button
              type="button"
              onClick={() => handleNavClick('#contact')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E5DEC9] bg-white/85 px-2.5 py-1 hover:border-[#065F46]/40 transition-colors cursor-pointer"
              title="Available for new enterprise projects & remote mandates"
            >
              <span className="relative flex h-1.5 w-1.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-65" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-600" />
              </span>
              <span className="font-mono text-[10px] font-semibold tracking-tight text-[#2E2D29] whitespace-nowrap">
                <span className="hidden xl:inline">Available for Projects &amp; Remote</span>
                <span className="xl:hidden">Available</span>
              </span>
            </button>
          </div>

          {/* 2. Center: Precision Scroll-Spy Pill Navigation (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5 rounded-full border border-[#E7E1D5]/90 bg-[#F3EFE6]/75 p-1"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.href)}
                  className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.02em] transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#141517] text-[#FAF8F4] shadow-[0_4px_12px_-4px_rgba(20,21,23,0.4)]'
                      : 'text-[#57544D] hover:text-[#141413] hover:bg-white/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* 3. Right: Executive Actions (CV + Start Project + Mobile Menu) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadCvPdf()}
              title="Download Curriculum Vitae (PDF)"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#DFD7C8] bg-white/85 px-3 py-1.5 text-[11px] font-semibold text-[#2E2D29] hover:border-[#A67C37] hover:bg-white transition-all cursor-pointer"
            >
              <Download size={12} className="text-[#A67C37]" />
              <span>CV</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('#contact')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141517] px-3.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-[11.5px] font-semibold tracking-[0.03em] text-[#FAF8F4] shadow-[0_8px_20px_-8px_rgba(20,21,23,0.5)] hover:bg-[#064E3B] active:scale-[0.98] transition-all cursor-pointer group shrink-0"
            >
              <span className="hidden xs:inline">Start a Project</span>
              <span className="xs:hidden">Hire Me</span>
              <ArrowUpRight
                size={13}
                className="text-[#E5C98B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              />
            </button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden flex h-8 w-8 items-center justify-center rounded-full border border-[#DFD7C8] bg-white/90 text-[#141413] hover:border-[#141413] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
            </button>
          </div>
        </div>

        {/* Subtle GPU Reading Progress Hairline */}
        <div
          className={`pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] overflow-hidden ${
            scrolled ? 'mx-5 rounded-full' : ''
          }`}
          aria-hidden="true"
        >
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#065F46] via-[#C59B50] to-[#065F46] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* Sleek Mobile Slide-Down Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-2 mx-auto max-w-6xl rounded-2xl border border-[#DFD8CA] bg-[#FAF8F4]/98 backdrop-blur-xl shadow-[0_24px_48px_-16px_rgba(20,20,19,0.22)] p-3 animate-fadeIn">
          <div className="flex items-center justify-between px-2.5 pb-2.5 mb-2 border-b border-[#EAE4D8]">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#065F46]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
              Available for Projects &amp; Remote Overseas
            </span>
          </div>

          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-1.5">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.href)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#141517] text-[#FAF8F4]'
                      : 'bg-white border border-[#ECE6DA] text-[#2E2D29] hover:border-[#C59B50]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={12} className={isActive ? 'text-[#E5C98B]' : 'text-[#A67C37]'} />
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                downloadCvPdf();
              }}
              className="flex items-center justify-between rounded-xl border border-[#ECE6DA] bg-[#F3EFE6] px-3 py-2.5 text-xs font-semibold text-[#141413] cursor-pointer"
            >
              <span>Resume PDF</span>
              <Download size={12} className="text-[#065F46]" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
