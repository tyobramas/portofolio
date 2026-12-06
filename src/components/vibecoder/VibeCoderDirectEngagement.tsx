import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BrainCircuit,
  Check,
  Clock,
  Copy,
  Github,
  Layers,
  Linkedin,
  Mail,
  ShieldCheck,
  UserCheck,
  Zap,
} from 'lucide-react';
import Reveal from '../Reveal';
import type { SystemConfig } from '../../types';

interface VibeCoderDirectEngagementProps {
  config: SystemConfig;
}

interface EngagementOption {
  id: string;
  label: string;
  shortDesc: string;
  badge: string;
  icon: React.ReactNode;
}

const ENGAGEMENT_MODELS: EngagementOption[] = [
  {
    id: 'turnkey',
    label: 'Turnkey Product / MVP',
    shortDesc: 'Full-stack Web, Mobile & SaaS from architecture to launch',
    badge: 'Fixed / Milestone',
    icon: <Layers size={15} />,
  },
  {
    id: 'ai',
    label: 'Enterprise AI & Agents',
    shortDesc: 'Autonomous LLM pipelines, RAG & workflow automation',
    badge: 'High ROI',
    icon: <BrainCircuit size={15} />,
  },
  {
    id: 'fractional',
    label: 'Fractional Principal / Lead',
    shortDesc: 'Dedicated senior architecture & distributed squad execution',
    badge: 'Remote Retainer',
    icon: <UserCheck size={15} />,
  },
];

const TIMELINES = [
  { id: 'immediate', label: 'Immediate (This Month)' },
  { id: 'quarter', label: '1–3 Months' },
  { id: 'advisory', label: 'Exploratory / Advisory' },
];

const FOUNDER_GUARANTEES = [
  {
    icon: <Zap size={14} className="text-[#E5C98B]" />,
    title: 'Zero Agency Middlemen',
    desc: 'Direct principal-to-founder execution — the architect you meet writes the production system.',
  },
  {
    icon: <ShieldCheck size={14} className="text-[#E5C98B]" />,
    title: '100% IP Ownership & Mutual NDA',
    desc: 'Clean repositories, full documentation, and strict commercial confidentiality from day one.',
  },
  {
    icon: <Clock size={14} className="text-[#E5C98B]" />,
    title: 'Predictable Global Velocity',
    desc: 'Weekly shippable demos, concise RFCs, and reliable US / EU / APAC synchronous overlap.',
  },
];

const ONBOARDING_STEPS = [
  { num: '01', label: '30-Min Discovery Call' },
  { num: '02', label: 'Architecture & Proposal (48h)' },
  { num: '03', label: 'Sprint Kickoff & Weekly Demos' },
];

function getJakartaTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return 'UTC+7';
  }
}

