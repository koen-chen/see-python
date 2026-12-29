import React from 'react';
import type { ChapterSceneProps } from './Stage1Scenes2D';
import {
  findNumericVar,
  parsePyDictPairs,
  parsePyListItems,
  SceneStageShell2D,
  splitOutLines,
  stripQuotes,
} from './SceneStageShell2D';

/* =========================================================
   CH 05: 城市照明控制塔 — for 循环逐盏点亮路灯大道
   ========================================================= */
export const Ch05LightingTower2D: React.FC<ChapterSceneProps> = ({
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

  // Extract lamp labels from stdout lines or default range sequence
  const lampLabels = isLive && ok && outLines.length > 0
    ? outLines.slice(0, 10)
    : episodeId === 22
    ? ['10号', '11号', '12号', '13号', '14号', '15号']
    : episodeId === 23
    ? ['9', '7', '5', '3']
    : ['灯 0', '灯 1', '灯 2', '灯 3', '灯 4'];

  const totalVar = findNumericVar(vars, ['count', 'total', 'lit', 'sum_val'], null);

  return (
    <SceneStageShell2D
      chapterId={5}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '配电盘跳闸啦！检查 for 循环的冒号和缩进～'
          : isLive
          ? `刷刷刷！共执行 ${outLines.length} 轮循环，整排路灯依次点亮！`
          : '在左边改改 range() 的起止或步长点运行，看路灯逐盏亮起！'
      }
      animKey={animKey}
      onReplay={onReplay}
      tags={vars.slice(0, 4).map((v) => ({ name: v.name, value: v.value, pyType: v.pyType }))}
      upperContent={
        totalVar !== null ? (
          <div className="s2d-counter-pill">
            <span>累加计数器</span>
            <strong>{totalVar}</strong>
          </div>
        ) : undefined
      }
      counterContent={
        <div className="s2d-lamp-boulevard">
          {lampLabels.map((lbl, idx) => (
            <div
              key={`${idx}-${lbl}`}
              className="s2d-streetlamp"
              style={{ animationDelay: `${idx * 130}ms` }}
            >
              <span className="s2d-bulb" />
              <span className="s2d-pole" />
              <code className="s2d-lamp-lbl">{lbl.slice(0, 7)}</code>
            </div>
          ))}
        </div>
      }
    />
  );
};

/* =========================================================
   CH 06: 长途汽车站 — while 循环发车、break 闸机与 continue 跳过
   ========================================================= */
