import { ISO_CONFIG, type Point2D } from './geometryConfig';

const COS_A = Math.cos(ISO_CONFIG.projection.angleRad);
const SIN_A = Math.sin(ISO_CONFIG.projection.angleRad);

/**
 * Core Isometric 3D -> 2D Mathematical Projection
 * All plates, UI wireframes, cubes, database cylinders, nodes, and connectors
 * derive their coordinates exclusively through this function.
 */
export function project(x: number, y: number, z: number): Point2D {
  const { originX, originY, scale, verticalScale } = ISO_CONFIG.projection;
  return {
    x: originX + (x - y) * COS_A * scale,
    y: originY + (x + y) * SIN_A * scale - z * verticalScale,
  };
}

export function fmt(n: number): string {
  return n.toFixed(2);
}

/** Convert an array of 3D points on an isometric plane into an SVG path string */
export function buildIsoPolylinePath(
  points: Array<[number, number]>,
  z: number,
  closed = false
): string {
  if (points.length === 0) return '';
  const projected = points.map(([x, y]) => project(x, y, z));
  let d = `M ${fmt(projected[0].x)} ${fmt(projected[0].y)}`;
  for (let i = 1; i < projected.length; i++) {
    d += ` L ${fmt(projected[i].x)} ${fmt(projected[i].y)}`;
  }
  if (closed) d += ' Z';
  return d;
}

/** Build an isometric rectangle on plane z with bounds [x1..x2], [y1..y2] */
export function buildIsoRectPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  z: number
): string {
  return buildIsoPolylinePath(
    [
      [x1, y1],
      [x2, y1],
      [x2, y2],
      [x1, y2],
    ],
    z,
    true
  );
}

/**
 * Build a true rounded isometric rectangle path on plane z using
 * quadratic Bezier corners derived from the isometric projection.
 */
export function buildIsoRoundedRectPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  z: number,
  radius: number
): string {
  const r = Math.min(radius, (x2 - x1) / 2, (y2 - y1) / 2);
  const p = (x: number, y: number) => project(x, y, z);

  const p0 = p(x1 + r, y1);
  const p1 = p(x2 - r, y1);
  const c1 = p(x2, y1);
  const p2 = p(x2, y1 + r);
  const p3 = p(x2, y2 - r);
  const c2 = p(x2, y2);
  const p4 = p(x2 - r, y2);
  const p5 = p(x1 + r, y2);
  const c3 = p(x1, y2);
  const p6 = p(x1, y2 - r);
  const p7 = p(x1, y1 + r);
  const c4 = p(x1, y1);

  return [
    `M ${fmt(p0.x)} ${fmt(p0.y)}`,
    `L ${fmt(p1.x)} ${fmt(p1.y)}`,
    `Q ${fmt(c1.x)} ${fmt(c1.y)} ${fmt(p2.x)} ${fmt(p2.y)}`,
    `L ${fmt(p3.x)} ${fmt(p3.y)}`,
    `Q ${fmt(c2.x)} ${fmt(c2.y)} ${fmt(p4.x)} ${fmt(p4.y)}`,
    `L ${fmt(p5.x)} ${fmt(p5.y)}`,
    `Q ${fmt(c3.x)} ${fmt(c3.y)} ${fmt(p6.x)} ${fmt(p6.y)}`,
    `L ${fmt(p7.x)} ${fmt(p7.y)}`,
    `Q ${fmt(c4.x)} ${fmt(c4.y)} ${fmt(p0.x)} ${fmt(p0.y)}`,
    'Z',
  ].join(' ');
}

