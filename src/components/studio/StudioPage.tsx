import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Compass,
  Copy,
  FlaskConical,
  Globe,
  Mail,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import {
  BUMANTARA_RELEASE,
  NOOR_RELEASE,
  STUDIO_INFO,
  STUDIO_PRINCIPLES,
} from './studioData';

interface StudioPageProps {
  onNavigate: (path: string) => void;
}

export default function StudioPage({ onNavigate }: StudioPageProps) {
  const [activeBumantaraIdx, setActiveBumantaraIdx] = useState(0);
  const [activeNoorIdx, setActiveNoorIdx] = useState(0);
  const [lightboxShot, setLightboxShot] = useState<{ src: string; caption: string; title: string } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const activeBumantaraShot =
    BUMANTARA_RELEASE.screenshots[activeBumantaraIdx] ?? BUMANTARA_RELEASE.screenshots[0];
  const activeNoorShot = NOOR_RELEASE.screenshots[activeNoorIdx] ?? NOOR_RELEASE.screenshots[0];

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
    <div className="min-h-screen bg-[#040710] text-[#F7F9FD] selection:bg-[#E8C682]/30 selection:text-[#F7F9FD]">
      {/* Subtle architectural dot-grid surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(rgba(232, 198, 130, 0.22) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* ═══ 1. COMPACT STICKY TOP BAR ═══ */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#040710]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-6 lg:px-8">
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
            <span className="truncate font-mono text-[11px] sm:text-xs font-semibold tracking-[0.08em] min-[440px]:tracking-[0.18em] text-[#F3DFB8]">
              BRAMKOES<span className="hidden min-[440px]:inline"> DIGITAL</span> STUDIO
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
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
      </header>

      <main className="relative z-10">
        {/* ═══ 2. LUXURY DEEP-TECH HERO SECTION ═══ */}
        <section className="relative overflow-hidden border-b border-white/10">
          {/* Controlled banner backdrop fading cleanly into Obsidian */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <img
              src={STUDIO_INFO.headerWebp}
              alt=""
              className="h-full w-full object-cover object-center opacity-25"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 75% 65% at 50% 35%, rgba(8,13,26,0.35) 0%, rgba(4,7,16,0.88) 72%, #040710 100%)',
              }}
            />
          </div>

          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-24 text-center">
            {/* 3-Slash B->K Emblem */}
            <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[#E8C682]/35 bg-[#0A0E19] shadow-[0_24px_48px_-14px_rgba(0,0,0,0.85)]">
              <img
                src={STUDIO_INFO.logoSvg}
                alt="BramKoes B->K Emblem"
                width={80}
                height={80}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Publisher Status Pill */}
            <div className="inline-flex max-w-full items-center justify-center rounded-2xl sm:rounded-full border border-[#E8C682]/25 bg-[#0B101D]/90 px-4 py-1.5 font-mono text-[11px] leading-relaxed text-[#D7E0F0] text-center">
              <span>
                <span
                  aria-hidden="true"
                  className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#E8C682] align-middle"
                />
                Independent Product Studio · Jakarta, Indonesia · Founded by Bramastyo Kusumo
              </span>
            </div>

            {/* Wordmark Title */}
            <h1 className="mt-7 font-brand text-4xl sm:text-6xl font-bold tracking-[0.14em] text-[#F7F9FD] leading-none">
              {STUDIO_INFO.shortMark}
            </h1>
            <div className="mx-auto my-4 h-px w-24 bg-gradient-to-r from-transparent via-[#E8C682] to-transparent" />
            <p className="font-mono text-xs sm:text-sm font-semibold tracking-[0.38em] text-[#E8C682] uppercase">
              {STUDIO_INFO.subMark}
            </p>

            {/* Official Tagline */}
            <p className="mx-auto mt-7 max-w-2xl text-base sm:text-lg leading-relaxed text-[#C2CCE0]">
              {STUDIO_INFO.tagline}
            </p>

            {/* Primary CTAs */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => scrollToSection('releases')}
                className="inline-flex items-center gap-2 rounded-full bg-[#E8C682] px-6 py-3 text-sm font-semibold text-[#050811] hover:bg-[#F3DFB8] transition-colors cursor-pointer"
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
          </div>
        </section>

        {/* ═══ 3. FLAGSHIP RELEASES ═══ */}
        <section id="releases" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-7">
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

          {/* ── RELEASE 01: BUMANTARA ── */}
          <article className="rounded-3xl border border-[#E8C682]/25 bg-[#080D1A]/95 overflow-hidden shadow-[0_32px_80px_-28px_rgba(0,0,0,0.85)]">
            <div className="p-6 sm:p-8 lg:p-10 space-y-8">
              {/* Product Header */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-start sm:items-center gap-4 sm:gap-5">
                  <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-2xl border border-[#E8C682]/35 bg-[#040710] shadow-lg">
                    <img
                      src={BUMANTARA_RELEASE.icon}
                      alt="Bumantara official app icon"
                      width={80}
                      height={80}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#E8C682]">
                        RELEASE {BUMANTARA_RELEASE.index}
                      </span>
                      <span className="rounded-full border border-[#E8C682]/30 bg-[#E8C682]/10 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#F3DFB8]">
                        {BUMANTARA_RELEASE.playStoreStatus}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-brand text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#F7F9FD]">
                      {BUMANTARA_RELEASE.name} — {BUMANTARA_RELEASE.subtitle}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {BUMANTARA_RELEASE.platforms.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10.5px] text-[#C8D3E6]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <a
                    href={BUMANTARA_RELEASE.webUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#E8C682] px-5 py-2.5 text-xs sm:text-[13px] font-semibold text-[#050811] hover:bg-[#F3DFB8] transition-colors"
                  >
                    <Globe size={14} />
                    <span>Open Web Observatory</span>
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>

              {/* Description + Feature Highlights + Feature Graphic */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-5">
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#C8D2E5]">
                    {BUMANTARA_RELEASE.description}
                  </p>

                  <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#050914] p-5">
                    <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#E8C682]">
                      Core Capabilities
                    </p>
                    <ul className="space-y-2.5">
                      {BUMANTARA_RELEASE.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#E2E8F5]">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8C682]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Store Legal & Companion Links */}
                  <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs text-[#B5C0D6]">
                    <a
                      href={BUMANTARA_RELEASE.privacyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#F3DFB8] transition-colors"
                    >
                      <span>Privacy Policy</span>
                      <ArrowUpRight size={12} />
                    </a>
                    <span className="text-white/25">·</span>
                    <a
                      href={BUMANTARA_RELEASE.termsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#F3DFB8] transition-colors"
                    >
                      <span>Terms of Service</span>
                      <ArrowUpRight size={12} />
                    </a>
                    <span className="text-white/25">·</span>
                    <a
                      href={BUMANTARA_RELEASE.webUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#F3DFB8] transition-colors"
                    >
                      <span>cakrapala.com</span>
                      <ArrowUpRight size={12} />
                    </a>
                  </div>
                </div>

                {/* Right Interactive Media Showcase */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Feature Graphic Banner */}
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#040710]">
                    <img
                      src={BUMANTARA_RELEASE.featureGraphic}
                      alt="Bumantara Deep Space Observatory feature graphic"
                      width={1024}
                      height={500}
                      className="w-full aspect-[1024/500] object-cover"
                    />
                  </div>

                  {/* Interactive 16:9 Active Screenshot Stage */}
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxShot({
                          src: activeBumantaraShot.src,
                          caption: activeBumantaraShot.caption,
                          title: `Bumantara — ${activeBumantaraShot.label}`,
                        })
                      }
                      aria-label={`Inspect ${activeBumantaraShot.label} fullscreen`}
                      className="group relative block w-full overflow-hidden rounded-2xl border border-[#E8C682]/30 bg-[#040710] cursor-zoom-in"
                    >
                      <img
                        src={activeBumantaraShot.src}
                        alt={activeBumantaraShot.caption}
                        width={1280}
                        height={720}
                        className="w-full aspect-video object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                      <div className="border-t border-white/10 bg-[#050812]/95 px-4 py-2.5 text-left flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-[10.5px] font-semibold text-[#F3DFB8]">
                            {activeBumantaraShot.label}
                          </p>
                          <p className="truncate text-xs text-[#B8C2D4]">
                            {activeBumantaraShot.caption}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-[#E8C682]">
                          Click to enlarge
                        </span>
                      </div>
                    </button>

                    {/* 4 Interactive Screenshot Switchers */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {BUMANTARA_RELEASE.screenshots.map((shot, idx) => {
                        const selected = idx === activeBumantaraIdx;
                        return (
                          <button
                            key={shot.id}
                            type="button"
                            onClick={() => setActiveBumantaraIdx(idx)}
                            aria-pressed={selected}
                            className={`overflow-hidden rounded-xl border text-left transition-colors cursor-pointer ${
                              selected
                                ? 'border-[#E8C682] bg-[#0F1627]'
                                : 'border-white/10 bg-[#060A15] opacity-70 hover:opacity-100 hover:border-white/25'
                            }`}
                          >
                            <img
                              src={shot.src}
                              alt={shot.label}
                              width={320}
                              height={180}
                              loading="lazy"
                              className="w-full aspect-video object-cover"
                            />
                            <span className="block truncate px-2 py-1.5 font-mono text-[10px] font-medium text-[#E4E9F4]">
                              {shot.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* ── RELEASE 02: NOOR SMART ISLAMIC COMPANION ── */}
          <article className="rounded-3xl border border-white/15 bg-[#080D1A]/95 overflow-hidden shadow-[0_28px_72px_-28px_rgba(0,0,0,0.85)]">
            <div className="p-6 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left Details (Sourced accurately from noor-app.my.id) */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="flex items-start sm:items-center gap-4">
                    <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#040710] shadow-lg">
                      <img
                        src={NOOR_RELEASE.icon}
                        alt="Noor official app icon"
                        width={80}
                        height={80}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <span className="font-mono text-[11px] font-semibold text-[#E8C682]">
                        RELEASE {NOOR_RELEASE.index}
                      </span>
                      <h3 className="mt-1 font-brand text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#F7F9FD]">
                        {NOOR_RELEASE.name} — Smart Islamic Companion
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {NOOR_RELEASE.badges.map((b) => (
                          <span
                            key={b}
                            className="rounded-md border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10.5px] text-[#C8D3E6]"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#C8D2E5]">
                    {NOOR_RELEASE.description}
                  </p>

                  <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#050914] p-5">
                    <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#E8C682]">
                      Verified Highlights (from noor-app.my.id)
                    </p>
                    <ul className="space-y-2.5">
                      {NOOR_RELEASE.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#E2E8F5]">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8C682]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={NOOR_RELEASE.webUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#E8C682] px-5 py-2.5 text-xs sm:text-[13px] font-semibold text-[#050811] hover:bg-[#F3DFB8] transition-colors"
                    >
                      <Smartphone size={14} />
                      <span>Visit noor-app.my.id</span>
                      <ArrowUpRight size={14} />
                    </a>

                    <div className="flex items-center gap-3 font-mono text-xs text-[#B5C0D6] pl-1">
                      <a
                        href={NOOR_RELEASE.privacyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#F3DFB8] transition-colors"
                      >
                        <span>Privacy</span>
                        <ArrowUpRight size={12} />
                      </a>
                      <span className="text-white/25">·</span>
                      <a
                        href={NOOR_RELEASE.termsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#F3DFB8] transition-colors"
                      >
                        <span>Terms</span>
                        <ArrowUpRight size={12} />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Noor Interactive Screenshot Frame */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="rounded-2xl border border-white/10 bg-[#050914] p-4 flex flex-col items-center">
                    {activeNoorShot.orientation === 'portrait' ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxShot({
                            src: activeNoorShot.src,
                            caption: activeNoorShot.caption,
                            title: `Noor — ${activeNoorShot.label}`,
                          })
                        }
                        aria-label={`Inspect ${activeNoorShot.label} fullscreen`}
                        className="w-[210px] sm:w-[232px] overflow-hidden rounded-[26px] border-2 border-[#E8C682]/35 bg-[#040710] shadow-2xl cursor-zoom-in"
                      >
                        <img
                          src={activeNoorShot.src}
                          alt={activeNoorShot.caption}
                          width={464}
                          height={960}
                          className="w-full aspect-[9/19.2] object-cover object-top"
                        />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxShot({
                            src: activeNoorShot.src,
                            caption: activeNoorShot.caption,
                            title: `Noor — ${activeNoorShot.label}`,
                          })
                        }
                        aria-label={`Inspect ${activeNoorShot.label} fullscreen`}
                        className="w-full overflow-hidden rounded-xl border-2 border-[#E8C682]/35 bg-[#040710] shadow-2xl cursor-zoom-in"
                      >
                        <img
                          src={activeNoorShot.src}
                          alt={activeNoorShot.caption}
                          width={960}
                          height={540}
                          className="w-full aspect-video object-cover"
                        />
                      </button>
                    )}

                    <p className="mt-3 text-center text-xs text-[#B8C2D4]">
                      <span className="font-mono font-semibold text-[#F3DFB8]">
                        {activeNoorShot.label}:
                      </span>{' '}
                      {activeNoorShot.caption}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {NOOR_RELEASE.screenshots.map((shot, idx) => {
                      const selected = idx === activeNoorIdx;
                      return (
                        <button
                          key={shot.id}
                          type="button"
                          onClick={() => setActiveNoorIdx(idx)}
                          aria-pressed={selected}
                          className={`rounded-lg border px-2 py-2 text-left font-mono text-[10px] transition-colors cursor-pointer ${
                            selected
                              ? 'border-[#E8C682] bg-[#0F1627] text-[#F3DFB8]'
                              : 'border-white/10 bg-[#050914] text-[#9AA6BE] hover:border-white/25 hover:text-[#E2E8F5]'
                          }`}
                        >
                          {shot.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* ── RELEASE 03: STUDIO LABS (IN DEVELOPMENT) ── */}
          <article className="rounded-2xl border border-white/10 bg-[#070B16] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E8C682]/30 bg-[#0B101D] text-[#E8C682]">
                <FlaskConical size={20} />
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
        <section className="border-y border-white/10 bg-[#060A14]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C682]">
              Engineering Standard
            </p>
            <h2 className="mt-2 font-brand text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#F7F9FD]">
              Studio Principles
            </h2>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
              {STUDIO_PRINCIPLES.map((item) => (
                <div
                  key={item.index}
                  className="rounded-2xl border border-white/10 bg-[#0A0F1D] p-6 space-y-2.5"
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
        <footer id="studio-support" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="rounded-3xl border border-[#E8C682]/25 bg-[#080D1A] p-6 sm:p-8 lg:p-10">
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
                <div className="rounded-xl border border-white/10 bg-[#040710] p-3.5 space-y-3">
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

      {/* Lightbox Modal for Screenshots */}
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
