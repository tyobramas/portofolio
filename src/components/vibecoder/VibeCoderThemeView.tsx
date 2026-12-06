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
  Laptop,
  Mail,
  Copy,
  Check,
  Globe,
  Linkedin,
  Github,
} from 'lucide-react';
import VibeCoderTopBar from './VibeCoderTopBar';
import VibeCoderHero from './VibeCoderHero';
import VibeCoderExpertise from './VibeCoderExpertise';
import ProjectModal from '../ProjectModal';
import ScrollToTopFloating from '../ScrollToTopFloating';
import TechOrbitAvatar from './TechOrbitAvatar';
import { useCountUp } from '../../hooks/useCountUp';
import { getYearsOfExperienceString } from '../../utils/experience';
import type { AdminStore, Project } from '../../types';

interface VibeCoderThemeViewProps {
  store: AdminStore;
  onAdminClick: () => void;
  onNavigate: (path: string) => void;
}

// ── Architectural Metric Cell ──────────────────────────────────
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
  const { displayValue, elementRef } = useCountUp(value, { duration: 1600 });

  return (
    <div className="flex flex-col items-center sm:items-start justify-between px-5 py-6 sm:px-7 sm:py-7 text-center sm:text-left transition-colors hover:bg-[#FAF7F0]/70">
      <div className="mb-3.5 flex items-center justify-between w-full">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6DFD1] bg-[#FAF8F4] text-[#065F46] mx-auto sm:mx-0">
          {icon}
        </span>
      </div>
      <span
        ref={elementRef}
        className="font-sans text-3xl sm:text-4xl font-extrabold text-[#141413] tracking-[-0.03em] leading-none tabular"
      >
        {displayValue}
      </span>
      <span className="mt-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#353430]">
        {label}
      </span>
      <span className="mt-0.5 text-xs text-[#78746A] font-normal">{sublabel}</span>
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
    icon: <Code2 className="h-5 w-5 text-[#065F46]" />,
    title: 'Full-Stack Web Systems',
    desc: 'Scalable React, TypeScript & Next.js interfaces paired with resilient Laravel & Node.js microservices built for long-term maintainability.',
    tag: 'Web Architecture',
  },
  {
    num: '02',
    icon: <Smartphone className="h-5 w-5 text-[#065F46]" />,
    title: 'Flutter Mobile Flagships',
    desc: 'Cross-platform iOS & Android applications with deterministic BLoC/Riverpod state, encrypted offline sync, and native 60fps performance.',
    tag: 'iOS & Android',
  },
  {
    num: '03',
    icon: <BrainCircuit className="h-5 w-5 text-[#065F46]" />,
    title: 'Enterprise AI & LLMs',
    desc: 'Retrieval-Augmented Generation (RAG), autonomous ReAct multi-agent workflows, vector search, and production LLM guardrails.',
    tag: 'Autonomous AI',
  },
  {
    num: '04',
    icon: <Cloud className="h-5 w-5 text-[#065F46]" />,
    title: 'Cloud & Distributed Ops',
    desc: 'Containerized Docker services, automated CI/CD release pipelines, observability, and high-throughput relational & NoSQL schemas.',
    tag: 'Infrastructure',
  },
];

