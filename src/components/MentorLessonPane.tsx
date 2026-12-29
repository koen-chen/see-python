import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  KeyRound,
  Lightbulb,
  Play,
  Sparkles,
} from 'lucide-react';
import type {
  Chapter,
  ChapterGuide,
  Episode,
  GuidedStep,
  PauseQuiz,
  TextbookLesson,
} from '../types';

interface MentorLessonPaneProps {
  chapter: Chapter;
  chapterGuide?: ChapterGuide;
  episode: Episode;
  textbook?: TextbookLesson;
  episodeQuiz?: PauseQuiz;
  guidedSteps: GuidedStep[];
  guideStepIdx: number;
  quizChoiceId: string | null;
  passedExercises: string[];
  hasPrevEpisode: boolean;
  hasNextEpisode: boolean;
  onSelectGuideStep: (idx: number) => void;
  onTriggerStepDemo: (idx: number) => void;
  onPickQuizOption: (optionId: string, isCorrect: boolean) => void;
  onLoadAndRunCode: (code: string, exerciseMode?: boolean) => void;
  onLoadCodeOnly: (code: string, exerciseMode?: boolean) => void;
  onPrevEpisode: () => void;
  onFinishAndNext: () => void;
  onSelectEpisode: (episodeId: number) => void;
}

type ReadingMode = 'steps' | 'full';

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

