import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Play,
  RotateCcw,
  ScanLine,
  Sparkles,
  StickyNote,
  Tag,
  XCircle,
} from 'lucide-react';
import type { PyRunResult, PyVarSnapshot } from '../lib/pyodideRunner';
import type { WorldThemeMode } from '../lib/threeHelpers';
import { highlightPythonLine } from '../lib/pythonHighlight';

export interface Ch01BakeryLab2DProps {
  episodeId: number; // 1..5
  guideStepIdx: number;
  liveRun: PyRunResult | null;
  ranCode: string;
  themeMode: WorldThemeMode;
  onClearLiveRun: () => void;
}

/* =========================================================
   Tactile Illustrated Bakery SVG Sprites
   ========================================================= */
const PineappleBunSvg: React.FC<{ faded?: boolean; isNew?: boolean }> = ({
  faded,
  isNew,
}) => (
  <svg
    viewBox="0 0 64 52"
    className={`b2d-bun-svg ${faded ? 'is-faded' : ''} ${isNew ? 'is-new' : ''}`}
    aria-hidden="true"
  >
    <ellipse cx="32" cy="45" rx="24" ry="5" fill="rgb(112 66 20 / 0.18)" />
    <path
      d="M8 34 C8 14, 18 7, 32 7 C46 7, 56 14, 56 34 C56 41, 48 44, 32 44 C16 44, 8 41, 8 34 Z"
      fill="#F4B254"
      stroke="#B46218"
      strokeWidth="2"
    />
    <path
      d="M12 27 C13 13, 21 8, 32 8 C43 8, 51 13, 52 27 C46 31, 18 31, 12 27 Z"
      fill="#FDE09E"
      stroke="#C97724"
      strokeWidth="1.5"
    />
    {/* Iconic golden pineapple-bun diamond crust */}
    <path
      d="M21 12 L34 28 M31 10 L44 26 M42 12 L27 28 M32 10 L18 26"
      stroke="#C97724"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.7"
    />
    <ellipse cx="25" cy="15" rx="4" ry="2" fill="#FFF7DF" opacity="0.75" />
  </svg>
);

const CroissantSvg: React.FC<{ faded?: boolean; isNew?: boolean }> = ({
  faded,
  isNew,
}) => (
  <svg
    viewBox="0 0 64 52"
    className={`b2d-bun-svg ${faded ? 'is-faded' : ''} ${isNew ? 'is-new' : ''}`}
    aria-hidden="true"
  >
    <ellipse cx="32" cy="44" rx="23" ry="5" fill="rgb(112 66 20 / 0.18)" />
    <path
      d="M9 36 C10 22, 18 11, 32 11 C46 11, 54 22, 55 36 C50 40, 44 37, 41 33 C37 36, 27 36, 23 33 C20 37, 14 40, 9 36 Z"
      fill="#E99A3B"
      stroke="#9F5312"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M22 14 C25 22, 25 28, 23 33 M42 14 C39 22, 39 28, 41 33 M32 11 C31 20, 31 28, 32 34"
      stroke="#A85B16"
      strokeWidth="1.8"
      strokeLinecap="round"
      fill="none"
    />
    <ellipse cx="32" cy="17" rx="6" ry="2.2" fill="#FFE6B0" opacity="0.7" />
  </svg>
);

const BakeryTray2D: React.FC<{
  count: number;
  soldGhost?: number;
  addedHighlight?: number;
  itemName?: string;
  caption?: string;
}> = ({ count, soldGhost = 0, addedHighlight = 0, itemName = '菠萝包', caption }) => {
  const safeCount = Math.max(0, Math.min(10, Math.round(count)));
  const isCroissant = itemName.includes('可颂') || itemName.includes('牛角');
  const BunIcon = isCroissant ? CroissantSvg : PineappleBunSvg;
  const slots = Math.max(safeCount + soldGhost, 6);
  const displaySlots = Math.min(slots, 10);

  return (
    <div className="b2d-tray-card">
      <div className="b2d-tray-head">
        <span className="b2d-tray-title">柜台实木托盘 · {itemName}</span>
        <span className={`b2d-tray-count ${safeCount === 0 ? 'is-empty' : ''}`}>
          {safeCount === 0 ? '已售罄（0 个）' : `当前 ${safeCount} 个`}
        </span>
      </div>
      <div className="b2d-tray-wood">
        {safeCount === 0 && soldGhost === 0 ? (
          <div className="b2d-tray-empty-note">托盘空空如也 · 剩 0 个</div>
        ) : (
          <div className="b2d-tray-grid">
            {Array.from({ length: displaySlots }).map((_, i) => {
              if (i < safeCount) {
                const isAdded = addedHighlight > 0 && i >= safeCount - addedHighlight;
                return (
                  <div key={i} className="b2d-tray-slot">
                    <BunIcon isNew={isAdded} />
                    {isAdded && <span className="b2d-slot-badge is-add">+补</span>}
                  </div>
                );
              }
              if (i < safeCount + soldGhost) {
                return (
                  <div key={i} className="b2d-tray-slot">
                    <BunIcon faded />
                    <span className="b2d-slot-badge is-sold">已售</span>
                  </div>
                );
              }
              return <div key={i} className="b2d-tray-slot is-blank" />;
            })}
          </div>
        )}
      </div>
      {caption && <div className="b2d-tray-caption">{caption}</div>}
    </div>
  );
};

