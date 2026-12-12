import * as THREE from 'three';
import {
  API_SERVICE_CUBES,
  DATA_DB_SPEC,
  DATA_SERVER_UNITS,
  SCENE_3D_CONFIG,
} from './sceneConfig3D';
import { bellPulse, clamp01, easeInOutCubic, plateauEnvelope, rangeProgress } from './animationConfig';

export interface ProjectedLabelCoords {
  interface: { x: number; y: number };
  api: { x: number; y: number };
  data: { x: number; y: number };
}

export interface ArchitectureScene3DOptions {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  reducedMotion: boolean;
  onLabelsUpdate?: (coords: ProjectedLabelCoords, width: number, height: number) => void;
  onContextLost?: () => void;
}

export interface ArchitectureScene3DHandle {
  setReducedMotion: (value: boolean) => void;
  dispose: () => void;
}

/* ───────────────────────── Procedural Geometry Helpers ───────────────────────── */

function createRoundedRectShape(width: number, depth: number, radius: number): THREE.Shape {
  const r = Math.min(radius, width / 2, depth / 2);
  const hw = width / 2;
  const hd = depth / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.absarc(hw - r, -hd + r, r, -Math.PI / 2, 0, false);
  s.lineTo(hw, hd - r);
  s.absarc(hw - r, hd - r, r, 0, Math.PI / 2, false);
  s.lineTo(-hw + r, hd);
  s.absarc(-hw + r, hd - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, -hd + r);
  s.absarc(-hw + r, -hd + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function createAcrylicPlate(renderOrderBase: number): THREE.Group {
  const { width, depth, cornerRadius, thickness } = SCENE_3D_CONFIG.plate;
  const group = new THREE.Group();

  const shape = createRoundedRectShape(width, depth, cornerRadius);
  const plateGeo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 14,
  });
  // Orient extruded plate horizontally in XZ with top face at y = 0
  plateGeo.rotateX(Math.PI / 2);

  const plateMat = new THREE.MeshStandardMaterial({
    color: SCENE_3D_CONFIG.colors.plateSurface,
    emissive: 0x052c1d,
    emissiveIntensity: 0.35,
    roughness: 0.34,
    metalness: 0.08,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.renderOrder = renderOrderBase;
  group.add(plateMesh);

  // Fine ivory outer perimeter outline on upper face
  const pts2D = shape.getPoints(48);
  const topPerimeterPts = pts2D.map((p) => new THREE.Vector3(p.x, 0.014, p.y));
  topPerimeterPts.push(topPerimeterPts[0].clone());
  const topOutlineGeo = new THREE.BufferGeometry().setFromPoints(topPerimeterPts);
  const topOutlineMat = new THREE.LineBasicMaterial({
    color: SCENE_3D_CONFIG.colors.ivoryLine,
    transparent: true,
    opacity: 0.84,
  });
  const topOutline = new THREE.Line(topOutlineGeo, topOutlineMat);
  topOutline.renderOrder = renderOrderBase + 2;
  group.add(topOutline);

  // Subtle lower rim perimeter line for physical acrylic thickness clarity
  const botPerimeterPts = pts2D.map((p) => new THREE.Vector3(p.x, -thickness - 0.01, p.y));
  botPerimeterPts.push(botPerimeterPts[0].clone());
  const botOutlineGeo = new THREE.BufferGeometry().setFromPoints(botPerimeterPts);
  const botOutlineMat = new THREE.LineBasicMaterial({
    color: SCENE_3D_CONFIG.colors.ivoryLine,
    transparent: true,
    opacity: 0.3,
  });
  const botOutline = new THREE.Line(botOutlineGeo, botOutlineMat);
  botOutline.renderOrder = renderOrderBase + 1;
  group.add(botOutline);

  // Inner drafting hairline frame
  const innerShape = createRoundedRectShape(width - 0.24, depth - 0.24, cornerRadius - 0.08);
  const innerPts = innerShape.getPoints(36).map((p) => new THREE.Vector3(p.x, 0.016, p.y));
  innerPts.push(innerPts[0].clone());
  const innerGeo = new THREE.BufferGeometry().setFromPoints(innerPts);
  const innerMat = new THREE.LineBasicMaterial({
    color: SCENE_3D_CONFIG.colors.ivoryLine,
    transparent: true,
    opacity: 0.22,
  });
  const innerLine = new THREE.Line(innerGeo, innerMat);
  innerLine.renderOrder = renderOrderBase + 2;
  group.add(innerLine);

  return group;
}

function createWireBox(
  w: number,
  h: number,
  d: number,
  fillColor: number,
  fillOpacity: number,
  edgeColor: number,
  edgeOpacity: number,
  renderOrder: number
): { group: THREE.Group; meshMat: THREE.MeshStandardMaterial; edgeMat: THREE.LineBasicMaterial } {
  const group = new THREE.Group();
  const boxGeo = new THREE.BoxGeometry(w, h, d);
  const meshMat = new THREE.MeshStandardMaterial({
    color: fillColor,
    emissive: 0x042317,
    emissiveIntensity: 0.25,
    roughness: 0.36,
    metalness: 0.12,
    transparent: fillOpacity < 1,
    opacity: fillOpacity,
    depthWrite: fillOpacity >= 0.85,
  });
  const mesh = new THREE.Mesh(boxGeo, meshMat);
  mesh.position.y = h / 2;
  mesh.renderOrder = renderOrder;
  group.add(mesh);

  const edgeGeo = new THREE.EdgesGeometry(boxGeo);
  const edgeMat = new THREE.LineBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: edgeOpacity,
  });
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);
  edges.position.y = h / 2;
  edges.renderOrder = renderOrder + 1;
  group.add(edges);

  return { group, meshMat, edgeMat };
}

function createOrthogonalRouteLine(
  waypoints: Array<[number, number]>,
  y: number,
  color: number,
  opacity: number,
  renderOrder: number
): { line: THREE.Line; mat: THREE.LineBasicMaterial } {
  const pts = waypoints.map(([x, z]) => new THREE.Vector3(x, y, z));
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  });
  const line = new THREE.Line(geo, mat);
  line.renderOrder = renderOrder;
  return { line, mat };
}

function samplePath3D(points: THREE.Vector3[], u: number, out: THREE.Vector3): THREE.Vector3 {
  if (points.length === 0) return out.set(0, 0, 0);
  if (points.length === 1 || u <= 0) return out.copy(points[0]);
  if (u >= 1) return out.copy(points[points.length - 1]);

  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    total += points[i].distanceTo(points[i + 1]);
  }
  if (total <= 1e-5) return out.copy(points[0]);

  let dist = u * total;
  for (let i = 0; i < points.length - 1; i++) {
    const segLen = points[i].distanceTo(points[i + 1]);
    if (dist <= segLen || i === points.length - 2) {
      const t = segLen > 1e-5 ? dist / segLen : 0;
      return out.lerpVectors(points[i], points[i + 1], t);
    }
    dist -= segLen;
  }
  return out.copy(points[points.length - 1]);
}

