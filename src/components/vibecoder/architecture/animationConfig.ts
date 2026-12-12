/**
 * Centralized Animation Timing, Easing & Motion Physics Configuration
 * Seamless 12-second request-response master loop + phase-shifted ambient float + cursor parallax.
 */

export const ANIMATION_CONFIG = {
  /** Complete seamless request-response loop duration in milliseconds */
  loopDurationMs: 12000,

  /** Normalized phase boundaries [start, end] across [0..1] */
  phases: {
    interfaceActivity: [0.0, 0.15] as const,
    requestToApi: [0.15, 0.3] as const,
    apiProcessing: [0.3, 0.45] as const,
    databaseRequest: [0.45, 0.6] as const,
    responseReturn: [0.6, 0.85] as const,
    interfaceUpdate: [0.85, 1.0] as const,
  },

  /** Continuous subtle idle vertical floating (px in viewBox units) */
  idleFloat: {
    interface: { amp: 4.8, speed: 0.00105, phase: 0.0 },
    api: { amp: 3.8, speed: 0.00105, phase: 1.55 },
    data: { amp: 2.6, speed: 0.00105, phase: 3.1 },
  },

  /** Subtle desktop pointer parallax multipliers per depth layer */
  parallax: {
    interface: { x: 8.5, y: 5.5 },
    api: { x: 4.8, y: 3.2 },
    data: { x: 2.0, y: 1.4 },
    damping: 0.09,
  },

  /** Subtle elevation when hovering a layer or illuminating the active API cube */
  hoverLiftPx: 5.5,
  activeCubeLiftPx: 7.0,
} as const;

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function rangeProgress(t: number, start: number, end: number): number {
  if (t <= start) return 0;
  if (t >= end) return 1;
  return (t - start) / (end - start);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

/** Smooth bell pulse: 0 at start, 1 at midpoint, 0 at end */
export function bellPulse(t: number): number {
  const x = clamp01(t);
  return Math.sin(x * Math.PI);
}

/** Smooth plateau envelope: eases in, holds at 1, eases out cleanly */
export function plateauEnvelope(
  t: number,
  fadeInEnd: number,
  holdEnd: number,
  fadeOutEnd: number
): number {
  if (t <= 0 || t >= fadeOutEnd) return 0;
  if (t < fadeInEnd) return easeInOutCubic(t / fadeInEnd);
  if (t <= holdEnd) return 1;
  return 1 - easeInOutCubic((t - holdEnd) / (fadeOutEnd - holdEnd));
}
