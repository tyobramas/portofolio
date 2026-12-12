import * as THREE from 'three';
import type { KeyItem } from './keyData';

export interface KeyboardSceneOptions {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  rows: [KeyItem[], KeyItem[]];
  enterKey: KeyItem;
  reducedMotion: boolean;
  onPressStart: (id: string) => void;
  onActivate: (id: string) => void;
  onHoverChange?: (id: string | null) => void;
  onContextLost: () => void;
}

export interface KeyboardSceneHandle {
  press: (id: string) => void;
  setFocused: (id: string | null) => void;
  setReducedMotion: (value: boolean) => void;
  dispose: () => void;
}

/* ── Realistic Custom Mechanical Keyboard Geometry (BRAMAS / >_ TYO + Big-Ass Enter) ── */
const CFG = {
  unit: 1.0,
  gap: 0.085,
  enterUpperWidth: 1.2, // Upper vertical leg of the L-shaped Enter right of 'S'

  // Sculpted Cherry/XDA hybrid PBT keycap dimensions
  capHeight: 0.52,
  capBottomRadius: 0.14,
  capTopScaleX: 0.79,
  capTopScaleZ: 0.77,
  capTopShiftZ: -0.042,

  // CNC-milled E-White aluminum keyboard chassis
  casePadX: 0.24,
  casePadZ: 0.24,
  caseHeight: 0.34,
  caseRadius: 0.24,

  travel: 0.165,
  hoverLift: 0.032,
  springK: 860,
  springDamping: 34,

  tiltX: 0.06,
  tiltY: 0.1,

  focus: '#065F46',
  legendPx: 240,
};

interface KeySpec {
  item: KeyItem;
  x: number;
  z: number;
  w: number;
  d: number;
  isLShaped?: boolean;
  upperW?: number;
}

interface KeyRuntime {
  cap: THREE.Group;
  focusRing: THREE.Mesh;
  y: number;
  v: number;
  held: boolean;
  flashUntil: number;
  hover: boolean;
  focus: boolean;
}

/* ───────────── Procedural Sculpted Keycap Geometries ───────────── */

function roundedRectShape(w: number, d: number, radius: number): THREE.Shape {
  const r = Math.min(radius, w / 2, d / 2);
  const x = -w / 2;
  const y = -d / 2;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + d - r);
  s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + d);
  s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/**
 * Counter-clockwise 2D L-shape for Big-Ass Enter (`┘`):
 * Remember: after rotateX(-PI/2), +y_2d becomes -z_3d (Row 1 back) and -y_2d becomes +z_3d (Row 2 front).
 */
function lShapedEnterShape(
  upperW: number,
  lowerW: number,
  totalD: number,
  row1D: number,
  gap: number,
  inset: number,
  outerR: number,
  innerR: number,
): THREE.Shape {
  const hw = lowerW / 2;
  const hd = totalD / 2;
  const stepXRaw = hw - upperW;
  const stepYRaw = -(row1D + gap - hd);

  const xL = -hw + inset;
  const xR = hw - inset;
  const yB = -hd + inset;
  const yT = hd - inset;
  const xStep = stepXRaw + inset;
  const yStep = stepYRaw - inset;

  const r = Math.max(0.02, Math.min(outerR, (xR - xStep) * 0.4, (yStep - yB) * 0.4));
  const ri = Math.max(0.02, Math.min(innerR, (xStep - xL) * 0.35, (yT - yStep) * 0.35));

  const s = new THREE.Shape();
  // Start at bottom-left + r, trace CCW
  s.moveTo(xL + r, yB);
  // Bottom edge -> bottom-right corner
  s.lineTo(xR - r, yB);
  s.quadraticCurveTo(xR, yB, xR, yB + r);
  // Right edge -> top-right corner
  s.lineTo(xR, yT - r);
  s.quadraticCurveTo(xR, yT, xR - r, yT);
  // Top edge of upper stem -> upper-left corner
  s.lineTo(xStep + r, yT);
  s.quadraticCurveTo(xStep, yT, xStep, yT - r);
  // Inner vertical edge down into concave L-elbow
  s.lineTo(xStep, yStep + ri);
  s.quadraticCurveTo(xStep, yStep, xStep - ri, yStep);
  // Inner horizontal edge left -> lower-foot top-left corner
  s.lineTo(xL + r, yStep);
  s.quadraticCurveTo(xL, yStep, xL, yStep - r);
  // Left edge of lower foot -> bottom-left corner
  s.lineTo(xL, yB + r);
  s.quadraticCurveTo(xL, yB, xL + r, yB);
  return s;
}

