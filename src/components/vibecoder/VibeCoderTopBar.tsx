import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, FileText, Menu, Sparkles, X } from 'lucide-react';
import { CV_FILES, downloadCvPdf, type CvVariant } from '../../utils/downloadCv';

interface VibeCoderTopBarProps {
  onAdminClick?: () => void;
  onNavigate?: (path: string) => void;
}

const NAV_LINKS: Array<{ id: string; label: string; href: string; isRoute?: boolean }> = [
  { id: 'projects', label: 'Work', href: '#projects' },
  { id: 'studio', label: 'Studio', href: '/studio', isRoute: true },
  { id: 'career', label: 'Experience', href: '#career' },
  { id: 'expertise', label: 'Stack', href: '#expertise' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'certificates', label: 'Certifications', href: '#certificates' },
];

export default function VibeCoderTopBar({ onAdminClick, onNavigate }: VibeCoderTopBarProps) {
  const clickCountRef = useRef(0);
  const progressRef = useRef<HTMLDivElement>(null);
  const resumeMenuRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resumeMenuOpen, setResumeMenuOpen] = useState(false);

  useEffect(() => {
    if (!resumeMenuOpen) return;
    const onOutsideClick = (e: MouseEvent) => {
      if (resumeMenuRef.current && !resumeMenuRef.current.contains(e.target as Node)) {
        setResumeMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setResumeMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutsideClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [resumeMenuOpen]);

  const handleResumeSelect = (variant: CvVariant) => {
    setResumeMenuOpen(false);
    setMobileMenuOpen(false);
    downloadCvPdf(variant);
  };

  useEffect(() => {
    let ticking = false;

    const updateOnScroll = () => {
      const scrollTop = window.scrollY;
      setScrolled(scrollTop > 18);

      const heroEl = document.getElementById('home');
      if (heroEl) {
        const heroRect = heroEl.getBoundingClientRect();
        setOverHero(heroRect.bottom > 68);
      } else {
        setOverHero(scrollTop < 480);
      }

      const el = progressRef.current;
      if (el) {
        const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const ratio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);
        el.style.transform = `scaleX(${ratio})`;
      }

      const offset = 150;
      let current = '';
      for (const link of NAV_LINKS) {
        if (link.isRoute) continue;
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
    window.addEventListener('resize', onScroll, { passive: true });
    updateOnScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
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
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        overHero
          ? scrolled || mobileMenuOpen
            ? 'bg-[#063D2B]/90 backdrop-blur-md border-b border-[#E8E5D5]/10 shadow-[0_10px_28px_-16px_rgba(0,0,0,0.4)]'
            : 'bg-transparent border-b border-transparent'
          : 'bg-[#FAF8F4]/95 backdrop-blur-xl border-b border-[#E4DDD0] shadow-[0_8px_24px_-14px_rgba(20,20,19,0.14)]'
      }`}
    >
      <div className="hero-shell flex h-16 sm:h-[72px] items-center justify-between gap-2 min-[380px]:gap-4 max-[379px]:px-3.5">
        {/* 1. Crisp Wordmark (3x click for Admin Console) */}
        <button
          type="button"
          onClick={handleLogoClick}
          title="Klik 3x untuk konsol admin"
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF812D] rounded-sm group cursor-pointer shrink-0"
        >
          <span
            style={{ fontFamily: 'var(--hero-font-display)' }}
            className={`text-[18.5px] min-[360px]:text-[21px] sm:text-[23px] font-bold tracking-[-0.03em] transition-colors leading-none ${
              overHero ? 'text-[#F7F3E8]' : 'text-[#161614]'
            }`}
          >
            Bramastyo
            <span className={overHero ? 'text-[#24A86B]' : 'text-[#065F46]'}>.</span>
          </span>
        </button>

        {/* 2. Adaptive Center Slot: Human keyboard hint over Hero -> Full nav links once scrolled past Hero */}
        <div className="hidden lg:grid place-items-center">
          {/* Over-Hero understated human hint */}
          <p
            aria-hidden={!overHero}
            style={{ fontFamily: 'var(--hero-font-sans)' }}
            className={`col-start-1 row-start-1 text-[13px] tracking-[-0.005em] whitespace-nowrap transition-[opacity,transform] duration-300 select-none ${
              overHero
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 -translate-y-1 pointer-events-none'
            }`}
          >
            <span className="text-[#E4E8DD]/75">Yes, the keyboard works.</span>{' '}
            <span className="font-medium text-[#F7F3E8]">Try a key.</span>
          </p>

          {/* Scrolled Sticky Navigation Links (revealed cleanly once 3D keyboard leaves viewport) */}
          <nav
            aria-label="Primary navigation"
            className={`col-start-1 row-start-1 flex items-center gap-7 xl:gap-8 transition-[opacity,transform] duration-300 ${
              overHero
                ? 'opacity-0 translate-y-1 pointer-events-none'
                : 'opacity-100 translate-y-0 pointer-events-auto'
            }`}
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  tabIndex={overHero ? -1 : 0}
                  onClick={(e) => {
                    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    handleNavClick(item.href, item.isRoute);
                  }}
                  style={{ fontFamily: 'var(--hero-font-sans)' }}
                  className={`relative py-1 text-[13.5px] font-medium tracking-[-0.005em] transition-colors cursor-pointer ${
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
        </div>

        {/* 3. Right Actions: Resume Selector + Get in touch + Mobile Toggle */}
        <div className="flex items-center gap-2 min-[380px]:gap-3.5 sm:gap-6 lg:gap-7 shrink-0">
          <div ref={resumeMenuRef} className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setResumeMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={resumeMenuOpen}
              style={{ fontFamily: 'var(--hero-font-sans)' }}
              className={`inline-flex items-center gap-1.5 text-[13.5px] font-medium transition-colors cursor-pointer ${
                overHero
                  ? 'text-[#E4E8DD]/90 hover:text-[#F7F3E8]'
                  : 'text-[#57544D] hover:text-[#161614]'
              }`}
            >
              <span>Resume</span>
              <ArrowDown
                size={14}
                className={`opacity-85 transition-transform duration-200 ${
                  resumeMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {resumeMenuOpen && (
              <div
                role="menu"
                aria-label="Choose CV format"
                className={`absolute right-0 mt-3 w-[276px] rounded-xl border p-1.5 shadow-[0_20px_48px_-14px_rgba(0,0,0,0.42)] animate-fadeIn z-50 ${
                  overHero
                    ? 'border-[#E8E5D5]/15 bg-[#043122]/95 backdrop-blur-xl text-[#F7F3E8]'
                    : 'border-[#DFD8CA] bg-[#FAF8F4]/95 backdrop-blur-xl text-[#161614]'
                }`}
              >
                {(['premium', 'ats'] as CvVariant[]).map((variant) => {
                  const item = CV_FILES[variant];
                  return (
                    <button
                      key={variant}
                      type="button"
                      role="menuitem"
                      onClick={() => handleResumeSelect(variant)}
                      className={`w-full flex items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        overHero
                          ? 'hover:bg-[#063D2B] text-[#F7F3E8]'
                          : 'hover:bg-[#EFEAE0] text-[#161614]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${
                          variant === 'premium'
                            ? overHero
                              ? 'border-[#24A86B]/35 bg-[#128653]/25 text-[#6EE7B7]'
                              : 'border-[#065F46]/25 bg-[#065F46]/10 text-[#065F46]'
                            : overHero
                              ? 'border-[#E8E5D5]/20 bg-white/5 text-[#E4E8DD]'
                              : 'border-[#D8D0C1] bg-white text-[#4A4944]'
                        }`}
                      >
                        {variant === 'premium' ? <Sparkles size={13} /> : <FileText size={13} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-semibold leading-tight">
                            {item.label}
                          </span>
                          <span
                            className={`font-mono text-[9.5px] shrink-0 ${
                              overHero ? 'text-[#E4E8DD]/70' : 'text-[#615E56]'
                            }`}
                          >
                            {item.badge}
                          </span>
                        </span>
                        <span
                          className={`mt-0.5 block text-[11px] leading-snug ${
                            overHero ? 'text-[#E4E8DD]/75' : 'text-[#615E56]'
                          }`}
                        >
                          {item.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#contact');
            }}
            style={{ fontFamily: 'var(--hero-font-sans)' }}
            className={`inline-flex items-center gap-1 min-[380px]:gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] min-[380px]:px-4 min-[380px]:py-2 min-[380px]:text-[13px] sm:px-5 sm:py-2.5 font-semibold tracking-[-0.01em] active:scale-[0.98] transition-colors cursor-pointer group whitespace-nowrap ${
              overHero
                ? 'bg-[#F7F3E8] text-[#171A17] hover:bg-white'
                : 'bg-[#161614] text-[#FAF8F4] hover:bg-[#065F46]'
            }`}
          >
            <span>Get in touch</span>
            <ArrowUpRight
              size={13}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className={`lg:hidden flex h-8 w-8 min-[380px]:h-9 min-[380px]:w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              overHero
                ? 'border-[#E8E5D5]/25 bg-[#043524]/70 text-[#F7F3E8] hover:border-[#E8E5D5]/60'
                : 'border-[#DFD8CA] bg-white/90 text-[#161614] hover:border-[#161614]'
            }`}
          >
            {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
          </button>
        </div>
      </div>

      {/* Subtle Scroll Progress Line (visible only when scrolled below top) */}
      <div
        className={`pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] overflow-hidden transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <div
          ref={progressRef}
          className={`h-full w-full origin-left will-change-transform ${
            overHero ? 'bg-[#24A86B]/75' : 'bg-[#065F46]/70'
          }`}
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className={`lg:hidden px-4 py-4 shadow-[0_20px_40px_-18px_rgba(0,0,0,0.28)] animate-fadeIn border-t ${
            overHero
              ? 'border-[#E8E5D5]/15 bg-[#043524] text-[#F7F3E8]'
              : 'border-[#E6DFD2] bg-[#FAF8F4] text-[#161614]'
          }`}
        >
          <div className="mx-auto max-w-[1440px] space-y-1">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.href, item.isRoute)}
                className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  overHero
                    ? activeSection === item.id
                      ? 'bg-[#063D2B] text-[#F7F3E8]'
                      : 'text-[#E4E8DD]/85 hover:bg-[#063D2B]/70'
                    : activeSection === item.id
                      ? 'bg-[#EFEAE0] text-[#161614]'
                      : 'text-[#4A4944] hover:bg-[#F3EFE6]'
                }`}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={14} className="opacity-60" />
              </button>
            ))}

            <div
              className={`pt-2.5 mt-2 border-t grid grid-cols-2 gap-2 px-1 ${
                overHero ? 'border-[#E8E5D5]/15' : 'border-[#EAE4D8]'
              }`}
            >
              <button
                type="button"
                onClick={() => handleResumeSelect('premium')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  overHero
                    ? 'border-[#24A86B]/35 bg-[#063D2B] text-[#F7F3E8]'
                    : 'border-[#065F46]/25 bg-[#065F46] text-[#FAF8F4]'
                }`}
              >
                <span>Premium CV</span>
                <ArrowDown size={12} />
              </button>
              <button
                type="button"
                onClick={() => handleResumeSelect('ats')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  overHero
                    ? 'border-[#E8E5D5]/20 bg-white/5 text-[#E4E8DD]'
                    : 'border-[#D8D0C1] bg-white text-[#161614]'
                }`}
              >
                <span>ATS CV</span>
                <ArrowDown size={12} />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
