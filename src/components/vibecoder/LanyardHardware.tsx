import { useId } from 'react';

interface LanyardSvgProps {
  width: number;
  height: number;
}

/**
 * LanyardStrapAndClasp (Layer 1 — z-0, behind PVC ID Card)
 * 100% procedural, alpha-pure woven forest-green grosgrain fabric V-strap +
 * brushed-chrome D-ring, swivel collar, lobster-clasp housing & back hook spine.
 * Zero white matte contamination, zero baked-in studio gray shadow artifacts.
 */
export function LanyardStrapAndClasp({ width, height }: LanyardSvgProps) {
  const uid = useId().replace(/:/g, '');
  const weaveBackId = `grosgrain-back-${uid}`;
  const weaveFrontId = `grosgrain-front-${uid}`;
  const metalHorizId = `chrome-h-${uid}`;
  const metalVertId = `chrome-v-${uid}`;
  const metalBodyId = `chrome-body-${uid}`;
  const shadowClipId = `ribbon-shade-${uid}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 140 360"
      fill="none"
      aria-hidden="true"
      className="relative z-0 block pointer-events-none overflow-visible"
      style={{
        filter: 'drop-shadow(0 12px 18px rgba(1, 20, 12, 0.44))',
      }}
    >
      <defs>
        {/* Horizontal micro-ribbed grosgrain woven fabric texture (back ribbon) */}
        <pattern
          id={weaveBackId}
          width="8"
          height="4.5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-11)"
        >
          <rect width="8" height="4.5" fill="#0B4631" />
          <rect y="0" width="8" height="1.5" fill="#135E42" fillOpacity="0.88" />
          <rect y="1.5" width="8" height="1.1" fill="#1C7352" fillOpacity="0.48" />
          <rect y="3.2" width="8" height="1.3" fill="#062E1F" fillOpacity="0.72" />
          <line x1="0" y1="0" x2="0" y2="4.5" stroke="#06281B" strokeWidth="0.6" strokeOpacity="0.35" />
          <line x1="4" y1="0" x2="4" y2="4.5" stroke="#228660" strokeWidth="0.5" strokeOpacity="0.22" />
        </pattern>

        {/* Horizontal micro-ribbed grosgrain woven fabric texture (front overlapping ribbon) */}
        <pattern
          id={weaveFrontId}
          width="8"
          height="4.5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(10)"
        >
          <rect width="8" height="4.5" fill="#0E563C" />
          <rect y="0" width="8" height="1.6" fill="#187250" fillOpacity="0.92" />
          <rect y="1.6" width="8" height="1.1" fill="#278E67" fillOpacity="0.48" />
          <rect y="3.2" width="8" height="1.3" fill="#073423" fillOpacity="0.75" />
          <line x1="0" y1="0" x2="0" y2="4.5" stroke="#062A1C" strokeWidth="0.6" strokeOpacity="0.32" />
          <line x1="4" y1="0" x2="4" y2="4.5" stroke="#2E9E74" strokeWidth="0.5" strokeOpacity="0.25" />
        </pattern>

        {/* Cylindrical fabric directional lighting overlay */}
        <linearGradient id={shadowClipId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#041E14" stopOpacity="0.42" />
          <stop offset="22%" stopColor="#2A9870" stopOpacity="0.14" />
          <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="82%" stopColor="#052418" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#03170F" stopOpacity="0.52" />
        </linearGradient>

        {/* Brushed chrome metallic gradients */}
        <linearGradient id={metalHorizId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#353B39" />
          <stop offset="16%" stopColor="#A6AEAB" />
          <stop offset="32%" stopColor="#EEF2F0" />
          <stop offset="48%" stopColor="#6D7572" />
          <stop offset="68%" stopColor="#CFD6D3" />
          <stop offset="86%" stopColor="#58605D" />
          <stop offset="100%" stopColor="#262B29" />
        </linearGradient>

        <linearGradient id={metalVertId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DCE2DF" />
          <stop offset="28%" stopColor="#7A827F" />
          <stop offset="58%" stopColor="#F2F5F4" />
          <stop offset="84%" stopColor="#4F5654" />
          <stop offset="100%" stopColor="#2A2F2D" />
        </linearGradient>

        <linearGradient id={metalBodyId} x1="0.1" y1="0" x2="0.95" y2="1">
          <stop offset="0%" stopColor="#E6ECEA" />
          <stop offset="24%" stopColor="#9DA6A3" />
          <stop offset="48%" stopColor="#F4F7F6" />
          <stop offset="72%" stopColor="#666E6B" />
          <stop offset="92%" stopColor="#A8B0AD" />
          <stop offset="100%" stopColor="#383E3C" />
        </linearGradient>
      </defs>

      {/* ══ 1. BACK LEFT RIBBON (flares cleanly into V behind Get in touch, clearing Resume) ══ */}
      <g>
        <path
          d="M -18 -120 L 20 -120 L 79 208 L 50 212 Z"
          fill={`url(#${weaveBackId})`}
        />
        <path
          d="M -18 -120 L 20 -120 L 79 208 L 50 212 Z"
          fill={`url(#${shadowClipId})`}
        />
        {/* Crisp woven selvage borders */}
        <path
          d="M -17 -120 L 50.5 212 M 19 -120 L 78.5 208"
          stroke="#052318"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />
      </g>

      {/* Subtle cast shadow of front ribbon onto back ribbon at V crossing */}
      <path
        d="M 59 156 L 81 154 L 77 210 L 52 210 Z"
        fill="#02170F"
        fillOpacity="0.38"
      />

      {/* ══ 2. FRONT RIGHT OVERLAPPING RIBBON (forms crisp V-shape up to viewport top edge) ══ */}
      <g>
        <path
          d="M 120 -120 L 158 -120 L 90 212 L 61 208 Z"
          fill={`url(#${weaveFrontId})`}
        />
        <path
          d="M 120 -120 L 158 -120 L 90 212 L 61 208 Z"
          fill={`url(#${shadowClipId})`}
        />
        {/* Crisp woven selvage edges + subtle left highlight */}
        <path
          d="M 121 -120 L 61.5 208"
          stroke="#2A9870"
          strokeWidth="0.85"
          strokeOpacity="0.45"
        />
        <path
          d="M 157 -120 L 89.5 212"
          stroke="#041E14"
          strokeWidth="1.25"
          strokeOpacity="0.72"
        />
      </g>

      {/* ══ 3. BRUSHED CHROME CLOSED D-RING (top bar tucked cleanly inside folded fabric cuff) ══ */}
      <g>
        {/* Closed D-ring silhouette: horizontal top bar at y=256 + smooth lower arc into swivel */}
        <path
          d="M 50 256 L 90 256 C 95 256, 97 262, 94 270 C 90 278, 81 283, 70 283.5 C 59 283, 50 278, 46 270 C 43 262, 45 256, 50 256 Z"
          fill="none"
          stroke="#1D2220"
          strokeWidth="7.2"
          strokeLinejoin="round"
        />
        <path
          d="M 50 256 L 90 256 C 95 256, 97 262, 94 270 C 90 278, 81 283, 70 283.5 C 59 283, 50 278, 46 270 C 43 262, 45 256, 50 256 Z"
          fill="none"
          stroke={`url(#${metalHorizId})`}
          strokeWidth="5.0"
          strokeLinejoin="round"
        />
        {/* Crisp metallic specular highlight along outer D-ring curve */}
        <path
          d="M 48.5 262 C 47.5 270, 54 279, 70 281.2 C 86 279, 92.5 270, 91.5 262"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.05"
          strokeOpacity="0.68"
          strokeLinecap="round"
        />
      </g>

      {/* ══ 4. FOLDED NECK CUFF WRAPPED AROUND D-RING BAR + REINFORCED X-BOX STITCHING ══ */}
      <g>
        {/* Fabric loop wrapping seamlessly around the D-ring horizontal top bar */}
        <path
          d="M 50 206 Q 50 204 52 204 L 88 204 Q 90 204 90 206 L 90 256 Q 90 261.5 84.5 261.5 L 55.5 261.5 Q 50 261.5 50 256 Z"
          fill={`url(#${weaveFrontId})`}
        />
        <path
          d="M 50 206 Q 50 204 52 204 L 88 204 Q 90 204 90 206 L 90 256 Q 90 261.5 84.5 261.5 L 55.5 261.5 Q 50 261.5 50 256 Z"
          fill={`url(#${shadowClipId})`}
        />
        {/* Cylindrical bottom fold shading where grosgrain wraps tightly under the steel bar */}
        <path
          d="M 50 247 L 90 247 L 90 256 Q 90 261.5 84.5 261.5 L 55.5 261.5 Q 50 261.5 50 256 Z"
          fill="#031A11"
          fillOpacity="0.46"
        />
        {/* Subtle caught light along the rounded wrap ridge over the D-ring bar */}
        <line
          x1="54"
          y1="252.5"
          x2="86"
          y2="252.5"
          stroke="#31A87B"
          strokeWidth="1.1"
          strokeOpacity="0.32"
          strokeLinecap="round"
        />
        {/* Top folded seam line */}
        <line
          x1="51"
          y1="205.5"
          x2="89"
          y2="205.5"
          stroke="#28946D"
          strokeWidth="0.9"
          strokeOpacity="0.5"
        />
        {/* Reinforced square + cross stitching */}
        <rect
          x="55"
          y="211"
          width="30"
          height="28"
          rx="1"
          fill="none"
          stroke="#042217"
          strokeWidth="1.35"
          strokeDasharray="2.5 2"
        />
        <rect
          x="55.5"
          y="211.5"
          width="29"
          height="27"
          rx="1"
          fill="none"
          stroke="#228661"
          strokeWidth="0.65"
          strokeDasharray="2.5 2"
          strokeOpacity="0.6"
        />
        <path
          d="M 56 212 L 84 238 M 84 212 L 56 238"
          stroke="#042217"
          strokeWidth="1.25"
          strokeDasharray="2.6 2.1"
        />
        <path
          d="M 56.5 212.5 L 83.5 237.5 M 83.5 212.5 L 56.5 237.5"
          stroke="#26926A"
          strokeWidth="0.55"
          strokeDasharray="2.6 2.1"
          strokeOpacity="0.55"
        />
      </g>

      {/* ══ 5. SWIVEL BARREL & COLLAR ══ */}
      <g>
        {/* Top swivel cap */}
        <rect
          x="62"
          y="277"
          width="16"
          height="6"
          rx="2.5"
          fill={`url(#${metalHorizId})`}
          stroke="#252A28"
          strokeWidth="0.9"
        />
        {/* Swivel neck */}
        <rect
          x="60"
          y="283"
          width="20"
          height="8"
          rx="2.5"
          fill={`url(#${metalHorizId})`}
          stroke="#252A28"
          strokeWidth="0.9"
        />
        <line
          x1="61"
          y1="286.5"
          x2="79"
          y2="286.5"
          stroke="#FFFFFF"
          strokeWidth="0.8"
          strokeOpacity="0.55"
        />
        {/* Recessed swivel ring joint */}
        <rect
          x="63"
          y="291"
          width="14"
          height="4.5"
          rx="1.5"
          fill={`url(#${metalVertId})`}
          stroke="#222725"
          strokeWidth="0.8"
        />
      </g>

      {/* ══ 6. BACK LOCKING SPINE (z-0, sits directly behind the card bridge inside punch hole) ══ */}
      <g>
        <path
          d="M 66.5 322 L 73.5 322 L 73.5 344 C 73.5 346.5, 72 348, 70 348 C 68 348, 66.5 346.5, 66.5 344 Z"
          fill={`url(#${metalBodyId})`}
          stroke="#232826"
          strokeWidth="0.9"
        />
      </g>
    </svg>
  );
}

