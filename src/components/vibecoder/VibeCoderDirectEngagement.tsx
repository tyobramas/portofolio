import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Github, Linkedin, Mail } from 'lucide-react';
import { downloadCvPdf } from '../../utils/downloadCv';
import type { SystemConfig } from '../../types';

interface VibeCoderDirectEngagementProps {
  config: SystemConfig;
  onNavigate?: (path: string) => void;
}

const HELP_OPTIONS = [
  { id: 'product', label: 'Web or Mobile App' },
  { id: 'ai', label: 'AI & Automation' },
  { id: 'remote', label: 'Remote Senior Developer' },
];

const TIMELINES = [
  { id: 'now', label: 'Right away' },
  { id: 'soon', label: '1–3 months' },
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

export default function VibeCoderDirectEngagement({
  config,
  onNavigate,
}: VibeCoderDirectEngagementProps) {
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

  const marqueeText =
    'LET’S BUILD SOMETHING THAT SHIPS · WEB · FLUTTER · PRACTICAL AI · REMOTE WORLDWIDE · ';

  return (
    <footer
      id="contact"
      className="relative overflow-hidden bg-[#064E3B] text-[#FAF8F4] pt-16 sm:pt-24 pb-10 border-t border-[#0A644C]"
    >
      {/* Blueprint Grid Overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(243,234,214,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,234,214,0.35) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
        aria-hidden="true"
      />

      {/* Dual-Track Tilted Kinetic Background Marquee (Pure CSS GPU Animation) */}
      <div
        className="pointer-events-none absolute inset-x-[-10%] top-1/2 -translate-y-1/2 -rotate-[4deg] space-y-3 select-none opacity-85"
        aria-hidden="true"
      >
        <div className="flex whitespace-nowrap animate-marquee-left">
          <span
            className="font-brand text-6xl sm:text-8xl font-semibold tracking-[-0.03em] text-transparent"
            style={{ WebkitTextStroke: '1.5px rgba(229, 201, 139, 0.28)' }}
          >
            {marqueeText}
            {marqueeText}
          </span>
        </div>
        <div className="flex whitespace-nowrap animate-marquee-right">
          <span className="font-brand text-6xl sm:text-8xl font-semibold tracking-[-0.03em] text-[#043629]/60">
            {marqueeText}
            {marqueeText}
          </span>
        </div>
      </div>

      {/* Centered 3D-Tilting OS Closing Window (work-with-bramastyo.app) */}
      <div className="shell relative z-10 max-w-3xl px-4">
        <div
          data-tilt="3.2"
          className="rounded-[24px] border-2 border-[#161614]/30 bg-[#FAF8F4] text-[#161614] shadow-[0_32px_70px_-20px_rgba(0,0,0,0.52),0_10px_0_0_rgba(4,54,41,0.55)] overflow-hidden"
        >
          {/* OS Dialog Titlebar */}
          <div className="flex items-center justify-between px-4 sm:px-5 py-2.5 bg-[#161614] text-[#FAF8F4]">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="font-mono text-[11px] font-medium tracking-wide truncate">
                work-with-bramastyo.app
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline font-mono text-[10.5px] text-white/60 tabular">
                Jakarta · {jakartaTime} WIB
              </span>
              <div className="flex items-center gap-1" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-[3px] border border-white/30" />
                <span className="h-2.5 w-2.5 rounded-[3px] border border-white/30" />
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[#E5C98B]" />
              </div>
            </div>
          </div>

          {/* Dialog Body */}
          <div className="p-6 sm:p-8 lg:p-9 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-2 max-w-lg">
                <h2 className="font-brand text-3xl sm:text-[42px] font-semibold tracking-[-0.03em] leading-[1.06] text-[#161614]">
                  Have a project in mind? Let&apos;s build it.
                </h2>
                <p className="text-[13.5px] sm:text-[14.5px] text-[#524F48] leading-relaxed">
                  You work directly with me — no middlemen, clean code ownership, NDA ready, and replies within 24 hours.
                </p>
              </div>

              {/* Mini Avatar Seal */}
              <div className="hidden sm:block shrink-0">
                <div className="h-14 w-14 rounded-2xl border border-[#DFD7C8] bg-[#F2EDE3] overflow-hidden shadow-sm">
                  <img
                    src={config.ownerAvatar || '/images/profile-hud.webp'}
                    alt={config.ownerName}
                    width={56}
                    height={56}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>

            {/* Compact Interactive Scope Chooser */}
            <div className="space-y-4 pt-4 border-t border-[#E6DFD2]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {HELP_OPTIONS.map((opt) => {
                    const active = selectedHelp === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedHelp(opt.id)}
                        aria-pressed={active}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#065F46] bg-[#065F46] text-[#FAF8F4]'
                            : 'border-[#DFD8CA] bg-white text-[#4A4944] hover:border-[#161614]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {TIMELINES.map((t) => {
                    const active = selectedTimeline === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTimeline(t.id)}
                        aria-pressed={active}
                        className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#161614] bg-[#161614] text-[#FAF8F4]'
                            : 'border-[#E5DEC9] bg-[#F3EFE6] text-[#5B5850] hover:border-[#161614]'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                aria-label="Short project note"
                placeholder="Optional note — e.g. Flutter app, ERP dashboard, or AI automation..."
                className="w-full rounded-xl border border-[#DFD8CA] bg-white px-4 py-2.5 text-[13px] text-[#161614] placeholder:text-[#9A9488] focus:border-[#065F46] focus:outline-none transition-colors"
              />

              {/* Magnetic Conversion CTAs */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={mailtoHref}
                  data-magnet="0.24"
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-full bg-[#161614] px-6 py-3 text-[13px] font-semibold text-[#FAF8F4] hover:bg-[#065F46] transition-colors cursor-pointer"
                >
                  <Mail size={14} className="text-[#E5C98B]" />
                  <span>Send email</span>
                  <ArrowUpRight size={14} className="text-[#E5C98B]" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyNote}
                  data-magnet="0.18"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D8D0C1] bg-white px-5 py-3 text-[13px] font-semibold text-[#161614] hover:border-[#161614] transition-colors cursor-pointer"
                >
                  {copiedNote ? (
                    <Check size={14} className="text-emerald-600" />
                  ) : (
                    <Copy size={13} className="text-[#78746A]" />
                  )}
                  <span>{copiedNote ? 'Copied!' : 'Copy brief & email'}</span>
                </button>

                {config.ownerLinkedIn && (
                  <a
                    href={config.ownerLinkedIn}
                    target="_blank"
                    rel="noreferrer"
                    data-magnet="0.18"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D8D0C1] bg-[#F3EFE6] px-4 py-3 text-[13px] font-medium text-[#161614] hover:border-[#161614] hover:bg-white transition-colors"
                  >
                    <Linkedin size={13} />
                    <span>LinkedIn</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => downloadCvPdf()}
                  data-magnet="0.18"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D8D0C1] bg-[#F3EFE6] px-4 py-3 text-[13px] font-medium text-[#161614] hover:border-[#161614] hover:bg-white transition-colors cursor-pointer"
                >
                  <Download size={13} />
                  <span>CV</span>
                </button>
              </div>
            </div>

            {/* Direct Email Strip */}
            <div className="pt-4 border-t border-[#ECE6DA] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E6A61]">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[#161614] font-medium select-all">{email}</span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="font-mono text-[10.5px] text-[#065F46] hover:underline cursor-pointer"
                >
                  {copiedEmail ? '(copied)' : '(copy)'}
                </button>
              </div>
              <span className="text-[11.5px]">First step: quick 20–30 min chat, no sales pitch.</span>
            </div>
          </div>
        </div>

        {/* Clean Single-Line Colophon Beneath the Dialog */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FAF8F4]/70">
          <div className="flex items-center gap-2.5">
            <span className="font-brand text-base font-semibold text-[#FAF8F4]">
              Bramastyo<span className="text-[#E5C98B]">.</span>
            </span>
            <span className="opacity-40">·</span>
            <span>
              © {new Date().getFullYear()} {config.ownerName} · Jakarta, Indonesia
            </span>
          </div>

          <div className="flex items-center gap-4">
            {config.ownerGithub && (
              <a
                href={config.ownerGithub}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <Github size={13} />
                <span>GitHub</span>
              </a>
            )}
            <span className="inline-flex items-center gap-1.5 text-[#E5C98B]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Remote worldwide
            </span>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('/stats')}
                className="font-mono text-[10.5px] text-white/45 hover:text-white transition-colors cursor-pointer"
              >
                stats
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
