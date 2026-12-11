import { useEffect, useRef, useState } from 'react';

/**
 * Interactive Draggable Hanging Identity Lanyard Badge
 * - Photorealistic V-shaped emerald grosgrain lanyard strap + metal lobster clasp
 * - Clasp hook physically enters and tucks inside the recessed die-cut PVC slot
 * - Realistic layered laminated PVC card with minimalist executive layout (Name + Title only)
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
    strapAngle: 3.2,
    strapVel: 0,
    badgeAngle: -2.0,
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
      className="hidden xl:block absolute -top-24 right-6 2xl:right-12 z-20 select-none pointer-events-none"
      aria-label="Interactive hanging identity badge"
    >
      {/* Entire Lanyard Assembly Pivoting From Above Top Edge */}
      <div
        ref={strapRef}
        className="relative flex flex-col items-center origin-[50%_0%] will-change-transform"
      >
        {/*
          LAYER 1 (z-0, BEHIND CARD): Full V-shaped emerald grosgrain strap + metal swivel
          + right straight clasp spine (passes cleanly BEHIND the PVC card's top edge)
        */}
        <img
          src="/images/lanyard-strap.webp"
          alt=""
          width={98}
          height={268}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="w-[98px] h-[268px] object-contain relative z-0 pointer-events-none drop-shadow-[0_10px_14px_rgba(20,20,19,0.18)]"
        />

        {/*
          LAYER 2 (z-10, MIDDLE): Realistic Laminated PVC ID Card with Circular Punched Hole
          Card's top glossy PVC edge covers the clasp's right back leg while the circular hole
          receives the front chrome hook arm.
        */}
        <div
          ref={badgeRef}
          onPointerDown={handlePointerDown}
          onMouseEnter={handleMouseEnter}
          style={{ cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' }}
          className="pointer-events-auto relative z-10 -mt-[21px] origin-[50%_7%] will-change-transform group"
        >
          <div className="relative w-[160px] rounded-[16px] border border-[#D4CCB9] bg-gradient-to-br from-[#FFFFFF] via-[#FDFBF7] to-[#F2ECE0] px-3.5 pt-[9px] pb-4 ring-1 ring-inset ring-white/95 shadow-[0_1px_0_#EAE3D4,0_2.5px_0_#CFC5B2,0_24px_42px_-14px_rgba(20,20,19,0.28),0_5px_12px_rgba(20,20,19,0.08)] overflow-hidden transition-shadow group-hover:shadow-[0_1px_0_#EAE3D4,0_2.5px_0_#CFC5B2,0_30px_50px_-14px_rgba(6,95,70,0.3)]">
            {/* Laminated Glossy PVC Diagonal Specular Reflection */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.1) 34%, rgba(255,255,255,0) 48%, rgba(255,255,255,0.22) 78%, rgba(255,255,255,0) 100%)',
              }}
              aria-hidden="true"
            />

            {/* Realistic Die-Cut Circular Punch Hole (Exact Match to Clasp J-Hook) */}
            <div className="relative mx-auto mb-3 h-[15px] w-[15px] rounded-full bg-gradient-to-b from-[#CFC8B9] via-[#E4DFD4] to-[#F5F2EB] border border-[#BDB5A3] shadow-[inset_0_2px_3px_rgba(20,20,19,0.32),0_1px_0_rgba(255,255,255,0.95)]" />

            {/* Clean Recessed Portrait Frame */}
            <div className="relative mx-auto w-[104px] h-[110px] rounded-[13px] border border-[#DDD6C6] bg-[#F4F0E7] shadow-[inset_0_1px_3px_rgba(20,20,19,0.12)] overflow-hidden mb-3">
              <img
                src={avatarUrl}
                alt="Bramastyo Kusumo Portrait"
                width={104}
                height={110}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="w-full h-full object-cover object-top scale-[1.04]"
              />
              {/* Subtle Glass Highlight Over Photo */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-white/25"
                aria-hidden="true"
              />
            </div>

            {/* Minimalist Identity Typography: Name + Title Only */}
            <div className="relative text-center space-y-0.5">
              <p className="font-brand text-[17px] font-semibold tracking-[-0.02em] text-[#161614] leading-tight">
                Bramastyo<span className="text-[#065F46]">.</span>
              </p>
              <p className="font-sans text-[10.5px] font-medium text-[#5B5850] leading-snug">
                Full-Stack &amp; AI Engineer
              </p>
            </div>
          </div>
        </div>

        {/*
          LAYER 3 (z-20, IN FRONT OF CARD): ONLY the curved left chrome hook arm looping
          OVER the white PVC top bridge and curving directly INTO the circular punched hole.
        */}
        <img
          src="/images/lanyard-hook-front.webp"
          alt=""
          width={98}
          height={29}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none absolute top-[239.4px] left-1/2 -translate-x-1/2 z-20 w-[98px] h-[28.6px] object-contain drop-shadow-[0_2px_2px_rgba(20,20,19,0.22)]"
        />
      </div>
    </div>
  );
}
