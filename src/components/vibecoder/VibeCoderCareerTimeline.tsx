import { useEffect, useRef, useState } from 'react';
import { ChevronDown, GraduationCap } from 'lucide-react';
import Reveal from '../Reveal';
import { getYearsOfExperienceString } from '../../utils/experience';
import type { Milestone } from '../../types';

interface VibeCoderCareerTimelineProps {
  milestones: Milestone[];
}

export default function VibeCoderCareerTimeline({ milestones }: VibeCoderCareerTimelineProps) {
  const careerRoles = milestones.filter((m) => m.type !== 'education');
  const education = milestones.find((m) => m.type === 'education');
  const listRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  const [expandedId, setExpandedId] = useState<string | null>(careerRoles[0]?.id ?? null);

  // Scroll-traced vertical emerald career path (GPU scaleY, zero React re-renders)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      if (lineRef.current) lineRef.current.style.transform = 'scaleY(1)';
      return;
    }

    let rafId = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const el = listRef.current;
      const line = lineRef.current;
      if (!el || !line) return;
      const rect = el.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.65;
      const p = Math.max(0, Math.min(1, (triggerY - rect.top) / Math.max(rect.height, 1)));
      line.style.transform = `scaleY(${p.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  if (careerRoles.length === 0) return null;

  return (
    <section id="career" className="py-12 sm:py-16 lg:py-20 bg-[#FAF8F4] border-t border-[#E6DFD2]">
      <div className="shell max-w-5xl">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-7 sm:mb-9">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#065F46]">
                Experience
              </p>
              <h2 className="font-brand text-2xl sm:text-[36px] font-semibold text-[#161614] tracking-[-0.025em]">
                Where I&apos;ve worked
              </h2>
            </div>
            <p className="font-mono text-xs text-[#78746A]">
              2013 — Present ({getYearsOfExperienceString()} years)
            </p>
          </div>
        </Reveal>

        {/* Scroll-Traced Hairline Timeline */}
        <div ref={listRef} className="relative pl-6 sm:pl-8">
          {/* Base Subtle Track */}
          <div
            className="pointer-events-none absolute left-[7px] sm:left-[9px] top-4 bottom-4 w-[2px] bg-[#E5DEC9] rounded-full"
            aria-hidden="true"
          />
          {/* Live Scroll-Drawn Emerald Line */}
          <div
            ref={lineRef}
            className="pointer-events-none absolute left-[7px] sm:left-[9px] top-4 bottom-4 w-[2px] origin-top bg-[#065F46] rounded-full will-change-transform"
            style={{ transform: 'scaleY(0)' }}
            aria-hidden="true"
          />

          <div className="border-t border-[#DFD8CA] divide-y divide-[#E6DFD2]">
            {careerRoles.map((ms, idx) => {
              const isOpen = expandedId === ms.id;
              const isCurrent = Boolean(ms.current || idx === 0);

              return (
                <Reveal key={ms.id} delay={idx * 45}>
                  <div className="relative">
                    {/* Timeline Node Dot */}
                    <span
                      className={`absolute -left-6 sm:-left-8 top-6 flex h-[16px] w-[16px] sm:h-[20px] sm:w-[20px] items-center justify-center rounded-full border-2 bg-[#FAF8F4] ${
                        isCurrent
                          ? 'border-[#065F46]'
                          : isOpen
                          ? 'border-[#065F46]'
                          : 'border-[#CFC7B7]'
                      }`}
                      aria-hidden="true"
                    >
                      <span
                        className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full ${
                          isCurrent
                            ? 'bg-[#065F46] animate-pulse'
                            : isOpen
                            ? 'bg-[#065F46]'
                            : 'bg-[#C4BCAC]'
                        }`}
                      />
                    </span>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : ms.id)}
                      aria-expanded={isOpen}
                      className="w-full text-left py-4 sm:py-5 px-2 flex items-start sm:items-center justify-between gap-4 hover:bg-[#F4F0E8]/60 transition-colors cursor-pointer rounded-lg"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 items-baseline gap-1 sm:gap-4 flex-1 min-w-0">
                        <span
                          className={`sm:col-span-3 font-mono text-[11.5px] ${
                            isCurrent ? 'text-[#065F46] font-semibold' : 'text-[#78746A]'
                          }`}
                        >
                          {ms.period}
                        </span>

                        <div className="sm:col-span-6 min-w-0">
                          <h3 className="font-sans text-[15px] sm:text-[16px] font-bold text-[#161614] leading-snug">
                            {ms.title}
                          </h3>
                          <p className="text-[12.5px] text-[#6E6A61] mt-0.5">
                            {ms.organisation}
                            {ms.location ? (
                              <span className="hidden md:inline text-[#9A9488]">
                                {' '}
                                · {ms.location}
                              </span>
                            ) : null}
                          </p>
                        </div>

                        <div className="sm:col-span-3 sm:text-right">
                          {ms.badge && (
                            <span className="text-[11.5px] text-[#7D786E]">{ms.badge}</span>
                          )}
                        </div>
                      </div>

                      <ChevronDown
                        size={16}
                        className={`text-[#78746A] shrink-0 mt-1 sm:mt-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-[#161614]' : ''
                        }`}
                      />
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="pb-5 sm:pb-6 sm:pl-[25%] pr-2 space-y-3">
                          <p className="text-[13.5px] text-[#4A4944] leading-relaxed">
                            {ms.description}
                          </p>

                          {ms.highlights && ms.highlights.length > 0 && (
                            <ul className="space-y-1.5 text-[12.5px] text-[#353430]">
                              {ms.highlights.map((h, i) => (
                                <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                                  <span className="text-[#065F46] mt-0.5 shrink-0">—</span>
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {ms.tags && ms.tags.length > 0 && (
                            <p className="font-mono text-[11px] text-[#7D786E] pt-1">
                              {ms.tags.join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {education && (
          <Reveal delay={100}>
            <div className="mt-6 pt-5 border-t border-[#E6DFD2] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6E6A61]">
              <div className="flex items-center gap-2.5">
                <GraduationCap size={15} className="text-[#065F46] shrink-0" />
                <span className="font-semibold text-[#161614]">{education.title}</span>
                <span className="hidden sm:inline text-[#C7BFAE]">·</span>
                <span>{education.organisation}</span>
              </div>
              <span className="font-mono text-[11px] text-[#8A857A]">{education.period}</span>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
