import { ArrowRight } from 'lucide-react';
import Reveal from '../Reveal';

interface StudioShowcaseBannerProps {
  onNavigate: (path: string) => void;
}

/**
 * StudioShowcaseBanner
 * Compact Forest Green + Warm Cream editorial bridge on `/` introducing BramKoes Digital Studio
 * and its original consumer releases (Bumantara & Noor) without altering `/` visual identity.
 */
export default function StudioShowcaseBanner({ onNavigate }: StudioShowcaseBannerProps) {
  const handleVisitStudio = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate('/studio');
  };

  return (
    <section
      aria-label="BramKoes Digital Studio"
      className="py-12 sm:py-16 bg-[#FAF8F4] border-b border-[#E6DFD2]"
    >
      <div className="shell max-w-6xl">
        <Reveal>
          <div className="rounded-2xl border border-[#063D2B]/20 bg-[#063D2B] text-[#F7F3E8] p-6 sm:p-8 lg:p-10 shadow-[0_24px_56px_-22px_rgba(4,53,36,0.5)] relative overflow-hidden">
            {/* Restrained architectural dot pattern matching Hero */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'radial-gradient(rgba(232,229,213,0.4) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
              {/* Left: Brand Mark + Copy */}
              <div className="flex items-start gap-4 sm:gap-5 max-w-xl">
                <div className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-2xl border border-[#E8E5D5]/25 bg-[#040710] shadow-md">
                  <img
                    src="/studio/bramkoes-logo.svg"
                    alt="BramKoes Digital Studio emblem"
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="space-y-1.5">
                  <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A8DFC1]">
                    Independent Product Studio
                  </p>
                  <h2 className="font-brand text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#F7F3E8] leading-tight">
                    BramKoes Digital Studio
                  </h2>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#E4E8DD]/85">
                    Alongside client architecture &amp; consulting, I publish original, offline-first, ad-free mobile and web products under my independent studio imprint.
                  </p>
                </div>
              </div>

              {/* Right: Compact Original Releases + CTA */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                  <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#043524] px-3 py-2">
                    <img
                      src="/studio/bumantara-icon.webp"
                      alt="Bumantara icon"
                      width={32}
                      height={32}
                      loading="lazy"
                      decoding="async"
                      className="h-8 w-8 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F7F3E8] leading-tight">
                        Bumantara
                      </p>
                      <p className="font-mono text-[10px] text-[#B6C7BD] whitespace-nowrap">
                        AR Sky Map · Space
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#043524] px-3 py-2">
                    <img
                      src="/studio/noor-icon.webp"
                      alt="Noor icon"
                      width={32}
                      height={32}
                      loading="lazy"
                      decoding="async"
                      className="h-8 w-8 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F7F3E8] leading-tight">
                        Noor
                      </p>
                      <p className="font-mono text-[10px] text-[#B6C7BD] whitespace-nowrap">
                        Offline Islamic App
                      </p>
                    </div>
                  </div>
                </div>

                <a
                  href="/studio"
                  onClick={handleVisitStudio}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F7F3E8] px-5 py-3 text-xs sm:text-[13px] font-semibold text-[#171A17] hover:bg-white transition-colors whitespace-nowrap group cursor-pointer"
                >
                  <span>Visit BramKoes Digital Studio</span>
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
