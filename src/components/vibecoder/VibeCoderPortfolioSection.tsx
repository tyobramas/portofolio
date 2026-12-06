import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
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

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'saas', label: 'SaaS & ERP' },
  { id: 'web', label: 'Web' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'api', label: 'API & Data' },
] as const;

const INITIAL_GRID_LIMIT = 6;

function StatusLabel({ status }: { status?: Project['status'] }) {
  if (status === 'live') {
    return (
      <span className="text-[11px] font-medium text-[#065F46] inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
        Live
      </span>
    );
  }
  if (status === 'private') {
    return (
      <span className="text-[11px] text-[#6E6A61] whitespace-nowrap">Internal / Client</span>
    );
  }
  if (status === 'wip') {
    return (
      <span className="text-[11px] text-[#8A6D3B] whitespace-nowrap">In progress</span>
    );
  }
  return <span className="text-[11px] text-[#6E6A61] whitespace-nowrap">Completed</span>;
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
      <div className="shell max-w-6xl">
        {/* Clean Header + Controls */}
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7 sm:mb-9">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#065F46]">
                Selected work
              </p>
              <h2 className="font-brand text-2xl sm:text-[36px] font-semibold text-[#161614] tracking-[-0.025em]">
                Projects I&apos;ve built &amp; shipped
              </h2>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-3 w-full lg:w-auto">
              {/* Quiet Underline/Text Category Filters */}
              <div className="overflow-x-auto no-scrollbar max-w-full -mx-1 px-1">
                <div className="inline-flex items-center gap-1 rounded-full border border-[#E5DEC9] bg-[#F3EFE6] p-1 whitespace-nowrap">
                  {CATEGORIES.map((cat) => {
                    const count =
                      cat.id === 'all'
                        ? projects.length
                        : projects.filter((p) => p.category === cat.id).length;
                    const active = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setActiveCategory(cat.id);
                          if (cat.id !== 'all') setShowAll(false);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium transition-all cursor-pointer ${
                          active
                            ? 'bg-[#161614] text-[#FAF8F4]'
                            : 'text-[#57544D] hover:text-[#161614]'
                        }`}
                      >
                        <span>{cat.label}</span>
                        <span
                          className={`text-[10.5px] tabular ${
                            active ? 'text-white/65' : 'text-[#8C877D]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Grid / List Switcher */}
              <div
                className="inline-flex items-center rounded-full border border-[#E5DEC9] bg-[#F3EFE6] p-1 shrink-0"
                role="group"
                aria-label="Portfolio layout"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  title="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-[#161614] text-[#FAF8F4]'
                      : 'text-[#6E6A61] hover:text-[#161614]'
                  }`}
                >
                  <LayoutGrid size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('index')}
                  title="Compact list view"
                  aria-pressed={viewMode === 'index'}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                    viewMode === 'index'
                      ? 'bg-[#161614] text-[#FAF8F4]'
                      : 'text-[#6E6A61] hover:text-[#161614]'
                  }`}
                >
                  <List size={13} />
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        {/* VIEW A: Clean Photo-First Editorial Gallery */}
        {viewMode === 'grid' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
              {visibleProjects.map((project, idx) => {
                const leadMetric = project.metrics?.[0];

                return (
                  <Reveal key={project.id} delay={(idx % 3) * 55} variant="fade-up">
                    <article
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectProject(project)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectProject(project);
                        }
                      }}
                      className="h-full group flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46] focus-visible:ring-offset-4 rounded-xl"
                    >
                      <div>
                        {/* Clean, Unobstructed Product Screenshot */}
                        <div className="relative aspect-[16/10] w-full rounded-xl border border-[#E5DEC9] bg-[#F2EDE3] overflow-hidden mb-3.5">
                          {project.image ? (
                            <img
                              src={project.image}
                              alt={project.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[#9A9488]">
                              <Laptop size={26} />
                            </div>
                          )}
                        </div>

                        {/* Metadata Line */}
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#7D786E] mb-1">
                          <span className="uppercase tracking-[0.08em] font-mono text-[10px]">
                            {project.category}
                            {leadMetric ? ` · ${leadMetric.value}` : ''}
                          </span>
                          <StatusLabel status={project.status} />
                        </div>

                        {/* Title & Plain Summary */}
                        <h3 className="font-sans text-[16.5px] font-bold text-[#161614] tracking-[-0.015em] group-hover:text-[#065F46] transition-colors line-clamp-1">
                          {project.title}
                        </h3>
                        <p className="mt-1 text-[13px] text-[#5B5850] line-clamp-2 leading-relaxed">
                          {project.description}
                        </p>
                      </div>

                      {/* Quiet Stack + Details Footer */}
                      <div className="mt-3 pt-2.5 border-t border-[#ECE6DA] flex items-center justify-between gap-3">
                        <span className="font-mono text-[10.5px] text-[#7D786E] truncate">
                          {project.techStack?.slice(0, 3).join(' · ')}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[#161614] group-hover:text-[#065F46] shrink-0">
                          Details
                          <ArrowUpRight
                            size={13}
                            className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                          />
                        </span>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>

            {activeCategory === 'all' && filteredProjects.length > INITIAL_GRID_LIMIT && (
              <Reveal delay={80}>
                <div className="mt-9 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#D8D0C1] bg-white px-5 py-2.5 text-[12.5px] font-medium text-[#161614] hover:border-[#161614] hover:bg-[#161614] hover:text-[#FAF8F4] transition-all cursor-pointer"
                  >
                    {showAll ? (
                      <>
                        <span>Show fewer projects</span>
                        <ChevronUp size={14} />
                      </>
                    ) : (
                      <>
                        <span>Show all {filteredProjects.length} projects (+{hiddenCount} more)</span>
                        <ChevronDown size={14} />
                      </>
                    )}
                  </button>
                </div>
              </Reveal>
            )}
          </>
        ) : (
          /* VIEW B: Clean Hairline Directory List */
          <Reveal>
            <div className="border-t border-[#DFD8CA] divide-y divide-[#EAE4D8]">
              {filteredProjects.map((project) => {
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
                    className="group grid grid-cols-1 md:grid-cols-12 items-center gap-3 md:gap-4 py-3.5 px-2 hover:bg-[#F3EFE6]/70 transition-colors cursor-pointer rounded-lg"
                  >
                    <div className="md:col-span-6 flex items-center gap-3.5 min-w-0">
                      <div className="h-11 w-16 shrink-0 rounded-lg border border-[#E5DEC9] bg-[#F2EDE3] overflow-hidden">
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
                            <Laptop size={15} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-sans text-[14px] font-semibold text-[#161614] group-hover:text-[#065F46] transition-colors truncate">
                          {project.title}
                        </h3>
                        <p className="text-[12px] text-[#6E6A61] truncate">{project.description}</p>
                      </div>
                    </div>

                    <div className="md:col-span-4 flex items-center gap-2 text-[11px] font-mono text-[#7D786E] truncate">
                      <span className="uppercase">{project.category}</span>
                      {leadMetric && (
                        <>
                          <span>·</span>
                          <span className="text-[#065F46] font-medium truncate">
                            {leadMetric.value}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-3">
                      <StatusLabel status={project.status} />
                      <ArrowUpRight
                        size={14}
                        className="text-[#8A857A] group-hover:text-[#161614] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                      />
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
