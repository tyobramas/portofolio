import { useEffect, useRef } from 'react';
import { Code2, Smartphone, BrainCircuit, Server, Compass } from 'lucide-react';

const PROCESS_COLUMNS = [
  {
    step: '01',
    icon: <Compass size={18} className="text-[#E5C98B]" />,
    title: 'SCOPE & ARCHITECTURE',
    body: 'Before writing code, we map out real user flows, data schema, and edge cases so there are no expensive rewrites halfway through.',
    edge: 'Clarity first',
    takeaway: 'Written plan & milestone timeline within 48 hours.',
  },
  {
    step: '02',
    icon: <Code2 size={18} className="text-[#E5C98B]" />,
    title: 'WEB & INTERNAL ERP',
    body: 'Dashboards, SaaS products, and modular ERP systems (Finance, Warehouse, HR) built with React, Next.js, TypeScript, Laravel, and Node.js.',
    edge: 'Maintainable code',
    takeaway: 'Clean repositories your future team can actually read.',
  },
  {
    step: '03',
    icon: <Smartphone size={18} className="text-[#E5C98B]" />,
    title: 'FLUTTER MOBILE APPS',
    body: 'Single-codebase iOS & Android apps engineered for field reliability — offline SQLite sync, biometric auth, face liveness, and GPS.',
    edge: 'Native 60fps feel',
    takeaway: 'Ships to both stores without paying for two teams.',
  },
  {
    step: '04',
    icon: <BrainCircuit size={18} className="text-[#E5C98B]" />,
    title: 'PRACTICAL AI & AGENTS',
    body: 'LLM features connected directly to your real data: RAG document search, automated screening, and n8n / LangGraph workflow pipelines.',
    edge: 'Built with guardrails',
    takeaway: 'Saves manual team hours every week, reliably.',
  },
  {
    step: '05',
    icon: <Server size={18} className="text-[#E5C98B]" />,
    title: 'LAUNCH & SUPPORT',
    body: 'PostgreSQL / MySQL optimization, Redis caching, Dockerized deployments, CI/CD, and weekly demos all the way into production.',
    edge: 'Direct ownership',
    takeaway: 'Zero agency handoffs — you ship with the builder.',
  },
];

export default function VibeCoderProcessRail() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktopMq = window.matchMedia('(min-width: 1024px)');
    if (reduced) return;

    let rafId = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const el = sectionRef.current;
      const track = trackRef.current;
      if (!el || !track || !desktopMq.matches) return;

      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));

      const maxShift = Math.max(track.scrollWidth - window.innerWidth + 80, 0);
      track.style.transform = `translate3d(${(-p * maxShift).toFixed(1)}px, 0, 0)`;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section id="services" className="relative bg-[#0E1B17] text-[#FAF8F4] border-y border-[#1E332C]">
      {/* Desktop Vertical -> Horizontal Pinned Pan Rail */}
      <div ref={sectionRef} className="hidden lg:block relative h-[220vh]">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
          {/* Subtle Top Progress Track */}
          <div className="absolute top-[70px] left-0 right-0 px-10 z-20">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-6">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#E5C98B]">
                What I build &amp; how I work
              </span>
              <div className="flex-1 max-w-xs h-[2px] bg-white/10 rounded-full overflow-hidden">
                <div
                  ref={barRef}
                  className="h-full w-full origin-left bg-[#E5C98B] will-change-transform"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>
              <span className="font-mono text-[10.5px] text-white/50">
                Scroll to glide →
              </span>
            </div>
          </div>

          {/* Gliding Horizontal Track */}
          <div
            ref={trackRef}
            className="flex items-stretch gap-0 pl-12 xl:pl-24 pr-20 will-change-transform"
          >
            {/* Intro Anchor Column */}
            <div className="w-[340px] xl:w-[390px] shrink-0 pr-12 flex flex-col justify-center border-r border-white/12">
              <h2 className="font-brand text-4xl xl:text-[46px] font-semibold tracking-[-0.025em] leading-[1.08] text-[#FAF8F4]">
                From idea to shipped production.
              </h2>
              <p className="mt-4 text-sm text-white/65 leading-relaxed">
                Straightforward engineering focused on real operations, clean user experience, and software your team can run for years.
              </p>
            </div>

            {/* 5 Hairline-Separated Horizontal Columns */}
            {PROCESS_COLUMNS.map((col) => (
              <div
                key={col.step}
                className="w-[310px] xl:w-[340px] shrink-0 px-8 py-6 border-r border-white/12 flex flex-col justify-between min-h-[370px]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04]">
                      {col.icon}
                    </span>
                    <span className="font-mono text-xs text-[#E5C98B]/80">{col.step}</span>
                  </div>

                  <h3 className="font-sans text-lg font-bold tracking-[0.02em] text-white">
                    {col.title}
                  </h3>
                  <p className="text-[13.5px] text-white/65 leading-relaxed">{col.body}</p>
                </div>

                <div className="pt-5 mt-6 border-t border-white/10 space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45 block">
                    {col.edge}
                  </span>
                  <p className="text-[13px] font-medium text-[#E5C98B] leading-snug">
                    {col.takeaway}
                  </p>
                </div>
              </div>
            ))}

            {/* Closing Statement Column */}
            <div className="w-[320px] shrink-0 pl-10 flex flex-col justify-center">
              <p className="font-brand text-4xl font-semibold leading-[1.08] text-[#E5C98B]">
                Built clean.
                <br />
                Shipped on time.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Clean Swipeable Cards (< lg) */}
      <div className="lg:hidden py-12 px-4">
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="space-y-1.5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#E5C98B]">
              What I build &amp; how I work
            </p>
            <h2 className="font-brand text-3xl font-semibold text-[#FAF8F4]">
              From idea to shipped production.
            </h2>
          </div>

          <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 snap-x snap-mandatory">
            {PROCESS_COLUMNS.map((col) => (
              <div
                key={col.step}
                className="w-[275px] shrink-0 snap-start rounded-2xl border border-white/12 bg-white/[0.04] p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05]">
                      {col.icon}
                    </span>
                    <span className="font-mono text-xs text-[#E5C98B]">{col.step}</span>
                  </div>
                  <h3 className="font-sans text-[15px] font-bold text-white">{col.title}</h3>
                  <p className="text-xs text-white/70 leading-relaxed">{col.body}</p>
                </div>
                <p className="text-xs font-medium text-[#E5C98B] pt-3 border-t border-white/10">
                  {col.takeaway}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
