import { useState } from 'react';
import { Download, ArrowDown } from 'lucide-react';
import VibeCoderKeyboard from './VibeCoderKeyboard';
import KineticSignalCanvas from './KineticSignalCanvas';
import HangingIdBadge from './HangingIdBadge';
import HeroPolaroidStack from './HeroPolaroidStack';
import { downloadCvPdf } from '../../utils/downloadCv';
import type { Project, SystemConfig } from '../../types';
import type { KeyItem } from './keyboard/keyData';

interface VibeCoderHeroProps {
  config: SystemConfig;
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

export default function VibeCoderHero({
  config,
  projects,
  onSelectProject,
}: VibeCoderHeroProps) {
  const [hoveredKey, setHoveredKey] = useState<KeyItem | null>(null);

  return (
    <section id="home" className="relative pt-6 pb-8 sm:pt-10 sm:pb-12 overflow-hidden">
      {/* ── Kinetic Signal Oscilloscope & Acoustic Keystroke Lattice ── */}
      <KineticSignalCanvas />

      {/* ── Left Flank Physical Polaroid Stack of Shipped Work (Desktop XL+) ── */}
      <HeroPolaroidStack projects={projects} onSelectProject={onSelectProject} />

      {/* ── Right Flank Interactive Draggable Hanging ID Lanyard Badge (Desktop XL+) ── */}
      <HangingIdBadge avatarUrl={config.ownerAvatar || '/images/profile-hud.webp'} />

      <div className="shell relative z-10 max-w-5xl mx-auto px-3 sm:px-6">
        {/* Clean, Human Hero Copy (Keyword-rich H1 for SEO without sounding robotic) */}
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
          <h1 className="font-sans text-[32px] sm:text-[48px] md:text-[54px] font-bold tracking-[-0.03em] text-[#161614] leading-[1.1]">
            Hi, I&apos;m{' '}
            <span className="font-brand font-semibold tracking-[-0.02em] text-[#065F46]">
              Bramastyo
            </span>
            <span className="text-[#065F46]">.</span>
            <span className="block mt-2.5 sm:mt-3 font-sans text-lg sm:text-2xl font-medium tracking-[-0.015em] text-[#353430] leading-snug">
              Full-stack web, Flutter mobile &amp; practical AI developer.
            </span>
          </h1>

          <p className="mt-3 max-w-xl px-2 text-[13.5px] sm:text-[15px] text-[#5B5850] font-normal leading-relaxed">
            {config.ownerBio ||
              'Full-stack & mobile developer since 2013. I help companies and remote teams ship reliable web products, Flutter apps, and AI tools that work in real production.'}
          </p>
        </div>

        {/* ── The Star Feature: Realistic 3D Mechanical Keyboard ── */}
        <div className="mt-4 sm:mt-6 mb-1">
          <VibeCoderKeyboard onHoverKey={setHoveredKey} />
        </div>

        <p className="text-center text-[11.5px] h-5 flex items-center justify-center mb-5 sm:mb-6 transition-colors">
          {hoveredKey ? (
            <span className="inline-flex items-center gap-2 font-mono font-semibold text-[#065F46]">
              <span className="rounded border border-[#065F46]/30 bg-[#065F46]/10 px-1.5 py-0.5 text-[10px]">
                {hoveredKey.isEnter ? '↵ ENTER' : hoveredKey.char}
              </span>
              <span>→ {hoveredKey.label}</span>
            </span>
          ) : (
            <span className="text-[#8A857A]">
              Click any key — or type on your keyboard — to jump to a section
            </span>
          )}
        </p>

        {/* Clean Human CTAs with Magnetic Pointer Physics */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => downloadCvPdf()}
            data-magnet="0.22"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#161614] px-6 py-2.5 text-[13px] font-medium text-[#FAF8F4] hover:bg-[#065F46] active:scale-[0.98] transition-colors cursor-pointer"
          >
            <Download size={14} />
            <span>Download CV</span>
          </button>

          <a
            href="#projects"
            data-magnet="0.18"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D8D0C1] bg-white/85 px-6 py-2.5 text-[13px] font-medium text-[#161614] hover:border-[#161614] hover:bg-white transition-colors cursor-pointer"
          >
            <span>See my work</span>
            <ArrowDown size={14} className="text-[#6E6A61]" />
          </a>
        </div>
      </div>
    </section>
  );
}
