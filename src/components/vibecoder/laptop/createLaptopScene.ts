import * as THREE from 'three';

export interface LaptopSceneHandle {
  setProgress: (openP: number, zoomP: number) => void;
  setPointer: (nx: number, ny: number) => void;
  dispose: () => void;
}

interface CreateLaptopSceneOpts {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  previewImages: string[];
  projectCount: number;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

/**
 * Procedural high-DPI keyboard deck + precision glass trackpad + speaker grilles texture
 */
function createKeyboardDeckTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 680;
  const ctx = canvas.getContext('2d')!;

  // Brushed champagne-aluminum palm rest deck
  const bg = ctx.createLinearGradient(0, 0, 0, 680);
  bg.addColorStop(0, '#D4CDBF');
  bg.addColorStop(0.5, '#DDD6C9');
  bg.addColorStop(1, '#CFC7B7');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 680);

  // Micro speaker grilles left & right of keyboard
  ctx.fillStyle = 'rgba(22, 22, 20, 0.34)';
  for (const gx of [46, 932]) {
    for (let row = 0; row < 28; row++) {
      for (let col = 0; col < 5; col++) {
        ctx.beginPath();
        ctx.arc(gx + col * 10, 84 + row * 11, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Recessed dark obsidian keyboard well
  ctx.fillStyle = '#111514';
  ctx.beginPath();
  ctx.roundRect(114, 66, 796, 336, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 6 crisp rows of chiclet backlit mechanical keys
  const rows = [
    { count: 14, h: 30, y: 82 },
    { count: 14, h: 46, y: 122 },
    { count: 14, h: 46, y: 178 },
    { count: 13, h: 46, y: 234 },
    { count: 12, h: 46, y: 290 },
    { count: 8, h: 46, y: 346, isBottom: true },
  ];

  const wellX = 128;
  const wellW = 768;
  const gap = 7;

  rows.forEach((r) => {
    if (r.isBottom) {
      // Bottom row with wide spacebar
      const units = [1.1, 1.1, 1.1, 1.3, 5.2, 1.3, 1.1, 1.8];
      const totalUnits = units.reduce((a, b) => a + b, 0);
      const unitW = (wellW - gap * (units.length - 1)) / totalUnits;
      let cx = wellX;
      units.forEach((u, idx) => {
        const kw = u * unitW;
        ctx.fillStyle = '#1D2422';
        ctx.beginPath();
        ctx.roundRect(cx, r.y, kw, r.h, 6);
        ctx.fill();
        ctx.strokeStyle = idx === 4 ? 'rgba(229,201,139,0.22)' : 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();
        cx += kw + gap;
      });
      return;
    }

    const kw = (wellW - gap * (r.count - 1)) / r.count;
    for (let i = 0; i < r.count; i++) {
      const kx = wellX + i * (kw + gap);
      ctx.fillStyle = '#1D2422';
      ctx.beginPath();
      ctx.roundRect(kx, r.y, kw, r.h, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
      // Subtle backlit legend dot
      ctx.fillStyle = 'rgba(229, 201, 139, 0.28)';
      ctx.fillRect(kx + kw * 0.38, r.y + r.h * 0.44, kw * 0.24, 2.2);
    }
  });

  // Precision Force Touch glass trackpad
  ctx.fillStyle = '#C9C1B2';
  ctx.beginPath();
  ctx.roundRect(322, 428, 380, 214, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(22, 22, 20, 0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Outer closed aluminum lid cover texture (visible when laptop is closed!)
 */
function createOuterLidTexture(projectCount: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 680;
  const ctx = canvas.getContext('2d')!;

  // Smooth anodized brushed warm titanium-champagne aluminum
  const grad = ctx.createLinearGradient(0, 0, 1024, 680);
  grad.addColorStop(0, '#E3DDD0');
  grad.addColorStop(0.45, '#D7D0C1');
  grad.addColorStop(1, '#C7BFA9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 680);

  // Subtle metallic micro-grain lines
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 680; y += 5) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Flip vertically/horizontally so it reads upright when the lid is folded closed toward viewer
  ctx.save();
  ctx.translate(512, 340);
  ctx.rotate(Math.PI);

  // Subtle perimeter CNC chamfer hairline
  ctx.strokeStyle = 'rgba(7, 59, 46, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-470, -300, 940, 600, 28);
  ctx.stroke();

  // Centered laser-engraved editorial emblem
  ctx.fillStyle = '#073B2E';
  ctx.font = '600 66px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Bramastyo.', 0, -14);

  // Subtle emerald accent bar
  ctx.fillStyle = '#065F46';
  ctx.fillRect(-34, 34, 68, 3);

  // Crisp precision telemetry engraved near bottom edge
  ctx.fillStyle = 'rgba(22, 22, 20, 0.52)';
  ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(`WORKSTATION · ${projectCount} SHIPPED SYSTEMS · SCROLL TO OPEN ↓`, 0, 236);

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Dynamic luminous Retina display canvas texture showing the actual OS workspace preview
 */
function createRetinaScreenCanvas(projectCount: number): {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  draw: (loadedImgs: HTMLImageElement[]) => void;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const draw = (loadedImgs: HTMLImageElement[]) => {
    // Deep forest emerald OS desktop wallpaper
    const bg = ctx.createLinearGradient(0, 0, 1024, 640);
    bg.addColorStop(0, '#063227');
    bg.addColorStop(1, '#0A4B3A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 640);

    // Architectural blueprint grid inside display
    ctx.strokeStyle = 'rgba(243, 234, 214, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 1024; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 640);
      ctx.stroke();
    }
    for (let y = 0; y < 640; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    // Top OS Menu Bar
    ctx.fillStyle = 'rgba(4, 34, 26, 0.92)';
    ctx.fillRect(0, 0, 1024, 42);
    ctx.fillStyle = '#E5C98B';
    ctx.font = '700 15px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('●  Bramastyo / Work', 24, 26);

    ctx.fillStyle = 'rgba(250, 248, 244, 0.72)';
    ctx.font = '500 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`SaaS · AI · Mobile · Web  |  ${projectCount} Projects`, 1000, 26);

    // Left Workspace Headline preview
    ctx.textAlign = 'left';
    ctx.fillStyle = '#E5C98B';
    ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('PRODUCTION ARCHIVE', 46, 128);

    ctx.fillStyle = '#FAF8F4';
    ctx.font = '600 44px Georgia, "Times New Roman", serif';
    ctx.fillText('Shipped', 46, 184);
    ctx.fillText('Systems.', 46, 232);

    ctx.fillStyle = 'rgba(250, 248, 244, 0.72)';
    ctx.font = '400 16px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('SaaS & ERP · AI Agents · Flutter', 46, 274);

    // Warm champagne note pill
    ctx.fillStyle = '#E5C98B';
    ctx.beginPath();
    ctx.roundRect(46, 304, 210, 38, 10);
    ctx.fill();
    ctx.fillStyle = '#052B21';
    ctx.font = '700 13px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(`${projectCount} live production builds`, 64, 328);

    // Right: 2 Crisp OS App Windows featuring the user's real project screenshots
    const slots = [
      { x: 320, y: 92, w: 320, h: 430, label: 'coreerp.app' },
      { x: 664, y: 122, w: 320, h: 430, label: 'dbram.app' },
    ];

    slots.forEach((slot, i) => {
      ctx.save();
      ctx.fillStyle = '#FAF8F4';
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 16);
      ctx.fill();

      // Mini OS Window titlebar
      ctx.fillStyle = '#EFEAE0';
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, 34, [16, 16, 0, 0]);
      ctx.fill();
      ctx.fillStyle = '#4A4944';
      ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(slot.label, slot.x + 14, slot.y + 21);

      // Clip screenshot area
      ctx.beginPath();
      ctx.roundRect(slot.x + 10, slot.y + 42, slot.w - 20, 236, 10);
      ctx.clip();

      const img = loadedImgs[i];
      if (img && img.complete && img.naturalWidth > 0) {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        const boxW = slot.w - 20;
        const boxH = 236;
        const scale = Math.max(boxW / iw, boxH / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.drawImage(img, slot.x + 10 + (boxW - dw) / 2, slot.y + 42, dw, dh);
      } else {
        ctx.fillStyle = '#122620';
        ctx.fillRect(slot.x + 10, slot.y + 42, slot.w - 20, 236);
      }
      ctx.restore();

      // Subtle card caption bars
      ctx.fillStyle = '#161614';
      ctx.fillRect(slot.x + 18, slot.y + 300, 145, 10);
      ctx.fillStyle = 'rgba(22, 22, 20, 0.35)';
      ctx.fillRect(slot.x + 18, slot.y + 322, 240, 7);
      ctx.fillRect(slot.x + 18, slot.y + 338, 196, 7);
      ctx.fillStyle = '#065F46';
      ctx.fillRect(slot.x + 18, slot.y + 372, 86, 8);
    });

    texture.needsUpdate = true;
  };

  draw([]);
  return { canvas, texture, draw };
}

export function createLaptopScene({
  canvas,
  container,
  previewImages,
  projectCount,
}: CreateLaptopSceneOpts): LaptopSceneHandle {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 1.35, 6.2);
  camera.lookAt(0, 0.08, 0);

  // Studio 3-point PBR lighting tailored for brushed aluminum on dark forest emerald
  const hemi = new THREE.HemisphereLight(0xfff9ee, 0x05281f, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff6e5, 2.0);
  keyLight.position.set(3.8, 5.4, 4.6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x6ee7b7, 1.05);
  rimLight.position.set(-4.2, 2.6, -2.5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xe5c98b, 0.72);
  fillLight.position.set(0, -1.5, 4.2);
  scene.add(fillLight);

  // Live screen bounce light illuminating the keyboard deck as the lid opens
  const screenGlowLight = new THREE.PointLight(0x9ff4d6, 0, 4.5, 2);
  screenGlowLight.position.set(0, 0.95, 0.25);

  const disposables: Array<{ dispose: () => void }> = [];

  // Shared brushed titanium-champagne aluminum unibody PBR material
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0xd9d2c4,
    roughness: 0.26,
    metalness: 0.72,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x161c1a,
    roughness: 0.42,
    metalness: 0.55,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x0a0d0c,
    roughness: 0.14,
    metalness: 0.15,
  });
  disposables.push(chassisMat, darkMetalMat, bezelMat);

  const root = new THREE.Group();
  scene.add(root);
  root.add(screenGlowLight);

  // Proportions (16:10 precision unibody)
  const W = 3.55;
  const D = 2.38;
  const R = 0.14;
  const baseH = 0.125;
  const lidH = 0.068;

  // ── 1. BASE CHASSIS ──────────────────────────────────────────────
  const baseShape = createRoundedRectShape(W, D, R);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: baseH - 0.03,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 16,
  });
  baseGeo.rotateX(Math.PI / 2); // Extrude downward from y=0 to y=-baseH
  const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
  baseMesh.position.y = baseH;
  root.add(baseMesh);
  disposables.push(baseGeo);

  // Top Keyboard & Trackpad Deck Plane
  const deckTex = createKeyboardDeckTexture();
  const deckMat = new THREE.MeshStandardMaterial({
    map: deckTex,
    roughness: 0.42,
    metalness: 0.28,
  });
  const deckGeo = new THREE.PlaneGeometry(W - 0.08, D - 0.08);
  deckGeo.rotateX(-Math.PI / 2);
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.position.y = baseH + 0.02;
  root.add(deckMesh);
  disposables.push(deckTex, deckMat, deckGeo);

  // Subtle front thumb scoop notch
  const notchGeo = new THREE.BoxGeometry(0.58, 0.034, 0.05);
  const notchMesh = new THREE.Mesh(notchGeo, darkMetalMat);
  notchMesh.position.set(0, baseH - 0.005, D / 2 + 0.004);
  root.add(notchMesh);
  disposables.push(notchGeo);

  // Precision dark rear clutch hinge cylinder
  const hingeGeo = new THREE.CylinderGeometry(0.044, 0.044, W * 0.68, 20);
  hingeGeo.rotateZ(Math.PI / 2);
  const hingeMesh = new THREE.Mesh(hingeGeo, darkMetalMat);
  hingeMesh.position.set(0, baseH + 0.018, -D / 2 + 0.05);
  root.add(hingeMesh);
  disposables.push(hingeGeo);

  // ── 2. HINGED DISPLAY LID (Pivots cleanly from Closed 90° -> Open -13°) ──
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, baseH + 0.022, -D / 2 + 0.05);
  root.add(lidPivot);

  const lidShape = createRoundedRectShape(W, D, R);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: lidH - 0.02,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 16,
  });
  // Shift lid so its bottom edge rests right on the hinge (y = 0 -> y = D)
  lidGeo.translate(0, D / 2, -lidH);
  const lidMesh = new THREE.Mesh(lidGeo, chassisMat);
  lidPivot.add(lidMesh);
  disposables.push(lidGeo);

  // Outer Closed Lid Cover Plate (-Z face, engraved "Bramastyo.")
  const outerTex = createOuterLidTexture(projectCount);
  const outerMat = new THREE.MeshStandardMaterial({
    map: outerTex,
    roughness: 0.3,
    metalness: 0.62,
  });
  const outerGeo = new THREE.PlaneGeometry(W - 0.08, D - 0.08);
  outerGeo.rotateY(Math.PI); // Face -Z (upward when closed!)
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  outerMesh.position.set(0, D / 2, -lidH - 0.016);
  lidPivot.add(outerMesh);
  disposables.push(outerTex, outerMat, outerGeo);

  // Inner Obsidian Glass Bezel (+Z face)
  const bezelGeo = new THREE.PlaneGeometry(W - 0.1, D - 0.1);
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.set(0, D / 2, -0.004);
  lidPivot.add(bezelMesh);
  disposables.push(bezelGeo);

  // Luminous Retina Display Screen (+Z face, powered on as lid opens!)
  const screenCanvas = createRetinaScreenCanvas(projectCount);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenCanvas.texture,
    emissiveMap: screenCanvas.texture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.0,
    roughness: 0.16,
    metalness: 0.05,
  });
  const screenGeo = new THREE.PlaneGeometry(W - 0.24, D - 0.26);
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(0, D / 2 + 0.01, 0.002);
  lidPivot.add(screenMesh);
  disposables.push(screenCanvas.texture, screenMat, screenGeo);

  // Load real project screenshots onto the Retina display asynchronously
  const loadedImgs: HTMLImageElement[] = [];
  previewImages.slice(0, 2).forEach((src, i) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImgs[i] = img;
      screenCanvas.draw(loadedImgs);
      wake();
    };
    img.src = src;
  });

  // Soft studio contact shadow underneath laptop
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sctx = shadowCanvas.getContext('2d')!;
  const sgrad = sctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  sgrad.addColorStop(0, 'rgba(2, 18, 14, 0.58)');
  sgrad.addColorStop(0.65, 'rgba(2, 18, 14, 0.18)');
  sgrad.addColorStop(1, 'rgba(2, 18, 14, 0)');
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 256, 256);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });
  const shadowGeo = new THREE.PlaneGeometry(4.8, 3.5);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.position.set(0, -0.06, 0.08);
  root.add(shadowMesh);
  disposables.push(shadowTex, shadowMat, shadowGeo);

  // Animation state
  let targetOpen = 0;
  let curOpen = 0;
  let targetZoom = 0;
  let curZoom = 0;
  let targetPtrX = 0;
  let targetPtrY = 0;
  let curPtrX = 0;
  let curPtrY = 0;
  let rafId = 0;
  let running = false;
  let disposed = false;

  const resize = () => {
    if (disposed) return;
    const rect = container.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  };

  const applyPose = () => {
    const o = curOpen;
    const z = curZoom;
    const zEase = z * z * (3 - 2 * z);

    // 1. Hinged Lid: 90° (closed flat on base) -> -13° (~103° open workstation angle)
    lidPivot.rotation.x = Math.PI / 2 - o * (Math.PI / 2 + 0.22);

    // 2. Retina display powers on smoothly as lid opens past 12%
    const power = Math.max(0, Math.min(1, (o - 0.12) / 0.55));
    screenMat.emissiveIntensity = power * 0.92;
    screenGlowLight.intensity = power * 1.15;

    // 3. Laptop orientation: studio 3/4 angle when closed -> straight front-on when open & zooming
    const settleAngle = Math.min(1, o * 1.15);
    const hoverScale = 1 - zEase * 0.9;
    root.rotation.x = (0.44 - settleAngle * 0.34) + curPtrY * 0.08 * hoverScale;
    root.rotation.y = (-0.32 * (1 - settleAngle)) + curPtrX * 0.14 * hoverScale;
    root.position.y = -0.14 - o * 0.62 - zEase * 0.12;

    // 4. Camera smoothly dollies straight into the glowing Retina display during zoomP
    const camZ = 6.2 - o * 0.45 - zEase * 3.85;
    const camY = 1.38 - o * 0.55 - zEase * 0.22;
    camera.position.set(0, camY, camZ);
    camera.lookAt(0, 0.08 + o * 0.44 + zEase * 0.12, -o * 0.35);
  };

  const renderLoop = () => {
    if (disposed) return;
    curOpen += (targetOpen - curOpen) * 0.15;
    curZoom += (targetZoom - curZoom) * 0.15;
    curPtrX += (targetPtrX - curPtrX) * 0.12;
    curPtrY += (targetPtrY - curPtrY) * 0.12;

    applyPose();
    renderer.render(scene, camera);

    const settled =
      Math.abs(targetOpen - curOpen) < 0.0008 &&
      Math.abs(targetZoom - curZoom) < 0.0008 &&
      Math.abs(targetPtrX - curPtrX) < 0.0008 &&
      Math.abs(targetPtrY - curPtrY) < 0.0008;

    if (settled) {
      curOpen = targetOpen;
      curZoom = targetZoom;
      curPtrX = targetPtrX;
      curPtrY = targetPtrY;
      applyPose();
      renderer.render(scene, camera);
      running = false;
      return;
    }

    rafId = requestAnimationFrame(renderLoop);
  };

  const wake = () => {
    if (disposed || running) return;
    running = true;
    rafId = requestAnimationFrame(renderLoop);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  return {
    setProgress(openP: number, zoomP: number) {
      targetOpen = Math.max(0, Math.min(1, openP));
      targetZoom = Math.max(0, Math.min(1, zoomP));
      wake();
    },
    setPointer(nx: number, ny: number) {
      targetPtrX = Math.max(-1, Math.min(1, nx));
      targetPtrY = Math.max(-1, Math.min(1, ny));
      wake();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
