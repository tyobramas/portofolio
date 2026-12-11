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
  onContextLost: () => void;
}

export interface KeyboardSceneHandle {
  press: (id: string) => void;
  setFocused: (id: string | null) => void;
  setReducedMotion: (value: boolean) => void;
  dispose: () => void;
}

/* ── Realistic Custom Mechanical Macropad Geometry & Spring Tuning ── */
const CFG = {
  unit: 1.0,
  gap: 0.085,
  row1Offset: 0.3,
  enterWidth: 1.12,

  // Sculpted Cherry/XDA hybrid PBT keycap dimensions
  capHeight: 0.52,
  capBottomRadius: 0.14,
  capTopRadius: 0.12,
  capTopScaleX: 0.78, // Authentic inward wall taper toward finger dish!
  capTopScaleZ: 0.76,
  capTopShiftZ: -0.045, // Slightly steeper front wall like real Cherry-profile keycaps

  // CNC-milled E-White aluminum macropad chassis
  casePadX: 0.24,
  casePadZ: 0.24,
  caseHeight: 0.34,
  caseRadius: 0.24,

  travel: 0.165,
  hoverLift: 0.032,
  springK: 860,
  springDamping: 34,

  tiltX: 0.065,
  tiltY: 0.105,

  focus: '#065F46',
  legendPx: 240,
};