/* Type-shaped visual badge so str / int / float / bool look unmistakably different! */
const DataValueCard: React.FC<{
  value: string;
  pyType: string;
  label?: string;
  dimmed?: boolean;
  active?: boolean;
  onClick?: () => void;
}> = ({ value, pyType, label, dimmed, active, onClick }) => {
  const kind =
    pyType === 'str'
      ? 'str'
      : pyType === 'float'
      ? 'float'
      : pyType === 'bool'
      ? 'bool'
      : 'int';
  const kindMeta: Record<string, { badge: string; hint: string }> = {
    str: { badge: 'str · 文字牌', hint: '穿引号外套' },
    int: { badge: 'int · 整数块', hint: '直接算数' },
    float: { badge: 'float · 电子秤', hint: '带小数点' },
    bool: { badge: 'bool · 真假灯', hint: 'True / False' },
  };
  const meta = kindMeta[kind];

  return (
    <button
      type="button"
      className={`b2d-val-card b2d-val-card--${kind} ${dimmed ? 'is-dimmed' : ''} ${
        active ? 'is-active' : ''
      }`}
      onClick={onClick}
    >
      <div className="b2d-val-card__top">
        <span className="b2d-val-type">{meta.badge}</span>
        {label && <span className="b2d-val-label">{label}</span>}
      </div>
      <div className="b2d-val-card__body">
        {kind === 'str' && <span className="b2d-quote-hook" aria-hidden="true">❝</span>}
        <code className="b2d-val-code">{value}</code>
        {kind === 'str' && <span className="b2d-quote-hook" aria-hidden="true">❞</span>}
        {kind === 'float' && (
          <span className="b2d-scale-dial" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
        )}
      </div>
      <div className="b2d-val-card__hint">{meta.hint}</div>
    </button>
  );
};

/* =========================================================
   EPISODE 001: print() & # Comments
   ========================================================= */
interface Ep001Demo {
  id: string;
  label: string;
  lines: { text: string; kind: 'print' | 'comment' | 'inline-comment'; output?: string; note: string }[];
  takeaway: string;
}

const EP001_DEMOS: Ep001Demo[] = [
  {
    id: 'basic',
    label: '1. 逐行打印',
    lines: [
      {
        text: 'print("欢迎光临面包店！")',
        kind: 'print',
        output: '欢迎光临面包店！',
        note: '第 1 行：带英文引号的是文字，print() 把它送上电子欢迎屏。',
      },
      {
        text: 'print(7)',
        kind: 'print',
        output: '7',
        note: '第 2 行：从上往下接着执行，数字 7 不用引号也能直接打印。',
      },
    ],
    takeaway: 'Python 像看书一样从上往下逐行执行；每执行一次 print()，屏幕就亮出一行。',
  },
  {
    id: 'comma',
    label: '2. 逗号拼多项',
    lines: [
      {
        text: 'print("今日招牌：", "菠萝包", 10, "元")',
        kind: 'print',
        output: '今日招牌： 菠萝包 10 元',
        note: '英文逗号 , 把 4 样内容排在同一行，Python 自动在每项之间补 1 个空格。',
      },
      {
        text: 'print("买 2 个一共：", 10 + 10, "元")',
        kind: 'print',
        output: '买 2 个一共： 20 元',
        note: '括号里的 10 + 10 会先算出 20，再把结果拼到屏幕上！',
      },
    ],
    takeaway: 'print() 括号里用英文逗号分隔多项时，自动留空格；算式会先算出结果再显示。',
  },
  {
    id: 'comment',
    label: '3. 注释 # 跳过',
    lines: [
      {
        text: '# 这是面包店的开店提示，电脑会自动忽略',
        kind: 'comment',
        note: '整行以 # 开头 → 便签注释！Python 直接跳过，欢迎屏完全不亮字。',
      },
      {
        text: 'print("菠萝包刚刚出炉！")  # 也可以跟在行尾',
        kind: 'inline-comment',
        output: '菠萝包刚刚出炉！',
        note: '前半句正常执行并输出；# 后面的行尾备注同样被自动忽略。',
      },
    ],
    takeaway: '# 后面的文字只给人看，电脑运行时一律跳过——写错排查时也常用 # 临时注释掉某一行。',
  },
];

