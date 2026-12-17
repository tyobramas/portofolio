import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Compass,
  Copy,
  FlaskConical,
  Globe,
  Mail,
  Maximize2,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import {
  BUMANTARA_RELEASE,
  NOOR_RELEASE,
  STUDIO_INFO,
  STUDIO_METRICS,
  STUDIO_PRINCIPLES,
  type StudioScreenshot,
} from './studioData';
import './StudioPage.css';

interface StudioPageProps {
  onNavigate: (path: string) => void;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

export default function StudioPage({ onNavigate }: StudioPageProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeBumantaraIdx, setActiveBumantaraIdx] = useState(0);
  const [activeNoorIdx, setActiveNoorIdx] = useState(0);
  const [lightboxShot, setLightboxShot] = useState<{
    src: string;
    caption: string;
    title: string;
  } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const bumantaraCardsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const noorCardsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const manualLockUntilRef = useRef<number>(0);

  const activeBumantaraShot: StudioScreenshot =
    BUMANTARA_RELEASE.screenshots[activeBumantaraIdx] ?? BUMANTARA_RELEASE.screenshots[0];
  const activeNoorShot: StudioScreenshot =
    NOOR_RELEASE.screenshots[activeNoorIdx] ?? NOOR_RELEASE.screenshots[0];

  // Scroll choreography: morphing navbar state, hairline scroll progress, and hero depth
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const syncScroll = () => {
      rafId = 0;
      const y = window.scrollY || window.pageYOffset || 0;
      const nextScrolled = y > 44;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamp01(y / maxScroll)})`;
      }

      if (heroStageRef.current && !prefersReduced) {
        const p = clamp01(y / 520);
        const scale = 1 - p * 0.04;
        const translateY = p * 24;
        const opacity = 1 - p * 0.52;
        heroStageRef.current.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        heroStageRef.current.style.opacity = opacity.toFixed(3);
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Section scroll reveals
  useEffect(() => {
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>('.studio-reveal'));
    if (revealEls.length === 0) return;

    if (typeof IntersectionObserver === 'undefined') {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Desktop sticky showcase scroll-sync for Bumantara & Noor chapter cards
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const createSyncObserver = (
      elements: Array<HTMLButtonElement | null>,
      onActive: (index: number) => void
    ) => {
      const observer = new IntersectionObserver(
        (entries) => {
          if (window.innerWidth < 1024) return;
          if (Date.now() < manualLockUntilRef.current) return;

          for (const entry of entries) {
            if (entry.isIntersecting) {
              const idxAttr = entry.target.getAttribute('data-chapter-index');
              const idx = idxAttr ? Number(idxAttr) : NaN;
              if (!Number.isNaN(idx)) onActive(idx);
            }
          }
        },
        { rootMargin: '-34% 0px -46% 0px', threshold: 0.05 }
      );

      elements.forEach((el) => {
        if (el) observer.observe(el);
      });
      return observer;
    };

    const obsBumantara = createSyncObserver(bumantaraCardsRef.current, setActiveBumantaraIdx);
    const obsNoor = createSyncObserver(noorCardsRef.current, setActiveNoorIdx);

    return () => {
      obsBumantara.disconnect();
      obsNoor.disconnect();
    };
  }, []);

  // Close lightbox with Escape
  useEffect(() => {
    if (!lightboxShot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxShot(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxShot]);

  const handleSelectBumantara = (idx: number) => {
    manualLockUntilRef.current = Date.now() + 900;
    setActiveBumantaraIdx(idx);
  };

  const handleSelectNoor = (idx: number) => {
    manualLockUntilRef.current = Date.now() + 900;
    setActiveNoorIdx(idx);
  };

  const handleBackToPortfolio = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate('/');
  };

  const handleCopyEmail = () => {
    const email = STUDIO_INFO.supportEmail;
    const markCopied = () => {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(markCopied).catch(markCopied);
    } else {
      markCopied();
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="studio-surface min-h-screen text-[#F7F9FD] selection:bg-[#E8C682]/30 selection:text-[#F7F9FD]">
      {/* ═══ 1. MORPHING OBSIDIAN GLASS TOP BAR ═══ */}
      <header className="fixed inset-x-0 top-0 z-50 flex flex-col items-center px-2.5 sm:px-6 pointer-events-none">
        <div
          className={`pointer-events-auto relative w-full overflow-hidden transition-all duration-500 ${
            scrolled
              ? 'mt-2.5 sm:mt-3 max-w-5xl rounded-full border border-[#E8C682]/25 bg-[#080C17]/85 px-3 sm:px-5 py-2.5 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(243,223,184,0.16),0_24px_60px_-18px_rgba(0,0,0,0.9)]'
              : 'max-w-6xl rounded-none border-b border-white/[0.08] bg-transparent px-1 sm:px-2 py-4'
          }`}
        >
          <div className="flex items-center justify-between gap-1.5 sm:gap-3">
            {/* Brand Emblem + Wordmark */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E8C682]/30 bg-[#0A0F1D]">
                <img
                  src={STUDIO_INFO.logoSvg}
                  alt="BramKoes Digital Studio emblem"
                  width={36}
                  height={36}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="truncate font-mono text-[10.5px] sm:text-xs font-semibold tracking-[0.04em] min-[440px]:tracking-[0.18em] text-[#F3DFB8]">
                BRAMKOES<span className="hidden min-[440px]:inline"> DIGITAL</span> STUDIO
              </span>
            </div>

            {/* Desktop Chapter Links */}
            <nav
              aria-label="Studio sections"
              className="hidden md:flex items-center gap-1.5 text-xs font-medium text-[#B8C4DA]"
            >
              <button
                type="button"
                onClick={() => scrollToSection('releases')}
                className="rounded-full px-3 py-1.5 hover:bg-white/5 hover:text-[#F3DFB8] transition-colors cursor-pointer"
              >
                Releases
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('studio-principles')}
                className="rounded-full px-3 py-1.5 hover:bg-white/5 hover:text-[#F3DFB8] transition-colors cursor-pointer"
              >
                Principles
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('studio-support')}
                className="rounded-full px-3 py-1.5 hover:bg-white/5 hover:text-[#F3DFB8] transition-colors cursor-pointer"
              >
                Support
              </button>
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <a
                href="/"
                onClick={handleBackToPortfolio}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 sm:px-3.5 py-1.5 text-xs font-medium text-[#D6DFEE] hover:border-[#E8C682]/45 hover:text-[#F7F9FD] transition-colors cursor-pointer"
              >
                <ArrowLeft size={13} />
                <span className="hidden min-[400px]:inline">Bramastyo. Portfolio</span>
                <span className="min-[400px]:hidden">Portfolio</span>
              </a>

              <button
                type="button"
                onClick={() => scrollToSection('studio-support')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E8C682] px-3 sm:px-4 py-1.5 text-xs font-semibold text-[#050811] hover:bg-[#F3DFB8] transition-colors cursor-pointer"
              >
                <Mail size={12} />
                <span className="hidden sm:inline">Contact Support</span>
                <span className="sm:hidden">Support</span>
              </button>
            </div>
          </div>

          {/* Hairline Scroll Progress */}
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-gradient-to-r from-[#E8C682]/35 via-[#E8C682] to-[#F3DFB8]/80"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </header>

      <main className="relative z-10">
        {/* ═══ 2. CLEAN MATTE OBSIDIAN SCROLL-DRIVEN HERO ═══ */}
        <section className="relative border-b border-white/[0.08]">
          <div
            ref={heroStageRef}
            className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-36 sm:pb-24 text-center will-change-transform"
          >
            {/* Machined B->K Emblem */}
            <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[#E8C682]/35 bg-[#090E1B] shadow-[inset_0_1px_0_rgba(243,223,184,0.22),0_26px_54px_-16px_rgba(0,0,0,0.9)]">
              <img
                src={STUDIO_INFO.logoSvg}
                alt="BramKoes B->K Emblem"
                width={80}
                height={80}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Publisher Status Pill */}
            <div className="inline-flex max-w-full items-center justify-center rounded-2xl sm:rounded-full border border-[#E8C682]/25 bg-[#0B101D]/90 px-4 py-1.5 font-mono text-[11px] leading-relaxed text-[#D7E0F0] text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              <span>
                <span
                  aria-hidden="true"
                  className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#E8C682] align-middle"
                />
                Independent Product Studio · Jakarta, Indonesia · Founded by Bramastyo Kusumo
              </span>
            </div>

            {/* Crisp Editorial Wordmark */}
            <h1 className="mt-8 font-brand text-4xl sm:text-6xl font-bold tracking-[0.14em] text-[#F7F9FD] leading-none">
              {STUDIO_INFO.shortMark}
            </h1>
            <div className="mx-auto my-4 h-px w-24 bg-gradient-to-r from-transparent via-[#E8C682] to-transparent" />
            <p className="font-mono text-xs sm:text-sm font-semibold tracking-[0.38em] text-[#E8C682] uppercase">
              {STUDIO_INFO.subMark}
            </p>

            {/* Official Tagline */}
            <p className="mx-auto mt-7 max-w-2xl text-base sm:text-lg leading-relaxed text-[#BFC9DD]">
              {STUDIO_INFO.tagline}
            </p>

            {/* Primary CTAs */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => scrollToSection('releases')}
                className="inline-flex items-center gap-2 rounded-full bg-[#E8C682] px-6 py-3 text-sm font-semibold text-[#050811] hover:bg-[#F3DFB8] transition-colors cursor-pointer shadow-[0_14px_34px_-12px_rgba(232,198,130,0.45)]"
              >
                <Compass size={15} />
                <span>Explore Releases</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('studio-support')}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-[#F7F9FD] hover:border-[#E8C682]/55 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span>Support &amp; Legal</span>
                <ArrowUpRight size={15} />
              </button>
            </div>

            {/* Restrained Architectural Telemetry Strip */}
            <div className="mx-auto mt-14 max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 border-t border-white/[0.08] pt-8 text-left sm:text-center">
              {STUDIO_METRICS.map((item, idx) => (
                <div
                  key={item.label}
                  className={`px-4 ${
                    idx > 0 ? 'sm:border-l sm:border-white/[0.08]' : ''
                  }`}
                >
                  <p className="font-brand text-2xl sm:text-[26px] font-semibold text-[#F3DFB8]">
                    {item.value}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F7F9FD]">
                    {item.label}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#8F9BB3]">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ 3. FLAGSHIP RELEASES ═══ */}
        <section id="releases" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-24 sm:space-y-32">
          {/* Section Header */}
          <div className="studio-reveal flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-7">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C682]">
                Original Releases · Consumer &amp; Utility Software
              </p>
              <h2 className="mt-2 font-brand text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#F7F9FD]">
                Published &amp; Upcoming Studio Products
              </h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm leading-relaxed text-[#9AA6BE]">
              Independent products researched, designed, and maintained in-house by BramKoes Digital Studio — separate from client engineering consulting.
            </p>
          </div>

          {/* ── RELEASE 01: BUMANTARA (Sticky 3D Landscape Observatory Showcase) ── */}
          <article className="space-y-10 sm:space-y-12">
            {/* Release Header Card */}
            <div className="studio-reveal rounded-3xl border border-[#E8C682]/25 bg-[#080C17] p-6 sm:p-8 lg:p-10 shadow-[inset_0_1px_0_rgba(243,223,184,0.12),0_32px_80px_-28px_rgba(0,0,0,0.88)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <div className="flex items-start gap-4">
                    <img
                      src={BUMANTARA_RELEASE.icon}
                      alt="Bumantara official app icon"
                      width={72}
                      height={72}
                      className="h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 rounded-2xl border border-[#E8C682]/40 bg-[#050811] object-cover shadow-lg"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[#E8C682]">
                          {BUMANTARA_RELEASE.index} · FLAGSHIP RELEASE
                        </span>
                        <span className="rounded-full border border-[#E8C682]/30 bg-[#E8C682]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#F3DFB8]">
                          {BUMANTARA_RELEASE.playStoreStatus}
                        </span>
                      </div>
                      <h3 className="mt-1 font-brand text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#F7F9FD]">
                        {BUMANTARA_RELEASE.name}
                      </h3>
                      <p className="text-sm text-[#A5B1C8]">{BUMANTARA_RELEASE.subtitle}</p>
                    </div>
                  </div>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#C2CCE0]">
                    {BUMANTARA_RELEASE.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <a
                      href={BUMANTARA_RELEASE.webUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#E8C682] px-5 py-2.5 text-xs font-semibold text-[#050811] hover:bg-[#F3DFB8] transition-colors"
                    >
                      <Globe size={14} />
                      <span>Open Web Observatory</span>
                      <ArrowUpRight size={13} />
                    </a>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-[#D6DFEE]">
                      <Smartphone size={13} className="text-[#E8C682]" />
                      <span>Google Play (Closed Testing)</span>
                    </span>
                    <a
                      href={BUMANTARA_RELEASE.privacyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3.5 py-2 text-xs text-[#B8C2D4] hover:border-[#E8C682]/40 hover:text-[#F3DFB8] transition-colors"
                    >
                      <span>Privacy Policy</span>
                      <ArrowUpRight size={12} />
                    </a>
                    <a
                      href={BUMANTARA_RELEASE.termsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3.5 py-2 text-xs text-[#B8C2D4] hover:border-[#E8C682]/40 hover:text-[#F3DFB8] transition-colors"
                    >
                      <span>Terms</span>
                      <ArrowUpRight size={12} />
                    </a>
                  </div>
                </div>

                {/* Clean Framed Feature Graphic */}
                <div className="lg:col-span-5">
                  <div className="overflow-hidden rounded-2xl border border-[#E8C682]/25 bg-[#040710] shadow-[0_24px_54px_-18px_rgba(0,0,0,0.9)]">
                    <img
                      src={BUMANTARA_RELEASE.featureGraphic}
                      alt="Bumantara Sky Map & Deep Space Observatory Google Play feature graphic"
                      className="w-full aspect-[1024/500] object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky 3D Showcase: Chapter Cards (Left) + Tilted 16:9 Observatory Frame (Right) */}
            <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Chapter Cards */}
              <div className="lg:col-span-5 w-full flex flex-col gap-4 sm:gap-5">
                {BUMANTARA_RELEASE.screenshots.map((shot, idx) => {
                  const isActive = idx === activeBumantaraIdx;
                  return (
                    <button
                      key={shot.id}
                      ref={(el) => {
                        bumantaraCardsRef.current[idx] = el;
                      }}
                      data-chapter-index={idx}
                      type="button"
                      onClick={() => handleSelectBumantara(idx)}
                      aria-pressed={isActive}
                      className={`studio-card-elevate group w-full text-left rounded-2xl border p-5 sm:p-6 cursor-pointer ${
                        isActive
                          ? 'border-[#E8C682]/55 bg-[#0C1222] shadow-[inset_0_1px_0_rgba(243,223,184,0.2),0_26px_60px_-22px_rgba(0,0,0,0.9)]'
                          : 'border-white/10 bg-[#080C17]/75 opacity-80 hover:opacity-100 hover:border-[#E8C682]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E8C682]">
                          {shot.eyebrow}
                        </span>
                        <span
                          className={`font-brand text-2xl font-semibold transition-colors ${
                            isActive ? 'text-[#E8C682]' : 'text-white/25 group-hover:text-[#E8C682]/60'
                          }`}
                        >
                          {shot.index}
                        </span>
                      </div>
                      <h4 className="mt-2 font-brand text-lg sm:text-xl font-semibold text-[#F7F9FD]">
                        {shot.title}
                      </h4>
                      <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#A7B3CA]">
                        {shot.description}
                      </p>
                      <ul className="mt-3.5 space-y-1.5 border-t border-white/[0.08] pt-3">
                        {shot.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2 text-xs text-[#D6DFEE]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8C682]"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>

              {/* Sticky 3D Tilted 16:9 Landscape Bezel */}
              <div
                className="lg:col-span-7 w-full lg:sticky lg:top-28 flex flex-col items-center"
                style={{ perspective: 1400 }}
              >
                <div className="relative w-full">
                  {/* Controlled ambient aura strictly behind the hardware frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-6 rounded-full opacity-60 blur-3xl"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(232, 198, 130, 0.14) 0%, transparent 70%)',
                    }}
                  />

                  <div className="studio-bezel-tilt-left relative rounded-[26px] border border-[#E8C682]/35 bg-[#090E1A] p-2.5 sm:p-3.5 shadow-[inset_0_1px_0_rgba(243,223,184,0.22),0_42px_90px_-24px_rgba(0,0,0,0.95)]">
                    {/* Hardware Screen Viewport */}
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxShot({
                          src: activeBumantaraShot.src,
                          caption: activeBumantaraShot.caption,
                          title: `Bumantara · ${activeBumantaraShot.label}`,
                        })
                      }
                      aria-label={`Enlarge ${activeBumantaraShot.label} screenshot`}
                      className="group relative block w-full overflow-hidden rounded-[18px] bg-[#040710] aspect-video cursor-zoom-in"
                    >
                      <img
                        key={activeBumantaraShot.id}
                        src={activeBumantaraShot.src}
                        alt={activeBumantaraShot.alt}
                        className="studio-screen-enter h-full w-full object-cover"
                      />
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] text-[#F3DFB8] opacity-85 backdrop-blur-md transition-opacity group-hover:opacity-100">
                        <Maximize2 size={11} />
                        <span>Expand</span>
                      </span>
                    </button>

                    {/* Bezel Caption & Chapter Switcher Strip */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1.5 pb-0.5">
                      <p className="font-mono text-[11px] text-[#B8C4DA]">
                        <span className="text-[#E8C682] font-semibold">
                          {activeBumantaraShot.label}
                        </span>{' '}
                        <span className="hidden sm:inline">— {activeBumantaraShot.caption}</span>
                      </p>
                      <div className="flex items-center gap-1.5">
                        {BUMANTARA_RELEASE.screenshots.map((shot, idx) => (
                          <button
                            key={shot.id}
                            type="button"
                            onClick={() => handleSelectBumantara(idx)}
                            aria-label={`Select ${shot.label}`}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                              idx === activeBumantaraIdx
                                ? 'w-6 bg-[#E8C682]'
                                : 'w-2 bg-white/20 hover:bg-white/45'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* ── RELEASE 02: NOOR (Sticky 3D Adaptive Portrait / Landscape Showcase) ── */}
          <article className="space-y-10 sm:space-y-12 border-t border-white/[0.08] pt-16 sm:pt-20">
            {/* Release Header Card */}
            <div className="studio-reveal rounded-3xl border border-[#E8C682]/25 bg-[#080C17] p-6 sm:p-8 lg:p-10 shadow-[inset_0_1px_0_rgba(243,223,184,0.12),0_32px_80px_-28px_rgba(0,0,0,0.88)]">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <img
                    src={NOOR_RELEASE.icon}
                    alt="Noor Smart Islamic Companion icon"
                    width={72}
                    height={72}
                    className="h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 rounded-2xl border border-[#E8C682]/40 bg-[#050811] object-cover shadow-lg"
                  />
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#E8C682]">
                        {NOOR_RELEASE.index} · ISLAMIC COMPANION
                      </span>
                      {NOOR_RELEASE.badges.map((badge) => (
                        <span
                          key={badge}
                          className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-[#B8C2D4]"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                    <h3 className="font-brand text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#F7F9FD]">
                      {NOOR_RELEASE.name}
                    </h3>
                    <p className="text-sm text-[#A5B1C8]">{NOOR_RELEASE.subtitle}</p>
                    <p className="pt-1 text-sm sm:text-[15px] leading-relaxed text-[#C2CCE0]">
                      {NOOR_RELEASE.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <a
                    href={NOOR_RELEASE.webUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#E8C682] px-5 py-2.5 text-xs font-semibold text-[#050811] hover:bg-[#F3DFB8] transition-colors"
                  >
                    <Globe size={14} />
                    <span>Visit noor-app.my.id</span>
                    <ArrowUpRight size={13} />
                  </a>
                  <a
                    href={NOOR_RELEASE.privacyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-2 text-xs text-[#D6DFEE] hover:border-[#E8C682]/45 hover:text-[#F3DFB8] transition-colors"
                  >
                    <span>Privacy</span>
                    <ArrowUpRight size={12} />
                  </a>
                  <a
                    href={NOOR_RELEASE.termsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-2 text-xs text-[#D6DFEE] hover:border-[#E8C682]/45 hover:text-[#F3DFB8] transition-colors"
                  >
                    <span>Terms</span>
                    <ArrowUpRight size={12} />
                  </a>
                </div>
              </div>
            </div>

            {/* Sticky 3D Showcase: Chapter Cards (Left) + Adaptive Portrait/Landscape Device Frame (Right) */}
            <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Chapter Cards */}
              <div className="lg:col-span-6 w-full flex flex-col gap-4 sm:gap-5">
                {NOOR_RELEASE.screenshots.map((shot, idx) => {
                  const isActive = idx === activeNoorIdx;
                  return (
                    <button
                      key={shot.id}
                      ref={(el) => {
                        noorCardsRef.current[idx] = el;
                      }}
                      data-chapter-index={idx}
                      type="button"
                      onClick={() => handleSelectNoor(idx)}
                      aria-pressed={isActive}
                      className={`studio-card-elevate group w-full text-left rounded-2xl border p-5 sm:p-6 cursor-pointer ${
                        isActive
                          ? 'border-[#E8C682]/55 bg-[#0C1222] shadow-[inset_0_1px_0_rgba(243,223,184,0.2),0_26px_60px_-22px_rgba(0,0,0,0.9)]'
                          : 'border-white/10 bg-[#080C17]/75 opacity-80 hover:opacity-100 hover:border-[#E8C682]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E8C682]">
                          {shot.eyebrow}
                        </span>
                        <span
                          className={`font-brand text-2xl font-semibold transition-colors ${
                            isActive ? 'text-[#E8C682]' : 'text-white/25 group-hover:text-[#E8C682]/60'
                          }`}
                        >
                          {shot.index}
                        </span>
                      </div>
                      <h4 className="mt-2 font-brand text-lg sm:text-xl font-semibold text-[#F7F9FD]">
                        {shot.title}
                      </h4>
                      <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#A7B3CA]">
                        {shot.description}
                      </p>
                      <ul className="mt-3.5 space-y-1.5 border-t border-white/[0.08] pt-3">
                        {shot.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2 text-xs text-[#D6DFEE]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8C682]"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>

              {/* Sticky 3D Tilted Device Frame (Morphs Portrait <-> Landscape) */}
              <div
                className="lg:col-span-6 w-full lg:sticky lg:top-28 flex flex-col items-center"
                style={{ perspective: 1400 }}
              >
                <div className="relative flex flex-col items-center w-full">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-4 rounded-full opacity-55 blur-3xl"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(232, 198, 130, 0.13) 0%, transparent 68%)',
                    }}
                  />

                  <div
                    className={`studio-bezel-tilt-right relative transition-all duration-500 border border-[#E8C682]/40 bg-[#090E1A] shadow-[inset_0_1px_0_rgba(243,223,184,0.24),0_42px_90px_-24px_rgba(0,0,0,0.95)] ${
                      activeNoorShot.orientation === 'landscape'
                        ? 'w-full max-w-[510px] rounded-[26px] p-2.5 sm:p-3.5'
                        : 'w-[258px] sm:w-[296px] rounded-[40px] p-2.5 sm:p-3'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxShot({
                          src: activeNoorShot.src,
                          caption: activeNoorShot.caption,
                          title: `Noor · ${activeNoorShot.label}`,
                        })
                      }
                      aria-label={`Enlarge ${activeNoorShot.label} screenshot`}
                      className={`group relative block w-full overflow-hidden bg-[#040710] cursor-zoom-in ${
                        activeNoorShot.orientation === 'landscape'
                          ? 'aspect-video rounded-[18px]'
                          : 'aspect-[9/19.5] rounded-[31px]'
                      }`}
                    >
                      <img
                        key={activeNoorShot.id}
                        src={activeNoorShot.src}
                        alt={activeNoorShot.alt}
                        className="studio-screen-enter h-full w-full object-cover object-top"
                      />
                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10px] text-[#F3DFB8] opacity-85 backdrop-blur-md transition-opacity group-hover:opacity-100">
                        <Maximize2 size={11} />
                        <span>Expand</span>
                      </span>
                    </button>
                  </div>

                  {/* Active Mode Caption + Selector Dots */}
                  <div className="mt-5 flex flex-col items-center gap-2.5 text-center">
                    <p className="font-mono text-[11px] text-[#B8C4DA] max-w-sm">
                      <span className="text-[#E8C682] font-semibold">
                        {activeNoorShot.label}
                      </span>{' '}
                      — {activeNoorShot.caption}
                    </p>
                    <div className="flex items-center gap-1.5">
                      {NOOR_RELEASE.screenshots.map((shot, idx) => (
                        <button
                          key={shot.id}
                          type="button"
                          onClick={() => handleSelectNoor(idx)}
                          aria-label={`Select ${shot.label}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === activeNoorIdx
                              ? 'w-6 bg-[#E8C682]'
                              : 'w-2 bg-white/20 hover:bg-white/45'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* ── RELEASE 03: STUDIO LABS (Minimal R&D Card) ── */}
          <article className="studio-reveal studio-card-elevate rounded-3xl border border-white/15 bg-[#080C17] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E8C682]/30 bg-[#E8C682]/10 text-[#E8C682]">
                <FlaskConical size={22} />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] font-semibold text-[#E8C682]">
                    03 · STUDIO LABS
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-[#B8C2D4]">
                    In Active R&amp;D
                  </span>
                </div>
                <h3 className="font-brand text-xl font-semibold text-[#F7F9FD]">
                  Upcoming Mobile Utilities, Offline Knowledge Tools &amp; Applied AI Products
                </h3>
                <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-[#9AA6BE]">
                  Ongoing exploration into tactile cross-platform utilities, local-first database tooling, and compact AI workflows built with the same zero-ad, privacy-respecting standard.
                </p>
              </div>
            </div>

            <a
              href={`mailto:${STUDIO_INFO.supportEmail}?subject=BramKoes%20Digital%20Studio%20Inquiry`}
              className="inline-flex items-center gap-2 self-start md:self-center shrink-0 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-[#E4E9F4] hover:border-[#E8C682]/50 hover:text-[#F3DFB8] transition-colors"
            >
              <span>Follow or collaborate</span>
              <ArrowUpRight size={13} />
            </a>
          </article>
        </section>

        {/* ═══ 4. STUDIO PRINCIPLES ═══ */}
        <section
          id="studio-principles"
          className="border-y border-white/[0.08] bg-[#060912]"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <div className="studio-reveal">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C682]">
                Engineering Standard
              </p>
              <h2 className="mt-2 font-brand text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#F7F9FD]">
                Studio Principles
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
              {STUDIO_PRINCIPLES.map((item) => (
                <div
                  key={item.index}
                  className="studio-reveal studio-card-elevate rounded-2xl border border-white/10 bg-[#0A0F1C] p-6 space-y-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                >
                  <span className="font-mono text-xs font-semibold text-[#E8C682]">
                    {item.index}
                  </span>
                  <h3 className="font-brand text-lg font-semibold text-[#F7F9FD]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-[13.5px] leading-relaxed text-[#A5B1C8]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ 5. OFFICIAL SUPPORT & LEGAL FOOTER (Google Play Developer Standard) ═══ */}
        <footer id="studio-support" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="studio-reveal rounded-3xl border border-[#E8C682]/25 bg-[#080C17] p-6 sm:p-8 lg:p-10 shadow-[inset_0_1px_0_rgba(243,223,184,0.12),0_32px_80px_-28px_rgba(0,0,0,0.88)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Publisher Identity */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src={STUDIO_INFO.logoSvg}
                    alt="BramKoes Digital Studio"
                    width={42}
                    height={42}
                    className="h-10 w-10 rounded-xl border border-[#E8C682]/30"
                  />
                  <div>
                    <p className="font-brand text-base font-bold text-[#F7F9FD]">
                      {STUDIO_INFO.brandName}
                    </p>
                    <p className="font-mono text-[11px] text-[#9AA6BE]">
                      Founded by {STUDIO_INFO.founder} · {STUDIO_INFO.location}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-[#B2BED4]">
                  Official developer portal &amp; support contact for all consumer applications published by BramKoes Digital Studio on Google Play and the web.
                </p>

                <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[#D6DFEE]">
                  <ShieldCheck size={14} className="text-[#E8C682]" />
                  <span>Google Play Publisher Verification Contact Ready</span>
                </div>
              </div>

              {/* Support Contact */}
              <div className="lg:col-span-4 space-y-3">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E8C682]">
                  Official Support &amp; Inquiries
                </p>
                <div className="rounded-xl border border-white/10 bg-[#05070D] p-3.5 space-y-3">
                  <a
                    href={`mailto:${STUDIO_INFO.supportEmail}`}
                    className="block truncate font-mono text-xs sm:text-[13px] font-medium text-[#F7F9FD] hover:text-[#E8C682] transition-colors"
                  >
                    {STUDIO_INFO.supportEmail}
                  </a>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`mailto:${STUDIO_INFO.supportEmail}?subject=Support%20—%20BramKoes%20Digital%20Studio`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8C682] px-3 py-1.5 text-xs font-semibold text-[#050811] hover:bg-[#F3DFB8] transition-colors"
                    >
                      <Mail size={12} />
                      <span>Email Support</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#D6DFEE] hover:border-[#E8C682]/45 transition-colors cursor-pointer"
                    >
                      {copiedEmail ? <Check size={12} className="text-[#E8C682]" /> : <Copy size={12} />}
                      <span>{copiedEmail ? 'Copied' : 'Copy Email'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Legal & Product Directory */}
              <div className="lg:col-span-3 space-y-3">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E8C682]">
                  Legal &amp; Products
                </p>
                <ul className="space-y-2 text-xs text-[#C4CFE2]">
                  <li>
                    <a
                      href={BUMANTARA_RELEASE.privacyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#F3DFB8] transition-colors"
                    >
                      <span>Bumantara Privacy Policy</span>
                      <ArrowUpRight size={12} />
                    </a>
                  </li>
                  <li>
                    <a
                      href={BUMANTARA_RELEASE.termsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#F3DFB8] transition-colors"
                    >
                      <span>Bumantara Terms of Service</span>
                      <ArrowUpRight size={12} />
                    </a>
                  </li>
                  <li>
                    <a
                      href={BUMANTARA_RELEASE.webUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#F3DFB8] transition-colors"
                    >
                      <span>Web Observatory (cakrapala.com)</span>
                      <ArrowUpRight size={12} />
                    </a>
                  </li>
                  <li>
                    <a
                      href={NOOR_RELEASE.webUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#F3DFB8] transition-colors"
                    >
                      <span>Noor Companion (noor-app.my.id)</span>
                      <ArrowUpRight size={12} />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9AA6BE]">
              <span>
                © {new Date().getFullYear()} {STUDIO_INFO.brandName} · Independent Product Publisher
              </span>
              <a
                href="/"
                onClick={handleBackToPortfolio}
                className="inline-flex items-center gap-1.5 font-medium text-[#F3DFB8] hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft size={13} />
                <span>Return to Bramastyo. Portfolio</span>
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* Lightbox Modal for Enlarged Screenshots */}
      {lightboxShot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxShot.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
          onClick={() => setLightboxShot(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl border border-[#E8C682]/35 bg-[#070B16] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-[#F3DFB8] truncate">
                  {lightboxShot.title}
                </p>
                <p className="text-xs text-[#9AA6BE] truncate">{lightboxShot.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxShot(null)}
                aria-label="Close preview"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-[#D6DFEE] hover:border-[#E8C682] hover:text-white cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
            <div className="bg-[#040710] flex items-center justify-center p-4 max-h-[80vh]">
              <img
                src={lightboxShot.src}
                alt={lightboxShot.caption}
                className="max-h-[72vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