function renderMentorText(text: string): React.ReactNode {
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

export const MentorLessonPane: React.FC<MentorLessonPaneProps> = ({
  chapter,
  chapterGuide,
  episode,
  textbook,
  episodeQuiz,
  guidedSteps,
  guideStepIdx,
  quizChoiceId,
  passedExercises,
  hasPrevEpisode,
  hasNextEpisode,
  onSelectGuideStep,
  onTriggerStepDemo,
  onPickQuizOption,
  onLoadAndRunCode,
  onLoadCodeOnly,
  onPrevEpisode,
  onFinishAndNext,
  onSelectEpisode,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [readingMode, setReadingMode] = useState<ReadingMode>('steps');
  const [revealedOutputs, setRevealedOutputs] = useState<Record<string, boolean>>({});
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [roadmapOpen, setRoadmapOpen] = useState(false);

  useEffect(() => {
    setRevealedOutputs({});
    setHintLevel(0);
    setRoadmapOpen(false);
  }, [episode.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [episode.id, guideStepIdx, readingMode]);

  const curGuide = guidedSteps[guideStepIdx] ?? guidedSteps[0];
  const totalG = guidedSteps.length;
  const isLast = guideStepIdx >= totalG - 1;
  const primaryExercise = textbook?.exercises[0];
  const isExercisePassed = primaryExercise
    ? passedExercises.includes(primaryExercise.id)
    : false;
  const curRole = chapterGuide?.learningPath.find((r) => r.episodeId === episode.id);

  const toggleOutput = (key: string) => {
    setRevealedOutputs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderCodeCard = (
    key: string,
    code: string,
    caption?: string,
    output?: string,
    demoStepIdx?: number
  ) => {
    const isRevealed = !!revealedOutputs[key];
    return (
      <div className="mentor-code-card">
        <div className="mentor-code-card__head">
          <span>{caption || 'Python 示例代码'}</span>
          <div className="mentor-code-card__btns">
            {demoStepIdx !== undefined && (
              <button
                type="button"
                className="mentor-mini-btn"
                onClick={() => onTriggerStepDemo(demoStepIdx)}
              >
                3D 演示
              </button>
            )}
            <button
              type="button"
              className="mentor-run-btn"
              onClick={() => onLoadAndRunCode(code, false)}
            >
              <Play size={12} aria-hidden="true" />
              载入右侧并运行
            </button>
          </div>
        </div>
        <pre className="mentor-code-card__pre">
          <code>{code}</code>
        </pre>
        {output && (
          <div className="mentor-predict-box">
            <button
              type="button"
              className="mentor-predict-toggle"
              onClick={() => toggleOutput(key)}
            >
              {isRevealed ? (
                <>
                  <EyeOff size={13} aria-hidden="true" />
                  收起预期输出
                </>
              ) : (
                <>
                  <Eye size={13} aria-hidden="true" />
                  先在脑中预测输出，再点此核对结果（或点上方直接运行）
                </>
              )}
            </button>
            {isRevealed && <pre className="mentor-predict-out">{output}</pre>}
          </div>
        )}
      </div>
    );
  };

  const renderQuizBlock = (quiz: PauseQuiz) => (
    <div className="spatial-quiz">
      <div className="mentor-quiz-head">
        <HelpCircle size={15} aria-hidden="true" />
        <span>第 1 关 · 导师随堂诊断</span>
      </div>
      <div className="spatial-quiz__prompt">{quiz.prompt}</div>
      <div className="spatial-quiz__opts">
        {quiz.options.map((o) => {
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
            quiz.options.find((o) => o.id === quizChoiceId)?.isCorrect
              ? 'is-ok'
              : 'is-err'
          }`}
          aria-live="polite"
        >
          {quiz.options.find((o) => o.id === quizChoiceId)?.feedback}
        </div>
      )}
    </div>
  );

  const renderExerciseBlock = () => {
    if (!primaryExercise) return null;
    return (
      <div
        className={`mentor-exercise-card ${isExercisePassed ? 'is-passed' : ''}`}
      >
        <div className="mentor-exercise-card__head">
          <div className="mentor-exercise-card__title">
            <Sparkles size={15} aria-hidden="true" />
            <span>第 2 关 · 动手写代码验证</span>
          </div>
          {isExercisePassed ? (
            <span className="sp-pass">
              <CheckCircle2 size={14} aria-hidden="true" /> 已验收通过
            </span>
          ) : (
            <span className="sp-todo">右侧代码台实时自动判题</span>
          )}
        </div>

        <div className="mentor-exercise-card__name">{primaryExercise.title}</div>
        <p className="mentor-prose">{renderMentorText(primaryExercise.goal)}</p>

        <div className="mentor-exercise-actions">
          <button
            type="button"
            className="mentor-run-btn"
            onClick={() => onLoadCodeOnly(primaryExercise.starterCode, true)}
          >
            <Play size={12} aria-hidden="true" />
            把练习模板填入右侧
          </button>

          {hintLevel === 0 && (
            <button
              type="button"
              className="mentor-hint-btn"
              onClick={() => setHintLevel(1)}
            >
              <Lightbulb size={13} aria-hidden="true" />
              需要提示？看提示 1（思路）
            </button>
          )}
          {hintLevel === 1 && (
            <button
              type="button"
              className="mentor-hint-btn"
              onClick={() => setHintLevel(2)}
            >
              <Lightbulb size={13} aria-hidden="true" />
              再看提示 2（语法与预期输出）
            </button>
          )}
          {hintLevel >= 2 && (
            <button
              type="button"
              className="mentor-hint-btn"
              onClick={() => {
                setHintLevel(3);
                onLoadCodeOnly(primaryExercise.solutionCode, true);
              }}
            >
              <KeyRound size={13} aria-hidden="true" />
              载入参考答案到右侧
            </button>
          )}
        </div>

        {hintLevel >= 1 && textbook && (
          <div className="mentor-hint-box">
            <strong>💡 提示 1（解题思路）：</strong>
            {textbook.takeaway}
          </div>
        )}
        {hintLevel >= 2 && textbook && (
          <div className="mentor-hint-box">
            <strong>🧩 提示 2（关键语法 & 目标输出）：</strong>
            <div className="mentor-hint-syntax">
              {textbook.syntaxCards.map((sc) => (
                <code key={sc.syntax}>{sc.syntax}</code>
              ))}
            </div>
            <pre className="mentor-predict-out">{primaryExercise.expectedOutput}</pre>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="mentor-pane" aria-label="导师完整知识点讲义区">
      {/* Header: Episode title, Chapter roadmap toggle & Inline Reading Mode Switch */}
      <div className="mentor-pane__head">
        <div className="mentor-pane__eyebrow">
          <span className="mentor-ep-badge">{episode.code}</span>
          {curRole && <span className="mentor-role-chip">{curRole.stageTag}</span>}
          <span className="mentor-zone-chip">场景：{chapter.zone}</span>
          <div className="mentor-pane__head-tools">
            {chapterGuide && (
              <button
                type="button"
                className={`mentor-text-btn ${roadmapOpen ? 'is-active' : ''}`}
                onClick={() => setRoadmapOpen((v) => !v)}
              >
                {roadmapOpen ? '收起路线' : '本章路线'}
              </button>
            )}
            <div className="mentor-mode-switch" role="tablist" aria-label="切换阅读方式">
              <button
                type="button"
                role="tab"
                aria-selected={readingMode === 'steps'}
                className={readingMode === 'steps' ? 'is-active' : ''}
                onClick={() => setReadingMode('steps')}
              >
                分步精讲
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={readingMode === 'full'}
                className={readingMode === 'full' ? 'is-active' : ''}
                onClick={() => setReadingMode('full')}
              >
                全文通读
              </button>
            </div>
          </div>
        </div>

        <h1 className="mentor-pane__title">{episode.title}</h1>

        {/* Collapsible Chapter 5-step Progression Strip */}
        {roadmapOpen && chapterGuide && (
          <div className="mentor-roadmap-drawer">
            <div className="mentor-roadmap-drawer__prereq">
              前置知识：{chapterGuide.prerequisites}
            </div>
            <div className="mentor-roadmap-drawer__model">
              <strong>核心心智模型：</strong>
              {renderMentorText(chapterGuide.keyMentalModel)}
            </div>
            <div className="mentor-roadmap-pills">
              {chapterGuide.learningPath.map((item) => (
                <button
                  key={item.episodeId}
                  type="button"
                  className={`mentor-roadmap-pill ${
                    item.episodeId === episode.id ? 'is-current' : ''
                  }`}
                  onClick={() => {
                    onSelectEpisode(item.episodeId);
                    setRoadmapOpen(false);
                  }}
                >
                  <span>
                    {String(item.episodeId).padStart(3, '0')} · {item.stageTag}
                  </span>
                  <small>{item.focus}</small>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Numbered Progressive Stepper (shown in step-by-step mode) */}
        {readingMode === 'steps' && (
          <div className="mentor-stepper" role="tablist" aria-label="本节循序学习步骤">
            {guidedSteps.map((gs, idx) => {
              const shortLabel = gs.badge.replace(/^第\s*\d+\s*步\s*·\s*/, '');
              const stateCls =
                idx === guideStepIdx ? 'is-current' : idx < guideStepIdx ? 'is-done' : '';
              return (
                <button
                  key={gs.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === guideStepIdx}
                  className={`mentor-step-tab ${stateCls}`}
                  onClick={() => onSelectGuideStep(idx)}
                >
                  <span className="mentor-step-tab__num">
                    {idx < guideStepIdx ? '✓' : idx + 1}
                  </span>
                  <span className="mentor-step-tab__label">{shortLabel}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Scrollable Lesson Reading Body */}
      <div ref={scrollRef} className="mentor-pane__body">
        {readingMode === 'steps' && curGuide ? (
          <>
            <div className="mentor-step-header">
              <span className="mentor-step-kicker">{curGuide.badge}</span>
              <h2 className="mentor-step-heading">{curGuide.title}</h2>
            </div>

            <p className="mentor-prose">{renderMentorText(curGuide.explain)}</p>

            {curGuide.extraParagraphs?.map((para, pi) => (
              <p key={pi} className="mentor-prose">
                {renderMentorText(para)}
              </p>
            ))}

            {curGuide.mentorTip && (
              <div className="spatial-mentor-tip">
                <strong>导师点拨：</strong>
                {renderMentorText(curGuide.mentorTip)}
              </div>
            )}

            {curGuide.objectives && curGuide.objectives.length > 0 && (
              <div className="spatial-objectives">
                <div className="spatial-sublabel">本节学完你能做到</div>
                <ul>
                  {curGuide.objectives.map((obj, oi) => (
                    <li key={oi}>{renderMentorText(obj)}</li>
                  ))}
                </ul>
              </div>
            )}

            {curGuide.syntaxCards && curGuide.syntaxCards.length > 0 && (
              <div className="spatial-syntax-grid">
                <div className="spatial-sublabel">本节核心语法速览</div>
                {curGuide.syntaxCards.map((sc) => (
                  <div key={sc.syntax} className="spatial-syntax-row">
                    <code>{sc.syntax}</code>
                    <span>{sc.meaning}</span>
                  </div>
                ))}
              </div>
            )}

            {curGuide.bullets && curGuide.bullets.length > 0 && (
              <ul className="spatial-bullets">
                {curGuide.bullets.map((b, bi) => (
                  <li key={bi}>{renderMentorText(b)}</li>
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
                          {renderMentorText(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {curGuide.table.rows.map((r, ri) => (
                      <tr key={ri}>
                        {r.map((cell, ci) => (
                          <td key={ci}>{renderMentorText(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {curGuide.codePreview &&
              renderCodeCard(
                `step-${episode.id}-${guideStepIdx}`,
                curGuide.codePreview.code,
                curGuide.codePreview.caption,
                curGuide.codePreview.output,
                curGuide.demoLabel ? guideStepIdx : undefined
              )}

            {!curGuide.codePreview &&
              (curGuide.demoLabel || curGuide.actionCode) &&
              !isLast && (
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
                      className="mentor-run-btn"
                      onClick={() => onLoadAndRunCode(curGuide.actionCode!, false)}
                    >
                      <Play size={12} aria-hidden="true" />
                      载入右侧并运行
                    </button>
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
                    <div className="spatial-mistake__why">{renderMentorText(m.reason)}</div>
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

            {curGuide.quickQuiz && renderQuizBlock(curGuide.quickQuiz)}

            {isLast && renderExerciseBlock()}
          </>
        ) : textbook ? (
          /* FULL CONTINUOUS INLINE READING MODE (Zero modal needed!) */
          <div className="mentor-full-flow">
            <div className="mentor-full-lead">
              <p className="mentor-prose">{renderMentorText(textbook.summaryOneLiner)}</p>
              <p className="mentor-full-city">{renderMentorText(textbook.cityConnection)}</p>
            </div>

            {chapterGuide && (
              <div className="spatial-mentor-tip">
                <strong>本章心智模型：</strong>
                {renderMentorText(chapterGuide.keyMentalModel)}
              </div>
            )}

            {textbook.objectives.length > 0 && (
              <div className="spatial-objectives">
                <div className="spatial-sublabel">本节学完你能做到</div>
                <ul>
                  {textbook.objectives.map((obj, oi) => (
                    <li key={oi}>{renderMentorText(obj)}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="spatial-syntax-grid">
              <div className="spatial-sublabel">本节核心语法速览</div>
              {textbook.syntaxCards.map((sc) => (
                <div key={sc.syntax} className="spatial-syntax-row">
                  <code>{sc.syntax}</code>
                  <span>{sc.meaning}</span>
                </div>
              ))}
            </div>

            {textbook.sections.map((sec, sIdx) => (
              <section key={sec.heading} className="mentor-full-section">
                <h2 className="mentor-step-heading">{sec.heading}</h2>
                {sec.paragraphs?.map((p, pi) => (
                  <p key={pi} className="mentor-prose">
                    {renderMentorText(p)}
                  </p>
                ))}
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="spatial-bullets">
                    {sec.bullets.map((b, bi) => (
                      <li key={bi}>{renderMentorText(b)}</li>
                    ))}
                  </ul>
                )}
                {sec.table && (
                  <div className="spatial-table-scroll">
                    <table className="spatial-compact-table">
                      <thead>
                        <tr>
                          {sec.table.headers.map((h, hi) => (
                            <th key={hi} scope="col">
                              {renderMentorText(h)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sec.table.rows.map((r, ri) => (
                          <tr key={ri}>
                            {r.map((cell, ci) => (
                              <td key={ci}>{renderMentorText(cell)}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {sec.code &&
                  renderCodeCard(
                    `full-${episode.id}-sec-${sIdx}`,
                    sec.code.code,
                    sec.code.caption,
                    sec.code.output
                  )}
              </section>
            ))}

            {textbook.mistakes.length > 0 && (
              <section className="mentor-full-section">
                <h2 className="mentor-step-heading">常见错误对照</h2>
                <div className="spatial-mistakes-stack">
                  {textbook.mistakes.map((m) => (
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
                      <div className="spatial-mistake__why">{renderMentorText(m.reason)}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {episodeQuiz && renderQuizBlock(episodeQuiz)}
            {renderExerciseBlock()}

            <div className="spatial-takeaway">
              <strong>本节核心心法：</strong>
              {textbook.takeaway}
            </div>
          </div>
        ) : null}
      </div>

      {/* Fixed Bottom Navigation Footer */}
      <div className="mentor-pane__foot">
        {readingMode === 'steps' ? (
          <>
            <button
              type="button"
              className="btn-secondary btn-sm"
              disabled={guideStepIdx === 0}
              onClick={() => onSelectGuideStep(Math.max(0, guideStepIdx - 1))}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              上一步
            </button>

            <span className="mentor-foot-counter">
              第 {guideStepIdx + 1} / {totalG} 步
            </span>

            {isLast ? (
              <button
                type="button"
                className="btn-primary btn-sm mentor-finish-btn"
                onClick={onFinishAndNext}
              >
                {hasNextEpisode ? '✓ 掌握本节 · 下一节' : '✓ 标记掌握本节'}
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => onSelectGuideStep(Math.min(totalG - 1, guideStepIdx + 1))}
              >
                下一步
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            )}
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn-secondary btn-sm"
              disabled={!hasPrevEpisode}
              onClick={onPrevEpisode}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              上一节
            </button>

            <span className="mentor-foot-counter">全文通读模式</span>

            <button
              type="button"
              className="btn-primary btn-sm mentor-finish-btn"
              onClick={onFinishAndNext}
            >
              {hasNextEpisode ? '✓ 掌握本节 · 下一节' : '✓ 标记掌握本节'}
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </section>
  );
};
