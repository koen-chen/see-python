import React from 'react';
import type { ChapterSceneProps } from './Stage1Scenes2D';
import {
  parsePyListItems,
  SceneStageShell2D,
  splitOutLines,
  stripQuotes,
} from './SceneStageShell2D';

/* =========================================================
   CH 15: 智能快递分拣站 — 推导式、lambda 排序与正则扫描传送带
   ========================================================= */
export const Ch15ParcelHub2D: React.FC<ChapterSceneProps> = ({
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

  const isRegex = /\bre\./.test(ranCode) || (!isLive && episodeId === 75);
  const listVar = [...vars].reverse().find((v) => v.pyType === 'list' || v.pyType === 'set');
  const parcels = listVar
    ? parsePyListItems(listVar.value).slice(0, 6)
    : isRegex
    ? ['"SF-2026"', '"138****8888"', '"2026-04-01"']
    : ['"急件 #1"', '"急件 #2"', '"急件 #3"'];

  return (
    <SceneStageShell2D
      chapterId={15}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '分拣传送带卡住啦！检查推导式语法或正则引号 r"..." 哦～'
          : isLive
          ? isRegex
            ? `正则光门精准抓出 ${parcels.length} 条目标信息！`
            : `嗖嗖嗖！高速传送带一键筛出 ${parcels.length} 件包裹！`
          : '在左边改改推导式筛选条件或正则规则点运行，看传送带秒级分拣！'
      }
      animKey={animKey}
      onReplay={onReplay}
      upperContent={
        outLines.length > 0 ? (
          <div className="bk-marquee">
            <div className="bk-marquee-frame">
              {outLines.slice(0, 3).map((l, i) => (
                <div key={i} className="bk-marquee-line" style={{ fontSize: '12.5px' }}>
                  {l}
                </div>
              ))}
            </div>
          </div>
        ) : undefined
      }
      counterContent={
        <div className="s2d-conveyor">
          <div className="s2d-conveyor-head">
            <span>{isRegex ? '🔍 正则光门提取结果' : '⚡ 推导式 / 排序传送带'}</span>
          </div>
          <div className="s2d-parcel-belt">
            {parcels.map((p, i) => (
              <div
                key={`${i}-${p}`}
                className="s2d-parcel-box"
                style={{ animationDelay: `${i * 85}ms` }}
              >
                <span>📦</span>
                <strong>{stripQuotes(p).slice(0, 14)}</strong>
              </div>
            ))}
          </div>
        </div>
      }
    />
  );
};

/* =========================================================
   CH 16: 通讯信号塔 — HTTP 请求/响应脉冲与状态码指示
   ========================================================= */
export const Ch16SignalTower2D: React.FC<ChapterSceneProps> = ({
  liveRun,
  ranCode,
  themeMode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];

  const statusMatch = `${liveRun?.stdout ?? ''} ${ranCode}`.match(/\b(200|201|400|401|403|404|500|503)\b/);
  const statusCode = statusMatch ? statusMatch[1] : '200';
  const statusKind =
    statusCode.startsWith('2')
      ? 'ok'
      : statusCode.startsWith('4')
      ? 'warn'
      : 'err';
  const isFallback = /缓存|fallback|cache|timeout/i.test(`${liveRun?.stdout ?? ''} ${ranCode}`);

  return (
    <SceneStageShell2D
      chapterId={16}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '信号连接出错啦，看看是不是 JSON 键不存在或未捕获超时！'
          : isLive
          ? isFallback
            ? '📡 网络抖动已触发本地缓存兜底，服务依然在线！'
            : `📡 收到 HTTP ${statusCode} 响应，数据包安全抵达！`
          : '在左边修改请求状态码或 JSON 解析点运行，看信号塔发射数据包！'
      }
      animKey={animKey}
      onReplay={onReplay}
      counterContent={
        <div className="s2d-signal-stage">
          <div className="s2d-radio-row">
            <div className="s2d-node-box">💻 客户端</div>
            <div className="s2d-wave-bridge" aria-hidden="true">
              <span className="s2d-packet-dot" />
            </div>
            <div className="s2d-node-box">📡 API 塔</div>
            <span className={`s2d-http-pill is-${statusKind}`}>HTTP {statusCode}</span>
          </div>
          <div className="s2d-mini-log">
            {(outLines.length > 0
              ? outLines.slice(0, 3)
              : ['{ "status": 200, "city": "晴朗岛城" }']
            ).map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </div>
      }
    />
  );
};

/* =========================================================
   CH 17: 气象观测站 — 实时零基线柱状图与均值观测台
   ========================================================= */
