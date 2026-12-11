import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Folder,
  FolderOpen,
  Laptop,
  List,
} from 'lucide-react';
import type { Project } from '../../types';

interface VibeCoderPortfolioSectionProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

interface FolderGroup {
  id: string;
  tabLabel: string;
  heading: string;
  blurb: string;
  noteText: string;
  noteColor: string;
  flipLayout?: boolean;
  projects: Project[];
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function mapRange(v: number, inMin: number, inMax: number) {
  return clamp01((v - inMin) / (inMax - inMin));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function makeWindowFilename(project: Project): string {
  const base = project.title
    .split('—')[0]
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const ext =
    project.category === 'mobile'
      ? '.ipa'
      : project.category === 'api'
      ? '.api'
      : project.category === 'saas'
      ? '.app'
      : '.web';
  return `${base || 'project'}${ext}`;
}

export default function VibeCoderPortfolioSection({
  projects,
  onSelectProject,
}: VibeCoderPortfolioSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const folderWrapRef = useRef<HTMLDivElement>(null);
  const folderFlapRef = useRef<HTMLDivElement>(null);
  const peekCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tunnelRingsRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeFolderIdx, setActiveFolderIdx] = useState(0);
  const [mobileFolderIdx, setMobileFolderIdx] = useState(0);
  const [showFullDirectory, setShowFullDirectory] = useState(false);

  const folderGroups: FolderGroup[] = useMemo(() => {
    const aiKeywords = /ai|llm|agent|lunad|rekrut|scraper|omnipipe|face/i;
    const aiProjects = projects.filter(
      (p) =>
        aiKeywords.test(p.title) ||
        p.techStack?.some((t) => /ai|llm|agent|mcp|puppeteer|playwright/i.test(t))
    );
    const saasErp = projects.filter((p) => p.category === 'saas');
    const mobileApps = projects.filter((p) => p.category === 'mobile');
    const webAndApi = projects.filter((p) => p.category === 'web' || p.category === 'api');

    return [
      {
        id: 'saas',
        tabLabel: 'SaaS & ERP',
        heading: 'SAAS & ERP SYSTEMS',
        blurb: 'Business platforms built for daily operations — databases, inventory, finance, and multi-branch teams.',
        noteText: 'Real production tools used by real operations teams.',
        noteColor: 'bg-[#F3E5B8] text-[#161614]',
        projects: saasErp.slice(0, 2),
      },
      {
        id: 'ai',
        tabLabel: 'AI & Automation',
        heading: 'AI & AUTOMATION',
        blurb: 'Practical LLM agents, document search, and automated hiring or lead pipelines that save hours every week.',
        noteText: 'Built with guardrails so AI never breaks production.',
        noteColor: 'bg-[#D6F5E3] text-[#053B2C]',
        flipLayout: true,
        projects: (aiProjects.length ? aiProjects : projects).slice(0, 2),
      },
      {
        id: 'mobile',
        tabLabel: 'Mobile Apps',
        heading: 'FLUTTER MOBILE',
        blurb: 'Single-codebase iOS & Android apps with offline sync, face liveness anti-spoofing, and live GPS tracking.',
        noteText: 'Smooth 60fps UI that works even on weak field signal.',
        noteColor: 'bg-[#FCE7CF] text-[#3B2611]',
        projects: mobileApps.slice(0, 2),
      },
      {
        id: 'web',
        tabLabel: 'Web & APIs',
        heading: 'WEB & DATA APIS',
        blurb: 'Fast portals, customer catalogs, and high-throughput backend pipelines designed to stay reliable.',
        noteText: 'Clean APIs & databases your team can scale.',
        noteColor: 'bg-[#E3ECFA] text-[#14233C]',
        flipLayout: true,
        projects: (webAndApi.length ? webAndApi : projects.slice(-2)).slice(0, 2),
      },
    ];
  }, [projects]);

  const peekProjects = useMemo(() => projects.slice(0, 3), [projects]);

  // Single lightweight GPU scroll choreography loop (desktop lg+ only, zero state thrash)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktopMq = window.matchMedia('(min-width: 1024px)');
    if (reduced) return;

    let rafId = 0;
    let ticking = false;
    let lastActiveIdx = 0;

    const update = () => {
      ticking = false;
      const el = sectionRef.current;
      if (!el || !desktopMq.matches) return;

      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      const p = clamp01(-rect.top / totalScrollable);

      // Phase A: Closed folder -> flap open -> portal zoom (p: 0.00 -> 0.36)
      const openP = easeOutCubic(mapRange(p, 0.03, 0.22));
      const zoomP = easeOutCubic(mapRange(p, 0.21, 0.36));

      if (headingRef.current) {
        const hOpacity = 1 - mapRange(p, 0.02, 0.16);
        headingRef.current.style.opacity = hOpacity.toFixed(3);
        headingRef.current.style.transform = `translate3d(0, ${(-openP * 32).toFixed(1)}px, 0)`;
      }

      if (folderWrapRef.current) {
        const fScale = 1 + zoomP * 1.9;
        const fOpacity = 1 - mapRange(p, 0.27, 0.36);
        folderWrapRef.current.style.transform = `translate3d(0, ${(zoomP * 28).toFixed(1)}px, 0) scale(${fScale.toFixed(3)})`;
        folderWrapRef.current.style.opacity = fOpacity.toFixed(3);
        folderWrapRef.current.style.pointerEvents = fOpacity > 0.15 ? 'auto' : 'none';
      }

      if (folderFlapRef.current) {
        const rotX = -openP * 62;
        folderFlapRef.current.style.transform = `perspective(900px) rotateX(${rotX.toFixed(1)}deg)`;
      }

      // Fan out the 3 peeking project sheets as flap opens
      const fanAngles = [-11, 0, 11];
      const fanX = [-68, 0, 68];
      peekCardRefs.current.forEach((card, i) => {
        if (!card) return;
        const liftY = -12 - openP * (i === 1 ? 72 : 56) - zoomP * 40;
        const rot = fanAngles[i] * openP;
        const tx = fanX[i] * openP;
        card.style.transform = `translate3d(${tx.toFixed(1)}px, ${liftY.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      });

      if (tunnelRingsRef.current) {
        const ringOp = mapRange(p, 0.14, 0.34);
        tunnelRingsRef.current.style.opacity = ringOp.toFixed(3);
      }

      // Phase B: Workspace fade-in + 4-Folder Z-Depth Tunnel (p: 0.33 -> 1.00)
      const wsOp = mapRange(p, 0.32, 0.40);
      if (workspaceRef.current) {
        workspaceRef.current.style.opacity = wsOp.toFixed(3);
        workspaceRef.current.style.pointerEvents = wsOp > 0.4 ? 'auto' : 'none';
      }

      const folderCount = folderGroups.length;
      const tunnelP = mapRange(p, 0.38, 0.96);
      const floatIdx = tunnelP * (folderCount - 1);
      const nearestIdx = Math.round(floatIdx);
      if (nearestIdx !== lastActiveIdx) {
        lastActiveIdx = nearestIdx;
        setActiveFolderIdx(nearestIdx);
      }

      layerRefs.current.forEach((layer, idx) => {
        if (!layer) return;
        const delta = idx - floatIdx; // 0 = active, >0 = deeper behind, <0 = flying past camera
        let scale = 1;
        let opacity = 1;
        let ty = 0;

        if (delta >= 0) {
          // Upcoming folder sitting deeper inside the Z-tunnel
          scale = Math.max(0.74, 1 - delta * 0.15);
          opacity = delta > 1.35 ? 0 : Math.max(0, 1 - delta * 0.78);
          ty = -delta * 18;
        } else {
          // Outgoing folder zooming forward past camera
          const out = Math.abs(delta);
          scale = 1 + out * 0.18;
          opacity = Math.max(0, 1 - out * 1.45);
          ty = out * 14;
        }

        layer.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        layer.style.opacity = opacity.toFixed(3);
        layer.style.pointerEvents = Math.abs(delta) < 0.38 && wsOp > 0.5 ? 'auto' : 'none';
        layer.style.zIndex = String(20 - Math.round(Math.abs(delta) * 5));
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [folderGroups.length]);

  const jumpToFolder = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
    const folderCount = folderGroups.length;
    const targetTunnelP = folderCount > 1 ? idx / (folderCount - 1) : 0;
    const targetP = 0.38 + targetTunnelP * (0.96 - 0.38);
    const targetY = el.offsetTop + targetP * totalScrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const scrollIntoWorkspace = () => jumpToFolder(0);

  return (
    <section id="projects" className="relative bg-[#073B2E] text-[#FAF8F4]">
      {/* ═══════════════════════════════════════════════════════════════════
          DESKTOP PINNED 3D FOLDER -> Z-DEPTH TUNNEL STAGE (lg+)
          ═══════════════════════════════════════════════════════════════════ */}
      <div
        ref={sectionRef as React.RefObject<HTMLDivElement>}
        className="hidden lg:block relative h-[420vh]"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-center">
          {/* Subtle Architectural Blueprint Grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(243,234,214,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,234,214,0.35) 1px, transparent 1px)',
              backgroundSize: '42px 42px',
            }}
            aria-hidden="true"
          />

          {/* Receding Concentric Z-Tunnel Rings */}
          <div
            ref={tunnelRingsRef}
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0"
            aria-hidden="true"
          >
            <div className="w-[92vw] h-[78vh] rounded-[36px] border border-[#E5C98B]/20" />
            <div className="absolute w-[74vw] h-[60vh] rounded-[30px] border border-[#E5C98B]/14" />
            <div className="absolute w-[54vw] h-[42vh] rounded-[24px] border border-[#E5C98B]/10" />
          </div>

          {/* STAGE 1–3: Closed Tactile Folder -> Opens & Zooms Into Workspace */}
          <div className="relative z-30 flex flex-col items-center justify-center px-6">
            <div ref={headingRef} className="text-center mb-10 will-change-transform">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5C98B] mb-2">
                Selected work
              </p>
              <h2 className="font-brand text-5xl xl:text-6xl font-semibold tracking-[-0.03em] text-[#FAF8F4]">
                Real shipped systems.
              </h2>
              <p className="mt-2.5 text-sm text-[#FAF8F4]/70 max-w-md mx-auto">
                Four folders of production projects. Scroll down to open the folder — click any window to inspect full details.
              </p>
            </div>

            {/* 3D Interactive Folder */}
            <div
              ref={folderWrapRef}
              onClick={scrollIntoWorkspace}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  scrollIntoWorkspace();
                }
              }}
              style={{ cursor: 'pointer' }}
              className="relative w-[330px] h-[228px] will-change-transform group"
              title="Scroll or click to open portfolio folder"
            >
              {/* Back Folder Plate + Top Tab */}
              <div className="absolute inset-0 rounded-[22px] bg-[#C9B382] border-2 border-[#141413]/25 shadow-[0_30px_70px_-18px_rgba(0,0,0,0.5)]">
                <div className="absolute -top-5 left-0 w-32 h-8 rounded-t-[14px] bg-[#C9B382] border-t-2 border-x-2 border-[#141413]/20 flex items-center px-3.5">
                  <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#073B2E]">
                    WORK / 17
                  </span>
                </div>
              </div>

              {/* 3 Real Peeking Project Thumbnails Inside Folder */}
              <div className="absolute inset-x-4 top-2 h-36 flex items-end justify-center pointer-events-none">
                {peekProjects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    ref={(el) => {
                      peekCardRefs.current[idx] = el;
                    }}
                    className="absolute w-[150px] aspect-[16/10] rounded-xl border-2 border-[#FAF8F4] bg-[#FAF8F4] shadow-lg overflow-hidden will-change-transform"
                    style={{
                      zIndex: idx === 1 ? 3 : 2,
                      transform: `translate3d(${(idx - 1) * 44}px, ${idx === 1 ? -16 : -10}px, 0) rotate(${(idx - 1) * 4}deg)`,
                    }}
                  >
                    {proj.image ? (
                      <img
                        src={proj.image}
                        alt={proj.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : null}
                  </div>
                ))}
              </div>

              {/* Front Hinged Folder Flap (Rotates Open in 3D on Scroll) */}
              <div
                ref={folderFlapRef}
                className="absolute inset-x-0 bottom-0 h-[196px] rounded-[22px] bg-gradient-to-br from-[#F7EED7] via-[#EFE0BA] to-[#E2CB96] border-2 border-[#141413]/20 p-6 flex flex-col justify-between origin-bottom will-change-transform shadow-[0_14px_30px_-10px_rgba(0,0,0,0.35)]"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-brand text-[22px] font-semibold text-[#161614] leading-[1.05] tracking-[-0.02em]">
                      <span className="text-[#065F46]">B</span>ramastyo
                      <br />
                      <span className="text-[#065F46]">P</span>ortfolio
                    </p>
                  </div>
                  <FolderOpen size={20} className="text-[#065F46] opacity-80" />
                </div>

                {/* Subtle Architectural Checker Accent & Scroll Hint */}
                <div className="flex items-end justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4A463B]">
                    Scroll to open ↓
                  </span>
                  <div className="grid grid-cols-6 gap-1 opacity-75" aria-hidden="true">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <span
                        key={i}
                        className={`h-2 w-2 rounded-[2px] ${
                          (i + Math.floor(i / 6)) % 2 === 0 ? 'bg-[#065F46]' : 'bg-transparent'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* STAGE 4: Pinned OS Workspace Inside the Opened Folder */}
          <div
            ref={workspaceRef}
            className="absolute inset-0 z-20 flex flex-col opacity-0 pointer-events-none"
          >
            {/* Sticky Folder Breadcrumb & Category Tabs */}
            <div className="pt-20 pb-4 px-6 xl:px-10 relative z-40">
              <div className="shell max-w-6xl px-0 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 backdrop-blur-md px-3.5 py-1.5 font-mono text-[11.5px] font-medium text-[#FAF8F4]">
                    <Folder size={13} className="text-[#E5C98B]" />
                    Bramastyo / Work
                  </span>

                  {folderGroups.map((group, idx) => {
                    const active = activeFolderIdx === idx;
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => jumpToFolder(idx)}
                        className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'border-[#E5C98B] bg-[#E5C98B] text-[#073B2E] shadow-[0_6px_18px_-6px_rgba(229,201,139,0.5)]'
                            : 'border-white/20 bg-[#052D23]/75 text-white/85 hover:bg-white/15 hover:text-white'
                        }`}
                      >
                        {group.tabLabel}
                      </button>
                    );
                  })}
                </div>

                <a
                  href="#all-projects-archive"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowFullDirectory(true);
                    document
                      .getElementById('all-projects-archive')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#FAF8F4] hover:bg-white hover:text-[#073B2E] transition-colors cursor-pointer shrink-0"
                >
                  <List size={13} />
                  <span>All {projects.length} projects</span>
                </a>
              </div>
            </div>

            {/* Z-Depth Tunnel Stage Holding All 4 Folder Layers */}
            <div className="relative flex-1 flex items-center justify-center px-6 xl:px-10 pb-10">
              {folderGroups.map((group, idx) => (
                <div
                  key={group.id}
                  ref={(el) => {
                    layerRefs.current[idx] = el;
                  }}
                  className="absolute inset-0 flex items-center justify-center px-6 xl:px-10 pb-8 will-change-transform"
                >
                  <div className="shell max-w-6xl px-0 grid grid-cols-12 gap-8 items-center">
                    {/* Folder Title & Context */}
                    <div
                      className={`col-span-4 space-y-3 ${
                        group.flipLayout ? 'order-2 text-right' : 'order-1 text-left'
                      }`}
                    >
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E5C98B] block">
                        Folder 0{idx + 1} / 0{folderGroups.length}
                      </span>
                      <h3 className="font-brand text-4xl xl:text-[44px] font-semibold leading-[1.02] tracking-[-0.025em] text-[#FAF8F4]">
                        {group.heading}
                      </h3>
                      <p className="text-[14px] text-[#FAF8F4]/75 leading-relaxed">
                        {group.blurb}
                      </p>

                      {/* Floating Editorial Sticky Note */}
                      <div
                        className={`pt-2 inline-block ${
                          group.flipLayout ? 'ml-auto' : ''
                        }`}
                      >
                        <div
                          className={`rounded-xl px-4 py-2.5 text-xs font-semibold shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] max-w-[240px] text-left ${
                            group.noteColor
                          } ${group.flipLayout ? 'rotate-2' : '-rotate-2'}`}
                        >
                          {group.noteText}
                        </div>
                      </div>
                    </div>

                    {/* OS-Style Project Windows */}
                    <div
                      className={`col-span-8 grid grid-cols-2 gap-6 items-center ${
                        group.flipLayout ? 'order-1' : 'order-2'
                      }`}
                    >
                      {group.projects.map((proj, pIdx) => {
                        const leadMetric = proj.metrics?.[0];
                        return (
                          <article
                            key={proj.id}
                            role="button"
                            tabIndex={0}
                            data-tilt="3.5"
                            onClick={() => onSelectProject(proj)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onSelectProject(proj);
                              }
                            }}
                            style={{ cursor: 'zoom-in' }}
                            className={`group rounded-2xl border-2 border-[#161614]/25 bg-[#FAF8F4] text-[#161614] shadow-[0_26px_54px_-18px_rgba(0,0,0,0.48)] overflow-hidden transition-shadow hover:shadow-[0_34px_64px_-16px_rgba(0,0,0,0.62)] ${
                              pIdx === 0 ? '-rotate-[1.2deg]' : 'rotate-[1.4deg] translate-y-4'
                            }`}
                          >
                            {/* Retro-Refined OS Window Titlebar */}
                            <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-[#E5DEC9] bg-[#F2EDE3]">
                              <span className="font-mono text-[10.5px] font-medium text-[#4A4944] truncate">
                                {makeWindowFilename(proj)}
                              </span>
                              <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                                <span className="h-2.5 w-2.5 rounded-[3px] border border-[#161614]/25 bg-white" />
                                <span className="h-2.5 w-2.5 rounded-[3px] border border-[#161614]/25 bg-white" />
                                <span className="h-2.5 w-2.5 rounded-[3px] bg-[#065F46]" />
                              </div>
                            </div>

                            {/* Screenshot */}
                            <div className="relative aspect-[16/10] w-full bg-[#EAE4D8] overflow-hidden">
                              {proj.image ? (
                                <img
                                  src={proj.image}
                                  alt={proj.title}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-[#9A9488]">
                                  <Laptop size={24} />
                                </div>
                              )}
                            </div>

                            {/* Compact Case Study Caption */}
                            <div className="p-4 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <h4 className="font-sans text-[14.5px] font-bold text-[#161614] group-hover:text-[#065F46] transition-colors truncate">
                                  {proj.title.split('—')[0].trim()}
                                </h4>
                                <ArrowUpRight
                                  size={14}
                                  className="text-[#065F46] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                                />
                              </div>
                              <p className="text-[12px] text-[#5B5850] line-clamp-2 leading-relaxed">
                                {proj.description}
                              </p>
                              <div className="pt-1.5 flex items-center justify-between font-mono text-[10px] text-[#7D786E]">
                                <span className="truncate">
                                  {proj.techStack?.slice(0, 3).join(' · ')}
                                </span>
                                {leadMetric && (
                                  <span className="text-[#065F46] font-semibold shrink-0 ml-2">
                                    {leadMetric.value}
                                  </span>
                                )}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          MOBILE / TABLET CLEAN INTERACTIVE FOLDER VIEW (< lg)
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="lg:hidden py-14 px-4 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(243,234,214,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,234,214,0.35) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <div className="space-y-1.5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#E5C98B]">
              Selected work · 4 Folders
            </p>
            <h2 className="font-brand text-3xl font-semibold text-[#FAF8F4]">
              Real shipped systems.
            </h2>
            <p className="text-xs text-[#FAF8F4]/75">
              Tap a folder to explore — tap any window for full details.
            </p>
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {folderGroups.map((g, idx) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setMobileFolderIdx(idx)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  mobileFolderIdx === idx
                    ? 'border-[#E5C98B] bg-[#E5C98B] text-[#073B2E]'
                    : 'border-white/20 bg-white/10 text-white/85'
                }`}
              >
                {g.tabLabel}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {folderGroups[mobileFolderIdx]?.projects.map((proj) => (
              <article
                key={proj.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectProject(proj)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(proj);
                  }
                }}
                className="rounded-2xl border border-white/20 bg-[#FAF8F4] text-[#161614] overflow-hidden shadow-lg cursor-pointer"
              >
                <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#E5DEC9] bg-[#F2EDE3]">
                  <span className="font-mono text-[10px] text-[#57544D] truncate">
                    {makeWindowFilename(proj)}
                  </span>
                  <div className="flex gap-1">
                    <span className="h-2 w-2 rounded-[2px] border border-[#161614]/25 bg-white" />
                    <span className="h-2 w-2 rounded-[2px] bg-[#065F46]" />
                  </div>
                </div>
                {proj.image && (
                  <div className="aspect-[16/10] bg-[#EAE4D8] overflow-hidden">
                    <img
                      src={proj.image}
                      alt={proj.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                )}
                <div className="p-3.5 space-y-1">
                  <h3 className="font-sans text-sm font-bold text-[#161614] line-clamp-1">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-[#5B5850] line-clamp-2">{proj.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          COMPLETE 17-PROJECT ARCHIVE DRAWER (Always 1 Click Away)
          ═══════════════════════════════════════════════════════════════════ */}
      <div id="all-projects-archive" className="bg-[#FAF8F4] text-[#161614] border-b border-[#E6DFD2]">
        <div className="shell max-w-6xl py-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#5B5850]">
                Want to inspect all <strong className="text-[#161614]">{projects.length} shipped projects</strong> in one place?
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowFullDirectory((prev) => !prev)}
              data-magnet="0.16"
              className="inline-flex items-center gap-2 rounded-full border border-[#D8D0C1] bg-white px-4 py-2 text-xs font-semibold text-[#161614] hover:border-[#065F46] hover:text-[#065F46] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>{showFullDirectory ? 'Hide full project index' : `Open full index (${projects.length} projects)`}</span>
              {showFullDirectory ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>

          {showFullDirectory && (
            <div className="mt-5 border-t border-[#DFD8CA] divide-y divide-[#EAE4D8] animate-fadeIn">
              {projects.map((project, idx) => {
                const leadMetric = project.metrics?.[0];
                return (
                  <div
                    key={project.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectProject(project)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectProject(project);
                      }
                    }}
                    style={{ cursor: 'zoom-in' }}
                    className="group grid grid-cols-1 md:grid-cols-12 items-center gap-3 py-3 px-2 hover:bg-[#F3EFE6]/70 transition-colors rounded-lg"
                  >
                    <div className="md:col-span-6 flex items-center gap-3 min-w-0">
                      <span className="hidden sm:inline font-mono text-[10.5px] text-[#9A9488] w-5 shrink-0 tabular">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="h-10 w-16 shrink-0 rounded-lg border border-[#E5DEC9] bg-[#F2EDE3] overflow-hidden">
                        {project.image ? (
                          <img
                            src={project.image}
                            alt={project.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#9A9488]">
                            <Laptop size={14} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-sans text-[13.5px] font-semibold text-[#161614] group-hover:text-[#065F46] transition-colors truncate">
                          {project.title}
                        </h4>
                        <p className="text-[11.5px] text-[#6E6A61] truncate">{project.description}</p>
                      </div>
                    </div>

                    <div className="md:col-span-4 font-mono text-[10.5px] text-[#7D786E] truncate">
                      <span className="uppercase">{project.category}</span>
                      {leadMetric ? (
                        <span className="text-[#065F46] font-medium"> · {leadMetric.value}</span>
                      ) : null}
                    </div>

                    <div className="md:col-span-2 flex items-center justify-end gap-2 text-xs font-medium text-[#161614] group-hover:text-[#065F46]">
                      <span>Inspect</span>
                      <ArrowUpRight size={13} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
