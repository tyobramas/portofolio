import { Download, ArrowDownRight } from 'lucide-react';
import VibeCoderKeyboard from './VibeCoderKeyboard';
import CinematicCloudParallax from './CinematicCloudParallax';
import { downloadCvPdf } from '../../utils/downloadCv';
import type { SystemConfig } from '../../types';

interface VibeCoderHeroProps {
  config: SystemConfig;
}

export default function VibeCoderHero({ config }: VibeCoderHeroProps) {
  return (
    <section id="home" className="relative pt-6 pb-8 sm:pt-10 sm:pb-12 overflow-hidden">
      {/* Subtle Architectural Fine Dot-Matrix Texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.28]"
        style={{
          backgroundImage: 'radial-gradient(#C8BFA8 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
        aria-hidden="true"
      />

      {/* Soft Warm Champagne Atmospheric Halo behind Centerpiece */}
      <div
        className="pointer-events-none absolute top-[18%] left-1/2 -translate-x-1/2 w-[680px] max-w-[90vw] h-[360px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(197,155,80,0.11)_0%,rgba(6,95,70,0.04)_45%,transparent_72%)] blur-2xl"
        aria-hidden="true"
      />

      {/* ── Multi-Depth Stacked Cloud Parallax (Preserved 100%) ── */}
      <CinematicCloudParallax />

      <div className="shell relative z-10 max-w-5xl mx-auto px-3 sm:px-6">
        {/* Main Editorial Hero Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          {/* Prestige Role Eyebrow */}
          <div className="mb-4 sm:mb-5 inline-flex items-center gap-2 rounded-full border border-[#E2DACB] bg-white/80 backdrop-blur-md px-3.5 py-1 shadow-[0_1px_2px_rgba(20,20,19,0.04)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A67C37]" />
            <span className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#57544D]">
              Principal Full-Stack · Mobile · Enterprise AI
            </span>
          </div>

          {/* Main Hero Headline */}
          <h1 className="font-sans text-3xl sm:text-5xl md:text-[56px] font-extrabold tracking-[-0.035em] text-[#141413] leading-[1.08]">
            Hi, I&apos;m{' '}
            <span className="font-['Zentronix','Plus_Jakarta_Sans',sans-serif] tracking-[0.06em] text-[#065F46] uppercase inline-block text-[0.84em] sm:text-[0.88em] hover:text-[#047857] transition-colors">
              Bramastyo
            </span>
            <span className="text-[#A67C37]">.</span>
            <span className="block mt-2 sm:mt-2.5 text-xl sm:text-3xl md:text-[36px] font-semibold tracking-[-0.025em] text-[#353430] leading-[1.2]">
              Architecting{' '}
              <span className="font-editorial italic font-normal text-[1.16em] text-[#065F46]">
                resilient
              </span>{' '}
              Web, Mobile &amp; Autonomous AI
            </span>
          </h1>

          <p className="mt-3.5 sm:mt-4 max-w-2xl px-2 text-[13px] sm:text-[15px] text-[#5B5850] font-normal leading-relaxed">
            {config.ownerBio ||
              'Engineering production software since 2013 — uniting scalable full-stack platforms, native-grade Flutter applications, and autonomous multi-agent AI systems for global teams across 50+ shipped deployments.'}
          </p>
        </div>

        {/* ── The Star Feature: Interactive 3D Mechanical Keyboard (Preserved 100%) ── */}
        <div className="mt-3 sm:mt-5 mb-1">
          <VibeCoderKeyboard />
        </div>

        {/* Subtle Tactile Interaction Cue */}
        <p className="text-center font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#8A857A] mb-5 sm:mb-6">
          Press any key or click a keycap to navigate
        </p>

        {/* Prestige Dual CTA Bar */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => downloadCvPdf()}
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#141517] px-6 sm:px-7 py-3 text-xs sm:text-[13px] font-semibold tracking-[0.04em] text-[#FAF8F4] shadow-[0_12px_28px_-10px_rgba(20,21,23,0.55)] hover:bg-[#064E3B] hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-10px_rgba(6,78,59,0.45)] active:translate-y-0 transition-all cursor-pointer"
          >
            <Download size={15} className="text-[#D4AF6A]" />
            <span>Download Curriculum Vitae</span>
          </button>

          <a
            href="#projects"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D8D0C1] bg-white/85 backdrop-blur-sm px-6 py-3 text-xs sm:text-[13px] font-semibold tracking-[0.03em] text-[#1C1B19] shadow-[0_2px_8px_rgba(20,20,19,0.04)] hover:border-[#A67C37] hover:bg-white hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <span>Selected Case Studies</span>
            <ArrowDownRight size={15} className="text-[#A67C37]" />
          </a>
        </div>
      </div>
    </section>
  );
}
