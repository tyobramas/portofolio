import { useState } from 'react';
import { Eye, Layers } from 'lucide-react';
import Reveal from './Reveal';
import SpotlightCard from './SpotlightCard';
import ProjectModal from './ProjectModal';
import type { Project } from '../types';

type CategoryFilter = 'all' | 'ai' | 'mobile' | 'saas';

const FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'ai', label: 'AI, LLM & Automation' },
  { id: 'saas', label: 'Web & Enterprise SaaS' },
  { id: 'mobile', label: 'Mobile Apps' },
];

export default function ProjectsList({ projects }: { projects: Project[] }) {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const filteredProjects = projects.filter((p) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'ai')
      return (
        p.category === 'api' ||
        (p.category as string) === 'ai' ||
        p.techStack?.some(
          (t) =>
            t.toLowerCase().includes('ai') ||
            t.toLowerCase().includes('langchain') ||
            t.toLowerCase().includes('llm') ||
            t.toLowerCase().includes('openai')
        )
      );
    if (activeFilter === 'mobile') return p.category === 'mobile';
    if (activeFilter === 'saas') return p.category === 'saas' || p.category === 'web';
    return true;
  });

  return (
    <section id="projects" className="relative py-12 sm:py-14">
      <div className="shell">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-7 gap-4">
          <div className="space-y-2">
            <Reveal>
              <span className="font-sans text-xs font-bold uppercase tracking-widest text-gold-400">
                FEATURED PROJECTS
              </span>
            </Reveal>
            <Reveal delay={60}>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
                Engineering Showcase
              </h2>
            </Reveal>
          </div>

          <Reveal delay={120}>
            <div className="flex items-center gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {FILTERS.map((f) => {
                  const isActive = activeFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setActiveFilter(f.id)}
                      className={[
                        'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer',
                        isActive
                          ? 'bg-gold-500 text-canvas font-bold shadow-gold-sm'
                          : 'bg-[#141722] text-ink-300 hover:text-white border border-[#232736]',
                      ].join(' ')}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Projects Grid with Interactive Dossier Modals */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 sm:gap-8">
          {filteredProjects.map((p, i) => {
            return (
              <Reveal key={p.id} delay={i * 60}>
                <SpotlightCard
                  onClick={() => setSelectedProject(p)}
                  className="cursor-pointer group flex flex-col justify-between h-full hover:border-gold-500/60 transition-all duration-300"
                  spotlightColor="rgba(229, 169, 60, 0.16)"
                  borderColor="rgba(245, 200, 105, 0.5)"
                >
                  <div>
                    {/* Project Image Preview with Overlay on Hover */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B0C10] border-b border-[#232736]">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.title}
                          loading="lazy"
                          className="h-full w-full object-cover object-top group-hover:scale-106 transition-transform duration-700"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-gold-400 font-mono text-xs">
                          {p.title}
                        </div>
                      )}

                      {/* Interactive Hover Backdrop Hint */}
                      <div className="absolute inset-0 bg-[#0B0C10]/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                        <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/80 bg-[#0B0C10]/90 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-gold-300 shadow-xl">
                          <Eye size={14} /> Open Case Study
                        </span>
                      </div>

                      {/* Category & Status Badge overlay */}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                        <span className="px-2.5 py-1 rounded-md bg-[#0B0C10]/85 backdrop-blur-md border border-[#262A38] text-[0.6875rem] font-bold text-gold-400 uppercase tracking-wider shadow-sm">
                          {p.category}
                        </span>
                        {p.status === 'live' ? (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-950/85 backdrop-blur-md border border-emerald-500/50 text-[0.625rem] font-bold text-emerald-400 tracking-wider flex items-center gap-1 shadow-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            IN PRODUCTION
                          </span>
                        ) : p.status === 'private' ? (
                          <span className="px-2 py-0.5 rounded-md bg-purple-950/75 backdrop-blur-md border border-purple-500/40 text-[0.625rem] font-bold text-purple-300 tracking-wider shadow-sm">
                            PRIVATE
                          </span>
                        ) : p.status === 'wip' ? (
                          <span className="px-2 py-0.5 rounded-md bg-amber-950/75 backdrop-blur-md border border-amber-500/40 text-[0.625rem] font-bold text-amber-300 tracking-wider shadow-sm">
                            IN PROGRESS
                          </span>
                        ) : p.status === 'completed' ? (
                          <span className="px-2 py-0.5 rounded-md bg-blue-950/75 backdrop-blur-md border border-blue-500/40 text-[0.625rem] font-bold text-blue-300 tracking-wider shadow-sm">
                            COMPLETED
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-[#0B0C10]/85 backdrop-blur-md border border-[#262A38] text-[0.625rem] font-bold text-ink-300 tracking-wider shadow-sm">
                            CASE STUDY
                          </span>
                        )}
                      </div>

                      {/* Year badge */}
                      {(p.yearLabel ?? p.year) && (
                        <div className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-[#0B0C10]/80 backdrop-blur-md border border-[#262A38] text-[0.625rem] font-mono font-semibold text-ink-300">
                          {p.yearLabel ?? p.year}
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-5 sm:p-6 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-sans text-lg font-bold text-white group-hover:text-gold-300 transition-colors leading-snug">
                            {p.title}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-1 text-xs text-gold-400 font-medium">
                            <Layers size={13} className="text-gold-accent" />
                            <span>{p.techStack?.slice(0, 3).join(' · ')}</span>
                          </div>
                        </div>

                        <span className="text-[0.6875rem] font-mono font-semibold uppercase tracking-wider text-ink-400 group-hover:text-gold-300 transition-colors shrink-0 flex items-center gap-1">
                          Dossier &rarr;
                        </span>
                      </div>

                      <p className="max-w-prose text-xs sm:text-sm text-ink-300 line-clamp-2 leading-relaxed">
                        {p.description}
                      </p>

                      {/* Key Result / Metric Pill */}
                      {p.metrics && p.metrics[0] && (
                        <div className="pt-2 border-t border-[#232736]/70 flex items-center justify-between text-xs">
                          <span className="text-ink-400 text-[0.6875rem] uppercase tracking-wider">
                            {p.metrics[0].label}
                          </span>
                          <span className="font-bold text-gold-light text-xs">
                            {p.metrics[0].value}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* Case Study Dossier Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
