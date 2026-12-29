import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { PyRunResult, PyVarSnapshot } from '../../lib/pyodideRunner';
import type { WorldThemeMode } from '../../lib/threeHelpers';

export interface ChapterTheme2D {
  icon: string;
  label: string;
  accent: string;
  stripeAlt: string;
  bgDay: string;
  bgNight: string;
  counterTop: string;
  counterBase: string;
  hatColor: string;
  apronColor: string;
}

export const CHAPTER_THEMES_2D: Record<number, ChapterTheme2D> = {
  2: {
    icon: '🏪',
    label: '24 小时便利店',
    accent: '#0d9488',
    stripeAlt: '#ecfdf5',
    bgDay: 'linear-gradient(180deg, #eefbf7 0%, #ddf4ec 58%, #cbe8df 100%)',
    bgNight: 'linear-gradient(180deg, #0b1c26 0%, #102736 58%, #152b3b 100%)',
    counterTop: '#5eead4',
    counterBase: '#0f766e',
    hatColor: '#14b8a6',
    apronColor: '#0f766e',
  },
  3: {
    icon: '☕',
    label: '咖啡厅',
    accent: '#b45309',
    stripeAlt: '#fef3c7',
    bgDay: 'linear-gradient(180deg, #fdf6eb 0%, #f5e6d0 58%, #e4c9a6 100%)',
    bgNight: 'linear-gradient(180deg, #1b1512 0%, #261d17 58%, #2e221b 100%)',
    counterTop: '#d49d60',
    counterBase: '#7c4a1d',
    hatColor: '#78350f',
    apronColor: '#92400e',
  },
  4: {
    icon: '🧁',
    label: '甜品外送屋',
    accent: '#db2777',
    stripeAlt: '#fdf2f8',
    bgDay: 'linear-gradient(180deg, #fff1f7 0%, #fce0ed 58%, #f4c8dc 100%)',
    bgNight: 'linear-gradient(180deg, #1f1224 0%, #2b1832 58%, #321d3b 100%)',
    counterTop: '#f9a8d4',
    counterBase: '#be185d',
    hatColor: '#ec4899',
    apronColor: '#db2777',
  },
  5: {
    icon: '🗼',
    label: '城市照明控制塔',
    accent: '#d97706',
    stripeAlt: '#fef9c3',
    bgDay: 'linear-gradient(180deg, #eff6ff 0%, #dbeafe 55%, #cbd5e1 100%)',
    bgNight: 'linear-gradient(180deg, #070f21 0%, #0f1c38 58%, #18253e 100%)',
    counterTop: '#64748b',
    counterBase: '#334155',
    hatColor: '#f59e0b',
    apronColor: '#b45309',
  },
  6: {
    icon: '🚌',
    label: '长途汽车站',
    accent: '#2563eb',
    stripeAlt: '#eff6ff',
    bgDay: 'linear-gradient(180deg, #eef6ff 0%, #dbeafe 58%, #cbd5e1 100%)',
    bgNight: 'linear-gradient(180deg, #0c172b 0%, #132340 58%, #1a2c4a 100%)',
    counterTop: '#94a3b8',
    counterBase: '#334155',
    hatColor: '#2563eb',
    apronColor: '#1d4ed8',
  },
  7: {
    icon: '🚏',
    label: '公交候车亭',
    accent: '#0284c7',
    stripeAlt: '#f0f9ff',
    bgDay: 'linear-gradient(180deg, #edf8ff 0%, #d8effc 58%, #c7dce9 100%)',
    bgNight: 'linear-gradient(180deg, #0a1829 0%, #10243d 58%, #162b46 100%)',
    counterTop: '#7dd3fc',
    counterBase: '#0369a1',
    hatColor: '#0284c7',
    apronColor: '#0369a1',
  },
  8: {
    icon: '🐾',
    label: '萌宠驿站',
    accent: '#ea580c',
    stripeAlt: '#fff7ed',
    bgDay: 'linear-gradient(180deg, #fff6ec 0%, #fde7d2 58%, #f0cfb0 100%)',
    bgNight: 'linear-gradient(180deg, #1b1724 0%, #241e30 58%, #2a2236 100%)',
    counterTop: '#fdba74',
    counterBase: '#c2410c',
    hatColor: '#f97316',
    apronColor: '#ea580c',
  },
  9: {
    icon: '🎬',
    label: '星光小影院',
    accent: '#7c3aed',
    stripeAlt: '#f5f3ff',
    bgDay: 'linear-gradient(180deg, #f3f0ff 0%, #e4dcfe 58%, #cfc2f7 100%)',
    bgNight: 'linear-gradient(180deg, #0e0a21 0%, #1a1238 58%, #221747 100%)',
    counterTop: '#c4b5fd',
    counterBase: '#5b21b6',
    hatColor: '#8b5cf6',
    apronColor: '#6d28d9',
  },
  10: {
    icon: '🚆',
    label: '城轨站',
    accent: '#0891b2',
    stripeAlt: '#ecfeff',
    bgDay: 'linear-gradient(180deg, #ecfeff 0%, #d6f5f8 58%, #bfe2e8 100%)',
    bgNight: 'linear-gradient(180deg, #081924 0%, #0e2636 58%, #143044 100%)',
    counterTop: '#67e8f9',
    counterBase: '#155e75',
    hatColor: '#06b6d4',
    apronColor: '#0e7490',
  },
  11: {
    icon: '🔧',
    label: '创客工坊',
    accent: '#d97706',
    stripeAlt: '#fffbeb',
    bgDay: 'linear-gradient(180deg, #fcf8ee 0%, #f3e8d0 58%, #e2d1b2 100%)',
    bgNight: 'linear-gradient(180deg, #171821 0%, #212230 58%, #272838 100%)',
    counterTop: '#fbbf24',
    counterBase: '#92400e',
    hatColor: '#f59e0b',
    apronColor: '#b45309',
  },
  12: {
    icon: '🛠️',
    label: '应急维修站',
    accent: '#059669',
    stripeAlt: '#ecfdf5',
    bgDay: 'linear-gradient(180deg, #eefbf3 0%, #d7f3e3 58%, #c1e4d0 100%)',
    bgNight: 'linear-gradient(180deg, #0a1c1a 0%, #102a26 58%, #15332e 100%)',
    counterTop: '#6ee7b7',
    counterBase: '#047857',
    hatColor: '#10b981',
    apronColor: '#059669',
  },
  13: {
    icon: '📚',
    label: '图书馆',
    accent: '#9a5b2c',
    stripeAlt: '#faf3e6',
    bgDay: 'linear-gradient(180deg, #fbf6ed 0%, #f0e4d0 58%, #dec9ab 100%)',
    bgNight: 'linear-gradient(180deg, #181410 0%, #231d16 58%, #2c231a 100%)',
    counterTop: '#d4a373',
    counterBase: '#7c4a21',
    hatColor: '#a16207',
    apronColor: '#854d0e',
  },
  14: {
    icon: '🚲',
    label: '共享单车驿站',
    accent: '#10b981',
    stripeAlt: '#ecfdf5',
    bgDay: 'linear-gradient(180deg, #ecfdf6 0%, #d4f7e8 58%, #bbead6 100%)',
    bgNight: 'linear-gradient(180deg, #0a1b1d 0%, #112a2e 58%, #16353a 100%)',
    counterTop: '#6ee7b7',
    counterBase: '#047857',
    hatColor: '#10b981',
    apronColor: '#059669',
  },
  15: {
    icon: '📦',
    label: '智能快递分拣站',
    accent: '#ea580c',
    stripeAlt: '#ffedd5',
    bgDay: 'linear-gradient(180deg, #fff5eb 0%, #fae4cf 58%, #e9cba9 100%)',
    bgNight: 'linear-gradient(180deg, #141926 0%, #1c2438 58%, #232d45 100%)',
    counterTop: '#fdba74',
    counterBase: '#9a3412',
    hatColor: '#f97316',
    apronColor: '#c2410c',
  },
  16: {
    icon: '📡',
    label: '通讯信号塔',
    accent: '#0284c7',
    stripeAlt: '#e0f2fe',
    bgDay: 'linear-gradient(180deg, #eaf6ff 0%, #d3ebfc 58%, #b9daf3 100%)',
    bgNight: 'linear-gradient(180deg, #071326 0%, #0d2140 58%, #132c52 100%)',
    counterTop: '#38bdf8',
    counterBase: '#075985',
    hatColor: '#0ea5e9',
    apronColor: '#0284c7',
  },
  17: {
    icon: '🌦️',
    label: '气象观测站',
    accent: '#0d9488',
    stripeAlt: '#f0fdfa',
    bgDay: 'linear-gradient(180deg, #ebfafc 0%, #d4f0f5 58%, #bae0e8 100%)',
    bgNight: 'linear-gradient(180deg, #091826 0%, #10283d 58%, #17344f 100%)',
    counterTop: '#5eead4',
    counterBase: '#115e59',
    hatColor: '#14b8a6',
    apronColor: '#0f766e',
  },
  18: {
    icon: '🤖',
    label: '科技大厦',
    accent: '#6366f1',
    stripeAlt: '#eef2ff',
    bgDay: 'linear-gradient(180deg, #eef2ff 0%, #dde4fc 58%, #c8d3f7 100%)',
    bgNight: 'linear-gradient(180deg, #090d22 0%, #12183b 58%, #19204d 100%)',
    counterTop: '#a5b4fc',
    counterBase: '#3730a3',
    hatColor: '#6366f1',
    apronColor: '#4f46e5',
  },
};