/**
 * LanyardFrontHook (Layer 3 — z-20, IN FRONT OF PVC ID Card)
 * Unified single-piece cast brushed-chrome lobster clasp housing & curved J-hook arm
 * (viewBox 140x68 spanning strap y=292..360 so the clasp body flows seamlessly into
 * the J-hook with zero seam/cap overlap, seating cleanly inside punch hole cx=70, cy=57.5).
 */
export function LanyardFrontHook({
  width,
  height,
  topPx,
}: {
  width: number;
  height: number;
  topPx: number;
}) {
  const uid = useId().replace(/:/g, '');
  const metalHorizId = `hook-ch-${uid}`;
  const metalVertId = `hook-cv-${uid}`;
  const metalBodyId = `hook-cb-${uid}`;
  const hookMetalId = `hook-arm-${uid}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 140 68"
      fill="none"
      aria-hidden="true"
      style={{
        top: `${topPx}px`,
        width: `${width}px`,
        height: `${height}px`,
        filter: 'drop-shadow(0 2px 3.5px rgba(8, 14, 11, 0.34))',
      }}
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 block overflow-visible"
    >
      <defs>
        <linearGradient id={metalHorizId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#353B39" />
          <stop offset="22%" stopColor="#B8C0BD" />
          <stop offset="44%" stopColor="#F2F5F4" />
          <stop offset="68%" stopColor="#727A77" />
          <stop offset="88%" stopColor="#C8D0CD" />
          <stop offset="100%" stopColor="#2A2F2D" />
        </linearGradient>

        <linearGradient id={metalVertId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DCE2DF" />
          <stop offset="32%" stopColor="#7C8582" />
          <stop offset="62%" stopColor="#F2F5F4" />
          <stop offset="100%" stopColor="#323836" />
        </linearGradient>

        <linearGradient id={metalBodyId} x1="0.1" y1="0" x2="0.95" y2="1">
          <stop offset="0%" stopColor="#E6ECEA" />
          <stop offset="24%" stopColor="#9DA6A3" />
          <stop offset="48%" stopColor="#F4F7F6" />
          <stop offset="72%" stopColor="#666E6B" />
          <stop offset="92%" stopColor="#A8B0AD" />
          <stop offset="100%" stopColor="#383E3C" />
        </linearGradient>

        <linearGradient id={hookMetalId} x1="0.1" y1="0" x2="0.95" y2="1">
          <stop offset="0%" stopColor="#E6ECEA" />
          <stop offset="28%" stopColor="#949D9A" />
          <stop offset="56%" stopColor="#F5F8F7" />
          <stop offset="82%" stopColor="#5D6663" />
          <stop offset="100%" stopColor="#2F3533" />
        </linearGradient>
      </defs>

      {/* Thumb-release trigger lever cleanly above card top edge (y=35) */}
      <path
        d="M 78.5 18 L 89.5 19.5 C 92.5 20.2, 92.8 24.4, 89.5 25.2 L 78.5 26 Z"
        fill={`url(#${metalVertId})`}
        stroke="#252A28"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />

      {/* Curved J-hook arm emerging seamlessly from beneath the clasp housing contour (drawn first so housing shoulder blends over its root with zero round-cap artifact!) */}
      <path
        d="M 63.5 26 C 58.2 35.5, 59.4 51.2, 67.6 55.8 C 71.8 58.0, 75.8 55.6, 76.4 51.4"
        fill="none"
        stroke="#222725"
        strokeWidth="6.4"
        strokeLinecap="round"
      />
      <path
        d="M 63.5 26 C 58.2 35.5, 59.4 51.2, 67.6 55.8 C 71.8 58.0, 75.8 55.6, 76.4 51.4"
        fill="none"
        stroke={`url(#${hookMetalId})`}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      {/* Continuous clean chrome specular highlight along the J-hook */}
      <path
        d="M 62.6 29.5 C 58.8 38.5, 60.4 50.2, 67.8 54.4 C 71.4 56.2, 74.6 54.6, 75.3 51.7"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="0.95"
        strokeOpacity="0.8"
        strokeLinecap="round"
      />

      {/* Main sculpted lobster-clasp housing sitting seamlessly over the J-hook root & flush above card edge */}
      <path
        d="M 62.5 3 L 77.5 3 L 82 26 C 82.6 30.8, 79.8 34.4, 75.2 34.8 L 66.2 34.8 C 63.2 34.6, 61.6 32.8, 60.4 29.6 L 59.5 24.5 C 58.6 20.5, 59 17.5, 60 13.5 Z"
        fill={`url(#${metalBodyId})`}
        stroke="#232826"
        strokeWidth="1.0"
        strokeLinejoin="round"
      />
      {/* Smooth metallic fillet bridging the clasp left cheek directly into the hook arm (zero seam) */}
      <path
        d="M 60.5 25.5 C 60.8 29.5, 62.5 33.2, 65.8 33.6 L 63.2 34.8 C 60.6 33.6, 59.4 30.2, 59.8 26.2 Z"
        fill={`url(#${metalBodyId})`}
      />
      {/* Inner clasp highlight bevel */}
      <path
        d="M 64.5 5 L 75 5 L 79 25.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      {/* Machined center pivot rivet */}
      <circle
        cx="70"
        cy="21"
        r="3.9"
        fill="#4A524F"
        stroke="#1E2321"
        strokeWidth="0.9"
      />
      <circle
        cx="70"
        cy="21"
        r="2.2"
        fill={`url(#${metalHorizId})`}
        stroke="#EBF0EE"
        strokeWidth="0.6"
      />
    </svg>
  );
}
