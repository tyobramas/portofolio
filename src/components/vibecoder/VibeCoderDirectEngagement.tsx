import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import Reveal from '../Reveal';
import type { SystemConfig } from '../../types';

interface VibeCoderDirectEngagementProps {
  config: SystemConfig;
}

const HELP_OPTIONS = [
  {
    id: 'product',
    label: 'Web or Mobile App',
    desc: 'Build a new SaaS, internal tool, ERP, or Flutter app',
  },
  {
    id: 'ai',
    label: 'AI & Automation',
    desc: 'Add LLM search, agents, or automate manual workflows',
  },
  {
    id: 'remote',
    label: 'Remote Senior Developer',
    desc: 'Join your engineering team on contract or retainer',
  },
];

const TIMELINES = [
  { id: 'now', label: 'Right away' },
  { id: 'soon', label: 'Next 1–3 months' },
  { id: 'exploring', label: 'Just exploring' },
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
  const [selectedHelp, setSelectedHelp] = useState<string>('product');
  const [selectedTimeline, setSelectedTimeline] = useState<string>('now');
  const [note, setNote] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);
  const [jakartaTime, setJakartaTime] = useState<string>(getJakartaTime);

  useEffect(() => {
    const timer = window.setInterval(() => setJakartaTime(getJakartaTime()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const currentHelp = HELP_OPTIONS.find((h) => h.id === selectedHelp) ?? HELP_OPTIONS[0];
  const currentTimeline = TIMELINES.find((t) => t.id === selectedTimeline) ?? TIMELINES[0];

  const subject = `Project inquiry: ${currentHelp.label}`;
  const bodyLines = [
    'Hi Bramastyo,',
    '',
    `I'm looking for help with: ${currentHelp.label}`,
    `Timeline: ${currentTimeline.label}`,
    note.trim() ? `Details: ${note.trim()}` : 'Details: [Write a short note about your project]',
    '',
    'Would love to set up a quick call to discuss.',
    '',
    'Thanks,',
  ];
  const mailtoHref = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    bodyLines.join('\n')
  )}`;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyNote = () => {
    const text = `Email: ${email}\nSubject: ${subject}\n\n${bodyLines.join('\n')}`;
    navigator.clipboard.writeText(text);
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 2200);
  };

  return (
    <section
      id="contact"
      className="py-14 sm:py-20 bg-[#FAF8F4] border-t border-[#E6DFD2]"
    >
      <div className="shell max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: Warm, Direct Human Intro & Practical Details (5 cols) */}
          <Reveal className="lg:col-span-5 space-y-6" variant="fade-right">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#065F46]">
                Contact
              </p>
              <h2 className="font-brand text-3xl sm:text-[40px] font-semibold text-[#161614] tracking-[-0.025em] leading-[1.12]">
                Have a project in mind? Let&apos;s talk.
              </h2>
              <p className="text-[14px] text-[#524F48] leading-relaxed">
                Whether you&apos;re building a new product from scratch, automating repetitive work with AI, or need an experienced developer for your remote team — send a quick note and I&apos;ll get back to you within 24 hours.
              </p>
            </div>

            {/* Honest, Grounded Working Style */}
            <ul className="space-y-2.5 pt-4 border-t border-[#E6DFD2] text-[13px] text-[#353430]">
              <li className="flex items-start gap-2.5">
                <Check size={14} className="text-[#065F46] shrink-0 mt-0.5" strokeWidth={2.5} />
                <span>You work directly with me — no middlemen or junior handoffs.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check size={14} className="text-[#065F46] shrink-0 mt-0.5" strokeWidth={2.5} />
                <span>Full code ownership, clean handover, and NDA ready.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check size={14} className="text-[#065F46] shrink-0 mt-0.5" strokeWidth={2.5} />
                <span>Remote-friendly with daily overlap for US, EU, and APAC teams.</span>
              </li>
            </ul>

            {/* Direct Email & Timezone */}
            <div className="rounded-2xl bg-[#F3EFE6] border border-[#E6DFD2] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#065F46]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  Available for work
                </span>
                <span className="font-mono text-[11px] text-[#78746A] tabular">
                  Jakarta · {jakartaTime} WIB
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5DEC9]">
                <a
                  href={`mailto:${email}`}
                  className="font-mono text-[13px] font-medium text-[#161614] hover:text-[#065F46] transition-colors truncate"
                >
                  {email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DCD5C7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2E2D29] hover:border-[#161614] transition-colors shrink-0 cursor-pointer"
                >
                  {copiedEmail ? (
                    <Check size={11} className="text-emerald-600" />
                  ) : (
                    <Copy size={11} className="text-[#78746A]" />
                  )}
                  <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {(config.ownerLinkedIn || config.ownerGithub) && (
                <div className="flex items-center gap-4 pt-1 text-xs font-medium text-[#57544D]">
                  {config.ownerLinkedIn && (
                    <a
                      href={config.ownerLinkedIn}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#161614] transition-colors"
                    >
                      <Linkedin size={13} />
                      <span>LinkedIn</span>
                    </a>
                  )}
                  {config.ownerGithub && (
                    <a
                      href={config.ownerGithub}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#161614] transition-colors"
                    >
                      <Github size={13} />
                      <span>GitHub</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </Reveal>

          {/* RIGHT: Clean, Frictionless Quick Project Note (7 cols) */}
          <Reveal className="lg:col-span-7" variant="fade-left" delay={70}>
            <div className="rounded-2xl border border-[#E5DEC9] bg-white p-5 sm:p-7 shadow-[0_14px_40px_-28px_rgba(20,20,19,0.12)] space-y-6">
              {/* 1. What do you need help with? */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#161614]">
                  What do you need help with?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {HELP_OPTIONS.map((opt) => {
                    const active = selectedHelp === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedHelp(opt.id)}
                        aria-pressed={active}
                        className={`text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                          active
                            ? 'border-[#065F46] bg-[#F2F8F5]'
                            : 'border-[#E6DFD2] bg-[#FAF8F4]/70 hover:border-[#BDB4A2] hover:bg-white'
                        }`}
                      >
                        <p className="text-[13px] font-semibold text-[#161614] leading-snug">
                          {opt.label}
                        </p>
                        <p className="text-[11.5px] text-[#6E6A61] mt-1 leading-snug">
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Timeline */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#161614]">
                  When are you looking to start?
                </p>
                <div className="flex flex-wrap gap-2">
                  {TIMELINES.map((t) => {
                    const active = selectedTimeline === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTimeline(t.id)}
                        aria-pressed={active}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#161614] bg-[#161614] text-[#FAF8F4]'
                            : 'border-[#E5DEC9] bg-[#FAF8F4] text-[#4A4944] hover:border-[#161614]'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Optional short note */}
              <div className="space-y-2">
                <label
                  htmlFor="project-short-note"
                  className="text-xs font-semibold text-[#161614] block"
                >
                  Short note <span className="font-normal text-[#8A857A]">(optional)</span>
                </label>
                <textarea
                  id="project-short-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Tell me a little about what you're building or the problem you want to solve..."
                  className="w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F4]/60 px-3.5 py-2.5 text-[13px] text-[#161614] placeholder:text-[#9A9488] focus:border-[#065F46] focus:bg-white focus:outline-none transition-colors resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <a
                  href={mailtoHref}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#161614] px-6 py-3 text-[13px] font-medium text-[#FAF8F4] hover:bg-[#065F46] active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Mail size={14} />
                  <span>Send email</span>
                  <ArrowUpRight size={14} />
                </a>

                <button
                  type="button"
                  onClick={handleCopyNote}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DCD5C7] bg-white px-5 py-3 text-[13px] font-medium text-[#161614] hover:border-[#161614] transition-all cursor-pointer shrink-0"
                  title="Copy pre-filled message and email to paste into Gmail, WhatsApp, or Slack"
                >
                  {copiedNote ? (
                    <Check size={14} className="text-emerald-600" />
                  ) : (
                    <Copy size={13} className="text-[#78746A]" />
                  )}
                  <span>{copiedNote ? 'Copied!' : 'Copy email & note'}</span>
                </button>
              </div>

              {/* Reassuring Human Footnote */}
              <p className="text-[12px] text-[#78746A] pt-3 border-t border-[#F0EBE1]">
                First step is always a simple 20–30 minute call to understand your goals and see if we&apos;re a good fit — no pressure, no sales pitch.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