/** Build the visible front-bottom rim thickness skirt of a rounded isometric plate */
export function buildIsoPlateSkirtPath(
  width: number,
  depth: number,
  z: number,
  thickness: number,
  radius: number
): string {
  const hx = width / 2;
  const hy = depth / 2;
  const r = Math.min(radius, hx, hy);
  const top = (x: number, y: number) => project(x, y, z);
  const bot = (x: number, y: number) => project(x, y, z - thickness);

  // Sweep from left corner (-hx, +hy-r) around front (+hx, +hy) to right corner (+hx, -hy+r)
  const tl = top(-hx, hy - r);
  const tcL = top(-hx, hy);
  const tfl = top(-hx + r, hy);
  const tfr = top(hx - r, hy);
  const tcF = top(hx, hy);
  const tr = top(hx, hy - r);
  const trBack = top(hx, -hy + r);

  const brBack = bot(hx, -hy + r);
  const br = bot(hx, hy - r);
  const bcF = bot(hx, hy);
  const bfr = bot(hx - r, hy);
  const bfl = bot(-hx + r, hy);
  const bcL = bot(-hx, hy);
  const bl = bot(-hx, hy - r);

  return [
    `M ${fmt(tl.x)} ${fmt(tl.y)}`,
    `Q ${fmt(tcL.x)} ${fmt(tcL.y)} ${fmt(tfl.x)} ${fmt(tfl.y)}`,
    `L ${fmt(tfr.x)} ${fmt(tfr.y)}`,
    `Q ${fmt(tcF.x)} ${fmt(tcF.y)} ${fmt(tr.x)} ${fmt(tr.y)}`,
    `L ${fmt(trBack.x)} ${fmt(trBack.y)}`,
    `L ${fmt(brBack.x)} ${fmt(brBack.y)}`,
    `L ${fmt(br.x)} ${fmt(br.y)}`,
    `Q ${fmt(bcF.x)} ${fmt(bcF.y)} ${fmt(bfr.x)} ${fmt(bfr.y)}`,
    `L ${fmt(bfl.x)} ${fmt(bfl.y)}`,
    `Q ${fmt(bcL.x)} ${fmt(bcL.y)} ${fmt(bl.x)} ${fmt(bl.y)}`,
    'Z',
  ].join(' ');
}

export interface IsoCubeGeometry {
  topFace: string;
  leftFace: string;
  rightFace: string;
  topCenter: Point2D;
}

/**
 * Build exact 3-face isometric cube paths centered at (cx, cy) sitting on plane z
 */
export function buildIsoCubeFaces(
  cx: number,
  cy: number,
  z: number,
  size: number,
  height: number
): IsoCubeGeometry {
  const h = size / 2;
  const x1 = cx - h;
  const x2 = cx + h;
  const y1 = cy - h;
  const y2 = cy + h;
  const zTop = z + height;

  const tBack = project(x1, y1, zTop);
  const tRight = project(x2, y1, zTop);
  const tFront = project(x2, y2, zTop);
  const tLeft = project(x1, y2, zTop);

  const bRight = project(x2, y1, z);
  const bFront = project(x2, y2, z);
  const bLeft = project(x1, y2, z);

  const poly = (pts: Point2D[]) =>
    `M ${pts.map((pt) => `${fmt(pt.x)} ${fmt(pt.y)}`).join(' L ')} Z`;

  return {
    topFace: poly([tBack, tRight, tFront, tLeft]),
    leftFace: poly([tLeft, tFront, bFront, bLeft]),
    rightFace: poly([tFront, tRight, bRight, bFront]),
    topCenter: project(cx, cy, zTop),
  };
}

/**
 * Compute projected isometric ellipse radii for a circle of radius `r` lying on plane `z`
 */
export function getIsoCircleRadii(r: number): { rx: number; ry: number } {
  const { scale } = ISO_CONFIG.projection;
  // Exact projected semi-axes of a horizontal circle of radius r in isometric projection
  return {
    rx: r * Math.SQRT2 * COS_A * scale,
    ry: r * Math.SQRT2 * SIN_A * scale,
  };
}

/** Build the front-half elliptical arc (left -> bottom -> right) at center (cx, cy, z) */
export function buildIsoFrontArcPath(cx: number, cy: number, z: number, r: number): string {
  const center = project(cx, cy, z);
  const { rx, ry } = getIsoCircleRadii(r);
  const lx = center.x - rx;
  const rxPt = center.x + rx;
  return `M ${fmt(lx)} ${fmt(center.y)} A ${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(rxPt)} ${fmt(center.y)}`;
}

/** Sample a point at normalized progress u in [0..1] along a 2D polyline */
export function samplePolyline2D(points: Point2D[], u: number): Point2D {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1 || u <= 0) return points[0];
  if (u >= 1) return points[points.length - 1];

  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const len = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    segLengths.push(len);
    total += len;
  }
  if (total <= 0.0001) return points[0];

  let target = u * total;
  for (let i = 0; i < segLengths.length; i++) {
    const len = segLengths[i];
    if (target <= len || i === segLengths.length - 1) {
      const localT = len > 0 ? target / len : 0;
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * localT,
        y: points[i].y + (points[i + 1].y - points[i].y) * localT,
      };
    }
    target -= len;
  }
  return points[points.length - 1];
}
