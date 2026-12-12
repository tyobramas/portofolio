import type { RefObject } from 'react';
import { ISO_CONFIG, type LayerId } from './geometryConfig';
import {
  buildIsoCubeFaces,
  buildIsoFrontArcPath,
  buildIsoPlateSkirtPath,
  buildIsoRoundedRectPath,
  fmt,
  getIsoCircleRadii,
  project,
} from './projection';

/* ── 1. Isometric Floating Plate ─────────────────────────────────────────── */

interface IsometricPlateProps {
  z: number;
  hovered?: boolean;
}

export function IsometricPlate({ z, hovered = false }: IsometricPlateProps) {
  const { width, depth, cornerRadius, thickness } = ISO_CONFIG.plate;
  const hx = width / 2;
  const hy = depth / 2;

  const topPath = buildIsoRoundedRectPath(-hx, -hy, hx, hy, z, cornerRadius);
  const innerPath = buildIsoRoundedRectPath(-hx + 4, -hy + 4, hx - 4, hy - 4, z, cornerRadius - 3);
  const skirtPath = buildIsoPlateSkirtPath(width, depth, z, thickness, cornerRadius);

  return (
    <g>
      {/* Subtle 3D thickness rim underneath plate */}
      <path
        d={skirtPath}
        fill={ISO_CONFIG.colors.plateSideFill}
        stroke={ISO_CONFIG.colors.lineSoft}
        strokeWidth={ISO_CONFIG.strokes.plateSubEdge}
        strokeLinejoin="round"
      />
      {/* Main translucent emerald architectural surface */}
      <path
        d={topPath}
        fill={hovered ? ISO_CONFIG.colors.plateFillHover : ISO_CONFIG.colors.plateFill}
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={hovered ? ISO_CONFIG.strokes.plateOutline + 0.35 : ISO_CONFIG.strokes.plateOutline}
        strokeOpacity={hovered ? 0.96 : 0.78}
        strokeLinejoin="round"
        style={{ transition: 'fill 220ms ease, stroke-opacity 220ms ease' }}
      />
      {/* Inner precision drafting bevel */}
      <path
        d={innerPath}
        fill="none"
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={0.5}
        strokeOpacity={hovered ? 0.32 : 0.16}
      />
    </g>
  );
}

/* ── 2. Isometric 3D Service Cube (with Smooth Orange Illumination Overlay) ─ */

interface IsometricCubeProps {
  cx: number;
  cy: number;
  z: number;
  size: number;
  height: number;
  label?: string;
  interactive?: boolean;
  hovered?: boolean;
  onEnter?: () => void;
  onLeave?: () => void;
  onTap?: () => void;
  liftGroupRef?: RefObject<SVGGElement>;
  orangeOverlayRef?: RefObject<SVGGElement>;
  rackLines?: boolean;
}