export const Ch06BusStation2D: React.FC<ChapterSceneProps> = ({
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

  const hasBreak = isLive ? /\bbreak\b/.test(ranCode) : episodeId === 28;
  const hasContinue = isLive ? /\bcontinue\b/.test(ranCode) : episodeId === 29;
  const rounds = isLive && ok
    ? Math.min(8, Math.max(1, outLines.length))
    : episodeId === 26
    ? 3
    : 4;

  return (
    <SceneStageShell2D
      chapterId={6}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '循环卡住啦！检查 while 条件是不是忘了更新计数器～'
          : isLive
          ? `发车调度完成，共跑了 ${outLines.length} 步！`
          : '修改 while 条件、break 或 continue 点运行，看大巴进站调度！'
      }
      animKey={animKey}
      onReplay={onReplay}
      tags={vars.slice(0, 4).map((v) => ({ name: v.name, value: v.value, pyType: v.pyType }))}
      upperContent={
        (hasBreak || hasContinue) && (
          <div className="s2d-flow-badges">
            {hasBreak && <span className="s2d-badge-break">🛑 break 急停闸机已就绪</span>}
            {hasContinue && <span className="s2d-badge-cont">⤴️ continue 跳过本轮</span>}
          </div>
        )
      }
      counterContent={
        <div className="s2d-bus-platform">
          <div className="s2d-bus-vehicle">
            <span className="s2d-bus-emoji">🚌</span>
            <div className="s2d-bus-seats">
              {Array.from({ length: rounds }).map((_, i) => (
                <span
                  key={i}
                  className="s2d-seat-dot"
                  style={{ animationDelay: `${i * 110}ms` }}
                  title={outLines[i] || `第 ${i + 1} 轮`}
                >
                  {i + 1}
                </span>
              ))}
              {hasBreak && <span className="s2d-seat-stop">✋</span>}
            </div>
          </div>
          {outLines.length > 0 && (
            <div className="s2d-mini-log">
              {outLines.slice(-3).map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>
          )}
        </div>
      }
    />
  );
};

/* =========================================================
   CH 07: 公交候车亭 — 列表 list 候车排座槽位
   ========================================================= */
export const Ch07BusShelter2D: React.FC<ChapterSceneProps> = ({
  liveRun,
  themeMode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const vars = liveRun?.ok ? liveRun.vars : [];
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];

  const listVars = vars.filter((v) => v.pyType === 'list').slice(0, 2);
  const displayLists = listVars.length > 0
    ? listVars.map((lv) => ({
        name: lv.name,
        items: parsePyListItems(lv.value).slice(0, 8),
      }))
    : [
        {
          name: 'queue',
          items: ['"小美"', '"阿杰"', '"大叔"', '"学生"'],
        },
      ];

  return (
    <SceneStageShell2D
      chapterId={7}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '候车队列越界啦！列表下标从 0 开始，最大是 len - 1 哦～'
          : isLive
          ? `候车排座已实时更新，当前共有 ${displayLists[0].items.length} 位排队！`
          : '在左边试试 append / pop / sort / copy 点运行，看候车位实时变动！'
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
        <div className="s2d-list-benches">
          {displayLists.map((lst) => (
            <div key={lst.name} className="s2d-list-row">
              <div className="s2d-list-head">
                <code>{lst.name}</code>
                <span>len = {lst.items.length}</span>
              </div>
              <div className="s2d-list-slots">
                {lst.items.length === 0 ? (
                  <span className="s2d-empty-slot">[ ] 空列表</span>
                ) : (
                  lst.items.map((it, idx) => (
                    <div
                      key={`${idx}-${it}`}
                      className="s2d-slot-card"
                      style={{ animationDelay: `${idx * 75}ms` }}
                    >
                      <span className="s2d-slot-idx">[{idx}]</span>
                      <strong>{stripQuotes(it)}</strong>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      }
    />
  );
};

/* =========================================================
   CH 08: 萌宠驿站 — 字典 dict 猫咪档案柜（键 -> 值）
   ========================================================= */
export const Ch08PetStation2D: React.FC<ChapterSceneProps> = ({
  liveRun,
  themeMode,
  animKey,
  onReplay,
}) => {
  const isLive = Boolean(liveRun);
  const ok = liveRun?.ok ?? true;
  const vars = liveRun?.ok ? liveRun.vars : [];
  const outLines = liveRun?.ok ? splitOutLines(liveRun.stdout) : [];

  const dictVar = vars.find((v) => v.pyType === 'dict');
  const pairs = dictVar
    ? parsePyDictPairs(dictVar.value).slice(0, 6)
    : [
        { key: '名字', val: "'布丁'" },
        { key: '年龄', val: '2' },
        { key: '品种', val: "'英短'" },
      ];

  return (
    <SceneStageShell2D
      chapterId={8}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '喵？找不到这个键 KeyError！试试用 .get() 安全查找吧～'
          : isLive
          ? `喵～ 猫咪档案柜已实时同步 ${pairs.length} 组键值对！`
          : '在左边增删改查猫咪字典点运行，看右侧档案抽屉实时刷新！'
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
        <div className="s2d-pet-cabinet">
          <div className="s2d-pet-head">
            <span>🐱 {dictVar ? dictVar.name : 'cat'} 档案抽屉</span>
            <span>{pairs.length} 项</span>
          </div>
          <div className="s2d-kv-grid">
            {pairs.map((p, idx) => (
              <div
                key={`${p.key}-${idx}`}
                className="s2d-kv-drawer"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <span className="s2d-kv-key">🔑 {p.key}</span>
                <strong className="s2d-kv-val">{stripQuotes(p.val)}</strong>
              </div>
            ))}
          </div>
        </div>
      }
    />
  );
};

/* =========================================================
   CH 09: 星光小影院 — 元组锁定座位 & 集合去重星云
   ========================================================= */
export const Ch09Cinema2D: React.FC<ChapterSceneProps> = ({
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

  const setVars = vars.filter((v) => v.pyType === 'set');
  const tupleVars = vars.filter((v) => v.pyType === 'tuple');
  const showSetMode = setVars.length > 0 || (!isLive && episodeId >= 43);

  const setItems = setVars.length > 0
    ? parsePyListItems(setVars[setVars.length - 1].value).slice(0, 8)
    : ['"科幻"', '"动画"', '"悬疑"', '"喜剧"'];

  const tupleItems = tupleVars.length > 0
    ? parsePyListItems(tupleVars[0].value).slice(0, 5)
    : ['3 排', '5 座'];

  return (
    <SceneStageShell2D
      chapterId={9}
      themeMode={themeMode}
      isLive={isLive}
      mood={!ok ? 'oops' : isLive ? 'happy' : 'idle'}
      bubble={
        !ok
          ? '元组座位已锁定不可修改哦（TypeError）！'
          : isLive
          ? showSetMode
            ? '去重完毕！星光片单集合只保留独一无二的元素！'
            : '影院座位坐标已锁定，解包配对清晰就位！'
          : '在左边运行元组解包或集合交并差，看影院银幕实时呈现！'
      }
      animKey={animKey}
      onReplay={onReplay}
      tags={vars.slice(0, 4).map((v) => ({ name: v.name, value: v.value, pyType: v.pyType }))}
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
        showSetMode ? (
          <div className="s2d-set-pool">
            <div className="s2d-pet-head">
              <span>✨ 集合去重气泡（唯一元素）</span>
              <span>{setItems.length} 个</span>
            </div>
            <div className="s2d-bubbles-wrap">
              {setItems.map((it, idx) => (
                <span
                  key={`${idx}-${it}`}
                  className="s2d-set-bubble"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  {stripQuotes(it)}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="s2d-cinema-seats">
            <div className="s2d-pet-head">
              <span>🔒 锁定元组座位（不可改）</span>
            </div>
            <div className="s2d-seat-cards">
              {tupleItems.map((it, idx) => (
                <div
                  key={`${idx}-${it}`}
                  className="s2d-locked-seat"
                  style={{ animationDelay: `${idx * 90}ms` }}
                >
                  <span>💺</span>
                  <strong>{stripQuotes(it)}</strong>
                </div>
              ))}
            </div>
          </div>
        )
      }
    />
  );
};
