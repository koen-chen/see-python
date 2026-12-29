import React, { useEffect, useRef, useState } from 'react';
import type { WorldThemeMode } from '../lib/threeHelpers';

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
  const [closing, setClosing] = useState(false);
  const [displayPct, setDisplayPct] = useState(() => Math.max(4, Math.min(99, percent)));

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
      prefersReduced ? 60 : 260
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

  const isHappy = ready || displayPct >= 100;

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
        {/* Studio-grade Ceramic Explorer Robot Illustration */}
        <div className="city-loader__hero" aria-hidden="true">
          <svg
            className={`city-loader__robot-svg ${isHappy ? 'is-ready' : ''}`}
            viewBox="0 0 280 260"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="cl-halo" cx="50%" cy="46%" r="50%">
                <stop offset="0%" stopColor="#38f2d8" stopOpacity="0.28" />
                <stop offset="55%" stopColor="#2563eb" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#091527" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cl-ceramic" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="58%" stopColor="#eef4fb" />
                <stop offset="100%" stopColor="#cfdce9" />
              </linearGradient>
              <linearGradient id="cl-ceramic-arm" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#c9d8e7" />
              </linearGradient>
              <linearGradient id="cl-visor" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0c1c34" />
                <stop offset="100%" stopColor="#162e4d" />
              </linearGradient>
              <radialGradient id="cl-antenna" cx="35%" cy="32%" r="65%">
                <stop offset="0%" stopColor="#ffe1a8" />
                <stop offset="55%" stopColor="#f59638" />
                <stop offset="100%" stopColor="#d95f18" />
              </radialGradient>
              <linearGradient id="cl-ring" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38f2d8" stopOpacity="0.15" />
                <stop offset="50%" stopColor="#6cf8df" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#ffb36b" stopOpacity="0.35" />
              </linearGradient>
              <radialGradient id="cl-shadow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#061224" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#061224" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Ambient glow behind robot */}
            <circle cx="140" cy="126" r="108" fill="url(#cl-halo)" />

            {/* Subtle blueprint city horizon silhouettes */}
            <g className="city-loader__skyline" opacity="0.5">
              <rect x="34" y="166" width="16" height="32" rx="3" fill="#2a486e" />
              <rect x="54" y="152" width="20" height="46" rx="3" fill="#32557f" />
              <rect x="78" y="172" width="14" height="26" rx="2.5" fill="#243e5f" />
              <rect x="190" y="168" width="16" height="30" rx="2.5" fill="#243e5f" />
              <rect x="210" y="148" width="20" height="50" rx="3" fill="#32557f" />
              <rect x="234" y="162" width="14" height="36" rx="3" fill="#2a486e" />
              {/* Tiny glowing city windows */}
              <rect x="59" y="160" width="4" height="4" rx="1" fill="#7cf7dc" opacity="0.8" />
              <rect x="66" y="160" width="4" height="4" rx="1" fill="#ffbe73" opacity="0.8" />
              <rect x="59" y="169" width="4" height="4" rx="1" fill="#7cf7dc" opacity="0.55" />
              <rect x="215" y="156" width="4" height="4" rx="1" fill="#ffbe73" opacity="0.85" />
              <rect x="222" y="156" width="4" height="4" rx="1" fill="#7cf7dc" opacity="0.7" />
              <rect x="215" y="166" width="4" height="4" rx="1" fill="#7cf7dc" opacity="0.6" />
              <path
                d="M24 198 H256"
                stroke="#4f7aa6"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="4 6"
              />
            </g>

            {/* Orbital scan ring */}
            <g className="city-loader__orbit-group">
              <ellipse
                cx="140"
                cy="144"
                rx="96"
                ry="28"
                stroke="url(#cl-ring)"
                strokeWidth="2"
                strokeDasharray="8 6"
              />
              <circle cx="236" cy="144" r="4" fill="#6ef7de" />
              <circle cx="44" cy="144" r="3" fill="#ffb668" />
            </g>

            {/* Soft ground hover shadow */}
            <ellipse
              className="city-loader__shadow"
              cx="140"
              cy="222"
              rx="42"
              ry="10"
              fill="url(#cl-shadow)"
            />

            {/* Floating Ceramic Robot Group */}
            <g className="city-loader__robot-float">
              {/* Antenna beacon pulse rings */}
              <circle
                className="city-loader__pulse-ring"
                cx="140"
                cy="38"
                r="14"
                stroke="#ffae57"
                strokeWidth="1.8"
              />

              {/* Antenna stem & warm orange bulb */}
              <path
                d="M140 66 V47"
                stroke="#b7c8da"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <circle cx="140" cy="38" r="10.5" fill="url(#cl-antenna)" />
              <circle cx="136.5" cy="34.5" r="3" fill="#fff7e2" opacity="0.85" />

              {/* Left floating pill arm */}
              <g className="city-loader__arm-left">
                <rect
                  x="76"
                  y="138"
                  width="18"
                  height="40"
                  rx="9"
                  transform="rotate(16 85 150)"
                  fill="url(#cl-ceramic-arm)"
                />
              </g>

              {/* Right floating pill arm (gentle wave) */}
              <g className="city-loader__arm-right">
                <rect
                  x="186"
                  y="136"
                  width="18"
                  height="40"
                  rx="9"
                  transform="rotate(-22 195 150)"
                  fill="url(#cl-ceramic-arm)"
                />
              </g>

              {/* Porcelain Egg Torso */}
              <path
                d="M104 148 C104 134 118 128 140 128 C162 128 176 134 176 148 C176 184 164 205 140 205 C116 205 104 184 104 148 Z"
                fill="url(#cl-ceramic)"
              />
              {/* Subtle chest indicator pill */}
              <rect
                x="126"
                y="153"
                width="28"
                height="9"
                rx="4.5"
                fill="#152b47"
                opacity="0.88"
              />
              <circle cx="134" cy="157.5" r="2.3" fill="#4cf5d4" />
              <rect
                x="140"
                y="156"
                width="10"
                height="3"
                rx="1.5"
                fill="#80b3dc"
                opacity="0.7"
              />
              {/* Specular highlight on torso */}
              <path
                d="M115 148 C115 140 122 135 130 134"
                stroke="#ffffff"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.85"
              />

              {/* Neck collar shadow */}
              <ellipse cx="140" cy="128" rx="18" ry="5" fill="#9fb4ca" opacity="0.55" />

              {/* Ceramic Oval Head */}
              <rect
                x="88"
                y="62"
                width="104"
                height="68"
                rx="34"
                fill="url(#cl-ceramic)"
              />
              {/* Head top specular reflection */}
              <path
                d="M108 72 C121 67 137 66 150 68"
                stroke="#ffffff"
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.92"
              />

              {/* Deep-Navy Glass Visor */}
              <rect
                x="100"
                y="75"
                width="80"
                height="43"
                rx="21.5"
                fill="url(#cl-visor)"
              />
              {/* Visor glass glare */}
              <path
                d="M113 82 C122 79 135 79 144 80.5"
                stroke="#74c0ff"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.34"
              />

              {/* Expressive Luminous Mint-Emerald Eyes */}
              {isHappy ? (
                <g className="city-loader__eyes-happy">
                  <path
                    d="M115 99 Q123 89 131 99"
                    stroke="#5ff7da"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M149 99 Q157 89 165 99"
                    stroke="#5ff7da"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              ) : (
                <g className="city-loader__eyes">
                  <rect x="117" y="89" width="12" height="16" rx="6" fill="#5ff7da" />
                  <rect x="151" y="89" width="12" height="16" rx="6" fill="#5ff7da" />
                  <circle cx="121" cy="93.5" r="2.2" fill="#e8fffb" />
                  <circle cx="155" cy="93.5" r="2.2" fill="#e8fffb" />
                </g>
              )}
            </g>
          </svg>
        </div>

        <div className="city-loader__copy">
          <div className="city-loader__eyebrow">SEE PYTHON · 3D CITY</div>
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
