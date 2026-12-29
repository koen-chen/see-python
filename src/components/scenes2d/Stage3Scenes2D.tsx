import React from 'react';
import type { ChapterSceneProps } from './Stage1Scenes2D';
import {
  SceneStageShell2D,
  splitOutLines,
} from './SceneStageShell2D';

/* =========================================================
   CH 10: 城轨站 — 函数售票机（参数入料 → 加工 → return 出票）
   ========================================================= */
export const Ch10RailStation2D: React.FC<ChapterSceneProps> = ({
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

  const fnMatch = ranCode.match(/def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/);
  const fnName = fnMatch?.[1] ?? 'calc_fare';
  const fnParams = fnMatch?.[2]?.trim() || 'km, base=3';
  const hasReturn = isLive ? /\breturn\b/.test(ranCode) : true;
  const ticketVal = isLive && ok
    ? outLines[outLines.length - 1] ?? (vars[vars.length - 1]?.value || 'None')
    : '¥8.0 城轨票';

  return (
    <SceneStageShell2D
      chapterId={10}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '售票机参数对不上或变量作用域出错啦，检查一下形参与调用！'
          : isLive
          ? hasReturn
            ? `咔哒！函数 ${fnName}() 处理完毕，出票口弹出返回值！`
            : `注意：函数里没有 return，出票口默认送出 None 哦！`
          : '在左边调用或改写函数参数点运行，看城轨售票机出票！'
      }
      animKey={animKey}
      onReplay={onReplay}
      tags={vars.slice(0, 4).map((v) => ({ name: v.name, value: v.value, pyType: v.pyType }))}
      counterContent={
        <div className="s2d-fn-machine">
          <div className="s2d-fn-chute">
            <span>入参</span>
            <code>({fnParams.slice(0, 22)})</code>
          </div>
          <div className="s2d-fn-core">
            <span className="s2d-gear" aria-hidden="true">⚙️</span>
            <code>def {fnName}</code>
          </div>
          <div className={`s2d-fn-ticket ${!hasReturn ? 'is-none' : ''}`}>
            <span>{hasReturn ? '🎫 return 出票' : '👻 None 空票'}</span>
            <strong>{ticketVal.slice(0, 24)}</strong>
          </div>
        </div>
      }
    />
  );
};

/* =========================================================
   CH 11: 创客工坊 — 模块与标准库工具墙
   ========================================================= */
export const Ch11MakerWorkshop2D: React.FC<ChapterSceneProps> = ({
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

  const imports = Array.from(
    ranCode.matchAll(/(?:^|\n)\s*(?:import\s+([A-Za-z_][\w.]*)|from\s+([A-Za-z_][\w.]*)\s+import)/g)
  ).map((m) => m[1] || m[2]);
  const modules = imports.length > 0 ? Array.from(new Set(imports)).slice(0, 4) : ['math', 'random', 'datetime'];

  const iconForMod = (m: string) =>
    m.includes('math')
      ? '📐'
      : m.includes('random')
      ? '🎲'
      : m.includes('date') || m.includes('time')
      ? '⏰'
      : m.includes('os') || m.includes('path')
      ? '📁'
      : '🧰';

  return (
    <SceneStageShell2D
      chapterId={11}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '找不到这个模块或工具名哦，核对一下 import 拼写！'
          : isLive
          ? `已从工具墙取出 ${modules.join(' / ')} 模块并完成组装！`
          : '运行左边的 import 代码，看创客工坊打开对应的标准库工具盒！'
      }
      animKey={animKey}
      onReplay={onReplay}
      upperContent={
        outLines.length > 0 ? (
          <div className="bk-marquee">
            <div className="bk-marquee-frame">
              {outLines.slice(0, 3).map((l, i) => (
                <div key={i} className="bk-marquee-line" style={{ fontSize: '13.5px' }}>
                  {l}
                </div>
              ))}
            </div>
          </div>
        ) : undefined
      }
      counterContent={
        <div className="s2d-toolbox-wall">
          {modules.map((mod, idx) => (
            <div
              key={`${mod}-${idx}`}
              className="s2d-tool-drawer"
              style={{ animationDelay: `${idx * 90}ms` }}
            >
              <span className="s2d-tool-icon">{iconForMod(mod)}</span>
              <code>import {mod}</code>
            </div>
          ))}
          {vars.slice(0, 2).map((v, i) => (
            <div key={v.name} className="s2d-tool-drawer is-val" style={{ animationDelay: `${(modules.length + i) * 90}ms` }}>
              <span>⚡</span>
              <code>{v.name}={v.value.slice(0, 14)}</code>
            </div>
          ))}
        </div>
      }
    />
  );
};

/* =========================================================
   CH 12: 应急维修站 — try / except / finally 电路安全护盾
   ========================================================= */
