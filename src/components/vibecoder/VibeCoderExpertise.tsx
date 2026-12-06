import { useState } from 'react';
import type { Skill } from '../../types';

interface VibeCoderExpertiseProps {
  skills: Skill[];
}

type CategoryFilter = 'all' | 'ai' | 'mobile' | 'frontend' | 'backend' | 'infra';

const BENCHMARKS = [
  {
    value: '< 100ms',
    label: 'API Response Time',
    detail: 'Cached REST & Redis-backed services',
  },
  {
    value: '60 FPS',
    label: 'WebGL & Mobile Fluidity',
    detail: 'Hardware-accelerated React & Flutter',
  },
  {
    value: '< 250ms',
    label: 'Biometric Anti-Spoofing',
    detail: 'Live 3D depth & landmark inference',
  },
  {
    value: '75%',
    label: 'Cycle Reduction',
    detail: 'Autonomous LLM agent screening',
  },
];

const FILTER_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Stack' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'ai', label: 'AI & LLM' },
  { id: 'infra', label: 'Cloud & DB' },
];

export default function VibeCoderExpertise({ skills }: VibeCoderExpertiseProps) {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');

  const filteredSkills = skills.filter((skill) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'ai') return skill.category === 'ai';
    if (activeFilter === 'mobile') return skill.category === 'mobile';
    if (activeFilter === 'frontend') return skill.category === 'frontend';
    if (activeFilter === 'backend') return skill.category === 'backend';
    if (activeFilter === 'infra')
      return skill.category === 'database' || skill.category === 'devops' || skill.category === 'tools';
    return true;
  });

  return (
    <section id="expertise" className="py-20 sm:py-28 bg-[#FAF8F4] border-t border-[#EAE4D8]">
      <div className="shell">
        {/* 1. Obsidian Prestige Engineering Benchmarks Band */}
        <div className="relative overflow-hidden rounded-[28px] bg-[#141517] text-[#FAF8F4] p-7 sm:p-11 mb-16 sm:mb-20 shadow-[0_32px_70px_-28px_rgba(20,21,23,0.45)] border border-[#26282E]">
          {/* Subtle Warm Champagne Radial Glow */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(197,155,80,0.18)_0%,transparent_70%)] blur-2xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(6,95,70,0.22)_0%,transparent_70%)] blur-2xl"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-white/10">
              <div>
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#D4AF6A] block mb-2">
                  04 / Production Benchmarks
                </span>
                <h2 className="font-sans text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-white">
                  Architecture &amp; Performance{' '}
                  <span className="font-editorial italic font-normal text-[#E5C98B] text-[1.12em]">
                    Standards
                  </span>
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-white/60 max-w-md leading-relaxed">
                Verified engineering SLAs delivered across mission-critical enterprise platforms, real-time mobile apps, and multi-agent AI pipelines.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 pt-8 gap-y-6 sm:gap-y-0">
              {BENCHMARKS.map((item) => (
                <div key={item.label} className="px-2 sm:px-6 first:pl-0 last:pr-0">
                  <span className="font-sans text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#E5C98B] tabular block">
                    {item.value}
                  </span>
                  <span className="mt-2 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/90">
                    {item.label}
                  </span>
                  <span className="mt-1 block text-xs text-white/50 leading-relaxed">
                    {item.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Interactive Technical Stack Matrix */}
        <div className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A67C37] block">
                05 / Technical Mastery
              </span>
              <h3 className="font-sans text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#141413]">
                Detailed Technology Matrix
              </h3>
              <p className="text-sm text-[#5B5850] max-w-xl">
                Core toolchain and production depth across frontend architecture, distributed backends, mobile ecosystems, and enterprise LLMs.
              </p>
            </div>

            {/* Segmented Filter Control */}
            <div className="inline-flex flex-wrap gap-1 rounded-2xl sm:rounded-full border border-[#E4DDD0] bg-[#F2EDE3] p-1 self-start lg:self-auto">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`rounded-xl sm:rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.02em] transition-all cursor-pointer ${
                    activeFilter === tab.id
                      ? 'bg-[#141517] text-[#FAF8F4] shadow-[0_4px_12px_-4px_rgba(20,21,23,0.4)]'
                      : 'text-[#57544D] hover:text-[#141413]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Porcelain Skills Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredSkills.map((skill) => (
              <div
                key={skill.id}
                className="group rounded-2xl border border-[#E6E0D4] bg-white p-5 shadow-[0_1px_2px_rgba(20,20,19,0.03)] hover:border-[#C9B99B] hover:shadow-[0_14px_30px_-18px_rgba(20,20,19,0.16)] hover:-translate-y-0.5 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <span className="font-sans text-[14px] font-bold text-[#141413] leading-snug">
                      {skill.name}
                    </span>
                    <span className="rounded-full border border-[#E6DFD2] bg-[#FAF7F0] px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#6E6A61] shrink-0">
                      {skill.level}
                    </span>
                  </div>

                  <div className="flex items-center justify-between font-mono text-[10.5px] text-[#7D786E] mb-3.5">
                    <span className="uppercase tracking-[0.1em]">{skill.category}</span>
                    <span>{skill.years ? `${skill.years} yrs` : 'Production'}</span>
                  </div>
                </div>

                <div>
                  <div className="h-1.5 w-full rounded-full bg-[#EFEAE0] overflow-hidden mb-1.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        skill.proficiency >= 90
                          ? 'bg-gradient-to-r from-[#065F46] to-[#10B981]'
                          : skill.proficiency >= 80
                          ? 'bg-gradient-to-r from-[#9A7432] to-[#D4AF6A]'
                          : 'bg-[#57544D]'
                      }`}
                      style={{ width: `${skill.proficiency}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center font-mono text-[10px] text-[#7D786E]">
                    <span>Proficiency</span>
                    <span className="font-semibold text-[#141413] tabular">{skill.proficiency}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
