import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  hasWebGLSupport,
  instantiateNovaCat,
  setupCinemaRenderer,
  type WorldThemeMode,
} from '../lib/threeHelpers';
import novaCat34FrontUrl from '../assets/nova-cat-34front.png';

interface CityLoadingScreenProps {
  percent: number;
  stageLabel: string;
  ready: boolean;
  themeMode: WorldThemeMode;
  onExited: () => void;
}

export const CityLoadingScreen: React.FC<CityLoadingScreenProps> = ({
  percent,
  stageLabel,
  ready,
  themeMode,
  onExited,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const [displayPct, setDisplayPct] = useState(() => Math.max(4, Math.min(99, percent)));
  const [live3DReady, setLive3DReady] = useState(false);
  const [dragging, setDragging] = useState(false);
  const happyRef = useRef(false);

  const isHappy = ready || displayPct >= 100;
  happyRef.current = isHappy;

  useEffect(() => {
    const target = ready ? 100 : Math.max(4, Math.min(99, Math.round(percent)));
    setDisplayPct((prev) => (target > prev ? target : prev));
  }, [percent, ready]);

  useEffect(() => {
    if (!ready) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const holdTimer = window.setTimeout(
      () => setClosing(true),
      prefersReduced ? 60 : 280
    );
    return () => window.clearTimeout(holdTimer);
  }, [ready]);

  useEffect(() => {
    if (!closing) return;
    const el = overlayRef.current;
    let cancelled = false;

    const finish = () => {
      if (!cancelled) onExited();
    };

    const rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      const animations = el?.getAnimations?.() ?? [];
      if (animations.length === 0) {
        window.setTimeout(finish, 120);
        return;
      }
      void Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise<void>((resolve) => window.setTimeout(resolve, 650)),
      ]).then(finish);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [closing, onExited]);

  // Mount real rigged 3D 小墨 · Nova with 360° smooth turntable spin + drag-to-rotate + slow tail sway!
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host || !hasWebGLSupport()) return;

    let disposed = false;
    let animId = 0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 320 / 260, 0.1, 20);
    // Start framed at exact 3/4 FRONT angle, centered cleanly on cat pivot for smooth 360° rotation
    camera.position.set(0.0, 0.64, 2.08);
    camera.lookAt(0.0, 0.45, 0.0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    const pmrem = setupCinemaRenderer(renderer, scene);
    renderer.toneMappingExposure = 1.12;
    scene.environmentIntensity = 0.78;

    const resize = () => {
      const w = Math.max(120, host.clientWidth || 176);
      const h = Math.max(100, host.clientHeight || 142);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    // 360° balanced Pixar studio lighting so front, side, and back all look velvety & bright
    const hemi = new THREE.HemisphereLight(0xe6f7ff, 0x223b61, 1.3);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff9f2, 1.95);
    key.position.set(-2.0, 2.8, 2.4);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x9bd8ff, 1.05);
    fill.position.set(2.4, 1.5, 1.6);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0x6df6df, 1.55);
    rim.position.set(0.2, 2.0, -2.6);
    scene.add(rim);

    const catStage = new THREE.Group();
    // Initial 3/4 FRONT facing right (~38° yaw)
    let yaw = 0.66;
    let pitch = 0.0;
    let velYaw = 0.0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    catStage.rotation.y = yaw;
    scene.add(catStage);

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      setDragging(true);
      lastX = e.clientX;
      lastY = e.clientY;
      velYaw = 0;
      host.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yaw += dx * 0.015;
      velYaw = dx * 0.012;
      pitch = THREE.MathUtils.clamp(pitch + dy * 0.008, -0.32, 0.36);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      setDragging(false);
      if (host.hasPointerCapture?.(e.pointerId)) {
        host.releasePointerCapture(e.pointerId);
      }
    };

    host.addEventListener('pointerdown', onPointerDown);
    host.addEventListener('pointermove', onPointerMove);
    host.addEventListener('pointerup', onPointerUp);
    host.addEventListener('pointercancel', onPointerUp);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let mixer: THREE.AnimationMixer | null = null;
    let action: THREE.AnimationAction | null = null;
    const clock = new THREE.Clock();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    void instantiateNovaCat(0.75).then((inst) => {
      if (disposed || !inst) return;
      catStage.add(inst.root);
      mixer = inst.mixer;
      action = inst.action;
      if (prefersReduced && action) {
        action.paused = true;
      }
      renderer.render(scene, camera);
      setLive3DReady(true);

      const animate = () => {
        if (disposed) return;
        animId = window.requestAnimationFrame(animate);
        const dt = Math.min(0.05, clock.getDelta());
        const t = clock.getElapsedTime();

        if (!prefersReduced) {
          if (mixer) {
            if (action) {
              const targetSpeed = happyRef.current ? 1.55 : 0.75;
              action.timeScale = THREE.MathUtils.lerp(action.timeScale, targetSpeed, 0.08);
            }
            mixer.update(dt);
          }

          if (!isDragging) {
            // Smooth 360° continuous turntable spin + gentle inertia decay after manual drag
            const autoSpinSpeed = happyRef.current ? 1.05 : 0.58;
            yaw += autoSpinSpeed * dt + velYaw;
            velYaw *= 0.92;
            pitch = THREE.MathUtils.lerp(pitch, 0, 0.06);
          }

          const targetY = happyRef.current
            ? 0.035 + Math.abs(Math.sin(t * 7.5)) * 0.045
            : Math.sin(t * 1.9) * 0.012;
          catStage.position.y = THREE.MathUtils.lerp(catStage.position.y, targetY, 0.14);
        }

        catStage.rotation.y = yaw;
        catStage.rotation.x = pitch;
        renderer.render(scene, camera);
      };
      animate();
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animId);
      ro.disconnect();
      host.removeEventListener('pointerdown', onPointerDown);
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerup', onPointerUp);
      host.removeEventListener('pointercancel', onPointerUp);
      clock.stop();
      mixer?.stopAllAction();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      className={`city-loader city-loader--${themeMode}`}
      data-closing={closing ? '' : undefined}
      role="status"
      aria-label="正在加载 3D 城市场景"
    >
      <div className="city-loader__backdrop" aria-hidden="true" />
      <div className="city-loader__grid" aria-hidden="true" />

      <div className="city-loader__stage">
        {/* 小墨 · Nova — Real Rigged 3D Mascot (360° Smooth Spin + Interactive Drag + Slow Tail Sway) */}
        <div
          className={`city-loader__hero ${isHappy ? 'is-ready' : ''} ${live3DReady ? 'is-3d-live' : ''} ${dragging ? 'is-dragging' : ''}`}
        >
          <svg
            className="city-loader__stage-svg"
            viewBox="0 0 320 260"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="cl-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#4beed4" stopOpacity="0.36" />
                <stop offset="48%" stopColor="#2a86b8" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#091527" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cl-ring" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5eead4" stopOpacity="0.12" />
                <stop offset="50%" stopColor="#7bf5e2" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#7bf5e2" stopOpacity="0.18" />
              </linearGradient>
              <radialGradient id="cl-ground-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#45e6cf" stopOpacity="0.36" />
                <stop offset="56%" stopColor="#091527" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#091527" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Luminous backlit studio aura */}
            <circle cx="160" cy="126" r="112" fill="url(#cl-halo)" />

            {/* Subtle blueprint city horizon silhouettes */}
            <g className="city-loader__skyline" opacity="0.4">
              <rect x="28" y="170" width="16" height="34" rx="3" fill="#2a486e" />
              <rect x="48" y="154" width="20" height="50" rx="3" fill="#32557f" />
              <rect x="72" y="176" width="14" height="28" rx="2.5" fill="#243e5f" />
              <rect x="232" y="172" width="16" height="32" rx="2.5" fill="#243e5f" />
              <rect x="252" y="150" width="20" height="54" rx="3" fill="#32557f" />
              <rect x="276" y="164" width="14" height="40" rx="3" fill="#2a486e" />
              <rect x="53" y="162" width="4" height="4" rx="1" fill="#7cf7dc" opacity="0.78" />
              <rect x="60" y="162" width="4" height="4" rx="1" fill="#ffbe73" opacity="0.68" />
              <rect x="257" y="158" width="4" height="4" rx="1" fill="#7cf7dc" opacity="0.78" />
              <rect x="264" y="158" width="4" height="4" rx="1" fill="#ffbe73" opacity="0.72" />
              <path
                d="M22 204 H298"
                stroke="#4f7aa6"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeDasharray="4 6"
              />
            </g>

            {/* Subtle orbital horizon ring */}
            <g className="city-loader__orbit-group">
              <ellipse
                cx="160"
                cy="176"
                rx="114"
                ry="26"
                stroke="url(#cl-ring)"
                strokeWidth="1.6"
                strokeDasharray="8 6"
              />
              <circle cx="274" cy="176" r="3.4" fill="#6ee7d8" />
              <circle cx="46" cy="176" r="2.6" fill="#7bf5e2" />
            </g>

            {/* Soft ground contact shadow & mint cushion glow */}
            <ellipse
              className="city-loader__shadow"
              cx="162"
              cy="214"
              rx="68"
              ry="13"
              fill="url(#cl-ground-glow)"
            />
          </svg>

          {/* Instant 0ms fallback poster while 357KB 3D GLB decodes, then seamlessly crossfades out */}
          <img
            className="city-loader__mascot-img"
            src={novaCat34FrontUrl}
            alt="陪学小猫小墨"
            width={420}
            height={420}
            loading="eager"
            decoding="sync"
            draggable={false}
          />

          {/* Live 3D Rigged 小墨 WebGL Canvas (360° auto-spin + interactive drag) */}
          <div
            ref={canvasHostRef}
            className="city-loader__canvas-host"
            role="img"
            aria-label="360° 旋转展示陪学小猫小墨，支持鼠标或触控拖拽转动"
            title="拖拽可 360° 转动小墨"
          />
        </div>

        <div className="city-loader__copy">
          <div className="city-loader__eyebrow">SEE PYTHON · 小墨 NOVA</div>
          <div className="city-loader__title">看见 Python</div>
          <p className="city-loader__subtitle">{stageLabel}</p>
        </div>

        <div className="city-loader__meter">
          <progress
            className="city-loader__progress"
            max={100}
            value={displayPct}
            aria-label="3D 城市场景加载进度"
          />
          <div className="city-loader__meta">
            <span>{isHappy ? '所有场景已渲染完成' : '正在构建 18 处城市地标与实时光影'}</span>
            <span className="city-loader__pct">{displayPct}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
