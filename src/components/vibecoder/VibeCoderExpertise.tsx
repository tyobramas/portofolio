import { useMemo, useState } from 'react';
import {
  ArrowDownWideNarrow,
  ArrowRight,
  BrainCircuit,
  Clock,
  CloudCog,
  Database,
  Filter,
  Globe,
  MousePointer2,
  RotateCcw,
  Server,
  Smartphone,
} from 'lucide-react';
import type { Skill } from '../../types';

interface VibeCoderExpertiseProps {
  skills: Skill[];
}

interface StackLayerDef {
  id: string;
  label: string;
  shortLabel: string;
  summary: string;
  icon: React.ReactNode;
  accentIcons: string[];
  match: (s: Skill) => boolean;
}

const LAYER_DEFS: StackLayerDef[] = [
  {
    id: 'ai',
    label: 'AI & Autonomous LLMs',
    shortLabel: 'AI & LLMs',
    summary: 'RAG pipelines, multi-agent orchestration, MCP hubs, and production automation.',
    icon: <BrainCircuit size={24} className="text-[#065F46]" />,
    accentIcons: ['/images/tech/python.svg'],
    match: (s) => s.category === 'ai',
  },
  {
    id: 'frontend',
    label: 'Frontend & 3D Web',
    shortLabel: 'Frontend & 3D',
    summary: 'Responsive React, Next.js, TypeScript interfaces and WebGL / Three.js visuals.',
    icon: <Globe size={24} className="text-[#065F46]" />,
    accentIcons: ['/images/tech/react.svg'],
    match: (s) => s.category === 'frontend',
  },
  {
    id: 'backend',
    label: 'Backend & ERP APIs',
    shortLabel: 'Backend & APIs',
    summary: 'Modular ERP suites, high-concurrency REST APIs, and enterprise Laravel / Node services.',
    icon: <Server size={24} className="text-[#065F46]" />,
    accentIcons: ['/images/tech/laravel.svg', '/images/tech/nodejs.svg'],
    match: (s) => s.category === 'backend',
  },
  {
    id: 'mobile',
    label: 'Cross-Platform Mobile',
    shortLabel: 'Flutter Mobile',
    summary: 'Offline-first Flutter apps for iOS & Android with biometrics, face liveness, and GPS.',
    icon: <Smartphone size={24} className="text-[#065F46]" />,
    accentIcons: ['/images/tech/flutter.svg'],
    match: (s) => s.category === 'mobile',
  },
  {
    id: 'database',
    label: 'Databases & Caching',
    shortLabel: 'Databases',
    summary: 'Relational schema design, query optimization, indexing, and Redis caching layers.',
    icon: <Database size={24} className="text-[#065F46]" />,
    accentIcons: ['/images/tech/postgresql.svg'],
    match: (s) => s.category === 'database',
  },
  {
    id: 'infra',
    label: 'Cloud, DevOps & Tooling',
    shortLabel: 'Cloud & DevOps',
    summary: 'Dockerized deployments, AWS infrastructure, CI/CD automation, and developer workflows.',
    icon: <CloudCog size={24} className="text-[#065F46]" />,
    accentIcons: [],
    match: (s) => s.category === 'devops' || s.category === 'tools',
  },
];

const RULER_X = [0, 100, 200, 300, 400, 500];
const RULER_Y = [0, 100, 200, 300, 400];

