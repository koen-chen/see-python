import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { ChapterSceneProps } from './Stage1Scenes2D';
import {
  extractVarHistory,
  findNumericVar,
  splitOutLines,
} from './SceneStageShell2D';

/* ============================================================================
   STYLE 1 (Stage 1 · Ch 02 · 24 小时便利店)
   Art Direction: Bright Japanese Konbini Cross-Section + Laser Barcode Scanner
   ============================================================================ */
export const Ch02KonbiniShowcase2D: React.FC<ChapterSceneProps> = ({
  episodeId,
  liveRun,
  ranCode,
  themeMode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const vars = liveRun?.ok ? liveRun.vars : [];
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];
  const hist = extractVarHistory(liveRun);

  const bags = Math.max(
    0,
    Math.min(
      5,
      Math.round(
        findNumericVar(
          vars,
          ['bags', 'full_bags', 'boxes'],
          episodeId === 7 || episodeId === 10 ? 3 : 2
        ) ?? 3
      )
    )
  );
  const leftover = Math.max(
    0,
    Math.min(
      5,
      Math.round(
        findNumericVar(
          vars,
          ['leftover', 'rem', 'remain'],
          episodeId === 7 || episodeId === 10 ? 2 : 1
        ) ?? 2
      )
    )
  );
  const totalPay = findNumericVar(
    vars,
    ['total_pay', 'total', 'coins', 'pay', 'result', 'bill'],
    null
  );

  // Detect compound-assignment trajectory (e.g. coins: 10 -> 16 -> 12 -> 36)
  const trackedEntry = Array.from(hist.entries()).find(([, arr]) => arr.length > 1);
  const exprFormula =
    ranCode
      .split('\n')
      .map((l) => l.trim())
      .find((l) => /[+\-*/%]/.test(l) && !l.startsWith('#')) ??
    (episodeId === 7
      ? '17 // 5 = 3  |  17 % 5 = 2'
      : episodeId === 8
      ? 'coins: 10 → 16 → 12 → 36'
      : episodeId === 9
      ? '2 + 3 * 2 ** 2 = 14'
      : '17 // 5 = 3 袋 · 余 2 个');

  const lcdMain = !ok
    ? 'ERR'
    : totalPay !== null
    ? `¥${totalPay}`
    : outLines[outLines.length - 1]?.slice(0, 12) || (episodeId === 6 ? '4.0' : '¥65');

  return (
    <div className={`sh-konbini sh-konbini--${themeMode}`}>
      {/* Konbini 24H Neon Signboard */}
      <div className="sh-konbini-top">
        <div className="sh-konbini-brand">
          <span className="sh-24-tag">24H</span>
          <span>便利店 · 收银货架</span>
          {isLive && <em className="sh-live-dot">LIVE</em>}
        </div>
        <button type="button" className="sh-replay" onClick={onReplay} title="重播动画">
          <RotateCcw size={12} />
        </button>
      </div>

      <div key={animKey} className="sh-konbini-stage">
        {/* Illustrated Konbini Snack & Beverage Shelf + Sweeping Red Laser */}
        <div className="sh-shelf-unit">
          <div className="sh-laser-bar" aria-hidden="true" />
          <svg viewBox="0 0 360 156" className="sh-shelf-svg" aria-hidden="true">
            {/* Shelf Backing */}
            <rect x="4" y="4" width="352" height="148" rx="12" fill="var(--sh-shelf-bg)" stroke="var(--sh-shelf-edge)" strokeWidth="2" />
            {/* Shelf 1: Onigiri & Sandwiches */}
            <rect x="14" y="66" width="332" height="8" rx="3" fill="#CBD5E1" />
            {[36, 86, 136, 186, 236, 286].map((cx, i) => (
              <g key={`o-${i}`} className="sh-shelf-item" style={{ animationDelay: `${i * 55}ms` }}>
                {/* Onigiri Triangle */}
                <path
                  d={`M ${cx} 22 L ${cx + 18} 60 Q ${cx} 65 ${cx - 18} 60 Z`}
                  fill="#FFFDF7"
                  stroke="#94A3B8"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <rect x={cx - 8} y="46" width="16" height="15" rx="2" fill="#1E293B" />
                <circle cx={cx} cy="36" r="4" fill={i % 2 === 0 ? '#F97316' : '#10B981'} />
              </g>
            ))}

            {/* Shelf 2: Tea Eggs Basket & Milk Cartons */}
            <rect x="14" y="136" width="332" height="8" rx="3" fill="#CBD5E1" />
            {[32, 74, 116].map((x, i) => (
              <g key={`m-${i}`} className="sh-shelf-item" style={{ animationDelay: `${180 + i * 60}ms` }}>
                <rect x={x} y="92" width="28" height="44" rx="4" fill={i === 1 ? '#38BDF8' : '#34D399'} stroke="#0F172A" strokeOpacity="0.18" strokeWidth="1.5" />
                <polygon points={`${x},92 ${x + 14},80 ${x + 28},92`} fill="#F8FAFC" stroke="#0F172A" strokeOpacity="0.18" strokeWidth="1.4" />
                <rect x={x + 5} y="106" width="18" height="12" rx="2" fill="#FFFFFF" opacity="0.88" />
              </g>
            ))}
            {/* Warm Tea-Egg Pot */}
            <g className="sh-shelf-item" style={{ animationDelay: '340ms' }}>
              <rect x="172" y="104" width="160" height="32" rx="7" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
              {[192, 214, 236, 258, 280, 302].map((ex, i) => (
                <ellipse key={i} cx={ex} cy="103" rx="9" ry="11" fill="#C28142" stroke="#78350F" strokeWidth="1.4" />
              ))}
              <text x="252" y="125" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400E">
                热卤茶叶蛋 · 组合装袋区
              </text>
            </g>
          </svg>
        </div>

        {/* Dynamic Formula / Trace Ticker */}
        <div className="sh-konbini-ticker">
          <code>
            {trackedEntry
              ? `${trackedEntry[0]}: ${trackedEntry[1].join(' → ')}`
              : exprFormula}
          </code>
        </div>

        {/* Lower Checkout Desk: Kraft Bags (//) + Loose Remainder (%) + Retro Cash Register */}
        <div className="sh-checkout-row">
          <div className="sh-pack-zone">
            <div className="sh-pack-title">
              <span>整袋 // ({bags})</span>
              <span>余件 % ({leftover})</span>
            </div>
            <svg viewBox="0 0 220 92" className="sh-pack-svg" aria-hidden="true">
              {/* Kraft Eco Bags */}
              {Array.from({ length: bags }).map((_, i) => {
                const bx = 10 + i * 34;
                return (
                  <g key={`b-${i}`} className="sh-drop-in" style={{ animationDelay: `${i * 100}ms` }}>
                    <path d={`M ${bx + 7} 26 C ${bx + 7} 14, ${bx + 21} 14, ${bx + 21} 26`} fill="none" stroke="#92400E" strokeWidth="2.2" />
                    <rect x={bx} y="25" width="28" height="44" rx="4" fill="#E5A96D" stroke="#92400E" strokeWidth="1.8" />
                    <rect x={bx + 4} y="35" width="20" height="12" rx="2" fill="#0D9488" />
                    <text x={bx + 14} y="44" textAnchor="middle" fontSize="8" fontWeight="800" fill="#FFFFFF">
                      #{i + 1}
                    </text>
                  </g>
                );
              })}
              {/* Loose Remainder Items */}
              {Array.from({ length: leftover }).map((_, i) => {
                const rx = 160 + (i % 2) * 26;
                const ry = i < 2 ? 42 : 66;
                return (
                  <g key={`r-${i}`} className="sh-drop-in" style={{ animationDelay: `${(bags + i) * 100}ms` }}>
                    <ellipse cx={rx} cy={ry} rx="10" ry="12" fill="#D9914A" stroke="#78350F" strokeWidth="1.6" />
                    <circle cx={rx - 3} cy={ry - 4} r="2.2" fill="#FEF3C7" opacity="0.7" />
                  </g>
                );
              })}
              <line x1="6" y1="74" x2="214" y2="74" stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 4" />
            </svg>
          </div>

          {/* Tactile Retro Konbini Cash Register */}
          <div className={`sh-register ${!ok ? 'is-err' : ''}`}>
            <div className="sh-register-lcd">
              <span>TOTAL</span>
              <strong>{lcdMain}</strong>
            </div>
            <div className="sh-register-keys" aria-hidden="true">
              <i /><i /><i /><i /><i /><i />
            </div>
            {outLines.length > 0 && (
              <div className="sh-register-slip">
                {outLines.slice(0, 2).map((l, i) => (
                  <div key={i}>{l}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   STYLE 2 (Stage 2 · Ch 05 · 城市照明控制塔)
   Art Direction: Atmospheric Night Perspective Avenue + Sequential Golden Cones
   ============================================================================ */
export const Ch05NightAvenueShowcase2D: React.FC<ChapterSceneProps> = ({
  episodeId,
  liveRun,
  ranCode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const vars = liveRun?.ok ? liveRun.vars : [];
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];

  const isReverse = /-\d+\s*\)/.test(ranCode) || (!isLive && episodeId === 23);
  const lamps = isLive && ok && outLines.length > 0
    ? outLines.slice(0, 7).map((l) => l.slice(0, 8))
    : episodeId === 22
    ? ['10', '11', '12', '13', '14', '15']
    : episodeId === 23
    ? ['9', '7', '5', '3']
    : ['0', '1', '2', '3', '4', '5'];

  const accCount = findNumericVar(vars, ['count', 'total', 'lit', 'sum_val'], null);

  return (
    <div className="sh-night-avenue">
      <div className="sh-night-top">
        <div className="sh-night-title">
          <span className="sh-tower-dot" />
          <span>照明控制塔 · 环海大道夜巡</span>
          {isLive && <em className="sh-live-dot">LIVE</em>}
        </div>
        <button type="button" className="sh-replay is-dark" onClick={onReplay} title="重播亮灯顺序">
          <RotateCcw size={12} />
        </button>
      </div>

      <div key={animKey} className="sh-avenue-canvas">
        <svg viewBox="0 0 400 320" className="sh-avenue-svg" role="img" aria-label="夜色街道逐盏亮灯动画">
          <defs>
            <linearGradient id="shSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#050b1a" />
              <stop offset="55%" stopColor="#0e1d3b" />
              <stop offset="100%" stopColor="#17284a" />
            </linearGradient>
            <linearGradient id="shConeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="shRoadGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0b1322" />
            </linearGradient>
          </defs>

          {/* Deep Night Sky & Crescent Moon */}
          <rect width="400" height="320" fill="url(#shSkyGrad)" />
          <circle cx="338" cy="48" r="18" fill="#fef3c7" opacity="0.92" />
          <circle cx="346" cy="43" r="16" fill="#091328" />

          {/* Twinkling Stars */}
          {[
            [48, 32], [110, 24], [176, 44], [244, 28], [292, 54], [76, 72], [218, 66],
          ].map(([sx, sy], i) => (
            <circle
              key={i}
              cx={sx}
              cy={sy}
              r={i % 2 === 0 ? 1.6 : 1.1}
              fill="#fffbeb"
              className="sh-star-dot"
              style={{ animationDelay: `${i * 0.4}s` }}
            />
          ))}

          {/* Distant City Skyline Silhouette */}
          <path
            d="M0 176 L0 132 L24 132 L24 114 L48 114 L48 144 L96 144 L96 122 L126 122 L126 150 L164 150 L164 110 L194 110 L194 142 L236 142 L236 126 L268 126 L268 152 L316 152 L316 118 L352 118 L352 146 L400 146 L400 176 Z"
            fill="#0b152b"
          />

          {/* Red-and-White Lighting Control Tower (Left Hero Landmark) */}
          <g transform="translate(22, 52)">
            <polygon points="18,124 24,26 36,26 42,124" fill="#f8fafc" />
            <polygon points="22,60 38,60 39,78 21,78" fill="#e85d2a" />
            <polygon points="20,96 40,96 41,114 19,114" fill="#e85d2a" />
            <rect x="20" y="16" width="20" height="12" rx="3" fill="#0f172a" stroke="#fde047" strokeWidth="1.5" />
            <circle cx="30" cy="22" r="5" fill="#fde047" className="sh-beacon-pulse" />
            {/* Radio control pulse rings */}
            <circle cx="30" cy="22" r="14" fill="none" stroke="#fde047" strokeWidth="1.2" className="sh-tower-ring" />
            <circle cx="30" cy="22" r="24" fill="none" stroke="#38bdf8" strokeWidth="1" className="sh-tower-ring" style={{ animationDelay: '0.8s' }} />
          </g>

          {/* Perspective Waterfront Road */}
          <polygon points="90,176 310,176 400,320 0,320" fill="url(#shRoadGrad)" />
          <line x1="200" y1="178" x2="200" y2="320" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="10 10" opacity="0.45" />
          {/* Wet road horizon reflection */}
          <line x1="0" y1="176" x2="400" y2="176" stroke="#38bdf8" strokeOpacity="0.28" strokeWidth="2" />

          {/* Sequential Perspective Streetlamps driven by for/range! */}
          {lamps.map((lbl, idx) => {
            const count = lamps.length;
            const t = count === 1 ? 0.5 : idx / (count - 1);
            // Arrange gracefully along perspective curve from far-left to near-right
            const x = 96 + t * 256;
            const baseY = 186 + t * 116;
            const scale = 0.56 + t * 0.62;
            const poleH = 66 * scale;
            const topY = baseY - poleH;
            const coneW = 54 * scale;
            const delay = `${idx * 200}ms`;

            return (
              <g key={`${idx}-${lbl}`} className="sh-lamp-group" style={{ animationDelay: delay }}>
                {/* Golden Volumetric Light Cone */}
                <polygon
                  points={`${x},${topY + 4} ${x - coneW},${baseY + 8} ${x + coneW},${baseY + 8}`}
                  fill="url(#shConeGrad)"
                  className="sh-lamp-cone"
                  style={{ animationDelay: delay }}
                />
                {/* Road Light Pool */}
                <ellipse
                  cx={x}
                  cy={baseY + 6}
                  rx={coneW * 0.72}
                  ry={8 * scale}
                  fill="#fde047"
                  opacity="0.22"
                  className="sh-lamp-cone"
                  style={{ animationDelay: delay }}
                />
                {/* Iron Lamp Pole */}
                <line x1={x} y1={baseY} x2={x} y2={topY} stroke="#94a3b8" strokeWidth={2.6 * scale} strokeLinecap="round" />
                {/* Glowing Bulb */}
                <circle cx={x} cy={topY} r={5.5 * scale} fill="#fef08a" className="sh-lamp-bulb" style={{ animationDelay: delay }} />
                {/* Numbered Tag */}
                <rect x={x - 18} y={topY - 22} width="36" height="15" rx="7" fill="#0f172a" stroke="#fde047" strokeWidth="1" opacity="0.92" />
                <text x={x} y={topY - 11.5} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fde047" fontFamily="monospace">
                  {lbl}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Minimal Telemetry Overlay */}
        <div className="sh-avenue-hud">
          <span>{ok ? (isReverse ? '⏪ 倒序步长巡检' : '✨ 顺次循环点亮') : '⚠️ 循环语法出错'}</span>
          <strong>
            {accCount !== null ? `计数 = ${accCount}` : `已执行 ${lamps.length} 轮`}
          </strong>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   STYLE 3 (Stage 3 · Ch 12 · 应急维修站)
   Art Direction: Industrial Steel Breaker Box + Live Flowing Circuit Particles
   ============================================================================ */
export const Ch12BreakerBoxShowcase2D: React.FC<ChapterSceneProps> = ({
  episodeId,
  liveRun,
  ranCode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];

  const hasTry = /\btry\s*:/.test(ranCode);
  const hasFinally = /\bfinally\s*:/.test(ranCode) || (!isLive && episodeId === 58);
  const caught = isLive
    ? ok && hasTry && outLines.some((l) => /错|无效|兜底|拦截|捕获|除以|异常|非|恢复|B/.test(l))
    : episodeId >= 57;

  const circuitState: 'trip' | 'shield' | 'clean' = !ok
    ? 'trip'
    : caught
    ? 'shield'
    : 'clean';

  return (
    <div className="sh-breaker">
      {/* Steel Panel Header with Industrial Rivets */}
      <div className="sh-breaker-top">
        <div className="sh-breaker-title">
          <span className={`sh-status-led is-${circuitState}`} />
          <span>应急维修站 · 电路保护箱</span>
          {isLive && <em className="sh-live-dot">LIVE</em>}
        </div>
        <button type="button" className="sh-replay is-dark" onClick={onReplay} title="重播电流">
          <RotateCcw size={12} />
        </button>
      </div>

      <div key={animKey} className="sh-breaker-body">
        <svg viewBox="0 0 380 230" className="sh-circuit-svg" role="img" aria-label="try/except/finally 实时电流保护电路图">
          {/* Blueprint Grid */}
          <defs>
            <pattern id="shGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e3a5f" strokeWidth="0.6" opacity="0.55" />
            </pattern>
          </defs>
          <rect width="380" height="230" rx="10" fill="#091322" />
          <rect width="380" height="230" rx="10" fill="url(#shGrid)" />

          {/* Corner Screw Rivets */}
          {[[14, 14], [366, 14], [14, 216], [366, 216]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="4" fill="#334155" stroke="#64748b" strokeWidth="1" />
          ))}

          {/* Base Static Copper Wires */}
          <path d="M 32 76 L 136 76 L 244 76 L 348 76" fill="none" stroke="#243b55" strokeWidth="5" strokeLinecap="round" />
          <path d="M 136 76 L 136 164 L 244 164 L 244 76" fill="none" stroke="#243b55" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Animated Live Flowing Current Path! */}
          {circuitState === 'clean' && (
            <path
              d="M 32 76 L 348 76"
              fill="none"
              stroke="#34d399"
              strokeWidth="4"
              strokeDasharray="10 8"
              className="sh-current-flow"
            />
          )}
          {circuitState === 'shield' && (
            <>
              <path
                d="M 32 76 L 136 76"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="4"
                strokeDasharray="10 8"
                className="sh-current-flow"
              />
              <path
                d="M 136 76 L 136 164 L 244 164 L 244 76 L 348 76"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="4.2"
                strokeDasharray="10 8"
                className="sh-current-flow"
              />
            </>
          )}
          {circuitState === 'trip' && (
            <path
              d="M 32 76 L 136 76"
              fill="none"
              stroke="#f43f5e"
              strokeWidth="4.5"
              strokeDasharray="8 6"
              className="sh-current-flow"
            />
          )}

          {/* Node 1: try: Main Breaker */}
          <g transform="translate(44, 48)">
            <rect
              width="86"
              height="56"
              rx="9"
              fill="#0f1f36"
              stroke={circuitState === 'trip' ? '#f43f5e' : '#38bdf8'}
              strokeWidth="2"
            />
            <text x="43" y="24" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7dd3fc" fontFamily="monospace">
              try:
            </text>
            <text x="43" y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="#cbd5e1">
              {circuitState === 'trip' ? '未捕获熔断' : '执行检测'}
            </text>
          </g>

          {/* Fault Spark Burst when tripped or shielded */}
          {(circuitState === 'shield' || circuitState === 'trip') && (
            <g transform="translate(136, 76)" className="sh-spark">
              <path d="M-9,-9 L-3,-2 M9,-9 L3,-2 M0,-12 L0,-4 M-11,2 L-4,2 M11,2 L4,2" stroke={circuitState === 'trip' ? '#fb7185' : '#fde047'} strokeWidth="2.2" strokeLinecap="round" />
            </g>
          )}

          {/* Node 2: except: Safety Bypass Shield */}
          <g transform="translate(147, 134)">
            <rect
              width="92"
              height="58"
              rx="10"
              fill={circuitState === 'shield' ? '#3b2509' : '#101d30'}
              stroke={circuitState === 'shield' ? '#fbbf24' : '#475569'}
              strokeWidth={circuitState === 'shield' ? '2.5' : '1.5'}
            />
            <text x="46" y="25" textAnchor="middle" fontSize="13" fontWeight="800" fill={circuitState === 'shield' ? '#fde047' : '#94a3b8'} fontFamily="monospace">
              except:
            </text>
            <text x="46" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill={circuitState === 'shield' ? '#fef3c7' : '#64748b'}>
              {circuitState === 'shield' ? '护盾引流成功' : '旁路待命'}
            </text>
          </g>

          {/* Node 3: finally: Master Gate */}
          <g transform="translate(256, 48)">
            <rect
              width="92"
              height="56"
              rx="9"
              fill={circuitState !== 'trip' ? '#092a24' : '#1f1722'}
              stroke={circuitState !== 'trip' ? '#10b981' : '#64748b'}
              strokeWidth="2"
            />
            <text x="46" y="24" textAnchor="middle" fontSize="13" fontWeight="800" fill={circuitState !== 'trip' ? '#6ee7b7' : '#94a3b8'} fontFamily="monospace">
              {hasFinally ? 'finally:' : 'else / end'}
            </text>
            <text x="46" y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="#cbd5e1">
              {circuitState === 'trip' ? '断电中断' : '安全收尾'}
            </text>
          </g>
        </svg>

        {/* Industrial Diagnostic Readout */}
        <div className={`sh-scope-readout is-${circuitState}`}>
          <div className="sh-scope-head">
            <span>
              {circuitState === 'trip'
                ? 'BREAKER TRIPPED · 异常直接中断'
                : circuitState === 'shield'
                ? 'SHIELD ENGAGED · except 优雅兜底'
                : 'CIRCUIT NOMINAL · 运行平稳通畅'}
            </span>
          </div>
          <div className="sh-scope-lines">
            {(outLines.length > 0
              ? outLines.slice(0, 3)
              : !ok
              ? ['Traceback 触发！加上 try / except 看看旁路护盾亮起']
              : ['运行左侧 try / except / raise / assert 观察电流分流']
            ).map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   STYLE 4 (Stage 4 · Ch 16 · 通讯信号塔)
   Art Direction: Futuristic Cyber Glass Radar HUD + Flying Curved HTTP Packets
   ============================================================================ */
export const Ch16RadarShowcase2D: React.FC<ChapterSceneProps> = ({
  liveRun,
  ranCode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];

  const statusMatch = `${liveRun?.stdout ?? ''} ${ranCode}`.match(
    /\b(200|201|400|401|403|404|500|503)\b/
  );
  const code = statusMatch ? statusMatch[1] : !ok ? '500' : '200';
  const kind = code.startsWith('2') ? 'ok' : code.startsWith('4') ? 'warn' : 'err';
  const isCache = /缓存|cache|fallback|timeout/i.test(
    `${liveRun?.stdout ?? ''} ${ranCode}`
  );

  const statusColor =
    kind === 'ok' ? '#34d399' : kind === 'warn' ? '#fbbf24' : '#fb7185';

  return (
    <div className="sh-cyber">
      <div className="sh-cyber-top">
        <div className="sh-cyber-title">
          <span className="sh-radar-dot" style={{ background: statusColor }} />
          <span>SIGNAL TOWER // HTTP RADAR</span>
          {isLive && <em className="sh-live-dot">SYNC</em>}
        </div>
        <button type="button" className="sh-replay is-dark" onClick={onReplay} title="重发数据包">
          <RotateCcw size={12} />
        </button>
      </div>

      <div key={animKey} className="sh-cyber-body">
        <svg viewBox="0 0 380 226" className="sh-radar-svg" role="img" aria-label="HTTP 请求响应雷达通讯动画">
          <defs>
            <radialGradient id="shRadarGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={statusColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor="#060e1f" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="380" height="226" rx="12" fill="#060e1f" />
          <circle cx="190" cy="110" r="88" fill="url(#shRadarGlow)" />

          {/* Concentric Radar Rings */}
          {[32, 58, 84].map((r) => (
            <circle key={r} cx="190" cy="110" r={r} fill="none" stroke="#1d3b66" strokeWidth="1" strokeDasharray="3 4" />
          ))}

          {/* Rotating Cyber Radar Sweep Wedge */}
          <g className="sh-radar-sweep" style={{ transformOrigin: '190px 110px' }}>
            <path d="M 190 110 L 190 26 A 84 84 0 0 1 258 60 Z" fill={statusColor} opacity="0.18" />
            <line x1="190" y1="110" x2="190" y2="26" stroke={statusColor} strokeWidth="1.6" opacity="0.8" />
          </g>

          {/* Curved Request Arc (Client -> Tower -> Cloud) */}
          <path
            d="M 56 122 Q 124 44 190 76 Q 256 44 324 122"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="sh-current-flow"
          />

          {/* Curved Response Arc (Cloud -> Tower -> Client, or Cache Divert) */}
          <path
            d={
              isCache
                ? 'M 56 134 Q 120 198 190 182'
                : 'M 324 136 Q 256 198 190 156 Q 124 198 56 136'
            }
            fill="none"
            stroke={isCache ? '#c084fc' : statusColor}
            strokeWidth="2.8"
            strokeDasharray="8 6"
            className="sh-current-flow-rev"
          />

          {/* Left Node: Client Terminal */}
          <g transform="translate(18, 96)">
            <rect width="74" height="50" rx="9" fill="#0d1e38" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="37" y="23" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7dd3fc" fontFamily="monospace">
              CLIENT
            </text>
            <text x="37" y="39" textAnchor="middle" fontSize="9.5" fill="#94a3b8">
              Python 请求
            </text>
          </g>

          {/* Center Lattice Signal Tower */}
          <g transform="translate(174, 62)">
            <polygon points="16,8 4,76 28,76" fill="none" stroke="#7dd3fc" strokeWidth="1.8" />
            <line x1="10" y1="36" x2="22" y2="36" stroke="#38bdf8" strokeWidth="1.4" />
            <line x1="7" y1="56" x2="25" y2="56" stroke="#38bdf8" strokeWidth="1.4" />
            <circle cx="16" cy="8" r="5" fill={statusColor} className="sh-beacon-pulse" />
          </g>

          {/* Right Node: Cloud API Server */}
          <g transform="translate(288, 96)">
            <rect width="74" height="50" rx="9" fill="#0d1e38" stroke={statusColor} strokeWidth="1.6" />
            <text x="37" y="23" textAnchor="middle" fontSize="11" fontWeight="800" fill={statusColor} fontFamily="monospace">
              API
            </text>
            <text x="37" y="39" textAnchor="middle" fontSize="9.5" fill="#94a3b8">
              HTTP {code}
            </text>
          </g>

          {/* Bottom Center HTTP Status / Cache Vault Badge */}
          <g transform="translate(128, 174)">
            <rect
              width="124"
              height="34"
              rx="17"
              fill={isCache ? '#2b1647' : '#0b1c30'}
              stroke={isCache ? '#c084fc' : statusColor}
              strokeWidth="1.8"
            />
            <text x="62" y="21" textAnchor="middle" fontSize="11.5" fontWeight="850" fill={isCache ? '#e9d5ff' : statusColor} fontFamily="monospace">
              {isCache ? 'CACHE FALLBACK' : `HTTP ${code} ${kind === 'ok' ? 'OK' : kind === 'warn' ? 'WARN' : 'ERR'}`}
            </text>
          </g>
        </svg>

        {/* Glassmorphic JSON Response Monitor */}
        <div className="sh-cyber-console">
          <div className="sh-cyber-console__head">
            <span>PAYLOAD STREAM</span>
            <code style={{ color: statusColor }}>STATUS {code}</code>
          </div>
          <div className="sh-cyber-console__body">
            {(outLines.length > 0
              ? outLines.slice(0, 3)
              : ['{ "ok": true, "station": "晴朗岛城信号塔", "latency_ms": 18 }']
            ).map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
