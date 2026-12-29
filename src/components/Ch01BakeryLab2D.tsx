import React, { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import type { PyRunResult } from '../lib/pyodideRunner';
import type { WorldThemeMode } from '../lib/threeHelpers';
import { formatPythonStdoutForSpeech } from '../lib/robotVoice';

export interface Ch01BakeryLab2DProps {
  episodeId: number; // 1..5
  guideStepIdx: number;
  liveRun: PyRunResult | null;
  ranCode: string;
  themeMode: WorldThemeMode;
  isSpeaking?: boolean;
  speechAvailable?: boolean;
  onSpeakOutput?: (text: string) => void;
  onClearLiveRun: () => void;
}

type PastryKind = 'pineapple' | 'croissant' | 'tart' | 'toast';

function detectPastryKind(text: string): PastryKind {
  if (/可颂|牛角/.test(text)) return 'croissant';
  if (/蛋挞/.test(text)) return 'tart';
  if (/吐司|切片/.test(text)) return 'toast';
  return 'pineapple';
}

/* =========================================================
   Hand-Crafted SVG Pastries, Robot Baker & Bakery Props
   ========================================================= */
const PastrySvg: React.FC<{
  kind: PastryKind;
  state?: 'normal' | 'sold' | 'added';
  delayMs?: number;
}> = ({ kind, state = 'normal', delayMs = 0 }) => {
  const style = { animationDelay: `${delayMs}ms` } as React.CSSProperties;
  return (
    <div className={`bk-pastry bk-pastry--${state}`} style={style}>
      {state !== 'sold' && (
        <svg className="bk-steam" viewBox="0 0 28 18" aria-hidden="true">
          <path d="M8 16 Q6 10 9 4" />
          <path d="M18 16 Q21 10 17 3" />
        </svg>
      )}
      {kind === 'pineapple' && (
        <svg viewBox="0 0 64 52" className="bk-pastry-svg" aria-hidden="true">
          <ellipse cx="32" cy="45" rx="23" ry="5" fill="rgb(102 54 14 / 0.22)" />
          <path
            d="M8 34 C8 14, 18 7, 32 7 C46 7, 56 14, 56 34 C56 41, 48 44, 32 44 C16 44, 8 41, 8 34 Z"
            fill="#F4B254"
            stroke="#A85712"
            strokeWidth="2"
          />
          <path
            d="M12 27 C13 13, 21 8, 32 8 C43 8, 51 13, 52 27 C46 31, 18 31, 12 27 Z"
            fill="#FDE2A2"
            stroke="#C5721E"
            strokeWidth="1.5"
          />
          <path
            d="M21 12 L34 28 M31 10 L44 26 M42 12 L27 28 M32 10 L18 26"
            stroke="#C5721E"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.72"
          />
          <ellipse cx="25" cy="15" rx="4.5" ry="2" fill="#FFF9E6" opacity="0.8" />
        </svg>
      )}
      {kind === 'croissant' && (
        <svg viewBox="0 0 64 52" className="bk-pastry-svg" aria-hidden="true">
          <ellipse cx="32" cy="45" rx="23" ry="5" fill="rgb(102 54 14 / 0.22)" />
          <path
            d="M9 36 C10 21, 18 11, 32 11 C46 11, 54 21, 55 36 C50 40, 44 37, 41 33 C37 36, 27 36, 23 33 C20 37, 14 40, 9 36 Z"
            fill="#EA9A3A"
            stroke="#9B4E10"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M22 14 C25 22, 25 28, 23 33 M42 14 C39 22, 39 28, 41 33 M32 11 C31 20, 31 28, 32 34"
            stroke="#9B4E10"
            strokeWidth="1.7"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="32" cy="17" rx="6" ry="2.2" fill="#FFE8B5" opacity="0.75" />
        </svg>
      )}
      {kind === 'tart' && (
        <svg viewBox="0 0 64 52" className="bk-pastry-svg" aria-hidden="true">
          <ellipse cx="32" cy="45" rx="21" ry="5" fill="rgb(102 54 14 / 0.22)" />
          <path
            d="M11 24 L17 42 C22 45, 42 45, 47 42 L53 24 Z"
            fill="#E3A157"
            stroke="#9C591A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="32" cy="24" rx="21" ry="9" fill="#F2BE6F" stroke="#9C591A" strokeWidth="2" />
          <ellipse cx="32" cy="24" rx="15" ry="6.2" fill="#FFD966" />
          <ellipse cx="35" cy="23" rx="4.5" ry="2" fill="#B85C14" opacity="0.55" />
          <ellipse cx="26" cy="22" rx="3" ry="1.3" fill="#FFF7D6" opacity="0.85" />
        </svg>
      )}
      {kind === 'toast' && (
        <svg viewBox="0 0 64 52" className="bk-pastry-svg" aria-hidden="true">
          <ellipse cx="32" cy="46" rx="21" ry="4.5" fill="rgb(102 54 14 / 0.22)" />
          <path
            d="M14 21 C11 11, 21 7, 32 7 C43 7, 53 11, 50 21 L49 41 C49 43, 47 44, 45 44 L19 44 C17 44, 15 43, 15 41 Z"
            fill="#D4863B"
            stroke="#8F4C14"
            strokeWidth="2"
          />
          <path
            d="M18 22 C16 14, 23 11, 32 11 C41 11, 48 14, 46 22 L45 40 L19 40 Z"
            fill="#FFF0CE"
          />
          <circle cx="27" cy="25" r="1.4" fill="#D9A86C" opacity="0.6" />
          <circle cx="37" cy="31" r="1.2" fill="#D9A86C" opacity="0.6" />
          <circle cx="33" cy="21" r="1.1" fill="#D9A86C" opacity="0.6" />
        </svg>
      )}
    </div>
  );
};

const RobotBakerSvg: React.FC<{ mood: 'idle' | 'happy' | 'oops' }> = ({ mood }) => (
  <svg
    viewBox="0 0 88 104"
    className={`bk-robot bk-robot--${mood}`}
    aria-hidden="true"
  >
    {/* Soft hovering shadow glow */}
    <ellipse cx="44" cy="96" rx="20" ry="5" fill="#2be8d8" opacity="0.32" />
    {/* Cute Chef Hat */}
    <path
      d="M27 25 C21 20, 23 10, 32 12 C35 5, 53 5, 56 12 C65 10, 67 20, 61 25 Z"
      fill="#FFFFFF"
      stroke="#CBD5E1"
      strokeWidth="2"
    />
    <rect x="29" y="23" width="30" height="6" rx="3" fill="#FFF7ED" stroke="#E2E8F0" strokeWidth="1.5" />
    {/* Capsule Body */}
    <rect x="24" y="55" width="40" height="32" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
    {/* Little Baker Apron */}
    <path d="M32 62 L56 62 L54 84 C49 87, 39 87, 34 84 Z" fill="#E85D2A" opacity="0.9" />
    <rect x="39" y="68" width="10" height="6" rx="2" fill="#FFF4E6" opacity="0.85" />
    {/* Ceramic Head */}
    <rect x="20" y="27" width="48" height="32" rx="15" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
    {/* Dark Visor */}
    <rect x="26" y="34" width="36" height="18" rx="9" fill="#0F172A" />
    {/* Expressive Eyes */}
    {mood === 'happy' ? (
      <>
        <path d="M33 44 Q37 38 41 44" stroke="#34D399" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M47 44 Q51 38 55 44" stroke="#34D399" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      </>
    ) : mood === 'oops' ? (
      <>
        <path d="M34 39 L40 45 M40 39 L34 45" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M48 39 L54 45 M54 39 L48 45" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="37" cy="43" r="3.2" fill="#38BDF8" className="bk-eye" />
        <circle cx="51" cy="43" r="3.2" fill="#38BDF8" className="bk-eye" />
      </>
    )}
    {/* Arms */}
    <ellipse
      cx="17"
      cy={mood === 'happy' ? '56' : '69'}
      rx="5.5"
      ry="9"
      transform={mood === 'happy' ? 'rotate(-36 17 56)' : 'rotate(12 17 69)'}
      fill="#F1F5F9"
      stroke="#CBD5E1"
      strokeWidth="1.8"
    />
    <ellipse
      cx="71"
      cy={mood === 'happy' ? '56' : '69'}
      rx="5.5"
      ry="9"
      transform={mood === 'happy' ? 'rotate(36 71 56)' : 'rotate(-12 71 69)'}
      fill="#F1F5F9"
      stroke="#CBD5E1"
      strokeWidth="1.8"
    />
  </svg>
);

/* =========================================================
   Derived Visual State From Live Run OR Episode Defaults
   ========================================================= */
interface TypeScanItem {
  expr: string;
  pyType: 'str' | 'int' | 'float' | 'bool';
}

interface TagBinding {
  name: string;
  value: string;
  pyType: string;
  oldValue?: string;
}

interface BakeryStageState {
  mood: 'idle' | 'happy' | 'oops';
  bubble: string;
  marqueeLines: string[];
  skippedComments: number;
  pastryKind: PastryKind;
  pastryName: string;
  trayCount: number;
  soldCount: number;
  addedCount: number;
  priceDisplay: string | null;
  oldPriceDisplay?: string | null;
  weightDisplay: string | null; // digital scale when float is present
  receiptTitle: string | null;
  receiptLines: string[];
  receiptAlarm?: boolean;
  typeItems: TypeScanItem[];
  bindings: TagBinding[];
  isLive: boolean;
}

function parseTypeItems(code: string, stdout: string): TypeScanItem[] {
  const calls = Array.from(code.matchAll(/type\(\s*([^)\n]+?)\s*\)/g)).map((m) =>
    m[1].trim()
  );
  const outClasses = stdout
    .split('\n')
    .map((l) => l.trim().match(/<class '(\w+)'>/)?.[1])
    .filter((x): x is string => Boolean(x));

  if (calls.length === 0 || outClasses.length === 0) return [];
  return calls.slice(0, 4).map((expr, i) => {
    const raw = outClasses[i] ?? 'str';
    const pyType: TypeScanItem['pyType'] =
      raw === 'int' || raw === 'float' || raw === 'bool' ? raw : 'str';
    return { expr, pyType };
  });
}

