import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Images,
  Laptop,
  LayoutGrid,
  List,
} from 'lucide-react';
import Reveal from '../Reveal';
import type { Project } from '../../types';

interface VibeCoderPortfolioSectionProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

const CATEGORIES = ['all', 'saas', 'web', 'mobile', 'api'] as const;
const INITIAL_GRID_LIMIT = 6;

function StatusIndicator({ status }: { status?: Project['status'] }) {
  if (status === 'live') {
    return (
      <span className="font-mono text-[10px] font-semibold text-[#065F46] inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
        In Production
      </span>
    );
  }
  if (status === 'private') {
    return (
      <span className="font-mono text-[10px] font-medium text-[#6B665D] inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-[#A67C37]" />
        Private Enterprise
      </span>
    );
  }
  if (status === 'wip') {
    return (
      <span className="font-mono text-[10px] font-medium text-[#9A7432] inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        In Development
      </span>
    );
  }
  if (status === 'completed') {
    return (
      <span className="font-mono text-[10px] font-medium text-[#57544D] inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-[#57544D]" />
        Completed
      </span>
    );
  }
  return (
    <span className="font-mono text-[10px] font-medium text-[#6B665D] inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className="h-1.5 w-1.5 rounded-full bg-[#9A9488]" />
      Case Study
    </span>
  );
}

export default function VibeCoderPortfolioSection({
  projects,
  onSelectProject,
}: VibeCoderPortfolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'index'>('grid');
  const [showAll, setShowAll] = useState(false);

  const filteredProjects =
    activeCategory === 'all'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  const shouldTruncate =
    viewMode === 'grid' &&
    activeCategory === 'all' &&
    !showAll &&
    filteredProjects.length > INITIAL_GRID_LIMIT;

  const visibleProjects = shouldTruncate
    ? filteredProjects.slice(0, INITIAL_GRID_LIMIT)
    : filteredProjects;

  const hiddenCount = filteredProjects.length - visibleProjects.length;

  return (
    <section id="projects" className="py-12 sm:py-16 lg:py-20">
      <div className="shell">
        {/* Section Header + Controls */}
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-5 mb-7 sm:mb-9">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C37]">
                  03 / Selected Portfolio
                </span>
                <span className="text-[#D4CCB9]" aria-hidden="true">·</span>
                <span className="font-mono text-[10px] text-[#7D786E] tabular">
                  {projects.length} Shipped Systems
                </span>
              </div>
              <h2 className="font-sans text-2xl sm:text-4xl font-bold text-[#141413] tracking-[-0.03em]">
                Featured{' '}
                <span className="font-editorial italic font-normal text-[#065F46] text-[1.12em]">
                  Case Studies
                </span>
              </h2>
            </div>

            {/* Filter Pills + View Switcher */}
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-2.5 w-full lg:w-auto">
              <div className="overflow-x-auto no-scrollbar max-w-full -mx-1 px-1">
                <div className="inline-flex items-center gap-1 rounded-full border border-[#E4DDD0] bg-[#F2EDE3] p-1 whitespace-nowrap">
                  {CATEGORIES.map((cat) => {
                    const count =
                      cat === 'all'
                        ? projects.length
                        : projects.filter((p) => p.category === cat).length;
                    const active = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setActiveCategory(cat);
                          if (cat !== 'all') setShowAll(false);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] transition-all cursor-pointer ${
                          active
                            ? 'bg-[#141517] text-[#FAF8F4] shadow-[0_4px_12px_-4px_rgba(20,21,23,0.4)]'
                            : 'text-[#57544D] hover:text-[#141413]'
                        }`}
                      >
                        <span>{cat}</span>
                        <span
                          className={`font-mono text-[10px] tabular ${
                            active ? 'text-[#D4AF6A]' : 'text-[#8C877D]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Grid / Index Switcher */}
              <div
                className="inline-flex items-center rounded-full border border-[#E4DDD0] bg-[#F2EDE3] p-1 shrink-0"
                role="group"
                aria-label="Portfolio view mode"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  title="Gallery Grid"
                  aria-pressed={viewMode === 'grid'}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-all cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-[#141517] text-[#FAF8F4]'
                      : 'text-[#6E6A61] hover:text-[#141413]'
                  }`}
                >
                  <LayoutGrid size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('index')}
                  title="Compact Index Directory"
                  aria-pressed={viewMode === 'index'}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-all cursor-pointer ${
                    viewMode === 'index'
                      ? 'bg-[#141517] text-[#FAF8F4]'
                      : 'text-[#6E6A61] hover:text-[#141413]'
                  }`}
                >
                  <List size={13} />
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        {/* VIEW A: Compact Gallery Grid */}
        {viewMode === 'grid' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {visibleProjects.map((project, idx) => {
                const slideCount = project.images?.length || 0;
                const leadMetric = project.metrics?.[0];

                return (
                  <Reveal
                    key={project.id}
                    delay={(idx % 3) * 65}
                    variant="fade-scale"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectProject(project)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectProject(project);
                        }
                      }}
                      className="h-full group flex flex-col justify-between rounded-[20px] border border-[#E5DEC9] bg-white p-3.5 sm:p-4 shadow-[0_2px_6px_rgba(20,20,19,0.03)] hover:border-[#C59B50]/80 hover:shadow-[0_20px_44px_-24px_rgba(20,20,19,0.18)] hover:-translate-y-1 transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46] focus-visible:ring-offset-2"
                    >
                      <div>
                        {/* Compact 16:9 Media Frame */}
                        <div className="relative aspect-[16/9] w-full rounded-[13px] border border-[#ECE6DA] bg-[#F5F2EA] overflow-hidden mb-3.5">
                          {project.image ? (
                            <img
                              src={project.image}
                              alt={project.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover object-top group-hover:scale-[1.045] transition-transform duration-500 ease-out"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#F4EFE4] to-[#EAE3D5] text-[#9A9488]">
                              <Laptop size={26} />
                            </div>
                          )}

                          {/* Subtle Bottom Gradient Vignette for Badges */}
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#141517]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                          {/* Top Badges */}
                          <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
                            {slideCount > 1 ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#141517]/75 backdrop-blur-md px-2 py-0.5 font-mono text-[9.5px] font-medium text-white/95">
                                <Images size={10} className="text-[#E5C98B]" />
                                {slideCount}
                              </span>
                            ) : (
                              <span />
                            )}
                            <span className="rounded-full border border-white/30 bg-[#141517]/80 backdrop-blur-md px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#FAF8F4]">
                              {project.category}
                            </span>
                          </div>

                          {/* Lead Metric Floating Pill (Bottom-Left) */}
                          {leadMetric && (
                            <div className="absolute bottom-2.5 left-2.5 rounded-full border border-white/20 bg-[#141517]/82 backdrop-blur-md px-2.5 py-0.5 font-mono text-[9.5px] text-white/95 shadow-sm">
                              <span className="text-[#E5C98B] font-semibold">{leadMetric.value}</span>
                              <span className="text-white/55 mx-1">·</span>
                              <span className="text-white/80">{leadMetric.label}</span>
                            </div>
                          )}
                        </div>

                        {/* Title & Description */}
                        <div className="px-0.5">
                          <h3 className="font-sans text-[16px] sm:text-[17px] font-bold text-[#141413] tracking-[-0.02em] mb-1.5 group-hover:text-[#065F46] transition-colors line-clamp-1">
                            {project.title}
                          </h3>
                          <p className="text-[12.5px] text-[#5B5850] line-clamp-2 leading-relaxed mb-3">
                            {project.description}
                          </p>

                          {/* Compact Stack Tags */}
                          <div className="flex flex-wrap gap-1 mb-3.5">
                            {project.techStack?.slice(0, 3).map((tech, i) => (
                              <span
                                key={i}
                                className="rounded-md border border-[#E8E2D6] bg-[#FAF8F4] px-2 py-0.5 font-mono text-[10px] font-medium text-[#524F48]"
                              >
                                {tech}
                              </span>
                            ))}
                            {(project.techStack?.length || 0) > 3 && (
                              <span className="rounded-md px-1.5 py-0.5 font-mono text-[10px] text-[#8A857A]">
                                +{(project.techStack?.length || 0) - 3}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="mx-0.5 pt-2.5 border-t border-[#F0EBE1] flex items-center justify-between gap-2">
                        <StatusIndicator status={project.status} />
                        <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#141413] group-hover:text-[#065F46] transition-colors">
                          <span>Dossier</span>
                          <ArrowUpRight
                            size={13}
                            className="text-[#A67C37] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                          />
                        </span>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            {/* Archive Expand / Collapse Bar */}
            {activeCategory === 'all' && filteredProjects.length > INITIAL_GRID_LIMIT && (
              <Reveal delay={100}>
                <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#D8D0C1] bg-white px-5 py-2.5 text-xs font-semibold tracking-[0.03em] text-[#141413] shadow-[0_6px_20px_-10px_rgba(20,20,19,0.16)] hover:border-[#065F46] hover:bg-[#141517] hover:text-[#FAF8F4] transition-all cursor-pointer group"
                  >
                    {showAll ? (
                      <>
                        <span>Show Featured Only</span>
                        <ChevronUp size={14} className="text-[#A67C37]" />
                      </>
                    ) : (
                      <>
                        <span>Explore Full Archive</span>
                        <span className="font-mono text-[10.5px] text-[#A67C37] group-hover:text-[#E5C98B]">
                          +{hiddenCount} more
                        </span>
                        <ChevronDown size={14} className="text-[#A67C37] group-hover:text-[#E5C98B]" />
                      </>
                    )}
                  </button>
                </div>
              </Reveal>
            )}
          </>
        ) : (
          /* VIEW B: Ultra-Compact Swiss Architectural Index Directory */
          <Reveal variant="fade-scale">
            <div className="rounded-[22px] border border-[#E5DEC9] bg-white shadow-[0_8px_30px_-18px_rgba(20,20,19,0.12)] overflow-hidden divide-y divide-[#EFEAE0]">
              {filteredProjects.map((project, idx) => {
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
                    className="group grid grid-cols-1 md:grid-cols-12 items-center gap-3 md:gap-4 px-4 py-3.5 sm:px-5 hover:bg-[#FAF8F4] transition-colors cursor-pointer"
                  >
                    {/* Index + Thumb + Title */}
                    <div className="md:col-span-6 flex items-center gap-3.5 min-w-0">
                      <span className="hidden sm:inline-block font-mono text-[10.5px] text-[#A39D90] w-5 shrink-0 tabular">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="h-11 w-16 shrink-0 rounded-lg border border-[#E6DFD2] bg-[#F5F2EA] overflow-hidden">
                        {project.image ? (
                          <img
                            src={project.image}
                            alt={project.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#9A9488]">
                            <Laptop size={16} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-sans text-[14px] font-bold text-[#141413] group-hover:text-[#065F46] transition-colors truncate">
                          {project.title}
                        </h3>
                        <p className="text-[11.5px] text-[#6E6A61] truncate">
                          {project.description}
                        </p>
                      </div>
                    </div>

                    {/* Category & Lead Metric */}
                    <div className="md:col-span-3 flex items-center gap-2 flex-wrap">
                      <span className="rounded-full border border-[#E6DFD2] bg-[#FAF8F4] px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#57544D]">
                        {project.category}
                      </span>
                      {leadMetric && (
                        <span className="font-mono text-[10.5px] text-[#065F46] font-semibold truncate">
                          {leadMetric.value}
                        </span>
                      )}
                    </div>

                    {/* Status + Action */}
                    <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4">
                      <StatusIndicator status={project.status} />
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#E5DEC9] bg-white text-[#141413] group-hover:bg-[#141517] group-hover:border-[#141517] group-hover:text-[#E5C98B] transition-all shrink-0">
                        <ArrowUpRight size={13} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