export const SceneRobotSvg: React.FC<{
  mood: 'idle' | 'happy' | 'oops';
  hatColor: string;
  apronColor: string;
}> = ({ mood, hatColor, apronColor }) => (
  <svg
    viewBox="0 0 88 100"
    className={`bk-robot bk-robot--${mood}`}
    aria-hidden="true"
  >
    <ellipse cx="44" cy="92" rx="20" ry="5" fill="#2be8d8" opacity="0.32" />
    {/* Cute Themed Cap / Antenna */}
    <path
      d="M25 27 C27 14, 61 14, 63 27 Z"
      fill={hatColor}
      stroke="#FFFFFF"
      strokeWidth="1.5"
    />
    <rect x="22" y="25" width="44" height="5" rx="2.5" fill={hatColor} />
    <circle cx="44" cy="12" r="3.5" fill="#FDE047" />
    {/* Capsule Body */}
    <rect x="24" y="54" width="40" height="31" rx="15" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
    <path d="M32 61 L56 61 L54 82 C49 85, 39 85, 34 82 Z" fill={apronColor} opacity="0.92" />
    {/* Ceramic Head */}
    <rect x="20" y="27" width="48" height="31" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
    <rect x="26" y="34" width="36" height="17" rx="8.5" fill="#0F172A" />
    {mood === 'happy' ? (
      <>
        <path d="M33 43 Q37 37 41 43" stroke="#34D399" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M47 43 Q51 37 55 43" stroke="#34D399" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      </>
    ) : mood === 'oops' ? (
      <>
        <path d="M34 38 L40 44 M40 38 L34 44" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M48 38 L54 44 M54 38 L48 44" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="37" cy="42" r="3.1" fill="#38BDF8" className="bk-eye" />
        <circle cx="51" cy="42" r="3.1" fill="#38BDF8" className="bk-eye" />
      </>
    )}
    <ellipse
      cx="17"
      cy={mood === 'happy' ? '55' : '68'}
      rx="5.2"
      ry="8.5"
      transform={mood === 'happy' ? 'rotate(-36 17 55)' : 'rotate(12 17 68)'}
      fill="#F1F5F9"
      stroke="#CBD5E1"
      strokeWidth="1.8"
    />
    <ellipse
      cx="71"
      cy={mood === 'happy' ? '55' : '68'}
      rx="5.2"
      ry="8.5"
      transform={mood === 'happy' ? 'rotate(36 71 55)' : 'rotate(-12 71 68)'}
      fill="#F1F5F9"
      stroke="#CBD5E1"
      strokeWidth="1.8"
    />
  </svg>
);

