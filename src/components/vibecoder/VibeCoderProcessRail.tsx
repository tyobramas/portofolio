import { Code2, Smartphone, BrainCircuit, Server, Compass } from 'lucide-react';
import Reveal from '../Reveal';

const PROCESS_STEPS = [
  {
    step: '01',
    icon: Compass,
    title: 'Scope & Architecture',
    body: 'Before writing code, we map out real user flows, data schema, and edge cases so there are no expensive rewrites halfway through.',
    edge: 'Clarity first',
    takeaway: 'Written plan & milestone timeline within 48 hours.',
  },
  {
    step: '02',
    icon: Code2,
    title: 'Web & Internal ERP',
    body: 'Dashboards, SaaS products, and modular ERP systems (Finance, Warehouse, HR) built with React, Next.js, TypeScript, Laravel, and Node.js.',
    edge: 'Maintainable code',
    takeaway: 'Clean repositories your future team can actually read.',
  },
  {
    step: '03',
    icon: Smartphone,
    title: 'Flutter Mobile Apps',
    body: 'Single-codebase iOS & Android apps engineered for field reliability — offline SQLite sync, biometric auth, face liveness, and GPS.',
    edge: 'Native 60fps feel',
    takeaway: 'Ships to both stores without paying for two teams.',
  },
  {
    step: '04',
    icon: BrainCircuit,
    title: 'Practical AI & Agents',
    body: 'LLM features connected directly to your real data: RAG document search, automated screening, and n8n / LangGraph workflow pipelines.',
    edge: 'Built with guardrails',
    takeaway: 'Saves manual team hours every week, reliably.',
    highlight: true,
  },
  {
    step: '05',
    icon: Server,
    title: 'Launch & Ownership',
    body: 'PostgreSQL / MySQL optimization, Redis caching, Dockerized deployments, CI/CD, and weekly demos all the way into production.',
    edge: 'Direct ownership',
    takeaway: 'Zero agency handoffs — you ship with the builder.',
  },
];

/**
 * VibeCoderProcessRail
 * Calm, zero-scroll-hijack architectural engineering process grid on unified #063D2B forest green.
 * Keeps the reading flow effortless so the 3D Portfolio Showcase below remains the single scroll-driven 3D centerpiece.
 */
export default function VibeCoderProcessRail() {
  return (
    <section
      id="services"
      className="relative bg-[#063D2B] text-[#F7F3E8] border-y border-[#E8E5D5]/15 py-16 sm:py-20 lg:py-24 overflow-hidden"
    >
      {/* Subtle architectural blueprint micro-dot texture matching Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.1]"
        style={{
          backgroundImage: 'radial-gradient(rgba(232, 229, 213, 0.75) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      <div className="shell relative z-10 max-w-6xl">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div className="max-w-2xl space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#24A86B] font-semibold">
                What I build &amp; how I work
              </p>
              <h2 className="font-brand text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.03em] leading-[1.08] text-[#F7F3E8]">
                Engineered from first schema to production launch.
              </h2>
            </div>

            <p className="max-w-sm text-[13.5px] sm:text-[14.5px] text-[#E4E8DD]/75 leading-relaxed">
              Five focused stages that turn messy business requirements into reliable software your team owns cleanly.
            </p>
          </div>
        </Reveal>

        {/* Clean 5-Card Editorial Grid (Top row 3 cols, bottom row 2 cols balanced on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-5">
          {PROCESS_STEPS.map((item, idx) => {
            const Icon = item.icon;
            const spanClass = idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3';
            return (
              <Reveal key={item.step} delay={idx * 45} className={spanClass}>
                <article className="h-full flex flex-col justify-between rounded-2xl border border-[#E8E5D5]/15 bg-[#043524]/80 p-6 transition-colors duration-200 hover:border-[#E8E5D5]/30">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                          item.highlight
                            ? 'border-[#FF812D]/45 bg-[#FF812D]/15 text-[#FF812D]'
                            : 'border-[#E8E5D5]/20 bg-[#063D2B] text-[#F7F3E8]'
                        }`}
                      >
                        <Icon size={17} />
                      </span>
                      <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#E4E8DD]/55 tabular">
                        {item.step} / 05
                      </span>
                    </div>

                    <h3 className="font-brand text-xl font-semibold tracking-[-0.02em] text-[#F7F3E8] leading-snug">
                      {item.title}
                    </h3>

                    <p className="mt-2.5 text-[13.5px] text-[#E4E8DD]/80 leading-relaxed">
                      {item.body}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E8E5D5]/15 flex items-center justify-between gap-3">
                    <span className="text-[12px] text-[#E4E8DD]/65 leading-snug">
                      {item.takeaway}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-[#24A86B]">
                      {item.edge}
                    </span>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
