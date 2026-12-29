import React from 'react';
import type { PyRunResult } from '../../lib/pyodideRunner';
import type { WorldThemeMode } from '../../lib/threeHelpers';
import {
  extractVarHistory,
  findNumericVar,
  SceneStageShell2D,
  splitOutLines,
  stripQuotes,
} from './SceneStageShell2D';

export interface ChapterSceneProps {
  chapterId: number;
  episodeId: number;
  liveRun: PyRunResult | null;
  ranCode: string;
  themeMode: WorldThemeMode;
  animKey: number;
  onReplay: () => void;
}

/* =========================================================
   CH 02: 24 小时便利店 — 运算符、整除取余与打包收银台
   ========================================================= */
export const Ch02ConvenienceStore2D: React.FC<ChapterSceneProps> = ({
  episodeId,
  liveRun,
  themeMode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const vars = liveRun?.ok ? liveRun.vars : [];
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];
  const hist = extractVarHistory(liveRun);

  const bags = findNumericVar(vars, ['bags', 'full_bags', 'boxes'], episodeId === 7 || episodeId === 10 ? 3 : 2) ?? 3;
  const leftover = findNumericVar(vars, ['leftover', 'rem', 'remain'], episodeId === 7 || episodeId === 10 ? 2 : 0) ?? 2;
  const totalPay = findNumericVar(vars, ['total_pay', 'total', 'coins', 'pay', 'result'], null);

  const displayLines = !isLive
    ? episodeId === 6
      ? ['12 + 8 = 20', '8 / 2 = 4.0 (float)']
      : episodeId === 7
      ? ['17 // 5 = 3 整袋', '17 % 5 = 2 散装']
      : episodeId === 8
      ? ['coins: 10 → 16 → 12 → 36']
      : episodeId === 9
      ? ['(10 + 5) * 2 = 30']
      : ['3 整袋余 2 个 · 应付 65 元']
    : ok
    ? outLines.slice(0, 4)
    : ['⚠️ 算式语法或除零报错'];

  const tags = vars.slice(0, 4).map((v) => {
    const h = hist.get(v.name);
    return {
      name: v.name,
      value: v.value,
      pyType: v.pyType,
      oldValue: h && h.length > 1 ? h[h.length - 2] : undefined,
    };
  });

  const safeBags = Math.max(0, Math.min(6, Math.round(bags)));
  const safeRem = Math.max(0, Math.min(5, Math.round(leftover)));

  return (
    <SceneStageShell2D
      chapterId={2}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '收银机嘀嘀报错啦！检查下括号或除数是不是 0～'
          : isLive
          ? '叮咚！收银屏已按你的算式实时算账并打包！'
          : '在左边修改数字和运算符点运行，看收银台实时打包！'
      }
      animKey={animKey}
      onReplay={onReplay}
      tags={tags}
      upperContent={
        <div className={`bk-marquee ${!ok ? 'is-err' : ''}`}>
          <div className="bk-marquee-chains" aria-hidden="true">
            <span />
            <span />
          </div>
          <div className="bk-marquee-frame">
            {displayLines.map((l, i) => (
              <div
                key={`${i}-${l}`}
                className="bk-marquee-line"
                style={{ animationDelay: `${i * 110}ms` }}
              >
                {l}
              </div>
            ))}
          </div>
        </div>
      }
      counterContent={
        <div className="s2d-store-counter">
          <div className="s2d-bags-belt">
            {Array.from({ length: safeBags }).map((_, i) => (
              <div
                key={`bag-${i}`}
                className="s2d-bag-item"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <span className="s2d-bag-emoji">🛍️</span>
                <small>满袋 #{i + 1}</small>
              </div>
            ))}
            {Array.from({ length: safeRem }).map((_, i) => (
              <div
                key={`rem-${i}`}
                className="s2d-rem-item"
                style={{ animationDelay: `${(safeBags + i) * 90}ms` }}
              >
                <span>🥚</span>
                <small>余件</small>
              </div>
            ))}
          </div>
          <div className="s2d-register-box">
            <span>收银显示</span>
            <strong>{totalPay !== null ? `¥${totalPay}` : outLines[outLines.length - 1] || '¥24.0'}</strong>
          </div>
        </div>
      }
    />
  );
};

/* =========================================================
   CH 03: 咖啡厅 — 字符串切片纸带、清洗与热饮小票
   ========================================================= */
