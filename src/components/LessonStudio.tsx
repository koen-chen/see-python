import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  Maximize2,
  Minimize2,
  Play,
  ShieldAlert,
  Target,
} from 'lucide-react';
import type { Chapter, ContentBlock, Episode, VisualStep } from '../types';
import type { PyRunResult } from '../lib/pyodideRunner';
import { CH01_VISUALS } from '../data/ch01Visuals';
import { LessonWorld3D } from './LessonWorld3D';
import { MemoryPointerStage } from './MemoryPointerStage';
import { CounterexampleLab } from './CounterexampleLab';
import { GenericStepperStage } from './GenericStepperStage';
import { PythonSandbox } from './PythonSandbox';

interface LessonStudioProps {
  chapter: Chapter;
  chapterEpisodes: Episode[];
  episode: Episode;
  isCompleted: boolean;
  isQuizSolved: boolean;
  totalEpisodes: number;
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
  onNavigateHome,
  onSelectEpisode,
  onToggleComplete,
  onSolveQuiz,
}) => {
  const visualConfig = CH01_VISUALS[episode.id];
  const initialCode =
    visualConfig?.scenarios?.[0]?.code ??
    episode.codeBlocks[0]?.code ??
    chapter.workCode ??
    '# 在这里输入 Python 代码';

  const [sandboxCode, setSandboxCode] = useState(initialCode);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [focusMode, setFocusMode] = useState(false);
  const [activeTab, setActiveTab] = useState<TutorialTab>('learn');
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [currentStep, setCurrentStep] = useState<VisualStep | undefined>(
    visualConfig?.scenarios?.[0]?.steps?.[0]
  );
  const [qaSold, setQaSold] = useState(0);
  const [liveRun, setLiveRun] = useState<PyRunResult | null>(null);

  useEffect(() => {
    const cfg = CH01_VISUALS[episode.id];
    const nextCode =
      cfg?.scenarios?.[0]?.code ??
      episode.codeBlocks[0]?.code ??
      chapter.workCode ??
      '# 在这里输入 Python 代码';
    setSandboxCode(nextCode);
    setSelectedOption(null);
    setActiveTab('learn');
    setCheckedSteps([]);
    setCurrentStep(cfg?.scenarios?.[0]?.steps?.[0]);
    setQaSold(0);
    setLiveRun(null);
  }, [episode.id, episode.codeBlocks, chapter.workCode]);

  const handleChooseQuiz = (optId: string, isCorrect: boolean) => {
    setSelectedOption(optId);
    if (isCorrect) {
      onSolveQuiz(episode.id);
    }
  };

  const toggleStepCheck = (idx: number) => {
    setCheckedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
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
            <span>{block.lang === 'text' ? '运行输出示例' : 'Python 示例'}</span>
            {block.lang !== 'text' && (
              <button
                type="button"
                className="btn-link"
                onClick={() => setSandboxCode(block.code)}
              >
                <Play size={12} aria-hidden="true" />
                载入右侧运行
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
    <div className={`lesson-studio ${focusMode ? 'lesson-studio--focus' : ''}`}>
      <div className="studio-topbar">
        <div className="studio-topbar__left">
          <button type="button" className="btn-ghost btn-sm" onClick={onNavigateHome}>
            <ArrowLeft size={15} aria-hidden="true" />
            返回沙盘
          </button>
          <span className="studio-crumb">
            第 {String(chapter.id).padStart(2, '0')} 号建筑 · {chapter.name}
          </span>
        </div>

        <nav className="segmented-control" aria-label="本章剧集切换">
          {chapterEpisodes.map((ep) => (
            <button
              key={ep.id}
              type="button"
              className={ep.id === episode.id ? 'is-active' : ''}
              aria-current={ep.id === episode.id ? 'page' : undefined}
              onClick={() => onSelectEpisode(ep.id)}
              title={`${ep.code} ${ep.title}`}
            >
              {ep.code}
            </button>
          ))}
        </nav>

        <div className="studio-topbar__right">
          <button
            type="button"
            className={`btn-ghost btn-sm ${focusMode ? 'is-pressed' : ''}`}
            aria-pressed={focusMode}
            onClick={() => setFocusMode((f) => !f)}
            title="隐藏文字教程，放大可视化舞台与代码区"
          >
            {focusMode ? (
              <>
                <Minimize2 size={14} aria-hidden="true" />
                显示教程
              </>
            ) : (
              <>
                <Maximize2 size={14} aria-hidden="true" />
                专注演练
              </>
            )}
          </button>

          <button
            type="button"
            className={`btn-sm ${isCompleted ? 'btn-done' : 'btn-primary'}`}
            onClick={() => onToggleComplete(episode.id)}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 size={15} aria-hidden="true" />
                已掌握
              </>
            ) : (
              <>
                <Circle size={15} aria-hidden="true" />
                标记完成
              </>
            )}
          </button>
        </div>
      </div>

      <div className="studio-grid">
        {!focusMode && (
          <article className="studio-narrative">
            {/* 1. Crystal-Clear Learning Overview (What You'll Learn) */}
            <header className="tutorial-overview">
              <h1 className="episode-title">
                <span className="episode-num">{episode.code}</span>
                {episode.title}
              </h1>

              <div className="learning-brief">
                <div className="learning-brief__row">
                  <Target size={16} className="brief-icon" aria-hidden="true" />
                  <div>
                    <div className="learning-brief__label">学完本节你将完成</div>
                    <p className="learning-brief__val">{episode.task}</p>
                  </div>
                </div>

                <div className="learning-brief__row">
                  <BookOpen size={16} className="brief-icon" aria-hidden="true" />
                  <div>
                    <div className="learning-brief__label">核心知识点</div>
                    <p className="learning-brief__val">
                      {renderRichText(episode.conceptsRaw)}
                    </p>
                  </div>
                </div>
              </div>

              {episode.introText && (
                <p className="tutorial-lead">{renderRichText(episode.introText)}</p>
              )}

              {/* Clear 3-tab Tutorial Switcher: Learn / Practice / Summary */}
              <div
                className="segmented-control tutorial-tabs"
                role="tablist"
                aria-label="切换教程阅读与实践板块"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'learn'}
                  className={activeTab === 'learn' ? 'is-active' : ''}
                  onClick={() => setActiveTab('learn')}
                >
                  <BookOpen size={14} aria-hidden="true" />
                  核心讲解
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'practice'}
                  className={activeTab === 'practice' ? 'is-active' : ''}
                  onClick={() => setActiveTab('practice')}
                >
                  <FlaskConical size={14} aria-hidden="true" />
                  动手实践（{episode.practiceSteps.length} 步）
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'summary'}
                  className={activeTab === 'summary' ? 'is-active' : ''}
                  onClick={() => setActiveTab('summary')}
                >
                  <Lightbulb size={14} aria-hidden="true" />
                  总结与避坑
                </button>
              </div>
            </header>

            {/* Tab 1: Clean Web Tutorial Article (zero video timestamps or camera cues) */}
            {activeTab === 'learn' && (
              <div className="tutorial-body">
                {episode.lessonSections.map((sec) => (
                  <section key={sec.num} className="tutorial-section">
                    <h2 className="tutorial-section__heading">{sec.heading}</h2>
                    <div className="tutorial-section__prose">
                      {sec.blocks.map((b, bi) => renderBlock(b, bi))}
                    </div>
                  </section>
                ))}

                <div className="next-tab-banner">
                  <div>
                    <strong>读懂原理了吗？现在去右侧亲手试一遍</strong>
                    <p>进入「动手实践」按步骤修改代码、做变式实验，真正把概念内化。</p>
                  </div>
                  <button
                    type="button"
                    className="btn-primary btn-sm"
                    onClick={() => setActiveTab('practice')}
                  >
                    开始动手实践
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Tab 2: Actionable Practice Checklist + Variant Experiment + Quiz */}
            {activeTab === 'practice' && (
              <div className="tutorial-body">
                <section className="practice-checklist">
                  <h2 className="tutorial-section__heading">三步动手练习</h2>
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
                                onClick={() => setSandboxCode(step.code!)}
                              >
                                <Play size={13} aria-hidden="true" />
                                {step.actionLabel || '载入代码到右侧运行'}
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </section>

                {/* Interactive Self-Check Quiz (Ch01) */}
                {visualConfig?.quiz && (
                  <section className="pause-quiz-card">
                    <div className="pause-quiz-card__head">
                      <HelpCircle size={16} aria-hidden="true" />
                      <span>动手自测题</span>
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

                {/* Variant Experiment Content (from Section 5, director cues stripped) */}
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

                <div className="next-tab-banner">
                  <div>
                    <strong>练完了？最后看一眼核心规律与避坑点</strong>
                    <p>用 30 秒复盘本节最关键的结论和边界条件。</p>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => setActiveTab('summary')}
                  >
                    查看总结与避坑
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Tab 3: Core Takeaway + Pitfalls & Boundaries (zero video editing notes) */}
            {activeTab === 'summary' && (
              <div className="tutorial-body">
                {episode.keyTakeaway && (
                  <div className="takeaway-callout">
                    <div className="takeaway-callout__label">
                      <Lightbulb size={16} aria-hidden="true" />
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
                      <ShieldAlert size={16} aria-hidden="true" />
                      <h2>避坑与验收核对</h2>
                    </div>
                    {episode.review.boundary && (
                      <p>
                        <strong>关键边界：</strong>
                        {renderRichText(episode.review.boundary)}
                      </p>
                    )}
                    {episode.review.output && (
                      <p>
                        <strong>预期输出参考：</strong>
                        {renderRichText(episode.review.output)}
                      </p>
                    )}
                  </section>
                )}
              </div>
            )}

            <div className="episode-pager">
              <button
                type="button"
                className="btn-secondary"
                disabled={episode.id <= 1}
                onClick={() => onSelectEpisode(episode.id - 1)}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                上一节 {episode.id > 1 ? String(episode.id - 1).padStart(3, '0') : ''}
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={episode.id >= totalEpisodes}
                onClick={() => onSelectEpisode(episode.id + 1)}
              >
                下一节 {episode.id < totalEpisodes ? String(episode.id + 1).padStart(3, '0') : ''}
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </article>
        )}

        <div className="studio-interactive">
          <LessonWorld3D
            mode={
              visualConfig?.mode === 'memory-pointer'
                ? 'bakery-step'
                : visualConfig?.mode === 'counterexample-lab'
                ? 'bakery-qa'
                : 'district-live'
            }
            step={currentStep}
            qaSold={qaSold}
            liveRun={liveRun}
            chapter={chapter}
          />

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

          {visualConfig?.mode === 'memory-pointer' && visualConfig.scenarios ? (
            <MemoryPointerStage
              scenarios={visualConfig.scenarios}
              onLoadCodeToSandbox={(c) => {
                setLiveRun(null);
                setSandboxCode(c);
              }}
              onStepChange={(s) => {
                setLiveRun(null);
                setCurrentStep(s);
              }}
            />
          ) : visualConfig?.mode === 'counterexample-lab' ? (
            <CounterexampleLab
              onPassCapstone={() => {
                if (!isCompleted) onToggleComplete(episode.id);
              }}
              onSyncCode={setSandboxCode}
              onSoldChange={setQaSold}
            />
          ) : (
            <GenericStepperStage
              chapter={chapter}
              episode={episode}
              onSelectSnippet={setSandboxCode}
            />
          )}
        </div>
      </div>
    </div>
  );
};
