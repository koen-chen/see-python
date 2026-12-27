import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Camera,
  CameraOff,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Receipt,
  RotateCcw,
} from 'lucide-react';
import type { VisualScenario, VisualStep } from '../types';
import { PineappleBunSvg } from './RobotIllustration';

interface MemoryPointerStageProps {
  scenarios: VisualScenario[];
  onLoadCodeToSandbox: (code: string) => void;
  onStepChange?: (step: VisualStep) => void;
}

interface ArrowLine {
  id: string;
  d: string;
  endX: number;
  endY: number;
  stale: boolean;
  active: boolean;
}

const TYPE_LABEL: Record<string, string> = {
  str: 'str',
  int: 'int',
  float: 'float',
  bool: 'bool',
};

export const MemoryPointerStage: React.FC<MemoryPointerStageProps> = ({
  scenarios,
  onLoadCodeToSandbox,
  onStepChange,
}) => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [arrows, setArrows] = useState<ArrowLine[]>([]);

  const boardRef = useRef<HTMLDivElement>(null);
  const varRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const valRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const scenario = scenarios[scenarioIdx] ?? scenarios[0];
  const step = scenario.steps[stepIdx] ?? scenario.steps[0];
  const totalSteps = scenario.steps.length;

  useEffect(() => {
    setScenarioIdx(0);
    setStepIdx(0);
    setIsPlaying(false);
  }, [scenarios]);

  useEffect(() => {
    onStepChange?.(step);
  }, [step, onStepChange]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= totalSteps) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1850);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSteps]);

  // Compute exact SVG cubic Bezier paths from each variable block to its value block
  useLayoutEffect(() => {
    const computeArrows = () => {
      const board = boardRef.current;
      if (!board) return;
      const bRect = board.getBoundingClientRect();
      const next: ArrowLine[] = [];

      for (const v of step.vars) {
        const fromEl = varRefs.current[v.name];
        const toEl = valRefs.current[v.targetId];
        if (!fromEl || !toEl) continue;

        const fRect = fromEl.getBoundingClientRect();
        const tRect = toEl.getBoundingClientRect();

        // Only draw horizontal Bezier arrows when side-by-side
        if (tRect.left < fRect.right - 8) continue;

        const x1 = fRect.right - bRect.left;
        const y1 = fRect.top + fRect.height / 2 - bRect.top;
        const x2 = tRect.left - bRect.left - 4;
        const y2 = tRect.top + tRect.height / 2 - bRect.top;
        const dx = Math.max(24, (x2 - x1) * 0.55);

        next.push({
          id: `${v.name}-${v.targetId}`,
          d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
          endX: x2,
          endY: y2,
          stale: v.highlight === 'stale',
          active: v.highlight === 'new' || v.highlight === 'updated' || v.highlight === 'read',
        });
      }
      setArrows(next);
    };

    computeArrows();
    window.addEventListener('resize', computeArrows);
    return () => window.removeEventListener('resize', computeArrows);
  }, [step]);

  const handleSelectScenario = (idx: number) => {
    setScenarioIdx(idx);
    setStepIdx(0);
    setIsPlaying(false);
    onLoadCodeToSandbox(scenarios[idx].code);
  };

  const codeLines = scenario.code.split('\n');

  return (
    <section className="visual-stage" aria-label="交互式内存与指向可视化舞台">
      <div className="visual-stage__toolbar">
        <div className="segmented-control" role="tablist" aria-label="切换实验场景">
          {scenarios.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={idx === scenarioIdx}
              className={`${idx === scenarioIdx ? 'is-active' : ''} ${
                sc.tag === 'bug' ? 'is-bug-tab' : ''
              }`}
              onClick={() => handleSelectScenario(idx)}
            >
              {sc.tag === 'bug' && <AlertTriangle size={13} aria-hidden="true" />}
              {sc.label}
            </button>
          ))}
        </div>

        <div className="step-counter" aria-live="polite">
          步骤 <strong>{stepIdx + 1}</strong> / {totalSteps}
        </div>
      </div>

      <div className={`memory-stage ${step.isBugStep ? 'memory-stage--bug' : ''}`}>
        {typeof step.bunsOnTray === 'number' && (
          <div className="bakery-tray-bar">
            <div className="tray-label">
              {step.showPhoto === false ? (
                <CameraOff size={15} aria-hidden="true" />
              ) : (
                <Camera size={15} aria-hidden="true" />
              )}
              <span>
                柜台实物盘：<strong>{step.bunsOnTray}</strong> 个菠萝包
                {step.showPhoto === false ? '（照片收起，靠数据记忆）' : ''}
              </span>
            </div>
            <div className="tray-buns" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, idx) => (
                <PineappleBunSvg
                  key={idx}
                  faded={idx >= (step.bunsOnTray ?? 0) || step.showPhoto === false}
                  size={30}
                />
              ))}
            </div>
          </div>
        )}

        <div className="stage-split">
          <div className="stage-code-panel">
            <div className="mini-panel-title">当前执行行</div>
            <ol className="trace-code-list">
              {codeLines.map((line, i) => {
                const lineNum = i + 1;
                const active = lineNum === step.line;
                return (
                  <li
                    key={lineNum}
                    className={`trace-code-line ${active ? 'is-active' : ''} ${
                      active && step.isBugStep ? 'is-bug' : ''
                    }`}
                  >
                    <span className="line-no">{lineNum}</span>
                    <code>{line || ' '}</code>
                  </li>
                );
              })}
            </ol>

            {step.consoleLines.length > 0 && (
              <div className="mini-console">
                <span className="mini-console__label">屏幕输出</span>
                <pre>{step.consoleLines.join('\n')}</pre>
              </div>
            )}
          </div>

          <div className="stage-memory-panel">
            <div className="mini-panel-title">变量便签与内存值指向</div>

            {step.values.length === 0 ? (
              <div className="memory-empty">
                注释行不创建任何数据，点「下一步」看 Python 建起第一个值
              </div>
            ) : (
              <div className="pointer-board" ref={boardRef}>
                {/* Dynamic SVG Bezier Pointer Overlay */}
                <svg className="pointer-svg-layer" aria-hidden="true">
                  {arrows.map((a) => (
                    <g key={a.id}>
                      <path
                        d={a.d}
                        fill="none"
                        stroke={a.stale ? '#E85D2A' : '#0C8C6C'}
                        strokeWidth={a.active ? 2.8 : 2}
                        strokeDasharray={a.stale ? '5 4' : undefined}
                      />
                      <polygon
                        points={`${a.endX + 4},${a.endY} ${a.endX - 5},${a.endY - 4.5} ${a.endX - 5},${a.endY + 4.5}`}
                        fill={a.stale ? '#E85D2A' : '#0C8C6C'}
                      />
                    </g>
                  ))}
                </svg>

                {step.vars.length > 0 && (
                  <div className="vars-col">
                    {step.vars.map((v) => (
                      <div
                        key={v.name}
                        ref={(el) => {
                          varRefs.current[v.name] = el;
                        }}
                        className={`var-sticky var-sticky--${v.highlight ?? 'idle'}`}
                      >
                        <div className="var-sticky__name">{v.name}</div>
                        {v.badge && <div className="var-sticky__badge">{v.badge}</div>}
                      </div>
                    ))}
                  </div>
                )}

                <div className="values-col">
                  {step.values.map((val) => {
                    const pointedBy = step.vars
                      .filter((v) => v.targetId === val.id)
                      .map((v) => v.name);
                    return (
                      <div
                        key={val.id}
                        ref={(el) => {
                          valRefs.current[val.id] = el;
                        }}
                        className={`value-card value-card--${val.highlight ?? 'idle'}`}
                      >
                        <div className="value-card__top">
                          <span className="value-card__type">
                            {TYPE_LABEL[val.pyType]}
                          </span>
                          {pointedBy.length > 0 && (
                            <span className="pointed-text">
                              ← {pointedBy.join(', ')}
                            </span>
                          )}
                        </div>
                        <div className="value-card__val">
                          {val.value}
                          {val.unit && (
                            <span className="value-card__unit">{val.unit}</span>
                          )}
                        </div>
                        {val.label && (
                          <div className="value-card__label">{val.label}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {(step.calculator || step.receipt) && (
              <div className="stage-widgets">
                {step.calculator && (
                  <div
                    className={`stage-widget ${
                      step.isBugStep ? 'stage-widget--warn' : 'stage-widget--calc'
                    }`}
                  >
                    <Calculator size={15} aria-hidden="true" />
                    <span>{step.calculator}</span>
                  </div>
                )}
                {step.receipt && (
                  <div className="stage-widget stage-widget--receipt">
                    <Receipt size={15} aria-hidden="true" />
                    <span>
                      <strong>{step.receipt.label}：</strong>
                      {step.receipt.value}
                      {step.receipt.note ? `（${step.receipt.note}）` : ''}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="stage-caption" aria-live="polite">
          <div className="stage-caption__headline">{step.caption}</div>
          <p className="stage-caption__detail">{step.detail}</p>
        </div>
      </div>

      <div className="stage-controls">
        <button
          type="button"
          className="btn-secondary btn-sm"
          disabled={stepIdx === 0}
          onClick={() => {
            setIsPlaying(false);
            setStepIdx((s) => Math.max(0, s - 1));
          }}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          上一步
        </button>

        <button
          type="button"
          className="btn-primary btn-sm"
          onClick={() => {
            if (stepIdx + 1 >= totalSteps) {
              setStepIdx(0);
              setIsPlaying(true);
            } else {
              setIsPlaying((p) => !p);
            }
          }}
        >
          {isPlaying ? (
            <>
              <Pause size={15} aria-hidden="true" />
              暂停演示
            </>
          ) : (
            <>
              <Play size={15} aria-hidden="true" />
              {stepIdx + 1 >= totalSteps ? '重播动画' : '自动步进'}
            </>
          )}
        </button>

        <button
          type="button"
          className="btn-secondary btn-sm"
          disabled={stepIdx + 1 >= totalSteps}
          onClick={() => {
            setIsPlaying(false);
            setStepIdx((s) => Math.min(totalSteps - 1, s + 1));
          }}
        >
          下一步
          <ChevronRight size={16} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="btn-ghost btn-sm"
          onClick={() => {
            setIsPlaying(false);
            setStepIdx(0);
          }}
        >
          <RotateCcw size={14} aria-hidden="true" />
          重置
        </button>
      </div>
    </section>
  );
};