export const Ch17WeatherStation2D: React.FC<ChapterSceneProps> = ({
  liveRun,
  themeMode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const vars = liveRun?.ok ? liveRun.vars : [];
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];

  // Extract numeric series from any list variable or numbers in stdout
  let bars: { label: string; value: number }[] = [];
  const listVar = vars.find((v) => v.pyType === 'list');
  if (listVar) {
    const nums = parsePyListItems(listVar.value)
      .map((x) => Number(x))
      .filter((n) => !Number.isNaN(n));
    if (nums.length > 0) {
      bars = nums.slice(0, 7).map((v, i) => ({ label: `#${i + 1}`, value: v }));
    }
  }
  if (bars.length === 0) {
    bars = [
      { label: '早', value: 18 },
      { label: '午', value: 26 },
      { label: '晚', value: 21 },
      { label: '夜', value: 16 },
    ];
  }

  const maxVal = Math.max(1, ...bars.map((b) => Math.abs(b.value)));
  const avg = bars.reduce((s, b) => s + b.value, 0) / bars.length;

  return (
    <SceneStageShell2D
      chapterId={17}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '观测数据格式有误，检查一下列表里是否混入了文字哦！'
          : isLive
          ? `📊 气象图已从 0 基线实时重绘，均值 ≈ ${avg.toFixed(1)}！`
          : '在左边修改温度或降水列表点运行，看零基线柱状图实时生长！'
      }
      animKey={animKey}
      onReplay={onReplay}
      upperContent={
        outLines.length > 0 ? (
          <div className="bk-marquee">
            <div className="bk-marquee-frame">
              {outLines.slice(0, 2).map((l, i) => (
                <div key={i} className="bk-marquee-line" style={{ fontSize: '13px' }}>
                  {l}
                </div>
              ))}
            </div>
          </div>
        ) : undefined
      }
      counterContent={
        <div className="s2d-chart-box">
          <div className="s2d-chart-bars">
            {bars.map((b, i) => {
              const pct = Math.max(8, Math.round((Math.abs(b.value) / maxVal) * 100));
              return (
                <div key={`${i}-${b.label}`} className="s2d-bar-col">
                  <span className="s2d-bar-val">{b.value}</span>
                  <div className="s2d-bar-track">
                    <div
                      className="s2d-bar-fill"
                      style={{
                        height: `${pct}%`,
                        animationDelay: `${i * 80}ms`,
                      }}
                    />
                  </div>
                  <span className="s2d-bar-lbl">{b.label}</span>
                </div>
              );
            })}
          </div>
          <div className="s2d-chart-foot">零基线 y=0 · 均值 {avg.toFixed(1)}</div>
        </div>
      }
    />
  );
};

/* =========================================================
   CH 18: 科技大厦 — 迷你 AI 助手工具白名单与步数护栏中控台
   ========================================================= */
export const Ch18TechTower2D: React.FC<ChapterSceneProps> = ({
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

  const tools = ['天气查询', '公交时刻', '社区公告'];
  const activeTool =
    /weather|天气/i.test(`${ranCode} ${liveRun?.stdout ?? ''}`)
      ? '天气查询'
      : /bus|公交|路线/i.test(`${ranCode} ${liveRun?.stdout ?? ''}`)
      ? '公交时刻'
      : '社区公告';

  return (
    <SceneStageShell2D
      chapterId={18}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? 'AI 助手工具调用被拦下或字段缺失，检查一下意图字典与白名单！'
          : isLive
          ? `✨ AI 助手已在只读白名单内完成「${activeTool}」并安全回复！`
          : '在左边修改用户提问、意图 JSON 或工具白名单，看 AI 中控台实时调度！'
      }
      animKey={animKey}
      onReplay={onReplay}
      tags={vars.slice(0, 3).map((v) => ({ name: v.name, value: v.value.slice(0, 22), pyType: v.pyType }))}
      counterContent={
        <div className="s2d-ai-hub">
          <div className="s2d-ai-tools">
            {tools.map((t) => (
              <span
                key={t}
                className={`s2d-ai-tool ${t === activeTool ? 'is-active' : ''}`}
              >
                {t === activeTool ? '🟢' : '⚪'} {t}
              </span>
            ))}
          </div>
          <div className="s2d-mini-log">
            {(outLines.length > 0
              ? outLines.slice(0, 3)
              : ['🤖 意图识别完成 → 调用白名单只读工具 → 返回清晰答复']
            ).map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </div>
      }
    />
  );
};