function buildDefaultStageState(episodeId: number): BakeryStageState {
  if (episodeId === 1) {
    return {
      mood: 'idle',
      bubble: '改改左边的 print()，看我点亮门口欢迎屏！',
      marqueeLines: ['欢迎光临面包店！', '7'],
      skippedComments: 1,
      pastryKind: 'pineapple',
      pastryName: '菠萝包',
      trayCount: 6,
      soldCount: 0,
      addedCount: 0,
      priceDisplay: null,
      weightDisplay: null,
      receiptTitle: null,
      receiptLines: [],
      typeItems: [],
      bindings: [],
      isLive: false,
    };
  }
  if (episodeId === 2) {
    return {
      mood: 'idle',
      bubble: '运行左边的 type()，我用激光帮它验明正身！',
      marqueeLines: [],
      skippedComments: 0,
      pastryKind: 'pineapple',
      pastryName: '菠萝包',
      trayCount: 6,
      soldCount: 0,
      addedCount: 0,
      priceDisplay: null,
      weightDisplay: '85.5',
      receiptTitle: null,
      receiptLines: [],
      typeItems: [
        { expr: '"菠萝包"', pyType: 'str' },
        { expr: '6', pyType: 'int' },
        { expr: '85.5', pyType: 'float' },
        { expr: '"6"', pyType: 'str' },
      ],
      bindings: [],
      isLive: false,
    };
  }
  if (episodeId === 3) {
    return {
      mood: 'idle',
      bubble: '改改左边的 name / price / stock，货架立刻跟着变！',
      marqueeLines: ['菠萝包', '60'],
      skippedComments: 0,
      pastryKind: 'pineapple',
      pastryName: '菠萝包',
      trayCount: 6,
      soldCount: 0,
      addedCount: 0,
      priceDisplay: '10',
      weightDisplay: null,
      receiptTitle: null,
      receiptLines: [],
      typeItems: [],
      bindings: [
        { name: 'name', value: '"菠萝包"', pyType: 'str' },
        { name: 'price', value: '10', pyType: 'int' },
        { name: 'stock', value: '6', pyType: 'int' },
      ],
      isLive: false,
    };
  }
  if (episodeId === 4) {
    return {
      mood: 'idle',
      bubble: '试着修改 stock 或 price 运行，看旧小票动不动！',
      marqueeLines: ['60', '48'],
      skippedComments: 0,
      pastryKind: 'pineapple',
      pastryName: '菠萝包',
      trayCount: 4,
      soldCount: 2,
      addedCount: 0,
      priceDisplay: '8',
      oldPriceDisplay: '10',
      weightDisplay: null,
      receiptTitle: 'morning_value（已印小票）',
      receiptLines: ['¥60（纹丝不动）'],
      typeItems: [],
      bindings: [
        { name: 'price', value: '8', pyType: 'int', oldValue: '10' },
        { name: 'stock', value: '4', pyType: 'int', oldValue: '6' },
      ],
      isLive: false,
    };
  }
  // Episode 005: Complete shift ledger
  return {
    mood: 'idle',
    bubble: '在左边调整卖出与补货再运行，柜台实时结账！',
    marqueeLines: [],
    skippedComments: 0,
    pastryKind: 'pineapple',
    pastryName: '菠萝包',
    trayCount: 7,
    soldCount: 0,
    addedCount: 3,
    priceDisplay: '10',
    weightDisplay: null,
    receiptTitle: '交班小票',
    receiptLines: ['商品: 菠萝包', '剩余库存: 7', '剩余货值: 70'],
    typeItems: [],
    bindings: [
      { name: 'name', value: '"菠萝包"', pyType: 'str' },
      { name: 'price', value: '10', pyType: 'int' },
      { name: 'stock', value: '7', pyType: 'int', oldValue: '6' },
      { name: 'total', value: '70', pyType: 'int' },
    ],
    isLive: false,
  };
}

