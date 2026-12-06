import { useState } from 'react';
import {
  Briefcase,
  Users,
  Award,
  ShieldCheck,
  Code2,
  Smartphone,
  BrainCircuit,
  Cloud,
} from 'lucide-react';
import VibeCoderTopBar from './VibeCoderTopBar';
import VibeCoderHero from './VibeCoderHero';
import VibeCoderPortfolioSection from './VibeCoderPortfolioSection';
import VibeCoderExpertise from './VibeCoderExpertise';
import VibeCoderCareerTimeline from './VibeCoderCareerTimeline';
import VibeCoderCertificatesVault from './VibeCoderCertificatesVault';
import VibeCoderDirectEngagement from './VibeCoderDirectEngagement';
import ProjectModal from '../ProjectModal';
import ScrollToTopFloating from '../ScrollToTopFloating';
import TechOrbitAvatar from './TechOrbitAvatar';
import Reveal from '../Reveal';
import { useCountUp } from '../../hooks/useCountUp';
import { getYearsOfExperienceString } from '../../utils/experience';
import type { AdminStore, Project } from '../../types';

interface VibeCoderThemeViewProps {
  store: AdminStore;
  onAdminClick: () => void;
  onNavigate: (path: string) => void;
}

// ── Compact Architectural Metric Cell ──────────────────────────
function PrestigeStatCell({
  value,
  label,
  sublabel,
  icon,
}: {
  value: string;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
}) {
  const { displayValue, elementRef } = useCountUp(value, { duration: 1500 });

  return (
    <div className="flex flex-col items-center sm:items-start justify-between px-4 py-4 sm:px-6 sm:py-5 text-center sm:text-left transition-colors hover:bg-[#FAF7F0]/80">
      <div className="mb-2.5 flex items-center justify-center sm:justify-between w-full">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E6DFD1] bg-[#FAF8F4] text-[#065F46]">
          {icon}
        </span>
      </div>
      <span
        ref={elementRef}
        className="font-sans text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-[-0.03em] leading-none tabular"
      >
        {displayValue}
      </span>
      <span className="mt-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#353430]">
        {label}
      </span>
      <span className="mt-0.5 text-[11px] text-[#78746A]">{sublabel}</span>
    </div>
  );
}

const CAPABILITY_PILLARS = [
  { num: '01', text: 'Frontend Web Architecture (React, Next.js, TypeScript)' },
  { num: '02', text: 'Enterprise Backend Systems (Laravel, Node.js, APIs)' },
  { num: '03', text: 'Cross-Platform Mobile Engineering (Flutter & Native)' },
  { num: '04', text: 'Enterprise AI & Autonomous Multi-Agent LLMs' },
  { num: '05', text: 'High-Concurrency Data (PostgreSQL, MySQL, Redis)' },
  { num: '06', text: 'Interactive 3D Web & Three.js WebGL Graphics' },
];

const PRACTICE_AREAS = [
  {
    num: '01',
    icon: <Code2 className="h-4 w-4 text-[#065F46]" />,
    title: 'Full-Stack Web Systems',
    desc: 'Scalable React, TypeScript & Next.js interfaces paired with resilient Laravel & Node.js microservices.',
    tag: 'Web Architecture',
  },
  {
    num: '02',
    icon: <Smartphone className="h-4 w-4 text-[#065F46]" />,
    title: 'Flutter Mobile Flagships',
    desc: 'Cross-platform iOS & Android apps with deterministic BLoC/Riverpod state and encrypted offline sync.',
    tag: 'iOS & Android',
  },
  {
    num: '03',
    icon: <BrainCircuit className="h-4 w-4 text-[#065F46]" />,
    title: 'Enterprise AI & LLMs',
    desc: 'RAG pipelines, autonomous ReAct multi-agent orchestration, vector search, and production guardrails.',
    tag: 'Autonomous AI',
  },
  {
    num: '04',
    icon: <Cloud className="h-4 w-4 text-[#065F46]" />,
    title: 'Cloud & Distributed Ops',
    desc: 'Containerized Docker services, automated CI/CD release pipelines, and high-throughput data schemas.',
    tag: 'Infrastructure',
  },
];

