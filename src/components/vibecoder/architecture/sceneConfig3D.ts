/**
 * Centralized Three.js 3D Isometric Architecture Configuration
 * All plate dimensions, layer elevations, node coordinates, lighting,
 * material colors, and 14-second synchronized master timeline timings live here.
 */

export type ArchLayerId = 'interface' | 'api' | 'data';

export interface ServiceCube3DSpec {
  id: string;
  x: number;
  z: number;
  size: number;
  height: number;
  /** Orthogonal waypoints [x, z] from central API gateway (0, 0) to cube center */
  route: Array<[number, number]>;
}

export interface ServerUnit3DSpec {
  id: string;
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  /** Orthogonal waypoints [x, z] from central database perimeter to server */
  route: Array<[number, number]>;
}

export const SCENE_3D_CONFIG = {
  plate: {
    width: 4.5,
    depth: 4.5,
    cornerRadius: 0.36,
    thickness: 0.085,
  },

  elevations: {
    interface: 2.38,
    api: 0.0,
    data: -2.38,
  },

  camera: {
    /** True isometric azimuth (45°) & slightly refined elevation for tall architectural clarity */
    position: [15.5, 13.6, 15.5] as const,
    lookAt: [0.58, 0.02, 0.0] as const,
    paddingFactor: 1.08,
  },

  colors: {
    ivoryLine: 0xebe7d8,
    ivoryBright: 0xf7f3e8,
    plateSurface: 0x0f6e49,
    plateRim: 0x094d33,
    structuralDark: 0x063d2b,
    structuralMid: 0x0d5c3e,
    accentGreen: 0x169b61,
    accentOrange: 0xff812d,
    orangeEmissive: 0xb84205,
    packetIvory: 0xfff8eb,
  },

  /** 14-second synchronized master request-response loop */
  timeline: {
    durationMs: 14000,
    interfaceStart: 0.0,
    interfaceEnd: 2.0 / 14.0,
    reqToApiStart: 2.0 / 14.0,
    reqToApiEnd: 3.0 / 14.0,
    apiProcStart: 3.0 / 14.0,
    apiProcEnd: 5.0 / 14.0,
    reqToDataStart: 5.0 / 14.0,
    reqToDataEnd: 6.0 / 14.0,
    dbProcStart: 6.0 / 14.0,
    dbProcEnd: 9.0 / 14.0,
    resToApiStart: 9.0 / 14.0,
    resToApiEnd: 10.0 / 14.0,
    apiCompleteStart: 10.0 / 14.0,
    apiCompleteEnd: 11.5 / 14.0,
    resToUiStart: 11.5 / 14.0,
    resToUiEnd: 12.5 / 14.0,
    uiUpdateStart: 12.5 / 14.0,
    uiUpdateEnd: 1.0,
  },

  /** Continuous subtle sinusoidal floating (relative amplitudes: 1.0 / 0.7 / 0.4) */
  float: {
    speed: 0.00105,
    interface: { amp: 0.092, phase: 0.0 },
    api: { amp: 0.064, phase: 1.6 },
    data: { amp: 0.037, phase: 3.2 },
  },

  /** 3D anchor coordinates on each layer's upper-right perimeter edge (matches Reference 1) */
  labelAnchors: {
    interface: { x: 0.72, z: -2.25 },
    api: { x: 0.72, z: -2.25 },
    data: { x: 0.72, z: -2.25 },
  },

  /** 4 perimeter structural vertical alignment columns connecting all 3 plates */
  cornerPillars: [
    { x: -1.96, z: 1.96 },
    { x: 1.96, z: 1.96 },
    { x: -1.96, z: -1.96 },
    { x: 1.96, z: -1.96 },
  ] as const,
} as const;

/** Layer 2 — API Distributed Service Cubes (cycle order rotates across loops) */
export const API_SERVICE_CUBES: ServiceCube3DSpec[] = [
  {
    // Primary iconic front-right service cube (active first, matching Reference 1)
    id: 'core-api',
    x: 1.12,
    z: 0.48,
    size: 0.72,
    height: 0.72,
    route: [
      [0, 0],
      [1.12, 0],
      [1.12, 0.48],
    ],
  },
  {
    id: 'auth-svc',
    x: -1.16,
    z: -0.78,
    size: 0.62,
    height: 0.6,
    route: [
      [0, 0],
      [-1.16, 0],
      [-1.16, -0.78],
    ],
  },
  {
    id: 'worker-svc',
    x: -0.34,
    z: 1.24,
    size: 0.58,
    height: 0.56,
    route: [
      [0, 0],
      [-0.34, 0],
      [-0.34, 1.24],
    ],
  },
  {
    id: 'ai-engine',
    x: 0.88,
    z: -1.2,
    size: 0.54,
    height: 0.52,
    route: [
      [0, 0],
      [0, -1.2],
      [0.88, -1.2],
    ],
  },
  {
    id: 'cache-node',
    x: -1.32,
    z: 0.62,
    size: 0.46,
    height: 0.44,
    route: [
      [0, 0],
      [-0.68, 0],
      [-0.68, 0.62],
      [-1.32, 0.62],
    ],
  },
];

/** Layer 3 — Data Central Cylinder & Peripheral Storage Server Units */
export const DATA_DB_SPEC = {
  radius: 0.92,
  segmentHeight: 0.34,
  segmentGap: 0.045,
  segments: 3,
} as const;

export const DATA_SERVER_UNITS: ServerUnit3DSpec[] = [
  {
    id: 'replica-node',
    x: -1.44,
    z: 0.68,
    w: 0.62,
    h: 0.66,
    d: 0.56,
    route: [
      [-0.82, 0.25],
      [-1.44, 0.25],
      [-1.44, 0.68],
    ],
  },
  {
    id: 'archive-node',
    x: 1.42,
    z: -0.92,
    w: 0.58,
    h: 0.62,
    d: 0.54,
    route: [
      [0.72, -0.46],
      [1.42, -0.46],
      [1.42, -0.92],
    ],
  },
];
