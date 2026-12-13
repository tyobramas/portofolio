import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { ArchitectureScene3DHandle, ProjectedLabelCoords } from './createArchitectureScene';
import type { ArchLayerId } from './sceneConfig3D';

const ArchitectureSceneFallback = lazy(() => import('./ArchitectureScene'));

let cachedWebGL2Support: boolean | null = null;

function canUseArchitecture3D(): boolean {
  if (cachedWebGL2Support !== null) return cachedWebGL2Support;
  try {
    if (typeof window === 'undefined') return false;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) {
      cachedWebGL2Support = false;
      return false;
    }
    cachedWebGL2Support = 'WebGL2RenderingContext' in window;
    return cachedWebGL2Support;
  } catch {
    cachedWebGL2Support = false;
    return false;
  }
}

/**
 * ArchitectureCanvas3D
 * Real-time Three.js OrthographicCamera 3D exploded isometric software architecture
 * with crisp world-projected SVG technical labels (Interface, API, Data)
 * and automatic animated-SVG fallback when WebGL2 is unavailable.
 */
export default function ArchitectureCanvas3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneHandleRef = useRef<ArchitectureScene3DHandle | null>(null);
  const fallbackPointerRef = useRef({ x: 0, y: 0 });

  // Direct DOM refs for zero-React-rerender projected 3D -> 2D technical labels
  const labelSvgRef = useRef<SVGSVGElement>(null);
  const lineIRef = useRef<SVGLineElement>(null);
  const dotIRef = useRef<SVGCircleElement>(null);
  const textIRef = useRef<SVGTextElement>(null);

  const lineARef = useRef<SVGLineElement>(null);
  const dotARef = useRef<SVGCircleElement>(null);
  const textARef = useRef<SVGTextElement>(null);

  const lineDRef = useRef<SVGLineElement>(null);
  const dotDRef = useRef<SVGCircleElement>(null);
  const textDRef = useRef<SVGTextElement>(null);

  const [useSvgFallback, setUseSvgFallback] = useState<boolean>(() => !canUseArchitecture3D());
  const [ready3D, setReady3D] = useState(false);
  const [hoveredLayer, setHoveredLayer] = useState<ArchLayerId | null>(null);

  useEffect(() => {
    if (useSvgFallback) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let cancelled = false;
    let bootRaf = 0;
    let lastW = 0;
    let lastH = 0;
    const lastPts = {
      i: { x: -999, y: -999 },
      a: { x: -999, y: -999 },
      d: { x: -999, y: -999 },
    };
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateLabelNode = (
      pt: { x: number; y: number },
      cache: { x: number; y: number },
      w: number,
      sizeChanged: boolean,
      lineEl: SVGLineElement | null,
      dotEl: SVGCircleElement | null,
      textEl: SVGTextElement | null
    ) => {
      if (!sizeChanged && Math.abs(pt.x - cache.x) < 0.25 && Math.abs(pt.y - cache.y) < 0.25) {
        return;
      }
      cache.x = pt.x;
      cache.y = pt.y;

      const compact = w < 260;
      const dx = compact ? 14 : Math.min(28, w * 0.065);
      const dy = compact ? -10 : -18;
      const endX = Math.min(w - (compact ? 48 : 74), pt.x + dx);
      const endY = Math.max(14, pt.y + dy);

      if (lineEl) {
        lineEl.setAttribute('x1', pt.x.toFixed(1));
        lineEl.setAttribute('y1', pt.y.toFixed(1));
        lineEl.setAttribute('x2', endX.toFixed(1));
        lineEl.setAttribute('y2', endY.toFixed(1));
      }
      if (dotEl) {
        dotEl.setAttribute('cx', pt.x.toFixed(1));
        dotEl.setAttribute('cy', pt.y.toFixed(1));
      }
      if (textEl) {
        textEl.setAttribute('x', (endX + 6).toFixed(1));
        textEl.setAttribute('y', (endY + 4).toFixed(1));
        if (sizeChanged) {
          textEl.style.fontSize = compact ? '11px' : w < 360 ? '13px' : '15px';
        }
      }
    };

    const handleLabelsUpdate = (coords: ProjectedLabelCoords, w: number, h: number) => {
      const sizeChanged = w !== lastW || h !== lastH;
      if (sizeChanged) {
        lastW = w;
        lastH = h;
        if (labelSvgRef.current) {
          labelSvgRef.current.setAttribute('viewBox', `0 0 ${w} ${h}`);
        }
      }
      updateLabelNode(coords.interface, lastPts.i, w, sizeChanged, lineIRef.current, dotIRef.current, textIRef.current);
      updateLabelNode(coords.api, lastPts.a, w, sizeChanged, lineARef.current, dotARef.current, textARef.current);
      updateLabelNode(coords.data, lastPts.d, w, sizeChanged, lineDRef.current, dotDRef.current, textDRef.current);
    };

    // Yield one animation frame so initial hero paint completes before WebGL2 compilation
    bootRaf = requestAnimationFrame(() => {
      if (cancelled) return;
      import('./createArchitectureScene')
        .then(({ createArchitectureScene }) => {
          if (cancelled) return;
          const handle = createArchitectureScene({
            canvas,
            container,
            reducedMotion: mq.matches,
            onLabelsUpdate: handleLabelsUpdate,
            onHoverLayerChange: setHoveredLayer,
            onContextLost: () => setUseSvgFallback(true),
          });
          sceneHandleRef.current = handle;
          setReady3D(true);
        })
        .catch(() => {
          if (!cancelled) setUseSvgFallback(true);
        });
    });

    const onReducedChange = () => {
      sceneHandleRef.current?.setReducedMotion(mq.matches);
    };
    mq.addEventListener('change', onReducedChange);

    return () => {
      cancelled = true;
      cancelAnimationFrame(bootRaf);
      mq.removeEventListener('change', onReducedChange);
      sceneHandleRef.current?.dispose();
      sceneHandleRef.current = null;
    };
  }, [useSvgFallback]);

  if (useSvgFallback) {
    return (
      <Suspense fallback={<div className="relative w-full aspect-[4/4.8] min-h-[220px]" />}>
        <ArchitectureSceneFallback pointerTargetRef={fallbackPointerRef} />
      </Suspense>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Real-time 3D isometric software architecture showing Interface, API, and Data layers with synchronized request-response flow"
      className="relative w-full aspect-[4/4.8] min-h-[220px] sm:min-h-[320px] min-[1200px]:min-h-[470px] xl:min-h-[540px] 2xl:min-h-[600px] select-none"
    >
      <canvas
        ref={canvasRef}
        style={{ touchAction: 'pan-y' }}
        className={`block w-full h-full transition-opacity duration-300 ${
          ready3D ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Crisp World-Projected Technical Layer Labels (Zero Blur, Locked to 3D Anchors, Highlights on Hover) */}
      <svg
        ref={labelSvgRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 w-full h-full overflow-visible transition-opacity duration-300 ${
          ready3D ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Interface */}
        <line
          ref={lineIRef}
          stroke={hoveredLayer === 'interface' ? '#FF812D' : '#E8E5D5'}
          strokeWidth={hoveredLayer === 'interface' ? '1.35' : '1'}
          strokeOpacity={hoveredLayer === 'interface' ? '0.95' : '0.68'}
        />
        <circle
          ref={dotIRef}
          r={hoveredLayer === 'interface' ? '3.4' : '2.7'}
          fill={hoveredLayer === 'interface' ? '#FF812D' : '#E8E5D5'}
        />
        <text
          ref={textIRef}
          fill={hoveredLayer === 'interface' ? '#FFFFFF' : '#F7F3E8'}
          style={{
            fontFamily: 'var(--hero-font-sans)',
            fontWeight: hoveredLayer === 'interface' ? 600 : 500,
            letterSpacing: '-0.01em',
          }}
        >
          Interface
        </text>

        {/* API */}
        <line
          ref={lineARef}
          stroke={hoveredLayer === 'api' ? '#FF812D' : '#E8E5D5'}
          strokeWidth={hoveredLayer === 'api' ? '1.35' : '1'}
          strokeOpacity={hoveredLayer === 'api' ? '0.95' : '0.68'}
        />
        <circle
          ref={dotARef}
          r={hoveredLayer === 'api' ? '3.4' : '2.7'}
          fill={hoveredLayer === 'api' ? '#FF812D' : '#E8E5D5'}
        />
        <text
          ref={textARef}
          fill={hoveredLayer === 'api' ? '#FFFFFF' : '#F7F3E8'}
          style={{
            fontFamily: 'var(--hero-font-sans)',
            fontWeight: hoveredLayer === 'api' ? 600 : 500,
            letterSpacing: '-0.01em',
          }}
        >
          API
        </text>

        {/* Data */}
        <line
          ref={lineDRef}
          stroke={hoveredLayer === 'data' ? '#FF812D' : '#E8E5D5'}
          strokeWidth={hoveredLayer === 'data' ? '1.35' : '1'}
          strokeOpacity={hoveredLayer === 'data' ? '0.95' : '0.68'}
        />
        <circle
          ref={dotDRef}
          r={hoveredLayer === 'data' ? '3.4' : '2.7'}
          fill={hoveredLayer === 'data' ? '#FF812D' : '#E8E5D5'}
        />
        <text
          ref={textDRef}
          fill={hoveredLayer === 'data' ? '#FFFFFF' : '#F7F3E8'}
          style={{
            fontFamily: 'var(--hero-font-sans)',
            fontWeight: hoveredLayer === 'data' ? 600 : 500,
            letterSpacing: '-0.01em',
          }}
        >
          Data
        </text>
      </svg>
    </div>
  );
}
