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

        {/* High-contrast mirror liquid-chrome metallic gradients (matching real cast zinc/chrome hardware) */}
        <linearGradient id={metalHorizId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#262C2A" />
          <stop offset="12%" stopColor="#C8D0CE" />
          <stop offset="26%" stopColor="#FFFFFF" />
          <stop offset="42%" stopColor="#89928F" />
          <stop offset="56%" stopColor="#EEF3F1" />
          <stop offset="72%" stopColor="#FFFFFF" />
          <stop offset="86%" stopColor="#6C7572" />
          <stop offset="100%" stopColor="#212624" />
        </linearGradient>

        <linearGradient id={metalVertId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5F8F7" />
          <stop offset="24%" stopColor="#9DA6A3" />
          <stop offset="52%" stopColor="#FFFFFF" />
          <stop offset="78%" stopColor="#5D6663" />
          <stop offset="100%" stopColor="#222826" />
        </linearGradient>

        <linearGradient id={metalBodyId} x1="0.08" y1="0" x2="0.92" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="22%" stopColor="#DFE5E3" />
          <stop offset="46%" stopColor="#FAFDFC" />
          <stop offset="70%" stopColor="#A5AEAB" />
          <stop offset="88%" stopColor="#E6ECEA" />
          <stop offset="100%" stopColor="#464E4B" />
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

      {/* ══ 3. POLISHED LIQUID-CHROME D-RING (straight top bar tucked cleanly inside folded fabric cuff) ══ */}
      <g>
        {/* Outer cast dark contour */}
        <path
          d="M 48.5 256 L 91.5 256 C 95.5 256, 97.5 260.5, 95 268.5 C 91.8 277.8, 82.5 283.5, 70 284 C 57.5 283.5, 48.2 277.8, 45 268.5 C 42.5 260.5, 44.5 256, 48.5 256 Z"
          fill="none"
          stroke="#202624"
          strokeWidth="7.4"
          strokeLinejoin="round"
        />
        {/* Primary mirror chrome tube */}
        <path
          d="M 48.5 256 L 91.5 256 C 95.5 256, 97.5 260.5, 95 268.5 C 91.8 277.8, 82.5 283.5, 70 284 C 57.5 283.5, 48.2 277.8, 45 268.5 C 42.5 260.5, 44.5 256, 48.5 256 Z"
          fill="none"
          stroke={`url(#${metalHorizId})`}
          strokeWidth="5.4"
          strokeLinejoin="round"
        />
        {/* Inner dark metallic bevel reflection (signature look of real polished chrome D-ring) */}
        <path
          d="M 47.2 263 C 46.2 271.5, 54.5 280.5, 70 282 C 85.5 280.5, 93.8 271.5, 92.8 263"
          fill="none"
          stroke="#2B3230"
          strokeWidth="1.6"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
        {/* Razor-bright specular highlight along chrome outer rim */}
        <path
          d="M 46.2 261.5 C 45.2 271, 54 281.2, 70 283 C 86 281.2, 94.8 271, 93.8 261.5"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.15"
          strokeOpacity="0.92"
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

      {/* ══ 5. COMPACT SINGLE POLISHED SWIVEL COLLAR (matching real cast swivel boss) ══ */}
      <g>
        <rect
          x="61.5"
          y="279.5"
          width="17"
          height="9.5"
          rx="3"
          fill={`url(#${metalHorizId})`}
          stroke="#242A28"
          strokeWidth="0.95"
        />
        {/* Clean vertical specular shine on swivel cylinder */}
        <rect
          x="65"
          y="280.6"
          width="3.2"
          height="7.3"
          rx="1"
          fill="#FFFFFF"
          fillOpacity="0.82"
        />
        {/* Dark precision swivel seam line at base of collar */}
        <line
          x1="63"
          y1="289"
          x2="77"
          y2="289"
          stroke="#191E1C"
          strokeWidth="1.15"
        />
      </g>

      {/* ══ 6. BACK RIGHT ARC OF CLOSED CLASP RING (z-0, threads BEHIND the card bridge into punch hole) ══ */}
      <g>
        <path
          d="M 76 320 C 81 329, 80.5 342, 73 347.5"
          fill="none"
          stroke="#202624"
          strokeWidth="6.0"
          strokeLinecap="round"
        />
        <path
          d="M 76 320 C 81 329, 80.5 342, 73 347.5"
          fill="none"
          stroke={`url(#${metalBodyId})`}
          strokeWidth="4.0"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * LanyardFrontHook (Layer 3 — z-20, IN FRONT OF PVC ID Card)
 * Realistic cast mirror-chrome tapered swivel lobster clasp matching the real
 * hardware silhouette (narrow swivel neck -> flat-polished widening body with
 * left 3D chamfer wall & teardrop thumb trigger -> seamless curved chrome
 * lobster ring threading cleanly into punch hole cx=70, cy=65.5, r=10.5).
 * Spans strap y=284..360 (viewBox 140x76).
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
  const chromeFaceId = `clasp-face-${uid}`;
  const chromeSideId = `clasp-side-${uid}`;
  const chromeTabId = `clasp-tab-${uid}`;
  const chromeHookId = `clasp-hook-${uid}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 140 76"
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
        {/* Flat-polished high-gloss front chrome face */}
        <linearGradient id={chromeFaceId} x1="0.05" y1="0" x2="0.95" y2="0.9">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="18%" stopColor="#E4EAE8" />
          <stop offset="44%" stopColor="#F8FBFA" />
          <stop offset="68%" stopColor="#C9D1CE" />
          <stop offset="86%" stopColor="#F2F6F4" />
          <stop offset="100%" stopColor="#7C8582" />
        </linearGradient>

        {/* Sculpted 3D cast left side-wall bevel */}
        <linearGradient id={chromeSideId} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0%" stopColor="#4F5855" />
          <stop offset="35%" stopColor="#BCC4C1" />
          <stop offset="68%" stopColor="#68726F" />
          <stop offset="100%" stopColor="#2C3230" />
        </linearGradient>

        {/* Rounded teardrop thumb-release trigger */}
        <linearGradient id={chromeTabId} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#DDE3E1" />
          <stop offset="85%" stopColor="#8A9390" />
          <stop offset="100%" stopColor="#3B4240" />
        </linearGradient>

        {/* Liquid-chrome curved hook ring */}
        <linearGradient id={chromeHookId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="26%" stopColor="#B8C1BE" />
          <stop offset="52%" stopColor="#FAFCFB" />
          <stop offset="78%" stopColor="#67706D" />
          <stop offset="100%" stopColor="#262C2A" />
        </linearGradient>
      </defs>

      {/* ── 1. ROUNDED TEARDROP THUMB-TRIGGER PADDLE (right side, cleanly above card edge y=43) ── */}
      <path
        d="M 79.5 27.5 C 84.8 27.8, 88.8 31.2, 88.2 35.2 C 87.6 38.4, 83.6 39.8, 79 39.5 Z"
        fill={`url(#${chromeTabId})`}
        stroke="#2B3230"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <path
        d="M 81 29.2 C 84.8 29.8, 87 32.2, 86.6 34.8"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.0"
        strokeOpacity="0.85"
        strokeLinecap="round"
      />

      {/* ── 2. SEAMLESS FRONT CURVED LIQUID-CHROME HOOK ARCH (threads over card bridge y=43..55 into punch hole center y=65.5) ── */}
      <path
        d="M 61.5 36.5 C 57.6 45.5, 58.6 59.5, 67.6 64.2 C 72.2 66.4, 76.2 63.8, 76.8 59.2"
        fill="none"
        stroke="#202624"
        strokeWidth="6.4"
        strokeLinecap="round"
      />
      <path
        d="M 61.5 36.5 C 57.6 45.5, 58.6 59.5, 67.6 64.2 C 72.2 66.4, 76.2 63.8, 76.8 59.2"
        fill="none"
        stroke={`url(#${chromeHookId})`}
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      {/* Crisp inner dark reflection line along curved chrome ring */}
      <path
        d="M 62.6 41 C 60.2 48.5, 61.4 58.2, 68.2 62.2 C 71.5 64, 74.5 62.5, 75.2 59.6"
        fill="none"
        stroke="#2B3230"
        strokeWidth="0.9"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
      {/* Razor-bright specular highlight along outer curve of chrome ring */}
      <path
        d="M 60.6 39 C 58.0 47.2, 59.6 58.4, 67.8 62.8 C 71.4 64.6, 74.8 63.0, 75.6 59.8"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.1"
        strokeOpacity="0.92"
        strokeLinecap="round"
      />

      {/* ── 3. CAST 3D LEFT SIDE WALL & SPRING SLOT GROOVE (matches real lobster clasp side profile) ── */}
      <path
        d="M 63.2 5.2 L 66.4 5.2 L 61.5 37.5 L 58.2 35.8 C 57.6 34.5, 57.6 32.5, 58.0 30.2 Z"
        fill={`url(#${chromeSideId})`}
        stroke="#252B29"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Dark recessed spring-trigger slot along left cast wall */}
      <path
        d="M 61.6 13.5 L 59.5 27.5"
        stroke="#171C1A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* ── 4. SMOOTH FLAT-POLISHED TAPERED FRONT CHROME BODY (narrow swivel neck -> wider sculpted base) ── */}
      <path
        d="M 65.5 5.2 L 76.8 5.2 C 78.6 14.5, 81.2 26.5, 81.8 34.2 C 82.2 38.8, 79.4 42.2, 74.8 42.6 L 65.6 42.6 C 62.6 42.4, 60.8 40.2, 60.8 36.8 C 61.5 27.5, 63.6 15.0, 65.5 5.2 Z"
        fill={`url(#${chromeFaceId})`}
        stroke="#272D2B"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />

      {/* Smooth metallic shoulder fillet seamlessly blending body left cheek into front hook arm */}
      <path
        d="M 61.2 35.2 C 61.4 39.0, 63.0 41.6, 66.2 42.0 L 63.0 42.6 C 60.4 41.5, 59.4 38.4, 60.0 35.0 Z"
        fill={`url(#${chromeFaceId})`}
      />

      {/* Crisp vertical liquid-chrome edge specular highlights on flat front face */}
      <path
        d="M 66.8 6.8 L 62.8 35.8"
        stroke="#FFFFFF"
        strokeWidth="1.15"
        strokeOpacity="0.9"
        strokeLinecap="round"
      />
      <path
        d="M 75.5 6.8 C 77.2 15.8, 79.6 27.0, 80.1 34.2"
        stroke="#FFFFFF"
        strokeWidth="1.05"
        strokeOpacity="0.78"
        strokeLinecap="round"
      />
      {/* Subtle bottom studio reflection band */}
      <path
        d="M 64.5 40.4 L 76.2 40.4"
        stroke="#6B7471"
        strokeWidth="0.9"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
    </svg>
  );
}
