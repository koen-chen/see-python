import React, { useEffect, useRef, useState } from 'react';
import type { WorldThemeMode } from '../lib/threeHelpers';
import avatarShunshunUrl from '../assets/avatar-shunshun.jpg';
import avatarDadUrl from '../assets/avatar-dad.jpg';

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
        {/* 顺顺 & 顺顺爸 — Dual Storybook Watercolor Portrait Medallions */}
        <div className={`city-loader__duo-hero ${isHappy ? 'is-ready' : ''}`}>
          <svg
            className="city-loader__stage-svg"
            viewBox="0 0 340 210"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="cl-duo-halo" cx="50%" cy="48%" r="52%">
                <stop offset="0%" stopColor="#4beed4" stopOpacity="0.28" />
                <stop offset="50%" stopColor="#f59e56" stopOpacity="0.13" />
                <stop offset="100%" stopColor="#091527" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cl-duo-ring" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5eead4" stopOpacity="0.14" />
                <stop offset="50%" stopColor="#ffd194" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#7bf5e2" stopOpacity="0.18" />
              </linearGradient>
            </defs>

            {/* Warm-mint backlit studio glow */}
            <ellipse cx="170" cy="102" rx="146" ry="88" fill="url(#cl-duo-halo)" />

            {/* Subtle blueprint city horizon silhouettes */}
            <g className="city-loader__skyline" opacity="0.42">
              <rect x="20" y="138" width="16" height="32" rx="3" fill="#2a486e" />
              <rect x="40" y="122" width="20" height="48" rx="3" fill="#32557f" />
              <rect x="64" y="144" width="14" height="26" rx="2.5" fill="#243e5f" />
              <rect x="262" y="142" width="16" height="28" rx="2.5" fill="#243e5f" />
              <rect x="282" y="120" width="20" height="50" rx="3" fill="#32557f" />
              <rect x="306" y="134" width="14" height="36" rx="3" fill="#2a486e" />
              <rect x="45" y="130" width="4" height="4" rx="1" fill="#7cf7dc" opacity="0.78" />
              <rect x="52" y="130" width="4" height="4" rx="1" fill="#ffbe73" opacity="0.72" />
              <rect x="287" y="128" width="4" height="4" rx="1" fill="#7cf7dc" opacity="0.78" />
              <rect x="294" y="128" width="4" height="4" rx="1" fill="#ffbe73" opacity="0.76" />
              <path
                d="M14 170 H326"
                stroke="#4f7aa6"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeDasharray="4 6"
              />
            </g>

            {/* Subtle orbital arc framing the father-son medallions */}
            <g className="city-loader__orbit-group">
              <ellipse
                cx="170"
                cy="118"
                rx="132"
                ry="34"
                stroke="url(#cl-duo-ring)"
                strokeWidth="1.5"
                strokeDasharray="7 6"
              />
              <circle cx="302" cy="118" r="3.4" fill="#ffbe73" />
              <circle cx="38" cy="118" r="2.8" fill="#6ee7d8" />
            </g>
          </svg>

          <div className="city-loader__duo-portraits">
            <figure className="city-loader__medallion city-loader__medallion--dad">
              <div className="city-loader__medallion-ring">
                <img
                  src={avatarDadUrl}
                  alt="顺顺爸"
                  width={92}
                  height={92}
                  loading="eager"
                  decoding="sync"
                  draggable={false}
                />
              </div>
              <figcaption>顺顺爸</figcaption>
            </figure>

            <figure className="city-loader__medallion city-loader__medallion--shunshun">
              <div className="city-loader__medallion-ring">
                <img
                  src={avatarShunshunUrl}
                  alt="顺顺"
                  width={102}
                  height={102}
                  loading="eager"
                  decoding="sync"
                  draggable={false}
                />
              </div>
              <figcaption>顺顺</figcaption>
            </figure>
          </div>
        </div>

        <div className="city-loader__copy">
          <div className="city-loader__eyebrow">顺顺的知识宇宙 · SEE PYTHON</div>
          <div className="city-loader__title">跟着顺顺游览一座城</div>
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
            <span>
              {isHappy ? '顺顺已就位，欢迎走进 3D Python 城' : '正在点亮 18 处城市地标与实时光影'}
            </span>
            <span className="city-loader__pct">{displayPct}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