function buildLiveStageState(
  episodeId: number,
  liveRun: PyRunResult,
  ranCode: string
): BakeryStageState {
  const base = buildDefaultStageState(episodeId);

  if (!liveRun.ok) {
    return {
      ...base,
      mood: 'oops',
      bubble: '哎呀，代码有小报错！修好再点运行，灯箱就亮啦～',
      marqueeLines: ['⚠️ 运行出错，请查看左侧排错提示'],
      isLive: true,
    };
  }

  const outLines = liveRun.stdout
    .replace(/\n$/, '')
    .split('\n')
    .filter((l) => l.length > 0);
  const skippedComments = ranCode
    .split('\n')
    .filter((l) => l.trim().startsWith('#')).length;

  const typeItems = parseTypeItems(ranCode, liveRun.stdout);

  // Extract variable history from trace (detect old -> new reassignments!)
  const history = new Map<string, { value: string; pyType: string }[]>();
  for (const step of liveRun.trace ?? []) {
    for (const v of step.vars) {
      const arr = history.get(v.name) ?? [];
      const prev = arr[arr.length - 1];
      if (!prev || prev.value !== v.value) {
        arr.push({ value: v.value, pyType: v.pyType });
        history.set(v.name, arr);
      }
    }
  }

  const bindings: TagBinding[] = liveRun.vars.slice(0, 5).map((v) => {
    const hist = history.get(v.name);
    const oldValue =
      hist && hist.length > 1 ? hist[hist.length - 2].value : undefined;
    return {
      name: v.name,
      value: v.value,
      pyType: v.pyType,
      oldValue,
    };
  });

  const findVar = (names: string[]) =>
    liveRun.vars.find((v) => names.includes(v.name));

  const nameVar = findVar(['name', 'bread_name', 'item_name']);
  const rawNameText = nameVar
    ? nameVar.value.replace(/^['"]|['"]$/g, '')
    : `${ranCode} ${liveRun.stdout}`;
  const pastryKind = detectPastryKind(rawNameText);
  const pastryName = nameVar
    ? nameVar.value.replace(/^['"]|['"]$/g, '')
    : pastryKind === 'croissant'
    ? '可颂'
    : pastryKind === 'tart'
    ? '蛋挞'
    : pastryKind === 'toast'
    ? '吐司'
    : '菠萝包';

  const stockVar = findVar(['stock', 'count', 'tart_stock']);
  const soldVar = findVar(['sold']);
  const restockVar = findVar(['restocked']);
  const priceVar = findVar(['price', 'unit_price', 'tart_price']);
  const totalVar = findVar(['total', 'total_value', 'morning_value', 'bill']);
  const floatVar = liveRun.vars.find((v) => v.pyType === 'float');
  const floatTypeItem = typeItems.find((t) => t.pyType === 'float');

  let trayCount =
    typeof stockVar?.numericValue === 'number'
      ? Math.max(0, Math.min(10, Math.round(stockVar.numericValue)))
      : base.trayCount;

  // Detect sold/added animation count from trace!
  let soldCount = 0;
  let addedCount = 0;
  const stockHist = stockVar ? history.get(stockVar.name) : undefined;
  if (stockHist && stockHist.length > 1) {
    const firstNum = Number(stockHist[0].value);
    const lastNum = Number(stockHist[stockHist.length - 1].value);
    if (!Number.isNaN(firstNum) && !Number.isNaN(lastNum)) {
      if (lastNum < firstNum) soldCount = Math.min(6, firstNum - lastNum);
      if (lastNum > firstNum) addedCount = Math.min(6, lastNum - firstNum);
    }
  }
  if (typeof restockVar?.numericValue === 'number' && restockVar.numericValue > 0) {
    addedCount = Math.min(trayCount, Math.round(restockVar.numericValue));
  }
  if (trayCount === 0 && typeof soldVar?.numericValue === 'number' && soldVar.numericValue > 0) {
    soldCount = Math.min(6, Math.round(soldVar.numericValue));
  }

  const priceHist = priceVar ? history.get(priceVar.name) : undefined;
  const oldPriceDisplay =
    priceHist && priceHist.length > 1 ? priceHist[priceHist.length - 2].value : null;

  // Detect stale total bug in Ch 01 Ep 005
  let receiptAlarm = false;
  if (
    episodeId === 5 &&
    typeof priceVar?.numericValue === 'number' &&
    typeof stockVar?.numericValue === 'number' &&
    typeof totalVar?.numericValue === 'number'
  ) {
    if (Math.abs(totalVar.numericValue - priceVar.numericValue * stockVar.numericValue) > 1e-6) {
      receiptAlarm = true;
    }
  }

  // Decide whether receipt printer prints out
  const hasReceipt =
    Boolean(totalVar) ||
    episodeId === 5 ||
    (episodeId === 4 && bindings.some((b) => /value|bill|total/i.test(b.name)));

  const receiptLines = hasReceipt
    ? outLines.length > 0
      ? outLines.slice(0, 5)
      : totalVar
      ? [`${totalVar.name} = ¥${totalVar.value}`]
      : []
    : [];

  let bubble = '运行成功！面包店已经按你的代码动起来啦 ✨';
  if (receiptAlarm) {
    bubble = '咦？账单和剩余库存对不上！是不是改库存前就先算了总价？';
  } else if (typeItems.length > 0) {
    bubble = `扫描完毕！一眼看穿 ${typeItems.length} 样数据的真实类型！`;
  } else if (skippedComments > 0 && outLines.length > 0 && liveRun.vars.length === 0) {
    bubble = `跳过 ${skippedComments} 条便签注释，欢迎屏亮出 ${outLines.length} 行！`;
  } else if (soldCount > 0 && addedCount === 0) {
    bubble = `托盘里少了 ${soldCount} 个${pastryName}，库存牌已同步更新！`;
  } else if (addedCount > 0) {
    bubble = `新鲜出炉补货 +${addedCount} 个${pastryName}，热气腾腾！`;
  } else if (outLines.length > 0 && liveRun.vars.length === 0) {
    bubble = `欢迎屏已实时亮出你的 ${outLines.length} 行输出！`;
  }

  // If only print() without vars/types (e.g. ep 001), keep tray nice & cozy
  if (liveRun.vars.length === 0 && typeItems.length === 0) {
    trayCount = 5;
  }

  return {
    mood: receiptAlarm ? 'oops' : 'happy',
    bubble,
    marqueeLines: typeItems.length === 0 ? outLines.slice(0, 4) : [],
    skippedComments,
    pastryKind,
    pastryName,
    trayCount,
    soldCount,
    addedCount,
    priceDisplay: priceVar ? priceVar.value : null,
    oldPriceDisplay,
    weightDisplay: floatVar
      ? floatVar.value
      : floatTypeItem
      ? floatTypeItem.expr
      : null,
    receiptTitle: hasReceipt ? (totalVar ? `小票 · ${totalVar.name}` : '交班小票') : null,
    receiptLines,
    receiptAlarm,
    typeItems,
    bindings,
    isLive: true,
  };
}

/* =========================================================
   Main Animated 2D Illustrated Bakery Stage (Zero Clutter!)
   ========================================================= */
export const Ch01BakeryLab2D: React.FC<Ch01BakeryLab2DProps> = ({
  episodeId,
  liveRun,
  ranCode,
  themeMode,
  isSpeaking = false,
  speechAvailable = false,
  onSpeakOutput,
  onClearLiveRun,
}) => {
  const [animKey, setAnimKey] = useState(0);

  // Replay CSS entrance animations cleanly every time code is run or episode changes
  useEffect(() => {
    setAnimKey((k) => k + 1);
  }, [episodeId, liveRun, ranCode]);

  const stage = useMemo(
    () =>
      liveRun
        ? buildLiveStageState(episodeId, liveRun, ranCode)
        : buildDefaultStageState(episodeId),
    [episodeId, liveRun, ranCode]
  );

  const speakableOutput = useMemo(() => {
    if (liveRun?.ok && liveRun.stdout.trim()) {
      return formatPythonStdoutForSpeech(liveRun.stdout);
    }
    if (stage.marqueeLines.length > 0) {
      return stage.marqueeLines.join('，');
    }
    if (stage.receiptLines.length > 0) {
      return stage.receiptLines.join('，');
    }
    if (stage.typeItems.length > 0) {
      return stage.typeItems
        .map((it) => `${it.expr} 是 ${it.pyType} 类型`)
        .join('，');
    }
    return stage.bubble;
  }, [liveRun, stage]);

  const handleReplaySpeech = () => {
    if (onSpeakOutput && speakableOutput) {
      onSpeakOutput(speakableOutput);
    }
  };

  const showTray =
    stage.typeItems.length === 0 || episodeId === 2;
  const visibleSlots = Math.min(10, Math.max(stage.trayCount + stage.soldCount, stage.trayCount > 0 ? stage.trayCount : 4));

  return (
    <div className={`bk-stage bk-stage--${themeMode}`}>
      {/* Window Backdrop: Sky, Clouds / Twinkling Night Stars, Warm Pendant Lamps */}
      <div className="bk-backdrop" aria-hidden="true">
        <div className="bk-window-glass">
          {themeMode === 'night' ? (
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

      {/* Striped Bakery Awning + Tiny Corner Replay Button */}
      <div className="bk-awning-wrap">
        <div className="bk-awning" aria-hidden="true" />
        <div className="bk-topbar-float">
          <span className="bk-shop-pill">
            🥐 面包店实时橱窗
            {stage.isLive && <em className="bk-live-tag">● 实时联动</em>}
          </span>
          <button
            type="button"
            className="bk-replay-btn"
            onClick={() => {
              if (stage.isLive) setAnimKey((k) => k + 1);
              else onClearLiveRun();
            }}
            title="重播当前动画"
          >
            <RotateCcw size={12} />
            重播
          </button>
        </div>
      </div>

      {/* Animated Living Scene Interior */}
      <div key={animKey} className="bk-interior">
        {/* UPPER WALL: Hanging LED Welcome Marquee OR Type Scanner Beam */}
        {stage.marqueeLines.length > 0 && (
          <div className={`bk-marquee ${stage.mood === 'oops' ? 'is-err' : ''}`}>
            <div className="bk-marquee-chains" aria-hidden="true">
              <span />
              <span />
            </div>
            <div className="bk-marquee-frame">
              {stage.marqueeLines.map((line, i) => (
                <div
                  key={`${i}-${line}`}
                  className="bk-marquee-line"
                  style={{ animationDelay: `${i * 140}ms` }}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TYPE SCANNER DISPLAY (when running type() or Episode 002) */}
        {stage.typeItems.length > 0 && (
          <div className="bk-type-shelf">
            <div className="bk-scan-beam" aria-hidden="true" />
            {stage.typeItems.map((item, idx) => (
              <div
                key={`${idx}-${item.expr}`}
                className={`bk-type-prop bk-type-prop--${item.pyType}`}
                style={{ animationDelay: `${idx * 110}ms` }}
              >
                <span className="bk-prop-icon" aria-hidden="true">
                  {item.pyType === 'str'
                    ? '🏷️'
                    : item.pyType === 'float'
                    ? '⚖️'
                    : item.pyType === 'bool'
                    ? '💡'
                    : '🧱'}
                </span>
                <code className="bk-prop-expr">{item.expr}</code>
                <span className="bk-prop-badge">{item.pyType}</span>
              </div>
            ))}
          </div>
        )}

        {/* FLOATING ELECTRONIC NAMEPLATES (Variables tied to bakery values) */}
        {stage.bindings.length > 0 && (
          <div className="bk-tags-rack">
            {stage.bindings.map((b, idx) => (
              <div
                key={`${b.name}-${idx}`}
                className="bk-tag-pair"
                style={{ animationDelay: `${idx * 90}ms` }}
              >
                <span className="bk-tag-key">{b.name}</span>
                <span className="bk-tag-beam" aria-hidden="true" />
                {b.oldValue && (
                  <span className="bk-tag-old" title="旧值">
                    {b.oldValue}
                  </span>
                )}
                <span className={`bk-tag-val is-${b.pyType}`}>{b.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* MIDDLE CHARACTER ZONE: Robot Baker + Animated Voice Waves + Speech */}
        <div className="bk-character-row">
          <button
            type="button"
            className={`bk-robot-wrap ${isSpeaking ? 'is-speaking' : ''}`}
            onClick={handleReplaySpeech}
            title="点击让机器人朗读当前输出内容"
            aria-label="让机器人朗读输出内容"
          >
            <RobotBakerSvg mood={stage.mood} />
            {isSpeaking && (
              <span className="bk-voice-waves" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            )}
            {stage.skippedComments > 0 && (
              <div className="bk-sticky-note" title="Python 自动跳过的 # 注释">
                # 注释×{stage.skippedComments}
              </div>
            )}
          </button>
          <div className={`bk-bubble ${stage.mood === 'oops' ? 'is-err' : ''}`}>
            <span>{stage.bubble}</span>
            {speechAvailable && (
              <button
                type="button"
                className={`bk-speak-btn ${isSpeaking ? 'is-speaking' : ''}`}
                onClick={handleReplaySpeech}
                title="朗读当前输出内容"
                aria-label="朗读当前输出内容"
              >
                <Volume2 size={13} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* LOWER COUNTER: Wooden Pastry Tray + Digital Price/Scale + Rolling Receipt Printer */}
        <div className="bk-counter-surface">
          <div className="bk-counter-props">
            {/* Wooden Display Tray with Animated Pastries */}
            {showTray && (
              <div className="bk-tray-box">
                <div className="bk-tray-rim">
                  {stage.trayCount === 0 && stage.soldCount === 0 ? (
                    <div className="bk-tray-zero">售罄 · 0 个</div>
                  ) : (
                    <div className="bk-tray-pastry-grid">
                      {Array.from({ length: visibleSlots }).map((_, i) => {
                        if (i < stage.trayCount) {
                          const isAdded =
                            stage.addedCount > 0 && i >= stage.trayCount - stage.addedCount;
                          return (
                            <PastrySvg
                              key={i}
                              kind={stage.pastryKind}
                              state={isAdded ? 'added' : 'normal'}
                              delayMs={i * 55}
                            />
                          );
                        }
                        if (i < stage.trayCount + stage.soldCount) {
                          return (
                            <PastrySvg
                              key={i}
                              kind={stage.pastryKind}
                              state="sold"
                              delayMs={i * 55}
                            />
                          );
                        }
                        return null;
                      })}
                    </div>
                  )}
                </div>
                <div className="bk-tray-plaque">
                  {stage.pastryName} · <strong>{stage.trayCount}</strong> 个
                </div>
              </div>
            )}

            {/* Right Counter Gadgets: Price Stand, Kitchen Scale, Receipt Printer */}
            {(stage.priceDisplay || stage.weightDisplay || stage.receiptLines.length > 0) && (
              <div className="bk-gadgets-col">
                {stage.priceDisplay && (
                  <div className="bk-price-stand">
                    <span className="bk-gadget-label">单价牌</span>
                    <div className="bk-price-nums">
                      {stage.oldPriceDisplay && (
                        <s className="bk-price-old">¥{stage.oldPriceDisplay}</s>
                      )}
                      <strong className="bk-price-now">¥{stage.priceDisplay}</strong>
                    </div>
                  </div>
                )}

                {stage.weightDisplay && (
                  <div className="bk-scale-widget">
                    <span className="bk-gadget-label">电子秤 (float)</span>
                    <div className="bk-scale-screen">{stage.weightDisplay} g</div>
                  </div>
                )}

                {stage.receiptLines.length > 0 && (
                  <div className={`bk-printer ${stage.receiptAlarm ? 'is-alarm' : ''}`}>
                    <div className="bk-printer-slot">
                      <span>{stage.receiptTitle || '小票机'}</span>
                      {stage.receiptAlarm && <em>⚠️ 账实不符</em>}
                    </div>
                    <div className="bk-paper-slip">
                      {stage.receiptLines.map((ln, i) => (
                        <div key={i} className="bk-paper-line">
                          {ln}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="bk-counter-wood" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};
