import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  GripHorizontal,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import { highlightPythonLine } from '../lib/pythonHighlight';
import type { Episode, GuidedStep, TextbookLesson } from '../types';
import type { SpatialBoardMode } from './LessonWorld3D';

interface DraggableSyntaxBoardProps {
  episode: Episode;
  textbook?: TextbookLesson;
  guidedSteps: GuidedStep[];
  guideStepIdx: number;
  quizChoiceId: string | null;
  hasNextEpisode: boolean;
  boardMode: SpatialBoardMode;
  passedExercises: string[];
  open: boolean;
  onToggleOpen: (open: boolean) => void;
  onSelectGuideStep: (idx: number) => void;
  onTriggerStepDemo: (idx: number) => void;
  onPickQuizOption: (optionId: string, isCorrect: boolean) => void;
  onFinishAndNext: () => void;
  onLoadCode: (code: string) => void;
  onSwitchToSplit: () => void;
}

function renderBoldRichText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="spatial-key-emphasis">
          {renderInlineCodeOnly(part.slice(2, -2))}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="spatial-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderInlineCodeOnly(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((p, i) =>
    p.startsWith('`') && p.endsWith('`') ? (
      <code key={i} className="spatial-inline-code">
        {p.slice(1, -1)}
      </code>
    ) : (
      <React.Fragment key={i}>{p}</React.Fragment>
    )
  );
}

const DEFAULT_POS = { x: 18, y: 112 };

