import { useEffect, useRef, useState } from 'react';
import { getYearsOfExperienceString } from '../../utils/experience';

/**
 * Interactive Draggable Hanging Identity Lanyard Badge
 * - Photorealistic V-shaped emerald grosgrain lanyard strap + brushed metal lobster clasp
 * - Emerges cleanly from the very top edge (-top-24) so it visibly hangs from above
 * - Single unified rAF double-pendulum spring controller (never freezes on click/drag!)
 * - Auto-sleeps rAF loop when settled (0% idle CPU)
 */
export default function HangingIdBadge({
  avatarUrl = '/images/profile-hud.webp',
}: {
  avatarUrl?: string;
}) {
  const strapRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const wakeRef = useRef<() => void>(() => {});
  const [dragging, setDragging] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);

  const physRef = useRef({
    strapAngle: 3.6,
    strapVel: 0,
    badgeAngle: -2.4,
    badgeVel: 0,
    pullX: 0,
    pullY: 0,
    dragging: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    rafId: 0,
    running: false,
  });

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = physRef.current;

    const applyTransforms = () => {
      if (strapRef.current) {
        strapRef.current.style.transform = `translate3d(${(s.pullX * 0.16).toFixed(1)}px, ${(s.pullY * 0.22).toFixed(1)}px, 0) rotate(${s.strapAngle.toFixed(2)}deg)`;
      }
      if (badgeRef.current) {
        badgeRef.current.style.transform = `rotate(${s.badgeAngle.toFixed(2)}deg)`;
      }
    };

    if (reduced) {
      s.strapAngle = 0;
      s.badgeAngle = 0;
      applyTransforms();
      return;
    }

    const tick = () => {
      if (s.dragging) {
        applyTransforms();
        s.rafId = requestAnimationFrame(tick);
        return;
      }

      // Single unified damped double-pendulum spring
      const kStrap = 0.068;
      const dStrap = 0.905;
      const kBadge = 0.10;
      const dBadge = 0.885;

      s.strapVel = (s.strapVel - s.strapAngle * kStrap) * dStrap;
      s.strapAngle += s.strapVel;

      const targetBadge = -s.strapAngle * 0.36;
      s.badgeVel =
        (s.badgeVel + (targetBadge - s.badgeAngle) * kBadge - s.strapVel * 0.24) * dBadge;
      s.badgeAngle += s.badgeVel;

      s.pullX *= 0.8;
      s.pullY *= 0.8;

      const settled =
        Math.abs(s.strapAngle) < 0.025 &&
        Math.abs(s.strapVel) < 0.018 &&
        Math.abs(s.badgeAngle) < 0.025 &&
        Math.abs(s.badgeVel) < 0.018 &&
        Math.abs(s.pullX) < 0.15 &&
        Math.abs(s.pullY) < 0.15;

      if (settled) {
        s.strapAngle = 0;
        s.strapVel = 0;
        s.badgeAngle = 0;
        s.badgeVel = 0;
        s.pullX = 0;
        s.pullY = 0;
        applyTransforms();
        s.running = false;
        return;
      }

      applyTransforms();
      s.rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (s.running) return;
      s.running = true;
      s.rafId = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const startTimer = window.setTimeout(wake, 280);

    const onMove = (e: PointerEvent) => {
      if (!s.dragging || e.pointerId !== s.pointerId) return;
      const dx = Math.max(-105, Math.min(105, e.clientX - s.startX));
      const dy = Math.max(-18, Math.min(54, e.clientY - s.startY));
      s.pullX = dx;
      s.pullY = dy;
      const nextStrap = -dx * 0.22;
      s.strapVel = (nextStrap - s.strapAngle) * 0.45;
      s.strapAngle = nextStrap;
      s.badgeAngle = dx * 0.12;
      wake();
    };

    const endDrag = (e?: PointerEvent) => {
      if (!s.dragging) return;
      if (e && s.pointerId !== -1 && e.pointerId !== s.pointerId) return;
      s.dragging = false;
      s.pointerId = -1;
      setDragging(false);
      // Give a tiny velocity kick if user simply clicked without dragging far
      if (Math.abs(s.strapAngle) < 0.4 && Math.abs(s.strapVel) < 0.2) {
        s.strapVel += 1.4;
      }
      wake();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('blur', () => endDrag());

    return () => {
      window.clearTimeout(startTimer);
      cancelAnimationFrame(s.rafId);
      s.running = false;
      s.dragging = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const s = physRef.current;
    s.dragging = true;
    s.pointerId = e.pointerId;
    s.startX = e.clientX - s.pullX;
    s.startY = e.clientY - s.pullY;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
    setDragging(true);
    setHasDragged(true);
    wakeRef.current();
  };

  const handleMouseEnter = () => {
    const s = physRef.current;
    if (s.dragging) return;
    s.strapVel += 0.95;
    wakeRef.current();
  };

  return (
    <div
      className="hidden xl:block absolute -top-24 right-6 2xl:right-12 z-20 select-none pointer-events-none"
      aria-label="Interactive hanging identity badge"
    >
      {/* Entire Lanyard Assembly Pivoting From Above Top Edge */}
      <div
        ref={strapRef}
        className="flex flex-col items-center origin-[50%_0%] will-change-transform"
      >
        {/* Photorealistic V-Shaped Emerald Grosgrain Lanyard Strap + Metal Lobster Clasp */}
        <img
          src="/images/lanyard-strap.webp"
          alt=""
          width={98}
          height={268}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="w-[98px] h-auto relative z-20 pointer-events-none drop-shadow-[0_12px_18px_rgba(20,20,19,0.18)]"
        />

        {/* Swiveling Draggable ID Badge Clipped Directly Onto the Lobster Hook */}
        <div
          ref={badgeRef}
          onPointerDown={handlePointerDown}
          onMouseEnter={handleMouseEnter}
          style={{ cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' }}
          className="pointer-events-auto relative z-10 -mt-[26px] origin-[50%_7%] will-change-transform group"
        >
          <div className="relative w-[166px] rounded-[18px] border border-[#DBD3C3] bg-white/95 backdrop-blur-md px-3.5 pt-4 pb-3 shadow-[0_22px_40px_-16px_rgba(20,20,19,0.24),0_2px_6px_rgba(20,20,19,0.06)] transition-shadow group-hover:shadow-[0_28px_50px_-16px_rgba(6,95,70,0.3)]">
            {/* Realistic Die-Cut Punch Slot Where the Metal Hook Clips */}
            <div className="mx-auto mb-2.5 h-2 w-9 rounded-full bg-[#EAE4D8] border border-[#CFC6B4] shadow-inner" />

            {/* Top Status Micro-Header */}
            <div className="flex items-center justify-between text-[8.5px] font-mono uppercase tracking-[0.12em] text-[#7D786E] mb-2">
              <span className="inline-flex items-center gap-1 text-[#065F46] font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
              <span>JKT · UTC+7</span>
            </div>

            {/* Portrait Window */}
            <div className="relative mx-auto w-[96px] h-[96px] rounded-2xl border border-[#E6DFD2] bg-[#F5F1E8] overflow-hidden mb-2.5">
              <img
                src={avatarUrl}
                alt="Bramastyo Kusumo ID Portrait"
                width={96}
                height={96}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="w-full h-full object-cover object-top scale-105"
              />
            </div>

            {/* Identity Details */}
            <div className="text-center space-y-0.5">
              <p className="font-brand text-[16px] font-semibold text-[#161614] leading-tight">
                Bramastyo<span className="text-[#065F46]">.</span>
              </p>
              <p className="font-mono text-[8.5px] uppercase tracking-[0.07em] text-[#5B5850]">
                Full-Stack · Flutter · AI
              </p>
            </div>

            {/* Bottom Credential Strip */}
            <div className="mt-2.5 pt-2 border-t border-[#EFEAE0] flex items-center justify-between font-mono text-[8.5px] text-[#78746A]">
              <span>{getYearsOfExperienceString()} YRS</span>
              <span className="text-[#065F46] font-semibold">REMOTE</span>
            </div>
          </div>

          {!hasDragged && (
            <p className="mt-1.5 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-[#8A857A] opacity-80 group-hover:opacity-100 transition-opacity">
              drag badge
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
