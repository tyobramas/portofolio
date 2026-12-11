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
  { id: 'career', label: 'Experience', href: '#career' },
  { id: 'certificates', label: 'Certifications', href: '#certificates' },
];

export default function VibeCoderTopBar({ onAdminClick, onNavigate }: VibeCoderTopBarProps) {
  const clickCountRef = useRef(0);
  const progressRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let ticking = false;

    const updateOnScroll = () => {
      const scrollTop = window.scrollY;
      setScrolled(scrollTop > 24);

      const el = progressRef.current;
      if (el) {
        const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const ratio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);
        el.style.transform = `scaleX(${ratio})`;
      }

      const offset = 150;
      let current = '';
      for (const link of NAV_LINKS) {
        const section = document.getElementById(link.id);
        if (section && section.getBoundingClientRect().top <= offset) {
          current = link.id;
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
        scrolled
          ? 'bg-[#FAF8F4]/95 backdrop-blur-xl border-b border-[#E4DDD0] shadow-[0_8px_24px_-14px_rgba(20,20,19,0.18)]'
          : 'bg-[#FAF8F4]/90 backdrop-blur-md border-b border-[#E6DFD2]/60'
      }`}
    >
      <div className="shell flex h-16 sm:h-[70px] items-center justify-between gap-4">
        {/* 1. Refined Editorial Wordmark (Fraunces serif, 3x click for Admin Console) */}
        <div className="flex items-center gap-3.5 shrink-0">
          <button
            onClick={handleLogoClick}
            title="Klik 3x untuk konsol admin"
            className="text-left focus:outline-none group cursor-pointer"
          >
            <span className="font-brand text-[21px] sm:text-[24px] font-semibold tracking-[-0.03em] text-[#161614] group-hover:text-[#065F46] transition-colors leading-none">
              Bramastyo<span className="text-[#065F46]">.</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('#contact')}
            className="hidden sm:inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#5B5850] hover:text-[#161614] transition-colors cursor-pointer pl-3.5 border-l border-[#E2DACB]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            <span className="hidden xl:inline">Open for new projects &amp; remote roles</span>
            <span className="xl:hidden">Available</span>
          </button>
        </div>

        {/* 2. Clean Editorial Text Navigation (Semantic <a> anchors for search crawlability & sitelinks) */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className={`relative py-1 text-[13px] font-medium transition-colors cursor-pointer ${
                  isActive ? 'text-[#161614]' : 'text-[#6B6860] hover:text-[#161614]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] rounded-full bg-[#161614] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* 3. Right Actions: Quiet Resume link + Clear Human CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => downloadCvPdf()}
            className="hidden md:inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#57544D] hover:text-[#161614] transition-colors cursor-pointer"
          >
            <Download size={13} />
            <span>Resume</span>
          </button>

          <a
            href="#contact"
            data-magnet="0.2"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#contact');
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#161614] px-4 sm:px-5 py-2 text-[12px] font-medium text-[#FAF8F4] hover:bg-[#065F46] active:scale-[0.98] transition-colors cursor-pointer group"
          >
            <span>Get in touch</span>
            <ArrowUpRight
              size={14}
              className="opacity-75 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-[#DFD8CA] bg-white/90 text-[#161614] hover:border-[#161614] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {/* Subtle Scroll Progress Line */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] overflow-hidden" aria-hidden="true">
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-[#065F46]/70 will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Clean Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E6DFD2] bg-[#FAF8F4] px-4 py-4 shadow-[0_20px_40px_-18px_rgba(20,20,19,0.18)] animate-fadeIn">
          <div className="shell px-0 space-y-1">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.href)}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  activeSection === item.id
                    ? 'bg-[#EFEAE0] text-[#161614]'
                    : 'text-[#4A4944] hover:bg-[#F3EFE6]'
                }`}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={14} className="text-[#8A857A]" />
              </button>
            ))}

            <div className="pt-2 mt-2 border-t border-[#EAE4D8] flex items-center justify-between px-3.5">
              <span className="inline-flex items-center gap-2 text-xs text-[#5B5850]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Open for projects &amp; remote
              </span>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  downloadCvPdf();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] cursor-pointer"
              >
                <Download size={13} />
                <span>Download CV</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