/**
 * Standard rectangular sculpted mechanical PBT keycap (supports 1u alphas & 1.85u modifier cleanly)
 */
function sculptedKeycapGeometry(w: number, d: number, h: number): THREE.BufferGeometry {
  const shape = roundedRectShape(w, d, CFG.capBottomRadius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h - 0.07,
    steps: 8,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.032,
    bevelSegments: 4,
    curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.035, 0);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  // Constant physical sidewall inset (0.105u per side) so 1u and 1.85u keys have identical wall angles!
  const topInsetX = 0.105;
  const topInsetZ = 0.115;
  const targetScaleX = Math.max(0.65, (w - topInsetX * 2) / w);
  const targetScaleZ = Math.max(0.65, (d - topInsetZ * 2) / d);

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    const t = Math.max(0, Math.min(1, y / h));
    const easeT = t * t * (3 - 2 * t);
    const scaleX = 1 - easeT * (1 - targetScaleX);
    const scaleZ = 1 - easeT * (1 - targetScaleZ);

    x *= scaleX;
    z = z * scaleZ + easeT * CFG.capTopShiftZ;
    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Authentic 3D Sculpted Big-Ass L-Shaped Enter (`┘`) PBT Keycap:
 * Uses uniform inward-beveled extrusion so every outer wall AND the concave L-elbow
 * taper smoothly toward the sculpted top face with zero self-intersection!
 */
function sculptedLShapedEnterGeometry(
  upperW: number,
  lowerW: number,
  totalD: number,
  row1D: number,
  gap: number,
  h: number,
): THREE.BufferGeometry {
  const bevel = 0.088;
  const shape = lShapedEnterShape(upperW, lowerW, totalD, row1D, gap, bevel, 0.09, 0.06);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(h - bevel * 2, 0.02),
    steps: 4,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);

  // Flatten bottom bevel subtly so the skirt rests solidly on y=0 while preserving the sculpted upper chamfer
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < bevel) {
      pos.setY(i, y * 0.35);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Smooth CNC-milled rounded slab (for E-White aluminum keyboard case) */
function cncSlabGeometry(w: number, d: number, h: number, r: number, bevel: number) {
  const b = Math.min(bevel, h / 2 - 0.002);
  const geo = new THREE.ExtrudeGeometry(
    roundedRectShape(w - 2 * b, d - 2 * b, Math.max(r - b, 0.02)),
    {
      depth: Math.max(h - 2 * b, 0.002),
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 4,
      curveSegments: 12,
    },
  );
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, b, 0);
  return geo;
}

