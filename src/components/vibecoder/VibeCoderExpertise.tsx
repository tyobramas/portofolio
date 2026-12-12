import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BrainCircuit,
  ChevronRight,
  CloudCog,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  Server,
  Smartphone,
  Terminal,
} from 'lucide-react';
import type { Skill } from '../../types';

interface VibeCoderExpertiseProps {
  skills: Skill[];
}

interface StackModuleDef {
  id: string;
  fileName: string;
  exportName: string;
  label: string;
  shortLabel: string;
  summary: string;
  icon: React.ReactNode;
  accentIcons: string[];
  match: (s: Skill) => boolean;
}

const MODULE_DEFS: StackModuleDef[] = [
  {
    id: 'ai',
    fileName: 'ai-agents.ts',
    exportName: 'aiEngineeringStack',
    label: 'AI & Autonomous LLMs',
    shortLabel: 'AI & LLMs',
    summary: 'RAG pipelines, multi-agent orchestration, MCP hubs, and production automation.',
    icon: <BrainCircuit size={15} className="text-[#FF812D]" />,
    accentIcons: ['/images/tech/python.svg'],
    match: (s) => s.category === 'ai',
  },
  {
    id: 'frontend',
    fileName: 'frontend-web.tsx',
    exportName: 'frontendStack',
    label: 'Frontend & 3D Web',
    shortLabel: 'Frontend & 3D',
    summary: 'Responsive React, Next.js, TypeScript interfaces and WebGL / Three.js visuals.',
    icon: <Globe size={15} className="text-[#F7F3E8]" />,
    accentIcons: ['/images/tech/react.svg'],
    match: (s) => s.category === 'frontend',
  },
  {
    id: 'backend',
    fileName: 'backend-apis.php',
    exportName: 'backendErpStack',
    label: 'Backend & ERP APIs',
    shortLabel: 'Backend & APIs',
    summary: 'Modular ERP suites, high-concurrency REST APIs, and enterprise Laravel / Node services.',
    icon: <Server size={15} className="text-[#F7F3E8]" />,
    accentIcons: ['/images/tech/laravel.svg', '/images/tech/nodejs.svg'],
    match: (s) => s.category === 'backend',
  },
  {
    id: 'mobile',
    fileName: 'mobile-app.dart',
    exportName: 'flutterMobileStack',
    label: 'Cross-Platform Mobile',
    shortLabel: 'Flutter Mobile',
    summary: 'Offline-first Flutter apps for iOS & Android with biometrics, face liveness, and GPS.',
    icon: <Smartphone size={15} className="text-[#F7F3E8]" />,
    accentIcons: ['/images/tech/flutter.svg'],
    match: (s) => s.category === 'mobile',
  },
  {
    id: 'database',
    fileName: 'databases.sql',
    exportName: 'databaseLayerStack',
    label: 'Databases & Caching',
    shortLabel: 'Databases',
    summary: 'Relational schema design, query optimization, indexing, and Redis caching layers.',
    icon: <Database size={15} className="text-[#F7F3E8]" />,
    accentIcons: ['/images/tech/postgresql.svg'],
    match: (s) => s.category === 'database',
  },
  {
    id: 'infra',
    fileName: 'cloud-devops.yml',
    exportName: 'cloudInfraStack',
    label: 'Cloud, DevOps & Tooling',
    shortLabel: 'Cloud & DevOps',
    summary: 'Dockerized deployments, AWS infrastructure, CI/CD automation, and developer workflows.',
    icon: <CloudCog size={15} className="text-[#F7F3E8]" />,
    accentIcons: [],
    match: (s) => s.category === 'devops' || s.category === 'tools',
  },
];