export default function VibeCoderThemeView({
  store,
  onAdminClick,
  onNavigate,
}: VibeCoderThemeViewProps) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const { config, projects = [], skills = [], certificates = [], milestones = [] } = store;

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#141413] selection:bg-[#065F46]/15 selection:text-[#064E3B]">
      {/* 1. Architectural Floating TopBar with Scroll Progress Hairline */}
      <VibeCoderTopBar onAdminClick={onAdminClick} onNavigate={onNavigate} />

      <main className="relative">
        {/* 2. Hero Section with Preserved 3D Mechanical Keyboard + Clouds + Parallax */}
        <VibeCoderHero config={config} />

        {/* 3. Unified Compact Authority Metrics Ribbon */}
        <section className="py-2 sm:py-4">
          <div className="shell max-w-6xl">
            <Reveal variant="fade-scale">
              <div className="rounded-[22px] border border-[#E5DEC9] bg-white/95 backdrop-blur-md shadow-[0_14px_40px_-24px_rgba(20,20,19,0.14),0_1px_2px_rgba(20,20,19,0.03)] overflow-hidden">
                <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ECE6DA]">
                  <PrestigeStatCell
                    icon={<Briefcase className="h-4 w-4" />}
                    value="50+"
                    label="Projects Shipped"
                    sublabel="Enterprise & Production Systems"
                  />
                  <PrestigeStatCell
                    icon={<Users className="h-4 w-4" />}
                    value="30+"
                    label="Client Engagements"
                    sublabel="High-Impact Technical Delivery"
                  />
                  <PrestigeStatCell
                    icon={<Award className="h-4 w-4" />}
                    value={getYearsOfExperienceString()}
                    label="Years Craftsmanship"
                    sublabel="Continuous Production Mastery"
                  />
                  <PrestigeStatCell
                    icon={<ShieldCheck className="h-4 w-4" />}
                    value="100%"
                    label="Delivery Integrity"
                    sublabel="SLA Discipline & Code Quality"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 4. Engineering Philosophy & Executive Profile */}
        <section id="about" className="py-12 sm:py-16 lg:py-20">
          <div className="shell">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <Reveal className="lg:col-span-7 space-y-5" variant="fade-right">
                <div className="space-y-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C37] block">
                    01 / Engineering Philosophy
                  </span>

                  <h2 className="font-sans text-2xl sm:text-4xl font-bold text-[#141413] tracking-[-0.03em] leading-[1.12]">
                    Precision Systems{' '}
                    <span className="font-editorial italic font-normal text-[#065F46] text-[1.12em]">
                      Built for Longevity
                    </span>
                  </h2>

                  <p className="text-[13px] sm:text-sm text-[#5B5850] leading-relaxed max-w-2xl">
                    Bridging executive product strategy with deep systems engineering — turning complex business requirements into clean, fault-tolerant architectures across web, mobile, and applied AI.
                  </p>
                </div>

                {/* Compact Core Competency Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {CAPABILITY_PILLARS.map((item) => (
                    <div
                      key={item.num}
                      className="flex items-center gap-3 rounded-xl border border-[#E6E0D4] bg-white px-3.5 py-3 shadow-[0_1px_2px_rgba(20,20,19,0.03)] hover:border-[#C9B99B] hover:shadow-[0_10px_24px_-16px_rgba(20,20,19,0.14)] transition-all"
                    >
                      <span className="font-mono text-[10px] font-semibold text-[#A67C37] bg-[#FAF6EC] border border-[#EAE0CA] rounded-md px-1.5 py-0.5 shrink-0">
                        {item.num}
                      </span>
                      <span className="text-[12.5px] font-semibold text-[#242320] leading-snug">
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
              </Reveal>

              {/* Executive Profile Card with 3D Tech Orbit Satellites */}
              <Reveal className="lg:col-span-5 flex justify-center items-center w-full" variant="fade-left" delay={90}>
                <TechOrbitAvatar
                  avatarUrl={config.ownerAvatar || '/images/profile-hud.png'}
                  ownerName={config.ownerName}
                  ownerSubtitle={config.ownerSubtitle}
                  ownerLocation={config.ownerLocation}
                />
              </Reveal>
            </div>
          </div>
        </section>

        {/* 5. Practice Areas / Services */}
        <section id="services" className="py-12 sm:py-16 lg:py-20 bg-[#F4F0E8]/75 border-y border-[#E7E1D5]">
          <div className="shell">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-7 sm:mb-9">
                <div className="space-y-1 max-w-2xl">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C37] block">
                    02 / Practice Areas
                  </span>
                  <h2 className="font-sans text-2xl sm:text-4xl font-bold text-[#141413] tracking-[-0.03em]">
                    What I Architect &amp; Deliver
                  </h2>
                </div>
                <p className="text-xs sm:text-[13px] text-[#5B5850] max-w-md leading-relaxed">
                  End-to-end technical ownership from domain modeling and RFCs through production observability.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PRACTICE_AREAS.map((svc, idx) => (
                <Reveal key={svc.num} delay={idx * 65} variant="fade-scale">
                  <div className="h-full group relative rounded-[20px] border border-[#E5DEC9] bg-white p-5 sm:p-6 shadow-[0_2px_4px_rgba(20,20,19,0.03)] hover:border-[#C59B50]/75 hover:shadow-[0_20px_40px_-24px_rgba(20,20,19,0.16)] hover:-translate-y-0.5 transition-all flex flex-col justify-between">
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6DFD1] bg-[#FAF8F4] group-hover:bg-[#065F46]/5 group-hover:border-[#065F46]/25 transition-colors">
                          {svc.icon}
                        </div>
                        <span className="font-mono text-[11px] font-semibold text-[#B3AA99] group-hover:text-[#A67C37] transition-colors">
                          {svc.num}
                        </span>
                      </div>
                      <h3 className="font-sans text-[16px] font-bold text-[#141413] tracking-[-0.015em] mb-1.5">
                        {svc.title}
                      </h3>
                      <p className="text-[12.5px] text-[#5B5850] leading-relaxed">{svc.desc}</p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[#F0EBE1] flex items-center justify-between">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7D786E]">
                        {svc.tag}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C59B50]/60 group-hover:bg-[#065F46] transition-colors" />
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Compact Prestige Portfolio (Curated Gallery + Archive Expand + Swiss Index Directory) */}
        <VibeCoderPortfolioSection
          projects={projects}
          onSelectProject={setSelectedProject}
        />

        {/* 7. Benchmarks & Compact Architectural Technology Matrix */}
        <VibeCoderExpertise skills={skills} />

        {/* 8. Interactive Executive Career Trajectory Timeline */}
        <VibeCoderCareerTimeline milestones={milestones} />

        {/* 9. Museum-Grade Certificates Vault with Lightbox Inspector */}
        <VibeCoderCertificatesVault certificates={certificates} />

        {/* 10. Private Advisory & Interactive Direct Engagement Dossier */}
        <VibeCoderDirectEngagement config={config} />
      </main>

      {/* 12. Quiet Architectural Footer */}
      <footer className="border-t border-[#E5DEC9] bg-[#F2EDE3] py-7">
        <div className="shell flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span className="font-['Zentronix','Plus_Jakarta_Sans',sans-serif] text-sm sm:text-base tracking-[0.12em] text-[#141413] uppercase">
              bramastyo<span className="text-[#A67C37]">.</span>
            </span>
            <span className="text-[#C7BFAE]" aria-hidden="true">·</span>
            <span className="text-xs text-[#6E6A61]">
              © {new Date().getFullYear()} {config.ownerName}. All rights reserved.
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#DFD7C8] bg-white/80 px-3 py-1 font-mono text-[10px] font-medium text-[#353430]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
              Available for Contracts &amp; Roles
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/stats')}
              title="Visitor Telemetry"
              className="font-mono text-[10px] text-[#9A9488] hover:text-[#141413] transition-colors cursor-pointer"
            >
              telemetry
            </button>
          </div>
        </div>
      </footer>

      {/* Project Case Study Modal (Matching Light Prestige Variant) */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          variant="light"
        />
      )}

      {/* Floating Scroll to Top Button */}
      <ScrollToTopFloating />
    </div>
  );
}