function flatRoundedGeometry(w: number, d: number, r: number) {
  const geo = new THREE.ShapeGeometry(roundedRectShape(w, d, r), 10);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/* ───────────── Procedural Matte PBT Micro-Grain Bump Map ───────────── */

function createPbtGrainBumpTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(114 + rand() * 34);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Soft studio floor ambient occlusion shadow canvas under the aluminum case */
function createSoftCaseShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  for (let i = 0; i < 4; i++) {
    const pad = 22 + i * 14;
    ctx.fillStyle = `rgba(20, 22, 19, ${0.065 + i * 0.025})`;
    ctx.beginPath();
    ctx.roundRect(pad, pad * 0.85, 512 - pad * 2, 256 - pad * 1.7, 36);
    ctx.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

/* ───────────── Crisp Double-Shot PBT Legend Texture ───────────── */

function setSpacing(ctx: CanvasRenderingContext2D, value: string) {
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = value;
  }
}

function makeLegendTexture(
  item: KeyItem,
  faceW: number,
  faceD: number,
  fontFamily: string,
  anisotropy: number,
) {
  const PX = CFG.legendPx;
  const W = Math.round(faceW * PX);
  const H = Math.round(faceD * PX);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas not supported');

  ctx.clearRect(0, 0, W, H);

  // Subtle physical concave dish light shading
  const dish = ctx.createRadialGradient(
    W * 0.48,
    H * 0.36,
    W * 0.05,
    W * 0.5,
    H * 0.5,
    Math.max(W, H) * 0.65,
  );
  dish.addColorStop(0, 'rgba(0, 0, 0, 0.04)');
  dish.addColorStop(0.68, 'rgba(255, 255, 255, 0)');
  dish.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
  ctx.fillStyle = dish;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = item.textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (item.isEnter) {
    // Classic crisp horizontal Return Arrow centered on the lower foot of the Big-Ass Enter
    const s = (PX * 0.42) / 24;
    ctx.save();
    ctx.translate(W / 2 - 12 * s, H / 2 - 12 * s);
    ctx.scale(s, s);
    ctx.strokeStyle = item.textColor;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(21, 6);
    ctx.lineTo(21, 12);
    ctx.quadraticCurveTo(21, 15, 18, 15);
    ctx.lineTo(4, 15);
    ctx.moveTo(9, 10.5);
    ctx.lineTo(4, 15);
    ctx.lineTo(9, 19.5);
    ctx.stroke();
    ctx.restore();
  } else if (item.isModifier) {
    // Crisp programmer terminal prompt icon `>_` on the Botanical Forest Green modifier key
    setSpacing(ctx, '0.02em');
    ctx.font = `800 ${PX * 0.36}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillText(item.char, W / 2, H * 0.51);
  } else {
    setSpacing(ctx, '-0.02em');
    ctx.font = `800 ${PX * 0.44}px ${fontFamily}`;
    ctx.fillText(item.char, W / 2, H * 0.5);

    if (item.hasBump) {
      ctx.fillStyle = item.textColor;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.roundRect(W * 0.35, H * 0.84, W * 0.3, PX * 0.026, PX * 0.013);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/* ───────────── Realistic PBR Mechanical Keyboard Scene ───────────── */

export async function createKeyboardScene(
  opts: KeyboardSceneOptions,
): Promise<KeyboardSceneHandle> {
  const { canvas, container, rows, enterKey } = opts;
  let reducedMotion = opts.reducedMotion;

  const primaryFontSpec = '700 40px "Inter Tight"';
  let needsDeferredFontRefresh = false;
  if (document.fonts && !document.fonts.check(primaryFontSpec)) {
    needsDeferredFontRefresh = true;
    try {
      await Promise.race([
        document.fonts.load(primaryFontSpec),
        new Promise((resolve) => window.setTimeout(resolve, 120)),
      ]);
      if (document.fonts.check(primaryFontSpec)) {
        needsDeferredFontRefresh = false;
      }
    } catch {
      /* ignore */
    }
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  let softwareGl = false;
  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const rStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
      softwareGl = /SwiftShader|llvmpipe|Software|Microsoft Basic Render|Mesa OffScreen/i.test(rStr);
    }
  } catch {
    softwareGl = false;
  }
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  renderer.setPixelRatio(softwareGl ? 1 : Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  camera.position.set(0.15, 8.8, 6.9);
  camera.lookAt(0, 0.15, 0);

  // Studio 3-Point Product Photography Lighting
  const hemiLight = new THREE.HemisphereLight(0xfffdf8, 0xd8d0c0, 1.35);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff8ec, 1.85);
  keyLight.position.set(-4.5, 9.5, 5.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xeef6f3, 0.95);
  rimLight.position.set(5.2, 6.0, -4.5);
  scene.add(rimLight);

  const frontFill = new THREE.DirectionalLight(0xfff4e0, 0.55);
  frontFill.position.set(0.5, 2.5, 8.0);
  scene.add(frontFill);

  const pbtGrainTex = createPbtGrainBumpTexture();
  const caseShadowTex = createSoftCaseShadowTexture();
  const focusMat = new THREE.MeshBasicMaterial({
    color: CFG.focus,
    transparent: true,
    opacity: 0.35,
  });
  const fontFamily = getComputedStyle(container).fontFamily || 'system-ui, sans-serif';
  const anisotropy = renderer.capabilities.getMaxAnisotropy();

  const board = new THREE.Group();
  scene.add(board);

  /* ── Layout Coordinates: Row 1 (B R A M A S) + Row 2 (>_ T Y O) + Big-Ass L-Shaped Enter ── */
  const specs: KeySpec[] = [];

  // Row 1: B R A M A S
  let cursor1 = 0;
  rows[0].forEach((item) => {
    const w = (item.widthU ?? 1) * CFG.unit;
    specs.push({ item, x: cursor1 + w / 2, z: CFG.unit / 2, w, d: CFG.unit });
    cursor1 += w + CFG.gap;
  });
  const row1End = cursor1 - CFG.gap;

  // Row 2: >_ (1.85u) + T Y O
  let cursor2 = 0;
  const row2Z = CFG.unit + CFG.gap + CFG.unit / 2;
  rows[1].forEach((item) => {
    const w = (item.widthU ?? 1) * CFG.unit;
    specs.push({ item, x: cursor2 + w / 2, z: row2Z, w, d: CFG.unit });
    cursor2 += w + CFG.gap;
  });
  const row2End = cursor2 - CFG.gap;

  // Big-Ass L-Shaped Enter (`┘`) spanning Row 1 right of 'S' down & left to right of 'O'
  const enterUpperStart = row1End + CFG.gap;
  const totalKeysW = enterUpperStart + CFG.enterUpperWidth;
  const enterLowerStart = row2End + CFG.gap;
  const enterLowerW = totalKeysW - enterLowerStart;
  const totalKeysD = CFG.unit * 2 + CFG.gap;

  specs.push({
    item: enterKey,
    x: enterLowerStart + enterLowerW / 2,
    z: totalKeysD / 2,
    w: enterLowerW,
    d: totalKeysD,
    isLShaped: true,
    upperW: CFG.enterUpperWidth,
  });

  const centerX = totalKeysW / 2;
  const centerZ = totalKeysD / 2;

  /* ── 1. Real CNC-Milled E-White Ceramic-Aluminum Keyboard Housing ── */
  const caseW = totalKeysW + CFG.casePadX * 2;
  const caseD = totalKeysD + CFG.casePadZ * 2;

  const shadowGeo = new THREE.PlaneGeometry(caseW + 0.58, caseD + 0.58);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: caseShadowTex,
    transparent: true,
    depthWrite: false,
  });
  const floorShadow = new THREE.Mesh(shadowGeo, shadowMat);
  floorShadow.position.set(0, -0.02, 0.14);
  board.add(floorShadow);

  const caseMat = new THREE.MeshStandardMaterial({
    color: 0xf1ede4,
    roughness: 0.36,
    metalness: 0.16,
    bumpMap: pbtGrainTex,
    bumpScale: 0.0025,
  });
  const caseGeo = cncSlabGeometry(caseW, caseD, CFG.caseHeight, CFG.caseRadius, 0.055);
  const caseMesh = new THREE.Mesh(caseGeo, caseMat);
  board.add(caseMesh);

  // Dark Anodized Switch-Plate Cavity
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x1c211f,
    roughness: 0.72,
    metalness: 0.25,
  });
  const plateGeo = flatRoundedGeometry(totalKeysW + 0.1, totalKeysD + 0.1, 0.14);
  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.position.set(0, CFG.caseHeight + 0.002, 0);
  board.add(plateMesh);

  // Machined Titanium Status Bar Accent on top-left bezel
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xb9b09f,
    roughness: 0.26,
    metalness: 0.72,
  });
  const accentGeo = new THREE.BoxGeometry(0.46, 0.018, 0.065);
  const accentMesh = new THREE.Mesh(accentGeo, accentMat);
  accentMesh.position.set(-caseW / 2 + 0.46, CFG.caseHeight + 0.004, -caseD / 2 + 0.12);
  board.add(accentMesh);

  /* ── 2. Sculpted PBR Matte PBT Keycaps (Alphas, Modifier & L-Shaped Big-Ass Enter) ── */
  const keys = new Map<string, KeyRuntime>();
  const legendEntries: Array<{
    item: KeyItem;
    faceW: number;
    faceD: number;
    mat: THREE.MeshBasicMaterial;
  }> = [];
  const hitMeshes: THREE.Object3D[] = [];

  interface KeyGeoSet {
    focus: THREE.BufferGeometry;
    cap: THREE.BufferGeometry;
    switchShadow: THREE.BufferGeometry;
    legend: THREE.BufferGeometry;
    faceW: number;
    faceD: number;
  }
  const geoCache = new Map<string, KeyGeoSet>();

  const getRectKeyGeos = (w: number, d: number): KeyGeoSet => {
    const cacheKey = `${w.toFixed(3)}x${d.toFixed(3)}`;
    const cached = geoCache.get(cacheKey);
    if (cached) return cached;

    const faceW = Math.max(0.5, w - 0.26);
    const faceD = Math.max(0.5, d - 0.28);
    const set: KeyGeoSet = {
      focus: flatRoundedGeometry(w + 0.12, d + 0.12, CFG.capBottomRadius + 0.05),
      cap: sculptedKeycapGeometry(w, d, CFG.capHeight),
      switchShadow: flatRoundedGeometry(w * 0.96, d * 0.96, CFG.capBottomRadius * 0.9),
      legend: new THREE.PlaneGeometry(faceW, faceD).rotateX(-Math.PI / 2),
      faceW,
      faceD,
    };
    geoCache.set(cacheKey, set);
    return set;
  };

  const switchShadowMat = new THREE.MeshBasicMaterial({
    color: 0x0b0e0d,
    transparent: true,
    opacity: 0.45,
  });

  for (const spec of specs) {
    const { item, w, d } = spec;
    const root = new THREE.Group();
    root.position.set(spec.x - centerX, CFG.caseHeight - 0.12, spec.z - centerZ);
    board.add(root);

    let capGeo: THREE.BufferGeometry;
    let focusGeo: THREE.BufferGeometry;
    let shadowKeyGeo: THREE.BufferGeometry;
    let legendGeo: THREE.BufferGeometry;
    let faceW: number;
    let faceD: number;
    let legendZ = CFG.capTopShiftZ;

    if (spec.isLShaped && spec.upperW) {
      capGeo = sculptedLShapedEnterGeometry(
        spec.upperW,
        w,
        d,
        CFG.unit,
        CFG.gap,
        CFG.capHeight,
      );
      const lBaseShape = lShapedEnterShape(
        spec.upperW,
        w,
        d,
        CFG.unit,
        CFG.gap,
        0.02,
        0.13,
        0.08,
      );
      shadowKeyGeo = new THREE.ShapeGeometry(lBaseShape, 8).rotateX(-Math.PI / 2);
      const lFocusShape = lShapedEnterShape(
        spec.upperW + 0.08,
        w + 0.08,
        d + 0.08,
        CFG.unit,
        CFG.gap,
        -0.02,
        0.16,
        0.06,
      );
      focusGeo = new THREE.ShapeGeometry(lFocusShape, 8).rotateX(-Math.PI / 2);

      // Legend sits cleanly centered on the Row 2 lower horizontal foot of the Big-Ass Enter
      faceW = Math.max(0.8, w - 0.45);
      faceD = CFG.unit - 0.28;
      legendGeo = new THREE.PlaneGeometry(faceW, faceD).rotateX(-Math.PI / 2);
      legendZ = (CFG.unit + CFG.gap) / 2;
    } else {
      const geos = getRectKeyGeos(w, d);
      capGeo = geos.cap;
      focusGeo = geos.focus;
      shadowKeyGeo = geos.switchShadow;
      legendGeo = geos.legend;
      faceW = geos.faceW;
      faceD = geos.faceD;
    }

    const aoShadow = new THREE.Mesh(shadowKeyGeo, switchShadowMat);
    aoShadow.position.set(0, 0.124, 0.02);
    root.add(aoShadow);

    const focusRing = new THREE.Mesh(focusGeo, focusMat);
    focusRing.position.y = 0.126;
    focusRing.visible = false;
    root.add(focusRing);

    const cap = new THREE.Group();
    root.add(cap);

    const capMat = new THREE.MeshStandardMaterial({
      color: item.topColor,
      roughness: 0.56,
      metalness: 0.03,
      bumpMap: pbtGrainTex,
      bumpScale: 0.0045,
    });
    const capMesh = new THREE.Mesh(capGeo, capMat);

    const legendMat = new THREE.MeshBasicMaterial({
      map: makeLegendTexture(item, faceW, faceD, fontFamily, anisotropy),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    legendEntries.push({ item, faceW, faceD, mat: legendMat });

    const legendMesh = new THREE.Mesh(legendGeo, legendMat);
    legendMesh.position.set(0, CFG.capHeight + 0.005, legendZ);

    cap.add(capMesh, legendMesh);
    capMesh.userData.keyId = item.id;
    legendMesh.userData.keyId = item.id;
    hitMeshes.push(capMesh, legendMesh);

    keys.set(item.id, {
      cap,
      focusRing,
      y: 0,
      v: 0,
      held: false,
      flashUntil: 0,
      hover: false,
      focus: false,
    });
  }

  board.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(board);
  bounds.max.y += CFG.hoverLift;
  bounds.expandByScalar(0.05);

  /* Fit camera cleanly to container */
  let dirty = true;
  const corner = new THREE.Vector3();
  function fit() {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);
    camera.updateMatrixWorld();
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < 8; i++) {
      corner
        .set(
          i & 1 ? bounds.max.x : bounds.min.x,
          i & 2 ? bounds.max.y : bounds.min.y,
          i & 4 ? bounds.max.z : bounds.min.z,
        )
        .applyMatrix4(camera.matrixWorldInverse);
      minX = Math.min(minX, corner.x);
      maxX = Math.max(maxX, corner.x);
      minY = Math.min(minY, corner.y);
      maxY = Math.max(maxY, corner.y);
    }
    const pad = 1.02;
    let halfW = ((maxX - minX) / 2) * pad;
    let halfH = ((maxY - minY) / 2) * pad;
    const aspect = width / height;
    if (halfW / halfH > aspect) halfH = halfW / aspect;
    else halfW = halfH * aspect;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    camera.left = cx - halfW;
    camera.right = cx + halfW;
    camera.top = cy + halfH;
    camera.bottom = cy - halfH;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    dirty = false;
  }

  /* Mechanical Switch Spring Physics */
  const tiltTarget = new THREE.Vector2();
  const tilt = new THREE.Vector2();

  function stepSprings(dt: number, now: number) {
    let active = false;
    keys.forEach((k) => {
      const pressed = k.held || now < k.flashUntil;
      const target = pressed ? -CFG.travel : k.hover || k.focus ? CFG.hoverLift : 0;
      if (reducedMotion) {
        if (k.y !== target) {
          k.y = target;
          k.v = 0;
          active = true;
        }
      } else {
        const a = (target - k.y) * CFG.springK - k.v * CFG.springDamping;
        k.v += a * dt;
        k.y += k.v * dt;
        if (Math.abs(target - k.y) < 1e-4 && Math.abs(k.v) < 1e-3) {
          k.y = target;
          k.v = 0;
        } else {
          active = true;
        }
      }
      k.cap.position.y = k.y;
    });
    return active;
  }

  function stepTilt(dt: number) {
    const tx = reducedMotion ? 0 : tiltTarget.x;
    const ty = reducedMotion ? 0 : tiltTarget.y;
    if (tilt.x === tx && tilt.y === ty) return false;
    const f = 1 - Math.exp(-dt * 6);
    tilt.x += (tx - tilt.x) * f;
    tilt.y += (ty - tilt.y) * f;
    if (Math.abs(tx - tilt.x) < 1e-4 && Math.abs(ty - tilt.y) < 1e-4) tilt.set(tx, ty);
    board.rotation.set(-tilt.y * CFG.tiltX, tilt.x * CFG.tiltY, 0);
    return true;
  }

  let raf = 0;
  let running = false;
  let inView = true;
  let last = 0;
  let lastRenderTs = 0;
  const minFrameMs = softwareGl ? 65 : 0;

  const loop = (t: number) => {
    if (!inView || document.hidden) {
      running = false;
      return;
    }
    if (minFrameMs > 0 && lastRenderTs && t - lastRenderTs < minFrameMs) {
      raf = requestAnimationFrame(loop);
      return;
    }
    const dt = Math.min(Math.max((t - last) / 1000, 0), 1 / 24);
    last = t;
    lastRenderTs = t;
    const a = stepSprings(dt, t);
    const b = stepTilt(dt);
    if (a || b || dirty) {
      renderer.render(scene, camera);
      dirty = false;
      raf = requestAnimationFrame(loop);
    } else {
      // Auto-sleep when all keycap springs & board tilt have settled (0% idle CPU)
      running = false;
    }
  };
  const wake = () => {
    if (running || !inView || document.hidden) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    inView = true;
    dirty = true;
    wake();
  };
  const stop = () => {
    inView = false;
    running = false;
    cancelAnimationFrame(raf);
  };

  /* Pointer Interactions */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hoverId: string | null = null;
  let heldId: string | null = null;

  const toNdc = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1,
    );
  };
  const pick = (): string | null => {
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(hitMeshes, false)[0];
    return (hit?.object.userData.keyId as string | undefined) ?? null;
  };
  const setHover = (id: string | null) => {
    if (hoverId === id) return;
    if (hoverId) {
      const k = keys.get(hoverId);
      if (k) k.hover = false;
    }
    hoverId = id;
    if (id) {
      const k = keys.get(id);
      if (k) k.hover = true;
    }
    canvas.style.cursor = id ? 'pointer' : '';
    opts.onHoverChange?.(id);
    wake();
  };
  const release = () => {
    if (!heldId) return;
    const k = keys.get(heldId);
    if (k) k.held = false;
    heldId = null;
    wake();
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    toNdc(e);
    setHover(pick());
    tiltTarget.set(ndc.x, ndc.y);
    wake();
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    toNdc(e);
    const id = pick();
    if (!id) return;
    const k = keys.get(id);
    if (!k) return;
    heldId = id;
    k.held = true;
    k.flashUntil = performance.now() + 90;
    wake();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    opts.onPressStart(id);
  };
  const onUp = (e: PointerEvent) => {
    if (!heldId) return;
    toNdc(e);
    const id = heldId;
    const over = pick();
    release();
    if (over === id) opts.onActivate(id);
  };
  const onLeave = () => {
    setHover(null);
    tiltTarget.set(0, 0);
    wake();
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    opts.onContextLost();
  };

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('webglcontextlost', onLost);

  const ro = new ResizeObserver(() => fit());
  ro.observe(container);
  const io = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? start() : stop()));
  io.observe(container);

  fit();

  let disposed = false;

  if (needsDeferredFontRefresh && document.fonts) {
    document.fonts
      .load(primaryFontSpec)
      .then(() => {
        if (disposed) return;
        for (const entry of legendEntries) {
          const oldMap = entry.mat.map;
          entry.mat.map = makeLegendTexture(
            entry.item,
            entry.faceW,
            entry.faceD,
            fontFamily,
            anisotropy,
          );
          entry.mat.needsUpdate = true;
          oldMap?.dispose();
        }
        renderer.render(scene, camera);
      })
      .catch(() => {});
  }

  return {
    press(id) {
      const k = keys.get(id);
      if (k) {
        k.flashUntil = performance.now() + 140;
        wake();
      }
    },
    setFocused(id) {
      keys.forEach((k, kid) => {
        const f = kid === id;
        k.focus = f;
        k.focusRing.visible = f;
      });
      dirty = true;
      wake();
    },
    setReducedMotion(value) {
      reducedMotion = value;
      dirty = true;
      wake();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', release);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('webglcontextlost', onLost);
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        if (!disposedGeos.has(mesh.geometry)) {
          disposedGeos.add(mesh.geometry);
          mesh.geometry.dispose();
        }
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (disposedMats.has(m)) return;
          disposedMats.add(m);
          (m as THREE.MeshBasicMaterial).map?.dispose();
          m.dispose();
        });
      });
      pbtGrainTex.dispose();
      caseShadowTex.dispose();
      renderer.dispose();
    },
  };
}