export const DraggableSyntaxBoard: React.FC<DraggableSyntaxBoardProps> = ({
  episode,
  textbook,
  guidedSteps,
  guideStepIdx,
  quizChoiceId,
  hasNextEpisode,
  boardMode,
  passedExercises,
  open,
  onToggleOpen,
  onSelectGuideStep,
  onTriggerStepDemo,
  onPickQuizOption,
  onFinishAndNext,
  onLoadCode,
  onSwitchToSplit,
}) => {
  const [pos, setPos] = useState(DEFAULT_POS);
  const [isDragging, setIsDragging] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [episode.id, guideStepIdx, boardMode]);
  const dragOriginRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const isMoved = pos.x !== DEFAULT_POS.x || pos.y !== DEFAULT_POS.y;

  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
    setIsDragging(true);
  };

  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragOriginRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const panelW = panelRef.current?.offsetWidth ?? 440;
    const panelH = panelRef.current?.offsetHeight ?? 320;
    const maxX = Math.max(12, window.innerWidth - panelW - 12);
    const maxY = Math.max(64, window.innerHeight - panelH - 76);
    const nextX = Math.max(12, Math.min(maxX, drag.origX + (e.clientX - drag.startX)));
    const nextY = Math.max(64, Math.min(maxY, drag.origY + (e.clientY - drag.startY)));
    setPos({ x: nextX, y: nextY });
  };

  const onDragEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragOriginRef.current?.pointerId === e.pointerId) {
      dragOriginRef.current = null;
      setIsDragging(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        className="spatial-reopen-pill"
        onClick={() => onToggleOpen(true)}
      >
        <BookOpen size={15} aria-hidden="true" />
        展开 3D 语法板（第 {guideStepIdx + 1}/{guidedSteps.length} 步）
      </button>
    );
  }

  const curGuide = guidedSteps[guideStepIdx] ?? guidedSteps[0];
  const totalG = guidedSteps.length;
  const isLast = guideStepIdx >= totalG - 1;

  return (
    <section
      ref={panelRef}
      className={`draggable-syntax-board ${isDragging ? 'is-dragging' : ''}`}
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      aria-label="可拖动 3D 循序渐进语法板"
    >
      {/* Draggable Grip Header */}
      <div
        className="spatial-drag-handle"
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
        title="按住此处自由拖动语法板位置，避免遮挡 3D 场景"
      >
        <GripHorizontal size={16} className="drag-grip-icon" aria-hidden="true" />
        <span className="spatial-board__ep">{episode.code}</span>
        <strong className="spatial-drag-title">{episode.title}</strong>

        <div className="spatial-head-tools">
          {isMoved && (
            <button
              type="button"
              className="spatial-icon-btn"
              title="复位到左上角默认位置"
              onClick={() => setPos(DEFAULT_POS)}
            >
              <RotateCcw size={14} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className="spatial-mini-btn"
            onClick={onSwitchToSplit}
          >
            分屏精讲 ↗
          </button>
          <button
            type="button"
            className="spatial-icon-btn"
            title="收起语法板，查看完整 3D 场景"
            aria-label="收起语法板"
            onClick={() => onToggleOpen(false)}
          >
            <Minimize2 size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Content Area with Larger Typography & Highlighted Bold Key Statements */}
      <div ref={bodyRef} className="spatial-board__body">
        {boardMode === 'syntax' && curGuide && (
          <>
            <div className="spatial-stepper" role="tablist" aria-label="循序渐进学习步骤">
              {guidedSteps.map((gs, i) => {
                const stateCls =
                  i === guideStepIdx ? 'is-current' : i < guideStepIdx ? 'is-done' : '';
                return (
                  <button
                    key={gs.id}
                    type="button"
                    role="tab"
                    aria-selected={i === guideStepIdx}
                    className={`spatial-step-pill ${stateCls}`}
                    onClick={() => onSelectGuideStep(i)}
                    title={gs.badge}
                  >
                    <span className="spatial-step-dot">{i < guideStepIdx ? '✓' : i + 1}</span>
                    <span>
                      {i + 1}/{totalG}
                    </span>
                  </button>
                );
              })}
              <span className="spatial-step-badge">{curGuide.badge}</span>
            </div>

            <h2 className="spatial-step-title">{curGuide.title}</h2>
            <p className="spatial-board__desc">{renderBoldRichText(curGuide.explain)}</p>

            {curGuide.extraParagraphs?.map((para, pi) => (
              <p key={pi} className="spatial-board__desc">
                {renderBoldRichText(para)}
              </p>
            ))}

            {curGuide.mentorTip && (
              <div className="spatial-mentor-tip">
                <strong>导师点拨：</strong>
                {renderBoldRichText(curGuide.mentorTip)}
              </div>
            )}

            {curGuide.objectives && curGuide.objectives.length > 0 && (
              <div className="spatial-objectives">
                <div className="spatial-sublabel">本节学习目标</div>
                <ul>
                  {curGuide.objectives.map((obj, oi) => (
                    <li key={oi}>{renderBoldRichText(obj)}</li>
                  ))}
                </ul>
              </div>
            )}

            {curGuide.syntaxCards && curGuide.syntaxCards.length > 0 ? (
              <div className="spatial-syntax-grid">
                <div className="spatial-sublabel">本节核心语法速览</div>
                {curGuide.syntaxCards.map((sc) => (
                  <div key={sc.syntax} className="spatial-syntax-row">
                    <code>{sc.syntax}</code>
                    <span>{sc.meaning}</span>
                  </div>
                ))}
              </div>
            ) : (
              curGuide.syntax && (
                <div className="spatial-syntax-row">
                  <code>{curGuide.syntax.code}</code>
                  <span>{curGuide.syntax.meaning}</span>
                </div>
              )
            )}

            {curGuide.bullets && curGuide.bullets.length > 0 && (
              <ul className="spatial-bullets">
                {curGuide.bullets.map((b, bi) => (
                  <li key={bi}>{renderBoldRichText(b)}</li>
                ))}
              </ul>
            )}

            {curGuide.table && (
              <div className="spatial-table-scroll">
                <table className="spatial-compact-table">
                  <thead>
                    <tr>
                      {curGuide.table.headers.map((h, hi) => (
                        <th key={hi} scope="col">
                          {renderBoldRichText(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {curGuide.table.rows.map((r, ri) => (
                      <tr key={ri}>
                        {r.map((cell, ci) => (
                          <td key={ci}>{renderBoldRichText(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {curGuide.codePreview && (
              <div className="spatial-code-preview">
                {curGuide.codePreview.caption && (
                  <div className="spatial-code-cap">{curGuide.codePreview.caption}</div>
                )}
                <pre>
                  <code>{curGuide.codePreview.code}</code>
                </pre>
                {curGuide.codePreview.output && (
                  <div className="spatial-code-out">
                    <span className="spatial-code-out__label">运行输出</span>
                    <pre>{curGuide.codePreview.output}</pre>
                  </div>
                )}
              </div>
            )}

            {curGuide.mistakesList && curGuide.mistakesList.length > 0 && (
              <div className="spatial-mistakes-stack">
                {curGuide.mistakesList.map((m) => (
                  <div key={m.title} className="spatial-mistake">
                    <div className="spatial-mistake__title">{m.title}</div>
                    {(m.wrongCode || m.rightCode) && (
                      <div className="spatial-mistake__cols">
                        {m.wrongCode && (
                          <div className="sm-wrong">
                            <span className="sm-badge">❌ 错误写法</span>
                            <pre className="sm-pre">{m.wrongCode}</pre>
                          </div>
                        )}
                        {m.rightCode && (
                          <div className="sm-right">
                            <span className="sm-badge">✅ 正确写法</span>
                            <pre className="sm-pre">{m.rightCode}</pre>
                          </div>
                        )}
                      </div>
                    )}
                    <div className="spatial-mistake__why">{renderBoldRichText(m.reason)}</div>
                  </div>
                ))}
              </div>
            )}

            {curGuide.miniCompare && (
              <div className="spatial-mistake__cols">
                <div className="sm-wrong">{curGuide.miniCompare.wrong}</div>
                <div className="sm-right">{curGuide.miniCompare.right}</div>
              </div>
            )}

            {curGuide.quickQuiz && (
              <div className="spatial-quiz">
                <div className="spatial-quiz__prompt">{curGuide.quickQuiz.prompt}</div>
                {curGuide.quickQuiz.code && (
                  <div className="spatial-quiz__code">
                    <pre className="cs-code-pre spatial-quiz__pre">
                      <code className="cs-code-lines">
                        {curGuide.quickQuiz.code.split('\n').map((line, li) => (
                          <span key={li} className="cs-code-line">
                            <span className="cs-code-ln" aria-hidden="true">
                              {li + 1}
                            </span>
                            <span className="cs-code-text">
                              {highlightPythonLine(line)}
                            </span>
                          </span>
                        ))}
                      </code>
                    </pre>
                  </div>
                )}
                <div className="spatial-quiz__opts">
                  {curGuide.quickQuiz.options.map((o) => {
                    const cls =
                      quizChoiceId === o.id
                        ? o.isCorrect
                          ? 'is-correct'
                          : 'is-wrong'
                        : '';
                    return (
                      <button
                        key={o.id}
                        type="button"
                        className={`spatial-quiz-btn ${cls}`}
                        onClick={() => onPickQuizOption(o.id, o.isCorrect)}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
                {quizChoiceId && (
                  <div
                    className={`spatial-quiz__fb ${
                      curGuide.quickQuiz.options.find((o) => o.id === quizChoiceId)?.isCorrect
                        ? 'is-ok'
                        : 'is-err'
                    }`}
                    aria-live="polite"
                  >
                    {curGuide.quickQuiz.options.find((o) => o.id === quizChoiceId)?.feedback}
                  </div>
                )}
              </div>
            )}

            {(curGuide.demoLabel || curGuide.actionCode) && (
              <div className="spatial-step-actions">
                {curGuide.demoLabel && (
                  <button
                    type="button"
                    className="spatial-demo-btn"
                    onClick={() => onTriggerStepDemo(guideStepIdx)}
                  >
                    {curGuide.demoLabel}
                  </button>
                )}
                {curGuide.actionCode && (
                  <button
                    type="button"
                    className="spatial-aux-btn"
                    onClick={() => onLoadCode(curGuide.actionCode!)}
                  >
                    ⌨️ 代码台实操（选做）
                  </button>
                )}
              </div>
            )}

            <div className="spatial-board__foot">
              <button
                type="button"
                className="spatial-mini-btn"
                disabled={guideStepIdx === 0}
                onClick={() => onSelectGuideStep(Math.max(0, guideStepIdx - 1))}
              >
                ← 上一步
              </button>
              {isLast ? (
                <button
                  type="button"
                  className="spatial-next-btn is-finish"
                  onClick={onFinishAndNext}
                >
                  {hasNextEpisode ? '✓ 掌握本节 · 前往下一节 →' : '✓ 标记掌握本节'}
                </button>
              ) : (
                <button
                  type="button"
                  className="spatial-next-btn"
                  onClick={() => onSelectGuideStep(Math.min(totalG - 1, guideStepIdx + 1))}
                >
                  下一步（{guideStepIdx + 2}/{totalG}）→
                </button>
              )}
            </div>
          </>
        )}

        {boardMode === 'mistakes' && (
          <>
            {textbook ? (
              textbook.mistakes.map((m) => (
                <div key={m.title} className="spatial-mistake">
                  <div className="spatial-mistake__title">{m.title}</div>
                  <div className="spatial-mistake__cols">
                    <div className="sm-wrong">
                      <span className="sm-badge">❌ 错误写法</span>
                      <pre className="sm-pre">{m.wrongCode}</pre>
                    </div>
                    <div className="sm-right">
                      <span className="sm-badge">✅ 正确写法</span>
                      <pre className="sm-pre">{m.rightCode}</pre>
                    </div>
                  </div>
                  <div className="spatial-mistake__why">{renderBoldRichText(m.reason)}</div>
                </div>
              ))
            ) : (
              <div className="spatial-mistake">
                <div className="spatial-mistake__title">本节避坑边界与验收核对</div>
                <div className="spatial-mistake__why">
                  {renderBoldRichText(
                    episode.review.boundary ||
                      '注意核对**数据类型与边界条件**，避免隐式类型转换或越界报错。'
                  )}
                </div>
                {episode.review.output && (
                  <div className="spatial-takeaway">
                    预期输出：{renderBoldRichText(episode.review.output)}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {boardMode === 'practice' && (
          <>
            {textbook?.exercises[0] ? (
              <div
                className={`spatial-exercise ${
                  passedExercises.includes(textbook.exercises[0].id) ? 'is-passed' : ''
                }`}
              >
                <div className="spatial-exercise__head">
                  <strong>{textbook.exercises[0].title}</strong>
                  {passedExercises.includes(textbook.exercises[0].id) ? (
                    <span className="sp-pass">✓ 验收通过</span>
                  ) : (
                    <span className="sp-todo">选做 · 代码台实操</span>
                  )}
                </div>
                <p className="spatial-board__desc">
                  {renderBoldRichText(textbook.exercises[0].goal)}
                </p>
                <div className="spatial-exercise__foot">
                  <button
                    type="button"
                    className="spatial-cta-btn"
                    onClick={() => onLoadCode(textbook.exercises[0].starterCode)}
                  >
                    打开代码台填入模板 ▶
                  </button>
                  <button
                    type="button"
                    className="spatial-mini-btn"
                    onClick={() => onLoadCode(textbook.exercises[0].solutionCode)}
                  >
                    看参考答案
                  </button>
                </div>
              </div>
            ) : (
              <div className="spatial-exercise">
                <div className="spatial-exercise__head">
                  <strong>代码台选做实操</strong>
                </div>
                <p className="spatial-board__desc">
                  1. {episode.practiceSteps[0]?.title ?? '运行核心示例'}
                  <br />
                  2. {episode.practiceSteps[1]?.title ?? '修改参数验证边界'}
                </p>
                <div className="spatial-exercise__foot">
                  <button
                    type="button"
                    className="spatial-cta-btn"
                    onClick={() => {
                      const code =
                        episode.practiceSteps[1]?.code ||
                        episode.codeBlocks[1]?.code ||
                        episode.codeBlocks[0]?.code;
                      if (code) onLoadCode(code);
                    }}
                  >
                    打开代码台载入练习 ▶
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
