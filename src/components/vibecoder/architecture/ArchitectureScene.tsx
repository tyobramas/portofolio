import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ANIMATION_CONFIG,
  bellPulse,
  easeInOutCubic,
  plateauEnvelope,
  rangeProgress,
} from './animationConfig';
import {
  API_CUBES,
  API_PERIPHERAL_BRANCHES,
  DATA_CYLINDER_SPEC,
  DATA_PERIPHERAL_PATHS,
  DATA_SERVERS,
  ISO_CONFIG,
  PIPELINE_ANCHORS,
  VERTICAL_ALIGNMENT_ANCHORS,
  type LayerId,
  type Point2D,
} from './geometryConfig';
import {
  IsometricCube,
  IsometricCylinder,
  IsometricNode,
  IsometricPlate,
  LayerLabel,
} from './IsometricPrimitives';
import {
  buildIsoPolylinePath,
  buildIsoRectPath,
  buildIsoRoundedRectPath,
  fmt,
  getIsoCircleRadii,
  project,
  samplePolyline2D,
} from './projection';

interface ArchitectureSceneProps {
  /** Normalized cursor offset in [-1..1] driven from the Hero pointer container */
  pointerTargetRef: React.MutableRefObject<{ x: number; y: number }>;
}

interface LayerOffset {
  x: number;
  y: number;
}

/**
 * ArchitectureScene
 * Continuously animated, mathematically projected isometric 3-layer software architecture
 * (Interface → API → Data) rendered purely in native inline SVG:
 * - Zero external static images, zero extra WebGL context
 * - Single unified 60fps rAF master loop (0 React re-renders per frame)
 * - Nested transform hierarchy: Base projection → Idle Float → Cursor Parallax → Hover feedback
 * - Vertical dashed connectors and live data packets stay dynamically locked to moving endpoints
 * - Always visible & looping on desktop, tablet, and mobile; respects prefers-reduced-motion
 */
