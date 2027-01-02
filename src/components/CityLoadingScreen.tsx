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
        {/* Handless Minimalist MONO-BIT AI Capsule Robot Illustration */}
        <div className="city-loader__hero" aria-hidden="true">
          <svg
            className={`city-loader__robot-svg ${isHappy ? 'is-ready' : ''}`}
            viewBox="0 0 280 260"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="cl-halo" cx="50%" cy="48%" r="50%">
                <stop offset="0%" stopColor="#5df5b0" stopOpacity="0.24" />
                <stop offset="56%" stopColor="#f59e0b" stopOpacity="0.09" />
                <stop offset="100%" stopColor="#091527" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cl-mono-top" x1="16%" y1="6%" x2="88%" y2="92%">
                <stop offset="0%" stopColor="#eeece7" />
                <stop offset="55%" stopColor="#dddad4" />
                <stop offset="100%" stopColor="#c4c0b8" />
              </linearGradient>
              <linearGradient id="cl-mono-bottom" x1="12%" y1="10%" x2="88%" y2="95%">
                <stop offset="0%" stopColor="#3a404a" />
                <stop offset="60%" stopColor="#2a2f37" />
                <stop offset="100%" stopColor="#1c2026" />
              </linearGradient>
              <linearGradient id="cl-screen" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#141a21" />
                <stop offset="100%" stopColor="#0a0e13" />
              </linearGradient>
              <linearGradient id="cl-chip" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffd466" />
                <stop offset="52%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d96b08" />
              </linearGradient>
              <linearGradient id="cl-hover-rim" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#eceae4" />
                <stop offset="60%" stopColor="#d5d2cb" />
                <stop offset="100%" stopColor="#b7b3ab" />
              </linearGradient>
              <radialGradient id="cl-maglev-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#5df5b0" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#3ee8a0" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#3ee8a0" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cl-ring" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5df5b0" stopOpacity="0.16" />
                <stop offset="50%" stopColor="#6ffac0" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#ffb35c" stopOpacity="0.38" />
              </linearGradient>
              <clipPath id="cl-capsule-clip">
                <rect x="86" y="64" width="108" height="128" rx="46" />
              </clipPath>
              <filter id="cl-mint-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Ambient glow behind MONO-BIT */}
            <circle cx="140" cy="128" r="108" fill="url(#cl-halo)" />

            {/* Subtle blueprint city horizon silhouettes */}
            <g className="city-loader__skyline" opacity="0.48">
              <rect x="34" y="166" width="16" height="32" rx="3" fill="#2a486e" />
              <rect x="54" y="152" width="20" height="46" rx="3" fill="#32557f" />
              <rect x="78" y="172" width="14" height="26" rx="2.5" fill="#243e5f" />
              <rect x="190" y="168" width="16" height="30" rx="2.5" fill="#243e5f" />
              <rect x="210" y="148" width="20" height="50" rx="3" fill="#32557f" />
              <rect x="234" y="162" width="14" height="36" rx="3" fill="#2a486e" />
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
                cy="148"
                rx="96"
                ry="26"
                stroke="url(#cl-ring)"
                strokeWidth="2"
                strokeDasharray="8 6"
              />
              <circle cx="236" cy="148" r="3.8" fill="#62f8b8" />
              <circle cx="44" cy="148" r="3" fill="#ffb65c" />
            </g>

            {/* Soft mint MagLev floor glow */}
            <ellipse
              className="city-loader__shadow"
              cx="140"
              cy="226"
              rx="48"
              ry="13"
              fill="url(#cl-maglev-glow)"
            />

            {/* Minimalist matte-grey MagLev hover ring */}
            <g className="city-loader__maglev-ring">
              <ellipse
                cx="140"
                cy="211"
                rx="38"
                ry="10.5"
                fill="none"
                stroke="url(#cl-hover-rim)"
                strokeWidth="8.5"
              />
              <ellipse
                cx="140"
                cy="211"
                rx="28"
                ry="6.5"
                fill="none"
                stroke="#62f8b8"
                strokeWidth="3.2"
                filter="url(#cl-mint-glow)"
              />
            </g>

            {/* Handless Unibody Oblique MONO-BIT Capsule */}
            <g className="city-loader__robot-float">
              {/* Top-left translucent amber AI chip cartridge */}
              <g className="city-loader__chip" transform="translate(105 56) rotate(-17)">
                {/* Subtle energy pulse behind chip */}
                <rect
                  className="city-loader__pulse-ring"
                  x="-17"
                  y="-16"
                  width="34"
                  height="32"
                  rx="8"
                  stroke="#ffb84d"
                  strokeWidth="1.8"
                  fill="none"
                />
                <rect
                  x="-15"
                  y="-15"
                  width="30"
                  height="32"
                  rx="7"
                  fill="url(#cl-chip)"
                  stroke="#ffe49e"
                  strokeWidth="1.2"
                />
                <rect
                  x="-6.5"
                  y="-6.5"
                  width="13"
                  height="13"
                  rx="2"
                  fill="none"
                  stroke="#fff7d6"
                  strokeWidth="2.4"
                />
              </g>

              {/* Recessed chip slot lip */}
              <ellipse
                cx="109"
                cy="70"
                rx="16"
                ry="4"
                transform="rotate(-17 109 70)"
                fill="#1f242c"
              />

              {/* Unibody capsule: warm matte grey upper + oblique charcoal-slate lower */}
              <g clipPath="url(#cl-capsule-clip)">
                <rect x="86" y="64" width="108" height="128" fill="url(#cl-mono-top)" />
                <path
                  d="M80 162 L202 134 L202 200 L80 200 Z"
                  fill="url(#cl-mono-bottom)"
                />
                {/* Soft subtle top-left studio rim sheen */}
                <path
                  d="M114 73 C128 69 148 69 162 73"
                  stroke="#ffffff"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                {/* Subtle mint reflection along lower base */}
                <ellipse
                  cx="140"
                  cy="192"
                  rx="36"
                  ry="8"
                  fill="#5df5b0"
                  opacity="0.22"
                />
              </g>

              {/* Flush obsidian rounded terminal screen */}
              <rect
                x="104"
                y="84"
                width="72"
                height="49"
                rx="16"
                fill="url(#cl-screen)"
              />
              {/* Subtle glass top edge highlight */}
              <path
                d="M118 90 H162"
                stroke="#ffffff"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.14"
              />

              {/* Luminous mint-green pixel eyes + underscore cursor */}
              {isHappy ? (
                <g className="city-loader__eyes-happy" filter="url(#cl-mint-glow)">
                  {/* Crisp pixel ^ ^ eyes */}
                  <rect x="118" y="106" width="4" height="4" fill="#62f8b8" />
                  <rect x="122" y="102" width="4" height="4" fill="#62f8b8" />
                  <rect x="126" y="106" width="4" height="4" fill="#62f8b8" />
                  <rect x="150" y="106" width="4" height="4" fill="#62f8b8" />
                  <rect x="154" y="102" width="4" height="4" fill="#62f8b8" />
                  <rect x="158" y="106" width="4" height="4" fill="#62f8b8" />
                  {/* Underscore cursor */}
                  <rect x="134" y="118" width="12" height="3.5" rx="1" fill="#62f8b8" />
                </g>
              ) : (
                <g className="city-loader__eyes" filter="url(#cl-mint-glow)">
                  {/* Crisp hollow pixel 0_0 eyes */}
                  <rect x="122" y="96" width="5" height="4" fill="#62f8b8" />
                  <rect x="118" y="100" width="4" height="12" fill="#62f8b8" />
                  <rect x="127" y="100" width="4" height="12" fill="#62f8b8" />
                  <rect x="122" y="112" width="5" height="4" fill="#62f8b8" />

                  <rect x="153" y="96" width="5" height="4" fill="#62f8b8" />
                  <rect x="149" y="100" width="4" height="12" fill="#62f8b8" />
                  <rect x="158" y="100" width="4" height="12" fill="#62f8b8" />
                  <rect x="153" y="112" width="5" height="4" fill="#62f8b8" />

                  {/* Underscore cursor _ */}
                  <rect x="134" y="119" width="12" height="3.5" rx="1" fill="#62f8b8" />
                </g>
              )}

              {/* Three minimalist mint status LEDs on lower dark slant */}
              <g filter="url(#cl-mint-glow)">
                <circle className="city-loader__led city-loader__led--1" cx="131" cy="168" r="2.8" fill="#62f8b8" />
                <circle className="city-loader__led city-loader__led--2" cx="140" cy="168" r="2.8" fill="#62f8b8" />
                <circle className="city-loader__led city-loader__led--3" cx="149" cy="168" r="2.8" fill="#62f8b8" />
              </g>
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