/* =========================================================
   Shared Python Repr Parsing Helpers (Zero crashes on any repr!)
   ========================================================= */
export function splitOutLines(stdout: string): string[] {
  return stdout
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);
}

export function stripQuotes(raw: string): string {
  return raw.trim().replace(/^['"]|['"]$/g, '');
}

export function parsePyListItems(repr: string): string[] {
  const s = repr.trim();
  if (!((s.startsWith('[') && s.endsWith(']')) || (s.startsWith('(') && s.endsWith(')')) || (s.startsWith('{') && s.endsWith('}')))) {
    return [];
  }
  const inner = s.slice(1, -1).trim();
  if (!inner) return [];
  const items: string[] = [];
  let cur = '';
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (quote) {
      cur += ch;
      if (ch === quote && inner[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === '[' || ch === '{' || ch === '(') {
      depth++;
      cur += ch;
    } else if (ch === ']' || ch === '}' || ch === ')') {
      depth = Math.max(0, depth - 1);
      cur += ch;
    } else if (ch === ',' && depth === 0) {
      if (cur.trim()) items.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) items.push(cur.trim());
  return items;
}

export function parsePyDictPairs(repr: string): { key: string; val: string }[] {
  const s = repr.trim();
  if (!s.startsWith('{') || !s.endsWith('}')) return [];
  const entries = parsePyListItems(s);
  const pairs: { key: string; val: string }[] = [];
  for (const e of entries) {
    let quote: string | null = null;
    let depth = 0;
    let colonIdx = -1;
    for (let i = 0; i < e.length; i++) {
      const ch = e[i];
      if (quote) {
        if (ch === quote && e[i - 1] !== '\\') quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '[' || ch === '{' || ch === '(') depth++;
      else if (ch === ']' || ch === '}' || ch === ')') depth--;
      else if (ch === ':' && depth === 0) {
        colonIdx = i;
        break;
      }
    }
    if (colonIdx > 0) {
      pairs.push({
        key: stripQuotes(e.slice(0, colonIdx)),
        val: e.slice(colonIdx + 1).trim(),
      });
    }
  }
  return pairs;
}

export function findNumericVar(
  vars: PyVarSnapshot[],
  names: string[],
  fallback: number | null = null
): number | null {
  for (const n of names) {
    const v = vars.find((x) => x.name === n);
    if (typeof v?.numericValue === 'number') return v.numericValue;
  }
  return fallback;
}

export function extractVarHistory(liveRun: PyRunResult | null) {
  const history = new Map<string, string[]>();
  if (!liveRun?.ok || !liveRun.trace) return history;
  for (const step of liveRun.trace) {
    for (const v of step.vars) {
      const list = history.get(v.name) ?? [];
      if (list[list.length - 1] !== v.value) {
        list.push(v.value);
        history.set(v.name, list);
      }
    }
  }
  return history;
}

/* =========================================================
   Reusable Living 2D Stage Shell
   ========================================================= */
export interface SceneStageShell2DProps {
  chapterId: number;
  themeMode: WorldThemeMode;
  isLive: boolean;
  mood: 'idle' | 'happy' | 'oops';
  bubble: string;
  animKey: number;
  onReplay: () => void;
  upperContent?: React.ReactNode;
  counterContent: React.ReactNode;
  tags?: { name: string; value: string; pyType: string; oldValue?: string }[];
}

export const SceneStageShell2D: React.FC<SceneStageShell2DProps> = ({
  chapterId,
  themeMode,
  isLive,
  mood,
  bubble,
  animKey,
  onReplay,
  upperContent,
  counterContent,
  tags = [],
}) => {
  const th = CHAPTER_THEMES_2D[chapterId] ?? CHAPTER_THEMES_2D[2];
  const isNight = themeMode === 'night';

  return (
    <div
      className={`bk-stage bk-stage--${themeMode} s2d-stage`}
      style={{
        background: isNight ? th.bgNight : th.bgDay,
        ['--s2d-accent' as string]: th.accent,
        ['--s2d-counter-top' as string]: th.counterTop,
        ['--s2d-counter-base' as string]: th.counterBase,
      }}
    >
      {/* Living Window Backdrop */}
      <div className="bk-backdrop" aria-hidden="true">
        <div className="bk-window-glass">
          {isNight ? (
            <>
              <span className="bk-moon" />
              <span className="bk-star s1" />
              <span className="bk-star s2" />
              <span className="bk-star s3" />
              <span className="bk-star s4" />
            </>
          ) : (
            <>
              <span className="bk-sun" />
              <span className="bk-cloud c1" />
              <span className="bk-cloud c2" />
            </>
          )}
        </div>
        <div className="bk-lamps">
          <div className="bk-lamp"><i /></div>
          <div className="bk-lamp"><i /></div>
          <div className="bk-lamp"><i /></div>
        </div>
      </div>

      {/* Themed Awning + Minimal Corner Replay */}
      <div className="bk-awning-wrap">
        <div
          className="bk-awning"
          aria-hidden="true"
          style={{
            background: isNight
              ? `repeating-linear-gradient(90deg, ${th.accent} 0 24px, #1e293b 24px 48px)`
              : `repeating-linear-gradient(90deg, ${th.accent} 0 24px, ${th.stripeAlt} 24px 48px)`,
          }}
        />
        <div className="bk-topbar-float">
          <span className="bk-shop-pill" style={{ color: isNight ? undefined : th.accent }}>
            {th.icon} {th.label}实时橱窗
            {isLive && <em className="bk-live-tag">● 实时联动</em>}
          </span>
          <button
            type="button"
            className="bk-replay-btn"
            onClick={onReplay}
            title="重播动画"
          >
            <RotateCcw size={12} />
            重播
          </button>
        </div>
      </div>

      {/* Animated Living Interior */}
      <div key={animKey} className="bk-interior">
        {upperContent}

        {tags.length > 0 && (
          <div className="bk-tags-rack">
            {tags.slice(0, 5).map((b, idx) => (
              <div
                key={`${b.name}-${idx}`}
                className="bk-tag-pair"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <span className="bk-tag-key" style={{ background: th.accent }}>
                  {b.name}
                </span>
                <span className="bk-tag-beam" aria-hidden="true" />
                {b.oldValue && <span className="bk-tag-old">{b.oldValue}</span>}
                <span className={`bk-tag-val is-${b.pyType}`}>{b.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Themed Ceramic Robot + Live 1-line Reaction Bubble */}
        <div className="bk-character-row">
          <div className="bk-robot-wrap">
            <SceneRobotSvg
              mood={mood}
              hatColor={th.hatColor}
              apronColor={th.apronColor}
            />
          </div>
          <div className={`bk-bubble ${mood === 'oops' ? 'is-err' : ''}`}>
            {bubble}
          </div>
        </div>

        {/* Lower Illustrated Counter / Apparatus */}
        <div className="bk-counter-surface">
          <div className="s2d-counter-body">{counterContent}</div>
          <div
            className="bk-counter-wood"
            aria-hidden="true"
            style={{
              background: `linear-gradient(180deg, ${th.counterTop} 0%, ${th.counterBase} 100%)`,
              borderBlockStartColor: th.stripeAlt,
            }}
          />
        </div>
      </div>
    </div>
  );
};