export default function ArchitectureScene({ pointerTargetRef }: ArchitectureSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [hoveredLayer, setHoveredLayer] = useState<LayerId | null>(null);
  const [hoveredCubeId, setHoveredCubeId] = useState<string | null>(null);

  // Refs synced to interaction state so the rAF loop reads latest values without restarting
  const hoveredLayerRef = useRef<LayerId | null>(null);
  const hoveredCubeRef = useRef<string | null>(null);
  useEffect(() => {
    hoveredLayerRef.current = hoveredLayer;
  }, [hoveredLayer]);
  useEffect(() => {
    hoveredCubeRef.current = hoveredCubeId;
  }, [hoveredCubeId]);

  // Nested transform refs for each layer (float + parallax + hover lift)
  const interfaceFloatRef = useRef<SVGGElement>(null);
  const apiFloatRef = useRef<SVGGElement>(null);
  const dataFloatRef = useRef<SVGGElement>(null);

  const interfaceParallaxRef = useRef<SVGGElement>(null);
  const apiParallaxRef = useRef<SVGGElement>(null);
  const dataParallaxRef = useRef<SVGGElement>(null);

  // Dynamic vertical connector line refs (locked to live layer endpoints)
  const alignLineTopRefs = useRef<Array<SVGLineElement | null>>([]);
  const alignLineBotRefs = useRef<Array<SVGLineElement | null>>([]);
  const pipeTopLineRef = useRef<SVGLineElement>(null);
  const pipeBotLineRef = useRef<SVGLineElement>(null);
  const pipeTopGlowRef = useRef<SVGLineElement>(null);
  const pipeBotGlowRef = useRef<SVGLineElement>(null);

  // Phase animation element refs
  const uiSweepRef = useRef<SVGPathElement>(null);
  const uiButtonGlowRef = useRef<SVGPathElement>(null);
  const uiResponseGlowRef = useRef<SVGPathElement>(null);

  const apiHubPulseRef = useRef<SVGEllipseElement>(null);
  const apiActiveRouteGlowRef = useRef<SVGPathElement>(null);
  const primaryCubeLiftRef = useRef<SVGGElement>(null);
  const primaryCubeOrangeRef = useRef<SVGGElement>(null);

  const dbHighlightRef = useRef<SVGGElement>(null);
  const dbScanArcRef = useRef<SVGPathElement>(null);
  const dbLedRef0 = useRef<SVGCircleElement>(null);
  const dbLedRef1 = useRef<SVGCircleElement>(null);
  const dbLedRef2 = useRef<SVGCircleElement>(null);

  // Live traveling data packet refs
  const packetGroupRef = useRef<SVGGElement>(null);
  const packetHaloRef = useRef<SVGCircleElement>(null);
  const packetCoreRef = useRef<SVGCircleElement>(null);

  // Precompute static projected geometry once from shared ISO_CONFIG
  const geom = useMemo(() => {
    const zI = ISO_CONFIG.layers.interface.z;
    const zA = ISO_CONFIG.layers.api.z;
    const zD = ISO_CONFIG.layers.data.z;

    // ── LAYER 01: INTERFACE wireframe UI drawn directly onto isometric plane ──
    const browserFrame = buildIsoRoundedRectPath(-82, -82, 82, 82, zI, 8);
    const browserHeaderLine = buildIsoPolylinePath(
      [
        [-82, -58],
        [82, -58],
      ],
      zI
    );
    const browserDots = [-68, -56, -44].map((dx) => project(dx, -70, zI));
    const addressBar = buildIsoRectPath(-24, -74, 48, -66, zI);

    // Hero image placeholder with iconic diagonal X lines
    const mediaBox = buildIsoRectPath(-72, -46, 12, 22, zI);
    const mediaDiag1 = buildIsoPolylinePath(
      [
        [-72, -46],
        [12, 22],
      ],
      zI
    );
    const mediaDiag2 = buildIsoPolylinePath(
      [
        [12, -46],
        [-72, 22],
      ],
      zI
    );

    // Lower-left button + supporting text lines
    const ctaBtn = buildIsoRoundedRectPath(-72, 34, -26, 54, zI, 4);
    const subLinesLeft = [
      buildIsoPolylinePath(
        [
          [-16, 38],
          [12, 38],
        ],
        zI
      ),
      buildIsoPolylinePath(
        [
          [-16, 50],
          [4, 50],
        ],
        zI
      ),
      buildIsoPolylinePath(
        [
          [-72, 66],
          [2, 66],
        ],
        zI
      ),
    ];

    // Right sidebar / form panel on Interface plate
    const sideCardTop = buildIsoRectPath(24, -46, 72, -6, zI);
    const sideTopLines = [
      buildIsoPolylinePath(
        [
          [32, -36],
          [64, -36],
        ],
        zI
      ),
      buildIsoPolylinePath(
        [
          [32, -26],
          [58, -26],
        ],
        zI
      ),
      buildIsoPolylinePath(
        [
          [32, -16],
          [62, -16],
        ],
        zI
      ),
    ];

    // Two miniature form/checklist blocks on bottom-right
    const checkBox1 = buildIsoRectPath(24, 6, 38, 20, zI);
    const checkLines1 = [
      buildIsoPolylinePath(
        [
          [44, 10],
          [72, 10],
        ],
        zI
      ),
      buildIsoPolylinePath(
        [
          [44, 18],
          [66, 18],
        ],
        zI
      ),
    ];
    const checkBox2 = buildIsoRectPath(24, 30, 38, 44, zI);
    const checkLines2 = [
      buildIsoPolylinePath(
        [
          [44, 34],
          [72, 34],
        ],
        zI
      ),
      buildIsoPolylinePath(
        [
          [44, 42],
          [62, 42],
        ],
        zI
      ),
    ];
    const formFooterBar = buildIsoRectPath(24, 54, 72, 66, zI);

    // ── LAYER 02: API routing paths & hub ──
    const apiHubPt = project(PIPELINE_ANCHORS.apiHub.x, PIPELINE_ANCHORS.apiHub.y, zA);
    const apiHubRadii = getIsoCircleRadii(10);
    const apiCubeRoutes = API_CUBES.map((cube) => ({
      id: cube.id,
      path: buildIsoPolylinePath(cube.routeFromHub, zA),
      pts2D: cube.routeFromHub.map(([x, y]) => project(x, y, zA)),
    }));
    const apiPeripheralPaths = API_PERIPHERAL_BRANCHES.map((branch) => ({
      path: buildIsoPolylinePath(branch, zA),
      end: branch[branch.length - 1],
    }));

    // ── LAYER 03: DATA storage paths ──
    const dataServerRoutes = DATA_SERVERS.map((srv) => ({
      id: srv.id,
      path: buildIsoPolylinePath(srv.routeFromDb, zD),
    }));
    const dataPeripheralPaths = DATA_PERIPHERAL_PATHS.map((branch) => ({
      path: buildIsoPolylinePath(branch, zD),
      end: branch[branch.length - 1],
    }));

    // ── Base anchor points for dynamic vertical connectors & packet trajectories ──
    const alignAnchors = VERTICAL_ALIGNMENT_ANCHORS.map((a) => ({
      id: a.id,
      top: project(a.x, a.y, zI),
      mid: project(a.x, a.y, zA),
      bot: project(a.x, a.y, zD),
    }));

    const pipeInterface = project(
      PIPELINE_ANCHORS.interfaceHub.x,
      PIPELINE_ANCHORS.interfaceHub.y,
      zI
    );
    const pipeApi = project(PIPELINE_ANCHORS.apiHub.x, PIPELINE_ANCHORS.apiHub.y, zA);
    const pipeDataTop = project(
      DATA_CYLINDER_SPEC.cx,
      DATA_CYLINDER_SPEC.cy,
      zD + DATA_CYLINDER_SPEC.height
    );

    const primaryCube = API_CUBES.find((c) => c.isPrimaryActive) || API_CUBES[API_CUBES.length - 1];
    const primaryRoute2D = primaryCube.routeFromHub.map(([x, y]) => project(x, y, zA));
    const primaryCubeCenter2D = project(primaryCube.cx, primaryCube.cy, zA + primaryCube.height * 0.5);

    return {
      zI,
      zA,
      zD,
      browserFrame,
      browserHeaderLine,
      browserDots,
      addressBar,
      mediaBox,
      mediaDiag1,
      mediaDiag2,
      ctaBtn,
      subLinesLeft,
      sideCardTop,
      sideTopLines,
      checkBox1,
      checkLines1,
      checkBox2,
      checkLines2,
      formFooterBar,
      apiHubPt,
      apiHubRadii,
      apiCubeRoutes,
      apiPeripheralPaths,
      dataServerRoutes,
      dataPeripheralPaths,
      alignAnchors,
      pipeInterface,
      pipeApi,
      pipeDataTop,
      primaryCube,
      primaryRoute2D,
      primaryCubeCenter2D,
    };
  }, []);

  // Single unified 60fps rAF animation + parallax + connector synchronization loop
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let rafId = 0;
    let inView = true;
    let lastTs = 0;
    let elapsedMs = 0;

    // Smoothed parallax state + per-layer hover elevation state
    const smoothPtr = { x: 0, y: 0 };
    const layerHoverLift = { interface: 0, api: 0, data: 0 };
    let primaryCubeOrangeMix = 0;

    const updateVerticalLines = (offI: LayerOffset, offA: LayerOffset, offD: LayerOffset) => {
      for (let i = 0; i < geom.alignAnchors.length; i++) {
        const a = geom.alignAnchors[i];
        const topEl = alignLineTopRefs.current[i];
        if (topEl) {
          topEl.setAttribute('x1', fmt(a.top.x + offI.x));
          topEl.setAttribute('y1', fmt(a.top.y + offI.y));
          topEl.setAttribute('x2', fmt(a.mid.x + offA.x));
          topEl.setAttribute('y2', fmt(a.mid.y + offA.y));
        }
        const botEl = alignLineBotRefs.current[i];
        if (botEl) {
          botEl.setAttribute('x1', fmt(a.mid.x + offA.x));
          botEl.setAttribute('y1', fmt(a.mid.y + offA.y));
          botEl.setAttribute('x2', fmt(a.bot.x + offD.x));
          botEl.setAttribute('y2', fmt(a.bot.y + offD.y));
        }
      }

      const setPipe = (
        line: SVGLineElement | null,
        glow: SVGLineElement | null,
        p1: Point2D,
        o1: LayerOffset,
        p2: Point2D,
        o2: LayerOffset
      ) => {
        const x1 = fmt(p1.x + o1.x);
        const y1 = fmt(p1.y + o1.y);
        const x2 = fmt(p2.x + o2.x);
        const y2 = fmt(p2.y + o2.y);
        if (line) {
          line.setAttribute('x1', x1);
          line.setAttribute('y1', y1);
          line.setAttribute('x2', x2);
          line.setAttribute('y2', y2);
        }
        if (glow) {
          glow.setAttribute('x1', x1);
          glow.setAttribute('y1', y1);
          glow.setAttribute('x2', x2);
          glow.setAttribute('y2', y2);
        }
      };

      setPipe(
        pipeTopLineRef.current,
        pipeTopGlowRef.current,
        geom.pipeInterface,
        offI,
        geom.pipeApi,
        offA
      );
      setPipe(
        pipeBotLineRef.current,
        pipeBotGlowRef.current,
        geom.pipeApi,
        offA,
        geom.pipeDataTop,
        offD
      );
    };

    // Reduced-motion static executive frame (shows iconic active orange cube cleanly)
    if (reducedMotion) {
      updateVerticalLines({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 });
      if (primaryCubeOrangeRef.current) {
        primaryCubeOrangeRef.current.style.opacity = '1';
      }
      if (primaryCubeLiftRef.current) {
        primaryCubeLiftRef.current.setAttribute('transform', 'translate(0, -4)');
      }
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = !!entry?.isIntersecting;
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(container);

    const frame = (ts: number) => {
      rafId = requestAnimationFrame(frame);
      if (!inView || document.hidden) {
        lastTs = ts;
        return;
      }

      const dt = lastTs ? Math.min(50, ts - lastTs) : 16.67;
      lastTs = ts;
      elapsedMs += dt;

      // 1. Secondary Idle Vertical Float (phase-shifted per layer)
      const fI =
        Math.sin(elapsedMs * ANIMATION_CONFIG.idleFloat.interface.speed + ANIMATION_CONFIG.idleFloat.interface.phase) *
        ANIMATION_CONFIG.idleFloat.interface.amp;
      const fA =
        Math.sin(elapsedMs * ANIMATION_CONFIG.idleFloat.api.speed + ANIMATION_CONFIG.idleFloat.api.phase) *
        ANIMATION_CONFIG.idleFloat.api.amp;
      const fD =
        Math.sin(elapsedMs * ANIMATION_CONFIG.idleFloat.data.speed + ANIMATION_CONFIG.idleFloat.data.phase) *
        ANIMATION_CONFIG.idleFloat.data.amp;

      // 2. Smooth Pointer Parallax (desktop fine pointer only; zero on touch)
      const targetPtr = finePointer ? pointerTargetRef.current : { x: 0, y: 0 };
      const damp = 1 - Math.pow(1 - ANIMATION_CONFIG.parallax.damping, dt / 16.67);
      smoothPtr.x += (targetPtr.x - smoothPtr.x) * damp;
      smoothPtr.y += (targetPtr.y - smoothPtr.y) * damp;

      // 3. Smooth Per-Layer Hover Lift
      const hLayer = hoveredLayerRef.current;
      const liftStep = Math.min(1, dt * 0.012);
      layerHoverLift.interface +=
        ((hLayer === 'interface' ? -ANIMATION_CONFIG.hoverLiftPx : 0) - layerHoverLift.interface) *
        liftStep;
      layerHoverLift.api +=
        ((hLayer === 'api' ? -ANIMATION_CONFIG.hoverLiftPx : 0) - layerHoverLift.api) * liftStep;
      layerHoverLift.data +=
        ((hLayer === 'data' ? -ANIMATION_CONFIG.hoverLiftPx : 0) - layerHoverLift.data) * liftStep;

      const pIx = smoothPtr.x * ANIMATION_CONFIG.parallax.interface.x;
      const pIy = smoothPtr.y * ANIMATION_CONFIG.parallax.interface.y + layerHoverLift.interface;
      const pAx = smoothPtr.x * ANIMATION_CONFIG.parallax.api.x;
      const pAy = smoothPtr.y * ANIMATION_CONFIG.parallax.api.y + layerHoverLift.api;
      const pDx = smoothPtr.x * ANIMATION_CONFIG.parallax.data.x;
      const pDy = smoothPtr.y * ANIMATION_CONFIG.parallax.data.y + layerHoverLift.data;

      // Apply to separate nested transform groups (Float -> Parallax+Hover)
      interfaceFloatRef.current?.setAttribute('transform', `translate(0, ${fmt(fI)})`);
      apiFloatRef.current?.setAttribute('transform', `translate(0, ${fmt(fA)})`);
      dataFloatRef.current?.setAttribute('transform', `translate(0, ${fmt(fD)})`);

      interfaceParallaxRef.current?.setAttribute('transform', `translate(${fmt(pIx)}, ${fmt(pIy)})`);
      apiParallaxRef.current?.setAttribute('transform', `translate(${fmt(pAx)}, ${fmt(pAy)})`);
      dataParallaxRef.current?.setAttribute('transform', `translate(${fmt(pDx)}, ${fmt(pDy)})`);

      // Total effective 2D offsets per layer for exact connector & packet locking
      const offI: LayerOffset = { x: pIx, y: fI + pIy };
      const offA: LayerOffset = { x: pAx, y: fA + pAy };
      const offD: LayerOffset = { x: pDx, y: fD + pDy };

      updateVerticalLines(offI, offA, offD);

      // 4. Seamless 12s Master Request-Response Loop (t in [0..1))
      const t = (elapsedMs % ANIMATION_CONFIG.loopDurationMs) / ANIMATION_CONFIG.loopDurationMs;

      // Phase 1 (0.00–0.15): Interface activity
      const p1 = rangeProgress(t, 0.0, 0.15);
      const p1Active = t >= 0.0 && t < 0.15;
      const uiSweepOpacity = p1Active ? bellPulse(p1) * 0.42 : 0;
      const uiBtnOpacity = p1Active ? bellPulse(rangeProgress(p1, 0.25, 1.0)) * 0.85 : 0;
      if (uiSweepRef.current) uiSweepRef.current.style.opacity = uiSweepOpacity.toFixed(3);
      if (uiButtonGlowRef.current) uiButtonGlowRef.current.style.opacity = uiBtnOpacity.toFixed(3);

      // Phase 2 (0.15–0.30): Request packet Interface -> API
      const p2 = rangeProgress(t, 0.15, 0.3);
      const p2Active = t >= 0.15 && t < 0.3;

      // Phase 3 (0.30–0.45): API hub & active service cube illumination
      const p3 = rangeProgress(t, 0.3, 0.45);
      const p3Active = t >= 0.3 && t < 0.45;

      // Phase 4 (0.45–0.60): Request API -> Data + DB segment scan & LEDs
      const p4 = rangeProgress(t, 0.45, 0.6);
      const p4Active = t >= 0.45 && t < 0.6;

      // Phase 5 (0.60–0.85): Response Data -> API -> Interface
      const p5 = rangeProgress(t, 0.6, 0.85);
      const p5Active = t >= 0.6 && t < 0.85;

      // Phase 6 (0.85–1.00): Interface update confirmation -> seamless fade to 0
      const p6 = rangeProgress(t, 0.85, 1.0);
      const p6Active = t >= 0.85 && t <= 1.0;

      if (uiResponseGlowRef.current) {
        uiResponseGlowRef.current.style.opacity = (p6Active ? bellPulse(p6) * 0.72 : 0).toFixed(3);
      }

      // Primary Active API Cube orange illumination (Phases 3–5, smoothly returns before Phase 6)
      // Also illuminates immediately if user hovers/taps the primary cube!
      const cubeTimelineProgress = rangeProgress(t, 0.32, 0.78);
      const cubeTimelineIntensity =
        t >= 0.32 && t <= 0.78 ? plateauEnvelope(cubeTimelineProgress, 0.18, 0.68, 1.0) : 0;
      const isPrimaryHovered = hoveredCubeRef.current === geom.primaryCube.id;
      const targetCubeMix = isPrimaryHovered ? 1 : cubeTimelineIntensity;
      primaryCubeOrangeMix += (targetCubeMix - primaryCubeOrangeMix) * Math.min(1, dt * 0.014);

      if (primaryCubeOrangeRef.current) {
        primaryCubeOrangeRef.current.style.opacity = primaryCubeOrangeMix.toFixed(3);
      }
      if (primaryCubeLiftRef.current) {
        const liftY = -primaryCubeOrangeMix * ANIMATION_CONFIG.activeCubeLiftPx;
        primaryCubeLiftRef.current.setAttribute('transform', `translate(0, ${fmt(liftY)})`);
      }

      // API Hub & Active Route Glow
      const hubPulse =
        (p2Active ? rangeProgress(p2, 0.72, 1.0) : 0) +
        (p3Active ? bellPulse(rangeProgress(p3, 0, 0.55)) : 0) +
        (p5Active ? bellPulse(rangeProgress(p5, 0.35, 0.65)) * 0.8 : 0);
      if (apiHubPulseRef.current) {
        apiHubPulseRef.current.style.opacity = Math.min(1, hubPulse * 0.85).toFixed(3);
      }
      if (apiActiveRouteGlowRef.current) {
        const routeGlow = Math.max(
          primaryCubeOrangeMix * 0.85,
          p3Active ? bellPulse(p3) : 0,
          isPrimaryHovered ? 0.95 : 0
        );
        apiActiveRouteGlowRef.current.style.opacity = routeGlow.toFixed(3);
      }

      // Vertical Pipe Brightness Pulses
      const pipeTopHighlight =
        (p2Active ? bellPulse(p2) * 0.78 : 0) +
        (p5Active && p5 >= 0.48 ? bellPulse(rangeProgress(p5, 0.48, 1.0)) * 0.85 : 0);
      const pipeBotHighlight =
        (p4Active && p4 <= 0.55 ? bellPulse(rangeProgress(p4, 0, 0.55)) * 0.78 : 0) +
        (p5Active && p5 <= 0.52 ? bellPulse(rangeProgress(p5, 0, 0.52)) * 0.85 : 0);
      if (pipeTopGlowRef.current) {
        pipeTopGlowRef.current.style.opacity = Math.min(1, pipeTopHighlight).toFixed(3);
      }
      if (pipeBotGlowRef.current) {
        pipeBotGlowRef.current.style.opacity = Math.min(1, pipeBotHighlight).toFixed(3);
      }

      // Phase 4: Database highlight, sequential status LEDs & segment ring scan
      const dbPhase = rangeProgress(t, 0.49, 0.64);
      const dbActive = t >= 0.49 && t <= 0.64;
      if (dbHighlightRef.current) {
        dbHighlightRef.current.style.opacity = (dbActive ? bellPulse(dbPhase) * 0.95 : 0).toFixed(3);
      }
      if (dbScanArcRef.current) {
        if (dbActive) {
          const scanU = easeInOutCubic(dbPhase);
          const dashOffset = 34 - scanU * 145;
          dbScanArcRef.current.style.opacity = (bellPulse(dbPhase) * 0.95).toFixed(3);
          dbScanArcRef.current.setAttribute('stroke-dashoffset', fmt(dashOffset));
        } else {
          dbScanArcRef.current.style.opacity = '0';
        }
      }

      const leds = [dbLedRef0.current, dbLedRef1.current, dbLedRef2.current];
      for (let i = 0; i < leds.length; i++) {
        const el = leds[i];
        if (!el) continue;
        if (dbActive) {
          const ledStart = i * 0.18;
          const ledEnd = Math.min(1, ledStart + 0.58);
          const ledU = rangeProgress(dbPhase, ledStart, ledEnd);
          el.style.opacity = (dbPhase >= ledStart && dbPhase <= ledEnd ? bellPulse(ledU) : 0).toFixed(3);
        } else {
          el.style.opacity = '0';
        }
      }

      // 5. Traveling Data Packet Trajectory (Locked to Live Moving Layer Endpoints)
      let px = 0;
      let py = 0;
      let packetOpacity = 0;
      let isOrangePacket = false;

      const pI = { x: geom.pipeInterface.x + offI.x, y: geom.pipeInterface.y + offI.y };
      const pA = { x: geom.pipeApi.x + offA.x, y: geom.pipeApi.y + offA.y };
      const pD = { x: geom.pipeDataTop.x + offD.x, y: geom.pipeDataTop.y + offD.y };
      const liveApiRoute = geom.primaryRoute2D.map((pt) => ({
        x: pt.x + offA.x,
        y: pt.y + offA.y,
      }));

      if (p1Active && p1 > 0.65) {
        // Materialize smoothly at Interface hub before descent
        px = pI.x;
        py = pI.y;
        packetOpacity = rangeProgress(p1, 0.65, 1.0);
        isOrangePacket = false;
      } else if (p2Active) {
        // Descend Interface -> API
        const u = easeInOutCubic(p2);
        px = pI.x + (pA.x - pI.x) * u;
        py = pI.y + (pA.y - pI.y) * u;
        packetOpacity = 1;
        isOrangePacket = u > 0.55;
      } else if (p3Active) {
        // Travel along API network branch into Active Service Cube
        const u = easeInOutCubic(rangeProgress(p3, 0.0, 0.78));
        const pos = samplePolyline2D(liveApiRoute, u);
        px = pos.x;
        py = pos.y;
        packetOpacity = p3 > 0.8 ? 1 - rangeProgress(p3, 0.8, 1.0) : 1;
        isOrangePacket = true;
      } else if (p4Active) {
        // Return from Cube to Hub briefly, then descend API -> Data cylinder
        if (p4 < 0.28) {
          const u = 1 - easeInOutCubic(rangeProgress(p4, 0.0, 0.28));
          const pos = samplePolyline2D(liveApiRoute, u);
          px = pos.x;
          py = pos.y;
          packetOpacity = rangeProgress(p4, 0.0, 0.1);
        } else if (p4 < 0.66) {
          const u = easeInOutCubic(rangeProgress(p4, 0.28, 0.66));
          px = pA.x + (pD.x - pA.x) * u;
          py = pA.y + (pD.y - pA.y) * u;
          packetOpacity = 1;
        } else {
          px = pD.x;
          py = pD.y;
          packetOpacity = 1 - rangeProgress(p4, 0.66, 0.86);
        }
        isOrangePacket = true;
      } else if (p5Active) {
        // Response travels back Data -> API -> Interface
        if (p5 < 0.48) {
          const u = easeInOutCubic(rangeProgress(p5, 0.02, 0.48));
          px = pD.x + (pA.x - pD.x) * u;
          py = pD.y + (pA.y - pD.y) * u;
          packetOpacity = p5 < 0.08 ? rangeProgress(p5, 0.0, 0.08) : 1;
          isOrangePacket = false;
        } else {
          const u = easeInOutCubic(rangeProgress(p5, 0.48, 0.96));
          px = pA.x + (pI.x - pA.x) * u;
          py = pA.y + (pI.y - pA.y) * u;
          packetOpacity = p5 > 0.9 ? 1 - rangeProgress(p5, 0.9, 1.0) : 1;
          isOrangePacket = false;
        }
      }

      if (packetGroupRef.current) {
        packetGroupRef.current.style.opacity = packetOpacity.toFixed(3);
        if (packetOpacity > 0.005) {
          packetGroupRef.current.setAttribute('transform', `translate(${fmt(px)}, ${fmt(py)})`);
        }
      }
      const pktColor = isOrangePacket
        ? ISO_CONFIG.colors.packetOrange
        : ISO_CONFIG.colors.packetCore;
      if (packetCoreRef.current) {
        packetCoreRef.current.setAttribute('fill', pktColor);
      }
      if (packetHaloRef.current) {
        packetHaloRef.current.setAttribute('stroke', pktColor);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [geom, pointerTargetRef]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center select-none"
    >
      <svg
        viewBox={`0 0 ${ISO_CONFIG.viewBox.width} ${ISO_CONFIG.viewBox.height}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto max-h-full overflow-visible"
        role="img"
        aria-labelledby="arch-svg-title arch-svg-desc"
      >
        <title id="arch-svg-title">
          Animated Isometric Software Architecture — Interface, API, and Data Layers
        </title>
        <desc id="arch-svg-desc">
          Interactive three-layer exploded isometric engineering diagram showing a continuous
          request-response data flow moving from the frontend Interface through distributed API
          services to the Data storage layer and back.
        </desc>

        {/* ═══════════════════════════════════════════════════════════════════
            LAYER 03 — DATA (Bottom Plate + Database Cylinder + Storage Units)
           ═══════════════════════════════════════════════════════════════════ */}
        <g ref={dataFloatRef}>
          <g
            ref={dataParallaxRef}
            onPointerEnter={() => setHoveredLayer('data')}
            onPointerLeave={() => setHoveredLayer((prev) => (prev === 'data' ? null : prev))}
            onClick={() => setHoveredLayer((prev) => (prev === 'data' ? null : 'data'))}
            className="cursor-pointer"
          >
            <IsometricPlate z={geom.zD} hovered={hoveredLayer === 'data'} />

            {/* Orthogonal Data Storage Network Paths */}
            {geom.dataServerRoutes.map((route) => (
              <path
                key={route.id}
                d={route.path}
                fill="none"
                stroke={ISO_CONFIG.colors.line}
                strokeWidth={ISO_CONFIG.strokes.wireframeLight}
                strokeOpacity={0.65}
                strokeLinejoin="round"
              />
            ))}
            {geom.dataPeripheralPaths.map((p, idx) => (
              <g key={idx}>
                <path
                  d={p.path}
                  fill="none"
                  stroke={ISO_CONFIG.colors.line}
                  strokeWidth={ISO_CONFIG.strokes.wireframeLight}
                  strokeOpacity={0.48}
                  strokeLinejoin="round"
                />
                <IsometricNode x={p.end[0]} y={p.end[1]} z={geom.zD} r={2.2} />
              </g>
            ))}

            {/* Two Smaller Flanking Server Units */}
            {DATA_SERVERS.map((srv) => (
              <IsometricCube
                key={srv.id}
                cx={srv.cx}
                cy={srv.cy}
                z={geom.zD}
                size={srv.size}
                height={srv.height}
                rackLines
              />
            ))}

            {/* Central 3-Segment Cylindrical Database */}
            <IsometricCylinder
              cx={DATA_CYLINDER_SPEC.cx}
              cy={DATA_CYLINDER_SPEC.cy}
              z={geom.zD}
              radius={DATA_CYLINDER_SPEC.radius}
              height={DATA_CYLINDER_SPEC.height}
              highlightRef={dbHighlightRef}
              scanArcRef={dbScanArcRef}
              ledRefs={[dbLedRef0, dbLedRef1, dbLedRef2]}
            />

            {/* Right-Side Layer Label */}
            <LayerLabel layerId="data" hovered={hoveredLayer === 'data'} />
          </g>
        </g>

        {/* ── Dynamic Vertical Dashed Connectors: API ↔ Data ── */}
        <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
          {geom.alignAnchors.map((a, idx) => (
            <line
              key={`bot-${a.id}`}
              ref={(el) => {
                alignLineBotRefs.current[idx] = el;
              }}
              x1={a.mid.x}
              y1={a.mid.y}
              x2={a.bot.x}
              y2={a.bot.y}
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={ISO_CONFIG.strokes.connector}
              strokeOpacity={0.34}
              strokeDasharray="3 4"
            />
          ))}
          <line
            ref={pipeBotLineRef}
            x1={geom.pipeApi.x}
            y1={geom.pipeApi.y}
            x2={geom.pipeDataTop.x}
            y2={geom.pipeDataTop.y}
            stroke={ISO_CONFIG.colors.line}
            strokeWidth={0.95}
            strokeOpacity={0.46}
            strokeDasharray="3 3.5"
          />
          <line
            ref={pipeBotGlowRef}
            x1={geom.pipeApi.x}
            y1={geom.pipeApi.y}
            x2={geom.pipeDataTop.x}
            y2={geom.pipeDataTop.y}
            stroke={ISO_CONFIG.colors.packetCore}
            strokeWidth={1.65}
            style={{ opacity: 0 }}
          />
        </g>

        {/* ═══════════════════════════════════════════════════════════════════
            LAYER 02 — API (Middle Plate + Routing Hub + 4 Distributed Cubes)
           ═══════════════════════════════════════════════════════════════════ */}
        <g ref={apiFloatRef}>
          <g
            ref={apiParallaxRef}
            onPointerEnter={() => setHoveredLayer('api')}
            onPointerLeave={() => {
              setHoveredLayer((prev) => (prev === 'api' ? null : prev));
              setHoveredCubeId(null);
            }}
            onClick={() => setHoveredLayer((prev) => (prev === 'api' ? null : 'api'))}
            className="cursor-pointer"
          >
            <IsometricPlate z={geom.zA} hovered={hoveredLayer === 'api'} />

            {/* Peripheral API Service Network Branches */}
            {geom.apiPeripheralPaths.map((p, idx) => (
              <g key={idx}>
                <path
                  d={p.path}
                  fill="none"
                  stroke={ISO_CONFIG.colors.line}
                  strokeWidth={ISO_CONFIG.strokes.wireframeLight}
                  strokeOpacity={0.46}
                  strokeLinejoin="round"
                />
                <IsometricNode x={p.end[0]} y={p.end[1]} z={geom.zA} r={2.2} />
              </g>
            ))}

            {/* Primary Routing Paths From Central Hub to Each Service Cube */}
            {geom.apiCubeRoutes.map((route) => {
              const isCubeHovered = hoveredCubeId === route.id;
              const isPrimary = route.id === geom.primaryCube.id;
              return (
                <g key={route.id}>
                  <path
                    d={route.path}
                    fill="none"
                    stroke={isCubeHovered ? ISO_CONFIG.colors.orangeLeft : ISO_CONFIG.colors.line}
                    strokeWidth={isCubeHovered ? 1.5 : ISO_CONFIG.strokes.wireframe}
                    strokeOpacity={isCubeHovered ? 0.95 : 0.68}
                    strokeLinejoin="round"
                    style={{ transition: 'stroke 200ms ease, stroke-opacity 200ms ease' }}
                  />
                  {isPrimary && (
                    <path
                      ref={apiActiveRouteGlowRef}
                      d={route.path}
                      fill="none"
                      stroke={ISO_CONFIG.colors.orangeLeft}
                      strokeWidth={1.75}
                      strokeLinejoin="round"
                      style={{ opacity: 0, pointerEvents: 'none' }}
                    />
                  )}
                </g>
              );
            })}

            {/* Central API Routing Hub Node */}
            <g>
              <ellipse
                cx={geom.apiHubPt.x}
                cy={geom.apiHubPt.y}
                rx={geom.apiHubRadii.rx}
                ry={geom.apiHubRadii.ry}
                fill="rgba(6, 61, 43, 0.85)"
                stroke={ISO_CONFIG.colors.line}
                strokeWidth={1.05}
                strokeOpacity={0.9}
              />
              <ellipse
                ref={apiHubPulseRef}
                cx={geom.apiHubPt.x}
                cy={geom.apiHubPt.y}
                rx={geom.apiHubRadii.rx * 1.45}
                ry={geom.apiHubRadii.ry * 1.45}
                fill="rgba(255, 129, 45, 0.22)"
                stroke={ISO_CONFIG.colors.orangeLeft}
                strokeWidth={1.1}
                style={{ opacity: 0, pointerEvents: 'none' }}
              />
              <circle
                cx={geom.apiHubPt.x}
                cy={geom.apiHubPt.y}
                r={2.8}
                fill={ISO_CONFIG.colors.line}
              />
            </g>

            {/* 4 Distributed Wireframe API Service Cubes (sorted back-to-front by cx+cy) */}
            {API_CUBES.map((cube) => {
              const isPrimary = !!cube.isPrimaryActive;
              const isCubeHovered = hoveredCubeId === cube.id;
              return (
                <IsometricCube
                  key={cube.id}
                  cx={cube.cx}
                  cy={cube.cy}
                  z={geom.zA}
                  size={cube.size}
                  height={cube.height}
                  label={cube.label}
                  interactive
                  hovered={!isPrimary && isCubeHovered}
                  liftGroupRef={isPrimary ? primaryCubeLiftRef : undefined}
                  orangeOverlayRef={isPrimary ? primaryCubeOrangeRef : undefined}
                  onEnter={() => setHoveredCubeId(cube.id)}
                  onLeave={() => setHoveredCubeId((prev) => (prev === cube.id ? null : prev))}
                  onTap={() =>
                    setHoveredCubeId((prev) => (prev === cube.id ? null : cube.id))
                  }
                />
              );
            })}

            {/* Right-Side Layer Label */}
            <LayerLabel layerId="api" hovered={hoveredLayer === 'api'} />
          </g>
        </g>

        {/* ── Dynamic Vertical Dashed Connectors: Interface ↔ API ── */}
        <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
          {geom.alignAnchors.map((a, idx) => (
            <line
              key={`top-${a.id}`}
              ref={(el) => {
                alignLineTopRefs.current[idx] = el;
              }}
              x1={a.top.x}
              y1={a.top.y}
              x2={a.mid.x}
              y2={a.mid.y}
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={ISO_CONFIG.strokes.connector}
              strokeOpacity={0.34}
              strokeDasharray="3 4"
            />
          ))}
          <line
            ref={pipeTopLineRef}
            x1={geom.pipeInterface.x}
            y1={geom.pipeInterface.y}
            x2={geom.pipeApi.x}
            y2={geom.pipeApi.y}
            stroke={ISO_CONFIG.colors.line}
            strokeWidth={0.95}
            strokeOpacity={0.46}
            strokeDasharray="3 3.5"
          />
          <line
            ref={pipeTopGlowRef}
            x1={geom.pipeInterface.x}
            y1={geom.pipeInterface.y}
            x2={geom.pipeApi.x}
            y2={geom.pipeApi.y}
            stroke={ISO_CONFIG.colors.packetCore}
            strokeWidth={1.65}
            style={{ opacity: 0 }}
          />
        </g>

        {/* ═══════════════════════════════════════════════════════════════════
            LAYER 01 — INTERFACE (Top Floating Plate + Isometric Browser UI)
           ═══════════════════════════════════════════════════════════════════ */}
        <g ref={interfaceFloatRef}>
          <g
            ref={interfaceParallaxRef}
            onPointerEnter={() => setHoveredLayer('interface')}
            onPointerLeave={() =>
              setHoveredLayer((prev) => (prev === 'interface' ? null : prev))
            }
            onClick={() =>
              setHoveredLayer((prev) => (prev === 'interface' ? null : 'interface'))
            }
            className="cursor-pointer"
          >
            <IsometricPlate z={geom.zI} hovered={hoveredLayer === 'interface'} />

            {/* Miniature Browser Window Drawn Directly on Isometric Plane */}
            <path
              d={geom.browserFrame}
              fill="rgba(6, 61, 43, 0.24)"
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={ISO_CONFIG.strokes.wireframe}
              strokeOpacity={0.82}
              strokeLinejoin="round"
            />
            <path
              d={geom.browserHeaderLine}
              fill="none"
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={ISO_CONFIG.strokes.wireframeLight}
              strokeOpacity={0.62}
            />
            {geom.browserDots.map((dot, idx) => (
              <circle
                key={idx}
                cx={dot.x}
                cy={dot.y}
                r={2}
                fill={ISO_CONFIG.colors.line}
                fillOpacity={0.8}
              />
            ))}
            <path
              d={geom.addressBar}
              fill="rgba(232, 229, 213, 0.08)"
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={0.65}
              strokeOpacity={0.45}
            />

            {/* Main Visual Card with Iconic Diagonal Cross Lines */}
            <path
              d={geom.mediaBox}
              fill="rgba(232, 229, 213, 0.06)"
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={ISO_CONFIG.strokes.wireframe}
              strokeOpacity={0.85}
            />
            <path
              d={geom.mediaDiag1}
              fill="none"
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={0.7}
              strokeOpacity={0.55}
            />
            <path
              d={geom.mediaDiag2}
              fill="none"
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={0.7}
              strokeOpacity={0.55}
            />

            {/* Phase 1 Subtle UI Activity Highlight */}
            <path
              ref={uiSweepRef}
              d={geom.mediaBox}
              fill="rgba(247, 243, 232, 0.24)"
              stroke="#FFFFFF"
              strokeWidth={1.25}
              style={{ opacity: 0, pointerEvents: 'none' }}
            />

            {/* Small Action Button + Horizontal Text Strokes */}
            <path
              d={geom.ctaBtn}
              fill="rgba(232, 229, 213, 0.2)"
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={0.85}
              strokeOpacity={0.82}
            />
            <path
              ref={uiButtonGlowRef}
              d={geom.ctaBtn}
              fill="rgba(255, 129, 45, 0.58)"
              stroke="#FFF4E6"
              strokeWidth={1.15}
              style={{ opacity: 0, pointerEvents: 'none' }}
            />

            {geom.subLinesLeft.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={ISO_CONFIG.colors.line}
                strokeWidth={1.1}
                strokeOpacity={0.58}
                strokeLinecap="round"
              />
            ))}

            {/* Right Sidebar Content Panel + Form Checkboxes */}
            <path
              d={geom.sideCardTop}
              fill="rgba(232, 229, 213, 0.07)"
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={0.85}
              strokeOpacity={0.72}
            />
            {/* Phase 6 Subtle Response Update Confirmation Glow */}
            <path
              ref={uiResponseGlowRef}
              d={geom.sideCardTop}
              fill="rgba(36, 168, 107, 0.42)"
              stroke="#F7F3E8"
              strokeWidth={1.3}
              style={{ opacity: 0, pointerEvents: 'none' }}
            />
            {geom.sideTopLines.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={ISO_CONFIG.colors.line}
                strokeWidth={0.95}
                strokeOpacity={0.62}
                strokeLinecap="round"
              />
            ))}

            <path
              d={geom.checkBox1}
              fill="none"
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={0.85}
              strokeOpacity={0.75}
            />
            {geom.checkLines1.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={ISO_CONFIG.colors.line}
                strokeWidth={0.95}
                strokeOpacity={0.58}
                strokeLinecap="round"
              />
            ))}

            <path
              d={geom.checkBox2}
              fill="none"
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={0.85}
              strokeOpacity={0.75}
            />
            {geom.checkLines2.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={ISO_CONFIG.colors.line}
                strokeWidth={0.95}
                strokeOpacity={0.58}
                strokeLinecap="round"
              />
            ))}

            <path
              d={geom.formFooterBar}
              fill="rgba(232, 229, 213, 0.1)"
              stroke={ISO_CONFIG.colors.line}
              strokeWidth={0.75}
              strokeOpacity={0.55}
            />

            {/* Right-Side Layer Label */}
            <LayerLabel layerId="interface" hovered={hoveredLayer === 'interface'} />
          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════
            LIVE TRAVELING REQUEST / RESPONSE DATA PACKET (Topmost Crisp Layer)
           ═══════════════════════════════════════════════════════════════════ */}
        <g ref={packetGroupRef} style={{ opacity: 0, pointerEvents: 'none' }} aria-hidden="true">
          <circle
            ref={packetHaloRef}
            cx={0}
            cy={0}
            r={6.2}
            fill="none"
            stroke={ISO_CONFIG.colors.packetCore}
            strokeWidth={1.1}
            strokeOpacity={0.72}
          />
          <circle
            ref={packetCoreRef}
            cx={0}
            cy={0}
            r={3.1}
            fill={ISO_CONFIG.colors.packetCore}
          />
        </g>
      </svg>
    </div>
  );
}