function createPacketOrb(scale = 1): {
  group: THREE.Group;
  coreMat: THREE.MeshBasicMaterial;
  haloMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  const coreGeo = new THREE.SphereGeometry(0.082 * scale, 16, 16);
  const coreMat = new THREE.MeshBasicMaterial({
    color: SCENE_3D_CONFIG.colors.packetIvory,
    transparent: true,
    opacity: 0,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.renderOrder = 80;
  group.add(core);

  const haloGeo = new THREE.RingGeometry(0.115 * scale, 0.145 * scale, 24);
  const haloMat = new THREE.MeshBasicMaterial({
    color: SCENE_3D_CONFIG.colors.accentOrange,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthTest: false,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.renderOrder = 81;
  group.add(halo);

  return { group, coreMat, haloMat };
}

/* ───────────────────────── Main Scene Builder ───────────────────────── */

export function createArchitectureScene(
  options: ArchitectureScene3DOptions
): ArchitectureScene3DHandle {
  const { canvas, container, onLabelsUpdate, onContextLost } = options;
  let reducedMotion = options.reducedMotion;

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();

  // Mathematically consistent OrthographicCamera for genuine isometric perspective
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 80);
  camera.position.set(...SCENE_3D_CONFIG.camera.position);
  camera.lookAt(...SCENE_3D_CONFIG.camera.lookAt);

  // Coherent, restrained studio lighting (key + subtle emerald fill + gentle ambient)
  const hemiLight = new THREE.HemisphereLight(0xf7f3e8, 0x04281b, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.35);
  keyLight.position.set(10, 18, 12);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x52c48c, 0.55);
  fillLight.position.set(-12, 6, -8);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xf7f3e8, 0.42);
  rimLight.position.set(-6, 12, 14);
  scene.add(rimLight);

  // Root assembly
  const root = new THREE.Group();
  scene.add(root);

  /* ═══════════════════════════════════════════════════════════════════════════
     LAYER 1 — INTERFACE (Active Miniature 3D Web Application)
     ═══════════════════════════════════════════════════════════════════════════ */
  const interfaceGroup = new THREE.Group();
  interfaceGroup.position.y = SCENE_3D_CONFIG.elevations.interface;
  root.add(interfaceGroup);
  interfaceGroup.add(createAcrylicPlate(30));

  // Browser shell outline & top bar
  const browserFramePts = [
    new THREE.Vector3(-1.82, 0.024, -1.78),
    new THREE.Vector3(1.82, 0.024, -1.78),
    new THREE.Vector3(1.82, 0.024, 1.78),
    new THREE.Vector3(-1.82, 0.024, 1.78),
    new THREE.Vector3(-1.82, 0.024, -1.78),
  ];
  const browserOutline = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(browserFramePts),
    new THREE.LineBasicMaterial({ color: SCENE_3D_CONFIG.colors.ivoryLine, transparent: true, opacity: 0.78 })
  );
  browserOutline.renderOrder = 34;
  interfaceGroup.add(browserOutline);

  // Top browser divider bar
  const topDivider = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.82, 0.024, -1.26),
      new THREE.Vector3(1.82, 0.024, -1.26),
    ]),
    new THREE.LineBasicMaterial({ color: SCENE_3D_CONFIG.colors.ivoryLine, transparent: true, opacity: 0.52 })
  );
  topDivider.renderOrder = 34;
  interfaceGroup.add(topDivider);

  // Three physical 3D browser control dots
  const dotGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.032, 14);
  const dotMat = new THREE.MeshStandardMaterial({
    color: SCENE_3D_CONFIG.colors.ivoryBright,
    roughness: 0.35,
  });
  [-1.52, -1.32, -1.12].forEach((dx) => {
    const dot = new THREE.Mesh(dotGeo, dotMat);
    dot.position.set(dx, 0.03, -1.52);
    dot.renderOrder = 36;
    interfaceGroup.add(dot);
  });

  // Mini address bar pill
  const addrBar = createWireBox(1.55, 0.03, 0.2, 0x0c593b, 0.45, SCENE_3D_CONFIG.colors.ivoryLine, 0.48, 35);
  addrBar.group.position.set(0.28, 0.016, -1.52);
  interfaceGroup.add(addrBar.group);

  // Left-side Dashboard Preview Card with iconic diagonal cross lines
  const heroCard = createWireBox(1.78, 0.04, 1.28, 0x0d5d3f, 0.34, SCENE_3D_CONFIG.colors.ivoryLine, 0.72, 35);
  heroCard.group.position.set(-0.74, 0.016, -0.36);
  interfaceGroup.add(heroCard.group);

  const diagMat = new THREE.LineBasicMaterial({
    color: SCENE_3D_CONFIG.colors.ivoryLine,
    transparent: true,
    opacity: 0.42,
  });
  const diag1 = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.62, 0.06, -0.99),
      new THREE.Vector3(0.14, 0.06, 0.27),
    ]),
    diagMat
  );
  const diag2 = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.14, 0.06, -0.99),
      new THREE.Vector3(-1.62, 0.06, 0.27),
    ]),
    diagMat
  );
  diag1.renderOrder = 36;
  diag2.renderOrder = 36;
  interfaceGroup.add(diag1, diag2);

  // 3D Live Bar Chart sitting on top-right dashboard panel (updates when response arrives!)
  const chartBase = createWireBox(1.24, 0.035, 1.28, 0x0b5036, 0.38, SCENE_3D_CONFIG.colors.ivoryLine, 0.65, 35);
  chartBase.group.position.set(1.0, 0.016, -0.36);
  interfaceGroup.add(chartBase.group);

  const chartBarBaseHeights = [0.22, 0.34, 0.26, 0.42];
  const chartBarTargetHeights = [0.38, 0.56, 0.48, 0.68];
  const chartBars: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; baseH: number; targetH: number }> = [];
  const barUnitGeo = new THREE.BoxGeometry(0.16, 1.0, 0.16);
  barUnitGeo.translate(0, 0.5, 0);

  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: SCENE_3D_CONFIG.colors.ivoryLine,
      emissive: 0x063d2b,
      emissiveIntensity: 0.2,
      roughness: 0.32,
      transparent: true,
      opacity: 0.85,
    });
    const bar = new THREE.Mesh(barUnitGeo, mat);
    bar.position.set(0.62 + i * 0.25, 0.055, -0.36);
    bar.scale.y = chartBarBaseHeights[i];
    bar.renderOrder = 38;
    interfaceGroup.add(bar);
    chartBars.push({
      mesh: bar,
      mat,
      baseH: chartBarBaseHeights[i],
      targetH: chartBarTargetHeights[i],
    });
  }

  // Active Input Field Box (Lower-Left) + 3 Progressive Typing Text-Stroke Bars
  const inputBox = createWireBox(1.78, 0.045, 0.46, 0x0b4f35, 0.42, SCENE_3D_CONFIG.colors.ivoryLine, 0.68, 35);
  inputBox.group.position.set(-0.74, 0.016, 0.68);
  interfaceGroup.add(inputBox.group);

  const typingBars: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; maxW: number }> = [];
  const typingLineGeo = new THREE.BoxGeometry(1, 0.024, 0.065);
  typingLineGeo.translate(0.5, 0, 0); // pivot from left edge so scale.x grows cleanly left-to-right!
  const typingSpecs = [
    { x: -1.48, z: 0.6, maxW: 1.12 },
    { x: -1.48, z: 0.72, maxW: 0.78 },
    { x: -1.48, z: 0.84, maxW: 0.48 },
  ];
  for (const spec of typingSpecs) {
    const mat = new THREE.MeshStandardMaterial({
      color: SCENE_3D_CONFIG.colors.ivoryBright,
      emissive: 0x2a664b,
      emissiveIntensity: 0.2,
      roughness: 0.35,
      transparent: true,
      opacity: 0.35,
    });
    const m = new THREE.Mesh(typingLineGeo, mat);
    m.position.set(spec.x, 0.072, spec.z);
    m.scale.x = 0.08;
    m.renderOrder = 38;
    interfaceGroup.add(m);
    typingBars.push({ mesh: m, mat, maxW: spec.maxW });
  }

  // Physical 3D Submit Button (changes to orange & depresses slightly in Phase 1!)
  const submitBtn = createWireBox(0.92, 0.11, 0.38, 0x167d53, 0.9, SCENE_3D_CONFIG.colors.ivoryBright, 0.9, 37);
  submitBtn.group.position.set(-1.17, 0.016, 1.32);
  interfaceGroup.add(submitBtn.group);

  // Subtle 3D Loading Indicator Ring beside Submit Button
  const loaderGeo = new THREE.TorusGeometry(0.11, 0.022, 10, 24, Math.PI * 1.45);
  loaderGeo.rotateX(Math.PI / 2);
  const loaderMat = new THREE.MeshBasicMaterial({
    color: SCENE_3D_CONFIG.colors.accentOrange,
    transparent: true,
    opacity: 0,
  });
  const loaderRing = new THREE.Mesh(loaderGeo, loaderMat);
  loaderRing.position.set(-0.38, 0.08, 1.32);
  loaderRing.renderOrder = 39;
  interfaceGroup.add(loaderRing);

  // Lower-Right Content Result Rows (animate into view on Response Update!)
  const resultRows: Array<{ group: THREE.Group; mat: THREE.MeshStandardMaterial; baseZ: number }> = [];
  for (let i = 0; i < 3; i++) {
    const rz = 0.62 + i * 0.38;
    const row = createWireBox(1.24, 0.045, 0.24, 0x0d5e40, 0.45, SCENE_3D_CONFIG.colors.ivoryLine, 0.6, 36);
    row.group.position.set(1.0, 0.016, rz);
    interfaceGroup.add(row.group);
    resultRows.push({ group: row.group, mat: row.meshMat, baseZ: rz });
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     LAYER 2 — API (Gateway + 5 Real 3D Service Cubes + Routing Network)
     ═══════════════════════════════════════════════════════════════════════════ */
  const apiGroup = new THREE.Group();
  apiGroup.position.y = SCENE_3D_CONFIG.elevations.api;
  root.add(apiGroup);
  apiGroup.add(createAcrylicPlate(20));

  // Central Octagonal API Gateway Hub
  const gatewayGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.16, 8);
  const gatewayMat = new THREE.MeshStandardMaterial({
    color: SCENE_3D_CONFIG.colors.structuralMid,
    emissive: 0x063d2b,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.25,
  });
  const gatewayMesh = new THREE.Mesh(gatewayGeo, gatewayMat);
  gatewayMesh.position.set(0, 0.09, 0);
  gatewayMesh.renderOrder = 25;
  apiGroup.add(gatewayMesh);

  const gatewayEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(gatewayGeo),
    new THREE.LineBasicMaterial({ color: SCENE_3D_CONFIG.colors.ivoryBright, transparent: true, opacity: 0.9 })
  );
  gatewayEdge.position.copy(gatewayMesh.position);
  gatewayEdge.renderOrder = 26;
  apiGroup.add(gatewayEdge);

  const gatewayPulseGeo = new THREE.RingGeometry(0.4, 0.48, 32);
  gatewayPulseGeo.rotateX(-Math.PI / 2);
  const gatewayPulseMat = new THREE.MeshBasicMaterial({
    color: SCENE_3D_CONFIG.colors.accentOrange,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const gatewayPulse = new THREE.Mesh(gatewayPulseGeo, gatewayPulseMat);
  gatewayPulse.position.set(0, 0.03, 0);
  gatewayPulse.renderOrder = 26;
  apiGroup.add(gatewayPulse);

  // Build all 5 Service Cubes + Mathematically Derived 3D Routing Tracks + Internal Processing Cores
  interface ServiceCubeRuntime {
    spec: (typeof API_SERVICE_CUBES)[number];
    group: THREE.Group;
    meshMat: THREE.MeshStandardMaterial;
    edgeMat: THREE.LineBasicMaterial;
    innerCore: THREE.Mesh;
    innerCoreMat: THREE.MeshBasicMaterial;
    routeMat: THREE.LineBasicMaterial;
    routeGlowMat: THREE.LineBasicMaterial;
    routePointsLocal: THREE.Vector3[];
  }

  const serviceCubes: ServiceCubeRuntime[] = [];
  const nodeDotGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12);
  const nodeDotMat = new THREE.MeshStandardMaterial({
    color: SCENE_3D_CONFIG.colors.ivoryLine,
    roughness: 0.35,
  });

  for (const spec of API_SERVICE_CUBES) {
    // Base routing track + orange active overlay track
    const baseRoute = createOrthogonalRouteLine(
      spec.route,
      0.025,
      SCENE_3D_CONFIG.colors.ivoryLine,
      0.56,
      23
    );
    apiGroup.add(baseRoute.line);

    const glowRoute = createOrthogonalRouteLine(
      spec.route,
      0.034,
      SCENE_3D_CONFIG.colors.accentOrange,
      0,
      24
    );
    apiGroup.add(glowRoute.line);

    // Small junction dot at each route bend
    if (spec.route.length > 2) {
      const [bx, bz] = spec.route[1];
      const junction = new THREE.Mesh(nodeDotGeo, nodeDotMat);
      junction.position.set(bx, 0.025, bz);
      junction.renderOrder = 24;
      apiGroup.add(junction);
    }

    // 3D Service Cube with restrained translucent walls & crisp ivory wireframe edges
    const cube = createWireBox(
      spec.size,
      spec.height,
      spec.size,
      SCENE_3D_CONFIG.colors.structuralMid,
      0.76,
      SCENE_3D_CONFIG.colors.ivoryBright,
      0.88,
      26
    );
    cube.group.position.set(spec.x, 0.018, spec.z);

    // Internal processing wireframe core (rotates cleanly inside cube while active!)
    const coreGeo = new THREE.OctahedronGeometry(spec.size * 0.24, 0);
    const coreMat = new THREE.MeshBasicMaterial({
      color: SCENE_3D_CONFIG.colors.ivoryBright,
      wireframe: true,
      transparent: true,
      opacity: 0.0,
    });
    const innerCore = new THREE.Mesh(coreGeo, coreMat);
    innerCore.position.y = spec.height * 0.5;
    innerCore.renderOrder = 28;
    cube.group.add(innerCore);

    apiGroup.add(cube.group);

    serviceCubes.push({
      spec,
      group: cube.group,
      meshMat: cube.meshMat,
      edgeMat: cube.edgeMat,
      innerCore,
      innerCoreMat: coreMat,
      routeMat: baseRoute.mat,
      routeGlowMat: glowRoute.mat,
      routePointsLocal: spec.route.map(([x, z]) => new THREE.Vector3(x, 0.07, z)),
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     LAYER 3 — DATA (3-Segment Cylindrical Database + 2 Peripheral Server Units)
     ═══════════════════════════════════════════════════════════════════════════ */
  const dataGroup = new THREE.Group();
  dataGroup.position.y = SCENE_3D_CONFIG.elevations.data;
  root.add(dataGroup);
  dataGroup.add(createAcrylicPlate(10));

  // Central 3-Segment Cylindrical Database
  const dbSegments: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
    edgeMat: THREE.LineBasicMaterial;
    centerY: number;
  }> = [];

  const { radius: dbR, segmentHeight: segH, segmentGap: segGap, segments: segCount } = DATA_DB_SPEC;
  const dbTotalH = segCount * segH + (segCount - 1) * segGap;

  for (let i = 0; i < segCount; i++) {
    const segCenterY = 0.02 + segH / 2 + i * (segH + segGap);
    const cylGeo = new THREE.CylinderGeometry(dbR, dbR, segH, 40, 1);
    const cylMat = new THREE.MeshStandardMaterial({
      color: 0x0a4f36,
      emissive: 0x042317,
      emissiveIntensity: 0.3,
      roughness: 0.35,
      metalness: 0.18,
      transparent: true,
      opacity: 0.9,
    });
    const cylMesh = new THREE.Mesh(cylGeo, cylMat);
    cylMesh.position.set(0, segCenterY, 0);
    cylMesh.renderOrder = 15;
    dataGroup.add(cylMesh);

    // Crisp circular top & bottom elliptical outline rings on each platter segment
    const ringPts: THREE.Vector3[] = [];
    for (let k = 0; k <= 48; k++) {
      const a = (k / 48) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * dbR, 0, Math.sin(a) * dbR));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
    const ringMat = new THREE.LineBasicMaterial({
      color: SCENE_3D_CONFIG.colors.ivoryLine,
      transparent: true,
      opacity: 0.86,
    });
    const topRing = new THREE.Line(ringGeo, ringMat);
    topRing.position.y = segCenterY + segH / 2;
    topRing.renderOrder = 16;
    dataGroup.add(topRing);

    const botRing = new THREE.Line(ringGeo, ringMat);
    botRing.position.y = segCenterY - segH / 2;
    botRing.renderOrder = 16;
    dataGroup.add(botRing);

    dbSegments.push({ mesh: cylMesh, mat: cylMat, edgeMat: ringMat, centerY: segCenterY });
  }

  // Concentric inner detail ring on top of the Database cylinder
  const innerCapPts: THREE.Vector3[] = [];
  for (let k = 0; k <= 36; k++) {
    const a = (k / 36) * Math.PI * 2;
    innerCapPts.push(new THREE.Vector3(Math.cos(a) * dbR * 0.62, dbTotalH + 0.025, Math.sin(a) * dbR * 0.62));
  }
  const innerCapRing = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(innerCapPts),
    new THREE.LineBasicMaterial({ color: SCENE_3D_CONFIG.colors.ivoryLine, transparent: true, opacity: 0.42 })
  );
  innerCapRing.renderOrder = 16;
  dataGroup.add(innerCapRing);

  // 3D Cylindrical Scan Ring sweeping around active database segment (6.0–9.0s)
  const scanRingGeo = new THREE.TorusGeometry(dbR + 0.04, 0.024, 10, 48, Math.PI * 1.15);
  scanRingGeo.rotateX(Math.PI / 2);
  const scanRingMat = new THREE.MeshBasicMaterial({
    color: SCENE_3D_CONFIG.colors.accentOrange,
    transparent: true,
    opacity: 0,
  });
  const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
  scanRing.position.y = dbSegments[1].centerY;
  scanRing.renderOrder = 18;
  dataGroup.add(scanRing);

  // Two Flanking 3D Server Units with Ventilation Slits, Sequential LEDs & Read/Write Bus Tracks
  interface ServerRuntime {
    routePointsLocal: THREE.Vector3[];
    routeGlowMat: THREE.LineBasicMaterial;
    ledMats: THREE.MeshBasicMaterial[];
  }
  const serverRuntimes: ServerRuntime[] = [];
  const ledGeo = new THREE.SphereGeometry(0.032, 10, 10);

  for (const srv of DATA_SERVER_UNITS) {
    const baseRoute = createOrthogonalRouteLine(
      srv.route,
      0.025,
      SCENE_3D_CONFIG.colors.ivoryLine,
      0.56,
      13
    );
    dataGroup.add(baseRoute.line);

    const glowRoute = createOrthogonalRouteLine(
      srv.route,
      0.034,
      SCENE_3D_CONFIG.colors.accentOrange,
      0,
      14
    );
    dataGroup.add(glowRoute.line);

    const unit = createWireBox(
      srv.w,
      srv.h,
      srv.d,
      0x0b4c34,
      0.86,
      SCENE_3D_CONFIG.colors.ivoryLine,
      0.86,
      15
    );
    unit.group.position.set(srv.x, 0.018, srv.z);

    // Subtle server ventilation slit lines on front face
    const ventMat = new THREE.LineBasicMaterial({
      color: SCENE_3D_CONFIG.colors.ivoryLine,
      transparent: true,
      opacity: 0.45,
    });
    for (let v = 0; v < 3; v++) {
      const vy = 0.14 + v * 0.16;
      const vent = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-srv.w * 0.34, vy, srv.d / 2 + 0.008),
          new THREE.Vector3(srv.w * 0.14, vy, srv.d / 2 + 0.008),
        ]),
        ventMat
      );
      vent.renderOrder = 16;
      unit.group.add(vent);
    }

    // 3 tiny status LEDs on each server front face
    const ledMats: THREE.MeshBasicMaterial[] = [];
    for (let l = 0; l < 3; l++) {
      const lm = new THREE.MeshBasicMaterial({
        color: SCENE_3D_CONFIG.colors.ivoryLine,
        transparent: true,
        opacity: 0.35,
      });
      const led = new THREE.Mesh(ledGeo, lm);
      led.position.set(srv.w * 0.3, 0.14 + l * 0.16, srv.d / 2 + 0.016);
      led.renderOrder = 17;
      unit.group.add(led);
      ledMats.push(lm);
    }

    dataGroup.add(unit.group);
    serverRuntimes.push({
      routePointsLocal: srv.route.map(([x, z]) => new THREE.Vector3(x, 0.06, z)),
      routeGlowMat: glowRoute.mat,
      ledMats,
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     DYNAMIC VERTICAL CONNECTORS (Updated in-place from animated layer Y!)
     ═══════════════════════════════════════════════════════════════════════════ */
  const cornerDashedLines: Array<{
    line: THREE.Line;
    positions: Float32Array;
    x: number;
    z: number;
    segment: 'top' | 'bot';
  }> = [];

  const cornerLineMat = new THREE.LineDashedMaterial({
    color: SCENE_3D_CONFIG.colors.ivoryLine,
    dashSize: 0.12,
    gapSize: 0.12,
    transparent: true,
    opacity: 0.36,
  });

  for (const pillar of SCENE_3D_CONFIG.cornerPillars) {
    for (const seg of ['top', 'bot'] as const) {
      const positions = new Float32Array(6);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const line = new THREE.Line(geo, cornerLineMat);
      line.renderOrder = 5;
      root.add(line);
      cornerDashedLines.push({ line, positions, x: pillar.x, z: pillar.z, segment: seg });
    }
  }

  // Central Vertical Request/Response Conduits (Interface ↔ API & API ↔ Data)
  const makeCentralPipe = () => {
    const positions = new Float32Array(6);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const baseMat = new THREE.LineDashedMaterial({
      color: SCENE_3D_CONFIG.colors.ivoryLine,
      dashSize: 0.11,
      gapSize: 0.1,
      transparent: true,
      opacity: 0.55,
    });
    const baseLine = new THREE.Line(geo, baseMat);
    baseLine.renderOrder = 6;
    root.add(baseLine);

    const glowMat = new THREE.LineBasicMaterial({
      color: SCENE_3D_CONFIG.colors.ivoryBright,
      transparent: true,
      opacity: 0,
    });
    const glowLine = new THREE.Line(geo, glowMat);
    glowLine.renderOrder = 7;
    root.add(glowLine);

    return { positions, geo, baseLine, glowMat };
  };

  const pipeTop = makeCentralPipe();
  const pipeBot = makeCentralPipe();

  // Pooled 3D Data Packets (Main Request/Response + 2 DB↔Server Read/Write micro-packets)
  const mainPacket = createPacketOrb(1.0);
  root.add(mainPacket.group);

  const dbPacketA = createPacketOrb(0.68);
  const dbPacketB = createPacketOrb(0.68);
  root.add(dbPacketA.group, dbPacketB.group);

  /* ───────────────────────── Dynamic Bounding-Box Camera Framing ───────────────────────── */
  let viewportW = 1;
  let viewportH = 1;

  // Reusable scratch vectors (zero per-frame allocation)
  const scratchV1 = new THREE.Vector3();
  const scratchV2 = new THREE.Vector3();
  const scratchPkt = new THREE.Vector3();
  const labelWorldI = new THREE.Vector3();
  const labelWorldA = new THREE.Vector3();
  const labelWorldD = new THREE.Vector3();
  const neutralCubeColor = new THREE.Color(SCENE_3D_CONFIG.colors.structuralMid);
  const activeOrangeColor = new THREE.Color(SCENE_3D_CONFIG.colors.accentOrange);
  const neutralEmissive = new THREE.Color(0x042317);
  const activeEmissive = new THREE.Color(SCENE_3D_CONFIG.colors.orangeEmissive);
  const neutralDbColor = new THREE.Color(0x0a4f36);
  const activeDbColor = new THREE.Color(0x18895b);
  const ivoryColor = new THREE.Color(SCENE_3D_CONFIG.colors.ivoryLine);
  const accentGreenColor = new THREE.Color(SCENE_3D_CONFIG.colors.accentGreen);
  const submitIdleColor = new THREE.Color(0x167d53);

  const computeSceneCameraBounds = () => {
    // Compute exact projected view-space bounds of the 3-layer stack + floating headroom
    const box = new THREE.Box3(
      new THREE.Vector3(-2.45, SCENE_3D_CONFIG.elevations.data - 0.35, -2.45),
      new THREE.Vector3(2.95, SCENE_3D_CONFIG.elevations.interface + 0.95, 2.45)
    );
    const corners = [
      new THREE.Vector3(box.min.x, box.min.y, box.min.z),
      new THREE.Vector3(box.min.x, box.min.y, box.max.z),
      new THREE.Vector3(box.min.x, box.max.y, box.min.z),
      new THREE.Vector3(box.min.x, box.max.y, box.max.z),
      new THREE.Vector3(box.max.x, box.min.y, box.min.z),
      new THREE.Vector3(box.max.x, box.min.y, box.max.z),
      new THREE.Vector3(box.max.x, box.max.y, box.min.z),
      new THREE.Vector3(box.max.x, box.max.y, box.max.z),
    ];

    camera.updateMatrixWorld();
    const invCam = camera.matrixWorldInverse;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const c of corners) {
      c.applyMatrix4(invCam);
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;
    }
    return {
      halfW: Math.max(Math.abs(minX), Math.abs(maxX)) * SCENE_3D_CONFIG.camera.paddingFactor,
      halfH: Math.max(Math.abs(minY), Math.abs(maxY)) * SCENE_3D_CONFIG.camera.paddingFactor,
    };
  };

  const bounds = computeSceneCameraBounds();

  const updateSize = () => {
    const rect = container.getBoundingClientRect();
    viewportW = Math.max(120, Math.round(rect.width));
    viewportH = Math.max(140, Math.round(rect.height));
    const aspect = viewportW / viewportH;
    const isNarrow = viewportW < 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 2));
    renderer.setSize(viewportW, viewportH, false);

    // Fit orthographic frustum tightly to actual 3D scene bounds with zero clipping
    const fitHalfH = Math.max(bounds.halfH, bounds.halfW / aspect);
    const fitHalfW = fitHalfH * aspect;
    camera.left = -fitHalfW;
    camera.right = fitHalfW;
    camera.top = fitHalfH;
    camera.bottom = -fitHalfH;
    camera.updateProjectionMatrix();
  };

  updateSize();

  const updateConnectors = (yI: number, yA: number, yD: number) => {
    for (const c of cornerDashedLines) {
      const yTop = c.segment === 'top' ? yI - 0.08 : yA - 0.08;
      const yBot = c.segment === 'top' ? yA + 0.015 : yD + 0.015;
      c.positions[0] = c.x;
      c.positions[1] = yTop;
      c.positions[2] = c.z;
      c.positions[3] = c.x;
      c.positions[4] = yBot;
      c.positions[5] = c.z;
      (c.line.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      c.line.computeLineDistances();
    }

    // Central conduit Interface -> API Gateway
    pipeTop.positions[0] = 0;
    pipeTop.positions[1] = yI - 0.06;
    pipeTop.positions[2] = 0;
    pipeTop.positions[3] = 0;
    pipeTop.positions[4] = yA + 0.18;
    pipeTop.positions[5] = 0;
    (pipeTop.geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    pipeTop.baseLine.computeLineDistances();

    // Central conduit API Gateway -> Data Cylinder top
    pipeBot.positions[0] = 0;
    pipeBot.positions[1] = yA - 0.08;
    pipeBot.positions[2] = 0;
    pipeBot.positions[3] = 0;
    pipeBot.positions[4] = yD + dbTotalH + 0.03;
    pipeBot.positions[5] = 0;
    (pipeBot.geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    pipeBot.baseLine.computeLineDistances();
  };

  const projectLabels = (yI: number, yA: number, yD: number) => {
    if (!onLabelsUpdate) return;
    const toScreen = (v: THREE.Vector3) => {
      v.project(camera);
      return {
        x: (v.x * 0.5 + 0.5) * viewportW,
        y: (-v.y * 0.5 + 0.5) * viewportH,
      };
    };
    const aI = SCENE_3D_CONFIG.labelAnchors.interface;
    const aA = SCENE_3D_CONFIG.labelAnchors.api;
    const aD = SCENE_3D_CONFIG.labelAnchors.data;
    labelWorldI.set(aI.x, yI, aI.z);
    labelWorldA.set(aA.x, yA, aA.z);
    labelWorldD.set(aD.x, yD, aD.z);

    onLabelsUpdate(
      {
        interface: toScreen(labelWorldI),
        api: toScreen(labelWorldA),
        data: toScreen(labelWorldD),
      },
      viewportW,
      viewportH
    );
  };

  /* ───────────────────────── Master 14-Second Animation Controller ───────────────────────── */

  const applyTimelineState = (elapsedMs: number) => {
    const T = SCENE_3D_CONFIG.timeline;
    const cycleIndex = Math.floor(elapsedMs / T.durationMs);
    const activeCubeIdx = cycleIndex % serviceCubes.length;
    const activeSegIdx = cycleIndex % dbSegments.length;
    const t = (elapsedMs % T.durationMs) / T.durationMs;

    // 1. Secondary Ambient Sinusoidal Float (subtle depth: 1.0 / 0.7 / 0.4)
    const fSpeed = SCENE_3D_CONFIG.float.speed;
    const yI =
      SCENE_3D_CONFIG.elevations.interface +
      (reducedMotion
        ? 0
        : Math.sin(elapsedMs * fSpeed + SCENE_3D_CONFIG.float.interface.phase) *
          SCENE_3D_CONFIG.float.interface.amp);
    const yA =
      SCENE_3D_CONFIG.elevations.api +
      (reducedMotion
        ? 0
        : Math.sin(elapsedMs * fSpeed + SCENE_3D_CONFIG.float.api.phase) *
          SCENE_3D_CONFIG.float.api.amp);
    const yD =
      SCENE_3D_CONFIG.elevations.data +
      (reducedMotion
        ? 0
        : Math.sin(elapsedMs * fSpeed + SCENE_3D_CONFIG.float.data.phase) *
          SCENE_3D_CONFIG.float.data.amp);

    interfaceGroup.position.y = yI;
    apiGroup.position.y = yA;
    dataGroup.position.y = yD;
    updateConnectors(yI, yA, yD);

    // ── PHASE 1 (0.0–2.0s): Interface Input Activity, Typing Bars & Submit Depress ──
    const p1 = rangeProgress(t, T.interfaceStart, T.interfaceEnd);
    const inP1 = t >= T.interfaceStart && t < T.interfaceEnd;
    const inputEnergy = inP1 ? plateauEnvelope(p1, 0.14, 0.78, 1.0) : 0;

    inputBox.edgeMat.opacity = 0.68 + inputEnergy * 0.32;
    inputBox.meshMat.emissiveIntensity = 0.25 + inputEnergy * 0.55;

    for (let i = 0; i < typingBars.length; i++) {
      const bar = typingBars[i];
      const start = 0.08 + i * 0.18;
      const end = start + 0.36;
      const grow = inP1 ? easeInOutCubic(rangeProgress(p1, start, end)) : 0;
      const holdFade = inP1 ? (p1 > 0.85 ? 1 - rangeProgress(p1, 0.85, 1.0) : 1) : 0;
      const val = grow * holdFade;
      bar.mesh.scale.x = Math.max(0.08, bar.maxW * (0.14 + val * 0.86));
      bar.mat.opacity = 0.28 + val * 0.72;
    }

    const submitEnergy = inP1 ? bellPulse(rangeProgress(p1, 0.5, 0.98)) : 0;
    submitBtn.meshMat.color.copy(submitIdleColor).lerp(activeOrangeColor, submitEnergy);
    submitBtn.meshMat.emissive.copy(neutralEmissive).lerp(activeEmissive, submitEnergy * 0.8);
    submitBtn.group.position.y = 0.016 - submitEnergy * 0.052;

    const loadingActive = t >= 1.35 / 14.0 && t < 12.6 / 14.0;
    const loaderFade = loadingActive
      ? Math.min(
          rangeProgress(t, 1.35 / 14.0, 1.85 / 14.0),
          1 - rangeProgress(t, 12.1 / 14.0, 12.6 / 14.0)
        )
      : 0;
    loaderMat.opacity = loaderFade * 0.88;
    loaderRing.rotation.y = elapsedMs * 0.0055;

    // ── PHASE 2 (2.0–3.0s) & PHASE 8 (11.5–12.5s): Vertical Interface ↔ API Conduit ──
    const pReqApi = rangeProgress(t, T.reqToApiStart, T.reqToApiEnd);
    const inReqApi = t >= T.reqToApiStart && t < T.reqToApiEnd;
    const pResUi = rangeProgress(t, T.resToUiStart, T.resToUiEnd);
    const inResUi = t >= T.resToUiStart && t < T.resToUiEnd;

    pipeTop.glowMat.opacity = Math.max(
      inReqApi ? bellPulse(pReqApi) * 0.8 : 0,
      inResUi ? bellPulse(pResUi) * 0.85 : 0
    );

    // ── PHASE 3 (3.0–5.0s) + PHASE 7 (10.0–11.5s): API Gateway & Active Service Cube ──
    const pApiProc = rangeProgress(t, T.apiProcStart, T.apiProcEnd);
    const inApiProc = t >= T.apiProcStart && t < T.apiProcEnd;
    const pApiDone = rangeProgress(t, T.apiCompleteStart, T.apiCompleteEnd);
    const inApiDone = t >= T.apiCompleteStart && t < T.apiCompleteEnd;

    const gatewayEnergy = Math.max(
      inReqApi ? rangeProgress(pReqApi, 0.7, 1.0) : 0,
      inApiProc ? bellPulse(rangeProgress(pApiProc, 0.0, 0.45)) : 0,
      inApiDone ? bellPulse(rangeProgress(pApiDone, 0.4, 1.0)) * 0.85 : 0
    );
    gatewayPulseMat.opacity = gatewayEnergy * 0.88;
    const gwScale = 1 + gatewayEnergy * 0.32;
    gatewayPulse.scale.set(gwScale, gwScale, 1);

    // Selected service cube stays elevated & illuminated in orange from Phase 3 through Phase 7
    const cubeSpan = rangeProgress(t, T.apiProcStart + 0.03, T.apiCompleteEnd - 0.01);
    const cubeActiveWindow = t >= T.apiProcStart + 0.03 && t <= T.apiCompleteEnd - 0.01;
    const selectedCubeMix = reducedMotion
      ? 1
      : cubeActiveWindow
        ? plateauEnvelope(cubeSpan, 0.14, 0.78, 1.0)
        : 0;

    for (let i = 0; i < serviceCubes.length; i++) {
      const c = serviceCubes[i];
      const mix = i === activeCubeIdx ? selectedCubeMix : 0;
      c.meshMat.color.copy(neutralCubeColor).lerp(activeOrangeColor, mix);
      c.meshMat.emissive.copy(neutralEmissive).lerp(activeEmissive, mix * 0.92);
      c.meshMat.opacity = 0.76 + mix * 0.22;
      c.group.position.y = 0.018 + mix * 0.3;
      c.routeGlowMat.opacity = mix * 0.92;
      c.innerCoreMat.opacity = mix * 0.72;
      if (mix > 0.02) {
        c.innerCore.rotation.y = elapsedMs * 0.0028;
        c.innerCore.rotation.x = elapsedMs * 0.0017;
      }
    }

    // ── PHASE 4 (5.0–6.0s) & PHASE 6 (9.0–10.0s): Vertical API ↔ Data Conduit ──
    const pReqData = rangeProgress(t, T.reqToDataStart, T.reqToDataEnd);
    const inReqData = t >= T.reqToDataStart && t < T.reqToDataEnd;
    const pResApi = rangeProgress(t, T.resToApiStart, T.resToApiEnd);
    const inResApi = t >= T.resToApiStart && t < T.resToApiEnd;

    pipeBot.glowMat.opacity = Math.max(
      inReqData ? bellPulse(pReqData) * 0.82 : 0,
      inResApi ? bellPulse(pResApi) * 0.85 : 0
    );

    // ── PHASE 5 (6.0–9.0s): Database Segment Highlight, Scan Ring & Flanking Server Read/Write ──
    const pDb = rangeProgress(t, T.dbProcStart, T.dbProcEnd);
    const inDb = t >= T.dbProcStart && t < T.dbProcEnd;
    const dbEnergy = inDb ? plateauEnvelope(pDb, 0.12, 0.82, 1.0) : 0;

    for (let i = 0; i < dbSegments.length; i++) {
      const seg = dbSegments[i];
      const segMix = i === activeSegIdx ? dbEnergy : dbEnergy * 0.18;
      seg.mat.color.copy(neutralDbColor).lerp(activeDbColor, segMix);
      seg.mat.emissive.copy(neutralEmissive).lerp(activeEmissive, i === activeSegIdx ? dbEnergy * 0.42 : 0);
      seg.edgeMat.opacity = 0.84 + segMix * 0.16;
    }

    if (inDb) {
      const activeSeg = dbSegments[activeSegIdx];
      scanRingMat.opacity = bellPulse(pDb) * 0.92;
      scanRing.position.y = activeSeg.centerY + Math.sin(pDb * Math.PI * 2) * (segH * 0.36);
      scanRing.rotation.y = pDb * Math.PI * 4.5;
    } else {
      scanRingMat.opacity = 0;
    }

    // Sequential server LED activation + read/write micro-packets shuttling DB ↔ Servers
    for (let sIdx = 0; sIdx < serverRuntimes.length; sIdx++) {
      const srv = serverRuntimes[sIdx];
      const srvPulse = inDb
        ? bellPulse(rangeProgress(pDb, sIdx * 0.14, Math.min(1, 0.78 + sIdx * 0.16)))
        : 0;
      srv.routeGlowMat.opacity = srvPulse * 0.85;

      for (let l = 0; l < srv.ledMats.length; l++) {
        const lm = srv.ledMats[l];
        if (inDb) {
          const ledU = rangeProgress(pDb, 0.08 + l * 0.18 + sIdx * 0.06, 0.65 + l * 0.12);
          const lit = bellPulse(clamp01(ledU));
          lm.color.copy(ivoryColor).lerp(activeOrangeColor, lit);
          lm.opacity = 0.35 + lit * 0.65;
        } else {
          lm.color.copy(ivoryColor);
          lm.opacity = 0.35;
        }
      }
    }

    const updateDbMicroPacket = (
      pkt: ReturnType<typeof createPacketOrb>,
      srv: ServerRuntime,
      startU: number,
      endU: number
    ) => {
      if (!inDb || pDb < startU || pDb > endU) {
        pkt.coreMat.opacity = 0;
        pkt.haloMat.opacity = 0;
        return;
      }
      const localU = rangeProgress(pDb, startU, endU);
      // Shuttle out to server (0..0.5) and back to database (0.5..1.0)
      const pingPong = localU < 0.5 ? easeInOutCubic(localU * 2) : 1 - easeInOutCubic((localU - 0.5) * 2);
      samplePath3D(srv.routePointsLocal, pingPong, scratchPkt);
      pkt.group.position.set(scratchPkt.x, yD + scratchPkt.y, scratchPkt.z);
      pkt.group.lookAt(camera.position);
      const fade = bellPulse(localU);
      pkt.coreMat.color.setHex(
        localU < 0.5 ? SCENE_3D_CONFIG.colors.accentOrange : SCENE_3D_CONFIG.colors.packetIvory
      );
      pkt.coreMat.opacity = Math.min(1, fade * 1.4);
      pkt.haloMat.opacity = fade * 0.65;
    };

    updateDbMicroPacket(dbPacketA, serverRuntimes[0], 0.12, 0.82);
    updateDbMicroPacket(dbPacketB, serverRuntimes[1], 0.24, 0.92);

    // ── PHASE 9 (12.5–14.0s): Interface Chart & Content Row Result Update (Seamless Loop) ──
    const pUiUp = rangeProgress(t, T.uiUpdateStart, T.uiUpdateEnd);
    const inUiUp = t >= T.uiUpdateStart && t <= T.uiUpdateEnd;
    const uiUpEnv = inUiUp ? plateauEnvelope(pUiUp, 0.22, 0.62, 1.0) : 0;

    for (let i = 0; i < chartBars.length; i++) {
      const b = chartBars[i];
      const staggered = inUiUp
        ? plateauEnvelope(
            clamp01(rangeProgress(pUiUp, i * 0.06, Math.min(1, 0.86 + i * 0.04))),
            0.25,
            0.58,
            1.0
          )
        : 0;
      b.mesh.scale.y = b.baseH + (b.targetH - b.baseH) * staggered;
      b.mat.color.copy(ivoryColor).lerp(i === 3 ? activeOrangeColor : accentGreenColor, staggered * 0.85);
    }

    for (let i = 0; i < resultRows.length; i++) {
      const r = resultRows[i];
      const rowPulse = inUiUp
        ? bellPulse(clamp01(rangeProgress(pUiUp, i * 0.12, Math.min(1, 0.68 + i * 0.12))))
        : 0;
      r.mat.emissive.copy(neutralEmissive).lerp(accentGreenColor, rowPulse * 0.65);
      r.group.position.y = 0.016 + rowPulse * 0.032;
    }

    // Hero card subtle completion highlight
    heroCard.edgeMat.opacity = 0.72 + uiUpEnv * 0.28;

    // ── MAIN REQUEST / RESPONSE PACKET 3D TRAJECTORY ──
    const activeCube = serviceCubes[activeCubeIdx];
    let pktOpacity = 0;
    let pktOrange = false;

    if (!reducedMotion) {
      if (inReqApi) {
        const u = easeInOutCubic(pReqApi);
        scratchV1.set(0, yI - 0.04, 0);
        scratchV2.set(0, yA + 0.18, 0);
        scratchPkt.lerpVectors(scratchV1, scratchV2, u);
        pktOpacity = Math.min(1, bellPulse(pReqApi) * 2.4);
        pktOrange = u > 0.5;
      } else if (inApiProc && pApiProc < 0.72) {
        const u = easeInOutCubic(rangeProgress(pApiProc, 0.0, 0.72));
        samplePath3D(activeCube.routePointsLocal, u, scratchPkt);
        scratchPkt.y += yA;
        pktOpacity = pApiProc > 0.58 ? 1 - rangeProgress(pApiProc, 0.58, 0.72) : 1;
        pktOrange = true;
      } else if (inReqData) {
        if (pReqData < 0.34) {
          const u = 1 - easeInOutCubic(rangeProgress(pReqData, 0.0, 0.34));
          samplePath3D(activeCube.routePointsLocal, u, scratchPkt);
          scratchPkt.y += yA;
          pktOpacity = rangeProgress(pReqData, 0.0, 0.12);
        } else {
          const u = easeInOutCubic(rangeProgress(pReqData, 0.34, 1.0));
          scratchV1.set(0, yA - 0.04, 0);
          scratchV2.set(0, yD + dbTotalH + 0.04, 0);
          scratchPkt.lerpVectors(scratchV1, scratchV2, u);
          pktOpacity = pReqData > 0.88 ? 1 - rangeProgress(pReqData, 0.88, 1.0) : 1;
        }
        pktOrange = true;
      } else if (inResApi) {
        const u = easeInOutCubic(pResApi);
        scratchV1.set(0, yD + dbTotalH + 0.04, 0);
        scratchV2.set(0, yA + 0.18, 0);
        scratchPkt.lerpVectors(scratchV1, scratchV2, u);
        pktOpacity = Math.min(1, bellPulse(pResApi) * 2.5);
        pktOrange = false;
      } else if (inResUi) {
        const u = easeInOutCubic(pResUi);
        scratchV1.set(0, yA + 0.18, 0);
        scratchV2.set(0, yI - 0.04, 0);
        scratchPkt.lerpVectors(scratchV1, scratchV2, u);
        pktOpacity = Math.min(1, bellPulse(pResUi) * 2.5);
        pktOrange = false;
      }
    }

    mainPacket.coreMat.opacity = pktOpacity;
    mainPacket.haloMat.opacity = pktOpacity * 0.72;
    if (pktOpacity > 0.01) {
      mainPacket.group.position.copy(scratchPkt);
      mainPacket.group.lookAt(camera.position);
      const col = pktOrange ? SCENE_3D_CONFIG.colors.accentOrange : SCENE_3D_CONFIG.colors.packetIvory;
      mainPacket.coreMat.color.setHex(col);
      mainPacket.haloMat.color.setHex(col);
    }

    // Update projected 2D coordinates for crisp vector layer labels
    projectLabels(yI, yA, yD);
  };

  /* ───────────────────────── Lifecycle, Visibility & Loop ───────────────────────── */
  let rafId = 0;
  let inView = true;
  let disposed = false;
  let lastTs = 0;
  // Start slightly into Cycle 0 (~3.6s) so on initial first paint the iconic active orange API cube is immediately recognizable, then smoothly flows through the full 14s continuous cycle!
  let elapsedMs = 3600;

  const renderOnce = () => {
    if (disposed) return;
    applyTimelineState(elapsedMs);
    renderer.render(scene, camera);
  };

  const loop = (ts: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(loop);
    if (!inView || document.hidden) {
      lastTs = ts;
      return;
    }
    const dt = lastTs ? Math.min(48, ts - lastTs) : 16.67;
    lastTs = ts;
    if (!reducedMotion) {
      elapsedMs += dt;
    }
    applyTimelineState(elapsedMs);
    renderer.render(scene, camera);
  };

  const ro = new ResizeObserver(() => {
    if (disposed) return;
    updateSize();
    renderOnce();
  });
  ro.observe(container);

  const io = new IntersectionObserver(
    ([entry]) => {
      inView = !!entry?.isIntersecting;
      if (inView) {
        lastTs = 0;
      }
    },
    { rootMargin: '140px 0px' }
  );
  io.observe(container);

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(rafId);
    onContextLost?.();
  };
  canvas.addEventListener('webglcontextlost', handleContextLost);

  // Initial synchronous frame + start continuous render loop
  renderOnce();
  if (!reducedMotion) {
    rafId = requestAnimationFrame(loop);
  }

  return {
    setReducedMotion(val: boolean) {
      reducedMotion = val;
      if (reducedMotion) {
        cancelAnimationFrame(rafId);
        renderOnce();
      } else {
        lastTs = 0;
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(loop);
      }
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
