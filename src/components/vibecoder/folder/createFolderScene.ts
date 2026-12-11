import * as THREE from 'three';

export interface FolderSceneOptions {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  previewImages: string[];
  projectCount: number;
}

export interface FolderSceneHandle {
  setProgress: (openP: number, zoomP: number) => void;
  setPointer: (nx: number, ny: number) => void;
  dispose: () => void;
}

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const rr = Math.min(r, w / 2, h / 2);
  const x = -w / 2;
  const y = 0; // bottom edge sits at y=0 for natural flap hinge!
  const s = new THREE.Shape();
  s.moveTo(x + rr, y);
  s.lineTo(x + w - rr, y);
  s.absarc(x + w - rr, y + rr, rr, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - rr);
  s.absarc(x + w - rr, y + h - rr, rr, 0, Math.PI / 2, false);
  s.lineTo(x + rr, y + h);
  s.absarc(x + rr, y + h - rr, rr, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + rr);
  s.absarc(x + rr, y + rr, rr, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Realistic folder back-plate with integrated macOS-style top-left tab */
function folderBackShape(w: number, h: number, tabW: number, tabH: number, r: number): THREE.Shape {
  const x = -w / 2;
  const y = 0;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  // Step up into top-left tab with smooth S-curve
  s.lineTo(x + tabW + 0.24, y + h);
  s.bezierCurveTo(
    x + tabW + 0.08,
    y + h,
    x + tabW + 0.06,
    y + h + tabH,
    x + tabW - 0.14,
    y + h + tabH
  );
  s.lineTo(x + r, y + h + tabH);
  s.absarc(x + r, y + h + tabH - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** High-DPI procedural kraft/ivory linen cover texture for the front 3D folder flap */
function makeFrontCoverTexture(projectCount: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 680;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  // Warm tactile linen-champagne cardstock gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#F8F0DB');
  grad.addColorStop(0.55, '#EFE1BE');
  grad.addColorStop(1, '#DFCA97');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle tactile paper fiber grain
  ctx.fillStyle = 'rgba(20, 20, 18, 0.025)';
  for (let i = 0; i < 1400; i++) {
    const px = (i * 197) % W;
    const py = (i * 313) % H;
    ctx.fillRect(px, py, 2, 2);
  }

  // Top soft specular rim highlight
  const rim = ctx.createLinearGradient(0, 0, 0, 24);
  rim.addColorStop(0, 'rgba(255,255,255,0.65)');
  rim.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, W, 24);

  // Subtle embossed inner hairline frame
  ctx.strokeStyle = 'rgba(7, 59, 46, 0.14)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // Top-left printed editorial title
  ctx.fillStyle = '#065F46';
  ctx.font = '700 22px ui-monospace, "IBM Plex Mono", monospace';
  ctx.fillText(`ARCHIVE // ${projectCount} SHIPPED SYSTEMS`, 72, 112);

  ctx.fillStyle = '#161614';
  ctx.font = '700 84px Georgia, "Fraunces", serif';
  ctx.fillText('Bramastyo', 70, 232);
  ctx.fillStyle = '#065F46';
  ctx.fillText('Portfolio.', 70, 326);

  // Subtle divider line
  ctx.fillStyle = 'rgba(22, 22, 20, 0.14)';
  ctx.fillRect(72, 376, 260, 3);

  ctx.fillStyle = '#4A463B';
  ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Web · Flutter Mobile · Practical AI', 72, 424);

  // Bottom-left scroll prompt
  ctx.fillStyle = '#5B5648';
  ctx.font = '600 20px ui-monospace, "IBM Plex Mono", monospace';
  ctx.fillText('SCROLL OR CLICK TO OPEN ↓', 72, H - 78);

  // Bottom-right geometric architectural checkerboard accent
  const sq = 22;
  const startX = W - 72 - sq * 6;
  const startY = H - 72 - sq * 2;
  ctx.fillStyle = '#065F46';
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      if ((row + col) % 2 === 0) {
        ctx.fillRect(startX + col * sq, startY + row * sq, sq - 3, sq - 3);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Framed miniature OS card texture for each physical 3D sheet inside the folder */
function makeSheetPlaceholderTexture(index: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 340;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(0, 0, 512, 340);
  ctx.fillStyle = '#EFEAE0';
  ctx.fillRect(0, 0, 512, 38);
  ctx.fillStyle = '#065F46';
  ctx.beginPath();
  ctx.arc(482, 19, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#78746A';
  ctx.font = '600 18px ui-monospace, monospace';
  ctx.fillText(`project-0${index + 1}.app`, 20, 25);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFolderScene(opts: FolderSceneOptions): FolderSceneHandle {
  const { canvas, container, previewImages, projectCount } = opts;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 1.85, 6.9);
  camera.lookAt(0, 1.25, 0);

  // Studio 3-point lighting for realistic tactile PBR shading
  scene.add(new THREE.AmbientLight(0xfffaf0, 1.2));

  const keyLight = new THREE.DirectionalLight(0xfff7e6, 2.2);
  keyLight.position.set(-2.8, 5.2, 5.4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xa7f3d0, 1.1);
  rimLight.position.set(4.2, 3.2, -3.0);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xfde68a, 0.65);
  fillLight.position.set(2.0, -1.5, 4.0);
  scene.add(fillLight);

  const folderRoot = new THREE.Group();
  scene.add(folderRoot);

  // Dimensions in world units
  const W = 3.55;
  const H_BACK = 2.35;
  const TAB_W = 1.28;
  const TAB_H = 0.34;
  const H_FRONT = 2.16;
  const R = 0.22;

  // 1. Back Extruded Plate (with macOS tab)
  const backGeo = new THREE.ExtrudeGeometry(folderBackShape(W, H_BACK, TAB_W, TAB_H, R), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 8,
  });
  const backMat = new THREE.MeshStandardMaterial({
    color: 0xc8b17e,
    roughness: 0.62,
    metalness: 0.06,
  });
  const backMesh = new THREE.Mesh(backGeo, backMat);
  backMesh.position.set(0, 0, -0.22);
  folderRoot.add(backMesh);

  // Spine bottom gusset connecting back plate and front flap
  const spineGeo = new THREE.BoxGeometry(W - 0.16, 0.09, 0.34);
  const spineMesh = new THREE.Mesh(spineGeo, backMat);
  spineMesh.position.set(0, 0.045, -0.04);
  folderRoot.add(spineMesh);

  // 2. Three Physical 3D Project Sheets Sitting INSIDE the Folder Pocket (z = -0.09, -0.04, +0.01)
  const sheetGroup = new THREE.Group();
  folderRoot.add(sheetGroup);

  const sheetW = 1.92;
  const sheetH = 1.26;
  const sheetBaseGeo = new THREE.BoxGeometry(sheetW, sheetH, 0.026);
  const sheetBorderMat = new THREE.MeshStandardMaterial({
    color: 0xfaf8f4,
    roughness: 0.45,
    metalness: 0.02,
  });
  const sheetFaceGeo = new THREE.PlaneGeometry(sheetW - 0.1, sheetH - 0.1);

  const sheets: THREE.Group[] = [];
  const texLoader = new THREE.TextureLoader();
  const loadedTextures: THREE.Texture[] = [];

  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const cardMesh = new THREE.Mesh(sheetBaseGeo, sheetBorderMat);
    g.add(cardMesh);

    const placeholderTex = makeSheetPlaceholderTexture(i);
    loadedTextures.push(placeholderTex);

    const faceMat = new THREE.MeshStandardMaterial({
      map: placeholderTex,
      roughness: 0.35,
      metalness: 0.02,
    });
    const face = new THREE.Mesh(sheetFaceGeo, faceMat);
    face.position.z = 0.015;
    g.add(face);

    const imgUrl = previewImages[i];
    if (imgUrl) {
      texLoader.load(
        imgUrl,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
          loadedTextures.push(tex);
          faceMat.map = tex;
          faceMat.needsUpdate = true;
          wake();
        },
        undefined,
        () => {}
      );
    }

    // Rest neatly tucked inside pocket with only top ~22% peeking above front flap
    const baseZ = -0.10 + i * 0.045;
    const baseX = (i - 1) * 0.42;
    const baseY = 1.48 + (i === 1 ? 0.12 : 0.03);
    const baseRotZ = (1 - i) * 0.06;
    g.position.set(baseX, baseY, baseZ);
    g.rotation.z = baseRotZ;
    g.userData = { baseX, baseY, baseZ, baseRotZ };

    sheetGroup.add(g);
    sheets.push(g);
  }

  // 3. Front Hinged 3D Folder Flap (pivots cleanly at bottom edge y=0, z=+0.12 -> PHYSICALLY IN FRONT of sheets!)
  const frontPivot = new THREE.Group();
  frontPivot.position.set(0, 0, 0.12);
  folderRoot.add(frontPivot);

  const frontShape = roundedRectShape(W, H_FRONT, R);
  const frontGeo = new THREE.ExtrudeGeometry(frontShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 8,
  });
  const frontEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xe3cf9d,
    roughness: 0.52,
    metalness: 0.05,
  });
  const frontMesh = new THREE.Mesh(frontGeo, frontEdgeMat);
  frontPivot.add(frontMesh);

  // Printed Front Face Overlay on the extruded flap (with rounded alpha via ShapeGeometry UVs)
  const coverTex = makeFrontCoverTexture(projectCount);
  loadedTextures.push(coverTex);

  const faceGeo = new THREE.ShapeGeometry(frontShape, 8);
  // Normalize UVs cleanly to [0..1]
  const posAttr = faceGeo.attributes.position;
  const uvs = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvs[i * 2] = (posAttr.getX(i) + W / 2) / W;
    uvs[i * 2 + 1] = posAttr.getY(i) / H_FRONT;
  }
  faceGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

  const coverMat = new THREE.MeshStandardMaterial({
    map: coverTex,
    roughness: 0.55,
    metalness: 0.03,
  });
  const coverMesh = new THREE.Mesh(faceGeo, coverMat);
  coverMesh.position.z = 0.088;
  frontPivot.add(coverMesh);

  // Soft Ground Contact Shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext('2d')!;
  const sg = sctx.createRadialGradient(128, 64, 12, 128, 64, 118);
  sg.addColorStop(0, 'rgba(0,0,0,0.45)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 256, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  loadedTextures.push(shadowTex);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 1.4).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadowPlane.position.set(0, -0.06, 0);
  folderRoot.add(shadowPlane);

  // State
  let targetOpen = 0;
  let targetZoom = 0;
  let curOpen = 0;
  let curZoom = 0;
  let ptrX = 0;
  let ptrY = 0;
  let curPtrX = 0;
  let curPtrY = 0;
  let disposed = false;
  let rafId = 0;
  let running = false;

  const fit = () => {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const renderScene = () => {
    // Smooth damping
    const lerpF = 0.16;
    const dOpen = targetOpen - curOpen;
    const dZoom = targetZoom - curZoom;
    const dPx = ptrX - curPtrX;
    const dPy = ptrY - curPtrY;

    const moving =
      Math.abs(dOpen) > 0.0008 ||
      Math.abs(dZoom) > 0.0008 ||
      Math.abs(dPx) > 0.001 ||
      Math.abs(dPy) > 0.001;

    curOpen += dOpen * lerpF;
    curZoom += dZoom * lerpF;
    curPtrX += dPx * 0.12;
    curPtrY += dPy * 0.12;

    // 1. Hinge front flap smoothly forward in true 3D (+X rotation tilts top forward toward camera!)
    frontPivot.rotation.x = curOpen * 0.92; // ~53 deg open

    // 2. Lift and fan out the 3 physical sheets out of the pocket!
    const spreadX = [-1.18, 0, 1.18];
    const fanRotZ = [0.19, 0, -0.19];
    sheets.forEach((g, idx) => {
      const { baseX, baseY, baseZ, baseRotZ } = g.userData;
      g.position.x = baseX + (spreadX[idx] - baseX) * curOpen;
      g.position.y = baseY + curOpen * (idx === 1 ? 1.05 : 0.85) + curZoom * 0.45;
      g.position.z = baseZ + curOpen * 0.14;
      g.rotation.z = baseRotZ + (fanRotZ[idx] - baseRotZ) * curOpen;
      g.rotation.x = -curOpen * 0.08;
    });

    // 3. Subtle floating + pointer parallax tilt + portal zoom into camera
    folderRoot.rotation.y = curPtrX * 0.22;
    folderRoot.rotation.x = -0.06 + curPtrY * 0.12 + curOpen * 0.08;
    const s = 1 + curZoom * 1.45;
    folderRoot.scale.set(s, s, s);
    folderRoot.position.y = -0.15 - curZoom * 0.65;
    shadowPlane.material.opacity = Math.max(0, 1 - curZoom * 2.2);

    renderer.render(scene, camera);

    if (moving) {
      rafId = requestAnimationFrame(renderScene);
    } else {
      running = false;
    }
  };

  const wake = () => {
    if (disposed || running) return;
    running = true;
    rafId = requestAnimationFrame(renderScene);
  };

  const ro = new ResizeObserver(() => {
    fit();
    wake();
  });
  ro.observe(container);
  fit();
  wake();

  return {
    setProgress(openP: number, zoomP: number) {
      targetOpen = openP;
      targetZoom = zoomP;
      wake();
    },
    setPointer(nx: number, ny: number) {
      ptrX = nx;
      ptrY = ny;
      wake();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      loadedTextures.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => m.dispose());
      });
      renderer.dispose();
    },
  };
}