export default function VibeCoderThemeView({ store, onAdminClick, onNavigate }: VibeCoderThemeViewProps) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const { config, projects = [], skills = [], certificates = [], milestones = [] } = store;
  const email = config.ownerEmail || 'bramastyodevops@gmail.com';
  const careerMilestones = milestones.filter((m) => m.type !== 'education').slice(0, 4);

  const filteredProjects =
    activeCategory === 'all'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#141413] selection:bg-[#065F46]/15 selection:text-[#064E3B]">
      {/* 1. Architectural Floating TopBar */}
      <VibeCoderTopBar onAdminClick={onAdminClick} onNavigate={onNavigate} />

      <main className="relative">
        {/* 2. Hero Section with Preserved 3D Mechanical Keyboard + Clouds + Parallax */}
        <VibeCoderHero config={config} />

        {/* 3. Unified Architectural Authority Metrics Ribbon */}
        <section className="py-4 sm:py-6">
          <div className="shell max-w-6xl">
            <div className="rounded-[24px] border border-[#E5DEC9] bg-white/95 backdrop-blur-md shadow-[0_16px_44px_-24px_rgba(20,20,19,0.14),0_1px_2px_rgba(20,20,19,0.03)] overflow-hidden">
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
          </div>
        </section>

        {/* 4. Engineering Philosophy & Executive Profile */}
        <section id="about" className="py-20 sm:py-28">
          <div className="shell">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-3">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A67C37] block">
                    01 / Engineering Philosophy
                  </span>

                  <h2 className="font-sans text-3xl sm:text-5xl font-bold text-[#141413] tracking-[-0.03em] leading-[1.1]">
                    Precision Systems{' '}
                    <span className="font-editorial italic font-normal text-[#065F46] text-[1.12em]">
                      Built for Longevity
                    </span>
                  </h2>

                  <p className="text-sm sm:text-[15px] text-[#5B5850] leading-relaxed max-w-2xl">
                    Bridging executive product strategy with deep systems engineering — turning ambiguous business requirements into clean, fault-tolerant architectures across web, mobile, and applied AI.
                  </p>
                </div>

                {/* Core Competency Matrix */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                  {CAPABILITY_PILLARS.map((item) => (
                    <div
                      key={item.num}
                      className="group flex items-start gap-3.5 rounded-2xl border border-[#E6E0D4] bg-white p-4 shadow-[0_1px_2px_rgba(20,20,19,0.03)] hover:border-[#C9B99B] hover:shadow-[0_12px_26px_-18px_rgba(20,20,19,0.16)] transition-all"
                    >
                      <span className="font-mono text-[11px] font-semibold text-[#A67C37] bg-[#FAF6EC] border border-[#EAE0CA] rounded-lg px-2 py-0.5 shrink-0 mt-0.5">
                        {item.num}
                      </span>
                      <span className="text-[13px] font-semibold text-[#242320] leading-snug">
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Executive Profile Card with 3D Tech Orbit Satellites */}
              <div className="lg:col-span-5 flex justify-center items-center w-full">
                <TechOrbitAvatar
                  avatarUrl={config.ownerAvatar || '/images/profile-hud.png'}
                  ownerName={config.ownerName}
                  ownerSubtitle={config.ownerSubtitle}
                  ownerLocation={config.ownerLocation}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 5. Practice Areas / Services */}
        <section id="services" className="py-20 sm:py-28 bg-[#F4F0E8]/75 border-y border-[#E7E1D5]">
          <div className="shell">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div className="space-y-2 max-w-2xl">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A67C37] block">
                  02 / Practice Areas
                </span>
                <h2 className="font-sans text-3xl sm:text-5xl font-bold text-[#141413] tracking-[-0.03em]">
                  What I Architect &amp; Deliver
                </h2>
              </div>
              <p className="text-sm text-[#5B5850] max-w-md leading-relaxed">
                End-to-end technical ownership from domain modeling and architecture RFCs through production observability.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {PRACTICE_AREAS.map((svc) => (
                <div
                  key={svc.num}
                  className="group relative rounded-[24px] border border-[#E5DEC9] bg-white p-6 sm:p-7 shadow-[0_2px_4px_rgba(20,20,19,0.03)] hover:border-[#C59B50]/70 hover:shadow-[0_22px_44px_-24px_rgba(20,20,19,0.16)] hover:-translate-y-1 transition-all flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="mb-6 flex items-center justify-between">
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E6DFD1] bg-[#FAF8F4] group-hover:bg-[#065F46]/5 group-hover:border-[#065F46]/25 transition-colors">
                        {svc.icon}
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#B3AA99] group-hover:text-[#A67C37] transition-colors">
                        {svc.num}
                      </span>
                    </div>
                    <h3 className="font-sans text-lg font-bold text-[#141413] tracking-[-0.015em] mb-2.5">
                      {svc.title}
                    </h3>
                    <p className="text-[13px] text-[#5B5850] leading-relaxed">{svc.desc}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#F0EBE1] flex items-center justify-between">
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7D786E]">
                      {svc.tag}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C59B50]/60 group-hover:bg-[#065F46] transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Featured Case Studies */}
        <section id="projects" className="py-20 sm:py-28">
          <div className="shell">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div className="space-y-2">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A67C37] block">
                  03 / Selected Portfolio
                </span>
                <h2 className="font-sans text-3xl sm:text-5xl font-bold text-[#141413] tracking-[-0.03em]">
                  Featured Case Studies
                </h2>
              </div>

              {/* Segmented Filter Control */}
              <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl sm:rounded-full border border-[#E4DDD0] bg-[#F2EDE3] p-1 self-start lg:self-auto">
                {['all', 'saas', 'web', 'mobile', 'api'].map((cat) => {
                  const count =
                    cat === 'all'
                      ? projects.length
                      : projects.filter((p) => p.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`inline-flex items-center gap-1.5 rounded-xl sm:rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em] transition-all cursor-pointer ${
                        activeCategory === cat
                          ? 'bg-[#141517] text-[#FAF8F4] shadow-[0_4px_12px_-4px_rgba(20,21,23,0.4)]'
                          : 'text-[#57544D] hover:text-[#141413]'
                      }`}
                    >
                      <span>{cat}</span>
                      <span
                        className={`font-mono text-[10px] ${
                          activeCategory === cat ? 'text-[#D4AF6A]' : 'text-[#8C877D]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gallery-Grade Projects Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  className="group flex flex-col justify-between rounded-[24px] border border-[#E5DEC9] bg-white p-4 sm:p-5 shadow-[0_2px_6px_rgba(20,20,19,0.03)] hover:border-[#C59B50]/75 hover:shadow-[0_24px_48px_-24px_rgba(20,20,19,0.18)] hover:-translate-y-1 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46] focus-visible:ring-offset-2"
                >
                  <div>
                    {/* Image Frame */}
                    <div className="relative aspect-[16/10] w-full rounded-[16px] border border-[#ECE6DA] bg-[#F5F2EA] overflow-hidden mb-5">
                      {project.image ? (
                        <img
                          src={project.image}
                          alt={project.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#F4EFE4] to-[#EAE3D5] text-[#9A9488]">
                          <Laptop size={30} />
                        </div>
                      )}
                      <span className="absolute top-3 right-3 rounded-full border border-white/60 bg-[#141517]/80 backdrop-blur-md px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FAF8F4]">
                        {project.category}
                      </span>
                    </div>

                    <div className="px-1">
                      <h3 className="font-sans text-[19px] font-bold text-[#141413] tracking-[-0.02em] mb-2 group-hover:text-[#065F46] transition-colors leading-snug">
                        {project.title}
                      </h3>
                      <p className="text-[13px] text-[#5B5850] line-clamp-2 leading-relaxed mb-4">
                        {project.description}
                      </p>

                      {/* Refined Tech Stack Pills */}
                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {project.techStack?.slice(0, 4).map((tech, i) => (
                          <span
                            key={i}
                            className="rounded-md border border-[#E8E2D6] bg-[#FAF8F4] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#524F48]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mx-1 pt-3.5 border-t border-[#EFEAE0] flex items-center justify-between">
                    {project.status === 'live' ? (
                      <span className="font-mono text-[10.5px] font-semibold text-[#065F46] flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        In Production
                      </span>
                    ) : project.status === 'private' ? (
                      <span className="font-mono text-[10.5px] font-medium text-[#6B665D] flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#A67C37]" />
                        Private Enterprise
                      </span>
                    ) : project.status === 'wip' ? (
                      <span className="font-mono text-[10.5px] font-medium text-[#9A7432] flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        In Development
                      </span>
                    ) : project.status === 'completed' ? (
                      <span className="font-mono text-[10.5px] font-medium text-[#57544D] flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#57544D]" />
                        Completed
                      </span>
                    ) : (
                      <span className="font-mono text-[10.5px] font-medium text-[#6B665D] flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#9A9488]" />
                        Case Study
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#141413] group-hover:text-[#065F46] group-hover:translate-x-0.5 transition-all">
                      View Dossier <ArrowUpRight size={14} className="text-[#A67C37]" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Benchmarks & Technical Mastery */}
        <VibeCoderExpertise skills={skills} />

        {/* 8. Career Trajectory (Executive Experience Summary) */}
        {careerMilestones.length > 0 && (
          <section className="py-16 sm:py-24 bg-[#F4F0E8]/60 border-t border-[#E7E1D5]">
            <div className="shell max-w-5xl">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div className="space-y-2">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A67C37] block">
                    06 / Career Trajectory
                  </span>
                  <h2 className="font-sans text-3xl sm:text-4xl font-bold text-[#141413] tracking-[-0.03em]">
                    Leadership &amp; Engineering Tenure
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#6E6A61]">
                  2013 — Present ({getYearsOfExperienceString()} Years)
                </span>
              </div>

              <div className="divide-y divide-[#E4DDD0] rounded-[24px] border border-[#E5DEC9] bg-white shadow-[0_2px_6px_rgba(20,20,19,0.03)] overflow-hidden">
                {careerMilestones.map((ms) => (
                  <div
                    key={ms.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 p-6 sm:p-7 hover:bg-[#FAF8F4]/70 transition-colors"
                  >
                    <div className="md:col-span-3">
                      <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A67C37]">
                        {ms.period}
                      </span>
                      <p className="mt-1 text-xs font-medium text-[#6E6A61]">
                        {ms.organisation}
                      </p>
                    </div>
                    <div className="md:col-span-9 space-y-1.5">
                      <h3 className="font-sans text-base sm:text-lg font-bold text-[#141413] tracking-[-0.015em]">
                        {ms.title}
                      </h3>
                      <p className="text-[13px] text-[#5B5850] leading-relaxed">
                        {ms.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 9. Verified Accreditations / Certificates */}
        {certificates && certificates.length > 0 && (
          <section id="certificates" className="py-20 sm:py-28 bg-[#FAF8F4] border-t border-[#EAE4D8]">
            <div className="shell max-w-6xl">
              <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-12">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A67C37] block">
                  07 / Verified Credentials
                </span>
                <h2 className="font-sans text-3xl sm:text-5xl font-bold text-[#141413] tracking-[-0.03em]">
                  Industry Accreditations
                </h2>
                <p className="text-sm text-[#5B5850]">
                  Formal certifications validating specialized depth in AI engineering, cloud systems, and software architecture.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="group flex flex-col justify-between rounded-[22px] border border-[#E5DEC9] bg-white p-5 shadow-[0_2px_6px_rgba(20,20,19,0.03)] hover:border-[#C59B50]/75 hover:shadow-[0_20px_40px_-24px_rgba(20,20,19,0.16)] hover:-translate-y-0.5 transition-all"
                  >
                    <div>
                      {cert.image && (
                        <a
                          href={cert.credentialUrl || cert.image}
                          target="_blank"
                          rel="noreferrer"
                          className="block relative aspect-[16/11] w-full rounded-[14px] overflow-hidden border border-[#ECE6DA] bg-[#F5F2EA] mb-4 group/thumb"
                          title={`View ${cert.title}`}
                        >
                          <img
                            src={cert.image}
                            alt={cert.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-center group-hover/thumb:scale-[1.04] transition-transform duration-500"
                          />
                        </a>
                      )}
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#065F46] truncate">
                          {cert.issuer}
                        </span>
                        {cert.hours && (
                          <span className="font-mono text-[10px] font-medium text-[#6E6A61] bg-[#FAF8F4] border border-[#E6DFD2] px-2 py-0.5 rounded-full shrink-0">
                            {cert.hours}
                          </span>
                        )}
                      </div>
                      <h4 className="font-sans text-[15px] font-bold text-[#141413] tracking-[-0.01em] mt-1 line-clamp-2 leading-snug">
                        {cert.title}
                      </h4>
                      {cert.description && (
                        <p className="text-xs text-[#5B5850] mt-2 line-clamp-2 leading-relaxed">
                          {cert.description}
                        </p>
                      )}
                    </div>
                    <div className="mt-5 pt-3.5 border-t border-[#F0EBE1] flex items-center justify-between font-mono text-[11px] text-[#78746A]">
                      <span>{cert.issueDate}</span>
                      <div className="flex items-center gap-3">
                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#141413] hover:text-[#065F46] inline-flex items-center gap-1 font-semibold transition-colors"
                          >
                            <span>Inspect</span>
                            <ArrowUpRight size={12} className="text-[#A67C37]" />
                          </a>
                        )}
                        <span className="text-[#065F46] inline-flex items-center gap-1 font-semibold">
                          <CheckCircle2 size={12} /> Verified
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 10. Obsidian Executive Collaboration Banner */}
        <section className="py-10 sm:py-14 bg-[#FAF8F4]">
          <div className="shell">
            <div className="relative overflow-hidden rounded-[28px] bg-[#141517] border border-[#26282E] p-8 sm:p-12 shadow-[0_32px_70px_-28px_rgba(20,21,23,0.45)]">
              <div
                className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(197,155,80,0.22)_0%,transparent_70%)] blur-2xl"
                aria-hidden="true"
              />
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
                <div className="space-y-2.5 max-w-2xl">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#D4AF6A] block">
                    Private Advisory &amp; Delivery
                  </span>
                  <h3 className="font-sans text-2xl sm:text-4xl font-bold text-white tracking-[-0.03em] leading-tight">
                    Ready to Build Something{' '}
                    <span className="font-editorial italic font-normal text-[#E5C98B] text-[1.14em]">
                      Exceptional?
                    </span>
                  </h3>
                  <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                    Have a mission-critical AI, LLM, mobile, or distributed platform initiative? Let&apos;s align on architecture, milestones, and execution velocity.
                  </p>
                </div>

                <div className="shrink-0">
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#FAF8F4] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.1em] text-[#141517] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.45)] hover:bg-[#E5C98B] hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    <span>Start a Conversation</span>
                    <ArrowRight size={15} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 11. Direct Inquiry & Global Remote Collaboration Dossier */}
        <section id="contact" className="py-20 sm:py-28 bg-[#F4F0E8]/70 border-t border-[#E7E1D5]">
          <div className="shell">
            {/* Section Header */}
            <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14 space-y-3">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A67C37] block">
                08 / Direct Engagement
              </span>
              <h2 className="font-sans text-3xl sm:text-5xl font-bold text-[#141413] tracking-[-0.03em]">
                Let&apos;s Build Something Bold
              </h2>
              <p className="text-sm text-[#5B5850] max-w-xl mx-auto leading-relaxed">
                <strong className="text-[#141413] font-semibold">Actively open for international opportunities:</strong> Senior remote engineering retainers, turnkey project delivery, and fractional AI / Mobile architecture.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-12 items-stretch">
              {/* Left Column: Direct Inquiry Channels */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="rounded-[28px] border border-[#E5DEC9] bg-white p-6 sm:p-8 shadow-[0_16px_44px_-28px_rgba(20,20,19,0.14)] h-full flex flex-col justify-between space-y-6">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-5">
                      <div>
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A67C37] block">
                          Direct Channel
                        </span>
                        <h3 className="font-sans text-xl font-bold text-[#141413] mt-0.5">
                          Get In Touch
                        </h3>
                      </div>
                      <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-1 rounded-full">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                        <span>Available</span>
                      </div>
                    </div>

                    {/* Email Card */}
                    <div className="rounded-2xl border border-[#EAE4D8] bg-[#FAF8F4] p-5 space-y-3.5">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7D786E] block">
                        Primary Email
                      </span>
                      <p className="font-mono text-sm sm:text-[15px] font-semibold text-[#141413] select-all break-all">
                        {email}
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <a
                          href={`mailto:${email}`}
                          className="inline-flex items-center gap-2 rounded-full bg-[#141517] px-4 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#064E3B] transition-colors cursor-pointer"
                        >
                          <Mail size={13} className="text-[#D4AF6A]" />
                          <span>Send Email</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD7C8] bg-white px-4 py-2 text-xs font-mono font-medium text-[#2E2D29] hover:border-[#A67C37] transition-colors cursor-pointer"
                        >
                          {copiedEmail ? (
                            <Check size={13} className="text-emerald-600" />
                          ) : (
                            <Copy size={13} className="text-[#78746A]" />
                          )}
                          <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Location & NDA */}
                    <div className="space-y-3">
                      <div className="flex items-start gap-3.5 rounded-2xl border border-[#EFEAE0] bg-white p-4">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E6DFD1] bg-[#FAF8F4] text-[#A67C37]">
                          <MapPin size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#141413]">Location &amp; Timezone</p>
                          <p className="text-xs text-[#5B5850] mt-0.5">
                            {config.ownerLocation || 'Jakarta, Indonesia'} (UTC+7) · Worldwide Remote
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3.5 rounded-2xl border border-[#EFEAE0] bg-white p-4">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E6DFD1] bg-[#FAF8F4] text-[#065F46]">
                          <ShieldCheck size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#141413]">Confidentiality &amp; NDA</p>
                          <p className="text-xs text-[#5B5850] mt-0.5">
                            Proprietary codebases, roadmaps, and client IP protected under strict mutual NDA.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Professional Networks */}
                  <div className="pt-4 border-t border-[#EFEAE0] flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#78746A]">Professional Profiles</span>
                    <div className="flex items-center gap-2">
                      {config.ownerLinkedIn && (
                        <a
                          href={config.ownerLinkedIn}
                          target="_blank"
                          rel="noreferrer"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2DACB] bg-[#FAF8F4] text-[#141413] hover:bg-[#141517] hover:text-white hover:border-[#141517] transition-all"
                          title="LinkedIn Profile"
                        >
                          <Linkedin size={15} />
                        </a>
                      )}
                      {config.ownerGithub && (
                        <a
                          href={config.ownerGithub}
                          target="_blank"
                          rel="noreferrer"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2DACB] bg-[#FAF8F4] text-[#141413] hover:bg-[#141517] hover:text-white hover:border-[#141517] transition-all"
                          title="GitHub Profile"
                        >
                          <Github size={15} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Remote & Project-Based Engagement Dossier */}
              <div className="lg:col-span-7">
                <div className="rounded-[28px] border border-[#E5DEC9] bg-white p-6 sm:p-8 shadow-[0_16px_44px_-28px_rgba(20,20,19,0.14)] h-full flex flex-col justify-between space-y-6">
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE0] pb-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6DFD1] bg-[#FAF8F4] text-[#065F46]">
                          <Globe size={18} />
                        </span>
                        <div>
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A67C37] block">
                            Global Readiness
                          </span>
                          <h3 className="font-sans text-lg sm:text-xl font-bold text-[#141413] mt-0.5">
                            Remote &amp; Project-Based Engagements
                          </h3>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-[#57544D] bg-[#FAF8F4] border border-[#E5DEC9] px-3 py-1 rounded-full">
                        100% Distributed · WFA
                      </span>
                    </div>

                    {/* 4 Engagement Pillars */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { title: 'Remote & WFA', sub: '100% Distributed' },
                        { title: 'Turnkey MVPs', sub: 'End-to-End Scope' },
                        { title: 'Global Overlap', sub: 'US / EU / APAC' },
                        { title: 'Lead & Advisory', sub: 'Sprint / Retainer' },
                      ].map((pillar) => (
                        <div
                          key={pillar.title}
                          className="rounded-2xl border border-[#EAE4D8] bg-[#FAF8F4] p-3.5 text-center"
                        >
                          <span className="text-xs font-bold text-[#141413] block">{pillar.title}</span>
                          <span className="font-mono text-[10px] text-[#78746A] mt-0.5 block">
                            {pillar.sub}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Executive Narrative */}
                    <p className="text-[13.5px] text-[#5B5850] leading-relaxed">
                      <strong className="text-[#141413] font-semibold">
                        Proven autonomy for international engineering teams.
                      </strong>{' '}
                      Delivering enterprise web platforms, production multi-agent AI systems, and flagship mobile apps with zero micromanagement. High-cadence asynchronous execution — clear architecture RFCs, documented PRs, proactive video demos — paired with reliable daily synchronous overlap for any global timezone.
                    </p>

                    {/* Engagement Guarantees */}
                    <div className="pt-4 border-t border-[#EFEAE0] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#4A4944]">
                      {[
                        {
                          title: 'Remote Principal Roles',
                          desc: 'Direct integration into distributed product engineering squads',
                        },
                        {
                          title: 'Project-Based Delivery',
                          desc: 'Turnkey platforms, AI agent pipelines & mobile applications',
                        },
                        {
                          title: 'Timezone Agnostic',
                          desc: 'Flexible overlap windows aligned with your sprint ceremonies',
                        },
                        {
                          title: 'Enterprise IP Protection',
                          desc: 'Full commercial confidentiality under mutual NDA',
                        },
                      ].map((g) => (
                        <div key={g.title} className="flex items-start gap-2.5">
                          <CheckCircle2 size={15} className="text-[#065F46] shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-[#141413] font-semibold">{g.title}:</strong> {g.desc}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="pt-5 border-t border-[#EFEAE0] flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="font-mono text-[11px] text-[#6E6A61] text-center sm:text-left">
                      <span className="text-[#065F46] font-semibold">Response window:</span> Within 12–24h
                    </div>

                    <a
                      href={`mailto:${email}?subject=Remote%20Opportunity%20/%20Project%20Inquiry`}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#141517] px-6 py-3 text-xs font-semibold tracking-[0.04em] text-[#FAF8F4] shadow-[0_12px_28px_-10px_rgba(20,21,23,0.45)] hover:bg-[#064E3B] hover:-translate-y-0.5 transition-all w-full sm:w-auto shrink-0 cursor-pointer"
                    >
                      <Mail size={14} className="text-[#D4AF6A]" />
                      <span>Discuss Opportunity</span>
                      <ArrowUpRight size={14} className="text-[#D4AF6A]" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 12. Quiet Architectural Footer */}
      <footer className="border-t border-[#E5DEC9] bg-[#F2EDE3] py-9">
        <div className="shell flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span className="font-['Zentronix','Plus_Jakarta_Sans',sans-serif] text-base tracking-[0.12em] text-[#141413] uppercase">
              bramastyo<span className="text-[#A67C37]">.</span>
            </span>
            <span className="text-[#C7BFAE]" aria-hidden="true">·</span>
            <span className="text-xs text-[#6E6A61]">
              © {new Date().getFullYear()} {config.ownerName}. All rights reserved.
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#DFD7C8] bg-white/80 px-3.5 py-1 font-mono text-[10.5px] font-medium text-[#353430]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
              Available for Contracts &amp; Roles
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/stats')}
              title="Visitor Telemetry"
              className="font-mono text-[10.5px] text-[#9A9488] hover:text-[#141413] transition-colors cursor-pointer"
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
