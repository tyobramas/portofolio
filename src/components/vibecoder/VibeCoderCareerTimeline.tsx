import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GitBranch,
  GitCommitHorizontal,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import Reveal from '../Reveal';
import { getYearsOfExperienceString } from '../../utils/experience';
import type { Milestone } from '../../types';

interface VibeCoderCareerTimelineProps {
  milestones: Milestone[];
}

interface BranchEntry {
  milestone: Milestone;
  lane: 0 | 1; // 0 = main trunk (emerald), 1 = feature branch (champagne-bronze)
  branchName: string;
  refTag: string;
  isCurrent: boolean;
  isEducation: boolean;
}

export default function VibeCoderCareerTimeline({ milestones }: VibeCoderCareerTimelineProps) {
  const entries: BranchEntry[] = useMemo(() => {
    const roles = milestones.filter((m) => m.type !== 'education');
    const edu = milestones.find((m) => m.type === 'education');
    const ordered = edu ? [...roles, edu] : roles;

    return ordered.map((ms, idx) => {
      const isEducation = ms.type === 'education';
      const isCurrent = Boolean(ms.current || idx === 0);
      const isMobileFocused =
        !isCurrent && !isEducation && /flutter|mobile/i.test(ms.title);
      const lane: 0 | 1 = isMobileFocused ? 1 : 0;

      const branchName = isEducation
        ? 'init'
        : isCurrent
        ? 'main'
        : isMobileFocused
        ? 'feat/mobile'
        : 'main';

      const refTag = isEducation
        ? 'init'
        : isCurrent
        ? 'HEAD'
        : ms.period.split('—')[0]?.trim() || `v${ordered.length - idx}`;

      return {
        milestone: ms,
        lane,
        branchName,
        refTag,
        isCurrent,
        isEducation,
      };
    });
  }, [milestones]);

  const [selectedIdx, setSelectedIdx] = useState(0);

  if (entries.length === 0) return null;

  const safeIdx = Math.min(selectedIdx, entries.length - 1);
  const active = entries[safeIdx];
  const ms = active.milestone;

  return (
    <section
      id="career"
      className="py-14 sm:py-16 lg:py-20 bg-[#FAF8F4] border-t border-[#E6DFD2]"
    >
      <div className="shell max-w-6xl">
        {/* Clean Editorial Header */}
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#065F46] font-semibold">
                Experience · Career Changelog
              </p>
              <h2 className="font-brand text-3xl sm:text-4xl font-semibold text-[#161614] tracking-[-0.025em]">
                Where I&apos;ve built &amp; shipped.
              </h2>
            </div>

            <div className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-[#DFD8CA] bg-white px-3.5 py-1.5 font-mono text-[11px] text-[#5B5850]">
              <GitBranch size={13} className="text-[#065F46]" />
              <span>2013 — Present ({getYearsOfExperienceString()} years)</span>
            </div>
          </div>
        </Reveal>

        {/* Main 2-Column Git Branch Graph + Executive Release Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT (5 cols): Interactive Git Commit Graph Rail */}
          <div className="lg:col-span-5 rounded-[22px] border border-[#E2DACB] bg-white shadow-[0_18px_40px_-24px_rgba(20,20,19,0.14)] overflow-hidden flex flex-col">
            {/* Subtle Git Log Top Strip */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#F6F2EA] border-b border-[#E8E1D4] font-mono text-[10.5px] text-[#6E6A61]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#161614]">
                <GitCommitHorizontal size={14} className="text-[#065F46]" />
                git log --graph
              </span>
              <span className="tabular">{entries.length} milestones</span>
            </div>

            {/* Commit Nodes List with Precision SVG Branch Trunk & Merge Curves */}
            <div className="divide-y divide-[#F0EBE1] flex-1">
              {entries.map((entry, idx) => {
                const isSelected = idx === safeIdx;
                const isFirst = idx === 0;
                const isLast = idx === entries.length - 1;
                const prevLane = idx > 0 ? entries[idx - 1].lane : entry.lane;
                const nextLane = idx < entries.length - 1 ? entries[idx + 1].lane : entry.lane;
                const xMain = 14;
                const xFeat = 30;
                const cx = entry.lane === 0 ? xMain : xFeat;
                const cy = 36;

                return (
                  <button
                    key={entry.milestone.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-pressed={isSelected}
                    className={`w-full text-left flex items-stretch gap-3 pr-4 pl-2 transition-colors cursor-pointer relative ${
                      isSelected
                        ? 'bg-[#065F46]/[0.06]'
                        : 'hover:bg-[#FAF8F4]'
                    }`}
                  >
                    {/* Active Left Indicator Bar */}
                    {isSelected && (
                      <span
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#065F46]"
                        aria-hidden="true"
                      />
                    )}

                    {/* Precision Git Branch SVG Lane (44px wide) */}
                    <div className="w-[44px] shrink-0 relative" aria-hidden="true">
                      <svg
                        viewBox="0 0 44 72"
                        className="w-full h-full min-h-[72px] block"
                        preserveAspectRatio="none"
                      >
                        {/* Continuous main trunk line */}
                        <line
                          x1={xMain}
                          y1={isFirst ? cy : 0}
                          x2={xMain}
                          y2={isLast ? cy : 72}
                          stroke="#D5CEC0"
                          strokeWidth="2"
                        />

                        {/* Active highlighted main trunk segment up to selected */}
                        {idx <= safeIdx && !isLast && (
                          <line
                            x1={xMain}
                            y1={isFirst ? cy : 0}
                            x2={xMain}
                            y2={idx === safeIdx ? cy : 72}
                            stroke="#065F46"
                            strokeWidth="2"
                          />
                        )}

                        {/* Feature branch vertical segment when lane === 1 */}
                        {entry.lane === 1 && (
                          <>
                            {prevLane === 1 ? (
                              <line
                                x1={xFeat}
                                y1={0}
                                x2={xFeat}
                                y2={cy}
                                stroke="#C49A45"
                                strokeWidth="2"
                              />
                            ) : (
                              <path
                                d={`M ${xMain} 0 C ${xMain} 18, ${xFeat} 18, ${xFeat} ${cy}`}
                                fill="none"
                                stroke="#C49A45"
                                strokeWidth="2"
                              />
                            )}
                            {nextLane === 1 ? (
                              <line
                                x1={xFeat}
                                y1={cy}
                                x2={xFeat}
                                y2={72}
                                stroke="#C49A45"
                                strokeWidth="2"
                              />
                            ) : (
                              <path
                                d={`M ${xFeat} ${cy} C ${xFeat} 54, ${xMain} 54, ${xMain} 72`}
                                fill="none"
                                stroke="#C49A45"
                                strokeWidth="2"
                              />
                            )}
                          </>
                        )}

                        {/* Commit Node Outer Halo */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSelected ? 7.5 : 5.5}
                          fill="#FFFFFF"
                          stroke={
                            isSelected
                              ? '#065F46'
                              : entry.lane === 1
                              ? '#C49A45'
                              : '#B9B1A1'
                          }
                          strokeWidth={isSelected ? 2.4 : 2}
                        />
                        {/* Commit Node Inner Core */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSelected ? 3.2 : 2}
                          fill={
                            isSelected || entry.isCurrent
                              ? '#065F46'
                              : entry.lane === 1
                              ? '#C49A45'
                              : '#B9B1A1'
                          }
                        />
                      </svg>
                    </div>

                    {/* Commit Metadata Content */}
                    <div className="py-3 flex-1 min-w-0 flex flex-col justify-center">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span
                          className={`font-mono text-[10.5px] ${
                            isSelected || entry.isCurrent
                              ? 'text-[#065F46] font-semibold'
                              : 'text-[#615E56]'
                          }`}
                        >
                          {entry.milestone.period}
                        </span>
                        <span
                          className={`font-mono text-[9.5px] rounded-md px-1.5 py-0.5 border shrink-0 ${
                            entry.isCurrent
                              ? 'border-[#065F46]/30 bg-[#065F46] text-[#FAF8F4] font-semibold'
                              : entry.isEducation
                              ? 'border-[#D8D0C1] bg-[#F4F0E8] text-[#5B5850]'
                              : entry.lane === 1
                              ? 'border-[#063D2B]/20 bg-[#EDF3F0] text-[#063D2B]'
                              : 'border-[#E5DEC9] bg-[#FAF8F4] text-[#6E6A61]'
                          }`}
                        >
                          {entry.refTag}
                        </span>
                      </div>

                      <p
                        className={`text-[13.5px] font-bold leading-snug truncate ${
                          isSelected ? 'text-[#065F46]' : 'text-[#161614]'
                        }`}
                      >
                        {entry.milestone.title}
                      </p>

                      <p className="text-[11.5px] text-[#6E6A61] truncate flex items-center gap-1 mt-0.5">
                        {entry.isEducation && (
                          <GraduationCap size={12} className="text-[#065F46] shrink-0" />
                        )}
                        <span className="truncate">{entry.milestone.organisation}</span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT (7 cols): Clean Executive Release Dossier */}
          <div className="lg:col-span-7 rounded-[22px] border border-[#DDD6C6] bg-white shadow-[0_24px_52px_-24px_rgba(20,20,19,0.16)] overflow-hidden flex flex-col justify-between">
            {/* Dossier Top Bar */}
            <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-3.5 bg-[#F6F2EA] border-b border-[#E8E1D4]">
              <div className="flex items-center gap-2 font-mono text-[11px] min-w-0">
                <span className="rounded-md bg-[#063D2B] px-2 py-0.5 text-[#F7F3E8] font-semibold shrink-0">
                  {active.branchName}
                </span>
                <span className="text-[#615E56] truncate">{ms.period}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedIdx((i) => Math.max(0, i - 1))}
                  disabled={safeIdx <= 0}
                  aria-label="Previous role"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DBD3C3] bg-white text-[#161614] hover:border-[#065F46] hover:text-[#065F46] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="font-mono text-[10.5px] text-[#6E6A61] px-1.5 tabular">
                  {safeIdx + 1} / {entries.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIdx((i) => Math.min(entries.length - 1, i + 1))}
                  disabled={safeIdx >= entries.length - 1}
                  aria-label="Next role"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DBD3C3] bg-white text-[#161614] hover:border-[#065F46] hover:text-[#065F46] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* Dossier Main Content */}
            <div className="p-5 sm:p-7 lg:p-8 space-y-5 flex-1">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {ms.badge && (
                    <span className="rounded-full border border-[#065F46]/20 bg-[#065F46]/10 px-2.5 py-0.5 font-medium text-[#065F46]">
                      {ms.badge}
                    </span>
                  )}
                  {ms.location && (
                    <span className="inline-flex items-center gap-1 text-[#615E56]">
                      <MapPin size={12} />
                      {ms.location}
                    </span>
                  )}
                </div>

                <h3 className="font-brand text-2xl sm:text-[31px] font-semibold text-[#161614] tracking-[-0.025em] leading-[1.14]">
                  {ms.title}
                </h3>

                <p className="text-[14.5px] font-semibold text-[#065F46]">
                  {ms.organisation}
                </p>
              </div>

              <p className="text-[14px] text-[#4A4944] leading-relaxed">
                {ms.description}
              </p>

              {/* Key Deliverables & Impact Panel */}
              {ms.highlights && ms.highlights.length > 0 && (
                <div className="rounded-2xl border border-[#ECE6DA] bg-[#FAF8F4] p-4 sm:p-5 space-y-2.5">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#615E56]">
                    {active.isEducation ? 'Academic Focus' : 'Key Deliverables & Impact'}
                  </p>
                  <ul className="space-y-2 text-[13px] text-[#2E2D29]">
                    {ms.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#065F46] shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Production Stack Tags */}
              {ms.tags && ms.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {ms.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-[#E5DEC9] bg-[#FAF8F4] px-2.5 py-1 font-mono text-[11px] text-[#4A4944]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Step Indicator Strip */}
            <div className="px-5 sm:px-7 py-3.5 border-t border-[#EFEAE0] bg-[#FCFBF8] flex items-center justify-between gap-3">
              <div className="flex items-center gap-0.5">
                {entries.map((entry, idx) => (
                  <button
                    key={entry.milestone.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-label={`Select ${entry.milestone.title}`}
                    aria-pressed={idx === safeIdx}
                    className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center cursor-pointer group"
                  >
                    <span
                      className={`h-1.5 rounded-full transition-transform ${
                        idx === safeIdx
                          ? 'w-6 bg-[#065F46]'
                          : 'w-2 bg-[#D6CFC0] group-hover:bg-[#9E9686]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="font-mono text-[10px] text-[#615E56]">
                Click any commit node to inspect
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