export default function VibeCoderExpertise({ skills }: VibeCoderExpertiseProps) {
  const [selectedId, setSelectedId] = useState<string>('ai');
  const [expertOnly, setExpertOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'proficiency' | 'years'>('proficiency');

  // Derive 100% live domain layers directly from props.skills (zero hardcoded counts or lists)
  const layers = useMemo(() => {
    return LAYER_DEFS.map((def) => {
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
    }).filter((l) => l.skills.length > 0);
  }, [skills]);

  const activeIdx = Math.max(
    0,
    layers.findIndex((l) => l.id === selectedId)
  );
  const activeLayer = layers[activeIdx] ?? layers[0];

  const displayedSkills = useMemo(() => {
    if (!activeLayer) return [];
    const base = expertOnly
      ? activeLayer.skills.filter((s) => s.level === 'expert')
      : activeLayer.skills;
    return [...base].sort((a, b) =>
      sortBy === 'years'
        ? (b.years || 0) - (a.years || 0) || b.proficiency - a.proficiency
        : b.proficiency - a.proficiency
    );
  }, [activeLayer, expertOnly, sortBy]);

  if (!activeLayer) return null;

  return (
    <section id="expertise" className="py-12 sm:py-16 lg:py-20 bg-[#FAF8F4] border-t border-[#E6DFD2]">
      <div className="shell max-w-6xl">
        {/* Precision Studio OS Window (Inspired by CREATOR.EXE, 100% Real Data, Zero Gimmicks) */}
        <div className="rounded-[22px] border-2 border-[#161614]/20 bg-[#073B2E] text-[#FAF8F4] shadow-[0_28px_64px_-24px_rgba(7,59,46,0.38)] overflow-hidden">
          {/* 1. OS Window Titlebar */}
          <div className="flex items-center justify-between px-4 sm:px-5 py-2.5 bg-[#052B21] border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#E5C98B]" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF8F4]">
                STACK.WORKSPACE
              </span>
            </div>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="flex h-4 w-4 items-center justify-center rounded-[4px] border border-white/25 text-[10px] leading-none text-white/75">
                –
              </span>
              <span className="flex h-4 w-4 items-center justify-center rounded-[4px] border border-white/25 text-[9px] leading-none text-white/75">
                □
              </span>
              <span className="flex h-4 w-4 items-center justify-center rounded-[4px] bg-[#E5C98B] text-[10px] font-bold leading-none text-[#052B21]">
                ×
              </span>
            </div>
          </div>

          {/* 2. Precision Menu & Live Telemetry Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-2 bg-[#FAF8F4] text-[#161614] border-b border-[#E4DDD0] text-[11.5px]">
            <div className="flex items-center gap-3 sm:gap-4 font-medium text-[#4A4944] overflow-x-auto no-scrollbar">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#073B2E] font-mono text-[10px] font-bold text-[#E5C98B] shrink-0">
                St
              </span>
              <span className="text-[#161614] font-semibold">Stack</span>
              <button
                type="button"
                onClick={() => setSortBy('proficiency')}
                className={`cursor-pointer transition-colors ${
                  sortBy === 'proficiency' ? 'text-[#065F46] font-semibold' : 'hover:text-[#161614]'
                }`}
              >
                By Proficiency
              </button>
              <button
                type="button"
                onClick={() => setSortBy('years')}
                className={`cursor-pointer transition-colors ${
                  sortBy === 'years' ? 'text-[#065F46] font-semibold' : 'hover:text-[#161614]'
                }`}
              >
                By Years
              </button>
              <button
                type="button"
                onClick={() => setExpertOnly((v) => !v)}
                className={`cursor-pointer transition-colors ${
                  expertOnly ? 'text-[#065F46] font-semibold' : 'hover:text-[#161614]'
                }`}
              >
                {expertOnly ? 'Expert Only ✓' : 'All Levels'}
              </button>
            </div>
            <span className="font-mono text-[10.5px] text-[#78746A] tabular shrink-0">
              skills.map · {skills.length} tools · {layers.length} layers
            </span>
          </div>

          {/* 3. Main Studio Workspace Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6 lg:p-7">
            {/* LEFT COLUMN (4 cols): Headline + Live PROPERTIES Inspector */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <h2 className="font-brand text-3xl sm:text-[34px] font-semibold leading-[1.06] tracking-[-0.025em] text-[#FAF8F4]">
                  One engineer, {layers.length} core layers.
                </h2>
                <p className="text-[13px] text-[#FAF8F4]/75 leading-relaxed">
                  Select any module on the canvas to inspect the exact tools, production years, and proficiency levels.
                </p>
                <a
                  href="#projects"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5C98B] hover:text-white transition-colors pt-0.5"
                >
                  <span>See shipped work</span>
                  <ArrowRight size={13} />
                </a>
              </div>

              {/* Live PROPERTIES Inspector Card (100% Data-Driven) */}
              <div className="rounded-2xl border border-[#161614]/20 bg-[#FAF8F4] text-[#161614] p-4 sm:p-5 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.45)] flex-1 flex flex-col justify-between gap-3.5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EAE4D8]">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7D786E]">
                      PROPERTIES · LAYER {activeIdx + 1}
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-[#065F46] tabular">
                      {displayedSkills.length} / {activeLayer.skills.length} tools
                    </span>
                  </div>

                  <div>
                    <h3 className="font-sans text-[17px] font-bold text-[#161614] tracking-[-0.015em]">
                      {activeLayer.label}
                    </h3>
                    <p className="text-[12px] text-[#5B5850] mt-0.5 leading-relaxed">
                      {activeLayer.summary}
                    </p>
                  </div>

                  {/* Real Precision Skill Breakdown */}
                  <div className="space-y-2 pt-1 max-h-[225px] overflow-y-auto pr-1">
                    {displayedSkills.map((skill) => (
                      <div key={skill.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[12px]">
                          <span className="font-semibold text-[#161614] truncate">
                            {skill.name}
                          </span>
                          <span className="font-mono text-[10.5px] text-[#6E6A61] shrink-0 tabular">
                            {skill.years ? `${skill.years}y · ` : ''}
                            <strong className="text-[#065F46] font-semibold">
                              {skill.proficiency}%
                            </strong>
                          </span>
                        </div>
                        <div className="h-1 w-full rounded-full bg-[#ECE6DA] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#065F46] transition-all duration-300"
                            style={{ width: `${skill.proficiency}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Computed Footer Summary */}
                <div className="pt-2.5 border-t border-[#EAE4D8] flex items-center justify-between font-mono text-[10px] text-[#6E6A61] tabular">
                  <span>Avg proficiency: {activeLayer.avgProficiency}%</span>
                  <span>
                    {activeLayer.maxYears > 0 ? `Up to ${activeLayer.maxYears} yrs` : 'Production'}
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (8 cols): Functional Tool Strip + Precision Canvas */}
            <div className="lg:col-span-8 flex gap-3 items-stretch">
              {/* Functional Studio Tool Strip (Zero Dead Buttons!) */}
              <div
                className="hidden sm:flex flex-col items-center justify-between py-2.5 px-1.5 rounded-2xl border border-[#161614]/20 bg-[#FAF8F4] text-[#4A4944] shrink-0 shadow-md"
                aria-label="Workspace controls"
              >
                <div className="flex flex-col items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setExpertOnly(false);
                      setSortBy('proficiency');
                    }}
                    title="Inspect layer (Select mode)"
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                      !expertOnly && sortBy === 'proficiency'
                        ? 'bg-[#065F46] text-[#FAF8F4]'
                        : 'hover:bg-[#EFEAE0] text-[#4A4944]'
                    }`}
                  >
                    <MousePointer2 size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setExpertOnly((v) => !v)}
                    title={expertOnly ? 'Showing expert skills only' : 'Filter expert skills only'}
                    aria-pressed={expertOnly}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                      expertOnly
                        ? 'bg-[#E5C98B] text-[#052B21]'
                        : 'hover:bg-[#EFEAE0] text-[#4A4944]'
                    }`}
                  >
                    <Filter size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setSortBy((s) => (s === 'proficiency' ? 'years' : 'proficiency'))
                    }
                    title={sortBy === 'years' ? 'Sorted by years' : 'Sort by years of experience'}
                    aria-pressed={sortBy === 'years'}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                      sortBy === 'years'
                        ? 'bg-[#E5C98B] text-[#052B21]'
                        : 'hover:bg-[#EFEAE0] text-[#4A4944]'
                    }`}
                  >
                    <Clock size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSortBy('proficiency')}
                    title="Sort by highest proficiency"
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                      sortBy === 'proficiency'
                        ? 'bg-[#EFEAE0] text-[#161614]'
                        : 'hover:bg-[#EFEAE0] text-[#4A4944]'
                    }`}
                  >
                    <ArrowDownWideNarrow size={14} />
                  </button>
                </div>

                <div className="pt-2 border-t border-[#E6DFD2] flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setExpertOnly(false);
                      setSortBy('proficiency');
                      setSelectedId(layers[0]?.id ?? 'ai');
                    }}
                    title="Reset workspace filters"
                    className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[#EFEAE0] text-[#78746A] hover:text-[#161614] transition-colors cursor-pointer"
                  >
                    <RotateCcw size={13} />
                  </button>

                  {/* Brand Swatch Indicator */}
                  <div className="relative h-6 w-6" aria-hidden="true">
                    <span className="absolute top-0 left-0 h-4 w-4 rounded-[4px] border border-[#161614]/30 bg-[#065F46]" />
                    <span className="absolute bottom-0 right-0 h-4 w-4 rounded-[4px] border border-[#161614]/30 bg-[#E5C98B]" />
                  </div>
                </div>
              </div>

              {/* Studio Document Window with Rulers & Interactive 6-Module Canvas */}
              <div className="flex-1 rounded-2xl border border-[#161614]/25 bg-[#FAF8F4] text-[#161614] overflow-hidden shadow-lg flex flex-col">
                {/* Document Tab Bar */}
                <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#E5DEC9] bg-[#F2EDE3] font-mono text-[10.5px] text-[#57544D]">
                  <span className="truncate">
                    stack.workspace @ 100% ({activeLayer.shortLabel})
                  </span>
                  <span className="hidden sm:inline text-[#065F46] font-semibold">
                    {activeLayer.expertCount} expert
                  </span>
                </div>

                {/* Top Coordinate Ruler */}
                <div
                  className="hidden sm:flex items-center pl-7 pr-4 h-5 border-b border-[#E5DEC9] bg-[#FAF8F4] font-mono text-[9px] text-[#9A9488] justify-between select-none"
                  aria-hidden="true"
                >
                  {RULER_X.map((tick) => (
                    <span key={tick} className="relative flex items-center gap-1">
                      <span className="h-2 w-px bg-[#D4CCB9]" />
                      {tick}
                    </span>
                  ))}
                </div>

                {/* Body: Left Vertical Ruler + Checkerboard Artboard */}
                <div className="flex flex-1 min-h-[380px]">
                  {/* Left Ruler */}
                  <div
                    className="hidden sm:flex flex-col justify-between py-4 w-6 border-r border-[#E5DEC9] bg-[#FAF8F4] font-mono text-[8.5px] text-[#9A9488] items-center select-none shrink-0"
                    aria-hidden="true"
                  >
                    {RULER_Y.map((tick) => (
                      <span key={tick} className="[writing-mode:vertical-rl] rotate-180">
                        {tick}
                      </span>
                    ))}
                  </div>

                  {/* Checkerboard Studio Canvas */}
                  <div
                    className="flex-1 p-4 sm:p-6 grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 items-center content-center"
                    style={{
                      backgroundColor: '#094334',
                      backgroundImage:
                        'linear-gradient(45deg, rgba(255,255,255,0.045) 25%, transparent 25%), linear-gradient(-45deg, rgba(255,255,255,0.045) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.045) 75%), linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.045) 75%)',
                      backgroundSize: '28px 28px',
                      backgroundPosition: '0 0, 0 14px, 14px -14px, -14px 0',
                    }}
                  >
                    {layers.map((layer) => {
                      const isSelected = layer.id === activeLayer.id;
                      const topNames = layer.skills.slice(0, 2).map((s) => s.name);

                      return (
                        <button
                          key={layer.id}
                          type="button"
                          onClick={() => setSelectedId(layer.id)}
                          aria-pressed={isSelected}
                          className={`group relative rounded-2xl p-3 sm:p-4 text-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C98B] ${
                            isSelected
                              ? 'bg-white/[0.08] -translate-y-0.5'
                              : 'hover:bg-white/[0.06] hover:-translate-y-0.5'
                          }`}
                        >
                          {/* Photoshop Free-Transform Bounding Box + 8 Handles on Active Layer */}
                          {isSelected && (
                            <div
                              className="pointer-events-none absolute inset-0 rounded-xl border-[1.5px] border-dashed border-[#E5C98B]"
                              aria-hidden="true"
                            >
                              <span className="absolute -top-1 -left-1 h-2 w-2 bg-white border border-[#052B21]" />
                              <span className="absolute -top-1 left-1/2 -translate-x-1/2 h-2 w-2 bg-white border border-[#052B21]" />
                              <span className="absolute -top-1 -right-1 h-2 w-2 bg-white border border-[#052B21]" />
                              <span className="absolute top-1/2 -left-1 -translate-y-1/2 h-2 w-2 bg-white border border-[#052B21]" />
                              <span className="absolute top-1/2 -right-1 -translate-y-1/2 h-2 w-2 bg-white border border-[#052B21]" />
                              <span className="absolute -bottom-1 -left-1 h-2 w-2 bg-white border border-[#052B21]" />
                              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-2 bg-white border border-[#052B21]" />
                              <span className="absolute -bottom-1 -right-1 h-2 w-2 bg-white border border-[#052B21]" />
                            </div>
                          )}

                          {/* Tactile Precision Hardware Module Card */}
                          <div className="mx-auto mb-3 relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-b from-[#FAF8F4] to-[#E9E2D2] border border-white/80 shadow-[0_14px_26px_-10px_rgba(0,0,0,0.45),0_4px_0_0_#C7BCA4] flex flex-col items-center justify-center gap-1.5 transition-transform group-hover:scale-[1.03]">
                            {/* Real Brand SVG or Crisp Precision Icon */}
                            {layer.accentIcons.length > 0 ? (
                              <div className="flex items-center justify-center gap-1.5">
                                {layer.accentIcons.map((src) => (
                                  <img
                                    key={src}
                                    src={src}
                                    alt={layer.shortLabel}
                                    width={28}
                                    height={28}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-7 h-7 object-contain"
                                  />
                                ))}
                              </div>
                            ) : (
                              layer.icon
                            )}

                            <span className="font-mono text-[9.5px] font-bold text-[#524F48] tabular">
                              {layer.avgProficiency}% · {layer.skills.length}
                            </span>
                          </div>

                          {/* Crisp Layer Label Pill */}
                          <span
                            className={`inline-flex items-center justify-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold shadow-sm transition-colors ${
                              isSelected
                                ? 'border-[#161614]/25 bg-[#E5C98B] text-[#052B21]'
                                : 'border-[#161614]/20 bg-[#FAF8F4] text-[#161614] group-hover:bg-white'
                            }`}
                          >
                            {layer.shortLabel}
                          </span>

                          {/* Subtle Top 2 Tools Preview */}
                          <p className="mt-1.5 font-mono text-[9.5px] text-white/60 truncate px-1">
                            {topNames.join(' · ')}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
