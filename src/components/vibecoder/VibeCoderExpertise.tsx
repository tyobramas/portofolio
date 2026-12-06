import { useState } from 'react';
import Reveal from '../Reveal';
import type { Skill } from '../../types';

interface VibeCoderExpertiseProps {
  skills: Skill[];
}

type CategoryFilter = 'all' | 'ai' | 'frontend' | 'backend' | 'mobile' | 'infra';

const FILTER_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI & LLMs' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'infra', label: 'Cloud & DB' },
];

interface DomainGroup {
  id: Exclude<CategoryFilter, 'all'>;
  title: string;
  spanClass: string;
  match: (s: Skill) => boolean;
}

const DOMAIN_GROUPS: DomainGroup[] = [
  {
    id: 'ai',
    title: 'AI, LLMs & Automation',
    spanClass: 'md:col-span-1 lg:col-span-3',
    match: (s) => s.category === 'ai',
  },
  {
    id: 'infra',
    title: 'Databases, Cloud & Tooling',
    spanClass: 'md:col-span-1 lg:col-span-3',
    match: (s) => s.category === 'database' || s.category === 'devops' || s.category === 'tools',
  },
  {
    id: 'frontend',
    title: 'Frontend & 3D Web',
    spanClass: 'md:col-span-1 lg:col-span-2',
    match: (s) => s.category === 'frontend',
  },
  {
    id: 'backend',
    title: 'Backend & APIs',
    spanClass: 'md:col-span-1 lg:col-span-2',
    match: (s) => s.category === 'backend',
  },
  {
    id: 'mobile',
    title: 'Mobile Apps',
    spanClass: 'md:col-span-2 lg:col-span-2',
    match: (s) => s.category === 'mobile',
  },
];

function matchCategory(skill: Skill, filter: CategoryFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'infra') {
    return skill.category === 'database' || skill.category === 'devops' || skill.category === 'tools';
  }
  return skill.category === filter;
}

export default function VibeCoderExpertise({ skills }: VibeCoderExpertiseProps) {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');

  const filteredSkills = skills.filter((s) => matchCategory(s, activeFilter));

  return (
    <section id="expertise" className="py-12 sm:py-16 lg:py-20 bg-[#F4F0E8]/65 border-t border-[#E6DFD2]">
      <div className="shell max-w-6xl">
        {/* Clean Header + Filter */}
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#065F46]">
                Tools &amp; Stack
              </p>
              <h2 className="font-brand text-2xl sm:text-[36px] font-semibold text-[#161614] tracking-[-0.025em]">
                Technologies I use in production
              </h2>
            </div>

            <div className="w-full lg:w-auto overflow-x-auto no-scrollbar pb-0.5 lg:pb-0 -mx-1 px-1">
              <div className="inline-flex items-center gap-1 rounded-full border border-[#E5DEC9] bg-white p-1 whitespace-nowrap">
                {FILTER_TABS.map((tab) => {
                  const isActive = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFilter(tab.id)}
                      className={`rounded-full px-3.5 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#161614] text-[#FAF8F4]'
                          : 'text-[#57544D] hover:text-[#161614]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>

        {/* VIEW A: Compact Grouped Overview (All) */}
        {activeFilter === 'all' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {DOMAIN_GROUPS.map((group, idx) => {
              const items = skills.filter(group.match);
              if (items.length === 0) return null;

              return (
                <Reveal key={group.id} delay={idx * 55} className={group.spanClass}>
                  <div className="h-full rounded-2xl border border-[#E5DEC9] bg-white p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#F0EBE1]">
                        <h3 className="font-sans text-[14.5px] font-bold text-[#161614]">
                          {group.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveFilter(group.id)}
                          className="text-[11px] font-medium text-[#7D786E] hover:text-[#065F46] transition-colors cursor-pointer"
                        >
                          Details →
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {items.map((skill) => {
                          const isPrimary = skill.level === 'expert' || skill.proficiency >= 88;
                          return (
                            <span
                              key={skill.id}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12px] ${
                                isPrimary
                                  ? 'bg-[#F5F2EA] text-[#161614] font-medium'
                                  : 'bg-[#FAF8F4] text-[#5B5850] border border-[#EFEAE0]'
                              }`}
                            >
                              <span>{skill.name}</span>
                              {skill.years ? (
                                <span className="font-mono text-[10px] text-[#8A857A]">
                                  {skill.years}y
                                </span>
                              ) : null}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        ) : (
          /* VIEW B: Clean Compact Filtered List */
          <Reveal>
            <div className="rounded-2xl border border-[#E5DEC9] bg-white overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#ECE6DA]">
                {filteredSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className="bg-white px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF8F4] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-[#161614] truncate">
                        {skill.name}
                      </p>
                      <p className="text-[11px] text-[#7D786E]">
                        {skill.years ? `${skill.years} years` : 'Production'} ·{' '}
                        <span className="capitalize">{skill.level}</span>
                      </p>
                    </div>
                    <span className="font-mono text-[11.5px] font-medium text-[#065F46] tabular shrink-0">
                      {skill.proficiency}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
