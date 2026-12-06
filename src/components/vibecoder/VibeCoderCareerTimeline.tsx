import { useState } from 'react';
import { ChevronDown, GraduationCap, MapPin, CheckCircle2 } from 'lucide-react';
import Reveal from '../Reveal';
import { getYearsOfExperienceString } from '../../utils/experience';
import type { Milestone } from '../../types';

interface VibeCoderCareerTimelineProps {
  milestones: Milestone[];
}

export default function VibeCoderCareerTimeline({ milestones }: VibeCoderCareerTimelineProps) {
  const careerRoles = milestones.filter((m) => m.type !== 'education');
  const education = milestones.find((m) => m.type === 'education');

  // Default expand the latest/current executive role for instant signal while staying compact
  const [expandedId, setExpandedId] = useState<string | null>(careerRoles[0]?.id ?? null);

  if (careerRoles.length === 0) return null;

  return (
    <section id="career" className="py-12 sm:py-16 lg:py-20 bg-[#F4F0E8]/65 border-t border-[#E7E1D5]">
      <div className="shell max-w-5xl">
        {/* Header */}
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 sm:mb-9">
            <div className="space-y-1">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C37] block">
                06 / Career Trajectory
              </span>
              <h2 className="font-sans text-2xl sm:text-4xl font-bold text-[#141413] tracking-[-0.03em]">
                Executive{' '}
                <span className="font-editorial italic font-normal text-[#065F46] text-[1.12em]">
                  Engineering Tenure
                </span>
              </h2>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#E2DACB] bg-white/90 px-3.5 py-1 font-mono text-[11px] font-medium text-[#4A4944] self-start sm:self-auto">
              <span className="h-1.5 w-1.5 rounded-full bg-[#065F46]" />
              <span>2013 — Present · {getYearsOfExperienceString()} Years</span>
            </div>
          </div>
        </Reveal>

        {/* Vertical Champagne-Gold Architectural Timeline */}
        <div className="relative pl-5 sm:pl-7">
          {/* Continuous Vertical Rail */}
          <div
            className="pointer-events-none absolute left-[7px] sm:left-[9px] top-3 bottom-3 w-px bg-gradient-to-b from-[#065F46] via-[#C59B50]/65 to-[#DDD5C5]"
            aria-hidden="true"
          />

          <div className="space-y-3">
            {careerRoles.map((ms, idx) => {
              const isOpen = expandedId === ms.id;
              const isCurrent = Boolean(ms.current || idx === 0);

              return (
                <Reveal key={ms.id} delay={idx * 55} variant="fade-up">
                  <div className="relative">
                    {/* Timeline Node Dot */}
                    <span
                      className={`absolute -left-5 sm:-left-7 top-5 flex h-[15px] w-[15px] sm:h-[19px] sm:w-[19px] items-center justify-center rounded-full border-2 bg-[#FAF8F4] ${
                        isCurrent
                          ? 'border-[#065F46] shadow-[0_0_0_4px_rgba(6,95,70,0.12)]'
                          : isOpen
                          ? 'border-[#A67C37]'
                          : 'border-[#CFC7B7]'
                      }`}
                      aria-hidden="true"
                    >
                      <span
                        className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full ${
                          isCurrent
                            ? 'bg-[#065F46] animate-pulse'
                            : isOpen
                            ? 'bg-[#A67C37]'
                            : 'bg-[#B9B0A0]'
                        }`}
                      />
                    </span>

                    {/* Interactive Compact Accordion Card */}
                    <div
                      className={`rounded-[18px] border bg-white transition-all duration-300 overflow-hidden ${
                        isOpen
                          ? 'border-[#C59B50]/75 shadow-[0_18px_40px_-24px_rgba(20,20,19,0.16)]'
                          : 'border-[#E6E0D4] shadow-[0_1px_3px_rgba(20,20,19,0.03)] hover:border-[#CFC4B0]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : ms.id)}
                        aria-expanded={isOpen}
                        className="w-full text-left px-4 py-3.5 sm:px-5 sm:py-4 flex items-start sm:items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 items-baseline gap-1 sm:gap-4 flex-1 min-w-0">
                          {/* Period */}
                          <div className="sm:col-span-3 flex items-center gap-2">
                            <span
                              className={`font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap ${
                                isCurrent ? 'text-[#065F46]' : 'text-[#A67C37]'
                              }`}
                            >
                              {ms.period}
                            </span>
                          </div>

                          {/* Role + Organization */}
                          <div className="sm:col-span-6 min-w-0">
                            <h3 className="font-sans text-[14.5px] sm:text-[15.5px] font-bold text-[#141413] tracking-[-0.015em] leading-snug">
                              {ms.title}
                            </h3>
                            <p className="text-xs font-medium text-[#6E6A61] mt-0.5 truncate">
                              {ms.organisation}
                              {ms.location ? (
                                <span className="hidden md:inline text-[#9A9488]">
                                  {' '}
                                  · {ms.location}
                                </span>
                              ) : null}
                            </p>
                          </div>

                          {/* Badge */}
                          <div className="sm:col-span-3 flex sm:justify-end mt-1 sm:mt-0">
                            {ms.badge && (
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] ${
                                  isCurrent
                                    ? 'border-[#C6E3D7] bg-[#F2F8F5] text-[#065F46]'
                                    : 'border-[#EAE2D3] bg-[#FAF8F4] text-[#6E6A61]'
                                }`}
                              >
                                {ms.badge}
                              </span>
                            )}
                          </div>
                        </div>

                        <span
                          className={`mt-0.5 sm:mt-0 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#EAE4D8] bg-[#FAF8F4] text-[#57544D] transition-transform duration-300 ${
                            isOpen ? 'rotate-180 bg-[#141517] border-[#141517] text-[#E5C98B]' : ''
                          }`}
                        >
                          <ChevronDown size={14} />
                        </span>
                      </button>

                      {/* Smooth Expandable Details */}
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1 border-t border-[#F2EDE3] space-y-3.5">
                            <p className="text-[13px] text-[#524F48] leading-relaxed pt-2.5">
                              {ms.description}
                            </p>

                            {ms.highlights && ms.highlights.length > 0 && (
                              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {ms.highlights.map((h, i) => (
                                  <li
                                    key={i}
                                    className="flex items-start gap-2 rounded-xl border border-[#F0EBE1] bg-[#FAF8F4]/75 px-3 py-2 text-[12px] text-[#353430] leading-snug"
                                  >
                                    <CheckCircle2
                                      size={13}
                                      className="text-[#065F46] shrink-0 mt-0.5"
                                    />
                                    <span>{h}</span>
                                  </li>
                                ))}
                              </ul>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              {ms.tags && ms.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {ms.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="rounded-md border border-[#E8E2D6] bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-[#57544D]"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {ms.location && (
                                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8A857A]">
                                  <MapPin size={11} className="text-[#A67C37]" />
                                  {ms.location}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* Compact Academic Foundation Strip */}
        {education && (
          <Reveal delay={120}>
            <div className="mt-5 rounded-[18px] border border-[#E5DEC9] bg-white/85 px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E6DFD1] bg-[#FAF8F4] text-[#A67C37]">
                  <GraduationCap size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-[#141413] truncate">
                    {education.title}
                  </p>
                  <p className="text-[11.5px] text-[#6E6A61] truncate">
                    {education.organisation}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#7D786E] shrink-0 pl-11 sm:pl-0">
                Academic · {education.period}
              </span>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
