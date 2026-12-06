import { useState } from 'react';
import {
  Briefcase,
  Users,
  Award,
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Smartphone,
  BrainCircuit,
  Cloud,
  MapPin,
  Mail,
  Copy,
  Check,
  Globe,
  Linkedin,
  Github,
} from 'lucide-react';
import VibeCoderTopBar from './VibeCoderTopBar';
import VibeCoderHero from './VibeCoderHero';
import VibeCoderPortfolioSection from './VibeCoderPortfolioSection';
import VibeCoderExpertise from './VibeCoderExpertise';
import VibeCoderCareerTimeline from './VibeCoderCareerTimeline';
import VibeCoderCertificatesVault from './VibeCoderCertificatesVault';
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
  const [copiedEmail, setCopiedEmail] = useState(false);

  const { config, projects = [], skills = [], certificates = [], milestones = [] } = store;
  const email = config.ownerEmail || 'bramastyodevops@gmail.com';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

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

        {/* 10. Compact Obsidian Executive Collaboration Banner */}
        <section className="py-6 sm:py-10 bg-[#FAF8F4]">
          <div className="shell">
            <Reveal variant="fade-scale">
              <div className="relative overflow-hidden rounded-[24px] bg-[#141517] border border-[#26282E] p-6 sm:p-9 lg:p-10 shadow-[0_28px_60px_-28px_rgba(20,21,23,0.45)]">
                <div
                  className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(197,155,80,0.22)_0%,transparent_70%)] blur-2xl"
                  aria-hidden="true"
                />
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                  <div className="space-y-2 max-w-2xl">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF6A] block">
                      Private Advisory &amp; Delivery
                    </span>
                    <h3 className="font-sans text-2xl sm:text-3xl font-bold text-white tracking-[-0.03em] leading-tight">
                      Ready to Build Something{' '}
                      <span className="font-editorial italic font-normal text-[#E5C98B] text-[1.14em]">
                        Exceptional?
                      </span>
                    </h3>
                    <p className="text-xs sm:text-[13.5px] text-white/65 leading-relaxed">
                      Have a mission-critical AI, LLM, mobile, or distributed platform initiative? Let&apos;s align on architecture, milestones, and execution velocity.
                    </p>
                  </div>

                  <div className="shrink-0">
                    <a
                      href="#contact"
                      className="inline-flex items-center gap-2 rounded-full bg-[#FAF8F4] px-6 py-3 text-xs font-bold uppercase tracking-[0.1em] text-[#141517] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.45)] hover:bg-[#E5C98B] hover:-translate-y-0.5 transition-all cursor-pointer"
                    >
                      <span>Start a Conversation</span>
                      <ArrowRight size={14} />
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 11. Compact Direct Inquiry & Global Remote Collaboration Dossier */}
        <section id="contact" className="py-12 sm:py-16 lg:py-20 bg-[#F4F0E8]/70 border-t border-[#E7E1D5]">
          <div className="shell">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-7 sm:mb-9">
                <div className="space-y-1">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C37] block">
                    08 / Direct Engagement
                  </span>
                  <h2 className="font-sans text-2xl sm:text-4xl font-bold text-[#141413] tracking-[-0.03em]">
                    Let&apos;s Build Something{' '}
                    <span className="font-editorial italic font-normal text-[#065F46] text-[1.12em]">
                      Bold
                    </span>
                  </h2>
                </div>
                <p className="text-xs sm:text-[13px] text-[#5B5850] max-w-md leading-relaxed">
                  <strong className="text-[#141413] font-semibold">Open for international mandates:</strong> Senior remote retainers, turnkey delivery, and fractional AI / Mobile architecture.
                </p>
              </div>
            </Reveal>

            <div className="grid gap-4 sm:gap-5 lg:grid-cols-12 items-stretch">
              {/* Left Column: Direct Inquiry Channels */}
              <Reveal className="lg:col-span-5 flex flex-col" variant="fade-right">
                <div className="rounded-[24px] border border-[#E5DEC9] bg-white p-5 sm:p-6 shadow-[0_14px_40px_-28px_rgba(20,20,19,0.14)] h-full flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-4">
                      <div>
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A67C37] block">
                          Direct Channel
                        </span>
                        <h3 className="font-sans text-lg font-bold text-[#141413] mt-0.5">
                          Get In Touch
                        </h3>
                      </div>
                      <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-1 rounded-full">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                        <span>Available</span>
                      </div>
                    </div>

                    {/* Email Card */}
                    <div className="rounded-2xl border border-[#EAE4D8] bg-[#FAF8F4] p-4 space-y-3">
                      <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#7D786E] block">
                        Primary Email
                      </span>
                      <p className="font-mono text-sm font-semibold text-[#141413] select-all break-all">
                        {email}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={`mailto:${email}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#141517] px-4 py-2 text-[11.5px] font-semibold text-[#FAF8F4] hover:bg-[#064E3B] transition-colors cursor-pointer"
                        >
                          <Mail size={13} className="text-[#D4AF6A]" />
                          <span>Send Email</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD7C8] bg-white px-3.5 py-2 text-[11.5px] font-mono font-medium text-[#2E2D29] hover:border-[#A67C37] transition-colors cursor-pointer"
                        >
                          {copiedEmail ? (
                            <Check size={12} className="text-emerald-600" />
                          ) : (
                            <Copy size={12} className="text-[#78746A]" />
                          )}
                          <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Compact Metadata */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                      <div className="flex items-start gap-3 rounded-xl border border-[#EFEAE0] bg-white p-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E6DFD1] bg-[#FAF8F4] text-[#A67C37]">
                          <MapPin size={14} />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[#141413]">Location &amp; Timezone</p>
                          <p className="text-[11.5px] text-[#5B5850] mt-0.5">
                            {config.ownerLocation || 'Jakarta, Indonesia'} (UTC+7) · Remote
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 rounded-xl border border-[#EFEAE0] bg-white p-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E6DFD1] bg-[#FAF8F4] text-[#065F46]">
                          <ShieldCheck size={14} />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[#141413]">Confidentiality &amp; NDA</p>
                          <p className="text-[11.5px] text-[#5B5850] mt-0.5">
                            Strict mutual NDA for proprietary codebases &amp; client IP.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Professional Networks */}
                  <div className="pt-3.5 border-t border-[#EFEAE0] flex items-center justify-between">
                    <span className="font-mono text-[10.5px] text-[#78746A]">Profiles</span>
                    <div className="flex items-center gap-2">
                      {config.ownerLinkedIn && (
                        <a
                          href={config.ownerLinkedIn}
                          target="_blank"
                          rel="noreferrer"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2DACB] bg-[#FAF8F4] text-[#141413] hover:bg-[#141517] hover:text-white hover:border-[#141517] transition-all"
                          title="LinkedIn Profile"
                        >
                          <Linkedin size={14} />
                        </a>
                      )}
                      {config.ownerGithub && (
                        <a
                          href={config.ownerGithub}
                          target="_blank"
                          rel="noreferrer"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2DACB] bg-[#FAF8F4] text-[#141413] hover:bg-[#141517] hover:text-white hover:border-[#141517] transition-all"
                          title="GitHub Profile"
                        >
                          <Github size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* Right Column: Remote & Project-Based Engagement Dossier */}
              <Reveal className="lg:col-span-7" variant="fade-left" delay={80}>
                <div className="rounded-[24px] border border-[#E5DEC9] bg-white p-5 sm:p-6 shadow-[0_14px_40px_-28px_rgba(20,20,19,0.14)] h-full flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] pb-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6DFD1] bg-[#FAF8F4] text-[#065F46]">
                          <Globe size={16} />
                        </span>
                        <div>
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A67C37] block">
                            Global Readiness
                          </span>
                          <h3 className="font-sans text-lg font-bold text-[#141413] mt-0.5">
                            Remote &amp; Project-Based Engagements
                          </h3>
                        </div>
                      </div>

                      <span className="inline-flex items-center font-mono text-[10px] font-semibold text-[#57544D] bg-[#FAF8F4] border border-[#E5DEC9] px-2.5 py-1 rounded-full">
                        100% Distributed · WFA
                      </span>
                    </div>

                    {/* 4 Engagement Pillars */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        { title: 'Remote & WFA', sub: '100% Distributed' },
                        { title: 'Turnkey MVPs', sub: 'End-to-End Scope' },
                        { title: 'Global Overlap', sub: 'US / EU / APAC' },
                        { title: 'Lead & Advisory', sub: 'Sprint / Retainer' },
                      ].map((pillar) => (
                        <div
                          key={pillar.title}
                          className="rounded-xl border border-[#EAE4D8] bg-[#FAF8F4] p-3 text-center"
                        >
                          <span className="text-[11.5px] font-bold text-[#141413] block">
                            {pillar.title}
                          </span>
                          <span className="font-mono text-[9.5px] text-[#78746A] mt-0.5 block">
                            {pillar.sub}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-[13px] text-[#5B5850] leading-relaxed">
                      <strong className="text-[#141413] font-semibold">
                        Proven autonomy for international engineering teams.
                      </strong>{' '}
                      Delivering enterprise web platforms, production multi-agent AI systems, and flagship mobile apps with clear RFCs, documented PRs, proactive video demos, and reliable daily overlap for any global timezone.
                    </p>

                    <div className="pt-3 border-t border-[#EFEAE0] grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12px] text-[#4A4944]">
                      {[
                        {
                          title: 'Remote Principal Roles',
                          desc: 'Direct integration into distributed product squads',
                        },
                        {
                          title: 'Project-Based Delivery',
                          desc: 'Turnkey platforms, AI pipelines & mobile apps',
                        },
                        {
                          title: 'Timezone Agnostic',
                          desc: 'Flexible overlap aligned with your sprint rhythm',
                        },
                        {
                          title: 'Enterprise IP Security',
                          desc: 'Full commercial confidentiality under mutual NDA',
                        },
                      ].map((g) => (
                        <div key={g.title} className="flex items-start gap-2">
                          <CheckCircle2 size={14} className="text-[#065F46] shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-[#141413] font-semibold">{g.title}:</strong> {g.desc}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="pt-4 border-t border-[#EFEAE0] flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="font-mono text-[10.5px] text-[#6E6A61] text-center sm:text-left">
                      <span className="text-[#065F46] font-semibold">Response window:</span> Within 12–24h
                    </div>

                    <a
                      href={`mailto:${email}?subject=Remote%20Opportunity%20/%20Project%20Inquiry`}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#141517] px-5 py-2.5 text-xs font-semibold tracking-[0.04em] text-[#FAF8F4] shadow-[0_12px_28px_-10px_rgba(20,21,23,0.45)] hover:bg-[#064E3B] hover:-translate-y-0.5 transition-all w-full sm:w-auto shrink-0 cursor-pointer"
                    >
                      <Mail size={13} className="text-[#D4AF6A]" />
                      <span>Discuss Opportunity</span>
                      <ArrowUpRight size={13} className="text-[#D4AF6A]" />
                    </a>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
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