interface KeySpec {
  item: KeyItem;
  x: number;
  z: number;
  w: number;
  d: number;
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

/* ───────────── Procedural Sculpted Tapered Keycap Geometry ───────────── */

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
 * Generates an authentic sculpted mechanical PBT keycap mesh:
 * - Wider chamfered skirt base at y=0
 * - Smooth curved inward-tapering sidewalls up to y=capHeight
 * - Subtle concave spherical finger dish depressed across the top surface!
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
  // Rotate so extrusion goes upward along +Y (y: 0 -> h)
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.035, 0);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const topW = w * CFG.capTopScaleX;
  const topD = d * CFG.capTopScaleZ;
  const dishDepth = 0.032;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const t = Math.max(0, Math.min(1, y / h));
    // Smooth eased taper from base skirt (1.0) to top keycap face (capTopScale)
    const easeT = t * t * (3 - 2 * t);
    const scaleX = 1 - easeT * (1 - CFG.capTopScaleX);
    const scaleZ = 1 - easeT * (1 - CFG.capTopScaleZ);

    x *= scaleX;
    z = z * scaleZ + easeT * CFG.capTopShiftZ;

    // Subtle concave cylindrical/spherical finger scoop on top face (y near h)
    if (t > 0.86) {
      const nx = x / (topW * 0.52);
      const nz = (z - CFG.capTopShiftZ) / (topD * 0.52);
      const r2 = Math.min(1, nx * nx + nz * nz);
      const topBlend = (t - 0.86) / 0.14;
      y -= (1 - r2) * dishDepth * topBlend;
    }

    pos.setXYZ(i, x, y, z);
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
  // Deterministic fine PBT plastic sandblasted matte micro-grain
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

  // Layered soft contact shadow (no harsh black outlines!)
  for (let i = 0; i < 4; i++) {
    const pad = 22 + i * 14;
    ctx.fillStyle = `rgba(20, 22, 19, ${0.065 + i * 0.025})`;
    ctx.beginPath();
    ctx.roundRect(pad, pad * 0.85, 512 - pad * 2, 256 - pad * 1.7, 36);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  return tex;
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

  // Subtle physical concave dish specular shading (transparent overlay so PBR matte PBT shines through)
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
  dish.addColorStop(1, 'rgba(255, 255, 255, 0.09)');
  ctx.fillStyle = dish;
  ctx.fillRect(0, 0, W, H);

  // Crisp double-shot legend ink
  ctx.fillStyle = item.textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (item.isEnter) {
    const s = (PX * 0.4) / 24;
    ctx.save();
    ctx.translate(W / 2 - 12 * s, PX * 0.16);
    ctx.scale(s, s);
    ctx.strokeStyle = item.textColor;
    ctx.lineWidth = 2.9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(20, 7);
    ctx.lineTo(20, 12);
    ctx.quadraticCurveTo(20, 15, 17, 15);
    ctx.lineTo(5, 15);
    ctx.moveTo(9, 11);
    ctx.lineTo(5, 15);
    ctx.lineTo(9, 19);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(W / 2, H * 0.64);
    ctx.rotate(Math.PI / 2);
    setSpacing(ctx, '0.18em');
    ctx.font = `700 ${PX * 0.105}px ${fontFamily}`;
    ctx.globalAlpha = 0.92;
    ctx.fillText(item.label.toUpperCase(), 0, 0);
    ctx.restore();
  } else {
    setSpacing(ctx, '-0.02em');
    ctx.font = `800 ${PX * 0.36}px ${fontFamily}`;
    ctx.fillText(item.char, W / 2, H * 0.41);

    const label = item.label.toUpperCase();
    let size = PX * 0.082;
    setSpacing(ctx, '0.07em');
    ctx.font = `700 ${size}px ${fontFamily}`;
    const maxW = W * 0.86;
    const measured = ctx.measureText(label).width;
    if (measured > maxW) {
      size *= maxW / measured;
      ctx.font = `700 ${size}px ${fontFamily}`;
    }
    ctx.globalAlpha = 0.72;
    ctx.fillText(label, W / 2, H * 0.78);
    ctx.globalAlpha = 1;

    // Physical homing bar bump on A1 & T
    if (item.hasBump) {
      ctx.fillStyle = item.textColor;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.roundRect(W * 0.36, H * 0.89, W * 0.28, PX * 0.024, PX * 0.012);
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

  const primaryFontSpec = '800 40px "Plus Jakarta Sans"';
  let needsDeferredFontRefresh = false;
  if (document.fonts && !document.fonts.check(primaryFontSpec)) {
    needsDeferredFontRefresh = true;
    try {
      await Promise.race([
        document.fonts.load(primaryFontSpec),
        new Promise((resolve) => window.setTimeout(resolve, 150)),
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
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  // Subtle perspective-like studio elevation with clean orthographic product framing
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  camera.position.set(0.15, 8.6, 6.8);
  camera.lookAt(0, 0.15, 0);

  // Authentic Studio Product Photography 3-Point Lighting (Zero Flat Toon Lighting!)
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

  /* Layout Coordinates */
  const step = CFG.unit + CFG.gap;
  const specs: KeySpec[] = [];
  rows[0].forEach((item, i) =>
    specs.push({
      item,
      x: CFG.row1Offset + i * step + CFG.unit / 2,
      z: CFG.unit / 2,
      w: CFG.unit,
      d: CFG.unit,
    }),
  );
  rows[1].forEach((item, i) =>
    specs.push({
      item,
      x: i * step + CFG.unit / 2,
      z: step + CFG.unit / 2,
      w: CFG.unit,
      d: CFG.unit,
    }),
  );
  const row2End = (rows[1].length - 1) * step + CFG.unit;
  const enterD = CFG.unit * 2 + CFG.gap;
  specs.push({
    item: enterKey,
    x: row2End + CFG.gap + CFG.enterWidth / 2,
    z: enterD / 2,
    w: CFG.enterWidth,
    d: enterD,
  });

  const totalKeysW = row2End + CFG.gap + CFG.enterWidth;
  const totalKeysD = enterD;
  const centerX = totalKeysW / 2;
  const centerZ = totalKeysD / 2;

  /* ── 1. Real CNC-Milled E-White Ceramic-Aluminum Keyboard Housing ── */
  const caseW = totalKeysW + CFG.casePadX * 2;
  const caseD = totalKeysD + CFG.casePadZ * 2;

  // Soft studio ambient floor shadow beneath case
  const shadowGeo = new THREE.PlaneGeometry(caseW + 0.55, caseD + 0.55);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: caseShadowTex,
    transparent: true,
    depthWrite: false,
  });
  const floorShadow = new THREE.Mesh(shadowGeo, shadowMat);
  floorShadow.position.set(0, -0.02, 0.14);
  board.add(floorShadow);

  // Outer E-White Anodized Aluminum Frame
  const caseMat = new THREE.MeshStandardMaterial({
    color: 0xf1ede4,
    roughness: 0.36,
    metalness: 0.16,
    bumpMap: pbtGrainTex,
    bumpScale: 0.0025,
  });
  const caseGeo = cncSlabGeometry(caseW, caseD, CFG.caseHeight, CFG.caseRadius, 0.055);
  const caseMesh = new THREE.Mesh(caseGeo, caseMat);
  caseMesh.position.set(0, 0, 0);
  board.add(caseMesh);

  // Dark Anodized Recessed Switch-Plate Well (gives real physical shadow gaps between keycaps!)
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x1c211f,
    roughness: 0.72,
    metalness: 0.25,
  });
  const plateGeo = flatRoundedGeometry(totalKeysW + 0.1, totalKeysD + 0.1, 0.14);
  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.position.set(0, CFG.caseHeight + 0.002, 0);
  board.add(plateMesh);

  // Subtle Machined Metallic Accent Bar on top-left bezel (nod to custom enthusiast keyboards!)
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xb9b09f,
    roughness: 0.26,
    metalness: 0.72,
  });
  const accentGeo = new THREE.BoxGeometry(0.42, 0.018, 0.065);
  const accentMesh = new THREE.Mesh(accentGeo, accentMat);
  accentMesh.position.set(-caseW / 2 + 0.44, CFG.caseHeight + 0.004, -caseD / 2 + 0.12);
  board.add(accentMesh);

  /* ── 2. Sculpted PBR Matte PBT Mechanical Keycaps ── */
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
  }
  const geoCache = new Map<string, KeyGeoSet>();
  const getKeyGeos = (w: number, d: number): KeyGeoSet => {
    const cacheKey = `${w}x${d}`;
    const cached = geoCache.get(cacheKey);
    if (cached) return cached;

    const faceW = w * CFG.capTopScaleX * 0.9;
    const faceD = d * CFG.capTopScaleZ * 0.88;
    const set: KeyGeoSet = {
      focus: flatRoundedGeometry(w + 0.14, d + 0.14, CFG.capBottomRadius + 0.06),
      cap: sculptedKeycapGeometry(w, d, CFG.capHeight),
      switchShadow: flatRoundedGeometry(w * 0.96, d * 0.96, CFG.capBottomRadius * 0.9),
      legend: new THREE.PlaneGeometry(faceW, faceD).rotateX(-Math.PI / 2),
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
    const geos = getKeyGeos(w, d);
    const root = new THREE.Group();
    root.position.set(spec.x - centerX, CFG.caseHeight - 0.12, spec.z - centerZ);
    board.add(root);

    // Subtle dark AO pad directly under each keycap inside the switch well
    const aoShadow = new THREE.Mesh(geos.switchShadow, switchShadowMat);
    aoShadow.position.set(0, 0.124, 0.02);
    root.add(aoShadow);

    const focusRing = new THREE.Mesh(geos.focus, focusMat);
    focusRing.position.y = 0.126;
    focusRing.visible = false;
    root.add(focusRing);

    const cap = new THREE.Group();
    root.add(cap);

    // Genuine PBR Matte PBT Plastic Material with subtle sandblasted micro-grain
    const capMat = new THREE.MeshStandardMaterial({
      color: item.topColor,
      roughness: 0.56,
      metalness: 0.03,
      bumpMap: pbtGrainTex,
      bumpScale: 0.0045,
    });
    const capMesh = new THREE.Mesh(geos.cap, capMat);

    // Subtle darker lower rim/skirt collar for authentic double-shot PBT depth
    const faceW = w * CFG.capTopScaleX * 0.9;
    const faceD = d * CFG.capTopScaleZ * 0.88;
    const legendMat = new THREE.MeshBasicMaterial({
      map: makeLegendTexture(item, faceW, faceD, fontFamily, anisotropy),
      transparent: true,
      depthWrite: false,
    });
    legendEntries.push({ item, faceW, faceD, mat: legendMat });

    const legendMesh = new THREE.Mesh(geos.legend, legendMat);
    // Seated cleanly inside the sculpted top finger dish
    legendMesh.position.set(0, CFG.capHeight - 0.016, CFG.capTopShiftZ);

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
  bounds.expandByScalar(0.06);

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
    const pad = 1.04;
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
  let last = 0;
  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(Math.max((t - last) / 1000, 0), 1 / 30);
    last = t;
    const a = stepSprings(dt, t);
    const b = stepTilt(dt);
    if (a || b || dirty) {
      renderer.render(scene, camera);
      dirty = false;
    }
  };
  const start = () => {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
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
  };
  const release = () => {
    if (!heldId) return;
    const k = keys.get(heldId);
    if (k) k.held = false;
    heldId = null;
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    toNdc(e);
    setHover(pick());
    tiltTarget.set(ndc.x, ndc.y);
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
      if (k) k.flashUntil = performance.now() + 140;
    },
    setFocused(id) {
      keys.forEach((k, kid) => {
        const f = kid === id;
        k.focus = f;
        k.focusRing.visible = f;
      });
      dirty = true;
    },
    setReducedMotion(value) {
      reducedMotion = value;
      dirty = true;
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