export default function VibeCoderExpertise({ skills }: VibeCoderExpertiseProps) {
  const [selectedId, setSelectedId] = useState<string>('ai');
  const [expertOnly, setExpertOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'proficiency' | 'years'>('proficiency');

  // Derive 100% live domain modules directly from props.skills (zero hardcoded counts or lists)
  const modules = useMemo(() => {
    return MODULE_DEFS.map((def) => {
      const matched = skills.filter(def.match);
      const avgProficiency = matched.length
        ? Math.round(matched.reduce((acc, s) => acc + s.proficiency, 0) / matched.length)
        : 0;
      const maxYears = matched.reduce((acc, s) => Math.max(acc, s.years || 0), 0);
      const expertCount = matched.filter((s) => s.level === 'expert').length;
      return {
        ...def,
        skills: matched,
        avgProficiency,
        maxYears,
        expertCount,
      };
    }).filter((m) => m.skills.length > 0);
  }, [skills]);

  const activeIdx = Math.max(
    0,
    modules.findIndex((m) => m.id === selectedId)
  );
  const activeModule = modules[activeIdx] ?? modules[0];

  const displayedSkills = useMemo(() => {
    if (!activeModule) return [];
    const base = expertOnly
      ? activeModule.skills.filter((s) => s.level === 'expert')
      : activeModule.skills;
    return [...base].sort((a, b) =>
      sortBy === 'years'
        ? (b.years || 0) - (a.years || 0) || b.proficiency - a.proficiency
        : b.proficiency - a.proficiency
    );
  }, [activeModule, expertOnly, sortBy]);

  const totalExpertCount = useMemo(
    () => skills.filter((s) => s.level === 'expert').length,
    [skills]
  );

  if (!activeModule) return null;

  const topManifestTools = displayedSkills.slice(0, 6).map((s) => s.name);

  return (
    <section id="expertise" className="py-12 sm:py-16 lg:py-20 bg-[#FAF8F4] border-t border-[#E6DFD2]">
      <div className="shell max-w-6xl">
        {/* Clean Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#065F46] font-semibold">
              Engineering Stack
            </p>
            <h2 className="font-brand text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#161614]">
              One engineer, {modules.length} production layers.
            </h2>
          </div>
          <p className="text-[13.5px] text-[#5B5850] max-w-md leading-relaxed">
            Inspect each module below to view the exact languages, frameworks, production years, and proficiency across my daily engineering workflow.
          </p>
        </div>

        {/* Authentic Programmer IDE & Architecture Workspace */}
        <div
          data-cursor-dark="true"
          className="rounded-[20px] border border-[#052B21]/30 bg-[#062E24] text-[#FAF8F4] shadow-[0_28px_64px_-24px_rgba(7,59,46,0.42)] overflow-hidden"
        >
          {/* 1. IDE Titlebar */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 bg-[#032A1C] border-b border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF812D]" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
              </div>
              <span className="font-mono text-[11px] text-white/75 truncate">
                bramastyo-stack — ~/src/architecture/{activeModule.fileName}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-3 font-mono text-[10.5px] text-white/60 shrink-0 tabular">
              <span className="inline-flex items-center gap-1 text-[#24A86B]">
                <GitBranch size={11} />
                main
              </span>
              <span>·</span>
              <span>{skills.length} modules</span>
            </div>
          </div>

          {/* 2. Editor Tabs + Real Filter / Sort Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#043524] border-b border-white/10 px-2 sm:px-3">
            <div className="flex items-center overflow-x-auto no-scrollbar">
              {modules.map((mod) => {
                const isActive = mod.id === activeModule.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedId(mod.id)}
                    className={`relative flex items-center gap-2 px-3.5 py-2.5 font-mono text-[11px] whitespace-nowrap border-r border-white/10 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#063D2B] text-[#F7F3E8] font-semibold'
                        : 'text-white/55 hover:text-white/85 hover:bg-white/5'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute top-0 inset-x-0 h-[2px] bg-[#FF812D]" />
                    )}
                    <FileCode2
                      size={12}
                      className={isActive ? 'text-[#FF812D]' : 'text-white/40'}
                    />
                    <span>{mod.fileName}</span>
                  </button>
                );
              })}
            </div>

            {/* Functional Sort & Filter Controls */}
            <div className="flex items-center gap-1.5 py-1.5 px-1.5 font-mono text-[10.5px] shrink-0">
              <button
                type="button"
                onClick={() =>
                  setSortBy((s) => (s === 'proficiency' ? 'years' : 'proficiency'))
                }
                className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                Sort: <span className="text-[#F7F3E8] font-semibold">{sortBy === 'proficiency' ? 'Proficiency' : 'Years'}</span>
              </button>
              <button
                type="button"
                onClick={() => setExpertOnly((v) => !v)}
                aria-pressed={expertOnly}
                className={`rounded-md border px-2.5 py-1 transition-colors cursor-pointer ${
                  expertOnly
                    ? 'border-[#F7F3E8] bg-[#F7F3E8] text-[#171A17] font-semibold'
                    : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {expertOnly ? 'Expert Only ✓' : 'All Levels'}
              </button>
            </div>
          </div>

          {/* 3. Main IDE Split Body: Left Explorer Sidebar + Right Code & Metrics Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[430px]">
            {/* LEFT SIDEBAR (4 cols): Project Explorer Tree */}
            <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#043524] p-4 sm:p-5 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-white/45 mb-3 px-1">
                  <span>Explorer · src/stack</span>
                  <span className="tabular">{modules.length} layers</span>
                </div>

                <div className="space-y-1">
                  {modules.map((mod) => {
                    const isActive = mod.id === activeModule.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => setSelectedId(mod.id)}
                        aria-pressed={isActive}
                        className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#074833] text-[#F7F3E8] ring-1 ring-[#FF812D]/45'
                            : 'text-white/75 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#032A1C] border border-white/10">
                            {mod.accentIcons.length > 0 ? (
                              <img
                                src={mod.accentIcons[0]}
                                alt={mod.shortLabel}
                                width={16}
                                height={16}
                                loading="lazy"
                                decoding="async"
                                className="w-4 h-4 object-contain"
                              />
                            ) : (
                              mod.icon
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-semibold leading-tight truncate">
                              {mod.shortLabel}
                            </p>
                            <p className="font-mono text-[10px] text-white/45 truncate">
                              {mod.fileName}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 font-mono text-[10.5px] tabular">
                          <span
                            className={`rounded-md px-1.5 py-0.5 ${
                              isActive
                                ? 'bg-[#F7F3E8] text-[#171A17] font-bold'
                                : 'bg-white/10 text-white/70'
                            }`}
                          >
                            {mod.skills.length}
                          </span>
                          <ChevronRight
                            size={13}
                            className={isActive ? 'text-[#E5C98B]' : 'text-white/25'}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Real Computed Sidebar Summary */}
              <div className="rounded-xl border border-white/10 bg-[#032A1C]/80 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between font-mono text-[10.5px] text-white/65 tabular">
                  <span>Verified tools</span>
                  <strong className="text-[#FAF8F4]">{skills.length} total</strong>
                </div>
                <div className="flex items-center justify-between font-mono text-[10.5px] text-white/65 tabular">
                  <span>Expert-tier stack</span>
                  <strong className="text-[#E5C98B]">{totalExpertCount} core</strong>
                </div>
                <a
                  href="#projects"
                  className="pt-2 border-t border-white/10 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#E5C98B] hover:text-white transition-colors"
                >
                  <span>Inspect shipped projects</span>
                  <ArrowRight size={13} />
                </a>
              </div>
            </aside>

            {/* RIGHT MAIN EDITOR PANE (8 cols): Spec Metrics + Live Typed Manifest */}
            <div className="lg:col-span-8 bg-[#063D2B] flex flex-col justify-between">
              {/* Editor Breadcrumb Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 bg-[#053526] border-b border-white/10 font-mono text-[11px] text-white/60">
                <div className="flex items-center gap-1.5 truncate">
                  <span>src</span>
                  <ChevronRight size={11} className="text-white/35" />
                  <span>stack</span>
                  <ChevronRight size={11} className="text-white/35" />
                  <span className="text-[#E5C98B] font-semibold">{activeModule.fileName}</span>
                </div>
                <div className="flex items-center gap-3 tabular text-[10.5px]">
                  <span>
                    avg <strong className="text-[#FAF8F4]">{activeModule.avgProficiency}%</strong>
                  </span>
                  {activeModule.maxYears > 0 && (
                    <span>
                      up to <strong className="text-[#FAF8F4]">{activeModule.maxYears}y</strong>
                    </span>
                  )}
                </div>
              </div>

              {/* Active Module Heading & Real Line-Numbered Stack Matrix */}
              <div className="p-5 sm:p-6 space-y-5 flex-1">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h3 className="font-brand text-2xl sm:text-[26px] font-semibold text-[#FAF8F4] leading-tight">
                      {activeModule.label}
                    </h3>
                    <p className="text-[13px] text-white/75 mt-1 leading-relaxed max-w-xl">
                      {activeModule.summary}
                    </p>
                  </div>
                  <span className="font-mono text-[10.5px] rounded-lg border border-[#E5C98B]/30 bg-[#043524] px-2.5 py-1 text-[#E5C98B] shrink-0 self-start tabular">
                    {displayedSkills.length} / {activeModule.skills.length} active
                  </span>
                </div>

                {/* Line-Numbered Precision Skill Grid */}
                <div className="rounded-2xl border border-white/10 bg-[#032A1C]/75 overflow-hidden">
                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-white/10">
                    {displayedSkills.map((skill, idx) => (
                      <div
                        key={skill.id}
                        className="bg-[#043524] px-4 py-3 flex flex-col justify-center gap-1.5 hover:bg-[#073428] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-mono text-[10px] text-white/30 w-4 shrink-0 tabular select-none">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="text-[13px] font-semibold text-[#FAF8F4] truncate">
                              {skill.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 font-mono text-[10.5px] tabular">
                            {skill.years ? (
                              <span className="text-white/50">{skill.years}y</span>
                            ) : null}
                            <span className="text-[#E5C98B] font-semibold">
                              {skill.proficiency}%
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 pl-6">
                          <div className="h-1 flex-1 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#34D399] to-[#E5C98B] transition-all duration-300"
                              style={{ width: `${skill.proficiency}%` }}
                            />
                          </div>
                          <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-white/45 w-[56px] text-right">
                            {skill.level}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Computed TypeScript Module Manifest */}
                <div className="rounded-xl border border-white/10 bg-[#032A1C] p-4 font-mono text-[11px] leading-[1.65] overflow-x-auto">
                  <div className="flex items-center gap-2 text-[10px] text-white/45 uppercase tracking-[0.14em] mb-2">
                    <Terminal size={11} className="text-[#E5C98B]" />
                    <span>Live module export</span>
                  </div>
                  <div className="text-white/85 whitespace-nowrap">
                    <p>
                      <span className="text-[#6EE7B7]">export const</span>{' '}
                      <span className="text-[#E5C98B]">{activeModule.exportName}</span>{' '}
                      <span className="text-white/45">=</span>{' '}
                      <span className="text-white/60">{'{'}</span>
                    </p>
                    <p className="pl-4">
                      <span className="text-white/55">tools:</span>{' '}
                      <span className="text-[#FAF8F4]">
                        [{topManifestTools.map((t) => `"${t}"`).join(', ')}
                        {displayedSkills.length > 6
                          ? `, "+${displayedSkills.length - 6} more"`
                          : ''}
                        ]
                      </span>
                      <span className="text-white/45">,</span>
                    </p>
                    <p className="pl-4">
                      <span className="text-white/55">metrics:</span>{' '}
                      <span className="text-white/60">{'{'}</span>{' '}
                      <span className="text-white/55">count:</span>{' '}
                      <span className="text-[#E5C98B]">{activeModule.skills.length}</span>,{' '}
                      <span className="text-white/55">expert:</span>{' '}
                      <span className="text-[#E5C98B]">{activeModule.expertCount}</span>,{' '}
                      <span className="text-white/55">avgProficiency:</span>{' '}
                      <span className="text-[#6EE7B7]">&quot;{activeModule.avgProficiency}%&quot;</span>
                      {activeModule.maxYears > 0 && (
                        <>
                          , <span className="text-white/55">maxYears:</span>{' '}
                          <span className="text-[#E5C98B]">{activeModule.maxYears}</span>
                        </>
                      )}{' '}
                      <span className="text-white/60">{'}'}</span>
                    </p>
                    <p>
                      <span className="text-white/60">{'}'}</span>{' '}
                      <span className="text-[#6EE7B7]">as const</span>;
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom IDE Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-2 bg-[#032A1C] border-t border-white/10 font-mono text-[10px] text-white/55 tabular">
                <div className="flex items-center gap-3">
                  <span className="text-[#E5C98B] font-semibold">
                    Layer {activeIdx + 1} / {modules.length}
                  </span>
                  <span>UTF-8</span>
                  <span className="hidden sm:inline">TypeScript 5</span>
                </div>
                <div className="flex items-center gap-3">
                  <span>{activeModule.expertCount} expert tools in module</span>
                  <span className="text-[#6EE7B7]">Ready</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