export function IsometricCube({
  cx,
  cy,
  z,
  size,
  height,
  label,
  interactive = false,
  hovered = false,
  onEnter,
  onLeave,
  onTap,
  liftGroupRef,
  orangeOverlayRef,
  rackLines = false,
}: IsometricCubeProps) {
  const faces = buildIsoCubeFaces(cx, cy, z, size, height);

  // Optional tiny server rack lines on the front-left face of Data server units
  const h = size / 2;
  const rackPaths: string[] = [];
  if (rackLines) {
    for (const frac of [0.32, 0.58]) {
      const rz = z + height * frac;
      const p1 = project(cx - h + 3, cy + h, rz);
      const p2 = project(cx + h - 3, cy + h, rz);
      rackPaths.push(`M ${fmt(p1.x)} ${fmt(p1.y)} L ${fmt(p2.x)} ${fmt(p2.y)}`);
    }
  }

  return (
    <g
      ref={liftGroupRef}
      className={interactive ? 'cursor-pointer' : undefined}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onClick={onTap}
      role={interactive ? 'button' : undefined}
      aria-label={interactive && label ? `${label} service node` : undefined}
      style={{
        transform: hovered ? 'translateY(-5.5px)' : undefined,
        transition: liftGroupRef ? undefined : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Resting Wireframe Isometric Cube */}
      <path
        d={faces.leftFace}
        fill={ISO_CONFIG.colors.cubeLeft}
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={ISO_CONFIG.strokes.wireframe}
        strokeOpacity={0.86}
        strokeLinejoin="round"
      />
      <path
        d={faces.rightFace}
        fill={ISO_CONFIG.colors.cubeRight}
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={ISO_CONFIG.strokes.wireframe}
        strokeOpacity={0.86}
        strokeLinejoin="round"
      />
      <path
        d={faces.topFace}
        fill={ISO_CONFIG.colors.cubeTop}
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={ISO_CONFIG.strokes.wireframe}
        strokeOpacity={0.94}
        strokeLinejoin="round"
      />

      {rackPaths.map((d, i) => (
        <path
          key={i}
          d={d}
          stroke={ISO_CONFIG.colors.line}
          strokeWidth={0.7}
          strokeOpacity={0.55}
          strokeLinecap="round"
        />
      ))}

      {/* Smooth Orange Active Illumination Layer (driven by timeline ref OR hover) */}
      <g
        ref={orangeOverlayRef}
        style={{
          opacity: orangeOverlayRef ? 0 : hovered ? 1 : 0,
          transition: orangeOverlayRef ? undefined : 'opacity 220ms ease',
          pointerEvents: 'none',
        }}
      >
        <path
          d={faces.leftFace}
          fill={ISO_CONFIG.colors.orangeLeft}
          stroke={ISO_CONFIG.colors.orangeStroke}
          strokeWidth={1.05}
          strokeLinejoin="round"
        />
        <path
          d={faces.rightFace}
          fill={ISO_CONFIG.colors.orangeRight}
          stroke={ISO_CONFIG.colors.orangeStroke}
          strokeWidth={1.05}
          strokeLinejoin="round"
        />
        <path
          d={faces.topFace}
          fill={ISO_CONFIG.colors.orangeTop}
          stroke={ISO_CONFIG.colors.orangeStroke}
          strokeWidth={1.1}
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

/* ── 3. Isometric 3-Segment Cylindrical Database ─────────────────────────── */

interface IsometricCylinderProps {
  cx: number;
  cy: number;
  z: number;
  radius: number;
  height: number;
  highlightRef: RefObject<SVGGElement>;
  scanArcRef: RefObject<SVGPathElement>;
  ledRefs: [RefObject<SVGCircleElement>, RefObject<SVGCircleElement>, RefObject<SVGCircleElement>];
}

export function IsometricCylinder({
  cx,
  cy,
  z,
  radius,
  height,
  highlightRef,
  scanArcRef,
  ledRefs,
}: IsometricCylinderProps) {
  const { rx, ry } = getIsoCircleRadii(radius);
  const botCenter = project(cx, cy, z);
  const topCenter = project(cx, cy, z + height);

  const leftX = botCenter.x - rx;
  const rightX = botCenter.x + rx;

  // Solid cylinder wall silhouette path
  const bodyPath = [
    `M ${fmt(leftX)} ${fmt(topCenter.y)}`,
    `L ${fmt(leftX)} ${fmt(botCenter.y)}`,
    `A ${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(rightX)} ${fmt(botCenter.y)}`,
    `L ${fmt(rightX)} ${fmt(topCenter.y)}`,
    `A ${fmt(rx)} ${fmt(ry)} 0 0 1 ${fmt(leftX)} ${fmt(topCenter.y)}`,
    'Z',
  ].join(' ');

  const seg1Arc = buildIsoFrontArcPath(cx, cy, z + height * 0.66, radius);
  const seg2Arc = buildIsoFrontArcPath(cx, cy, z + height * 0.33, radius);
  const botArc = buildIsoFrontArcPath(cx, cy, z, radius);

  // Subtle status LEDs positioned on the curved front-left wall of each storage segment
  const ledFractions = [0.81, 0.49, 0.17];
  const ledPositions = ledFractions.map((f) => ({
    x: botCenter.x - rx * 0.44,
    y: botCenter.y - height * f + ry * 0.72,
  }));

  return (
    <g>
      {/* Dimensional Cylinder Body */}
      <path
        d={bodyPath}
        fill={ISO_CONFIG.colors.dbBody}
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={ISO_CONFIG.strokes.wireframe + 0.15}
        strokeOpacity={0.92}
        strokeLinejoin="round"
      />

      {/* Subtle right-side shading band for convincing cylindrical curvature */}
      <path
        d={[
          `M ${fmt(botCenter.x + rx * 0.18)} ${fmt(topCenter.y + ry * 0.96)}`,
          `L ${fmt(botCenter.x + rx * 0.18)} ${fmt(botCenter.y + ry * 0.96)}`,
          `A ${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(rightX)} ${fmt(botCenter.y)}`,
          `L ${fmt(rightX)} ${fmt(topCenter.y)}`,
          `A ${fmt(rx)} ${fmt(ry)} 0 0 1 ${fmt(botCenter.x + rx * 0.18)} ${fmt(topCenter.y + ry * 0.96)}`,
          'Z',
        ].join(' ')}
        fill="rgba(2, 30, 19, 0.36)"
      />

      {/* 3 Elliptical Storage Segment Dividers */}
      <path
        d={seg1Arc}
        fill="none"
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={ISO_CONFIG.strokes.wireframe}
        strokeOpacity={0.84}
      />
      <path
        d={seg2Arc}
        fill="none"
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={ISO_CONFIG.strokes.wireframe}
        strokeOpacity={0.84}
      />
      <path
        d={botArc}
        fill="none"
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={ISO_CONFIG.strokes.wireframe}
        strokeOpacity={0.9}
      />

      {/* Top Elliptical Cap */}
      <ellipse
        cx={topCenter.x}
        cy={topCenter.y}
        rx={rx}
        ry={ry}
        fill={ISO_CONFIG.colors.dbTop}
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={ISO_CONFIG.strokes.wireframe + 0.15}
        strokeOpacity={0.95}
      />
      {/* Inner Concentric Cap Ring */}
      <ellipse
        cx={topCenter.x}
        cy={topCenter.y}
        rx={rx * 0.68}
        ry={ry * 0.68}
        fill="none"
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={0.65}
        strokeOpacity={0.38}
      />

      {/* Phase-4 Database Active Highlight Overlay */}
      <g ref={highlightRef} style={{ opacity: 0, pointerEvents: 'none' }}>
        <ellipse
          cx={topCenter.x}
          cy={topCenter.y}
          rx={rx}
          ry={ry}
          fill="rgba(255, 129, 45, 0.16)"
          stroke="#FFF5E6"
          strokeWidth={1.35}
        />
        <ellipse
          cx={topCenter.x}
          cy={topCenter.y}
          rx={rx * 0.36}
          ry={ry * 0.36}
          fill="rgba(255, 129, 45, 0.28)"
          stroke="#FF812D"
          strokeWidth={0.95}
        />
      </g>

      {/* Animated Segment Scan Line (sweeps around middle storage band in Phase 4) */}
      <path
        ref={scanArcRef}
        d={seg1Arc}
        fill="none"
        stroke={ISO_CONFIG.colors.orangeLeft}
        strokeWidth={1.85}
        strokeLinecap="round"
        strokeDasharray="34 220"
        strokeDashoffset="34"
        style={{ opacity: 0, pointerEvents: 'none' }}
      />

      {/* Sequential Segment Status Indicator Lights */}
      {ledPositions.map((pos, idx) => (
        <g key={idx}>
          <circle
            cx={pos.x}
            cy={pos.y}
            r={2.1}
            fill="rgba(232, 229, 213, 0.28)"
            stroke={ISO_CONFIG.colors.line}
            strokeWidth={0.6}
            strokeOpacity={0.55}
          />
          <circle
            ref={ledRefs[idx]}
            cx={pos.x}
            cy={pos.y}
            r={2.35}
            fill={ISO_CONFIG.colors.orangeLeft}
            style={{ opacity: 0 }}
          />
        </g>
      ))}
    </g>
  );
}

/* ── 4. Small Isometric Connection Node ──────────────────────────────────── */

interface IsometricNodeProps {
  x: number;
  y: number;
  z: number;
  r?: number;
  filled?: boolean;
}

export function IsometricNode({
  x,
  y,
  z,
  r = ISO_CONFIG.nodes.junctionRadius,
  filled = false,
}: IsometricNodeProps) {
  const pt = project(x, y, z);
  return (
    <circle
      cx={pt.x}
      cy={pt.y}
      r={r}
      fill={filled ? ISO_CONFIG.colors.line : '#063D2B'}
      stroke={ISO_CONFIG.colors.line}
      strokeWidth={1}
      strokeOpacity={0.92}
    />
  );
}

/* ── 5. Right-Side Technical Layer Label with Anchor & Leader Line ───────── */

interface LayerLabelProps {
  layerId: LayerId;
  hovered?: boolean;
}

export function LayerLabel({ layerId, hovered = false }: LayerLabelProps) {
  const layer = ISO_CONFIG.layers[layerId];
  const anchor = project(layer.labelAnchor.x, layer.labelAnchor.y, layer.z);
  const endX = anchor.x + layer.labelOffset.dx;
  const endY = anchor.y + layer.labelOffset.dy;

  return (
    <g>
      <line
        x1={anchor.x}
        y1={anchor.y}
        x2={endX}
        y2={endY}
        stroke={ISO_CONFIG.colors.line}
        strokeWidth={hovered ? 1.25 : 0.9}
        strokeOpacity={hovered ? 0.98 : 0.65}
        style={{ transition: 'stroke-opacity 200ms ease' }}
      />
      <circle
        cx={anchor.x}
        cy={anchor.y}
        r={hovered ? 3.5 : ISO_CONFIG.nodes.anchorRadius}
        fill={hovered ? ISO_CONFIG.colors.orangeLeft : ISO_CONFIG.colors.line}
        style={{ transition: 'fill 200ms ease' }}
      />
      <text
        x={endX + 7}
        y={endY + 4.5}
        fill={hovered ? '#FFFFFF' : ISO_CONFIG.colors.labelText}
        style={{
          fontFamily: 'var(--hero-font-sans)',
          fontSize: '15.5px',
          fontWeight: hovered ? 600 : 500,
          letterSpacing: '-0.01em',
          transition: 'fill 200ms ease',
        }}
      >
        {layer.label}
      </text>
    </g>
  );
}
