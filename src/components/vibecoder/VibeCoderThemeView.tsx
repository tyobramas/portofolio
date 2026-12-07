import { useState } from 'react';
import { Check } from 'lucide-react';
import VibeCoderTopBar from './VibeCoderTopBar';
import VibeCoderHero from './VibeCoderHero';
import VibeCoderPortfolioSection from './VibeCoderPortfolioSection';
import VibeCoderExpertise from './VibeCoderExpertise';
import VibeCoderCareerTimeline from './VibeCoderCareerTimeline';
import VibeCoderCertificatesVault from './VibeCoderCertificatesVault';
import VibeCoderFaq from './VibeCoderFaq';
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

function QuietStatItem({
  value,
  label,
  detail,
}: {
  value: string;
  label: string;
  detail: string;
}) {
  const { displayValue, elementRef } = useCountUp(value, { duration: 1400 });

  return (
    <div className="py-5 sm:py-6 px-3 sm:px-6 text-center sm:text-left">
      <span
        ref={elementRef}
        className="font-brand text-3xl sm:text-[34px] font-semibold text-[#161614] tracking-[-0.03em] leading-none tabular block"
      >
        {displayValue}
      </span>
      <span className="mt-1.5 block text-[13px] font-semibold text-[#2E2D29]">{label}</span>
      <span className="mt-0.5 block text-[11.5px] text-[#78746A]">{detail}</span>
    </div>
  );
}

const CORE_STRENGTHS = [
  'Web platforms & dashboards (React, Next.js, TypeScript)',
  'Backend APIs & business systems (Laravel, Node.js, FastAPI)',
  'Mobile apps for iOS & Android (Flutter & native bridges)',
  'Practical AI tools, RAG search, and workflow automation',
  'Database architecture & performance (PostgreSQL, MySQL, Redis)',
  'Interactive 3D & WebGL interfaces (Three.js)',
];

