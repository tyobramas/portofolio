import { useEffect, useRef, useState } from 'react';
import { getYearsOfExperienceString } from '../../utils/experience';

/**
 * Interactive Draggable Hanging Identity Lanyard Badge
 * - Coupled double-pendulum spring physics (strap + badge swivel)
 * - Click & drag (cursor: grab -> grabbing) with realistic release swing
 * - Auto-sleeps rAF loop when settled (0% idle CPU)
 * - Desktop only (hidden < lg) so mobile hero stays clean
 */
export default function HangingIdBadge({
  avatarUrl = '/images/profile-hud.webp',
}: {
  avatarUrl?: string;
}) {
  const strapRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);

  const stateRef = useRef({
    strapAngle: 4.5, // gentle initial sway
    strapVel: 0,
    badgeAngle: -3.5,
    badgeVel: 0,
    pullX: 0,
    pullY: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    rafId: 0,
    running: false,
  });

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      stateRef.current.strapAngle = 0;
      stateRef.current.badgeAngle = 0;
      return;
    }

    const s = stateRef.current;

    const applyTransforms = () => {
      if (strapRef.current) {
        strapRef.current.style.transform = `translate3d(${(s.pullX * 0.22).toFixed(1)}px, ${(s.pullY * 0.25).toFixed(1)}px, 0) rotate(${s.strapAngle.toFixed(2)}deg)`;
      }
      if (badgeRef.current) {
        badgeRef.current.style.transform = `rotate(${s.badgeAngle.toFixed(2)}deg)`;
      }
    };

    const tick = () => {
      if (!s.dragging) {
        // Coupled damped spring pendulum
        const kStrap = 0.065;
        const dStrap = 0.91;
        const kBadge = 0.095;
        const dBadge = 0.89;

        s.strapVel = (s.strapVel - s.strapAngle * kStrap) * dStrap;
        s.strapAngle += s.strapVel;

        // Badge reacts slightly behind strap swing for authentic swivel feel
        const targetBadge = -s.strapAngle * 0.35;
        s.badgeVel = (s.badgeVel + (targetBadge - s.badgeAngle) * kBadge - s.strapVel * 0.22) * dBadge;
        s.badgeAngle += s.badgeVel;

        s.pullX *= 0.82;
        s.pullY *= 0.82;

        const settled =
          Math.abs(s.strapAngle) < 0.03 &&
          Math.abs(s.strapVel) < 0.02 &&
          Math.abs(s.badgeAngle) < 0.03 &&
          Math.abs(s.badgeVel) < 0.02 &&
          Math.abs(s.pullX) < 0.2 &&
          Math.abs(s.pullY) < 0.2;

        applyTransforms();

        if (settled) {
          s.strapAngle = 0;
          s.badgeAngle = 0;
          s.pullX = 0;
          s.pullY = 0;
          applyTransforms();
          s.running = false;
          return;
        }
      } else {
        applyTransforms();
      }

      s.rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (s.running) return;
      s.running = true;
      s.rafId = requestAnimationFrame(tick);
    };

    // Start gentle initial sway after first paint
    const startTimer = window.setTimeout(wake, 260);

    const onMove = (e: PointerEvent) => {
      if (!s.dragging) return;
      const dx = Math.max(-90, Math.min(90, e.clientX - s.startX));
      const dy = Math.max(-20, Math.min(55, e.clientY - s.startY));
      s.pullX = dx;
      s.pullY = dy;
      const targetStrap = -dx * 0.28;
      s.strapVel = (targetStrap - s.strapAngle) * 0.45;
      s.strapAngle = targetStrap;
      s.badgeAngle = dx * 0.14;
      wake();
    };

    const onUp = () => {
      if (!s.dragging) return;
      s.dragging = false;
      setDragging(false);
      wake();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    return () => {
      window.clearTimeout(startTimer);
      cancelAnimationFrame(s.rafId);
      s.running = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const s = stateRef.current;
    s.dragging = true;
    s.startX = e.clientX - s.pullX;
    s.startY = e.clientY - s.pullY;
    setDragging(true);
    setHasDragged(true);
    if (!s.running) {
      s.running = true;
      const loop = () => {
        if (strapRef.current) {
          strapRef.current.style.transform = `translate3d(${(s.pullX * 0.22).toFixed(1)}px, ${(s.pullY * 0.25).toFixed(1)}px, 0) rotate(${s.strapAngle.toFixed(2)}deg)`;
        }
        if (badgeRef.current) {
          badgeRef.current.style.transform = `rotate(${s.badgeAngle.toFixed(2)}deg)`;
        }
        if (s.dragging) {
          s.rafId = requestAnimationFrame(loop);
        } else {
          s.running = false;
        }
      };
      s.rafId = requestAnimationFrame(loop);
    }
  };

  const handleMouseEnter = () => {
    const s = stateRef.current;
    if (s.dragging) return;
    // Gentle breeze impulse on hover
    s.strapVel += 1.15;
    if (!s.running && strapRef.current) {
      s.running = true;
      const nudge = () => {
        if (s.dragging) return;
        s.strapVel = (s.strapVel - s.strapAngle * 0.065) * 0.91;
        s.strapAngle += s.strapVel;
        const targetBadge = -s.strapAngle * 0.35;
        s.badgeVel = (s.badgeVel + (targetBadge - s.badgeAngle) * 0.095 - s.strapVel * 0.22) * 0.89;
        s.badgeAngle += s.badgeVel;
        if (strapRef.current) {
          strapRef.current.style.transform = `rotate(${s.strapAngle.toFixed(2)}deg)`;
        }
        if (badgeRef.current) {
          badgeRef.current.style.transform = `rotate(${s.badgeAngle.toFixed(2)}deg)`;
        }
        if (Math.abs(s.strapAngle) < 0.03 && Math.abs(s.strapVel) < 0.02) {
          s.running = false;
          return;
        }
        s.rafId = requestAnimationFrame(nudge);
      };
      s.rafId = requestAnimationFrame(nudge);
    }
  };

  return (
    <div
      className="hidden xl:block absolute top-0 right-6 2xl:right-12 z-20 select-none pointer-events-none"
      aria-label="Interactive hanging identity badge"
    >
      {/* Strap Assembly Pivoting From Top Edge */}
      <div
        ref={strapRef}
        className="flex flex-col items-center origin-top will-change-transform"
      >
        {/* Woven Deep Emerald Lanyard Ribbon */}
        <div className="relative w-7 h-16 bg-gradient-to-b from-[#043629] via-[#065F46] to-[#054A37] shadow-sm flex items-center justify-center overflow-hidden">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(255,255,255,0.4) 3px, rgba(255,255,255,0.4) 4px)',
            }}
          />
          <span className="font-mono text-[7px] font-semibold tracking-[0.22em] text-[#E5C98B]/90 uppercase [writing-mode:vertical-rl] rotate-180">
            BRAMKOES
          </span>
        </div>

        {/* Brushed Metal Swivel Clasp */}
        <div className="relative -mt-0.5 flex flex-col items-center">
          <div className="w-8 h-2.5 rounded-sm bg-gradient-to-r from-[#8E8A80] via-[#D8D3C8] to-[#8E8A80] border border-[#524F48]/40 shadow-sm" />
          <div className="w-3.5 h-3.5 -mt-0.5 rounded-full border-2 border-[#78746A] bg-[#FAF8F4]" />
        </div>

        {/* Swiveling Draggable ID Card */}
        <div
          ref={badgeRef}
          onPointerDown={handlePointerDown}
          onMouseEnter={handleMouseEnter}
          style={{ cursor: dragging ? 'grabbing' : 'grab' }}
          className="pointer-events-auto -mt-1.5 origin-[50%_4%] will-change-transform group"
        >
          <div className="relative w-[156px] rounded-[18px] border border-[#DDD5C5] bg-white/95 backdrop-blur-md p-3 shadow-[0_20px_38px_-16px_rgba(20,20,19,0.24),0_2px_6px_rgba(20,20,19,0.06)] transition-shadow group-hover:shadow-[0_26px_48px_-16px_rgba(6,95,70,0.28)]">
            {/* Punch Slot Hole */}
            <div className="mx-auto mb-2.5 h-1.5 w-8 rounded-full bg-[#EFEAE0] border border-[#D8D0C1]" />

            {/* Top Micro Header */}
            <div className="flex items-center justify-between text-[8.5px] font-mono uppercase tracking-[0.12em] text-[#7D786E] mb-2">
              <span className="inline-flex items-center gap-1 text-[#065F46] font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
              <span>JKT · UTC+7</span>
            </div>

            {/* Portrait Window */}
            <div className="relative mx-auto w-[92px] h-[92px] rounded-2xl border border-[#E6DFD2] bg-[#F5F1E8] overflow-hidden mb-2.5">
              <img
                src={avatarUrl}
                alt="Bramastyo Kusumo ID Portrait"
                width={92}
                height={92}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="w-full h-full object-cover object-top scale-105"
              />
            </div>

            {/* Identity Details */}
            <div className="text-center space-y-0.5">
              <p className="font-brand text-[15px] font-semibold text-[#161614] leading-tight">
                Bramastyo<span className="text-[#065F46]">.</span>
              </p>
              <p className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-[#5B5850]">
                Full-Stack · Flutter · AI
              </p>
            </div>

            {/* Bottom Credential Strip */}
            <div className="mt-2.5 pt-2 border-t border-[#EFEAE0] flex items-center justify-between font-mono text-[8.5px] text-[#78746A]">
              <span>{getYearsOfExperienceString()} YRS</span>
              <span className="text-[#065F46] font-semibold">REMOTE</span>
            </div>
          </div>

          {/* Subtle Drag Cue */}
          {!hasDragged && (
            <p className="mt-1.5 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-[#8A857A] opacity-75 group-hover:opacity-100 transition-opacity">
              drag badge
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
