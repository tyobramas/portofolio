/**
 * Centralized Three.js 3D Isometric Architecture Configuration (Tactile PBR Studio Edition)
 * All plate dimensions, layer elevations, PBR brand colors, node coordinates,
 * and 14-second synchronized master timeline timings live here.
 */

export type ArchLayerId = 'interface' | 'api' | 'data';

export interface ServiceCube3DSpec {
  id: string;
  x: number;
  z: number;
  size: number;
  height: number;
  /** Orthogonal waypoints [x, z] from central API gateway (0, 0) to module center */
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
    width: 4.55,
    depth: 4.55,
    cornerRadius: 0.44,
    thickness: 0.22,
  },

  elevations: {
    interface: 2.48,
    api: 0.0,
    data: -2.48,
  },

  camera: {
    /** Compact stack preserved with subtly softer ~27.8° isometric pitch */
    position: [15.8, 11.8, 15.8] as const,
    lookAt: [0.54, 0.05, 0.0] as const,
    paddingFactor: 1.03,
  },

  colors: {
    // Layer 1 — Warm Cream Ceramic (matches keyboard PBT_CREAM #F4EFE3 & ID badge)
    ivoryCeramic: 0xf2ece1,
    ivoryTile: 0xfbf8f1,
    ivoryRecess: 0xe1d8c8,
    ivoryLine: 0xebe7d8,
    ivoryBright: 0xf7f3e8,

    // Layer 2 — Anodized Forest Emerald PCB (matches keyboard PBT_FOREST #136B4E)
    anodizedMid: 0x10553c,
    anodizedDark: 0x0a3b2a,
    anodizedChip: 0x135940,
    brushedMetal: 0x2a5444,
    titaniumTrim: 0xd0d8d3,

    // Layer 3 — Matte Terracotta Burnt-Orange Plate (matches keyboard PBT_TERRACOTTA #DE6A38) + Dark Gunmetal Hardware
    terracottaPlate: 0xd05f2f,
    terracottaGrid: 0x8e3916,
    terracottaRim: 0xf8d8be,
    gunmetalPlatter: 0x1e2522,
    gunmetalPlatterActive: 0x2d3733,
    gunmetalServer: 0x222926,
    copperTrim: 0xe9b686,
    conduitBronze: 0x562916,

    // Brand Active Accents (Emerald Green + Burnt Orange — zero neon cyberpunk)
    accentGreen: 0x1ea364,
    accentGreenSoft: 0x45c989,
    accentOrange: 0xff812d,
    orangeEmissive: 0xc24906,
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
    interface: { amp: 0.085, phase: 0.0 },
    api: { amp: 0.06, phase: 1.6 },
    data: { amp: 0.034, phase: 3.2 },
  },

  /** 3D anchor coordinates on each layer's upper-right perimeter edge */
  labelAnchors: {
    interface: { x: 0.74, z: -2.28 },
    api: { x: 0.74, z: -2.28 },
    data: { x: 0.74, z: -2.28 },
  },

  /** 4 perimeter structural vertical alignment columns connecting all 3 plates */
  cornerPillars: [
    { x: -1.92, z: 1.92 },
    { x: 1.92, z: 1.92 },
    { x: -1.92, z: -1.92 },
    { x: 1.92, z: -1.92 },
  ] as const,
} as const;

/** Layer 2 — API Distributed Hardware Service Modules (cycle order rotates across loops) */
export const API_SERVICE_CUBES: ServiceCube3DSpec[] = [
  {
    // Primary iconic front-right service chip (active first)
    id: 'core-api',
    x: 1.24,
    z: 0.54,
    size: 0.78,
    height: 0.36,
    route: [
      [0, 0],
      [1.24, 0],
      [1.24, 0.54],
    ],
  },
  {
    id: 'auth-svc',
    x: -1.24,
    z: -0.78,
    size: 0.72,
    height: 0.32,
    route: [
      [0, 0],
      [-1.24, 0],
      [-1.24, -0.78],
    ],
  },
  {
    id: 'worker-svc',
    x: -0.38,
    z: 1.32,
    size: 0.7,
    height: 0.32,
    route: [
      [0, 0],
      [-0.38, 0],
      [-0.38, 1.32],
    ],
  },
  {
    id: 'ai-engine',
    x: 0.96,
    z: -1.24,
    size: 0.68,
    height: 0.3,
    route: [
      [0, 0],
      [0, -1.24],
      [0.96, -1.24],
    ],
  },
  {
    id: 'cache-node',
    x: -1.34,
    z: 0.68,
    size: 0.64,
    height: 0.28,
    route: [
      [0, 0],
      [-0.72, 0],
      [-0.72, 0.68],
      [-1.34, 0.68],
    ],
  },
];

/** Layer 3 — Data Central Metallic Database & Flanking Storage Server Units */
export const DATA_DB_SPEC = {
  radius: 0.94,
  segmentHeight: 0.3,
  segmentGap: 0.06,
  segments: 3,
} as const;

export const DATA_SERVER_UNITS: ServerUnit3DSpec[] = [
  {
    id: 'replica-node',
    x: -1.46,
    z: 0.68,
    w: 0.72,
    h: 0.62,
    d: 0.64,
    route: [
      [-0.86, 0.26],
      [-1.46, 0.26],
      [-1.46, 0.68],
    ],
  },
  {
    id: 'archive-node',
    x: 1.44,
    z: -0.94,
    w: 0.68,
    h: 0.58,
    d: 0.62,
    route: [
      [0.76, -0.46],
      [1.44, -0.46],
      [1.44, -0.94],
    ],
  },
];
