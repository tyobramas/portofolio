import * as THREE from 'three';
import {
  API_SERVICE_CUBES,
  DATA_DB_SPEC,
  DATA_SERVER_UNITS,
  SCENE_3D_CONFIG,
} from './sceneConfig3D';
import {
  bellPulse,
  clamp01,
  easeInOutCubic,
  plateauEnvelope,
  rangeProgress,
} from './animationConfig';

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

/* ───────────────────── Procedural Studio IBL & PBR Textures ───────────────────── */

/** Detect software-emulated WebGL (e.g., SwiftShader / llvmpipe) to adaptively preserve smooth main-thread responsiveness */
function isSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Microsoft Basic Render|Mesa OffScreen/i.test(rendererStr);
  } catch {
    return false;
  }
}

/** Generate a lightweight studio lightbox environment map for realistic bevel catchlights */
function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x06291d);

  // Overhead warm ivory softbox (key reflection on top bevels)
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: 0xfffaf0, side: THREE.DoubleSide })
  );
  topBox.position.set(2, 9, 2);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Warm left-front studio strip light (sculpts rounded chamfers)
  const sideWarm = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshBasicMaterial({ color: 0xf5ecd9, side: THREE.DoubleSide })
  );
  sideWarm.position.set(9, 4, 7);
  sideWarm.lookAt(0, 0, 0);
  envScene.add(sideWarm);

  // Cool emerald rim reflector on back-left
  const rimGreen = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshBasicMaterial({ color: 0x45c989, side: THREE.DoubleSide })
  );
  rimGreen.position.set(-9, 3, -5);
  rimGreen.lookAt(0, 0, 0);
  envScene.add(rimGreen);

  // Subtle soft fill underneath
  const bottomBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: 0x104b36, side: THREE.DoubleSide })
  );
  bottomBounce.position.set(0, -8, 0);
  bottomBounce.rotation.x = -Math.PI / 2;
  envScene.add(bottomBounce);

  const envRT = pmrem.fromScene(envScene, 0.04);

  // Dispose temporary env scene geometries/materials + PMREM generator
  envScene.traverse((obj) => {
    if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
    const m = (obj as THREE.Mesh).material;
    if (m && !Array.isArray(m)) m.dispose();
  });
  pmrem.dispose();

  return envRT;
}

/** Deterministic PRNG for clean repeatable surface micro-grain textures */
function createSeededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fine matte ceramic / anodized bead-blasted micro-grain bump + roughness map */
function createMicroGrainTexture(size = 128): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const rand = createSeededRand(13372026);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(118 + rand() * 34);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

/** Directional brushed-metal texture for anodized chassis & metallic database platters */
function createBrushedMetalTexture(size = 128): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = createSeededRand(90012026);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y++) {
    const base = 112 + Math.floor(rand() * 32);
    ctx.fillStyle = `rgb(${base},${base},${base})`;
    ctx.fillRect(0, y, size, 1);
    if (rand() > 0.65) {
      const streak = 148 + Math.floor(rand() * 24);
      ctx.fillStyle = `rgba(${streak},${streak},${streak},0.35)`;
      ctx.fillRect(Math.floor(rand() * size * 0.4), y, Math.floor(size * (0.3 + rand() * 0.5)), 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

/** Soft radial ambient occlusion contact shadow texture placed under every 3D module */
function createContactShadowTexture(size = 128): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, size * 0.08, half, half, half);
  grad.addColorStop(0, 'rgba(2, 18, 12, 0.52)');
  grad.addColorStop(0.55, 'rgba(2, 18, 12, 0.22)');
  grad.addColorStop(1, 'rgba(2, 18, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/* ───────────────────── Sculpted Beveled 3D Geometry Builders ───────────────────── */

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

/** Build a tactile beveled rounded-corner 3D hardware tile/slab sitting flush on y = 0 */
function createBeveledBlockGeometry(
  width: number,
  height: number,
  depth: number,
  cornerRadius: number,
  bevelSize = 0.032,
  bevelSegments = 2,
  curveSegments = 10
): THREE.ExtrudeGeometry {
  const innerW = Math.max(0.05, width - bevelSize * 2);
  const innerD = Math.max(0.05, depth - bevelSize * 2);
  const innerH = Math.max(0.02, height - bevelSize * 2);
  const shape = createRoundedRectShape(innerW, innerD, Math.max(0.02, cornerRadius - bevelSize));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerH,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: Math.min(bevelSegments, 2),
    curveSegments,
  });
  // Extrude runs along +Z; rotate so block extrudes upward from y = 0 to y = height
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevelSize, 0);
  geo.computeVertexNormals();
  return geo;
}

/** Build a sculpted solid 3D platform slab with engraved blueprint grid & top chamfer catchlight */
function createSculptedPlate(opts: {
  color: number;
  rimLineColor: number;
  rimLineOpacity: number;
  gridColor: number;
  gridOpacity: number;
  roughness: number;
  metalness: number;
  bumpMap: THREE.Texture;
  bumpScale: number;
}): THREE.Group {
  const { width, depth, cornerRadius, thickness } = SCENE_3D_CONFIG.plate;
  const group = new THREE.Group();

  const slabGeo = createBeveledBlockGeometry(width, thickness, depth, cornerRadius, 0.045, 5);
  // Shift slab so its top face lies exactly at y = 0
  slabGeo.translate(0, -thickness, 0);

  const slabMat = new THREE.MeshStandardMaterial({
    color: opts.color,
    roughness: opts.roughness,
    metalness: opts.metalness,
    bumpMap: opts.bumpMap,
    bumpScale: opts.bumpScale,
    roughnessMap: opts.bumpMap,
    envMapIntensity: 1.15,
  });

  const slabMesh = new THREE.Mesh(slabGeo, slabMat);
  slabMesh.receiveShadow = true;
  slabMesh.castShadow = true;
  group.add(slabMesh);

  // Subtle engraved technical grid on upper surface (like machined ceramic/anodized board)
  const gridPts: THREE.Vector3[] = [];
  const half = width * 0.41;
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const pos = -half + (i / steps) * (half * 2);
    gridPts.push(new THREE.Vector3(pos, 0.004, -half), new THREE.Vector3(pos, 0.004, half));
    gridPts.push(new THREE.Vector3(-half, 0.004, pos), new THREE.Vector3(half, 0.004, pos));
  }
  const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPts);
  const gridMat = new THREE.LineBasicMaterial({
    color: opts.gridColor,
    transparent: true,
    opacity: opts.gridOpacity,
  });
  group.add(new THREE.LineSegments(gridGeo, gridMat));

  // Crisp subtle upper perimeter chamfer accent line
  const rimShape = createRoundedRectShape(width - 0.14, depth - 0.14, cornerRadius - 0.06);
  const rimPts = rimShape.getPoints(48).map((p) => new THREE.Vector3(p.x, 0.006, p.y));
  rimPts.push(rimPts[0].clone());
  const rimLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(rimPts),
    new THREE.LineBasicMaterial({
      color: opts.rimLineColor,
      transparent: true,
      opacity: opts.rimLineOpacity,
    })
  );
  group.add(rimLine);

  return group;
}