export const Ch12RepairStation2D: React.FC<ChapterSceneProps> = ({
  episodeId,
  liveRun,
  ranCode,
  themeMode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];

  const hasTry = /\btry\s*:/.test(ranCode);
  const hasFinally = /\bfinally\s*:/.test(ranCode);
  const caughtText = outLines.some((l) => /错|无效|兜底|拦截|捕获|除以|异常|非/.test(l));
  const shieldActive = isLive ? ok && hasTry && caughtText : episodeId >= 57;

  return (
    <SceneStageShell2D
      chapterId={12}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '⚡ 异常未被捕获！程序直接熔断，加上 try / except 护盾试试～'
          : isLive
          ? shieldActive
            ? '🛡️ 安全护盾触发！except 优雅兜底，程序平稳落地！'
            : '✅ 全线绿灯！电路畅通无异常，测试全部通过！'
          : '在左边制造报错或加上 try / except 点运行，看安全护盾怎么拦住崩溃！'
      }
      animKey={animKey}
      onReplay={onReplay}
      upperContent={
        outLines.length > 0 ? (
          <div className="bk-marquee">
            <div className="bk-marquee-frame">
              {outLines.slice(0, 3).map((l, i) => (
                <div key={i} className="bk-marquee-line" style={{ fontSize: '13px' }}>
                  {l}
                </div>
              ))}
            </div>
          </div>
        ) : undefined
      }
      counterContent={
        <div className="s2d-circuit-board">
          <div className={`s2d-circuit-node ${ok ? 'is-ok' : 'is-err'}`}>
            <span>⚡ try</span>
            <small>{ok ? '已执行' : '触发异常'}</small>
          </div>
          <span className="s2d-circuit-arrow">→</span>
          <div className={`s2d-circuit-node ${shieldActive ? 'is-shield' : ''}`}>
            <span>🛡️ except</span>
            <small>{shieldActive ? '成功兜底' : '待命中'}</small>
          </div>
          <span className="s2d-circuit-arrow">→</span>
          <div className={`s2d-circuit-node ${hasFinally || !isLive ? 'is-ok' : ''}`}>
            <span>🔌 finally</span>
            <small>必定收尾</small>
          </div>
        </div>
      }
    />
  );
};

/* =========================================================
   CH 13: 图书馆 — 文件持久化、CSV 表格与 JSON 档案卷宗
   ========================================================= */
export const Ch13Library2D: React.FC<ChapterSceneProps> = ({
  episodeId,
  liveRun,
  ranCode,
  themeMode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];

  const isJson = /json/i.test(ranCode) || (!isLive && episodeId === 64);
  const isCsv = /csv/i.test(ranCode) || (!isLive && episodeId === 63);
  const modeLabel = /['"]a['"]/.test(ranCode)
    ? '模式 a · 追加写入'
    : /['"]w['"]/.test(ranCode)
    ? '模式 w · 覆写存档'
    : '模式 r · 读取馆藏';

  const pages = isLive && ok && outLines.length > 0
    ? outLines.slice(0, 5)
    : isJson
    ? ['{ "馆藏": "Python 入门",', '  "可借": 5 }']
    : isCsv
    ? ['书名, 借阅次数', 'Python图解, 42', '算法故事, 28']
    : ['2026-04-01 借出 3 本', '已安全写入磁盘存档 ✓'];

  return (
    <SceneStageShell2D
      chapterId={13}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '找不到指定文件或路径有误（FileNotFoundError），检查一下文件名！'
          : isLive
          ? `📖 图书馆卷宗已实时同步（${isJson ? 'JSON' : isCsv ? 'CSV' : 'TXT'}）！`
          : '运行左边的读写代码，看图书馆把数据稳稳存进硬壳书册！'
      }
      animKey={animKey}
      onReplay={onReplay}
      counterContent={
        <div className="s2d-library-folio">
          <div className="s2d-folio-head">
            <span>{isJson ? '🗂️ JSON 馆藏档案' : isCsv ? '📊 CSV 借阅表' : '📖 持久化馆藏书'}</span>
            <em>{modeLabel}</em>
          </div>
          <div className="s2d-folio-pages">
            {pages.map((p, i) => (
              <div key={i} className="s2d-folio-line" style={{ animationDelay: `${i * 90}ms` }}>
                {p}
              </div>
            ))}
          </div>
        </div>
      }
    />
  );
};

/* =========================================================
   CH 14: 共享单车驿站 — 类蓝图 class → 停靠单车实例对象
   ========================================================= */
export const Ch14BikeStation2D: React.FC<ChapterSceneProps> = ({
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

  const clsMatch = ranCode.match(/class\s+([A-Za-z_]\w*)/);
  const className = clsMatch?.[1] ?? 'SharedBike';

  const instanceVars = vars.filter(
    (v) => !['int', 'float', 'str', 'bool', 'list', 'dict', 'tuple', 'set', 'NoneType'].includes(v.pyType)
  );

  const bikes = instanceVars.length > 0
    ? instanceVars.slice(0, 3).map((v) => ({
        name: v.name,
        cls: v.pyType,
        detail: v.value,
      }))
    : [
        { name: 'bike_1', cls: className, detail: "{'id': 'A01', 'battery': 92}" },
        { name: 'bike_2', cls: className, detail: "{'id': 'A02', 'battery': 65}" },
      ];

  return (
    <SceneStageShell2D
      chapterId={14}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '类方法里忘了写 self 或属性名拼错啦，检查一下 __init__！'
          : isLive
          ? `蓝图 ${className} 已造出 ${bikes.length} 辆独立单车实例！`
          : '在左边创建单车对象、调用骑行或充电方法，看每辆车状态独立变化！'
      }
      animKey={animKey}
      onReplay={onReplay}
      upperContent={
        <div className="s2d-blueprint-banner">
          <span>📐 蓝图 class {className}</span>
          {outLines[0] && <code>{outLines[outLines.length - 1].slice(0, 28)}</code>}
        </div>
      }
      counterContent={
        <div className="s2d-bike-dock">
          {bikes.map((b, idx) => (
            <div
              key={`${b.name}-${idx}`}
              className="s2d-bike-card"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className="s2d-bike-card__top">
                <span>🚲 {b.name}</span>
                <em>{b.cls}</em>
              </div>
              <code className="s2d-bike-attrs">{b.detail.slice(0, 48)}</code>
            </div>
          ))}
        </div>
      }
    />
  );
};
