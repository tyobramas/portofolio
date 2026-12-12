/**
 * Centralized Isometric Geometry & Visual Configuration
 * Single source of truth for all 3 architecture layers (Interface, API, Data),
 * shared projection parameters, nodes, cubes, database cylinder, connectors, and labels.
 */

export type LayerId = 'interface' | 'api' | 'data';

export interface IsoPoint3D {
  x: number;
  y: number;
  z: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface ApiCubeSpec {
  id: string;
  label: string;
  cx: number;
  cy: number;
  size: number;
  height: number;
  isPrimaryActive?: boolean;
  routeFromHub: Array<[number, number]>;
}

export interface ServerUnitSpec {
  id: string;
  cx: number;
  cy: number;
  size: number;
  height: number;
  routeFromDb: Array<[number, number]>;
}

export const ISO_CONFIG = {
  viewBox: {
    width: 468,
    height: 556,
  },
  projection: {
    originX: 194,
    originY: 424,
    angleRad: Math.PI / 6, // 30° classic isometric projection
    scale: 1.0,
    verticalScale: 1.0,
  },
  plate: {
    width: 198, // x in [-99, +99]
    depth: 198, // y in [-99, +99]
    cornerRadius: 15,
    thickness: 5.5,
  },
  layers: {
    interface: {
      id: 'interface' as LayerId,
      label: 'Interface',
      z: 288,
      labelAnchor: { x: 46, y: -99 },
      labelOffset: { dx: 42, dy: -26 },
    },
    api: {
      id: 'api' as LayerId,
      label: 'API',
      z: 144,
      labelAnchor: { x: 46, y: -99 },
      labelOffset: { dx: 42, dy: -26 },
    },
    data: {
      id: 'data' as LayerId,
      label: 'Data',
      z: 0,
      labelAnchor: { x: 46, y: -99 },
      labelOffset: { dx: 42, dy: -26 },
    },
  },
  strokes: {
    plateOutline: 1.15,
    plateSubEdge: 0.7,
    wireframe: 0.95,
    wireframeLight: 0.72,
    connector: 0.85,
    packetPath: 1.45,
  },
  nodes: {
    hubRadius: 5.5,
    junctionRadius: 2.5,
    anchorRadius: 2.8,
  },
  colors: {
    line: '#E8E5D5',
    lineSoft: 'rgba(232, 229, 213, 0.45)',
    lineFaint: 'rgba(232, 229, 213, 0.22)',
    plateFill: 'rgba(18, 134, 83, 0.14)',
    plateFillHover: 'rgba(18, 134, 83, 0.24)',
    plateSideFill: 'rgba(6, 61, 43, 0.52)',
    cubeTop: 'rgba(18, 134, 83, 0.22)',
    cubeLeft: 'rgba(10, 88, 56, 0.46)',
    cubeRight: 'rgba(5, 56, 37, 0.66)',
    orangeTop: '#FF984F',
    orangeLeft: '#FF812D',
    orangeRight: '#CC5810',
    orangeStroke: '#FFF1DE',
    dbTop: 'rgba(24, 126, 82, 0.32)',
    dbBody: 'rgba(5, 58, 39, 0.72)',
    packetCore: '#FFF8EB',
    packetOrange: '#FF812D',
    labelText: '#F7F3E8',
  },
} as const;

/** Four perimeter alignment pillars connecting Interface ↔ API ↔ Data */
export const VERTICAL_ALIGNMENT_ANCHORS: Array<{ id: string; x: number; y: number }> = [
  { id: 'v-left', x: -86, y: 86 },
  { id: 'v-front', x: 86, y: 86 },
  { id: 'v-back', x: -86, y: -86 },
  { id: 'v-right', x: 86, y: -86 },
];

/** Central vertical pipeline coordinates (x, y) on each plate */
export const PIPELINE_ANCHORS = {
  interfaceHub: { x: 0, y: 0 },
  apiHub: { x: 0, y: 0 },
  dataHub: { x: 0, y: 0 },
};

/** Layer 02 — API distributed microservice cubes */
export const API_CUBES: ApiCubeSpec[] = [
  {
    id: 'api-auth',
    label: 'Auth Service',
    cx: -54,
    cy: -36,
    size: 28,
    height: 26,
    routeFromHub: [
      [0, 0],
      [-54, 0],
      [-54, -22],
    ],
  },
  {
    id: 'api-worker',
    label: 'Worker Queue',
    cx: -16,
    cy: 52,
    size: 26,
    height: 24,
    routeFromHub: [
      [0, 0],
      [-16, 0],
      [-16, 39],
    ],
  },
  {
    id: 'api-cache',
    label: 'AI Gateway',
    cx: 38,
    cy: -56,
    size: 22,
    height: 20,
    routeFromHub: [
      [0, 0],
      [0, -56],
      [27, -56],
    ],
  },
  {
    id: 'api-core',
    label: 'Core API Engine',
    cx: 48,
    cy: 22,
    size: 32,
    height: 32,
    isPrimaryActive: true,
    routeFromHub: [
      [0, 0],
      [48, 0],
      [48, 6],
    ],
  },
];

/** Additional peripheral API network nodes for authentic system density */
export const API_PERIPHERAL_BRANCHES: Array<Array<[number, number]>> = [
  [
    [-54, -50],
    [-54, -76],
    [-22, -76],
  ],
  [
    [-30, 52],
    [-70, 52],
  ],
  [
    [48, 38],
    [48, 72],
    [16, 72],
  ],
  [
    [64, 22],
    [82, 22],
  ],
];

/** Layer 03 — Data central database cylinder & flanking storage servers */
export const DATA_CYLINDER_SPEC = {
  cx: 0,
  cy: 0,
  radius: 39, // Projects to rx ≈ 48, ry ≈ 27.6 in 30° isometric space
  height: 62,
  segments: 3,
};

export const DATA_SERVERS: ServerUnitSpec[] = [
  {
    id: 'server-replica',
    cx: -66,
    cy: 30,
    size: 26,
    height: 26,
    routeFromDb: [
      [-34, 14],
      [-66, 14],
      [-66, 17],
    ],
  },
  {
    id: 'server-vector',
    cx: 64,
    cy: -44,
    size: 24,
    height: 24,
    routeFromDb: [
      [26, -24],
      [64, -24],
      [64, -32],
    ],
  },
];

export const DATA_PERIPHERAL_PATHS: Array<Array<[number, number]>> = [
  [
    [0, 42],
    [0, 76],
    [42, 76],
  ],
  [
    [-66, 43],
    [-66, 74],
    [-34, 74],
  ],
  [
    [36, 16],
    [74, 16],
    [74, 48],
  ],
];
