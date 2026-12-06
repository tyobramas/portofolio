import { useState } from 'react';
import { BrainCircuit, Globe, Server, Smartphone, Layers } from 'lucide-react';
import Reveal from '../Reveal';
import type { Skill } from '../../types';

interface VibeCoderExpertiseProps {
  skills: Skill[];
}

type CategoryFilter = 'all' | 'ai' | 'frontend' | 'backend' | 'mobile' | 'infra';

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
  { id: 'ai', label: 'AI & LLM' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'infra', label: 'Cloud & DB' },
];

interface DomainGroup {
  id: Exclude<CategoryFilter, 'all'>;
  num: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  spanClass: string;
  match: (s: Skill) => boolean;
}

const DOMAIN_GROUPS: DomainGroup[] = [
  {
    id: 'ai',
    num: '01',
    title: 'AI & Autonomous LLMs',
    subtitle: 'Agents, RAG & Intelligent Automation',
    icon: <BrainCircuit className="h-4 w-4 text-[#065F46]" />,
    spanClass: 'md:col-span-1 lg:col-span-3',
    match: (s) => s.category === 'ai',
  },
  {
    id: 'infra',
    num: '02',
    title: 'Cloud, Data & DevOps',
    subtitle: 'Databases, Containers & Delivery Tooling',
    icon: <Layers className="h-4 w-4 text-[#065F46]" />,
    spanClass: 'md:col-span-1 lg:col-span-3',
    match: (s) => s.category === 'database' || s.category === 'devops' || s.category === 'tools',
  },
  {
    id: 'frontend',
    num: '03',
    title: 'Frontend & 3D WebGL',
    subtitle: 'Modern Interfaces & Interactive Graphics',
    icon: <Globe className="h-4 w-4 text-[#065F46]" />,
    spanClass: 'md:col-span-1 lg:col-span-2',
    match: (s) => s.category === 'frontend',
  },
  {
    id: 'backend',
    num: '04',
    title: 'Backend & API Systems',
    subtitle: 'Distributed Services & Enterprise ERP',
    icon: <Server className="h-4 w-4 text-[#065F46]" />,
    spanClass: 'md:col-span-1 lg:col-span-2',
    match: (s) => s.category === 'backend',
  },
  {
    id: 'mobile',
    num: '05',
    title: 'Mobile & Cross-Platform',
    subtitle: 'Native-Grade iOS & Android Engineering',
    icon: <Smartphone className="h-4 w-4 text-[#065F46]" />,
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
    <section id="expertise" className="py-12 sm:py-16 lg:py-20 bg-[#FAF8F4] border-t border-[#EAE4D8]">
      <div className="shell">
        {/* 1. Obsidian Prestige Engineering Benchmarks Band */}
        <Reveal variant="fade-scale">
          <div className="relative overflow-hidden rounded-[22px] sm:rounded-[26px] bg-[#141517] text-[#FAF8F4] p-5 sm:p-8 lg:p-9 mb-10 sm:mb-14 shadow-[0_28px_60px_-28px_rgba(20,21,23,0.45)] border border-[#26282E]">
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(197,155,80,0.18)_0%,transparent_70%)] blur-2xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(6,95,70,0.22)_0%,transparent_70%)] blur-2xl"
              aria-hidden="true"
            />

            <div className="relative z-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5 sm:pb-6 border-b border-white/10">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF6A] block mb-1">
                    04 / Production Benchmarks
                  </span>
                  <h2 className="font-sans text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.03em] text-white">
                    Architecture &amp; Performance{' '}
                    <span className="font-editorial italic font-normal text-[#E5C98B] text-[1.12em]">
                      Standards
                    </span>
                  </h2>
                </div>
                <p className="text-xs sm:text-[13px] text-white/60 max-w-md leading-relaxed">
                  Verified engineering SLAs delivered across mission-critical enterprise platforms, real-time mobile apps, and multi-agent AI pipelines.
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 pt-5 sm:pt-6 gap-y-4 sm:gap-y-0">
                {BENCHMARKS.map((item) => (
                  <div key={item.label} className="px-2 sm:px-5 first:pl-0 last:pr-0">
                    <span className="font-sans text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#E5C98B] tabular block">
                      {item.value}
                    </span>
                    <span className="mt-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-white/50 leading-snug">
                      {item.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* 2. Compact Architectural Technology Matrix */}
        <div className="space-y-5">
          {/* Header + Responsive Filter Bar */}
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C37]">
                    05 / Technical Mastery
                  </span>
                  <span className="text-[#D4CCB9]" aria-hidden="true">·</span>
                  <span className="font-mono text-[10px] text-[#7D786E] tabular">
                    {skills.length} Verified Technologies
                  </span>
                </div>
                <h3 className="font-sans text-2xl sm:text-3xl lg:text-[36px] font-bold tracking-[-0.03em] text-[#141413]">
                  Technology Architecture{' '}
                  <span className="font-editorial italic font-normal text-[#065F46] text-[1.12em]">
                    Matrix
                  </span>
                </h3>
              </div>

              {/* Segmented Filter Control (Horizontally scrollable on narrow mobile) */}
              <div className="w-full lg:w-auto overflow-x-auto no-scrollbar pb-0.5 lg:pb-0 -mx-1 px-1">
                <div className="inline-flex items-center gap-1 rounded-full border border-[#E4DDD0] bg-[#F2EDE3] p-1 whitespace-nowrap">
                  {FILTER_TABS.map((tab) => {
                    const count =
                      tab.id === 'all'
                        ? skills.length
                        : skills.filter((s) => matchCategory(s, tab.id)).length;
                    const isActive = activeFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveFilter(tab.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 sm:px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.02em] transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#141517] text-[#FAF8F4] shadow-[0_4px_12px_-4px_rgba(20,21,23,0.4)]'
                            : 'text-[#57544D] hover:text-[#141413]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`font-mono text-[10px] tabular ${
                            isActive ? 'text-[#D4AF6A]' : 'text-[#8C877D]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Reveal>

          {/* Subtle Tier Legend Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-[#EAE4D8]/80 text-[11px] font-mono text-[#78746A]">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#065F46]" />
                <span>Core / Expert</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B48A3C]" />
                <span>Production Proficient</span>
              </span>
            </div>
            <span className="hidden sm:inline text-[10.5px] uppercase tracking-[0.12em] text-[#9A9488]">
              {activeFilter === 'all' ? 'Grouped Domain Overview' : 'Detailed Spec View'}
            </span>
          </div>

          {/* VIEW A: Compact Grouped Architectural Bento (All Stack) */}
          {activeFilter === 'all' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3.5 sm:gap-4">
              {DOMAIN_GROUPS.map((group, idx) => {
                const items = skills.filter(group.match);
                if (items.length === 0) return null;

                return (
                  <Reveal
                    key={group.id}
                    delay={idx * 65}
                    variant="fade-scale"
                    className={group.spanClass}
                  >
                    <div className="h-full group/card relative rounded-[20px] border border-[#E5DEC9] bg-white p-4 sm:p-5 shadow-[0_2px_6px_rgba(20,20,19,0.03)] hover:border-[#C59B50]/70 hover:shadow-[0_18px_40px_-24px_rgba(20,20,19,0.14)] transition-all flex flex-col justify-between">
                    <div>
                      {/* Domain Header */}
                      <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-[#F0EBE1]">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E6DFD1] bg-[#FAF8F4]">
                            {group.icon}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10px] font-semibold text-[#A67C37]">
                                {group.num}
                              </span>
                              <h4 className="font-sans text-[15px] font-bold text-[#141413] tracking-[-0.015em] truncate">
                                {group.title}
                              </h4>
                            </div>
                            <p className="text-[11.5px] text-[#78746A] truncate">{group.subtitle}</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveFilter(group.id)}
                          className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#78746A] hover:text-[#065F46] bg-[#FAF8F4] border border-[#EAE4D8] hover:border-[#065F46]/30 rounded-full px-2.5 py-1 transition-colors cursor-pointer"
                          title={`Inspect ${group.title} proficiency details`}
                        >
                          {items.length} →
                        </button>
                      </div>

                      {/* Compact Executive Spec Chips */}
                      <div className="flex flex-wrap gap-2">
                        {items.map((skill) => {
                          const isExpert = skill.level === 'expert' || skill.proficiency >= 88;
                          return (
                            <span
                              key={skill.id}
                              title={`${skill.name} — ${skill.proficiency}% proficiency${skill.years ? ` · ${skill.years} yrs` : ''}`}
                              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[12px] leading-none transition-colors ${
                                isExpert
                                  ? 'border-[#E2DBD0] bg-[#FAF8F4] text-[#141413] font-semibold hover:border-[#065F46]/40 hover:bg-[#F2F8F5]'
                                  : 'border-[#EDE8DE] bg-white text-[#4A4944] font-medium hover:border-[#C59B50]/50'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                                  isExpert ? 'bg-[#065F46]' : 'bg-[#B48A3C]'
                                }`}
                              />
                              <span>{skill.name}</span>
                              {skill.years ? (
                                <span className="font-mono text-[10px] font-medium text-[#8A857A] pl-1 border-l border-[#E5DEC9] tabular">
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
            /* VIEW B: Compact Precision Spec-Sheet Grid (Filtered Domain) */
            <div className="rounded-[22px] border border-[#E5DEC9] bg-white shadow-[0_8px_28px_-18px_rgba(20,20,19,0.12)] overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#ECE6DA]">
                {filteredSkills.map((skill) => {
                  const isExpert = skill.level === 'expert' || skill.proficiency >= 88;
                  return (
                    <div
                      key={skill.id}
                      className="bg-white px-4 py-3.5 sm:px-5 sm:py-4 hover:bg-[#FAF8F4] transition-colors flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                              isExpert ? 'bg-[#065F46]' : 'bg-[#B48A3C]'
                            }`}
                          />
                          <span className="font-sans text-[13.5px] font-bold text-[#141413] truncate">
                            {skill.name}
                          </span>
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] ${
                            isExpert
                              ? 'border-[#C6E3D7] bg-[#F2F8F5] text-[#065F46]'
                              : 'border-[#EAE0CA] bg-[#FAF6EC] text-[#9A7432]'
                          }`}
                        >
                          {skill.level}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[10.5px] text-[#7D786E] uppercase tracking-[0.08em]">
                          {skill.category} · {skill.years ? `${skill.years} yrs` : 'Prod'}
                        </span>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="h-1 w-14 sm:w-16 rounded-full bg-[#ECE6DA] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                isExpert
                                  ? 'bg-gradient-to-r from-[#065F46] to-[#10B981]'
                                  : 'bg-gradient-to-r from-[#9A7432] to-[#D4AF6A]'
                              }`}
                              style={{ width: `${skill.proficiency}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] font-semibold text-[#141413] tabular w-8 text-right">
                            {skill.proficiency}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
