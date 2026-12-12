import { useEffect, useRef, useState } from 'react';
import { Check, Copy, RotateCw } from 'lucide-react';

interface HangingIdBadgeProps {
  avatarUrl?: string;
  email: string;
  /** Compact variant for tablet/mobile side-by-side visual row */
  compact?: boolean;
}

const DRAG_THRESHOLD_PX = 6;

/**
 * Interactive Hanging Identity Lanyard Badge (Front + 3D Y-Axis Contact Flip)
 * - Retains original double-pendulum spring physics & pointer dragging
 * - Distinguishes drag vs click cleanly via movement threshold (dragging never triggers flip)
 * - Genuine 3D 180° local Y-axis flip (620ms restrained cubic-bezier) keeping lanyard upright
 * - Front: Original photo + Full-stack Engineer + Available for remote work + Flip for contact ↻
 * - Back: Let's connect. + real email from config + copy-to-clipboard with feedback + timezone info
 * - Accessible via keyboard (Enter / Space) and screen readers
 */
export default function HangingIdBadge({
  avatarUrl = '/images/profile-hud.webp',
  email,
  compact = false,
}: HangingIdBadgeProps) {
  const strapRef = useRef<HTMLDivElement>(null);
  const badgeSwingRef = useRef<HTMLDivElement>(null);
  const wakeRef = useRef<() => void>(() => {});

  const [dragging, setDragging] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const physRef = useRef({
    strapAngle: 2.6,
    strapVel: 0,
    badgeAngle: -1.5,
    badgeVel: 0,
    pullX: 0,
    pullY: 0,
    dragging: false,
    movedBeyondThreshold: false,
    pointerId: -1,
    downClientX: 0,
    downClientY: 0,
    startPullX: 0,
    startPullY: 0,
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
        strapRef.current.style.transform = `translate3d(${(s.pullX * 0.14).toFixed(1)}px, ${(s.pullY * 0.18).toFixed(1)}px, 0) rotate(${s.strapAngle.toFixed(2)}deg)`;
      }
      if (badgeSwingRef.current) {
        badgeSwingRef.current.style.transform = `rotate(${s.badgeAngle.toFixed(2)}deg)`;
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
      const dist = Math.hypot(e.clientX - s.downClientX, e.clientY - s.downClientY);
      if (dist >= DRAG_THRESHOLD_PX) {
        s.movedBeyondThreshold = true;
      }
      if (!s.movedBeyondThreshold) return;

      const dx = Math.max(-96, Math.min(96, e.clientX - s.downClientX + s.startPullX));
      const dy = Math.max(-16, Math.min(48, e.clientY - s.downClientY + s.startPullY));
      s.pullX = dx;
      s.pullY = dy;
      const nextStrap = -dx * 0.2;
      s.strapVel = (nextStrap - s.strapAngle) * 0.45;
      s.strapAngle = nextStrap;
      s.badgeAngle = dx * 0.1;
      wake();
    };

    const endDrag = (e?: PointerEvent) => {
      if (!s.dragging) return;
      if (e && s.pointerId !== -1 && e.pointerId !== s.pointerId) return;
      const wasDrag = s.movedBeyondThreshold;
      s.dragging = false;
      s.pointerId = -1;
      s.movedBeyondThreshold = false;
      setDragging(false);

      if (!wasDrag && e && e.type === 'pointerup') {
        // Genuine click/tap -> flip the badge and impart a subtle tactile swing impulse
        setFlipped((prev) => !prev);
        s.strapVel += 0.65;
        wake();
      } else {
        if (Math.abs(s.strapAngle) < 0.4 && Math.abs(s.strapVel) < 0.2) {
          s.strapVel += 1.1;
        }
        wake();
      }
    };

    const onBlur = () => endDrag();

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('blur', onBlur);

    return () => {
      window.clearTimeout(startTimer);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      cancelAnimationFrame(s.rafId);
      s.running = false;
      s.dragging = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow interactive controls on the back side (copy button / mailto link) without starting drag or flip
    if ((e.target as HTMLElement).closest('[data-no-flip="true"]')) {
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    // On touch devices, avoid blocking vertical page scroll — tap flips cleanly via onClick
    if (e.pointerType === 'touch') return;

    e.preventDefault();
    const s = physRef.current;
    s.dragging = true;
    s.movedBeyondThreshold = false;
    s.pointerId = e.pointerId;
    s.downClientX = e.clientX;
    s.downClientY = e.clientY;
    s.startPullX = s.pullX;
    s.startPullY = s.pullY;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
    setDragging(true);
    wakeRef.current();
  };

  const handleTouchClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-no-flip="true"]')) {
      return;
    }
    // Mouse flips are handled on pointerup (with drag threshold); touch flips cleanly on click
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    setFlipped((prev) => !prev);
    const s = physRef.current;
    s.strapVel += 0.7;
    wakeRef.current();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-no-flip="true"]')) {
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setFlipped((prev) => !prev);
      const s = physRef.current;
      s.strapVel += 0.65;
      wakeRef.current();
    }
  };

  const handleMouseEnter = () => {
    const s = physRef.current;
    if (s.dragging) return;
    s.strapVel += 0.85;
    wakeRef.current();
  };

  const handleCopyEmail = (e: React.MouseEvent | React.PointerEvent) => {
    e.stopPropagation();
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);

    const fallbackCopy = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = email;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        // ignore fallback copy errors
      }
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  // Responsive proportional dimensions so the chrome J-hook always seats inside the punch hole
  const strapW = compact ? 84 : 132;
  const strapH = Math.round(strapW * 2.7368);
  const hookH = Math.round(strapW * 0.2921);
  const cardOverlap = -(strapW * 0.214);
  const holeSize = Math.round(strapW * 0.148);
  const cardTopPad = Math.round(strapW * 0.09);

  return (
    <div
      className="relative flex flex-col items-center select-none pointer-events-none"
      aria-label="Interactive hanging identity badge"
    >
      {/* Entire Lanyard Assembly Pivoting From Top Anchor */}
      <div
        ref={strapRef}
        className="relative flex flex-col items-center origin-[50%_0%] will-change-transform"
      >
        {/* LAYER 1 (z-0, BEHIND CARD): Forest-green grosgrain lanyard strap & swivel clasp */}
        <img
          src="/images/lanyard-strap.webp"
          alt=""
          width={strapW}
          height={strapH}
          loading="eager"
          decoding="async"
          draggable={false}
          style={{ width: `${strapW}px`, height: `${strapH}px` }}
          className="relative z-0 object-contain pointer-events-none drop-shadow-[0_14px_20px_rgba(0,0,0,0.34)]"
        />

        {/* LAYER 2 (z-10, MIDDLE): Swinging Card Mount + 3D Y-Axis Flip Container */}
        <div
          ref={badgeSwingRef}
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label={
            flipped
              ? 'Contact card showing email address. Press Enter or click to flip back to front.'
              : 'Identity card. Press Enter or click to flip for contact information.'
          }
          onPointerDown={handlePointerDown}
          onClick={handleTouchClick}
          onKeyDown={handleKeyDown}
          onMouseEnter={handleMouseEnter}
          style={{
            marginTop: `${cardOverlap.toFixed(1)}px`,
            cursor: dragging ? 'grabbing' : 'pointer',
            touchAction: 'pan-y',
            perspective: '1100px',
          }}
          className={`pointer-events-auto relative z-10 origin-[50%_7%] will-change-transform group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF812D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#063D2B] rounded-[20px] ${
            compact
              ? 'w-full max-w-[168px] sm:max-w-[196px]'
              : 'w-[224px] 2xl:w-[244px]'
          }`}
        >
          {/* 3D Flipping Inner Card (ONLY the card rotates around local Y-axis) */}
          <div
            style={{
              transformStyle: 'preserve-3d',
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              transition: 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="relative w-full"
          >
            {/* ══════════════════════════════════════════════════════════════
                FRONT FACE
               ══════════════════════════════════════════════════════════════ */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(0deg) translateZ(1px)',
                paddingTop: `${cardTopPad}px`,
                pointerEvents: flipped ? 'none' : 'auto',
              }}
              className={`relative w-full rounded-[20px] border border-[#E5DEC9] bg-[#F8F4EA] ring-1 ring-inset ring-white/95 shadow-[0_1px_0_#E9E2D2,0_4px_0_#C9C0AE,0_28px_50px_-14px_rgba(0,0,0,0.48),0_8px_18px_rgba(0,0,0,0.22)] overflow-hidden ${
                compact ? 'px-3 pb-3' : 'px-5 pb-4'
              }`}
            >
              {/* Subtle Satin PVC Specular Sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(128deg, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.08) 36%, rgba(255,255,255,0) 52%, rgba(255,255,255,0.18) 84%, rgba(255,255,255,0) 100%)',
                }}
              />

              {/* Realistic Die-Cut Circular Punch Hole */}
              <div
                style={{ width: `${holeSize}px`, height: `${holeSize}px` }}
                className={`relative mx-auto rounded-full bg-gradient-to-b from-[#BFB7A6] via-[#DBD4C5] to-[#F4F0E6] border border-[#B3AA98] shadow-[inset_0_2px_3px_rgba(20,20,19,0.36),0_1px_0_rgba(255,255,255,0.95)] ${
                  compact ? 'mb-2.5' : 'mb-3.5'
                }`}
              />

              {/* Original Profile Photograph with Subtle Warm Studio Framing */}
              <div
                className={`relative mx-auto rounded-[12px] p-[3px] border border-[#DED6C4] bg-gradient-to-b from-[#FAF7F0] to-[#ECE5D7] shadow-[inset_0_1px_2px_rgba(20,20,19,0.08)] overflow-hidden ${
                  compact ? 'w-[82%] max-w-[116px] aspect-[15/16] mb-2' : 'w-[144px] h-[154px] 2xl:w-[154px] 2xl:h-[164px] mb-4'
                }`}
              >
                <div className="relative w-full h-full rounded-[9px] bg-[#EFEAE0] overflow-hidden">
                  <img
                    src={avatarUrl}
                    alt="Portrait of Full-stack Engineer"
                    width={154}
                    height={164}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover object-top scale-[1.04] contrast-[1.02] saturate-[0.95] sepia-[0.06]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse 78% 74% at 50% 44%, rgba(250,245,235,0) 46%, rgba(226,215,196,0.34) 84%, rgba(182,169,146,0.32) 100%)',
                    }}
                  />
                </div>
              </div>

              {/* Front Typography: Role + Availability + Flip Prompt (No Name Repetition) */}
              <div className="relative text-center">
                <p
                  style={{ fontFamily: 'var(--hero-font-display)' }}
                  className={`font-semibold tracking-[-0.02em] text-[#171A17] leading-tight ${
                    compact ? 'text-[12.5px] sm:text-[14.5px]' : 'text-[17px] 2xl:text-[18px]'
                  }`}
                >
                  Full-stack Engineer
                </p>

                <p
                  className={`mt-1.5 inline-flex items-center justify-center gap-1.5 font-medium text-[#3A403B] leading-tight ${
                    compact ? 'text-[8.5px] min-[375px]:text-[9.5px] sm:text-[11px]' : 'text-[12px]'
                  }`}
                >
                  <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0 rounded-full bg-[#128653]" />
                  <span>Available for remote work</span>
                </p>

                <div
                  className={`border-t border-[#E4DDD0] flex items-center justify-center gap-1.5 text-[#686C66] group-hover:text-[#171A17] transition-colors ${
                    compact ? 'mt-2.5 pt-2 text-[9.5px] sm:text-[11px]' : 'mt-3.5 pt-3 pb-0.5 text-[11.5px]'
                  }`}
                >
                  <span>Flip for contact</span>
                  <RotateCw
                    size={compact ? 10 : 12}
                    className="transition-transform duration-300 group-hover:rotate-90"
                  />
                </div>
              </div>
            </div>

            {/* ══════════════════════════════════════════════════════════════
                BACK FACE (Contact Info + Copy Email)
               ══════════════════════════════════════════════════════════════ */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg) translateZ(1px)',
                paddingTop: `${cardTopPad}px`,
                pointerEvents: flipped ? 'auto' : 'none',
              }}
              className={`absolute inset-0 w-full h-full flex flex-col justify-between rounded-[20px] border border-[#E5DEC9] bg-[#F8F4EA] ring-1 ring-inset ring-white/95 shadow-[0_1px_0_#E9E2D2,0_4px_0_#C9C0AE,0_28px_50px_-14px_rgba(0,0,0,0.48),0_8px_18px_rgba(0,0,0,0.22)] overflow-hidden ${
                compact ? 'px-3 pb-3' : 'px-5 pb-4'
              }`}
            >
              {/* Subtle Satin Sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(128deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0.06) 40%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.16) 100%)',
                }}
              />

              {/* Top Punch Hole */}
              <div>
                <div
                  style={{ width: `${holeSize}px`, height: `${holeSize}px` }}
                  className={`relative mx-auto rounded-full bg-gradient-to-b from-[#BFB7A6] via-[#DBD4C5] to-[#F4F0E6] border border-[#B3AA98] shadow-[inset_0_2px_3px_rgba(20,20,19,0.36),0_1px_0_rgba(255,255,255,0.95)] ${
                    compact ? 'mb-3' : 'mb-5'
                  }`}
                />

                {/* Contact Content */}
                <div className="relative text-left">
                  <p
                    style={{ fontFamily: 'var(--hero-font-display)' }}
                    className={`font-semibold tracking-[-0.025em] text-[#171A17] leading-tight ${
                      compact ? 'text-[14px] sm:text-[16px]' : 'text-[19px]'
                    }`}
                  >
                    Let&apos;s connect.
                  </p>

                  {/* Actual Email + Copy Button (clicking never flips card) */}
                  <div
                    data-no-flip="true"
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    className={`mt-2.5 flex items-center justify-between gap-1.5 rounded-lg border border-[#E2DAC8] bg-white/85 ${
                      compact ? 'px-1.5 py-1.5' : 'px-2 py-2'
                    }`}
                  >
                    <a
                      href={`mailto:${email}`}
                      data-no-flip="true"
                      onClick={(e) => e.stopPropagation()}
                      style={{ fontFamily: 'var(--hero-font-mono)' }}
                      className={`min-w-0 font-medium tracking-[-0.03em] text-[#171A17] hover:text-[#128653] transition-colors ${
                        compact
                          ? 'text-[7.5px] sm:text-[8.5px] break-all leading-tight'
                          : 'text-[9.2px] 2xl:text-[10px] whitespace-nowrap'
                      }`}
                      title={email}
                    >
                      {email}
                    </a>

                    <button
                      type="button"
                      data-no-flip="true"
                      onClick={handleCopyEmail}
                      onPointerDown={(e) => e.stopPropagation()}
                      aria-label={copied ? 'Email copied' : 'Copy email address'}
                      className={`flex shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                        copied
                          ? 'border-[#128653] bg-[#128653] text-white'
                          : 'border-[#DDD5C4] bg-[#F8F4EA] text-[#171A17] hover:border-[#128653] hover:text-[#128653]'
                      } ${compact ? 'h-5 w-5' : 'h-6 w-6'}`}
                    >
                      {copied ? <Check size={compact ? 10 : 12} /> : <Copy size={compact ? 10 : 12} />}
                    </button>
                  </div>

                  {/* Subtle Copy Confirmation Line */}
                  <div className={compact ? 'h-3.5 mt-1' : 'h-4 mt-1.5'}>
                    {copied && (
                      <span
                        style={{ fontFamily: 'var(--hero-font-mono)' }}
                        className="inline-flex items-center gap-1 text-[9.5px] font-medium text-[#128653]"
                      >
                        Copied to clipboard
                      </span>
                    )}
                  </div>

                  {/* Remote Availability Copy */}
                  <div
                    className={`space-y-1 text-[#4A504B] leading-relaxed ${
                      compact ? 'mt-1.5 text-[9.5px] sm:text-[10.5px]' : 'mt-3 text-[12px]'
                    }`}
                  >
                    <p className="font-medium text-[#171A17]">Based in Indonesia.</p>
                    <p>Flexible working hours across all time zones.</p>
                  </div>
                </div>
              </div>

              {/* Flip Back Cue */}
              <div
                className={`relative border-t border-[#E4DDD0] flex items-center justify-center gap-1.5 text-[#686C66] group-hover:text-[#171A17] transition-colors ${
                  compact ? 'pt-2 text-[9.5px] sm:text-[11px]' : 'pt-3 pb-0.5 text-[11.5px]'
                }`}
              >
                <span>Flip to front</span>
                <RotateCw
                  size={compact ? 10 : 12}
                  className="transition-transform duration-300 group-hover:-rotate-90"
                />
              </div>
            </div>
          </div>
        </div>
        {/* LAYER 3 (z-20, IN FRONT OF CARD): Front curved chrome hook arm looping into punch hole */}
        <img
          src="/images/lanyard-hook-front.webp"
          alt=""
          width={strapW}
          height={hookH}
          loading="eager"
          decoding="async"
          draggable={false}
          style={{
            top: `${strapH - hookH}px`,
            width: `${strapW}px`,
            height: `${hookH}px`,
          }}
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]"
        />
      </div>
    </div>
  );
}