export default function VibeCoderDirectEngagement({ config }: VibeCoderDirectEngagementProps) {
  const email = config.ownerEmail || 'bramastyodevops@gmail.com';
  const [selectedModel, setSelectedModel] = useState<string>('turnkey');
  const [selectedTimeline, setSelectedTimeline] = useState<string>('immediate');
  const [projectNote, setProjectNote] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [jakartaTime, setJakartaTime] = useState<string>(getJakartaTime);

  useEffect(() => {
    const timer = window.setInterval(() => setJakartaTime(getJakartaTime()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const currentModel =
    ENGAGEMENT_MODELS.find((m) => m.id === selectedModel) ?? ENGAGEMENT_MODELS[0];
  const currentTimeline =
    TIMELINES.find((t) => t.id === selectedTimeline) ?? TIMELINES[0];

  const subject = `[Project Mandate] ${currentModel.label} — ${currentTimeline.label}`;
  const bodyLines = [
    'Hi Bramastyo,',
    '',
    `I would like to discuss a ${currentModel.label} engagement.`,
    `• Target Horizon: ${currentTimeline.label}`,
    projectNote.trim()
      ? `• Project Context: ${projectNote.trim()}`
      : '• Project Context: [Briefly share your business goals or system requirements]',
    '',
    'Let me know your availability for a 30-minute architecture & scope call.',
    '',
    'Best regards,',
  ];
  const mailtoHref = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    bodyLines.join('\n')
  )}`;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyBrief = () => {
    const fullText = `To: ${email}\nSubject: ${subject}\n\n${bodyLines.join('\n')}`;
    navigator.clipboard.writeText(fullText);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2200);
  };

  return (
    <section
      id="contact"
      className="py-12 sm:py-16 lg:py-20 bg-[#F4F0E8]/75 border-t border-[#E7E1D5]"
    >
      <div className="shell max-w-6xl">
        {/* Compact Executive Section Header */}
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-7 sm:mb-9">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C37]">
                  08 / Private Advisory &amp; Direct Engagement
                </span>
              </div>
              <h2 className="font-sans text-2xl sm:text-4xl font-bold text-[#141413] tracking-[-0.03em] leading-[1.12]">
                Turn Technical Vision into{' '}
                <span className="font-editorial italic font-normal text-[#065F46] text-[1.14em]">
                  Shipped Revenue
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-[13px] text-[#5B5850] max-w-md leading-relaxed">
              Designed for founders, CTOs, and enterprise teams seeking senior architectural ownership without agency overhead.
            </p>
          </div>
        </Reveal>

        {/* Split-Contrast Luxury Executive Dossier */}
        <Reveal variant="fade-scale">
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[26px] border border-[#DFD7C8] bg-white shadow-[0_28px_70px_-30px_rgba(20,21,23,0.2)] overflow-hidden">
            {/* LEFT PANEL: Obsidian Executive Concierge Desk (5 cols) */}
            <div className="lg:col-span-5 relative bg-[#141517] text-[#FAF8F4] p-6 sm:p-8 flex flex-col justify-between gap-7 overflow-hidden">
              {/* Atmospheric Glows */}
              <div
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(197,155,80,0.22)_0%,transparent_70%)] blur-2xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(6,95,70,0.28)_0%,transparent_70%)] blur-2xl"
                aria-hidden="true"
              />

              <div className="relative z-10 space-y-6">
                {/* Availability & Live Local Time */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-white/10">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Accepting Mandates
                  </span>
                  <span className="font-mono text-[10.5px] text-white/60 tabular">
                    Jakarta · {jakartaTime} WIB
                  </span>
                </div>

                {/* Principal Promise */}
                <div className="space-y-2">
                  <h3 className="font-sans text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white leading-snug">
                    Partner Directly with the{' '}
                    <span className="font-editorial italic font-normal text-[#E5C98B] text-[1.15em]">
                      Principal Architect
                    </span>
                  </h3>
                  <p className="text-xs sm:text-[13px] text-white/65 leading-relaxed">
                    Skip layers of account managers. Collaborate straight with a 13+ year builder focused on business outcomes, uptime, and speed to market.
                  </p>
                </div>

                {/* 3 Business Owner Guarantees */}
                <div className="space-y-3.5 pt-1">
                  {FOUNDER_GUARANTEES.map((g) => (
                    <div key={g.title} className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] mt-0.5">
                        {g.icon}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">{g.title}</p>
                        <p className="text-[11.5px] text-white/55 leading-relaxed mt-0.5">
                          {g.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Direct Concierge Contact Footer */}
              <div className="relative z-10 pt-5 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                  <div className="min-w-0">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-[#D4AF6A]">
                      Direct Executive Line
                    </span>
                    <span className="block font-mono text-xs font-medium text-white truncate select-all">
                      {email}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-white hover:bg-[#E5C98B] hover:text-[#141517] hover:border-[#E5C98B] transition-colors shrink-0 cursor-pointer"
                  >
                    {copiedEmail ? <Check size={11} /> : <Copy size={11} />}
                    <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-white/50">
                    SLA: <strong className="text-white/85 font-medium">&lt; 24h response</strong> · Worldwide WFA
                  </span>

                  <div className="flex items-center gap-1.5">
                    {config.ownerLinkedIn && (
                      <a
                        href={config.ownerLinkedIn}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/80 hover:bg-[#E5C98B] hover:text-[#141517] hover:border-[#E5C98B] transition-all"
                        title="LinkedIn Profile"
                      >
                        <Linkedin size={13} />
                      </a>
                    )}
                    {config.ownerGithub && (
                      <a
                        href={config.ownerGithub}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/80 hover:bg-[#E5C98B] hover:text-[#141517] hover:border-[#E5C98B] transition-all"
                        title="GitHub Profile"
                      >
                        <Github size={13} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: Interactive Mandate & Scope Launcher (7 cols) */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                {/* Step 01: Mandate Selection */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A67C37]">
                      01 · Select Engagement Model
                    </label>
                    <span className="font-mono text-[10px] text-[#8A857A]">
                      Tailors your inquiry brief
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {ENGAGEMENT_MODELS.map((model) => {
                      const active = selectedModel === model.id;
                      return (
                        <button
                          key={model.id}
                          type="button"
                          onClick={() => setSelectedModel(model.id)}
                          aria-pressed={active}
                          className={`group text-left rounded-2xl border p-3.5 transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                            active
                              ? 'border-[#065F46] bg-[#F2F8F5] shadow-[0_10px_24px_-16px_rgba(6,95,70,0.35)] ring-1 ring-[#065F46]/20'
                              : 'border-[#E6E0D4] bg-[#FAF8F4]/60 hover:border-[#C59B50] hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                                active
                                  ? 'border-[#065F46]/25 bg-[#065F46] text-white'
                                  : 'border-[#E6DFD1] bg-white text-[#57544D]'
                              }`}
                            >
                              {model.icon}
                            </span>
                            <span
                              className={`font-mono text-[9px] font-semibold uppercase tracking-[0.08em] px-2 py-0.5 rounded-full ${
                                active
                                  ? 'bg-[#065F46]/10 text-[#065F46]'
                                  : 'bg-white border border-[#EAE4D8] text-[#78746A]'
                              }`}
                            >
                              {model.badge}
                            </span>
                          </div>

                          <div>
                            <p className="text-[12.5px] font-bold text-[#141413] leading-snug">
                              {model.label}
                            </p>
                            <p className="text-[11px] text-[#6E6A61] mt-1 leading-snug">
                              {model.shortDesc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 02: Target Timeline */}
                <div className="space-y-2">
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A67C37] block">
                    02 · Target Launch Horizon
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {TIMELINES.map((t) => {
                      const active = selectedTimeline === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTimeline(t.id)}
                          aria-pressed={active}
                          className={`rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition-all cursor-pointer ${
                            active
                              ? 'border-[#141517] bg-[#141517] text-[#FAF8F4] shadow-[0_6px_14px_-6px_rgba(20,21,23,0.4)]'
                              : 'border-[#E4DDD0] bg-[#FAF8F4] text-[#57544D] hover:border-[#A67C37] hover:text-[#141413]'
                          }`}
                        >
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 03: Optional 1-Line Context */}
                <div className="space-y-2">
                  <label
                    htmlFor="engagement-context"
                    className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A67C37] block"
                  >
                    03 · Brief Objective <span className="text-[#9A9488] font-normal">(Optional)</span>
                  </label>
                  <input
                    id="engagement-context"
                    type="text"
                    value={projectNote}
                    onChange={(e) => setProjectNote(e.target.value)}
                    placeholder="e.g. Build an AI operations copilot, Flutter enterprise app, or scale backend..."
                    className="w-full rounded-xl border border-[#E4DDD0] bg-[#FAF8F4]/70 px-3.5 py-2.5 text-[13px] text-[#141413] placeholder:text-[#9A9488] focus:border-[#065F46] focus:bg-white focus:outline-none transition-colors"
                  />
                </div>

                {/* Dual Frictionless Conversion CTAs */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                  <a
                    href={mailtoHref}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#141517] px-6 py-3 text-xs font-semibold tracking-[0.04em] text-[#FAF8F4] shadow-[0_14px_30px_-10px_rgba(20,21,23,0.45)] hover:bg-[#064E3B] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                  >
                    <Mail size={14} className="text-[#E5C98B]" />
                    <span>Launch Executive Brief</span>
                    <ArrowUpRight size={14} className="text-[#E5C98B]" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DDD5C5] bg-[#FAF8F4] px-5 py-3 text-xs font-semibold text-[#141413] hover:border-[#A67C37] hover:bg-white transition-all cursor-pointer shrink-0"
                    title="Copy pre-filled inquiry brief and email for Gmail/Slack/WhatsApp"
                  >
                    {copiedBrief ? (
                      <Check size={14} className="text-[#065F46]" />
                    ) : (
                      <Copy size={13} className="text-[#A67C37]" />
                    )}
                    <span>{copiedBrief ? 'Brief Copied!' : 'Copy Brief & Email'}</span>
                  </button>
                </div>
              </div>

              {/* Transparent 3-Step Onboarding Strip */}
              <div className="pt-4 border-t border-[#EFEAE0]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {ONBOARDING_STEPS.map((step) => (
                    <div
                      key={step.num}
                      className="flex items-center gap-2 rounded-xl bg-[#FAF8F4] border border-[#EFEAE0] px-3 py-2"
                    >
                      <span className="font-mono text-[10px] font-bold text-[#A67C37]">
                        {step.num}
                      </span>
                      <span className="text-[11px] font-semibold text-[#353430] leading-tight">
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