/** Add a grounded soft contact AO disc underneath a module */
function addContactShadow(
  parent: THREE.Object3D,
  w: number,
  d: number,
  x: number,
  z: number,
  aoTex: THREE.Texture,
  opacity = 0.65
) {
  const geo = new THREE.PlaneGeometry(w * 1.38, d * 1.38);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: aoTex,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, 0.005, z);
  parent.add(mesh);
}

/** Build physical 3D cylindrical conduit pipes along orthogonal waypoints (replaces 1px lines!) */
function createConduitPipeNetwork(
  waypoints: Array<[number, number]>,
  y: number,
  radius: number,
  baseMat: THREE.MeshStandardMaterial,
  glowMat: THREE.MeshStandardMaterial
): { baseGroup: THREE.Group; glowGroup: THREE.Group } {
  const baseGroup = new THREE.Group();
  const glowGroup = new THREE.Group();

  const elbowGeo = new THREE.SphereGeometry(radius * 1.08, 10, 10);
  const glowElbowGeo = new THREE.SphereGeometry(radius * 1.28, 10, 10);

  for (let i = 0; i < waypoints.length - 1; i++) {
    const [x1, z1] = waypoints[i];
    const [x2, z2] = waypoints[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 1e-4) continue;

    const cylGeo = new THREE.CylinderGeometry(radius, radius, len, 10);
    cylGeo.rotateZ(Math.PI / 2);
    const seg = new THREE.Mesh(cylGeo, baseMat);
    seg.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    seg.rotation.y = -Math.atan2(dz, dx);
    seg.castShadow = true;
    baseGroup.add(seg);

    const gCylGeo = new THREE.CylinderGeometry(radius * 1.25, radius * 1.25, len, 10);
    gCylGeo.rotateZ(Math.PI / 2);
    const gSeg = new THREE.Mesh(gCylGeo, glowMat);
    gSeg.position.copy(seg.position);
    gSeg.rotation.copy(seg.rotation);
    glowGroup.add(gSeg);

    if (i > 0) {
      const elbow = new THREE.Mesh(elbowGeo, baseMat);
      elbow.position.set(x1, y, z1);
      baseGroup.add(elbow);

      const gElbow = new THREE.Mesh(glowElbowGeo, glowMat);
      gElbow.position.set(x1, y, z1);
      glowGroup.add(gElbow);
    }
  }

  return { baseGroup, glowGroup };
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
  const coreGeo = new THREE.SphereGeometry(0.088 * scale, 16, 16);
  const coreMat = new THREE.MeshBasicMaterial({
    color: SCENE_3D_CONFIG.colors.packetIvory,
    transparent: true,
    opacity: 0,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.renderOrder = 80;
  group.add(core);

  const haloGeo = new THREE.RingGeometry(0.125 * scale, 0.16 * scale, 24);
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

/* ───────────────────────── Main PBR 3D Scene Builder ───────────────────────── */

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
  const softwareGl = isSoftwareWebGL(renderer);
  const liteQuality = softwareGl || isMobile;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(
    softwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2)
  );
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = liteQuality ? 1.16 : 1.12;
  renderer.shadowMap.enabled = !liteQuality;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = !liteQuality;

  const scene = new THREE.Scene();

  // Studio IBL Environment Map on desktop hardware GPU (on compact mobile / software WebGL, 3-point studio lighting + radial AO shadows keeps load ultra-light)
  const envRT = liteQuality ? null : createStudioEnvironment(renderer);
  if (envRT) {
    scene.environment = envRT.texture;
  }

  // Shared procedural surface textures (tileable 64px maps are 4x faster to synthesize & identical on screen)
  const microGrainTex = createMicroGrainTexture(64);
  const brushedMetalTex = createBrushedMetalTexture(64);
  const contactAoTex = createContactShadowTexture(64);

  // OrthographicCamera with mathematically consistent isometric projection
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 80);
  camera.position.set(...SCENE_3D_CONFIG.camera.position);
  camera.lookAt(...SCENE_3D_CONFIG.camera.lookAt);

  // Coherent Studio Lighting Rig (Key + Soft Shadows + Fill + Rim)
  const hemiLight = new THREE.HemisphereLight(0xfff9ee, 0x05281b, liteQuality ? 1.1 : 0.92);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff5e4, liteQuality ? 1.65 : 1.55);
  keyLight.position.set(8.5, 16, 10.5);
  keyLight.castShadow = !liteQuality;
  if (!liteQuality) {
    const shadowSize = 768;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 36;
    const sBound = 6.2;
    keyLight.shadow.camera.left = -sBound;
    keyLight.shadow.camera.right = sBound;
    keyLight.shadow.camera.top = sBound;
    keyLight.shadow.camera.bottom = -sBound;
    keyLight.shadow.bias = -0.0008;
    keyLight.shadow.radius = 3.0;
  }
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x52c48c, 0.58);
  fillLight.position.set(-10, 7, -8);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xf7f3e8, 0.48);
  rimLight.position.set(-5, 11, 13);
  scene.add(rimLight);

  const root = new THREE.Group();
  scene.add(root);

  /* ═══════════════════════════════════════════════════════════════════════════
     LAYER 1 — INTERFACE (Warm Satin Ivory Ceramic Slab + Tactile 3D UI Modules)
     ═══════════════════════════════════════════════════════════════════════════ */
  const interfaceGroup = new THREE.Group();
  interfaceGroup.position.y = SCENE_3D_CONFIG.elevations.interface;
  root.add(interfaceGroup);

  interfaceGroup.add(
    createSculptedPlate({
      color: SCENE_3D_CONFIG.colors.ivoryCeramic,
      rimLineColor: 0xffffff,
      rimLineOpacity: 0.65,
      gridColor: 0xc8bfa9,
      gridOpacity: 0.34,
      roughness: 0.52,
      metalness: 0.04,
      bumpMap: microGrainTex,
      bumpScale: 0.006,
    })
  );

  // Shared satin ivory tile material for crisp elevated UI panels
  const uiTileMat = new THREE.MeshStandardMaterial({
    color: SCENE_3D_CONFIG.colors.ivoryTile,
    roughness: 0.42,
    metalness: 0.04,
    bumpMap: microGrainTex,
    bumpScale: 0.004,
  });

  const uiTrimDarkMat = new THREE.MeshStandardMaterial({
    color: 0x0b4832,
    roughness: 0.35,
    metalness: 0.2,
  });

  // 1A. Sculpted Upright Frosted-Glass Analytics Screen Stand (back-right, inspired by Image 2!)
  const chartStandGroup = new THREE.Group();
  chartStandGroup.position.set(0.68, 0, -1.08);
  interfaceGroup.add(chartStandGroup);
  addContactShadow(interfaceGroup, 1.85, 0.95, 0.68, -1.08, contactAoTex, 0.35);

  // Base pedestal for the analytics card
  const chartPedestal = new THREE.Mesh(
    createBeveledBlockGeometry(1.75, 0.14, 0.92, 0.16, 0.024, 3),
    uiTileMat
  );
  chartPedestal.castShadow = true;
  chartPedestal.receiveShadow = true;
  chartStandGroup.add(chartPedestal);

  // Frosted acrylic upright backplate behind 3D bars (single-pass translucent PBR avoids expensive second-pass transmission FBO)
  const screenGlassGeo = createBeveledBlockGeometry(1.62, 0.08, 0.98, 0.14, 0.018, 2);
  screenGlassGeo.rotateX(Math.PI / 2); // stand upright along Z
  const screenGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4efe3,
    roughness: 0.18,
    metalness: 0.06,
    clearcoat: 0.65,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.25,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  const screenGlass = new THREE.Mesh(screenGlassGeo, screenGlassMat);
  screenGlass.position.set(0, 0.6, -0.34);
  screenGlass.castShadow = true;
  chartStandGroup.add(screenGlass);

  // 4 Physical 3D Extruded Bar-Chart Columns sitting on the pedestal
  const chartBarBaseHeights = [0.24, 0.38, 0.3, 0.48];
  const chartBarTargetHeights = [0.42, 0.64, 0.54, 0.78];
  const chartBars: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
    baseH: number;
    targetH: number;
  }> = [];
  const barUnitGeo = createBeveledBlockGeometry(0.22, 1.0, 0.22, 0.045, 0.016, 3);

  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: i === 3 ? SCENE_3D_CONFIG.colors.accentGreen : 0x166d4a,
      emissive: 0x052c1d,
      emissiveIntensity: 0.2,
      roughness: 0.28,
      metalness: 0.12,
    });
    const bar = new THREE.Mesh(barUnitGeo, mat);
    bar.position.set(-0.46 + i * 0.31, 0.14, 0.04);
    bar.scale.y = chartBarBaseHeights[i];
    bar.castShadow = true;
    bar.receiveShadow = true;
    chartStandGroup.add(bar);
    chartBars.push({
      mesh: bar,
      mat,
      baseH: chartBarBaseHeights[i],
      targetH: chartBarTargetHeights[i],
    });
  }

  // 1B. Sculpted Upright Mini Status / Profile Card on Back-Left
  addContactShadow(interfaceGroup, 1.25, 0.9, -1.12, -1.05, contactAoTex, 0.32);
  const miniScreenPedestal = new THREE.Mesh(
    createBeveledBlockGeometry(1.18, 0.14, 0.88, 0.15, 0.022, 3),
    uiTileMat
  );
  miniScreenPedestal.position.set(-1.12, 0, -1.05);
  miniScreenPedestal.castShadow = true;
  miniScreenPedestal.receiveShadow = true;
  interfaceGroup.add(miniScreenPedestal);

  // 3 physical control dots + header strip on left mini-card
  const dotGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.04, 14);
  [-1.44, -1.27, -1.1].forEach((dx, idx) => {
    const dot = new THREE.Mesh(
      dotGeo,
      idx === 0
        ? new THREE.MeshStandardMaterial({ color: SCENE_3D_CONFIG.colors.accentOrange, roughness: 0.35 })
        : uiTrimDarkMat
    );
    dot.position.set(dx, 0.16, -1.28);
    interfaceGroup.add(dot);
  });

  // Mini Donut / Metric Ring standing on left pedestal
  const miniRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.045, 12, 28),
    new THREE.MeshStandardMaterial({
      color: SCENE_3D_CONFIG.colors.accentGreen,
      roughness: 0.3,
      metalness: 0.15,
    })
  );
  miniRing.rotation.x = Math.PI / 2;
  miniRing.position.set(-1.12, 0.18, -0.9);
  miniRing.castShadow = true;
  interfaceGroup.add(miniRing);

  // 1C. Tactile Input Field Tile (Front-Left) + 3 Progressive 3D Typing Bars
  addContactShadow(interfaceGroup, 1.88, 0.72, -0.82, 0.24, contactAoTex, 0.3);
  const inputTileMat = new THREE.MeshStandardMaterial({
    color: SCENE_3D_CONFIG.colors.ivoryTile,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.4,
    metalness: 0.05,
    bumpMap: microGrainTex,
    bumpScale: 0.004,
  });
  const inputTile = new THREE.Mesh(
    createBeveledBlockGeometry(1.86, 0.16, 0.68, 0.14, 0.024, 3),
    inputTileMat
  );
  inputTile.position.set(-0.82, 0, 0.24);
  inputTile.castShadow = true;
  inputTile.receiveShadow = true;
  interfaceGroup.add(inputTile);

  const typingBars: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; maxW: number }> = [];
  const typingLineGeo = new THREE.BoxGeometry(1, 0.036, 0.085);
  typingLineGeo.translate(0.5, 0, 0);
  const typingSpecs = [
    { x: -1.56, z: 0.08, maxW: 1.24 },
    { x: -1.56, z: 0.24, maxW: 0.92 },
    { x: -1.56, z: 0.4, maxW: 0.6 },
  ];
  for (const spec of typingSpecs) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x0b4c35,
      emissive: 0x083b28,
      emissiveIntensity: 0.15,
      roughness: 0.35,
      transparent: true,
      opacity: 0.45,
    });
    const m = new THREE.Mesh(typingLineGeo, mat);
    m.position.set(spec.x, 0.18, spec.z);
    m.scale.x = 0.08;
    interfaceGroup.add(m);
    typingBars.push({ mesh: m, mat, maxW: spec.maxW });
  }

  // 1D. Physical Sculpted Submit Keycap Button (turns rich orange & depresses into ceramic base!)
  addContactShadow(interfaceGroup, 1.08, 0.56, -1.16, 1.22, contactAoTex, 0.36);
  const submitMat = new THREE.MeshStandardMaterial({
    color: 0x0f754d,
    emissive: 0x04291b,
    emissiveIntensity: 0.2,
    roughness: 0.3,
    metalness: 0.12,
    bumpMap: microGrainTex,
    bumpScale: 0.003,
  });
  const submitMesh = new THREE.Mesh(
    createBeveledBlockGeometry(1.04, 0.24, 0.52, 0.12, 0.028, 4),
    submitMat
  );
  submitMesh.position.set(-1.16, 0, 1.22);
  submitMesh.castShadow = true;
  submitMesh.receiveShadow = true;
  interfaceGroup.add(submitMesh);

  // Subtle 3D Metallic Loading Torus beside Submit Button
  const loaderGeo = new THREE.TorusGeometry(0.14, 0.032, 12, 28, Math.PI * 1.45);
  loaderGeo.rotateX(Math.PI / 2);
  const loaderMat = new THREE.MeshStandardMaterial({
    color: SCENE_3D_CONFIG.colors.accentOrange,
    emissive: SCENE_3D_CONFIG.colors.orangeEmissive,
    emissiveIntensity: 0.5,
    roughness: 0.28,
    metalness: 0.2,
    transparent: true,
    opacity: 0,
  });
  const loaderRing = new THREE.Mesh(loaderGeo, loaderMat);
  loaderRing.position.set(-0.34, 0.14, 1.22);
  interfaceGroup.add(loaderRing);

  // 1E. Tactile Result Row Tiles (Front-Right, lift & glow subtly on response!)
  const resultRows: Array<{
    group: THREE.Group;
    badgeMat: THREE.MeshStandardMaterial;
    tileMat: THREE.MeshStandardMaterial;
  }> = [];
  for (let i = 0; i < 3; i++) {
    const rz = 0.22 + i * 0.48;
    addContactShadow(interfaceGroup, 1.42, 0.38, 1.02, rz, contactAoTex, 0.28);
    const rg = new THREE.Group();
    rg.position.set(1.02, 0, rz);

    const tMat = new THREE.MeshStandardMaterial({
      color: SCENE_3D_CONFIG.colors.ivoryTile,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.42,
      metalness: 0.05,
    });
    const rMesh = new THREE.Mesh(
      createBeveledBlockGeometry(1.38, 0.14, 0.34, 0.09, 0.02, 3),
      tMat
    );
    rMesh.castShadow = true;
    rMesh.receiveShadow = true;
    rg.add(rMesh);

    const bMat = new THREE.MeshStandardMaterial({
      color: 0x167850,
      emissive: 0x073b26,
      emissiveIntensity: 0.2,
      roughness: 0.3,
    });
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), bMat);
    dot.position.set(-0.48, 0.16, 0);
    rg.add(dot);

    const lineBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.032, 0.065),
      new THREE.MeshStandardMaterial({ color: 0x9aa69e, roughness: 0.45 })
    );
    lineBar.position.set(0.08, 0.16, 0);
    rg.add(lineBar);

    interfaceGroup.add(rg);
    resultRows.push({ group: rg, badgeMat: bMat, tileMat: tMat });
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     LAYER 2 — API (Anodized Dark-Emerald Slab + Sculpted Hardware Chips + 3D Tubes)
     ═══════════════════════════════════════════════════════════════════════════ */
  const apiGroup = new THREE.Group();
  apiGroup.position.y = SCENE_3D_CONFIG.elevations.api;
  root.add(apiGroup);

  apiGroup.add(
    createSculptedPlate({
      color: SCENE_3D_CONFIG.colors.anodizedMid,
      rimLineColor: SCENE_3D_CONFIG.colors.ivoryLine,
      rimLineOpacity: 0.36,
      gridColor: 0x2a7a5a,
      gridOpacity: 0.22,
      roughness: 0.34,
      metalness: 0.36,
      bumpMap: brushedMetalTex,
      bumpScale: 0.008,
    })
  );

  // Central Sculpted API Gateway Core Chip with Brushed Metallic Rim + Glowing Core Gem
  addContactShadow(apiGroup, 1.05, 1.05, 0, 0, contactAoTex, 0.65);
  const gatewayGroup = new THREE.Group();
  apiGroup.add(gatewayGroup);

  const gwBodyMat = new THREE.MeshStandardMaterial({
    color: 0x082a1e,
    roughness: 0.28,
    metalness: 0.45,
    bumpMap: brushedMetalTex,
    bumpScale: 0.006,
  });
  const gwBody = new THREE.Mesh(
    createBeveledBlockGeometry(0.98, 0.32, 0.98, 0.2, 0.035, 4),
    gwBodyMat
  );
  gwBody.castShadow = true;
  gwBody.receiveShadow = true;
  gatewayGroup.add(gwBody);

  // Metallic bezel ring on top of Gateway
  const gwRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.03, 12, 32),
    new THREE.MeshStandardMaterial({
      color: SCENE_3D_CONFIG.colors.titaniumTrim,
      roughness: 0.22,
      metalness: 0.78,
    })
  );
  gwRim.rotation.x = Math.PI / 2;
  gwRim.position.y = 0.33;
  gatewayGroup.add(gwRim);

  // Glowing emerald/ivory central routing core
  const gwCoreMat = new THREE.MeshStandardMaterial({
    color: SCENE_3D_CONFIG.colors.accentGreenSoft,
    emissive: SCENE_3D_CONFIG.colors.accentGreen,
    emissiveIntensity: 0.75,
    roughness: 0.2,
    metalness: 0.1,
  });
  const gwCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), gwCoreMat);
  gwCore.position.y = 0.38;
  gatewayGroup.add(gwCore);

  // Expanding pulse ring on Gateway base
  const gwPulseGeo = new THREE.RingGeometry(0.52, 0.6, 32);
  gwPulseGeo.rotateX(-Math.PI / 2);
  const gwPulseMat = new THREE.MeshBasicMaterial({
    color: SCENE_3D_CONFIG.colors.accentOrange,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const gwPulse = new THREE.Mesh(gwPulseGeo, gwPulseMat);
  gwPulse.position.y = 0.025;
  apiGroup.add(gwPulse);

  // Shared 3D conduit tube base material (satin titanium-emerald pipe)
  const conduitBaseMat = new THREE.MeshStandardMaterial({
    color: 0x3f755f,
    roughness: 0.3,
    metalness: 0.55,
  });

  // Build 5 Sculpted Beveled Service Chips + Physical 3D Conduit Pipes
  interface ServiceChipRuntime {
    spec: (typeof API_SERVICE_CUBES)[number];
    group: THREE.Group;
    bodyMat: THREE.MeshStandardMaterial;
    ledMat: THREE.MeshStandardMaterial;
    capRing: THREE.Mesh;
    capRingMat: THREE.MeshStandardMaterial;
    routeGlowMat: THREE.MeshStandardMaterial;
    routePointsLocal: THREE.Vector3[];
  }
  const serviceChips: ServiceChipRuntime[] = [];

  for (const spec of API_SERVICE_CUBES) {
    // Physical 3D cylindrical conduit pipe connecting Gateway -> Service Chip
    const routeGlowMat = new THREE.MeshStandardMaterial({
      color: SCENE_3D_CONFIG.colors.accentOrange,
      emissive: SCENE_3D_CONFIG.colors.accentOrange,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      transparent: true,
      opacity: 0,
    });
    const pipes = createConduitPipeNetwork(spec.route, 0.036, 0.028, conduitBaseMat, routeGlowMat);
    apiGroup.add(pipes.baseGroup, pipes.glowGroup);

    // Grounded contact shadow on the anodized plate
    addContactShadow(apiGroup, spec.size, spec.size, spec.x, spec.z, contactAoTex, 0.65);

    const chipGroup = new THREE.Group();
    chipGroup.position.set(spec.x, 0, spec.z);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: SCENE_3D_CONFIG.colors.anodizedChip,
      emissive: 0x031a11,
      emissiveIntensity: 0.2,
      roughness: 0.3,
      metalness: 0.36,
      bumpMap: microGrainTex,
      bumpScale: 0.005,
    });
    const body = new THREE.Mesh(
      createBeveledBlockGeometry(spec.size, spec.height, spec.size, 0.14, 0.03, 4),
      bodyMat
    );
    body.castShadow = true;
    body.receiveShadow = true;
    chipGroup.add(body);

    // Subtle metallic top socket ring / heatspreader emblem
    const capRingMat = new THREE.MeshStandardMaterial({
      color: 0xd8dfd9,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.25,
      metalness: 0.72,
    });
    const capRing = new THREE.Mesh(
      new THREE.TorusGeometry(spec.size * 0.21, 0.022, 10, 24),
      capRingMat
    );
    capRing.rotation.x = Math.PI / 2;
    capRing.position.y = spec.height + 0.015;
    chipGroup.add(capRing);

    // Corner micro-LED dot on top of chip
    const ledMat = new THREE.MeshStandardMaterial({
      color: SCENE_3D_CONFIG.colors.accentGreenSoft,
      emissive: SCENE_3D_CONFIG.colors.accentGreen,
      emissiveIntensity: 0.6,
      roughness: 0.25,
    });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), ledMat);
    led.position.set(spec.size * 0.28, spec.height + 0.015, spec.size * 0.28);
    chipGroup.add(led);

    apiGroup.add(chipGroup);

    serviceChips.push({
      spec,
      group: chipGroup,
      bodyMat,
      ledMat,
      capRing,
      capRingMat,
      routeGlowMat,
      routePointsLocal: spec.route.map(([x, z]) => new THREE.Vector3(x, 0.08, z)),
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     LAYER 3 — DATA (Dark Anodized Chassis + Brushed Metallic DB Platters + Servers)
     ═══════════════════════════════════════════════════════════════════════════ */
  const dataGroup = new THREE.Group();
  dataGroup.position.y = SCENE_3D_CONFIG.elevations.data;
  root.add(dataGroup);

  dataGroup.add(
    createSculptedPlate({
      color: SCENE_3D_CONFIG.colors.anodizedDark,
      rimLineColor: SCENE_3D_CONFIG.colors.ivoryLine,
      rimLineOpacity: 0.28,
      gridColor: 0x22664b,
      gridOpacity: 0.18,
      roughness: 0.38,
      metalness: 0.4,
      bumpMap: brushedMetalTex,
      bumpScale: 0.009,
    })
  );

  // Central 3-Platter Brushed Metallic Database Cylinder with Recessed Dark Collars
  const { radius: dbR, segmentHeight: segH, segmentGap: segGap, segments: segCount } = DATA_DB_SPEC;
  const dbTotalH = segCount * segH + (segCount - 1) * segGap;
  addContactShadow(dataGroup, dbR * 2.15, dbR * 2.15, 0, 0, contactAoTex, 0.72);

  // Inner dark metallic core shaft connecting the 3 platters
  const dbCoreShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(dbR * 0.84, dbR * 0.84, dbTotalH - 0.04, 36),
    new THREE.MeshStandardMaterial({
      color: 0x041a12,
      roughness: 0.4,
      metalness: 0.6,
    })
  );
  dbCoreShaft.position.y = dbTotalH / 2;
  dataGroup.add(dbCoreShaft);

  const dbSegments: Array<{
    mat: THREE.MeshStandardMaterial;
    collarMat: THREE.MeshStandardMaterial;
    centerY: number;
  }> = [];

  for (let i = 0; i < segCount; i++) {
    const segCenterY = segH / 2 + i * (segH + segGap);

    // Beveled metallic storage platter (LatheGeometry for smooth rounded top/bottom chamfers!)
    const bevel = 0.032;
    const lathePts = [
      new THREE.Vector2(0, -segH / 2),
      new THREE.Vector2(dbR - bevel, -segH / 2),
      new THREE.Vector2(dbR, -segH / 2 + bevel),
      new THREE.Vector2(dbR, segH / 2 - bevel),
      new THREE.Vector2(dbR - bevel, segH / 2),
      new THREE.Vector2(0, segH / 2),
    ];
    const platterGeo = new THREE.LatheGeometry(lathePts, 48);
    const platterMat = new THREE.MeshStandardMaterial({
      color: 0x144e39,
      emissive: 0x031a11,
      emissiveIntensity: 0.2,
      roughness: 0.28,
      metalness: 0.56,
      bumpMap: brushedMetalTex,
      bumpScale: 0.007,
    });
    const platterMesh = new THREE.Mesh(platterGeo, platterMat);
    platterMesh.position.y = segCenterY;
    platterMesh.castShadow = true;
    platterMesh.receiveShadow = true;
    dataGroup.add(platterMesh);

    // Brushed titanium trim ring seated on the upper chamfer of each platter
    const collarMat = new THREE.MeshStandardMaterial({
      color: SCENE_3D_CONFIG.colors.titaniumTrim,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.22,
      metalness: 0.78,
    });
    const collarRing = new THREE.Mesh(
      new THREE.TorusGeometry(dbR - 0.012, 0.015, 10, 48),
      collarMat
    );
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.y = segCenterY + segH / 2 - 0.01;
    dataGroup.add(collarRing);

    dbSegments.push({ mat: platterMat, collarMat, centerY: segCenterY });
  }

  // Brushed metallic concentric cap hub on top of DB
  const topCapRing = new THREE.Mesh(
    new THREE.TorusGeometry(dbR * 0.52, 0.018, 10, 36),
    new THREE.MeshStandardMaterial({
      color: SCENE_3D_CONFIG.colors.ivoryLine,
      roughness: 0.25,
      metalness: 0.72,
    })
  );
  topCapRing.rotation.x = Math.PI / 2;
  topCapRing.position.y = dbTotalH + 0.008;
  dataGroup.add(topCapRing);

  // Active 3D Cylindrical Scan Ring sweeping around active storage platter
  const scanRingGeo = new THREE.TorusGeometry(dbR + 0.05, 0.026, 12, 48, Math.PI * 1.15);
  scanRingGeo.rotateX(Math.PI / 2);
  const scanRingMat = new THREE.MeshStandardMaterial({
    color: SCENE_3D_CONFIG.colors.accentOrange,
    emissive: SCENE_3D_CONFIG.colors.accentOrange,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    transparent: true,
    opacity: 0,
  });
  const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
  scanRing.position.y = dbSegments[1].centerY;
  dataGroup.add(scanRing);

  // Two Sculpted Beveled Server Rack Towers + Physical 3D Storage Conduits + Sequential LEDs
  interface ServerRuntime {
    routePointsLocal: THREE.Vector3[];
    routeGlowMat: THREE.MeshStandardMaterial;
    ledMats: THREE.MeshStandardMaterial[];
  }
  const serverRuntimes: ServerRuntime[] = [];
  const ledGeo = new THREE.SphereGeometry(0.034, 10, 10);

  for (const srv of DATA_SERVER_UNITS) {
    const routeGlowMat = new THREE.MeshStandardMaterial({
      color: SCENE_3D_CONFIG.colors.accentOrange,
      emissive: SCENE_3D_CONFIG.colors.accentOrange,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      transparent: true,
      opacity: 0,
    });
    const pipes = createConduitPipeNetwork(srv.route, 0.036, 0.026, conduitBaseMat, routeGlowMat);
    dataGroup.add(pipes.baseGroup, pipes.glowGroup);

    addContactShadow(dataGroup, srv.w, srv.d, srv.x, srv.z, contactAoTex, 0.65);

    const srvGroup = new THREE.Group();
    srvGroup.position.set(srv.x, 0, srv.z);

    // 2-tier stacked brushed server blade enclosures for authentic hardware realism
    const tierH = (srv.h - 0.04) / 2;
    for (let t = 0; t < 2; t++) {
      const blade = new THREE.Mesh(
        createBeveledBlockGeometry(srv.w, tierH, srv.d, 0.1, 0.024, 3),
        new THREE.MeshStandardMaterial({
          color: 0x0f3f2d,
          roughness: 0.32,
          metalness: 0.48,
          bumpMap: brushedMetalTex,
          bumpScale: 0.006,
        })
      );
      blade.position.y = t * (tierH + 0.04);
      blade.castShadow = true;
      blade.receiveShadow = true;
      srvGroup.add(blade);
    }

    // Recessed ventilation bay strips on front face
    const ventMat = new THREE.MeshStandardMaterial({
      color: 0x041911,
      roughness: 0.55,
      metalness: 0.3,
    });
    for (let v = 0; v < 3; v++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(srv.w * 0.46, 0.035, 0.02), ventMat);
      vent.position.set(-srv.w * 0.12, 0.14 + v * 0.16, srv.d / 2 + 0.004);
      srvGroup.add(vent);
    }

    // 3 status LEDs per server unit
    const ledMats: THREE.MeshStandardMaterial[] = [];
    for (let l = 0; l < 3; l++) {
      const lm = new THREE.MeshStandardMaterial({
        color: SCENE_3D_CONFIG.colors.accentGreenSoft,
        emissive: SCENE_3D_CONFIG.colors.accentGreen,
        emissiveIntensity: 0.35,
        roughness: 0.25,
      });
      const led = new THREE.Mesh(ledGeo, lm);
      led.position.set(srv.w * 0.28, 0.14 + l * 0.16, srv.d / 2 + 0.012);
      srvGroup.add(led);
      ledMats.push(lm);
    }

    dataGroup.add(srvGroup);
    serverRuntimes.push({
      routePointsLocal: srv.route.map(([x, z]) => new THREE.Vector3(x, 0.075, z)),
      routeGlowMat,
      ledMats,
    });
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     DYNAMIC VERTICAL LIGHT-CONDUIT PILLARS & ALIGNMENT LINES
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
    gapSize: 0.13,
    transparent: true,
    opacity: 0.26,
  });

  for (const pillar of SCENE_3D_CONFIG.cornerPillars) {
    for (const seg of ['top', 'bot'] as const) {
      const positions = new Float32Array(6);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const line = new THREE.Line(geo, cornerLineMat);
      root.add(line);
      cornerDashedLines.push({ line, positions, x: pillar.x, z: pillar.z, segment: seg });
    }
  }

  // Translucent physical 3D vertical light-conduit columns linking Interface ↔ API ↔ Data
  const makeVerticalConduit = () => {
    const baseMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 1, 12),
      new THREE.MeshStandardMaterial({
        color: SCENE_3D_CONFIG.colors.accentGreenSoft,
        emissive: SCENE_3D_CONFIG.colors.accentGreen,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    );
    root.add(baseMesh);

    const glowMat = new THREE.MeshBasicMaterial({
      color: SCENE_3D_CONFIG.colors.ivoryBright,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const glowMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 1, 12), glowMat);
    root.add(glowMesh);

    return { baseMesh, glowMesh, glowMat };
  };

  const conduitTop = makeVerticalConduit();
  const conduitBot = makeVerticalConduit();

  // Pooled 3D Data Packets
  const mainPacket = createPacketOrb(1.0);
  root.add(mainPacket.group);
  const dbPacketA = createPacketOrb(0.68);
  const dbPacketB = createPacketOrb(0.68);
  root.add(dbPacketA.group, dbPacketB.group);

  /* ───────────────────────── Dynamic Bounding-Box Camera Framing ───────────────────────── */
  let viewportW = 1;
  let viewportH = 1;

  // Scratch vectors & colors (zero per-frame allocation)
  const scratchV1 = new THREE.Vector3();
  const scratchV2 = new THREE.Vector3();
  const scratchPkt = new THREE.Vector3();
  const labelWorldI = new THREE.Vector3();
  const labelWorldA = new THREE.Vector3();
  const labelWorldD = new THREE.Vector3();

  const neutralChipCol = new THREE.Color(SCENE_3D_CONFIG.colors.anodizedChip);
  const activeOrangeCol = new THREE.Color(SCENE_3D_CONFIG.colors.accentOrange);
  const neutralEmissive = new THREE.Color(0x031a11);
  const activeEmissive = new THREE.Color(SCENE_3D_CONFIG.colors.orangeEmissive);
  const neutralDbCol = new THREE.Color(0x144e39);
  const activeDbCol = new THREE.Color(0x1d7c58);
  const submitIdleCol = new THREE.Color(0x0f754d);
  const accentGreenCol = new THREE.Color(SCENE_3D_CONFIG.colors.accentGreen);
  const accentGreenSoftCol = new THREE.Color(SCENE_3D_CONFIG.colors.accentGreenSoft);
  const barBaseCol = new THREE.Color(0x166d4a);
  const titaniumCol = new THREE.Color(SCENE_3D_CONFIG.colors.titaniumTrim);

  const computeSceneCameraBounds = () => {
    const box = new THREE.Box3(
      new THREE.Vector3(-2.5, SCENE_3D_CONFIG.elevations.data - 0.42, -2.5),
      new THREE.Vector3(2.95, SCENE_3D_CONFIG.elevations.interface + 1.15, 2.5)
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
    const plateT = SCENE_3D_CONFIG.plate.thickness;
    for (const c of cornerDashedLines) {
      const yTop = c.segment === 'top' ? yI - plateT : yA - plateT;
      const yBot = c.segment === 'top' ? yA : yD;
      c.positions[0] = c.x;
      c.positions[1] = yTop;
      c.positions[2] = c.z;
      c.positions[3] = c.x;
      c.positions[4] = yBot;
      c.positions[5] = c.z;
      (c.line.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      c.line.computeLineDistances();
    }

    // Lock vertical 3D light conduits precisely between moving layers
    const topStart = yI - plateT;
    const topEnd = yA + 0.34;
    const topLen = Math.max(0.1, topStart - topEnd);
    conduitTop.baseMesh.scale.set(1, topLen, 1);
    conduitTop.baseMesh.position.set(0, (topStart + topEnd) / 2, 0);
    conduitTop.glowMesh.scale.set(1, topLen, 1);
    conduitTop.glowMesh.position.set(0, (topStart + topEnd) / 2, 0);

    const botStart = yA - plateT;
    const botEnd = yD + dbTotalH;
    const botLen = Math.max(0.1, botStart - botEnd);
    conduitBot.baseMesh.scale.set(1, botLen, 1);
    conduitBot.baseMesh.position.set(0, (botStart + botEnd) / 2, 0);
    conduitBot.glowMesh.scale.set(1, botLen, 1);
    conduitBot.glowMesh.position.set(0, (botStart + botEnd) / 2, 0);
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
    labelWorldI.set(aI.x, yI - 0.04, aI.z);
    labelWorldA.set(aA.x, yA - 0.04, aA.z);
    labelWorldD.set(aD.x, yD - 0.04, aD.z);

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

  /* ───────────────────────── Master 14-Second Synchronized Timeline ───────────────────────── */

  const applyTimelineState = (elapsedMs: number) => {
    const T = SCENE_3D_CONFIG.timeline;
    const cycleIndex = Math.floor(elapsedMs / T.durationMs);
    const activeChipIdx = cycleIndex % serviceChips.length;
    const activeSegIdx = cycleIndex % dbSegments.length;
    const t = (elapsedMs % T.durationMs) / T.durationMs;

    // 1. Subtle Phase-Shifted Ambient Float (1.0 / 0.7 / 0.4)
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

    inputTileMat.emissive.copy(accentGreenCol);
    inputTileMat.emissiveIntensity = inputEnergy * 0.16;

    for (let i = 0; i < typingBars.length; i++) {
      const bar = typingBars[i];
      const start = 0.08 + i * 0.18;
      const end = start + 0.36;
      const grow = inP1 ? easeInOutCubic(rangeProgress(p1, start, end)) : 0;
      const holdFade = inP1 ? (p1 > 0.85 ? 1 - rangeProgress(p1, 0.85, 1.0) : 1) : 0;
      const val = grow * holdFade;
      bar.mesh.scale.x = Math.max(0.08, bar.maxW * (0.14 + val * 0.86));
      bar.mat.opacity = 0.32 + val * 0.68;
    }

    const submitEnergy = inP1 ? bellPulse(rangeProgress(p1, 0.5, 0.98)) : 0;
    submitMat.color.copy(submitIdleCol).lerp(activeOrangeCol, submitEnergy);
    submitMat.emissive.copy(neutralEmissive).lerp(activeEmissive, submitEnergy * 0.85);
    submitMesh.position.y = -submitEnergy * 0.075;

    const loadingActive = t >= 1.35 / 14.0 && t < 12.6 / 14.0;
    const loaderFade = loadingActive
      ? Math.min(
          rangeProgress(t, 1.35 / 14.0, 1.85 / 14.0),
          1 - rangeProgress(t, 12.1 / 14.0, 12.6 / 14.0)
        )
      : 0;
    loaderMat.opacity = loaderFade * 0.92;
    loaderRing.rotation.y = elapsedMs * 0.0055;

    // ── PHASE 2 & 8: Vertical Interface ↔ API Conduit ──
    const pReqApi = rangeProgress(t, T.reqToApiStart, T.reqToApiEnd);
    const inReqApi = t >= T.reqToApiStart && t < T.reqToApiEnd;
    const pResUi = rangeProgress(t, T.resToUiStart, T.resToUiEnd);
    const inResUi = t >= T.resToUiStart && t < T.resToUiEnd;
    conduitTop.glowMat.opacity = Math.max(
      inReqApi ? bellPulse(pReqApi) * 0.68 : 0,
      inResUi ? bellPulse(pResUi) * 0.72 : 0
    );

    // ── PHASE 3 & 7: API Gateway & Selected Hardware Service Chip ──
    const pApiProc = rangeProgress(t, T.apiProcStart, T.apiProcEnd);
    const inApiProc = t >= T.apiProcStart && t < T.apiProcEnd;
    const pApiDone = rangeProgress(t, T.apiCompleteStart, T.apiCompleteEnd);
    const inApiDone = t >= T.apiCompleteStart && t < T.apiCompleteEnd;

    const gwEnergy = Math.max(
      inReqApi ? rangeProgress(pReqApi, 0.7, 1.0) : 0,
      inApiProc ? bellPulse(rangeProgress(pApiProc, 0.0, 0.45)) : 0,
      inApiDone ? bellPulse(rangeProgress(pApiDone, 0.4, 1.0)) * 0.85 : 0
    );
    gwPulseMat.opacity = gwEnergy * 0.85;
    const gwScale = 1 + gwEnergy * 0.28;
    gwPulse.scale.set(gwScale, gwScale, 1);
    gwCore.rotation.y = elapsedMs * 0.0018;
    gwCoreMat.emissiveIntensity = 0.65 + gwEnergy * 1.1;

    const chipSpan = rangeProgress(t, T.apiProcStart + 0.03, T.apiCompleteEnd - 0.01);
    const chipActiveWindow = t >= T.apiProcStart + 0.03 && t <= T.apiCompleteEnd - 0.01;
    const selectedChipMix = reducedMotion
      ? 1
      : chipActiveWindow
        ? plateauEnvelope(chipSpan, 0.14, 0.78, 1.0)
        : 0;

    for (let i = 0; i < serviceChips.length; i++) {
      const c = serviceChips[i];
      const mix = i === activeChipIdx ? selectedChipMix : 0;
      c.bodyMat.color.copy(neutralChipCol).lerp(activeOrangeCol, mix);
      c.bodyMat.emissive.copy(neutralEmissive).lerp(activeEmissive, mix * 0.88);
      c.group.position.y = mix * 0.26;
      c.routeGlowMat.opacity = mix * 0.92;
      c.capRingMat.emissive.copy(activeOrangeCol);
      c.capRingMat.emissiveIntensity = mix * 0.55;
      c.ledMat.color.copy(accentGreenSoftCol).lerp(activeOrangeCol, mix);
      c.ledMat.emissive.copy(accentGreenCol).lerp(activeOrangeCol, mix);
      c.ledMat.emissiveIntensity = 0.5 + mix * 1.2;
      if (mix > 0.02) {
        c.capRing.rotation.z = elapsedMs * 0.003;
      }
    }

    // ── PHASE 4 & 6: Vertical API ↔ Data Conduit ──
    const pReqData = rangeProgress(t, T.reqToDataStart, T.reqToDataEnd);
    const inReqData = t >= T.reqToDataStart && t < T.reqToDataEnd;
    const pResApi = rangeProgress(t, T.resToApiStart, T.resToApiEnd);
    const inResApi = t >= T.resToApiStart && t < T.resToApiEnd;
    conduitBot.glowMat.opacity = Math.max(
      inReqData ? bellPulse(pReqData) * 0.68 : 0,
      inResApi ? bellPulse(pResApi) * 0.72 : 0
    );

    // ── PHASE 5 (6.0–9.0s): Database Platter Highlight, Scan Ring & Server Read/Write ──
    const pDb = rangeProgress(t, T.dbProcStart, T.dbProcEnd);
    const inDb = t >= T.dbProcStart && t < T.dbProcEnd;
    const dbEnergy = inDb ? plateauEnvelope(pDb, 0.12, 0.82, 1.0) : 0;

    for (let i = 0; i < dbSegments.length; i++) {
      const seg = dbSegments[i];
      const isTarget = i === activeSegIdx;
      const segMix = isTarget ? dbEnergy : dbEnergy * 0.18;
      seg.mat.color.copy(neutralDbCol).lerp(activeDbCol, segMix);
      seg.mat.emissive.copy(neutralEmissive).lerp(activeEmissive, isTarget ? dbEnergy * 0.45 : 0);
      seg.collarMat.color.copy(titaniumCol).lerp(activeOrangeCol, isTarget ? dbEnergy * 0.75 : 0);
      seg.collarMat.emissive.copy(activeOrangeCol);
      seg.collarMat.emissiveIntensity = isTarget ? dbEnergy * 0.55 : 0;
    }

    if (inDb) {
      const activeSeg = dbSegments[activeSegIdx];
      scanRingMat.opacity = bellPulse(pDb) * 0.92;
      scanRing.position.y = activeSeg.centerY + Math.sin(pDb * Math.PI * 2) * (segH * 0.34);
      scanRing.rotation.y = pDb * Math.PI * 4.5;
    } else {
      scanRingMat.opacity = 0;
    }

    for (let sIdx = 0; sIdx < serverRuntimes.length; sIdx++) {
      const srv = serverRuntimes[sIdx];
      const srvPulse = inDb
        ? bellPulse(rangeProgress(pDb, sIdx * 0.14, Math.min(1, 0.78 + sIdx * 0.16)))
        : 0;
      srv.routeGlowMat.opacity = srvPulse * 0.88;

      for (let l = 0; l < srv.ledMats.length; l++) {
        const lm = srv.ledMats[l];
        if (inDb) {
          const ledU = rangeProgress(pDb, 0.08 + l * 0.18 + sIdx * 0.06, 0.65 + l * 0.12);
          const lit = bellPulse(clamp01(ledU));
          lm.color.copy(accentGreenSoftCol).lerp(activeOrangeCol, lit);
          lm.emissive.copy(accentGreenCol).lerp(activeOrangeCol, lit);
          lm.emissiveIntensity = 0.35 + lit * 1.4;
        } else {
          lm.color.copy(accentGreenSoftCol);
          lm.emissive.copy(accentGreenCol);
          lm.emissiveIntensity = 0.35;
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
      const pingPong =
        localU < 0.5 ? easeInOutCubic(localU * 2) : 1 - easeInOutCubic((localU - 0.5) * 2);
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

    // ── PHASE 9 (12.5–14.0s): Interface Live 3D Chart & Result Rows Update ──
    const pUiUp = rangeProgress(t, T.uiUpdateStart, T.uiUpdateEnd);
    const inUiUp = t >= T.uiUpdateStart && t <= T.uiUpdateEnd;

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
      b.mat.color
        .copy(i === 3 ? accentGreenCol : barBaseCol)
        .lerp(i === 3 ? activeOrangeCol : accentGreenSoftCol, staggered * 0.9);
      b.mat.emissiveIntensity = 0.2 + staggered * 0.65;
    }

    for (let i = 0; i < resultRows.length; i++) {
      const r = resultRows[i];
      const rowPulse = inUiUp
        ? bellPulse(clamp01(rangeProgress(pUiUp, i * 0.12, Math.min(1, 0.68 + i * 0.12))))
        : 0;
      r.group.position.y = rowPulse * 0.055;
      r.badgeMat.color.copy(accentGreenCol).lerp(activeOrangeCol, rowPulse * 0.85);
      r.badgeMat.emissiveIntensity = 0.2 + rowPulse * 1.1;
      r.tileMat.emissive.copy(accentGreenCol);
      r.tileMat.emissiveIntensity = rowPulse * 0.12;
    }

    // ── MAIN REQUEST / RESPONSE 3D PACKET ──
    const activeChip = serviceChips[activeChipIdx];
    let pktOpacity = 0;
    let pktOrange = false;

    if (!reducedMotion) {
      const plateT = SCENE_3D_CONFIG.plate.thickness;
      if (inReqApi) {
        const u = easeInOutCubic(pReqApi);
        scratchV1.set(0, yI - plateT, 0);
        scratchV2.set(0, yA + 0.36, 0);
        scratchPkt.lerpVectors(scratchV1, scratchV2, u);
        pktOpacity = Math.min(1, bellPulse(pReqApi) * 2.4);
        pktOrange = u > 0.5;
      } else if (inApiProc && pApiProc < 0.72) {
        const u = easeInOutCubic(rangeProgress(pApiProc, 0.0, 0.72));
        samplePath3D(activeChip.routePointsLocal, u, scratchPkt);
        scratchPkt.y += yA;
        pktOpacity = pApiProc > 0.58 ? 1 - rangeProgress(pApiProc, 0.58, 0.72) : 1;
        pktOrange = true;
      } else if (inReqData) {
        if (pReqData < 0.34) {
          const u = 1 - easeInOutCubic(rangeProgress(pReqData, 0.0, 0.34));
          samplePath3D(activeChip.routePointsLocal, u, scratchPkt);
          scratchPkt.y += yA;
          pktOpacity = rangeProgress(pReqData, 0.0, 0.12);
        } else {
          const u = easeInOutCubic(rangeProgress(pReqData, 0.34, 1.0));
          scratchV1.set(0, yA - plateT, 0);
          scratchV2.set(0, yD + dbTotalH + 0.04, 0);
          scratchPkt.lerpVectors(scratchV1, scratchV2, u);
          pktOpacity = pReqData > 0.88 ? 1 - rangeProgress(pReqData, 0.88, 1.0) : 1;
        }
        pktOrange = true;
      } else if (inResApi) {
        const u = easeInOutCubic(pResApi);
        scratchV1.set(0, yD + dbTotalH + 0.04, 0);
        scratchV2.set(0, yA + 0.36, 0);
        scratchPkt.lerpVectors(scratchV1, scratchV2, u);
        pktOpacity = Math.min(1, bellPulse(pResApi) * 2.5);
        pktOrange = false;
      } else if (inResUi) {
        const u = easeInOutCubic(pResUi);
        scratchV1.set(0, yA + 0.36, 0);
        scratchV2.set(0, yI - plateT, 0);
        scratchPkt.lerpVectors(scratchV1, scratchV2, u);
        pktOpacity = Math.min(1, bellPulse(pResUi) * 2.5);
        pktOrange = false;
      }
    }

    mainPacket.coreMat.opacity = pktOpacity;
    mainPacket.haloMat.opacity = pktOpacity * 0.75;
    if (pktOpacity > 0.01) {
      mainPacket.group.position.copy(scratchPkt);
      mainPacket.group.lookAt(camera.position);
      const col = pktOrange ? SCENE_3D_CONFIG.colors.accentOrange : SCENE_3D_CONFIG.colors.packetIvory;
      mainPacket.coreMat.color.setHex(col);
      mainPacket.haloMat.color.setHex(col);
    }

    projectLabels(yI, yA, yD);
  };

  /* ───────────────────────── Lifecycle, Visibility & Loop ───────────────────────── */
  let rafId = 0;
  let inView = true;
  let disposed = false;
  let lastTs = 0;
  let lastRenderTs = 0;
  let frameCounter = 0;
  // Start into Cycle 0 (~3.8s) so active orange API chip is immediately visible on load
  let elapsedMs = 3800;
  const minFrameMs = softwareGl ? 90 : isMobile ? 33 : 0;

  const renderOnce = () => {
    if (disposed) return;
    applyTimelineState(elapsedMs);
    if (!liteQuality) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  };

  const loop = (ts: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(loop);
    if (!inView || document.hidden) {
      lastTs = ts;
      return;
    }
    if (minFrameMs > 0 && lastRenderTs && ts - lastRenderTs < minFrameMs) {
      return;
    }
    const dt = lastTs ? Math.min(liteQuality ? 100 : 48, ts - lastTs) : 16.67;
    lastTs = ts;
    lastRenderTs = ts;
    if (!reducedMotion) {
      elapsedMs += dt;
    }
    applyTimelineState(elapsedMs);
    // Refresh shadow map at 1/4 rate (~15Hz) on desktop GPUs: static lights + subtle float look identical at 25% shadow cost
    if (!liteQuality && (frameCounter++ & 3) === 0) {
      renderer.shadowMap.needsUpdate = true;
    }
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
      if (inView) lastTs = 0;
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
      microGrainTex.dispose();
      brushedMetalTex.dispose();
      contactAoTex.dispose();
      envRT?.dispose();
      renderer.dispose();
    },
  };
}