export const Ch03Cafe2D: React.FC<ChapterSceneProps> = ({
  episodeId,
  liveRun,
  themeMode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const vars = liveRun?.ok ? liveRun.vars : [];
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];

  const strVar = vars.find((v) => v.pyType === 'str');
  const ribbonText = isLive && ok
    ? strVar
      ? stripQuotes(strVar.value)
      : outLines[0] ?? '冰美式'
    : episodeId === 14
    ? 'A08-冰美式'
    : episodeId === 15
    ? '燕麦拿铁'
    : '冰美式 18元';

  const chars = Array.from(ribbonText).slice(0, 9);
  const receiptLines = isLive && ok
    ? outLines.slice(0, 5)
    : episodeId === 13
    ? ['生椰拿铁 × 2', '合计 ¥44.00']
    : ['咖啡厅取餐单', '冰美式  18元', '生椰拿铁  22元'];

  return (
    <SceneStageShell2D
      chapterId={3}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '点单屏卡住啦，检查一下引号成对或类型转换哦！'
          : isLive
          ? '香醇出杯！文字纸带和取餐小票已同步打印！'
          : '在左边编辑文字、切片或 f-string 点运行，看咖啡机吐小票！'
      }
      animKey={animKey}
      onReplay={onReplay}
      tags={vars.slice(0, 4).map((v) => ({ name: v.name, value: v.value, pyType: v.pyType }))}
      upperContent={
        <div className="s2d-char-ribbon">
          <div className="s2d-ribbon-label">字符串纸带 · 索引编号</div>
          <div className="s2d-ribbon-tiles">
            {chars.map((ch, idx) => (
              <div
                key={`${idx}-${ch}`}
                className={`s2d-char-tile ${ch === ' ' ? 'is-space' : ''}`}
                style={{ animationDelay: `${idx * 65}ms` }}
              >
                <span className="s2d-char-idx">{idx}</span>
                <strong>{ch === ' ' ? '␣' : ch}</strong>
                <span className="s2d-char-neg">{idx - chars.length}</span>
              </div>
            ))}
          </div>
        </div>
      }
      counterContent={
        <div className="s2d-cafe-counter">
          <div className="s2d-coffee-cup">
            <svg className="bk-steam" viewBox="0 0 28 18" aria-hidden="true">
              <path d="M8 16 Q6 10 9 4" />
              <path d="M18 16 Q21 10 17 3" />
            </svg>
            <div className="s2d-cup-emoji">☕</div>
            <span className="s2d-cup-tag">{ribbonText.slice(0, 8)}</span>
          </div>
          <div className="bk-printer" style={{ flex: '1 1 auto' }}>
            <div className="bk-printer-slot">
              <span>🧾 咖啡厅小票</span>
            </div>
            <div className="bk-paper-slip">
              {receiptLines.map((ln, i) => (
                <div key={i}>{ln}</div>
              ))}
            </div>
          </div>
        </div>
      }
    />
  );
};

/* =========================================================
   CH 04: 甜品外送屋 — 布尔信号灯与 if/elif 分流骑手
   ========================================================= */
export const Ch04DessertDelivery2D: React.FC<ChapterSceneProps> = ({
  episodeId,
  liveRun,
  themeMode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const vars = liveRun?.ok ? liveRun.vars : [];
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];

  const boolVars = vars.filter((v) => v.pyType === 'bool');
  const firstTrue = boolVars.length > 0
    ? boolVars.some((b) => b.value === 'True')
    : !outLines.some((l) => l.includes('False'));

  const resultLabel = !isLive
    ? episodeId === 16
      ? 'True · 满足包邮门槛'
      : episodeId === 18
      ? '单冰袋保鲜通道'
      : '满减免配送费通道'
    : ok
    ? outLines[0] || (firstTrue ? 'True 分支通行' : 'False 分支通行')
    : '⚠️ 条件缩进或冒号出错';

  return (
    <SceneStageShell2D
      chapterId={4}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '红绿灯故障！检查 if/else 末尾有没有英文冒号和 4 空格缩进～'
          : isLive
          ? `判断完成！外送小哥已驶入「${resultLabel.slice(0, 14)}」！`
          : '在左边修改温度、金额或会员状态点运行，看外送车走哪条分支！'
      }
      animKey={animKey}
      onReplay={onReplay}
      tags={vars.slice(0, 4).map((v) => ({ name: v.name, value: v.value, pyType: v.pyType }))}
      upperContent={
        <div className="s2d-signal-board">
          <div className={`s2d-bool-lamp ${firstTrue && ok ? 'is-on-true' : ''}`}>
            <i></i>
            <code>True</code>
          </div>
          <div className={`s2d-bool-lamp ${!firstTrue && ok ? 'is-on-false' : ''}`}>
            <i></i>
            <code>False</code>
          </div>
        </div>
      }
      counterContent={
        <div className="s2d-delivery-track">
          <div className={`s2d-branch-lane ${firstTrue ? 'is-active' : ''}`}>
            <span className="s2d-lane-badge">✅ 命中分支</span>
            <div className="s2d-scooter-run">
              <span className="s2d-scooter">🛵🧁</span>
              <strong>{resultLabel}</strong>
            </div>
          </div>
          {outLines.length > 1 && (
            <div className="s2d-extra-out">
              {outLines.slice(1, 3).map((l, i) => (
                <span key={i}>{l}</span>
              ))}
            </div>
          )}
        </div>
      }
    />
  );
};
