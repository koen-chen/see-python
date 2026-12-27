import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  Eye,
  EyeOff,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Target,
  XCircle,
} from 'lucide-react';
import type { Chapter, ContentBlock, Episode } from '../types';
import type { PyRunResult } from '../lib/pyodideRunner';
import type { WorldThemeMode } from '../lib/threeHelpers';
import { CH01_VISUALS } from '../data/ch01Visuals';
import { TEXTBOOK_CH01 } from '../data/textbookCh01';
import { LessonWorld3D } from './LessonWorld3D';
import { PythonSandbox } from './PythonSandbox';

interface LessonStudioProps {
  chapter: Chapter;
  chapterEpisodes: Episode[];
  episode: Episode;
  isCompleted: boolean;
  isQuizSolved: boolean;
  totalEpisodes: number;
  themeMode: WorldThemeMode;
  onNavigateHome: () => void;
  onSelectEpisode: (episodeId: number) => void;
  onToggleComplete: (episodeId: number) => void;
  onSolveQuiz: (episodeId: number) => void;
}

type TutorialTab = 'learn' | 'mistakes' | 'practice';

function renderRichText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const LessonStudio: React.FC<LessonStudioProps> = ({
  chapter,
  chapterEpisodes,
  episode,
  isCompleted,
  isQuizSolved,
  totalEpisodes,
  themeMode,
  onSelectEpisode,
  onToggleComplete,
  onSolveQuiz,
}) => {
  const visualConfig = CH01_VISUALS[episode.id];
  const textbook = TEXTBOOK_CH01[episode.id];
  const scenarios = visualConfig?.scenarios ?? [];

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [qaSold, setQaSold] = useState(0);
  const [liveRun, setLiveRun] = useState<PyRunResult | null>(null);
  const [resetCamSignal, setResetCamSignal] = useState(0);

  const initialCode =
    textbook?.sections.find((s) => s.code)?.code?.code ??
    scenarios[0]?.code ??
    episode.codeBlocks[0]?.code ??
    chapter.workCode ??
    '# 在这里输入 Python 代码';

  const [sandboxCode, setSandboxCode] = useState(initialCode);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TutorialTab>('learn');
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [passedExercises, setPassedExercises] = useState<string[]>([]);
  const [showLeftHud, setShowLeftHud] = useState(true);
  const [showRightHud, setShowRightHud] = useState(true);

  useEffect(() => {
    const cfg = CH01_VISUALS[episode.id];
    const tb = TEXTBOOK_CH01[episode.id];
    const nextCode =
      tb?.sections.find((s) => s.code)?.code?.code ??
      cfg?.scenarios?.[0]?.code ??
      episode.codeBlocks[0]?.code ??
      chapter.workCode ??
      '# 在这里输入 Python 代码';
    setScenarioIdx(0);
    setStepIdx(0);
    setIsPlaying(false);
    setQaSold(0);
    setLiveRun(null);
    setSandboxCode(nextCode);
    setSelectedOption(null);
    setActiveTab('learn');
    setCheckedSteps([]);
    setPassedExercises([]);
  }, [episode.id, episode.codeBlocks, chapter.workCode]);

  const activeScenario = scenarios[scenarioIdx];
  const activeStep = activeScenario?.steps[stepIdx];
  const totalSteps = activeScenario?.steps.length ?? 0;

  useEffect(() => {
    if (!isPlaying || totalSteps === 0) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= totalSteps) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1900);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSteps]);

  const handleChooseQuiz = (optId: string, isCorrect: boolean) => {
    setSelectedOption(optId);
    if (isCorrect) onSolveQuiz(episode.id);
  };

  const toggleStepCheck = (idx: number) => {
    setCheckedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleQaSold = (n: number) => {
    setQaSold(n);
    setLiveRun(null);
    setSandboxCode(`price = 10
stock = 6
sold = ${n}
stock = stock - sold
print("剩余库存:", stock)
print("剩余货值:", price * stock)`);
    if (n > 0 && !isCompleted) {
      onToggleComplete(episode.id);
    }
  };

  const handleSandboxRunResult = (res: PyRunResult) => {
    setLiveRun(res);
    if (res.ok && episode.id === 5) {
      const soldVar = res.vars.find((v) => v.name === 'sold');
      if (typeof soldVar?.numericValue === 'number') {
        setQaSold(Math.max(0, Math.min(6, Math.round(soldVar.numericValue))));
      }
    }
    // Auto-check textbook coding exercises against real Pyodide stdout!
    if (res.ok && textbook) {
      const actual = res.stdout.trim();
      for (const ex of textbook.exercises) {
        if (actual === ex.expectedOutput.trim()) {
          setPassedExercises((prev) =>
            prev.includes(ex.id) ? prev : [...prev, ex.id]
          );
        }
      }
    }
  };

  const renderLegacyBlock = (block: ContentBlock, idx: number) => {
    if (block.type === 'paragraph') {
      return <p key={idx}>{renderRichText(block.text)}</p>;
    }
    if (block.type === 'quote') {
      return (
        <blockquote key={idx} className="lesson-quote">
          {renderRichText(block.text)}
        </blockquote>
      );
    }
    if (block.type === 'table') {
      return (
        <div key={idx} className="table-scroll">
          <table className="lesson-table">
            <thead>
              <tr>
                {block.headers.map((h, hi) => (
                  <th key={hi} scope="col">
                    {renderRichText(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((cell, ci) => (
                    <td key={ci}>{renderRichText(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (block.type === 'code') {
      return (
        <div key={idx} className="inline-code-card">
          <div className="inline-code-card__head">
            <span>{block.lang === 'text' ? '预期输出' : 'Python 示例'}</span>
            {block.lang !== 'text' && (
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setSandboxCode(block.code);
                  setShowRightHud(true);
                }}
              >
                <Play size={12} aria-hidden="true" />
                载入代码台
              </button>
            )}
          </div>
          <pre>
            <code>{block.code}</code>
          </pre>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="lesson-game-shell">
      {/* FULL-SCREEN 100dvw x 100dvh 3D INTERACTIVE LESSON WORLD */}
      <LessonWorld3D
        mode={
          visualConfig?.mode === 'memory-pointer'
            ? 'bakery-step'
            : visualConfig?.mode === 'counterexample-lab'
            ? 'bakery-qa'
            : 'district-live'
        }
        step={activeStep}
        qaSold={qaSold}
        liveRun={liveRun}
        chapter={chapter}
        themeMode={themeMode}
        resetSignal={resetCamSignal}
      />

      {/* Top Sub-HUD Bar */}
      <div className="lesson-subbar">
        <div className="lesson-subbar__group">
          <span className="lesson-subbar__place">
            第 {String(chapter.id).padStart(2, '0')} 站 · {chapter.zone}
          </span>
          <nav className="segmented-control hud-glass-dock" aria-label="本站剧集切换">
            {chapterEpisodes.map((ep) => (
              <button
                key={ep.id}
                type="button"
                className={ep.id === episode.id ? 'is-active' : ''}
                aria-current={ep.id === episode.id ? 'page' : undefined}
                onClick={() => onSelectEpisode(ep.id)}
              >
                {ep.code}
              </button>
            ))}
          </nav>
        </div>

        <div className="lesson-subbar__group">
          <button
            type="button"
            className={`hud-pill-btn ${showLeftHud ? 'is-on' : ''}`}
            onClick={() => setShowLeftHud((v) => !v)}
          >
            <BookOpen size={14} aria-hidden="true" />
            {showLeftHud ? '隐藏教材' : '打开教材'}
          </button>
          <button
            type="button"
            className={`hud-pill-btn ${showRightHud ? 'is-on' : ''}`}
            onClick={() => setShowRightHud((v) => !v)}
          >
            <Code2 size={14} aria-hidden="true" />
            {showRightHud ? '隐藏代码台' : '打开代码台'}
          </button>
          <button
            type="button"
            className="hud-pill-btn"
            onClick={() => {
              const allHidden = !showLeftHud && !showRightHud;
              setShowLeftHud(allHidden);
              setShowRightHud(allHidden);
            }}
            title="切换纯 3D 沉浸视角"
          >
            {!showLeftHud && !showRightHud ? (
              <Eye size={14} aria-hidden="true" />
            ) : (
              <EyeOff size={14} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className={`hud-pill-btn ${isCompleted ? 'is-done' : ''}`}
            onClick={() => onToggleComplete(episode.id)}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 size={14} aria-hidden="true" />
                已掌握
              </>
            ) : (
              <>
                <Circle size={14} aria-hidden="true" />
                标记掌握
              </>
            )}
          </button>
        </div>
      </div>

      {/* LEFT FLOATING PYTHON 3 INTERACTIVE TEXTBOOK HUD */}
      {showLeftHud && (
        <article className="hud-tutorial-drawer" aria-label="Python 3 交互式教材">
          <header className="tutorial-overview">
            <h1 className="episode-title">
              <span className="episode-num">{episode.code}</span>
              {episode.title}
            </h1>

            {textbook ? (
              <>
                <p className="tb-summary">{textbook.summaryOneLiner}</p>
                <div className="tb-city-note">
                  <MapPin size={14} aria-hidden="true" />
                  <span>{textbook.cityConnection}</span>
                </div>
              </>
            ) : (
              <div className="learning-brief">
                <div className="learning-brief__row">
                  <Target size={15} className="brief-icon" aria-hidden="true" />
                  <div>
                    <div className="learning-brief__label">本节学习目标</div>
                    <p className="learning-brief__val">{episode.task}</p>
                  </div>
                </div>
                <div className="learning-brief__row">
                  <BookOpen size={15} className="brief-icon" aria-hidden="true" />
                  <div>
                    <div className="learning-brief__label">核心语法知识点</div>
                    <p className="learning-brief__val">
                      {renderRichText(episode.conceptsRaw)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div
              className="segmented-control tutorial-tabs"
              role="tablist"
              aria-label="切换教材板块"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'learn'}
                className={activeTab === 'learn' ? 'is-active' : ''}
                onClick={() => setActiveTab('learn')}
              >
                <BookOpen size={13} aria-hidden="true" />
                语法精讲
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'mistakes'}
                className={activeTab === 'mistakes' ? 'is-active' : ''}
                onClick={() => setActiveTab('mistakes')}
              >
                <ShieldAlert size={13} aria-hidden="true" />
                易错与避坑
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'practice'}
                className={activeTab === 'practice' ? 'is-active' : ''}
                onClick={() => setActiveTab('practice')}
              >
                <FlaskConical size={13} aria-hidden="true" />
                动手编程
              </button>
            </div>
          </header>

          <div className="hud-tutorial-scroll">
            {/* =============== REAL TEXTBOOK MODE (Ch01) =============== */}
            {textbook ? (
              <>
                {activeTab === 'learn' && (
                  <div className="tutorial-body">
                    {/* Syntax At-a-Glance Cards */}
                    <section className="tb-syntax-box">
                      <h2 className="tb-subhead">本节核心语法</h2>
                      <div className="tb-syntax-list">
                        {textbook.syntaxCards.map((sc) => (
                          <div key={sc.syntax} className="tb-syntax-item">
                            <code>{sc.syntax}</code>
                            <span>{sc.meaning}</span>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Learning Objectives */}
                    <section className="tb-objectives">
                      <h2 className="tb-subhead">学完本节你将掌握</h2>
                      <ul>
                        {textbook.objectives.map((obj) => (
                          <li key={obj}>{obj}</li>
                        ))}
                      </ul>
                    </section>

                    {/* Structured Textbook Sections */}
                    {textbook.sections.map((sec) => (
                      <section key={sec.heading} className="tutorial-section">
                        <h2 className="tutorial-section__heading">{sec.heading}</h2>
                        <div className="tutorial-section__prose">
                          {sec.paragraphs?.map((p, i) => (
                            <p key={i}>{renderRichText(p)}</p>
                          ))}
                          {sec.bullets && (
                            <ul className="tb-bullets">
                              {sec.bullets.map((b, i) => (
                                <li key={i}>{renderRichText(b)}</li>
                              ))}
                            </ul>
                          )}
                          {sec.table && (
                            <div className="table-scroll">
                              <table className="lesson-table">
                                <thead>
                                  <tr>
                                    {sec.table.headers.map((h, hi) => (
                                      <th key={hi} scope="col">
                                        {renderRichText(h)}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {sec.table.rows.map((r, ri) => (
                                    <tr key={ri}>
                                      {r.map((cell, ci) => (
                                        <td key={ci}>{renderRichText(cell)}</td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                          {sec.code && (
                            <div className="inline-code-card">
                              <div className="inline-code-card__head">
                                <span>{sec.code.caption || 'Python 示例'}</span>
                                <button
                                  type="button"
                                  className="btn-link"
                                  onClick={() => {
                                    setSandboxCode(sec.code!.code);
                                    setShowRightHud(true);
                                  }}
                                >
                                  <Play size={12} aria-hidden="true" />
                                  载入右侧运行
                                </button>
                              </div>
                              <pre>
                                <code>{sec.code.code}</code>
                              </pre>
                              {sec.code.output && (
                                <div className="inline-code-out">
                                  <span>预期输出</span>
                                  <pre>{sec.code.output}</pre>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </section>
                    ))}

                    <div className="takeaway-callout">
                      <div className="takeaway-callout__label">
                        <Lightbulb size={15} aria-hidden="true" />
                        本节一句话总结
                      </div>
                      <p className="takeaway-callout__text">{textbook.takeaway}</p>
                    </div>

                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={() => setActiveTab('practice')}
                    >
                      去做动手编程题
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                )}

                {activeTab === 'mistakes' && (
                  <div className="tutorial-body">
                    {textbook.mistakes.map((m) => (
                      <section key={m.title} className="mistake-card">
                        <h2 className="mistake-card__title">{m.title}</h2>
                        <div className="mistake-box mistake-box--wrong">
                          <div className="mistake-box__tag">
                            <XCircle size={13} aria-hidden="true" />
                            错误写法
                          </div>
                          <pre>{m.wrongCode}</pre>
                        </div>
                        <div className="mistake-box mistake-box--right">
                          <div className="mistake-box__tag">
                            <CheckCircle2 size={13} aria-hidden="true" />
                            正确写法
                          </div>
                          <pre>{m.rightCode}</pre>
                        </div>
                        <p className="mistake-reason">
                          <strong>原理解析：</strong>
                          {m.reason}
                        </p>
                      </section>
                    ))}

                    {episode.review.boundary && (
                      <section className="pitfalls-card">
                        <div className="pitfalls-card__head">
                          <ShieldAlert size={15} aria-hidden="true" />
                          <h2>补充边界说明</h2>
                        </div>
                        <p>{renderRichText(episode.review.boundary)}</p>
                      </section>
                    )}
                  </div>
                )}

                {activeTab === 'practice' && (
                  <div className="tutorial-body">
                    {textbook.exercises.map((ex) => {
                      const passed = passedExercises.includes(ex.id);
                      return (
                        <section
                          key={ex.id}
                          className={`exercise-card ${passed ? 'is-passed' : ''}`}
                        >
                          <div className="exercise-card__head">
                            <h2>{ex.title}</h2>
                            {passed && (
                              <span className="exercise-pass-tag">
                                <CheckCircle2 size={14} aria-hidden="true" />
                                实跑验收通过
                              </span>
                            )}
                          </div>
                          <p className="exercise-card__goal">{renderRichText(ex.goal)}</p>

                          <div className="exercise-actions">
                            <button
                              type="button"
                              className="btn-primary btn-sm"
                              onClick={() => {
                                setSandboxCode(ex.starterCode);
                                setShowRightHud(true);
                              }}
                            >
                              <Play size={13} aria-hidden="true" />
                              填入练习模板到代码台
                            </button>
                          </div>

                          <div className="exercise-expected">
                            <span>期望控制台输出：</span>
                            <pre>{ex.expectedOutput}</pre>
                          </div>

                          <details className="solution-fold">
                            <summary>查看参考答案</summary>
                            <div className="inline-code-card">
                              <div className="inline-code-card__head">
                                <span>参考写法</span>
                                <button
                                  type="button"
                                  className="btn-link"
                                  onClick={() => {
                                    setSandboxCode(ex.solutionCode);
                                    setShowRightHud(true);
                                  }}
                                >
                                  载入运行
                                </button>
                              </div>
                              <pre>
                                <code>{ex.solutionCode}</code>
                              </pre>
                            </div>
                          </details>
                        </section>
                      );
                    })}

                    {visualConfig?.quiz && (
                      <section className="pause-quiz-card">
                        <div className="pause-quiz-card__head">
                          <HelpCircle size={15} aria-hidden="true" />
                          <span>概念自测题</span>
                          {isQuizSolved && <span className="quiz-solved-text">已答对</span>}
                        </div>
                        <p className="pause-quiz-card__prompt">{visualConfig.quiz.prompt}</p>
                        <div className="pause-quiz-options">
                          {visualConfig.quiz.options.map((opt) => {
                            const picked = selectedOption === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                className={`quiz-opt-btn ${
                                  picked
                                    ? opt.isCorrect
                                      ? 'is-correct'
                                      : 'is-wrong'
                                    : ''
                                }`}
                                onClick={() => handleChooseQuiz(opt.id, opt.isCorrect)}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                        {selectedOption && (
                          <div className="pause-quiz-feedback" aria-live="polite">
                            {
                              visualConfig.quiz.options.find((o) => o.id === selectedOption)
                                ?.feedback
                            }
                          </div>
                        )}
                      </section>
                    )}
                  </div>
                )}
              </>
            ) : (
              /* =============== FALLBACK FOR CH02–19 (UNTIL TEXTBOOK EDITION IS AUTHORED) =============== */
              <>
                {activeTab === 'learn' && (
                  <div className="tutorial-body">
                    {episode.lessonSections.map((sec) => (
                      <section key={sec.num} className="tutorial-section">
                        <h2 className="tutorial-section__heading">{sec.heading}</h2>
                        <div className="tutorial-section__prose">
                          {sec.blocks.map((b, bi) => renderLegacyBlock(b, bi))}
                        </div>
                      </section>
                    ))}
                    {episode.keyTakeaway && (
                      <div className="takeaway-callout">
                        <div className="takeaway-callout__label">
                          <Lightbulb size={15} aria-hidden="true" />
                          本节核心规律
                        </div>
                        <p className="takeaway-callout__text">{episode.keyTakeaway}</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'mistakes' && (
                  <div className="tutorial-body">
                    {(episode.review.boundary || episode.review.output) && (
                      <section className="pitfalls-card">
                        <div className="pitfalls-card__head">
                          <ShieldAlert size={15} aria-hidden="true" />
                          <h2>避坑边界与核对</h2>
                        </div>
                        {episode.review.boundary && (
                          <p>
                            <strong>关键边界：</strong>
                            {renderRichText(episode.review.boundary)}
                          </p>
                        )}
                        {episode.review.output && (
                          <p>
                            <strong>预期输出：</strong>
                            {renderRichText(episode.review.output)}
                          </p>
                        )}
                      </section>
                    )}
                    {episode.summarySection && (
                      <section className="tutorial-section">
                        <h2 className="tutorial-section__heading">
                          {episode.summarySection.heading}
                        </h2>
                        <div className="tutorial-section__prose">
                          {episode.summarySection.blocks.map((b, bi) =>
                            renderLegacyBlock(b, bi)
                          )}
                        </div>
                      </section>
                    )}
                  </div>
                )}

                {activeTab === 'practice' && (
                  <div className="tutorial-body">
                    <ol className="practice-steps-list">
                      {episode.practiceSteps.map((step, idx) => {
                        const done = checkedSteps.includes(idx);
                        return (
                          <li
                            key={idx}
                            className={`practice-step-item ${done ? 'is-checked' : ''}`}
                          >
                            <button
                              type="button"
                              className="practice-check-btn"
                              aria-pressed={done}
                              aria-label={`标记第 ${idx + 1} 步已完成`}
                              onClick={() => toggleStepCheck(idx)}
                            >
                              {done ? (
                                <CheckCircle2 size={18} className="icon-done" />
                              ) : (
                                <span className="step-num-dot">{idx + 1}</span>
                              )}
                            </button>
                            <div className="practice-step-body">
                              <div className="practice-step-title">{step.title}</div>
                              <p className="practice-step-desc">{step.desc}</p>
                              {step.code && (
                                <button
                                  type="button"
                                  className="btn-link"
                                  onClick={() => {
                                    setSandboxCode(step.code!);
                                    setShowRightHud(true);
                                  }}
                                >
                                  <Play size={12} aria-hidden="true" />
                                  {step.actionLabel || '载入代码台'}
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="hud-drawer-pager">
            <button
              type="button"
              className="btn-secondary btn-sm"
              disabled={episode.id <= 1}
              onClick={() => onSelectEpisode(episode.id - 1)}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              上一站
            </button>
            <button
              type="button"
              className="btn-primary btn-sm"
              disabled={episode.id >= totalEpisodes}
              onClick={() => onSelectEpisode(episode.id + 1)}
            >
              下一站
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </article>
      )}

      {/* RIGHT FLOATING DARK-GLASS PYTHON 3 WORKBENCH */}
      {showRightHud && (
        <aside className="hud-code-drawer" aria-label="Python 3 代码控制台">
          <PythonSandbox
            code={sandboxCode}
            defaultCode={initialCode}
            capstoneFile={episode.isCapstone ? chapter.workFile : undefined}
            capstoneCode={episode.isCapstone ? chapter.workCode : undefined}
            expectedNote={episode.review.output}
            onChangeCode={setSandboxCode}
            onRunResult={handleSandboxRunResult}
          />
        </aside>
      )}

      {/* BOTTOM-CENTER FLOATING 3D GAME ACTION & SUBTITLE BAR */}
      <div className="lesson-bottom-hud">
        {visualConfig?.mode === 'memory-pointer' && activeScenario && activeStep ? (
          <div className="game-cutscene-bar">
            <div className="game-cutscene-bar__caption" aria-live="polite">
              <strong>
                {liveRun?.ok
                  ? '你的 Python 代码正在实时驱动 3D 场景！'
                  : activeStep.caption}
              </strong>
              <span>
                {liveRun?.ok
                  ? '改写右侧代码再次运行，或点下方「下一步」切回 3D 分步演示。'
                  : activeStep.detail}
              </span>
            </div>

            <div className="game-cutscene-bar__controls">
              <div className="segmented-control" role="tablist" aria-label="切换实验模式">
                {scenarios.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === scenarioIdx}
                    className={`${idx === scenarioIdx ? 'is-active' : ''} ${
                      sc.tag === 'bug' ? 'is-bug-tab' : ''
                    }`}
                    onClick={() => {
                      setScenarioIdx(idx);
                      setStepIdx(0);
                      setIsPlaying(false);
                      setLiveRun(null);
                      setSandboxCode(sc.code);
                    }}
                  >
                    {sc.tag === 'bug' && <AlertTriangle size={12} aria-hidden="true" />}
                    {sc.label}
                  </button>
                ))}
              </div>

              <div className="cutscene-transport">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  disabled={stepIdx === 0}
                  onClick={() => {
                    setIsPlaying(false);
                    setLiveRun(null);
                    setStepIdx((s) => Math.max(0, s - 1));
                  }}
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => {
                    setLiveRun(null);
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
                      <Pause size={14} aria-hidden="true" />
                      暂停
                    </>
                  ) : (
                    <>
                      <Play size={14} aria-hidden="true" />
                      {stepIdx + 1 >= totalSteps ? '重播 3D' : '自动演示'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  disabled={stepIdx + 1 >= totalSteps}
                  onClick={() => {
                    setIsPlaying(false);
                    setLiveRun(null);
                    setStepIdx((s) => Math.min(totalSteps - 1, s + 1));
                  }}
                >
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
                <span className="step-counter">
                  {stepIdx + 1}/{totalSteps}
                </span>
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => setResetCamSignal((n) => n + 1)}
                  title="复位 3D 镜头"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : visualConfig?.mode === 'counterexample-lab' ? (
          <div className="game-cutscene-bar">
            <div className="game-cutscene-bar__caption" aria-live="polite">
              <strong>
                {qaSold === 0
                  ? '两座 3D 柜台开张都显示 60 元——请选一笔卖出交易抓出漏洞！'
                  : `反例生效！卖出 ${qaSold} 个后，真实剩 ${(6 - qaSold) * 10} 元，左柜台甲爆红算出 ${6 * (10 - qaSold)} 元`}
              </strong>
              <span>改变售出数量，或直接改右侧 Python 里的 sold 并运行。</span>
            </div>
            <div className="game-cutscene-bar__controls">
              <div className="segmented-control" role="tablist" aria-label="选择卖出数量">
                {[0, 1, 2, 4, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="tab"
                    aria-selected={qaSold === n}
                    className={qaSold === n ? 'is-active' : ''}
                    onClick={() => handleQaSold(n)}
                  >
                    {n === 0 ? '初始 0 个' : `卖出 ${n} 个`}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => setResetCamSignal((n) => n + 1)}
                title="复位 3D 镜头"
              >
                <RotateCcw size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="game-cutscene-bar game-cutscene-bar--compact">
            <div className="segmented-control" role="tablist" aria-label="切换本节实验代码">
              {episode.codeBlocks.map((sn, idx) => (
                <button
                  key={sn.index}
                  type="button"
                  role="tab"
                  onClick={() => {
                    setSandboxCode(sn.code);
                    setShowRightHud(true);
                  }}
                >
                  实验 {idx + 1}
                </button>
              ))}
            </div>
            <span className="hud-mini-tip">
              拖拽旋转 3D 场景 · 点击右侧「运行驱动 3D」查看实时变量反应
            </span>
            <button
              type="button"
              className="btn-ghost btn-sm"
              onClick={() => setResetCamSignal((n) => n + 1)}
              title="复位 3D 镜头"
            >
              <RotateCcw size={14} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
