import React, { useEffect, useState } from 'react';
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
import type { VisualScenario } from '../types';
import { PineappleBunSvg } from './RobotIllustration';

interface MemoryPointerStageProps {
  scenarios: VisualScenario[];
  onLoadCodeToSandbox: (code: string) => void;
}

const TYPE_STYLE: Record<string, { label: string; color: string }> = {
  str: { label: 'str 字符串', color: '#0b6e5c' },
  int: { label: 'int 整数', color: '#c35216' },
  float: { label: 'float 浮点数', color: '#9c4221' },
  bool: { label: 'bool 布尔值', color: '#5c4b99' },
};

export const MemoryPointerStage: React.FC<MemoryPointerStageProps> = ({
  scenarios,
  onLoadCodeToSandbox,
}) => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const scenario = scenarios[scenarioIdx] ?? scenarios[0];
  const step = scenario.steps[stepIdx] ?? scenario.steps[0];
  const totalSteps = scenario.steps.length;

  useEffect(() => {
    setScenarioIdx(0);
    setStepIdx(0);
    setIsPlaying(false);
  }, [scenarios]);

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
    }, 1800);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSteps]);

  const handleSelectScenario = (idx: number) => {
    setScenarioIdx(idx);
    setStepIdx(0);
    setIsPlaying(false);
    onLoadCodeToSandbox(scenarios[idx].code);
  };

  const codeLines = scenario.code.split('\n');
  const totalBuns = 6;

  return (
    <section className="visual-stage" aria-label="交互式内存与指向可视化舞台">
      <div className="visual-stage__toolbar">
        <div className="scenario-tabs" role="tablist" aria-label="切换实验场景">
          {scenarios.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={idx === scenarioIdx}
              className={`scenario-tab ${idx === scenarioIdx ? 'is-active' : ''} ${
                sc.tag === 'bug' ? 'scenario-tab--bug' : ''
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

      {/* Main animated stage canvas */}
      <div className={`memory-stage ${step.isBugStep ? 'memory-stage--bug' : ''}`}>
        {/* Top Bakery Counter Visual */}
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
                {step.showPhoto === false ? '（照片已收起，靠数据记忆）' : ''}
              </span>
            </div>
            <div className="tray-buns" aria-hidden="true">
              {Array.from({ length: totalBuns }).map((_, idx) => (
                <PineappleBunSvg
                  key={idx}
                  faded={idx >= (step.bunsOnTray ?? 0) || step.showPhoto === false}
                  size={30}
                />
              ))}
            </div>
          </div>
        )}

        {/* Code + Memory Pointer Split */}
        <div className="stage-split">
          <div className="stage-code-panel">
            <div className="mini-panel-title">当前执行代码</div>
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
            <div className="mini-panel-title">
              <span>绿色变量名 → 橙色当前值</span>
            </div>

            {step.values.length === 0 ? (
              <div className="memory-empty">
                注释行不创建任何数据，点「下一步」看 Python 记录第一个值 →
              </div>
            ) : (
              <div className="pointer-board">
                {step.vars.length > 0 && (
                  <div className="vars-col">
                    {step.vars.map((v) => (
                      <div
                        key={v.name}
                        className={`var-sticky var-sticky--${v.highlight ?? 'idle'}`}
                      >
                        <div className="var-sticky__name">{v.name}</div>
                        {v.badge && <div className="var-sticky__badge">{v.badge}</div>}
                        <span className="pointer-arrow" aria-hidden="true">
                          ──▶
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="values-col">
                  {step.values.map((val) => {
                    const typeInfo = TYPE_STYLE[val.pyType];
                    const pointedBy = step.vars
                      .filter((v) => v.targetId === val.id)
                      .map((v) => v.name);
                    return (
                      <div
                        key={val.id}
                        className={`value-card value-card--${val.highlight ?? 'idle'}`}
                      >
                        <div className="value-card__top">
                          <span
                            className="type-chip"
                            style={{ backgroundColor: typeInfo.color }}
                          >
                            {typeInfo.label}
                          </span>
                          {pointedBy.length > 0 && (
                            <span className="pointed-chip">
                              ← {pointedBy.join(', ')}
                            </span>
                          )}
                        </div>
                        <div className="value-card__val">
                          {val.value}
                          {val.unit && <span className="value-card__unit">{val.unit}</span>}
                        </div>
                        {val.label && <div className="value-card__label">{val.label}</div>}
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

        {/* Live caption banner */}
        <div className="stage-caption" aria-live="polite">
          <div className="stage-caption__headline">{step.caption}</div>
          <p className="stage-caption__detail">{step.detail}</p>
        </div>
      </div>

      {/* Stepper transport controls */}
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