const Ep001PrintLab: React.FC<{
  guideStepIdx: number;
  liveRun: PyRunResult | null;
  ranCode: string;
  onClearLiveRun: () => void;
}> = ({ guideStepIdx, liveRun, ranCode, onClearLiveRun }) => {
  const [demoIdx, setDemoIdx] = useState(0);
  const [cursor, setCursor] = useState(1);

  useEffect(() => {
    if (guideStepIdx >= 1 && guideStepIdx <= 3) {
      setDemoIdx(guideStepIdx - 1);
      setCursor(EP001_DEMOS[guideStepIdx - 1].lines.length - 1);
    }
  }, [guideStepIdx]);

  const demo = EP001_DEMOS[demoIdx];
  const isLive = Boolean(liveRun?.ok && ranCode.trim().length > 0);

  const liveLines = useMemo(() => {
    if (!isLive) return [];
    const executedSet = new Set((liveRun?.trace ?? []).map((t) => t.line));
    return ranCode.split('\n').map((raw, idx) => {
      const t = raw.trim();
      const lineNo = idx + 1;
      const isPureComment = t.startsWith('#');
      const hasInlineComment = !isPureComment && /#/.test(t);
      const isBlank = t.length === 0;
      const didRun = executedSet.size > 0 ? executedSet.has(lineNo) : !isPureComment && !isBlank;
      return { lineNo, raw, isPureComment, hasInlineComment, isBlank, didRun };
    });
  }, [isLive, ranCode, liveRun]);

  const screenLines = isLive
    ? (liveRun?.stdout ?? '').replace(/\n$/, '').split('\n').filter((l) => l !== '')
    : demo.lines
        .slice(0, cursor + 1)
        .map((l) => l.output)
        .filter((x): x is string => Boolean(x));

  const activeDemoLine = demo.lines[Math.min(cursor, demo.lines.length - 1)];

  return (
    <div className="b2d-lab-body">
      {/* Mode bar */}
      <div className="b2d-toolbar">
        {isLive ? (
          <div className="b2d-live-pill">
            <span className="b2d-live-dot" />
            正在实时映射你刚才运行的代码
            <button type="button" className="b2d-link-btn" onClick={onClearLiveRun}>
              切回分步演示
            </button>
          </div>
        ) : (
          <div className="b2d-tab-row" role="tablist" aria-label="选择 001 演示场景">
            {EP001_DEMOS.map((d, i) => (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={i === demoIdx}
                className={`b2d-tab ${i === demoIdx ? 'is-active' : ''}`}
                onClick={() => {
                  setDemoIdx(i);
                  setCursor(0);
                }}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bakery LED Marquee Screen */}
      <div className="b2d-led-board">
        <div className="b2d-led-board__head">
          <span className="b2d-led-lights" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>面包店门口 · 电子欢迎屏（stdout 输出）</span>
          <span className="b2d-led-count">{screenLines.length} 行输出</span>
        </div>
        <div className="b2d-led-board__screen">
          {screenLines.length === 0 ? (
            <div className="b2d-led-empty">（屏幕待机中：本行是 # 注释，没有打印任何文字）</div>
          ) : (
            screenLines.map((line, i) => (
              <div key={`${i}-${line}`} className="b2d-led-line">
                <span className="b2d-led-ln">{i + 1}</span>
                <span className="b2d-led-text">{line}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Code Scanner */}
      <div className="b2d-scanner-card">
        <div className="b2d-scanner-head">
          <span>Python 逐行执行扫描器（从上往下）</span>
          {!isLive && (
            <div className="b2d-stepper">
              <button
                type="button"
                disabled={cursor <= 0}
                onClick={() => setCursor((c) => Math.max(0, c - 1))}
                aria-label="上一行"
              >
                <ChevronLeft size={14} />
              </button>
              <span>
                第 {cursor + 1}/{demo.lines.length} 行
              </span>
              <button
                type="button"
                disabled={cursor >= demo.lines.length - 1}
                onClick={() => setCursor((c) => Math.min(demo.lines.length - 1, c + 1))}
                aria-label="下一行"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="b2d-scanner-lines">
          {isLive
            ? liveLines.map((ln) => (
                <div
                  key={ln.lineNo}
                  className={`b2d-scan-row ${
                    ln.isPureComment
                      ? 'is-comment'
                      : ln.didRun
                      ? 'is-executed'
                      : 'is-idle'
                  }`}
                >
                  <span className="b2d-scan-ln">{ln.lineNo}</span>
                  <code className="b2d-scan-code">{highlightPythonLine(ln.raw)}</code>
                  {ln.isPureComment ? (
                    <span className="b2d-scan-tag is-skip">
                      <StickyNote size={11} /> 注释跳过
                    </span>
                  ) : ln.isBlank ? null : (
                    <span className="b2d-scan-tag is-run">
                      <Play size={10} /> 已执行
                    </span>
                  )}
                </div>
              ))
            : demo.lines.map((ln, idx) => {
                const isCur = idx === cursor;
                const isDone = idx <= cursor;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`b2d-scan-row ${
                      ln.kind === 'comment'
                        ? 'is-comment'
                        : isDone
                        ? 'is-executed'
                        : 'is-idle'
                    } ${isCur ? 'is-current' : ''}`}
                    onClick={() => setCursor(idx)}
                  >
                    <span className="b2d-scan-ln">{idx + 1}</span>
                    <code className="b2d-scan-code">{highlightPythonLine(ln.text)}</code>
                    {ln.kind === 'comment' ? (
                      <span className="b2d-scan-tag is-skip">
                        <StickyNote size={11} /> 跳过
                      </span>
                    ) : isDone ? (
                      <span className="b2d-scan-tag is-run">
                        <ArrowRight size={11} /> 上屏
                      </span>
                    ) : (
                      <span className="b2d-scan-tag is-wait">待执行</span>
                    )}
                  </button>
                );
              })}
        </div>

        <div className="b2d-explain-bar">
          <Sparkles size={14} aria-hidden="true" />
          <span>
            {isLive
              ? `左侧代码共输出 ${screenLines.length} 行，所有 # 开头的便签注释都被 Python 自动跳过了！`
              : activeDemoLine.note}
          </span>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   EPISODE 002: int / float / str & type()
   ========================================================= */
interface TypeSpecimen {
  id: string;
  code: string;
  pyType: 'str' | 'int' | 'float' | 'bool';
  label: string;
  why: string;
}

const DEFAULT_SPECIMENS: TypeSpecimen[] = [
  {
    id: 'bun-name',
    code: '"菠萝包"',
    pyType: 'str',
    label: '商品名称',
    why: '套着一对英文双引号 → 电脑把它当成文字（str），用来展示给顾客看。',
  },
  {
    id: 'bun-count',
    code: '6',
    pyType: 'int',
    label: '托盘个数',
    why: '不带引号、也没有小数点 → 整数（int），可以直接拿来做加减乘除。',
  },
  {
    id: 'bun-weight',
    code: '85.5',
    pyType: 'float',
    label: '电子秤克重',
    why: '带有小数点 → 浮点数（float）。哪怕写成 10.0，只要有小数点也是 float！',
  },
  {
    id: 'str-six',
    code: '"6"',
    pyType: 'str',
    label: '带引号的 6',
    why: '别被外形骗了！套上引号的 "6" 是一张写着数字的文字牌（str），不能直接和数字相加。',
  },
];

function extractLiveTypeSpecimens(code: string, stdout: string): TypeSpecimen[] {
  const calls = Array.from(code.matchAll(/type\(\s*([^)\n]+?)\s*\)/g)).map((m) =>
    m[1].trim()
  );
  const outLines = stdout
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith("<class '"));
  if (calls.length === 0 || outLines.length === 0) return [];

  return calls.slice(0, 6).map((expr, i) => {
    const out = outLines[i] ?? '';
    const m = out.match(/<class '(\w+)'>/);
    const rawType = m?.[1] ?? 'str';
    const pyType: TypeSpecimen['pyType'] =
      rawType === 'int' || rawType === 'float' || rawType === 'bool' ? rawType : 'str';
    const whyMap: Record<TypeSpecimen['pyType'], string> = {
      str: `你传入的 ${expr} 带有引号，Python 的 type() 鉴定为文字字符串 str。`,
      int: `你传入的 ${expr} 是不带小数点的纯数字，鉴定为整数 int。`,
      float: `你传入的 ${expr} 包含小数点，鉴定为浮点数 float。`,
      bool: `你传入的 ${expr} 表达真/假，鉴定为布尔值 bool。`,
    };
    return {
      id: `live-${i}-${expr}`,
      code: expr,
      pyType,
      label: `第 ${i + 1} 项`,
      why: whyMap[pyType],
    };
  });
}

const Ep002TypeLab: React.FC<{
  liveRun: PyRunResult | null;
  ranCode: string;
  onClearLiveRun: () => void;
}> = ({ liveRun, ranCode, onClearLiveRun }) => {
  const [tab, setTab] = useState<'scanner' | 'compare'>('scanner');
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_SPECIMENS[0].id);

  const liveSpecimens = useMemo(() => {
    if (!liveRun?.ok) return [];
    return extractLiveTypeSpecimens(ranCode, liveRun.stdout);
  }, [liveRun, ranCode]);

  const isLive = liveSpecimens.length > 0;
  const specimens = isLive ? liveSpecimens : DEFAULT_SPECIMENS;

  useEffect(() => {
    if (specimens.length > 0 && !specimens.some((s) => s.id === selectedId)) {
      setSelectedId(specimens[0].id);
    }
  }, [specimens, selectedId]);

  const active = specimens.find((s) => s.id === selectedId) ?? specimens[0];

  return (
    <div className="b2d-lab-body">
      <div className="b2d-toolbar">
        {isLive ? (
          <div className="b2d-live-pill">
            <span className="b2d-live-dot" />
            已同步你刚才运行的 {liveSpecimens.length} 项 type() 鉴定
            <button type="button" className="b2d-link-btn" onClick={onClearLiveRun}>
              切回默认样本
            </button>
          </div>
        ) : (
          <div className="b2d-tab-row" role="tablist" aria-label="切换 002 演示">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'scanner'}
              className={`b2d-tab ${tab === 'scanner' ? 'is-active' : ''}`}
              onClick={() => setTab('scanner')}
            >
              1. type() 分拣扫描仪
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'compare'}
              className={`b2d-tab ${tab === 'compare' ? 'is-active' : ''}`}
              onClick={() => setTab('compare')}
            >
              2. "10" vs 10 踩坑对比
            </button>
          </div>
        )}
      </div>

      {!isLive && tab === 'compare' ? (
        <div className="b2d-compare-stack">
          <div className="b2d-compare-box is-ok">
            <div className="b2d-compare-box__head">
              <CheckCircle2 size={15} />
              <span>两边都是数字 int → 可以直接相加</span>
            </div>
            <div className="b2d-compare-visual">
              <span className="b2d-chip-int">10 (int)</span>
              <strong>+</strong>
              <span className="b2d-chip-int">6 (int)</span>
              <strong>=</strong>
              <span className="b2d-chip-result is-ok">16</span>
            </div>
          </div>

          <div className="b2d-compare-box is-err">
            <div className="b2d-compare-box__head">
              <XCircle size={15} />
              <span>文字牌 str + 整数 int → 触发 TypeError！</span>
            </div>
            <div className="b2d-compare-visual">
              <span className="b2d-chip-str">"10" (str)</span>
              <strong>+</strong>
              <span className="b2d-chip-int">6 (int)</span>
              <strong>=</strong>
              <span className="b2d-chip-result is-err">TypeError 报错</span>
            </div>
            <p className="b2d-compare-note">
              电脑困惑：你到底想做算术得到 16，还是想把字拼成 "106"？所以直接拦住你！
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="b2d-section-hint">点击任意面包店样本，看 `type()` 扫描仪如何辨认它：</div>
          <div className="b2d-specimen-grid">
            {specimens.map((sp) => (
              <DataValueCard
                key={sp.id}
                value={sp.code}
                pyType={sp.pyType}
                label={sp.label}
                active={active?.id === sp.id}
                onClick={() => setSelectedId(sp.id)}
              />
            ))}
          </div>

          {active && (
            <div className="b2d-type-readout">
              <div className="b2d-type-readout__head">
                <ScanLine size={15} />
                <span>type() 扫描结果</span>
                <code className="b2d-type-call">type({active.code})</code>
              </div>
              <div className="b2d-type-result-row">
                <span className="b2d-type-arrow">输出</span>
                <code className={`b2d-class-pill is-${active.pyType}`}>
                  {`<class '${active.pyType}'>`}
                </code>
              </div>
              <p className="b2d-type-why">{active.why}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

/* =========================================================
   EPISODE 003: Variables & Naming Rules
   ========================================================= */
const NAMING_SAMPLES = [
  { name: 'price', ok: true, rule: '简短直白的全小写英文词，最推荐！' },
  { name: 'my_price', ok: true, rule: '多词用全小写 + 下划线连接，规范易读' },
  { name: '1price', ok: false, rule: '不能以数字开头 → 报 SyntaxError' },
  { name: 'my-price', ok: false, rule: '不能含减号 -（会被当成减法）→ SyntaxError' },
  { name: 'my price', ok: false, rule: '变量名中间不能有空格 → SyntaxError' },
  { name: 'for', ok: false, rule: 'for / if / class 是 Python 保留关键字，不能用作变量名' },
];

const Ep003VariableLab: React.FC<{
  guideStepIdx: number;
  liveRun: PyRunResult | null;
  onClearLiveRun: () => void;
}> = ({ guideStepIdx, liveRun, onClearLiveRun }) => {
  const [tab, setTab] = useState<'binding' | 'naming'>('binding');
  const [demoPrice, setDemoPrice] = useState<10 | 8>(10);
  const [pickedRule, setPickedRule] = useState(0);

  useEffect(() => {
    if (guideStepIdx === 3) setTab('naming');
    else if (guideStepIdx === 1 || guideStepIdx === 2) setTab('binding');
  }, [guideStepIdx]);

  const isLive = Boolean(liveRun?.ok && liveRun.vars.length > 0);

  const bindings: PyVarSnapshot[] = isLive
    ? liveRun!.vars.slice(0, 5)
    : [
        { name: 'name', value: "'菠萝包'", pyType: 'str' },
        { name: 'price', value: String(demoPrice), pyType: 'int', numericValue: demoPrice },
        { name: 'stock', value: '6', pyType: 'int', numericValue: 6 },
      ];

  const liveStdoutLines = isLive
    ? (liveRun?.stdout ?? '').trim().split('\n').filter(Boolean)
    : [];

  return (
    <div className="b2d-lab-body">
      <div className="b2d-toolbar">
        {isLive ? (
          <div className="b2d-live-pill">
            <span className="b2d-live-dot" />
            已实时绑定你创建的 {bindings.length} 个变量名牌
            <button type="button" className="b2d-link-btn" onClick={onClearLiveRun}>
              切回教材演示
            </button>
          </div>
        ) : (
          <div className="b2d-tab-row" role="tablist" aria-label="切换 003 演示">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'binding'}
              className={`b2d-tab ${tab === 'binding' ? 'is-active' : ''}`}
              onClick={() => setTab('binding')}
            >
              1. 电子名牌绑定墙
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'naming'}
              className={`b2d-tab ${tab === 'naming' ? 'is-active' : ''}`}
              onClick={() => setTab('naming')}
            >
              2. 命名 4 规矩安检门
            </button>
          </div>
        )}
      </div>

      {!isLive && tab === 'naming' ? (
        <div className="b2d-naming-lab">
          <div className="b2d-section-hint">点击任意变量名，通过 Python 命名安检门：</div>
          <div className="b2d-naming-grid">
            {NAMING_SAMPLES.map((s, idx) => (
              <button
                key={s.name}
                type="button"
                className={`b2d-name-chip ${s.ok ? 'is-ok' : 'is-bad'} ${
                  pickedRule === idx ? 'is-selected' : ''
                }`}
                onClick={() => setPickedRule(idx)}
              >
                <code>{s.name}</code>
                <span>{s.ok ? '✅ 合法' : '❌ 非法'}</span>
              </button>
            ))}
          </div>
          <div
            className={`b2d-gate-verdict ${
              NAMING_SAMPLES[pickedRule].ok ? 'is-ok' : 'is-bad'
            }`}
          >
            {NAMING_SAMPLES[pickedRule].ok ? (
              <CheckCircle2 size={16} />
            ) : (
              <XCircle size={16} />
            )}
            <div>
              <strong>
                <code>{NAMING_SAMPLES[pickedRule].name}</code>{' '}
                {NAMING_SAMPLES[pickedRule].ok ? '通过安检！' : '被语法拦下！'}
              </strong>
              <p>{NAMING_SAMPLES[pickedRule].rule}</p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {!isLive && (
            <div className="b2d-action-strip">
              <span>试试下午打折（只改源头 <code>price</code>）：</span>
              <button
                type="button"
                className={`b2d-mini-pill ${demoPrice === 10 ? 'is-active' : ''}`}
                onClick={() => setDemoPrice(10)}
              >
                原价 10 元
              </button>
              <button
                type="button"
                className={`b2d-mini-pill ${demoPrice === 8 ? 'is-active' : ''}`}
                onClick={() => setDemoPrice(8)}
              >
                特惠 8 元
              </button>
            </div>
          )}

          {/* Two-column Nameplate -> Arrow -> Typed Value Binding Wall */}
          <div className="b2d-binding-wall">
            <div className="b2d-binding-cols-head">
              <span>左侧 · 电子名牌（变量名）</span>
              <span>右侧 · 内存里的真实值</span>
            </div>
            {bindings.map((v) => (
              <div key={v.name} className="b2d-binding-row">
                <div className="b2d-nameplate">
                  <Tag size={13} aria-hidden="true" />
                  <code>{v.name}</code>
                </div>
                <div className="b2d-wire" aria-hidden="true">
                  <span className="b2d-wire-eq">=</span>
                  <svg viewBox="0 0 68 18" className="b2d-wire-svg">
                    <line x1="2" y1="9" x2="58" y2="9" stroke="#10b981" strokeWidth="2.5" strokeDasharray="5 3" />
                    <polygon points="56,4 66,9 56,14" fill="#10b981" />
                  </svg>
                </div>
                <div className={`b2d-mem-box is-${v.pyType}`}>
                  <code>{v.value}</code>
                  <span>{v.pyType}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="b2d-formula-box">
            {isLive ? (
              <>
                <span className="b2d-formula-label">运行输出</span>
                <code>{liveStdoutLines.join('  |  ') || '（变量已创建，尚未调用 print 输出）'}</code>
              </>
            ) : (
              <>
                <span className="b2d-formula-label">顺着名牌自动算账</span>
                <code>
                  price * stock → {demoPrice} * 6 = <strong>{demoPrice * 6} 元</strong>
                </code>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

/* =========================================================
   EPISODE 004: Reassignment & Eager Evaluation
   ========================================================= */
const Ep004ReassignLab: React.FC<{
  guideStepIdx: number;
  liveRun: PyRunResult | null;
  onClearLiveRun: () => void;
}> = ({ guideStepIdx, liveRun, onClearLiveRun }) => {
  const [tab, setTab] = useState<'reassign' | 'eager'>('reassign');
  const [reassignStep, setReassignStep] = useState<0 | 1 | 2>(2);
  const [eagerStep, setEagerStep] = useState<0 | 1 | 2>(2);

  useEffect(() => {
    if (guideStepIdx === 2) setTab('eager');
    else if (guideStepIdx === 1) setTab('reassign');
  }, [guideStepIdx]);

  // Extract variable history from real Pyodide execution trace!
  const liveHistory = useMemo(() => {
    if (!liveRun?.ok || !liveRun.trace || liveRun.trace.length === 0) return null;
    const history = new Map<string, { value: string; pyType: string; line: number }[]>();
    for (const step of liveRun.trace) {
      for (const v of step.vars) {
        const arr = history.get(v.name) ?? [];
        const prev = arr[arr.length - 1];
        if (!prev || prev.value !== v.value) {
          arr.push({ value: v.value, pyType: v.pyType, line: step.line });
          history.set(v.name, arr);
        }
      }
    }
    if (history.size === 0) return null;
    return history;
  }, [liveRun]);

  const isLive = Boolean(liveHistory && liveRun?.ok);

  if (isLive && liveHistory) {
    const entries = Array.from(liveHistory.entries()).slice(0, 5);
    const stockHist = liveHistory.get('stock');
    const latestStock = stockHist ? Number(stockHist[stockHist.length - 1].value) : null;
    const initStock = stockHist ? Number(stockHist[0].value) : null;
    const soldGhost =
      latestStock !== null && initStock !== null && initStock > latestStock
        ? Math.min(6, initStock - latestStock)
        : 0;

    return (
      <div className="b2d-lab-body">
        <div className="b2d-toolbar">
          <div className="b2d-live-pill">
            <span className="b2d-live-dot" />
            已追踪你刚才的每次变量改绑轨迹
            <button type="button" className="b2d-link-btn" onClick={onClearLiveRun}>
              切回对比演示
            </button>
          </div>
        </div>

        {latestStock !== null && !Number.isNaN(latestStock) && (
          <BakeryTray2D
            count={latestStock}
            soldGhost={soldGhost}
            caption={
              initStock !== null && initStock !== latestStock
                ? `库存变化轨迹：${stockHist!.map((h) => h.value).join(' → ')}`
                : undefined
            }
          />
        )}

        <div className="b2d-trace-wall">
          <div className="b2d-binding-cols-head">
            <span>变量名牌</span>
            <span>指向演变（旧值变灰 → 箭头指向最新值）</span>
          </div>
          {entries.map(([name, hist]) => (
            <div key={name} className="b2d-trace-row">
              <div className="b2d-nameplate">
                <Tag size={13} />
                <code>{name}</code>
              </div>
              <div className="b2d-trace-chain">
                {hist.map((h, idx) => {
                  const isLatest = idx === hist.length - 1;
                  return (
                    <React.Fragment key={`${h.line}-${idx}`}>
                      {idx > 0 && <ArrowRight size={13} className="b2d-chain-arrow" />}
                      <span
                        className={`b2d-trace-node ${isLatest ? 'is-latest' : 'is-old'}`}
                        title={`第 ${h.line} 行`}
                      >
                        <code>{h.value}</code>
                        {!isLatest && <small>旧值</small>}
                      </span>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {liveRun?.stdout.trim() && (
          <div className="b2d-formula-box">
            <span className="b2d-formula-label">终端打印</span>
            <code>{liveRun.stdout.trim().split('\n').join('  |  ')}</code>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="b2d-lab-body">
      <div className="b2d-toolbar">
        <div className="b2d-tab-row" role="tablist" aria-label="切换 004 演示">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'reassign'}
            className={`b2d-tab ${tab === 'reassign' ? 'is-active' : ''}`}
            onClick={() => setTab('reassign')}
          >
            1. 不赋值 vs 重新赋值
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'eager'}
            className={`b2d-tab ${tab === 'eager' ? 'is-active' : ''}`}
            onClick={() => setTab('eager')}
          >
            2. 即时求值（纸质小票）
          </button>
        </div>
      </div>

      {tab === 'reassign' ? (
        <>
          <div className="b2d-step-pills">
            <button
              type="button"
              className={reassignStep === 0 ? 'is-active' : ''}
              onClick={() => setReassignStep(0)}
            >
              ① 开张 stock = 6
            </button>
            <button
              type="button"
              className={reassignStep === 1 ? 'is-active is-warn' : ''}
              onClick={() => setReassignStep(1)}
            >
              ② 踩坑 print(stock - 2)
            </button>
            <button
              type="button"
              className={reassignStep === 2 ? 'is-active is-ok' : ''}
              onClick={() => setReassignStep(2)}
            >
              ③ 正确 stock = stock - 2
            </button>
          </div>

          <BakeryTray2D
            count={reassignStep === 0 ? 6 : 4}
            soldGhost={reassignStep === 0 ? 0 : 2}
            caption={
              reassignStep === 0
                ? '开张时柜台 6 个，账本 stock 也指向 6。'
                : reassignStep === 1
                ? '⚠️ 卖了 2 个（盘里剩 4），但没写回 stock，账本仍停在 6！'
                : '✅ 先算右边 6 - 2 = 4，再把 stock 箭头从 6 改指向 4，账实对齐！'
            }
          />

          <div className="b2d-binding-wall">
            <div className="b2d-trace-row">
              <div className={`b2d-nameplate ${reassignStep === 1 ? 'is-warn' : ''}`}>
                <Tag size={13} />
                <code>stock</code>
              </div>
              <div className="b2d-trace-chain">
                {reassignStep === 0 && (
                  <span className="b2d-trace-node is-latest">
                    <code>6</code>
                    <small>初始</small>
                  </span>
                )}
                {reassignStep === 1 && (
                  <>
                    <span className="b2d-trace-node is-stale">
                      <code>6</code>
                      <small>仍指着 6!</small>
                    </span>
                    <span className="b2d-floating-calc">计算器闪一下 4（未保存）</span>
                  </>
                )}
                {reassignStep === 2 && (
                  <>
                    <span className="b2d-trace-node is-old">
                      <code>6</code>
                      <small>旧值作废</small>
                    </span>
                    <ArrowRight size={14} className="b2d-chain-arrow" />
                    <span className="b2d-trace-node is-latest">
                      <code>4</code>
                      <small>已写回</small>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="b2d-step-pills">
            <button
              type="button"
              className={eagerStep === 0 ? 'is-active' : ''}
              onClick={() => setEagerStep(0)}
            >
              ① 早上定原价
            </button>
            <button
              type="button"
              className={eagerStep === 1 ? 'is-active' : ''}
              onClick={() => setEagerStep(1)}
            >
              ② 立刻印小票 60
            </button>
            <button
              type="button"
              className={eagerStep === 2 ? 'is-active is-ok' : ''}
              onClick={() => setEagerStep(2)}
            >
              ③ 下午改 price = 8
            </button>
          </div>

          <div className="b2d-eager-stage">
            <div className="b2d-binding-wall">
              <div className="b2d-trace-row">
                <div className="b2d-nameplate">
                  <Tag size={13} />
                  <code>price</code>
                </div>
                <div className="b2d-trace-chain">
                  {eagerStep < 2 ? (
                    <span className="b2d-trace-node is-latest">
                      <code>10</code>
                      <small>早上原价</small>
                    </span>
                  ) : (
                    <>
                      <span className="b2d-trace-node is-old">
                        <code>10</code>
                        <small>旧价</small>
                      </span>
                      <ArrowRight size={14} className="b2d-chain-arrow" />
                      <span className="b2d-trace-node is-latest">
                        <code>8</code>
                        <small>下午降价</small>
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="b2d-trace-row">
                <div className="b2d-nameplate">
                  <Tag size={13} />
                  <code>stock</code>
                </div>
                <div className="b2d-trace-chain">
                  <span className="b2d-trace-node is-latest">
                    <code>6</code>
                    <small>数量</small>
                  </span>
                </div>
              </div>
            </div>

            {/* Stamped Paper Receipt Snapshot! */}
            <div className={`b2d-paper-receipt ${eagerStep >= 1 ? 'is-printed' : 'is-pending'}`}>
              <div className="b2d-paper-receipt__top">
                <span>🧾 morning_value（固化小票）</span>
                {eagerStep >= 1 && <span className="b2d-stamp">已落盘</span>}
              </div>
              {eagerStep === 0 ? (
                <div className="b2d-paper-receipt__empty">等待执行 morning_value = price * stock ...</div>
              ) : (
                <>
                  <div className="b2d-paper-receipt__val">60 元</div>
                  <div className="b2d-paper-receipt__note">
                    {eagerStep === 1
                      ? '执行当下立刻算出 10 × 6 = 60 并印在纸上！'
                      : '✅ price 已改成 8，但印好的 60 元小票纹丝不动（不是活公式）！若要新价，另算 price * stock = 48。'}
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

/* =========================================================
   EPISODE 005: Bakery Shift Ledger Dashboard
   ========================================================= */
interface ShiftPreset {
  id: string;
  label: string;
  itemName: string;
  unitPrice: number;
  initStock: number;
  sold: number;
  restocked: number;
}

const SHIFT_PRESETS: ShiftPreset[] = [
  { id: 'std', label: '标准交班 (卖2补3)', itemName: '菠萝包', unitPrice: 10, initStock: 6, sold: 2, restocked: 3 },
  { id: 'soldout', label: '卖光极限验算 (卖6补0)', itemName: '菠萝包', unitPrice: 10, initStock: 6, sold: 6, restocked: 0 },
  { id: 'croissant', label: '练习预览 · 可颂', itemName: '可颂', unitPrice: 12, initStock: 5, sold: 3, restocked: 4 },
];

const Ep005LedgerLab: React.FC<{
  liveRun: PyRunResult | null;
  onClearLiveRun: () => void;
}> = ({ liveRun, onClearLiveRun }) => {
  const [presetId, setPresetId] = useState<string>('std');

  const preset = SHIFT_PRESETS.find((p) => p.id === presetId) ?? SHIFT_PRESETS[0];
  const isLive = Boolean(liveRun?.ok && (liveRun.vars.length > 0 || liveRun.stdout.trim()));

  const metrics = useMemo(() => {
    if (!isLive || !liveRun) {
      const finalStock = preset.initStock - preset.sold + preset.restocked;
      return {
        itemName: preset.itemName,
        unitPrice: preset.unitPrice,
        initStock: preset.initStock,
        sold: preset.sold,
        restocked: preset.restocked,
        finalStock,
        totalValue: preset.unitPrice * finalStock,
        mismatch: false,
        receiptLines: [
          `商品: ${preset.itemName}`,
          `剩余库存: ${finalStock}`,
          `剩余货值: ${preset.unitPrice * finalStock}`,
        ],
      };
    }

    const findNum = (names: string[], fallback: number) => {
      for (const n of names) {
        const v = liveRun.vars.find((x) => x.name === n);
        if (typeof v?.numericValue === 'number') return v.numericValue;
      }
      return fallback;
    };
    const itemVar = liveRun.vars.find((x) =>
      ['item_name', 'bread_name', 'name'].includes(x.name)
    );
    const itemName = itemVar
      ? itemVar.value.replace(/^['"]|['"]$/g, '')
      : '菠萝包';

    const unitPrice = findNum(['unit_price', 'price'], 10);
    const finalStock = findNum(['stock', 'remain'], 0);
    const sold = findNum(['sold'], 0);
    const restocked = findNum(['restocked'], 0);

    // Inspect initial stock from trace if available
    let initStock = finalStock + sold - restocked;
    if (liveRun.trace && liveRun.trace.length > 0) {
      const firstStock = liveRun.trace
        .map((t) => t.vars.find((v) => v.name === 'stock')?.numericValue)
        .find((n): n is number => typeof n === 'number');
      if (firstStock !== undefined) initStock = firstStock;
    }

    const expectedTotal = unitPrice * finalStock;
    const totalVar = liveRun.vars.find((x) =>
      ['total_value', 'total', 'value'].includes(x.name)
    );
    const totalValue =
      typeof totalVar?.numericValue === 'number'
        ? totalVar.numericValue
        : expectedTotal;
    const mismatch =
      typeof totalVar?.numericValue === 'number' &&
      Math.abs(totalValue - expectedTotal) > 1e-6;

    const receiptLines = liveRun.stdout.trim()
      ? liveRun.stdout.trim().split('\n')
      : [
          `商品: ${itemName}`,
          `剩余库存: ${finalStock}`,
          `剩余货值: ${totalValue}`,
        ];

    return {
      itemName,
      unitPrice,
      initStock,
      sold,
      restocked,
      finalStock,
      totalValue,
      mismatch,
      receiptLines,
    };
  }, [isLive, liveRun, preset]);

  return (
    <div className="b2d-lab-body">
      <div className="b2d-toolbar">
        {isLive ? (
          <div className="b2d-live-pill">
            <span className="b2d-live-dot" />
            已实时同步你的交班代码数据
            <button type="button" className="b2d-link-btn" onClick={onClearLiveRun}>
              切回快捷模拟
            </button>
          </div>
        ) : (
          <div className="b2d-tab-row" role="tablist" aria-label="选择交班模拟场景">
            {SHIFT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={p.id === presetId}
                className={`b2d-tab ${p.id === presetId ? 'is-active' : ''}`}
                onClick={() => setPresetId(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <BakeryTray2D
        count={metrics.finalStock}
        soldGhost={metrics.finalStock === 0 ? Math.min(6, Math.max(0, metrics.initStock)) : 0}
        addedHighlight={metrics.restocked > 0 ? Math.min(metrics.restocked, metrics.finalStock) : 0}
        itemName={metrics.itemName}
      />

      {/* Shift Flow Timeline */}
      <div className="b2d-shift-flow">
        <div className="b2d-shift-cell">
          <span>初始出炉</span>
          <strong>{metrics.initStock} 个</strong>
        </div>
        <ArrowRight size={13} className="b2d-chain-arrow" />
        <div className="b2d-shift-cell is-sold">
          <span>卖出</span>
          <strong>-{metrics.sold}</strong>
        </div>
        <ArrowRight size={13} className="b2d-chain-arrow" />
        <div className="b2d-shift-cell is-add">
          <span>补货</span>
          <strong>+{metrics.restocked}</strong>
        </div>
        <ArrowRight size={13} className="b2d-chain-arrow" />
        <div className="b2d-shift-cell is-final">
          <span>最终结余</span>
          <strong>{metrics.finalStock} 个</strong>
        </div>
      </div>

      {metrics.mismatch && (
        <div className="b2d-bug-alert">
          <AlertTriangle size={15} />
          <span>
            抓到经典坑！当前剩余库存 {metrics.finalStock} × 单价 {metrics.unitPrice} 应为{' '}
            <strong>{metrics.unitPrice * metrics.finalStock}</strong>，但你的{' '}
            <code>total</code> 是 <strong>{metrics.totalValue}</strong>——是不是在更新{' '}
            <code>stock</code> 之前就提前算了总货值？
          </span>
        </div>
      )}

      {/* Live Counter KPI + Thermal Shift Receipt */}
      <div className="b2d-ledger-bottom">
        <div className="b2d-kpi-col">
          <div className="b2d-kpi-tile">
            <span>电子价签</span>
            <strong>¥{metrics.unitPrice}</strong>
          </div>
          <div className={`b2d-kpi-tile is-total ${metrics.mismatch ? 'is-err' : ''}`}>
            <span>剩余货值</span>
            <strong>¥{metrics.totalValue}</strong>
          </div>
        </div>

        <div className="b2d-thermal-receipt">
          <div className="b2d-thermal-receipt__head">🧾 面包店交班小票</div>
          {metrics.receiptLines.map((line, i) => (
            <div key={i} className="b2d-thermal-receipt__line">
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   Main Exported Chapter 1 2D Bakery Concept Lab
   ========================================================= */
const EP_SUBTITLES: Record<number, string> = {
  1: '001 · 电子欢迎屏与 # 注释扫描器',
  2: '002 · 数据类型分拣台与 type() 扫描仪',
  3: '003 · 货架电子名牌绑定墙与命名安检门',
  4: '004 · 指针改绑对比与纸质小票即时求值',
  5: '005 · 面包店实时交班仪表台',
};

export const Ch01BakeryLab2D: React.FC<Ch01BakeryLab2DProps> = ({
  episodeId,
  guideStepIdx,
  liveRun,
  ranCode,
  themeMode,
  onClearLiveRun,
}) => {
  return (
    <div className={`b2d-shell b2d-shell--${themeMode}`}>
      {/* Tactile Illustrated Bakery Awning Header */}
      <div className="b2d-awning" aria-hidden="true" />
      <div className="b2d-header">
        <div className="b2d-header__title">
          <span className="b2d-shop-badge">🥐 面包店 · 2D 概念实验室</span>
          <span className="b2d-ep-sub">{EP_SUBTITLES[episodeId] ?? '第 01 章互动演示'}</span>
        </div>
        {liveRun && (
          <button
            type="button"
            className="b2d-reset-btn"
            onClick={onClearLiveRun}
            title="恢复本节默认演示状态"
          >
            <RotateCcw size={12} />
            重置演示
          </button>
        )}
      </div>

      {/* Live Error Callout if learner's code failed */}
      {liveRun && !liveRun.ok && (
        <div className="b2d-error-banner" role="status">
          <AlertTriangle size={15} />
          <span>左侧代码触发了报错，先根据左侧「导师排错提示」改好再点运行，2D 教具会立刻同步！</span>
        </div>
      )}

      {/* Episode-Specific 2D Interactive Concept Lab */}
      <div className="b2d-scroll">
        {episodeId === 1 && (
          <Ep001PrintLab
            guideStepIdx={guideStepIdx}
            liveRun={liveRun}
            ranCode={ranCode}
            onClearLiveRun={onClearLiveRun}
          />
        )}
        {episodeId === 2 && (
          <Ep002TypeLab
            liveRun={liveRun}
            ranCode={ranCode}
            onClearLiveRun={onClearLiveRun}
          />
        )}
        {episodeId === 3 && (
          <Ep003VariableLab
            guideStepIdx={guideStepIdx}
            liveRun={liveRun}
            onClearLiveRun={onClearLiveRun}
          />
        )}
        {episodeId === 4 && (
          <Ep004ReassignLab
            guideStepIdx={guideStepIdx}
            liveRun={liveRun}
            onClearLiveRun={onClearLiveRun}
          />
        )}
        {episodeId >= 5 && (
          <Ep005LedgerLab liveRun={liveRun} onClearLiveRun={onClearLiveRun} />
        )}
      </div>
    </div>
  );
};
