import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Laptop,
  List,
} from 'lucide-react';
import type { Project } from '../../types';
import type { LaptopSceneHandle } from './laptop/createLaptopScene';
import { getCompactThumbUrl } from '../../utils/imageThumb';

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
  projects: Project[];
}

const TUNNEL_START_P = 0.28;
const TUNNEL_END_P = 0.98;

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function mapRange(v: number, inMin: number, inMax: number) {
  return clamp01((v - inMin) / (inMax - inMin));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Wide dwell-plateau curve:
 * Each folder locks completely steady (0 blur, 100% crisp) across ~68% of its scroll segment,
 * then smoothly eases into the next folder over the remaining ~32% transition band.
 */
function mapTunnelToPlateauFloatIdx(tunnelP: number, count: number): number {
  if (count <= 1) return 0;
  const t = clamp01(tunnelP);
  const seg = 1 / count;
  const transHalf = seg * 0.16;

  for (let i = 0; i < count - 1; i++) {
    const boundary = (i + 1) * seg;
    const start = boundary - transHalf;
    const end = boundary + transHalf;
    if (t < start) return i;
    if (t <= end) {
      const u = (t - start) / (end - start);
      const eased = u * u * (3 - 2 * u); // smoothstep
      return i + eased;
    }
  }
  return count - 1;
}

function getPlateauCenterTunnelP(idx: number, count: number): number {
  if (count <= 1) return 0;
  return (idx + 0.5) / count;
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
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const folderStageRef = useRef<HTMLDivElement>(null);
  const folderCanvasRef = useRef<HTMLCanvasElement>(null);
  const laptopSceneRef = useRef<LaptopSceneHandle | null>(null);
  const tunnelRingsRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeFolderIdx, setActiveFolderIdx] = useState(0);
  const [mobileFolderIdx, setMobileFolderIdx] = useState(0);
  const [showFullDirectory, setShowFullDirectory] = useState(false);

  // Partition 100% of ALL projects into 4 mutually exclusive folders (0 dropped, 0 duplicated)
  const folderGroups: FolderGroup[] = useMemo(() => {
    const usedIds = new Set<string>();
    const aiKeywords = /ai|llm|agent|lunad|rekrut|reflexo|dbram|mcp/i;

    const mobileApps = projects.filter((p) => p.category === 'mobile');
    mobileApps.forEach((p) => usedIds.add(p.id));

    const aiProjects = projects.filter(
      (p) =>
        !usedIds.has(p.id) &&
        (aiKeywords.test(p.title) ||
          p.techStack?.some((t) => /\b(ai|llm|mcp|agent|rag)\b/i.test(t)))
    );
    aiProjects.forEach((p) => usedIds.add(p.id));

    const saasErp = projects.filter((p) => !usedIds.has(p.id) && p.category === 'saas');
    saasErp.forEach((p) => usedIds.add(p.id));

    const webAndApi = projects.filter((p) => !usedIds.has(p.id));

    return [
      {
        id: 'saas',
        tabLabel: 'SaaS & ERP',
        heading: 'SaaS & ERP Systems',
        blurb:
          'Business platforms built for daily operations — finance, warehouse, HR attendance, and multi-branch teams.',
        noteText: 'Production systems running daily business operations.',
        noteColor: 'bg-[#F7F3E8] text-[#171A17] border border-[#DFD8C8]',
        projects: saasErp,
      },
      {
        id: 'ai',
        tabLabel: 'AI & Automation',
        heading: 'AI & Automation',
        blurb:
          'Practical LLM agents, MCP database hubs, automated hiring pipelines, and AI-assisted business workflows.',
        noteText: 'Built with guardrails so AI stays reliable in production.',
        noteColor: 'bg-[#F7F3E8] text-[#171A17] border border-[#DFD8C8]',
        projects: aiProjects,
      },
      {
        id: 'mobile',
        tabLabel: 'Mobile Apps',
        heading: 'Flutter Mobile',
        blurb:
          'Single-codebase iOS & Android apps with offline sync, face liveness anti-spoofing, and live GPS tracking.',
        noteText: 'Smooth 60fps mobile UX built for real field conditions.',
        noteColor: 'bg-[#F7F3E8] text-[#171A17] border border-[#DFD8C8]',
        projects: mobileApps,
      },
      {
        id: 'web',
        tabLabel: 'Web & APIs',
        heading: 'Web & Data APIs',
        blurb:
          'Interactive 3D dashboards and high-throughput backend scraping & data pipelines engineered for reliability.',
        noteText: 'Fast APIs & data pipelines your team can scale.',
        noteColor: 'bg-[#F7F3E8] text-[#171A17] border border-[#DFD8C8]',
        projects: webAndApi,
      },
    ].filter((g) => g.projects.length > 0);
  }, [projects]);

  const previewImages = useMemo(
    () => projects.slice(0, 3).map((p) => p.image || '').filter(Boolean),
    [projects]
  );

  // Lazy-boot REAL Three.js PBR 3D Scroll-Opening Laptop when user approaches #projects (0 initial TBT cost)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const desktopMq = window.matchMedia('(min-width: 1024px)');
    const stageEl = folderStageRef.current;
    const canvasEl = folderCanvasRef.current;
    if (!desktopMq.matches || !stageEl || !canvasEl || !('WebGL2RenderingContext' in window)) {
      return;
    }

    let cancelled = false;
    let mounted = false;

    const boot = async () => {
      if (mounted || cancelled) return;
      mounted = true;
      try {
        const { createLaptopScene } = await import('./laptop/createLaptopScene');
        if (cancelled || !folderCanvasRef.current || !folderStageRef.current) return;
        laptopSceneRef.current = createLaptopScene({
          canvas: folderCanvasRef.current,
          container: folderStageRef.current,
          previewImages,
          projectCount: projects.length,
        });
      } catch (err) {
        console.warn('[PortfolioLaptop3D] WebGL init skipped:', err);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void boot();
          io.disconnect();
        }
      },
      { rootMargin: '450px 0px' }
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    return () => {
      cancelled = true;
      io.disconnect();
      laptopSceneRef.current?.dispose();
      laptopSceneRef.current = null;
    };
  }, [previewImages, projects.length]);

  // Single lightweight GPU scroll choreography loop with wide dwell plateaus (desktop lg+ only)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktopMq = window.matchMedia('(min-width: 1024px)');
    if (reduced) return;

    let rafId = 0;
    let ticking = false;
    let lastActiveIdx = -1;

    const update = () => {
      ticking = false;
      const el = sectionRef.current;
      if (!el || !desktopMq.matches) return;

      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      const p = clamp01(-rect.top / totalScrollable);

      // Phase A: Closed 3D Laptop -> lid hinges smoothly open (0°->103°) -> portal zoom into Retina screen (p: 0.00 -> 0.27)
      const openP = easeOutCubic(mapRange(p, 0.01, 0.17));
      const zoomP = easeOutCubic(mapRange(p, 0.15, 0.27));

      laptopSceneRef.current?.setProgress(openP, zoomP);

      if (headingRef.current) {
        const hOpacity = 1 - mapRange(p, 0.01, 0.12);
        headingRef.current.style.opacity = hOpacity.toFixed(3);
        headingRef.current.style.transform = `translate3d(0, ${(-openP * 24).toFixed(1)}px, 0)`;
      }

      if (folderStageRef.current) {
        const fOpacity = 1 - mapRange(p, 0.19, 0.27);
        folderStageRef.current.style.opacity = fOpacity.toFixed(3);
        folderStageRef.current.style.pointerEvents = fOpacity > 0.15 ? 'auto' : 'none';
      }

      if (tunnelRingsRef.current) {
        const ringOp = mapRange(p, 0.12, 0.26);
        tunnelRingsRef.current.style.opacity = ringOp.toFixed(3);
      }

      // Phase B: Workspace fade-in + Plateau-Locked 4-Folder Stage (p: 0.24 -> 0.98)
      const wsOp = mapRange(p, 0.23, 0.29);
      if (workspaceRef.current) {
        workspaceRef.current.style.opacity = wsOp.toFixed(3);
        workspaceRef.current.style.pointerEvents = wsOp > 0.45 ? 'auto' : 'none';
      }

      const folderCount = folderGroups.length;
      const tunnelP = mapRange(p, TUNNEL_START_P, TUNNEL_END_P);
      const floatIdx = mapTunnelToPlateauFloatIdx(tunnelP, folderCount);
      const nearestIdx = Math.round(floatIdx);
      if (nearestIdx !== lastActiveIdx) {
        lastActiveIdx = nearestIdx;
        setActiveFolderIdx(nearestIdx);
      }

      // Clean plateau-locked depth transitions (100% razor sharp during entire dwell plateau!)
      layerRefs.current.forEach((layer, idx) => {
        if (!layer) return;
        const delta = idx - floatIdx;
        const absD = Math.abs(delta);
        let scale = 1;
        let opacity = 1;
        let ty = 0;

        if (absD < 0.005) {
          // Locked flat dwell plateau: zero scale drift, zero blur, 100% crisp & clickable
          scale = 1;
          opacity = 1;
          ty = 0;
        } else if (delta > 0) {
          scale = Math.max(0.92, 1 - delta * 0.08);
          opacity = delta >= 0.7 ? 0 : Math.pow(Math.max(0, 1 - delta / 0.7), 1.5);
          ty = delta * 18;
        } else {
          const out = Math.abs(delta);
          scale = 1 + out * 0.07;
          opacity = out >= 0.65 ? 0 : Math.pow(Math.max(0, 1 - out / 0.65), 1.5);
          ty = -out * 18;
        }

        layer.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        layer.style.opacity = opacity.toFixed(3);
        layer.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
        layer.style.pointerEvents = absD < 0.35 && wsOp > 0.5 ? 'auto' : 'none';
        layer.style.zIndex = String(20 - Math.round(absD * 5));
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

  // Exact document-coordinate jump right into the dead-center of folder `idx`'s dwell plateau
  const jumpToFolder = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const clampedIdx = Math.max(0, Math.min(folderGroups.length - 1, idx));
    const sectionDocTop = el.getBoundingClientRect().top + window.scrollY;
    const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
    const targetTunnelP = getPlateauCenterTunnelP(clampedIdx, folderGroups.length);
    const targetP = TUNNEL_START_P + targetTunnelP * (TUNNEL_END_P - TUNNEL_START_P);
    const targetY = sectionDocTop + targetP * totalScrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const handleFolderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
    const ny = ((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1;
    laptopSceneRef.current?.setPointer(nx, ny);
  };

  const handleFolderPointerLeave = () => {
    laptopSceneRef.current?.setPointer(0, 0);
  };

  return (
    <section id="projects" className="relative bg-[#063D2B] text-[#F7F3E8]">
      {/* ═══════════════════════════════════════════════════════════════════
          DESKTOP PINNED THREE.JS 3D FOLDER -> DWELL-LOCKED 4-FOLDER STAGE (lg+)
          ═══════════════════════════════════════════════════════════════════ */}
      <div ref={sectionRef} className="hidden lg:block relative h-[520vh]">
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

          {/* Subtle Concentric Tunnel Frame Rings */}
          <div
            ref={tunnelRingsRef}
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0"
            aria-hidden="true"
          >
            <div className="w-[92vw] h-[76vh] mt-14 rounded-[34px] border border-[#E5C98B]/20" />
            <div className="absolute w-[74vw] h-[58vh] mt-14 rounded-[28px] border border-[#E5C98B]/10" />
          </div>

          {/* STAGE 1–3: Heading + REAL Three.js 3D Folder */}
          <div className="relative z-30 flex flex-col items-center justify-center px-6 pt-12">
            <div ref={headingRef} className="text-center mb-3 will-change-transform">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5C98B] mb-2">
                Selected work · {projects.length} Shipped Projects
              </p>
              <h2 className="font-brand text-5xl xl:text-[54px] font-semibold tracking-[-0.03em] text-[#FAF8F4]">
                Real shipped systems.
              </h2>
              <p className="mt-2 text-sm text-[#FAF8F4]/75 max-w-md mx-auto">
                Scroll down to open the workstation and inspect all {projects.length} shipped production projects.
              </p>
            </div>

            {/* Real Three.js WebGL 3D Scroll-Opening Laptop Canvas */}
            <div
              ref={folderStageRef}
              onClick={() => jumpToFolder(0)}
              onPointerMove={handleFolderPointerMove}
              onPointerLeave={handleFolderPointerLeave}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  jumpToFolder(0);
                }
              }}
              style={{ cursor: 'pointer' }}
              className="relative w-[640px] h-[420px] max-w-[92vw] will-change-transform"
              title="Scroll or click to open 3D workstation"
            >
              <canvas
                ref={folderCanvasRef}
                className="w-full h-full block"
                aria-label="Interactive 3D scroll-opening laptop workstation"
              />
            </div>
          </div>

          {/* STAGE 4: Pinned OS Workspace Inside the Opened Folder */}
          <div
            ref={workspaceRef}
            className="absolute inset-0 z-20 flex flex-col opacity-0 pointer-events-none"
          >
            {/* Sticky Folder Breadcrumb & Category Tabs (Exact Clearance Below Solid Navbar) */}
            <div className="pt-[84px] pb-3 px-6 xl:px-10 relative z-40">
              <div className="shell max-w-6xl px-0 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-2 rounded-xl border border-[#E8E5D5]/20 bg-[#043524]/95 px-3.5 py-1.5 font-mono text-[11.5px] font-medium text-[#F7F3E8]">
                    <Laptop size={13} className="text-[#E5C98B]" />
                    Bramastyo / Work
                  </span>

                  {folderGroups.map((group, idx) => {
                    const active = activeFolderIdx === idx;
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => jumpToFolder(idx)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'border-[#F7F3E8] bg-[#F7F3E8] text-[#171A17] shadow-[0_6px_18px_-6px_rgba(0,0,0,0.35)]'
                            : 'border-[#E8E5D5]/20 bg-[#043524]/90 text-[#E4E8DD]/85 hover:bg-white/15 hover:text-white'
                        }`}
                      >
                        <span>{group.tabLabel}</span>
                        <span
                          className={`font-mono text-[10px] rounded px-1.5 py-0.5 tabular ${
                            active
                              ? 'bg-[#073B2E]/15 text-[#073B2E]'
                              : 'bg-white/10 text-white/75'
                          }`}
                        >
                          {group.projects.length}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Prev/Next + Full Index Jump */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center rounded-xl border border-[#E8E5D5]/20 bg-[#043524]/95 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => jumpToFolder(activeFolderIdx - 1)}
                      disabled={activeFolderIdx <= 0}
                      title="Previous folder"
                      className="px-2.5 py-1.5 text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <span className="font-mono text-[10.5px] text-white/60 px-1.5 tabular border-x border-white/10">
                      {activeFolderIdx + 1}/{folderGroups.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => jumpToFolder(activeFolderIdx + 1)}
                      disabled={activeFolderIdx >= folderGroups.length - 1}
                      title="Next folder"
                      className="px-2.5 py-1.5 text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <ChevronRight size={14} />
                    </button>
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
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E5D5]/20 bg-[#043524]/95 px-3 py-1.5 text-xs font-medium text-[#F7F3E8] hover:bg-[#F7F3E8] hover:text-[#171A17] transition-colors cursor-pointer"
                  >
                    <List size={13} />
                    <span>All {projects.length}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Plateau-Locked Clean Folder Stage (ALL 17 Projects Directly Browsable!) */}
            <div className="relative flex-1 flex items-center justify-center px-6 xl:px-10 pb-6">
              {folderGroups.map((group, idx) => {
                const count = group.projects.length;
                const isDense = count >= 5; // 5-6 projects -> 3x2 grid
                const isMedium = count >= 3 && count <= 4; // 3-4 projects -> 2x2 grid

                return (
                  <div
                    key={group.id}
                    ref={(el) => {
                      layerRefs.current[idx] = el;
                    }}
                    className="absolute inset-0 flex items-center justify-center px-6 xl:px-10 pb-5 will-change-transform"
                  >
                    <div className="shell max-w-6xl px-0 grid grid-cols-12 gap-7 items-center">
                      {/* Left Column (3-4 cols): Folder Title & Context */}
                      <div className={`${isDense ? 'col-span-3' : 'col-span-4'} space-y-3`}>
                        <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#E5C98B]">
                          <span>Folder 0{idx + 1} / 0{folderGroups.length}</span>
                          <span className="text-white/60">·</span>
                          <span className="text-white/80">{count} projects</span>
                        </div>

                        <h3 className="font-brand text-3xl xl:text-[40px] font-semibold leading-[1.06] tracking-[-0.025em] text-[#FAF8F4]">
                          {group.heading}
                        </h3>

                        <p className="text-[13px] text-[#FAF8F4]/80 leading-relaxed">
                          {group.blurb}
                        </p>

                        <div className="pt-1">
                          <div
                            className={`inline-block rounded-xl px-3.5 py-2 text-[11.5px] font-semibold shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] max-w-[240px] ${group.noteColor}`}
                          >
                            {group.noteText}
                          </div>
                        </div>
                      </div>

                      {/* Right Column (8-9 cols): ALL Projects in This Folder! */}
                      <div
                        className={`${isDense ? 'col-span-9 grid-cols-3 gap-3.5' : isMedium ? 'col-span-8 grid-cols-2 gap-4' : 'col-span-8 grid-cols-2 gap-6'} grid items-stretch`}
                      >
                        {group.projects.map((proj) => {
                          const leadMetric = proj.metrics?.[0];
                          return (
                            <div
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
                              style={{ cursor: 'pointer' }}
                              className="group flex flex-col rounded-2xl border border-[#161614]/25 bg-[#FAF8F4] text-[#161614] shadow-[0_20px_42px_-16px_rgba(0,0,0,0.48)] overflow-hidden transition-transform duration-200 hover:-translate-y-1"
                            >
                              {/* Clean OS Titlebar */}
                              <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[#E5DEC9] bg-[#F2EDE3]">
                                <span className="font-mono text-[10px] font-medium text-[#4A4944] truncate">
                                  {makeWindowFilename(proj)}
                                </span>
                                <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                                  <span className="h-2 w-2 rounded-[2px] border border-[#161614]/25 bg-white" />
                                  <span className="h-2 w-2 rounded-[2px] bg-[#065F46]" />
                                </div>
                              </div>

                              {/* Screenshot */}
                              <div
                                className={`relative w-full bg-[#EAE4D8] overflow-hidden ${
                                  isDense
                                    ? 'aspect-[16/9]'
                                    : isMedium
                                    ? 'aspect-[16/9]'
                                    : 'aspect-[16/10]'
                                }`}
                              >
                                {proj.image ? (
                                  <img
                                    src={getCompactThumbUrl(proj.image) || proj.image}
                                    srcSet={
                                      getCompactThumbUrl(proj.image) && getCompactThumbUrl(proj.image) !== proj.image
                                        ? `${getCompactThumbUrl(proj.image)} 480w, ${proj.image} 960w`
                                        : undefined
                                    }
                                    sizes="(max-width: 1280px) 280px, 340px"
                                    alt={proj.title}
                                    width={480}
                                    height={270}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center text-[#9A9488]">
                                    <Laptop size={22} />
                                  </div>
                                )}
                              </div>

                              {/* Clean Case Study Caption */}
                              <div
                                className={`flex-1 flex flex-col justify-between gap-1.5 ${
                                  isDense ? 'p-2.5' : isMedium ? 'p-3' : 'p-4'
                                }`}
                              >
                                <div className="space-y-0.5">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <h4
                                      className={`font-sans font-bold text-[#161614] group-hover:text-[#065F46] transition-colors truncate ${
                                        isDense ? 'text-[13px]' : 'text-[14px]'
                                      }`}
                                    >
                                      {proj.title.split('—')[0].trim()}
                                    </h4>
                                    <ArrowUpRight
                                      size={13}
                                      className="text-[#065F46] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                                    />
                                  </div>
                                  <p
                                    className={`text-[#5B5850] leading-snug ${
                                      isDense
                                        ? 'text-[11px] line-clamp-1'
                                        : 'text-[12px] line-clamp-2'
                                    }`}
                                  >
                                    {proj.description}
                                  </p>
                                </div>

                                <div className="pt-1.5 border-t border-[#EFEAE0] flex items-center justify-between font-mono text-[9.5px] text-[#7D786E]">
                                  <span className="truncate">
                                    {proj.techStack?.slice(0, isDense ? 2 : 3).join(' · ')}
                                  </span>
                                  {leadMetric && (
                                    <span className="text-[#065F46] font-semibold shrink-0 ml-1.5">
                                      {leadMetric.value}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          MOBILE / TABLET CLEAN INTERACTIVE FOLDER VIEW (< lg) — ALL 17 PROJECTS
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
              Selected work · All {projects.length} Projects
            </p>
            <h2 className="font-brand text-3xl font-semibold text-[#FAF8F4]">
              Real shipped systems.
            </h2>
            <p className="text-xs text-[#FAF8F4]/75">
              Tap a folder to browse all projects in that category — tap any window for full details.
            </p>
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {folderGroups.map((g, idx) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setMobileFolderIdx(idx)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  mobileFolderIdx === idx
                    ? 'border-[#F7F3E8] bg-[#F7F3E8] text-[#171A17]'
                    : 'border-white/20 bg-white/10 text-white/85'
                }`}
              >
                <span>{g.tabLabel}</span>
                <span className="font-mono text-[10px] opacity-75">({g.projects.length})</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {folderGroups[mobileFolderIdx]?.projects.map((proj) => (
              <div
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
                      src={getCompactThumbUrl(proj.image) || proj.image}
                      srcSet={
                        getCompactThumbUrl(proj.image) && getCompactThumbUrl(proj.image) !== proj.image
                          ? `${getCompactThumbUrl(proj.image)} 480w, ${proj.image} 960w`
                          : undefined
                      }
                      sizes="(max-width: 640px) 92vw, 45vw"
                      alt={proj.title}
                      width={480}
                      height={300}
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
              </div>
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
            <p className="text-xs font-medium text-[#5B5850]">
              Prefer a flat table? Inspect all <strong className="text-[#161614]">{projects.length} shipped projects</strong> in one list.
            </p>
            <button
              type="button"
              onClick={() => setShowFullDirectory((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full border border-[#D8D0C1] bg-white px-4 py-2 text-xs font-semibold text-[#161614] hover:border-[#065F46] hover:text-[#065F46] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>
                {showFullDirectory
                  ? 'Hide flat index'
                  : `Open flat index (${projects.length} projects)`}
              </span>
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
                    style={{ cursor: 'pointer' }}
                    className="group grid grid-cols-1 md:grid-cols-12 items-center gap-3 py-3 px-2 hover:bg-[#F3EFE6]/70 transition-colors rounded-lg"
                  >
                    <div className="md:col-span-6 flex items-center gap-3 min-w-0">
                      <span className="hidden sm:inline font-mono text-[10.5px] text-[#9A9488] w-5 shrink-0 tabular">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="h-10 w-16 shrink-0 rounded-lg border border-[#E5DEC9] bg-[#F2EDE3] overflow-hidden">
                        {project.image ? (
                          <img
                            src={getCompactThumbUrl(project.image) || project.image}
                            alt={project.title}
                            width={64}
                            height={40}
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
