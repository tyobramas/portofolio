import React, { useCallback, useEffect, useRef, useState } from 'react';
import { playKeyThock } from '../../utils/keyboardAudio';
import {
  ROW_1_KEYS, ROW_2_KEYS, ENTER_KEY, KEY_BY_ID, SEQUENCE_IDS, LETTER_TO_ID,
  type KeyItem,
} from './keyboard/keyData';
import type { KeyboardSceneHandle } from './keyboard/createKeyboardScene';
import './VibeCoderKeyboard.css';

function usePrefersReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState<boolean>(() => !!window.matchMedia?.(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

let cachedCanUse3D: boolean | null = null;

function canUse3D() {
  if (cachedCanUse3D !== null) return cachedCanUse3D;
  try {
    if (typeof window === 'undefined') return false;
    if (new URLSearchParams(window.location.search).get('kb') === 'css') {
      cachedCanUse3D = false;
      return false;
    }
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) {
      cachedCanUse3D = false;
      return false;
    }
    // Lightweight capability check without spinning up a throwaway WebGL2 context during parse
    cachedCanUse3D = 'WebGL2RenderingContext' in window;
    return cachedCanUse3D;
  } catch {
    cachedCanUse3D = false;
    return false;
  }
}

// Load chunk 3D secara lazy saat mount (tidak memblokir parse awal)
let sceneModulePromise: Promise<typeof import('./keyboard/createKeyboardScene')> | null = null;
function loadKeyboardSceneModule() {
  if (!sceneModulePromise) {
    sceneModulePromise = import('./keyboard/createKeyboardScene');
  }
  return sceneModulePromise;
}

type KeyboardRenderMode = 'pending' | '3d' | 'css';

interface VibeCoderKeyboardProps {
  onHoverKey?: (key: KeyItem | null) => void;
  onNavigate?: (path: string) => void;
}

export default function VibeCoderKeyboard({ onHoverKey, onNavigate }: VibeCoderKeyboardProps) {
  const reducedMotion = usePrefersReducedMotion();
  const soundOn = true;
  const motionOn = true;
  const shortcutsOn = true;
  const [renderMode, setRenderMode] = useState<KeyboardRenderMode>(() => (canUse3D() ? 'pending' : 'css'));
  const [pressedKeyId, setPressedKeyId] = useState<string | null>(null);
  const onHoverKeyRef = useRef(onHoverKey);
  useEffect(() => { onHoverKeyRef.current = onHoverKey; }, [onHoverKey]);
  const onNavigateRef = useRef(onNavigate);
  useEffect(() => { onNavigateRef.current = onNavigate; }, [onNavigate]);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<KeyboardSceneHandle | null>(null);
  const inViewRef = useRef(true);
  const pausedUntilRef = useRef(0);
  const nextARef = useRef<'A1' | 'A2'>('A1');
  const pressTimerRef = useRef<number>();
  const soundRef = useRef(soundOn);
  const reducedRef = useRef(reducedMotion);

  useEffect(() => { soundRef.current = soundOn; }, [soundOn]);
  useEffect(() => {
    reducedRef.current = reducedMotion;
    sceneRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  const flash = useCallback((id: string, suppressPulse = false) => {
    sceneRef.current?.press(id);
    setPressedKeyId(id);
    if (!suppressPulse) {
      window.dispatchEvent(new CustomEvent('bram:keypulse', { detail: { id, user: false } }));
    }
    window.clearTimeout(pressTimerRef.current);
    pressTimerRef.current = window.setTimeout(() => setPressedKeyId(null), 160);
  }, []);

  const playSound = useCallback((id: string) => {
    pausedUntilRef.current = performance.now() + 6000;
    window.dispatchEvent(new CustomEvent('bram:keypulse', { detail: { id, user: true } }));
    if (soundRef.current) playKeyThock(KEY_BY_ID[id]?.pitch ?? 1);
  }, []);

  const navigate = useCallback((id: string) => {
    const key = KEY_BY_ID[id];
    if (!key) return;
    pausedUntilRef.current = performance.now() + 6000;
    const go = () => {
      if (key.route && onNavigateRef.current) {
        onNavigateRef.current(key.route);
        return;
      }
      const target = document.querySelector<HTMLElement>(key.targetId);
      if (!target) return;
      target.scrollIntoView({ behavior: reducedRef.current ? 'auto' : 'smooth', block: 'start' });
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    // beri waktu animasi tekan terlihat
    if (reducedRef.current) go();
    else window.setTimeout(go, 120);
  }, []);

  const trigger = useCallback((id: string) => {
    flash(id, true);
    playSound(id);
    navigate(id);
  }, [flash, playSound, navigate]);

  /* ── Muat scene 3D (preloaded) ── */
  useEffect(() => {
    if (!canUse3D()) {
      setRenderMode('css');
      return;
    }
    let cancelled = false;
    let handle: KeyboardSceneHandle | null = null;
    let bootTimer = 0;

    bootTimer = window.setTimeout(async () => {
      if (cancelled) return;
      try {
        const { createKeyboardScene } = await loadKeyboardSceneModule();
        if (cancelled || !canvasRef.current || !stageRef.current) return;
        handle = await createKeyboardScene({
          canvas: canvasRef.current,
          container: stageRef.current,
          rows: [ROW_1_KEYS, ROW_2_KEYS],
          enterKey: ENTER_KEY,
          reducedMotion: reducedRef.current,
          onPressStart: playSound,
          onActivate: navigate,
          onHoverChange: (id) => onHoverKeyRef.current?.(id ? KEY_BY_ID[id] ?? null : null),
          onContextLost: () => {
            sceneRef.current?.dispose();
            sceneRef.current = null;
            setRenderMode('css');
          },
        });
        if (cancelled) { handle.dispose(); return; }
        sceneRef.current = handle;
        setRenderMode('3d');
      } catch (err) {
        console.warn('[VibeCoderKeyboard] 3D tidak tersedia, memakai versi CSS.', err);
        if (!cancelled) setRenderMode('css');
      }
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(bootTimer);
      handle?.dispose();
      sceneRef.current = null;
    };
  }, [playSound, navigate]);

  /* ── Lacak apakah keyboard terlihat ── */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => { inViewRef.current = !!entry?.isIntersecting; });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* ── Auto-typing (bisa dihentikan, tanpa suara) ── */
  useEffect(() => {
    if (!motionOn || reducedMotion) return;
    let stepIdx = 0;
    let timer = 0;
    const tick = () => {
      const canRun = performance.now() > pausedUntilRef.current && !document.hidden && inViewRef.current;
      if (!canRun) { timer = window.setTimeout(tick, 500); return; }
      flash(SEQUENCE_IDS[stepIdx]);
      stepIdx = (stepIdx + 1) % SEQUENCE_IDS.length;
      timer = window.setTimeout(tick, stepIdx === 0 ? 2600 : 230);
    };
    timer = window.setTimeout(tick, 2800);
    return () => window.clearTimeout(timer);
  }, [motionOn, reducedMotion, flash]);

  /* ── Shortcut keyboard fisik (bisa dimatikan) ── */
  useEffect(() => {
    if (!shortcutsOn) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (!inViewRef.current) return;

      const k = e.key.toLowerCase();
      let id: string | null = null;
      if (k === 'enter') {
        if (document.activeElement && document.activeElement !== document.body) return;
        id = 'ENTER';
      } else if (k === 'a') {
        id = nextARef.current;
        nextARef.current = id === 'A1' ? 'A2' : 'A1';
      } else {
        id = LETTER_TO_ID[k] ?? null;
      }
      if (!id) return;
      e.preventDefault();
      trigger(id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shortcutsOn, trigger]);

  const onLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    // biarkan ctrl/cmd/middle-click berperilaku normal
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    trigger(id);
  };

  const linkProps = (key: KeyItem) => ({
    href: key.route ?? key.targetId,
    className: `vibe-btn ${key.isEnter ? 'vibe-btn--enter' : ''} ${pressedKeyId === key.id ? 'is-pressed' : ''}`,
    style: {
      '--key-top': key.topColor,
      '--key-front': key.frontColor,
      '--key-text': key.textColor,
    } as React.CSSProperties,
    'aria-keyshortcuts': shortcutsOn ? (key.isEnter ? 'Enter' : key.char) : undefined,
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => onLinkClick(e, key.id),
    onMouseEnter: () => onHoverKeyRef.current?.(key),
    onMouseLeave: () => onHoverKeyRef.current?.(null),
    onFocus: () => {
      sceneRef.current?.setFocused(key.id);
      onHoverKeyRef.current?.(key);
    },
    onBlur: () => {
      sceneRef.current?.setFocused(null);
      onHoverKeyRef.current?.(null);
    },
  });

  const renderKey = (key: KeyItem) => (
    <div
      className={`vibe-key-unit ${key.isModifier ? 'vibe-key-unit--mod' : ''}`}
      key={key.id}
    >
      <a {...linkProps(key)}>
        <span className="vibe-cap">
          <span className="vibe-face">
            <span className="vibe-glare" aria-hidden="true" />
            <span className="vibe-letter" aria-hidden="true">{key.char}</span>
            <span className="vibe-sublabel">{key.label}</span>
            {key.hasBump && <span className="vibe-bump" aria-hidden="true" />}
          </span>
        </span>
      </a>
    </div>
  );

  return (
    <div className="vibe-stage-wrapper">
      <div
        ref={stageRef}
        className={`vibe-kb-stage ${renderMode === '3d' ? 'is-3d' : renderMode === 'pending' ? 'is-3d-pending' : ''}`}
      >
        <nav aria-label="Portfolio sections">
          <div className="vibe-keyboard-layout">
            <div className="vibe-keys-area">
              <div className="vibe-row vibe-row-1">{ROW_1_KEYS.map(renderKey)}</div>
              <div className="vibe-row vibe-row-2">{ROW_2_KEYS.map(renderKey)}</div>
            </div>

            <div className="vibe-enter-unit">
              <a {...linkProps(ENTER_KEY)}>
                <span className="vibe-cap">
                  <span className="vibe-face">
                    <span className="vibe-glare" aria-hidden="true" />
                    <svg
                      viewBox="0 0 24 24"
                      className="vibe-enter-arrow"
                      fill="none"
                      stroke="#FFF9F2"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="M20 7v5a3 3 0 0 1-3 3H5" />
                      <path d="M9 11l-4 4 4 4" />
                    </svg>
                    <span className="vibe-enter-sublabel">{ENTER_KEY.label}</span>
                  </span>
                </span>
              </a>
            </div>
          </div>
        </nav>

        <canvas ref={canvasRef} className="vibe-kb-canvas" aria-hidden="true" />
      </div>
    </div>
  );
}