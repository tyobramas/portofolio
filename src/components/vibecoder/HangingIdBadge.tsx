import { useEffect, useRef, useState } from 'react';

/**
 * Interactive Draggable Hanging Identity Lanyard Badge
 * - Enlarged (~1.16x) and shifted inward for strong visual presence on desktop hero
 * - 3-layer photorealistic clasp coupling (back spine z-0 < PVC card z-10 < front chrome J-hook z-20)
 * - Tactile die-cut "LET'S CODE!" vinyl sticker tucked onto the upper-left corner
 * - Minimalist executive card layout (Photo + Bramastyo. + Full-Stack & AI Engineer)
 * - Single unified rAF double-pendulum spring controller (never freezes on click/drag)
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

  const physRef = useRef({
    strapAngle: 3.0,
    strapVel: 0,
    badgeAngle: -1.8,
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

      const kStrap = 0.068;
      const dStrap = 0.905;
      const kBadge = 0.1;
      const dBadge = 0.885;

      s.strapVel = (s.strapVel - s.strapAngle * kStrap) * dStrap;
      s.strapAngle += s.strapVel;

      const targetBadge = -s.strapAngle * 0.34;
      s.badgeVel =
        (s.badgeVel + (targetBadge - s.badgeAngle) * kBadge - s.strapVel * 0.22) * dBadge;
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
      s.badgeAngle = dx * 0.11;
      wake();
    };

    const endDrag = (e?: PointerEvent) => {
      if (!s.dragging) return;
      if (e && s.pointerId !== -1 && e.pointerId !== s.pointerId) return;
      s.dragging = false;
      s.pointerId = -1;
      setDragging(false);
      if (Math.abs(s.strapAngle) < 0.4 && Math.abs(s.strapVel) < 0.2) {
        s.strapVel += 1.3;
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
    wakeRef.current();
  };

  const handleMouseEnter = () => {
    const s = physRef.current;
    if (s.dragging) return;
    s.strapVel += 0.9;
    wakeRef.current();
  };

  return (
    <div
      className="hidden xl:block absolute -top-24 right-[4.5%] xl:right-[6%] 2xl:right-[9.5%] z-20 select-none pointer-events-none"
      aria-label="Interactive hanging identity badge"
    >
      {/* Entire Lanyard Assembly Pivoting From Above Top Edge */}
      <div
        ref={strapRef}
        className="relative flex flex-col items-center origin-[50%_0%] will-change-transform"
      >
        {/*
          LAYER 1 (z-0, BEHIND CARD): Full V-shaped emerald grosgrain strap + metal swivel
          + right straight clasp spine (scaled 1.163x cleanly: 114 x 312)
        */}
        <img
          src="/images/lanyard-strap.webp"
          alt=""
          width={114}
          height={312}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="w-[114px] h-[312px] object-contain relative z-0 pointer-events-none drop-shadow-[0_12px_16px_rgba(20,20,19,0.18)]"
        />

        {/*
          LAYER 2 (z-10, MIDDLE): Enlarged Realistic Laminated PVC ID Card
          + Tactile Die-Cut "LET'S CODE!" Vinyl Sticker on upper-left corner
        */}
        <div
          ref={badgeRef}
          onPointerDown={handlePointerDown}
          onMouseEnter={handleMouseEnter}
          style={{ cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' }}
          className="pointer-events-auto relative z-10 -mt-[24.4px] origin-[50%_7%] will-change-transform group"
        >
          {/* Precision Architectural Enamel Tag: "LET'S CODE" (Brushed Emerald & Champagne Trim) */}
          <div
            className="pointer-events-none absolute -top-[10px] -left-[26px] z-30 -rotate-[6deg] transition-transform duration-300 ease-out group-hover:-rotate-[2.5deg] group-hover:-translate-y-0.5"
            aria-hidden="true"
          >
            <div className="relative inline-flex items-center gap-1.5 rounded-full border border-[#E5C98B]/75 bg-gradient-to-br from-[#0A6C50] via-[#064E3B] to-[#043427] px-2.5 py-[5px] ring-2 ring-[#FAF8F4] shadow-[0_8px_16px_-6px_rgba(4,52,39,0.48),inset_0_1px_0_rgba(255,255,255,0.26)] overflow-hidden">
              {/* Subtle Brushed Metallic Specular Sheen */}
              <span
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(115deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0) 45%, rgba(229,201,139,0.14) 100%)',
                }}
              />
              <span className="relative h-1.5 w-1.5 rounded-full bg-[#E5C98B] shadow-[0_0_6px_rgba(229,201,139,0.85)]" />
              <span className="relative font-mono text-[8.5px] font-semibold uppercase tracking-[0.15em] text-[#FAF7EF] leading-none">
                LET&apos;S CODE
              </span>
            </div>
          </div>

          <div className="relative w-[184px] rounded-[18px] border border-[#D4CCB9] bg-gradient-to-br from-[#FFFFFF] via-[#FDFBF7] to-[#F2ECE0] px-4 pt-[10.5px] pb-4 ring-1 ring-inset ring-white/95 shadow-[0_1px_0_#EAE3D4,0_3px_0_#CFC5B2,0_26px_46px_-14px_rgba(20,20,19,0.28),0_6px_14px_rgba(20,20,19,0.08)] overflow-hidden transition-shadow group-hover:shadow-[0_1px_0_#EAE3D4,0_3px_0_#CFC5B2,0_32px_54px_-14px_rgba(6,95,70,0.3)]">
            {/* Laminated Glossy PVC Diagonal Specular Reflection */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.1) 34%, rgba(255,255,255,0) 48%, rgba(255,255,255,0.22) 78%, rgba(255,255,255,0) 100%)',
              }}
              aria-hidden="true"
            />

            {/* Realistic Die-Cut Circular Punch Hole (Exact Match to Clasp J-Hook at 1.163x) */}
            <div className="relative mx-auto mb-3.5 h-[17px] w-[17px] rounded-full bg-gradient-to-b from-[#CFC8B9] via-[#E4DFD4] to-[#F5F2EB] border border-[#BDB5A3] shadow-[inset_0_2px_3px_rgba(20,20,19,0.32),0_1px_0_rgba(255,255,255,0.95)]" />

            {/* Subtle Warm Studio Framed Portrait (Gallery Double-Mat + Soft Warm Vignette) */}
            <div className="relative mx-auto w-[124px] h-[132px] rounded-[15px] p-[4px] border border-[#D8CEBC] bg-gradient-to-b from-[#FAF7F0] to-[#ECE4D5] shadow-[inset_0_1px_2px_rgba(20,20,19,0.08),0_1px_0_rgba(255,255,255,0.92)] mb-3.5">
              <div className="relative w-full h-full rounded-[11px] bg-[#EFE9DC] overflow-hidden ring-1 ring-inset ring-[#C8BDA8]/55">
                <img
                  src={avatarUrl}
                  alt="Bramastyo Kusumo Portrait"
                  width={116}
                  height={124}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover object-top scale-[1.04] contrast-[1.03] saturate-[0.94] sepia-[0.07] brightness-[0.99]"
                />
                {/* Warm Studio Backdrop Diffusion & Soft Editorial Vignette */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse 76% 72% at 50% 44%, rgba(250,245,235,0) 44%, rgba(226,214,193,0.36) 80%, rgba(182,168,144,0.38) 100%)',
                  }}
                  aria-hidden="true"
                />
                {/* Soft Bottom Grounding Shadow + Top-Right Studio Keylight */}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1815]/14 via-transparent to-[#FFFDF8]/18"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Minimalist Identity Typography: Name + Title Only */}
            <div className="relative text-center space-y-0.5 pb-0.5">
              <p className="font-brand text-[19px] font-semibold tracking-[-0.02em] text-[#161614] leading-tight">
                Bramastyo<span className="text-[#065F46]">.</span>
              </p>
              <p className="font-sans text-[11.5px] font-medium text-[#5B5850] leading-snug">
                Full-Stack &amp; AI Engineer
              </p>
            </div>
          </div>
        </div>

        {/*
          LAYER 3 (z-20, IN FRONT OF CARD): ONLY the curved left chrome hook arm looping
          OVER the white PVC top bridge and curving directly INTO the circular punched hole.
          Scaled 1.163x to match strap (114 x 33.3 at top 278.5px).
        */}
        <img
          src="/images/lanyard-hook-front.webp"
          alt=""
          width={114}
          height={33}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none absolute top-[278.5px] left-1/2 -translate-x-1/2 z-20 w-[114px] h-[33.3px] object-contain drop-shadow-[0_2px_2px_rgba(20,20,19,0.22)]"
        />
      </div>
    </div>
  );
}
