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

      {/* ══ 3. FOLDED NECK CUFF & REINFORCED X-BOX STITCHING ══ */}
      <g>
        <rect
          x="50"
          y="204"
          width="40"
          height="56"
          rx="2.5"
          fill={`url(#${weaveFrontId})`}
        />
        <rect
          x="50"
          y="204"
          width="40"
          height="56"
          rx="2.5"
          fill={`url(#${shadowClipId})`}
        />
        {/* Bottom crease darkening where fabric wraps around D-ring */}
        <rect
          x="50"
          y="246"
          width="40"
          height="14"
          rx="2"
          fill="#031A11"
          fillOpacity="0.42"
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

      {/* ══ 4. BRUSHED CHROME D-RING LOOP ══ */}
      <g>
        <path
          d="M 48 256 C 42 260, 44 282, 70 284 C 96 282, 98 260, 92 256"
          fill="none"
          stroke="#1D2220"
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        <path
          d="M 48 256 C 42 260, 44 282, 70 284 C 96 282, 98 260, 92 256"
          fill="none"
          stroke={`url(#${metalHorizId})`}
          strokeWidth="5.4"
          strokeLinecap="round"
        />
        {/* Crisp upper specular rim on D-ring */}
        <path
          d="M 49 258 C 46 266, 51 278, 70 281.5 C 89 278, 94 266, 91 258"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeOpacity="0.65"
          strokeLinecap="round"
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

      {/* ══ 6. SCULPTED LOBSTER CLASP HOUSING & BACK SPINE ══ */}
      <g>
        {/* Thumb-release trigger lever on right side */}
        <path
          d="M 79 316 L 91 318 C 94 318.8, 94.5 323.2, 91 324.2 L 79 325 Z"
          fill={`url(#${metalVertId})`}
          stroke="#252A28"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        {/* Main sculpted clasp body */}
        <path
          d="M 62 295 L 78 295 L 84 323 C 85 329, 83 334, 79 338 L 76 341 L 76 352 C 76 356, 73 358, 70 358 C 67 358, 64 356, 64 352 L 64 338 L 57 325 C 56 322, 57 318, 58 314 Z"
          fill={`url(#${metalBodyId})`}
          stroke="#232826"
          strokeWidth="1.05"
          strokeLinejoin="round"
        />
        {/* Inner clasp highlight bevel */}
        <path
          d="M 64 297 L 75 297 L 80 322"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeOpacity="0.6"
          strokeLinecap="round"
        />
        {/* Machined center pivot rivet */}
        <circle
          cx="70"
          cy="315"
          r="4.2"
          fill="#4A524F"
          stroke="#1E2321"
          strokeWidth="0.9"
        />
        <circle
          cx="70"
          cy="315"
          r="2.4"
          fill={`url(#${metalHorizId})`}
          stroke="#EBF0EE"
          strokeWidth="0.6"
        />
      </g>
    </svg>
  );
}

/**
 * LanyardFrontHook (Layer 3 — z-20, IN FRONT OF PVC ID Card)
 * Only the curved front metallic hook arm that loops over the card's top bridge
 * and enters cleanly into the recessed circular punch hole.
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
  const hookMetalId = `hook-metal-${uid}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 140 44"
      fill="none"
      aria-hidden="true"
      style={{
        top: `${topPx}px`,
        width: `${width}px`,
        height: `${height}px`,
        filter: 'drop-shadow(0 2px 3px rgba(10, 14, 12, 0.34))',
      }}
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 block overflow-visible"
    >
      <defs>
        <linearGradient id={hookMetalId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DCE2DF" />
          <stop offset="28%" stopColor="#7C8582" />
          <stop offset="56%" stopColor="#F4F7F6" />
          <stop offset="82%" stopColor="#565E5B" />
          <stop offset="100%" stopColor="#2B302E" />
        </linearGradient>
      </defs>

      {/* Curved metallic J-hook arm sweeping into the circular punch hole */}
      <path
        d="M 58 2 C 52 14, 54 31, 65 36 C 72 39, 80 36.5, 83 31"
        fill="none"
        stroke="#222725"
        strokeWidth="7.4"
        strokeLinecap="round"
      />
      <path
        d="M 58 2 C 52 14, 54 31, 65 36 C 72 39, 80 36.5, 83 31"
        fill="none"
        stroke={`url(#${hookMetalId})`}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      {/* Bright chrome specular ridge */}
      <path
        d="M 57.5 4 C 53 15, 55.5 29.5, 65.5 34.5 C 71.5 37.2, 78 35.5, 81.2 31.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.05"
        strokeOpacity="0.72"
        strokeLinecap="round"
      />
      {/* Subtle spring-gate seam detail on left curve */}
      <line
        x1="52.5"
        y1="14"
        x2="58.5"
        y2="16.5"
        stroke="#1C211F"
        strokeWidth="1.2"
      />
    </svg>
  );
}