const SERVICES = [
  {
    title: 'Web Applications & Internal Tools',
    desc: 'From customer-facing SaaS products to internal ERP, HR, and finance dashboards. Built cleanly with React, Next.js, Laravel, and Node.js so your team can maintain and grow them easily.',
    stack: 'React · Next.js · TypeScript · Laravel · Node.js',
  },
  {
    title: 'Mobile Apps (iOS & Android)',
    desc: 'Single-codebase Flutter apps that feel fast and reliable in the field — including offline data sync, biometric login, camera liveness checks, and GPS tracking.',
    stack: 'Flutter · Dart · BLoC · SQLite · Native Bridges',
  },
  {
    title: 'AI Tools & Workflow Automation',
    desc: 'Useful AI features tied directly to your business data: document search (RAG), automated lead or resume screening, chat assistants, and background pipelines that save manual hours.',
    stack: 'OpenAI · Gemini · Claude · LangGraph · n8n',
  },
  {
    title: 'Backend, Databases & Deployment',
    desc: 'Keeping production fast, secure, and predictable. Clean relational database design, Redis caching, Docker setups, and straightforward CI/CD pipelines.',
    stack: 'PostgreSQL · MySQL · Redis · Docker · AWS',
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
    <div className="min-h-screen bg-[#FAF8F4] text-[#161614] selection:bg-[#065F46]/15 selection:text-[#064E3B]">
      {/* 1. Clean Editorial Navbar */}
      <VibeCoderTopBar onAdminClick={onAdminClick} onNavigate={onNavigate} />

      <main className="relative">
        {/* 2. Hero with Preserved 3D Mechanical Keyboard + Clouds + Parallax */}
        <VibeCoderHero config={config} />

        {/* 3. Quiet Open Typographic Metrics Strip */}
        <section className="py-2 sm:py-4">
          <div className="shell max-w-5xl">
            <Reveal>
              <div className="border-y border-[#E5DEC9] grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EAE4D8]">
                <QuietStatItem
                  value="50+"
                  label="Projects shipped"
                  detail="Web, mobile & internal systems"
                />
                <QuietStatItem
                  value="30+"
                  label="Clients & teams"
                  detail="Startups to enterprise groups"
                />
                <QuietStatItem
                  value={getYearsOfExperienceString()}
                  label="Years building"
                  detail="Hands-on coding since 2013"
                />
                <QuietStatItem
                  value="100%"
                  label="Direct ownership"
                  detail="From architecture to launch"
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* 4. About Section — Human & Direct */}
        <section id="about" className="py-12 sm:py-16 lg:py-20">
          <div className="shell max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <Reveal className="lg:col-span-7 space-y-5" variant="fade-right">
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#065F46]">
                    About me
                  </p>
                  <h2 className="font-brand text-2xl sm:text-[36px] font-semibold text-[#161614] tracking-[-0.025em] leading-[1.16]">
                    One experienced builder who can handle the full stack.
                  </h2>
                  <p className="text-[14px] sm:text-[15px] text-[#4A4944] leading-relaxed">
                    I&apos;ve been building web applications since 2013, adopted Flutter early for mobile, and over the past few years I&apos;ve been helping companies build practical AI workflows and internal software.
                  </p>
                  <p className="text-[14px] sm:text-[15px] text-[#5B5850] leading-relaxed">
                    Most founders and managers reach out when they need someone dependable who can think through the product, design the database, write clean frontend and mobile code, and get it live — without the overhead of coordinating a large agency.
                  </p>
                </div>

                {/* Clean 2-column checklist (no heavy boxed cards) */}
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-3 border-t border-[#EAE4D8]">
                  {CORE_STRENGTHS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[13px] text-[#2E2D29] leading-snug"
                    >
                      <Check size={14} className="text-[#065F46] shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>

              {/* Profile Card with 3D Orbiting Tech Icons */}
              <Reveal className="lg:col-span-5 flex justify-center w-full" variant="fade-left" delay={80}>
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

        {/* 5. What I Build — Open Swiss Hairline 2x2 Grid (No Repetitive Floating Cards) */}
        <section id="services" className="py-12 sm:py-16 lg:py-20 bg-[#F4F0E8]/70 border-y border-[#E6DFD2]">
          <div className="shell max-w-6xl">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-8 sm:mb-10">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#065F46]">
                    What I build
                  </p>
                  <h2 className="font-brand text-2xl sm:text-[36px] font-semibold text-[#161614] tracking-[-0.025em]">
                    How I can help your business
                  </h2>
                </div>
                <p className="text-[13.5px] text-[#5B5850] max-w-md leading-relaxed">
                  Straightforward engineering focused on real operations, clean user experience, and software that lasts.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[#DFD8CA]">
              {SERVICES.map((svc, idx) => (
                <Reveal
                  key={svc.title}
                  delay={idx * 60}
                  className={`py-6 sm:py-8 border-b border-[#DFD8CA] ${
                    idx % 2 === 0 ? 'md:pr-10 md:border-r md:border-[#DFD8CA]' : 'md:pl-10'
                  }`}
                >
                  <div className="flex flex-col justify-between h-full gap-4">
                    <div className="space-y-2">
                      <h3 className="font-sans text-[17px] sm:text-[18px] font-bold text-[#161614] tracking-[-0.015em]">
                        {svc.title}
                      </h3>
                      <p className="text-[13.5px] text-[#524F48] leading-relaxed">{svc.desc}</p>
                    </div>
                    <p className="font-mono text-[11px] text-[#7D786E]">{svc.stack}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Recent Work / Portfolio */}
        <VibeCoderPortfolioSection
          projects={projects}
          onSelectProject={setSelectedProject}
        />

        {/* 7. Tools & Stack */}
        <VibeCoderExpertise skills={skills} />

        {/* 8. Work Experience */}
        <VibeCoderCareerTimeline milestones={milestones} />

        {/* 9. Certifications */}
        <VibeCoderCertificatesVault certificates={certificates} />

        {/* 10. Common Questions (Matches FAQPage Schema & Answers Buyer Objections) */}
        <VibeCoderFaq />

        {/* 11. Direct Contact & Project Starter */}
        <VibeCoderDirectEngagement config={config} />
      </main>

      {/* 11. Quiet Editorial Footer */}
      <footer className="border-t border-[#E5DEC9] bg-[#F2EDE3] py-7">
        <div className="shell max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span className="font-brand text-lg font-semibold tracking-[-0.02em] text-[#161614]">
              Bramastyo<span className="text-[#065F46]">.</span>
            </span>
            <span className="text-[#C7BFAE]" aria-hidden="true">·</span>
            <span className="text-xs text-[#6E6A61]">
              © {new Date().getFullYear()} {config.ownerName}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#6E6A61]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Jakarta, Indonesia · Remote worldwide
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/stats')}
              title="Visitor Telemetry"
              className="font-mono text-[10.5px] text-[#9A9488] hover:text-[#161614] transition-colors cursor-pointer"
            >
              stats
            </button>
          </div>
        </div>
      </footer>

      {/* Case Study Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          variant="light"
        />
      )}

      {/* Scroll to Top */}
      <ScrollToTopFloating />
    </div>
  );
}
