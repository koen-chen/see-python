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
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Target,
} from 'lucide-react';
import type { Chapter, ContentBlock, Episode } from '../types';
import type { PyRunResult } from '../lib/pyodideRunner';
import type { WorldThemeMode } from '../lib/threeHelpers';
import { CH01_VISUALS } from '../data/ch01Visuals';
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

type TutorialTab = 'learn' | 'practice' | 'summary';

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
  const scenarios = visualConfig?.scenarios ?? [];

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [qaSold, setQaSold] = useState(0);
  const [liveRun, setLiveRun] = useState<PyRunResult | null>(null);
  const [resetCamSignal, setResetCamSignal] = useState(0);

  const initialCode =
    scenarios[0]?.code ??
    episode.codeBlocks[0]?.code ??
    chapter.workCode ??
    '# 在这里输入 Python 代码';

  const [sandboxCode, setSandboxCode] = useState(initialCode);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TutorialTab>('learn');
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [showLeftHud, setShowLeftHud] = useState(true);
  const [showRightHud, setShowRightHud] = useState(true);

  useEffect(() => {
    const cfg = CH01_VISUALS[episode.id];
    const nextCode =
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

  const renderBlock = (block: ContentBlock, idx: number) => {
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

      {/* Top Sub-HUD Bar: Landmark Episode Switcher & Panel Toggles */}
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
            {showLeftHud ? '隐藏教程' : '打开教程'}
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

      {/* LEFT FLOATING FROSTED-GLASS TUTORIAL & PRACTICE HUD */}
      {showLeftHud && (
        <article className="hud-tutorial-drawer" aria-label="本节交互式教程">
          <header className="tutorial-overview">
            <h1 className="episode-title">
              <span className="episode-num">{episode.code}</span>
              {episode.title}
            </h1>

            <div className="learning-brief">
              <div className="learning-brief__row">
                <Target size={15} className="brief-icon" aria-hidden="true" />
                <div>
                  <div className="learning-brief__label">本站探索目标</div>
                  <p className="learning-brief__val">{episode.task}</p>
                </div>
              </div>
              <div className="learning-brief__row">
                <BookOpen size={15} className="brief-icon" aria-hidden="true" />
                <div>
                  <div className="learning-brief__label">背后的 Python 原理</div>
                  <p className="learning-brief__val">
                    {renderRichText(episode.conceptsRaw)}
                  </p>
                </div>
              </div>
            </div>

            <div
              className="segmented-control tutorial-tabs"
              role="tablist"
              aria-label="切换教程板块"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'learn'}
                className={activeTab === 'learn' ? 'is-active' : ''}
                onClick={() => setActiveTab('learn')}
              >
                <BookOpen size={13} aria-hidden="true" />
                原理讲解
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'practice'}
                className={activeTab === 'practice' ? 'is-active' : ''}
                onClick={() => setActiveTab('practice')}
              >
                <FlaskConical size={13} aria-hidden="true" />
                动手实践
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'summary'}
                className={activeTab === 'summary' ? 'is-active' : ''}
                onClick={() => setActiveTab('summary')}
              >
                <Lightbulb size={13} aria-hidden="true" />
                总结避坑
              </button>
            </div>
          </header>

          <div className="hud-tutorial-scroll">
            {activeTab === 'learn' && (
              <div className="tutorial-body">
                {episode.introText && (
                  <p className="tutorial-lead">{renderRichText(episode.introText)}</p>
                )}
                {episode.lessonSections.map((sec) => (
                  <section key={sec.num} className="tutorial-section">
                    <h2 className="tutorial-section__heading">{sec.heading}</h2>
                    <div className="tutorial-section__prose">
                      {sec.blocks.map((b, bi) => renderBlock(b, bi))}
                    </div>
                  </section>
                ))}
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => setActiveTab('practice')}
                >
                  进入动手实践（3 步）
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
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

                {visualConfig?.quiz && (
                  <section className="pause-quiz-card">
                    <div className="pause-quiz-card__head">
                      <HelpCircle size={15} aria-hidden="true" />
                      <span>动手自测</span>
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

                {episode.practiceSection && (
                  <section className="tutorial-section">
                    <h2 className="tutorial-section__heading">
                      变式实验：{episode.practiceSection.heading}
                    </h2>
                    <div className="tutorial-section__prose">
                      {episode.practiceSection.blocks.map((b, bi) => renderBlock(b, bi))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {activeTab === 'summary' && (
              <div className="tutorial-body">
                {episode.keyTakeaway && (
                  <div className="takeaway-callout">
                    <div className="takeaway-callout__label">
                      <Lightbulb size={15} aria-hidden="true" />
                      本节核心规律
                    </div>
                    <p className="takeaway-callout__text">{episode.keyTakeaway}</p>
                  </div>
                )}

                {episode.summarySection && (
                  <section className="tutorial-section">
                    <h2 className="tutorial-section__heading">
                      {episode.summarySection.heading}
                    </h2>
                    <div className="tutorial-section__prose">
                      {episode.summarySection.blocks.map((b, bi) => renderBlock(b, bi))}
                    </div>
                  </section>
                )}

                {(episode.review.boundary || episode.review.output) && (
                  <section className="pitfalls-card">
                    <div className="pitfalls-card__head">
                      <ShieldAlert size={15} aria-hidden="true" />
                      <h2>避坑与核对</h2>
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
              </div>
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
            onRunResult={(res) => {
              setLiveRun(res);
              if (res.ok && episode.id === 5) {
                const soldVar = res.vars.find((v) => v.name === 'sold');
                if (typeof soldVar?.numericValue === 'number') {
                  setQaSold(Math.max(0, Math.min(6, Math.round(soldVar.numericValue))));
                }
              }
            }}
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
                  ? '改写右侧代码并再次运行，或点下方「下一步」切回教程分步演示。'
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
