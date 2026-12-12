import { Layers, Server, Database, MapPin } from 'lucide-react';

interface EngineeringSnapshotPanelProps {
  ownerLocation?: string;
  yearsLabel: string;
}

const ARCHITECTURE_PILLARS = [
  {
    index: '01',
    layer: 'Interface',
    icon: Layers,
    stack: 'React · Next.js · TypeScript · Flutter · Three.js',
    detail: 'Responsive web dashboards, 60fps cross-platform mobile apps, and interactive 3D UIs.',
    activeAccent: false,
  },
  {
    index: '02',
    layer: 'API & Practical AI',
    icon: Server,
    stack: 'Laravel · Node.js · FastAPI · RAG · LLM Agents',
    detail: 'Modular ERP backends, clean REST services, and production AI workflow automation.',
    activeAccent: true,
  },
  {
    index: '03',
    layer: 'Data & Infrastructure',
    icon: Database,
    stack: 'PostgreSQL · MySQL · Redis · Docker · CI/CD',
    detail: 'High-concurrency schemas, query tuning, caching, and reliable cloud deployments.',
    activeAccent: false,
  },
];

/**
 * EngineeringSnapshotPanel
 * Calm, architectural builder dossier mirroring the Hero's Interface -> API -> Data narrative.
 * Replaces the duplicate-portrait rainbow orbit widget for cohesive quiet-luxury storytelling.
 */
export default function EngineeringSnapshotPanel({
  ownerLocation = 'Jakarta, Indonesia',
  yearsLabel,
}: EngineeringSnapshotPanelProps) {
  return (
    <div className="relative w-full max-w-[460px] rounded-[20px] border border-[#0E593F] bg-gradient-to-b from-[#063D2B] to-[#043524] text-[#F7F3E8] shadow-[0_24px_54px_-24px_rgba(4,53,36,0.52)] overflow-hidden">
      {/* Subtle architectural blueprint micro-grid matching Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(232, 229, 213, 0.75) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* Top Spec Bar */}
      <div className="relative flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E8E5D5]/15 bg-[#043524]/70">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#24A86B]" />
          <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#E4E8DD]/85">
            Architecture Snapshot
          </span>
        </div>
        <span className="font-mono text-[10.5px] text-[#E4E8DD]/60 tabular">
          {yearsLabel} · Since 2013
        </span>
      </div>

      {/* Three Vertical Architecture Pillars (Mirrors Hero 3D Diagram) */}
      <div className="relative p-5 sm:p-6 space-y-3">
        {ARCHITECTURE_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.index}
              className="rounded-xl border border-[#E8E5D5]/15 bg-[#053324]/75 px-4 py-3.5 transition-colors hover:border-[#E8E5D5]/30"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                      pillar.activeAccent
                        ? 'border-[#FF812D]/45 bg-[#FF812D]/15 text-[#FF812D]'
                        : 'border-[#E8E5D5]/20 bg-[#063D2B] text-[#E8E5D5]'
                    }`}
                  >
                    <Icon size={14} />
                  </span>
                  <span className="font-brand text-[15px] font-semibold tracking-[-0.015em] text-[#F7F3E8]">
                    {pillar.layer}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[#E4E8DD]/55 tabular">
                  {pillar.index}
                </span>
              </div>

              <p className="mt-2 font-mono text-[10.5px] text-[#B6D4C4] leading-snug">
                {pillar.stack}
              </p>
              <p className="mt-1.5 text-[12px] text-[#E4E8DD]/75 leading-relaxed">
                {pillar.detail}
              </p>
            </div>
          );
        })}
      </div>

      {/* Grounded Footer Meta */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-t border-[#E8E5D5]/15 bg-[#043021]/80 text-[11px] text-[#E4E8DD]/75">
        <span className="inline-flex items-center gap-1.5">
          <MapPin size={12} className="text-[#24A86B]" />
          <span>{ownerLocation} · UTC+7</span>
        </span>
        <span className="font-mono text-[10.5px] text-[#F7F3E8]/85">
          Direct ownership · Async-first
        </span>
      </div>
    </div>
  );
}
