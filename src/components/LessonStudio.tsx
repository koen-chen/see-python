import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  FlaskConical,
  HelpCircle,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import type { Chapter, ContentBlock, Episode } from '../types';
import type { PyRunResult } from '../lib/pyodideRunner';
import type { WorldThemeMode } from '../lib/threeHelpers';
import { getGuidedSteps } from '../lib/guidedSteps';
import { CH01_VISUALS } from '../data/ch01Visuals';
import {
  CHAPTER_GUIDES,
  EPISODE_QUIZZES,
  TEXTBOOK_LESSONS,
} from '../data/textbook';
import { LessonWorld3D, type SpatialBoardMode } from './LessonWorld3D';
import { DraggableSyntaxBoard } from './DraggableSyntaxBoard';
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
  const textbook = TEXTBOOK_LESSONS[episode.id];
  const chapterGuide = CHAPTER_GUIDES[chapter.id];
  const episodeQuiz = EPISODE_QUIZZES[episode.id] ?? visualConfig?.quiz;
  const scenarios = visualConfig?.scenarios ?? [];
  const guidedSteps = useMemo(
    () => getGuidedSteps(episode, chapter, textbook, chapterGuide, episodeQuiz),
    [episode, chapter, textbook, chapterGuide, episodeQuiz]
  );

  const [guideStepIdx, setGuideStepIdx] = useState(0);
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
  const [boardMode, setBoardMode] = useState<SpatialBoardMode>('syntax');
  const [boardOpen, setBoardOpen] = useState(true);
  const [passedExercises, setPassedExercises] = useState<string[]>([]);
  // Auxiliary Python 3 console defaults to CLOSED so the 3D spatial classroom is 100% unobstructed!
  const [showRightHud, setShowRightHud] = useState(false);
  const [fullSheetOpen, setFullSheetOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const sheetDialogRef = useRef<HTMLDialogElement>(null);

  const applyGuideStepSync = (idx: number, stepsList = guidedSteps) => {
    const target = stepsList[idx];
    if (!target) return;
    setGuideStepIdx(idx);
    setIsPlaying(false);
    setLiveRun(null);
    if (target.syncVisual) {
      if (target.syncVisual.scenarioIdx !== undefined) {
        setScenarioIdx(target.syncVisual.scenarioIdx);
      }
      if (target.syncVisual.stepIdx !== undefined) {
        setStepIdx(target.syncVisual.stepIdx);
      }
      if (target.syncVisual.qaSold !== undefined) {
        setQaSold(target.syncVisual.qaSold);
      }
    }
    if (target.actionCode) {
      setSandboxCode(target.actionCode);
    }
  };

  useEffect(() => {
    const cfg = CH01_VISUALS[episode.id];
    const tb = TEXTBOOK_LESSONS[episode.id];
    const cg = CHAPTER_GUIDES[chapter.id];
    const qz = EPISODE_QUIZZES[episode.id] ?? cfg?.quiz;
    const stepsList = getGuidedSteps(episode, chapter, tb, cg, qz);
    const firstSync = stepsList[0]?.syncVisual;
    const nextCode =
      stepsList[0]?.actionCode ??
      tb?.sections.find((s) => s.code)?.code?.code ??
      cfg?.scenarios?.[0]?.code ??
      episode.codeBlocks[0]?.code ??
      chapter.workCode ??
      '# 在这里输入 Python 代码';
    setGuideStepIdx(0);
    setScenarioIdx(firstSync?.scenarioIdx ?? 0);
    setStepIdx(firstSync?.stepIdx ?? 0);
    setIsPlaying(false);
    setQaSold(firstSync?.qaSold ?? 0);
    setLiveRun(null);
    setSandboxCode(nextCode);
    setBoardMode('syntax');
    setPassedExercises([]);
    setSelectedOption(null);
  }, [episode, chapter]);

  useEffect(() => {
    const d = sheetDialogRef.current;
    if (!d) return;
    if (fullSheetOpen && !d.open) d.showModal();
    else if (!fullSheetOpen && d.open) d.close();
  }, [fullSheetOpen]);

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
    }, 1950);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSteps]);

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
    if (block.type === 'paragraph') return <p key={idx}>{renderRichText(block.text)}</p>;
    if (block.type === 'quote')
      return (
        <blockquote key={idx} className="lesson-quote">
          {renderRichText(block.text)}
        </blockquote>
      );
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
                  setFullSheetOpen(false);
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
      {/* FULL-SCREEN 3D SPATIAL CLASSROOM (Unobstructed 3D Models + Robot Mentor Speech Bubble!) */}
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
        textbook={textbook}
        curGuide={guidedSteps[guideStepIdx] ?? guidedSteps[0]}
        guideStepIdx={guideStepIdx}
        boardMode={boardMode}
        boardOpen={boardOpen}
        themeMode={themeMode}
        resetSignal={resetCamSignal}
        rightPanelOpen={showRightHud}
      />

      {/* FREELY DRAGGABLE 3D SYNTAX BOARD (Never blocks the 3D diorama; large typography + bold highlights!) */}
      <DraggableSyntaxBoard
        episode={episode}
        textbook={textbook}
        guidedSteps={guidedSteps}
        guideStepIdx={guideStepIdx}
        quizChoiceId={selectedOption}
        hasNextEpisode={episode.id < totalEpisodes}
        boardMode={boardMode}
        passedExercises={passedExercises}
        open={boardOpen}
        onToggleOpen={setBoardOpen}
        onSelectGuideStep={(idx) => applyGuideStepSync(idx)}
        onTriggerStepDemo={(idx) => applyGuideStepSync(idx)}
        onPickQuizOption={(optionId, isCorrect) => {
          setSelectedOption(optionId);
          if (isCorrect) {
            onSolveQuiz(episode.id);
            if (!isCompleted) onToggleComplete(episode.id);
          }
        }}
        onFinishAndNext={() => {
          if (!isCompleted) onToggleComplete(episode.id);
          if (episode.id < totalEpisodes) onSelectEpisode(episode.id + 1);
        }}
        onLoadCode={(c) => {
          setSandboxCode(c);
          setShowRightHud(true);
        }}
        onOpenFullSheet={() => setFullSheetOpen(true)}
      />

      {/* Top Sub-HUD Bar: Single Compact Row — Landmark, Episodes, 3D Board Mode & Actions */}
      <div className="lesson-subbar">
        <div className="lesson-subbar__group">
          <span className="lesson-subbar__place" title={`${chapter.name}（场景：${chapter.zone}）`}>
            第 {String(chapter.id).padStart(2, '0')} 章 · {chapter.name}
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

          {/* Switch what the 3D Spatial Knowledge Board displays right inside the 3D world! */}
          <div
            className="segmented-control hud-glass-dock"
            role="tablist"
            aria-label="切换 3D 空间教学板内容"
          >
            <button
              type="button"
              role="tab"
              aria-selected={boardMode === 'syntax'}
              className={boardMode === 'syntax' ? 'is-active' : ''}
              onClick={() => setBoardMode('syntax')}
            >
              <BookOpen size={13} aria-hidden="true" />
              3D 语法板
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={boardMode === 'mistakes'}
              className={boardMode === 'mistakes' ? 'is-active' : ''}
              onClick={() => setBoardMode('mistakes')}
            >
              <ShieldAlert size={13} aria-hidden="true" />
              易错对比
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={boardMode === 'practice'}
              className={boardMode === 'practice' ? 'is-active' : ''}
              onClick={() => setBoardMode('practice')}
            >
              <FlaskConical size={13} aria-hidden="true" />
              编程挑战
            </button>
          </div>
        </div>

        <div className="lesson-subbar__group">
          <button
            type="button"
            className="hud-pill-btn hud-pill-btn--compact"
            onClick={() => setFullSheetOpen(true)}
          >
            <BookOpen size={13} aria-hidden="true" />
            完整教材
          </button>
          <button
            type="button"
            className={`hud-pill-btn hud-pill-btn--compact ${showRightHud ? 'is-on' : ''}`}
            onClick={() => setShowRightHud((v) => !v)}
          >
            <Code2 size={13} aria-hidden="true" />
            {showRightHud ? '关闭代码台' : '辅助代码台'}
          </button>
          <button
            type="button"
            className={`hud-pill-btn hud-pill-btn--compact ${isCompleted ? 'is-done' : ''}`}
            onClick={() => onToggleComplete(episode.id)}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 size={13} aria-hidden="true" />
                已掌握
              </>
            ) : (
              <>
                <Circle size={13} aria-hidden="true" />
                标记掌握
              </>
            )}
          </button>
        </div>
      </div>

      {/* RIGHT FLOATING DARK-GLASS PYTHON 3 WORKBENCH (No Left Sidebar blocking the 3D classroom!) */}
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

      {/* BOTTOM FLOATING 3D ACTION & NAVIGATION BAR */}
      <div className="lesson-bottom-hud">
        <div className="game-cutscene-bar">
          <div className="game-cutscene-bar__controls">
            <button
              type="button"
              className="btn-secondary btn-sm"
              disabled={episode.id <= 1}
              onClick={() => onSelectEpisode(episode.id - 1)}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              上一站
            </button>

            {visualConfig?.mode === 'memory-pointer' && activeScenario ? (
              <>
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
                        {stepIdx + 1 >= totalSteps ? '重播 3D' : '自动步进'}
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
                </div>
              </>
            ) : visualConfig?.mode === 'counterexample-lab' ? (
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
            ) : (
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
            )}

            <div className="cutscene-transport">
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => setResetCamSignal((n) => n + 1)}
                title="复位 3D 镜头"
              >
                <RotateCcw size={14} aria-hidden="true" />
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
          </div>
        </div>
      </div>

      {/* OPTIONAL FULL TEXTBOOK REFERENCE DIALOG (Native <dialog>, zero left-side clutter!) */}
      <dialog
        ref={sheetDialogRef}
        className="app-dialog app-dialog--wide"
        aria-labelledby="full-textbook-title"
        onClose={() => setFullSheetOpen(false)}
      >
        <div className="dialog-head">
          <h1 id="full-textbook-title" className="dialog-title">
            {episode.code} · {episode.title}（完整语法教材）
          </h1>
          <button
            type="button"
            className="icon-close-btn"
            aria-label="关闭完整教材页"
            onClick={() => setFullSheetOpen(false)}
            autoFocus
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="dialog-body">
          {chapterGuide && (
            <section className="tb-chapter-roadmap">
              <div className="tb-chapter-roadmap__head">
                <span className="tb-roadmap-badge">
                  第 {String(chapter.id).padStart(2, '0')} 章导师导学 · {chapter.name}
                </span>
                <span className="tb-roadmap-prereq">前置：{chapterGuide.prerequisites}</span>
              </div>
              <p className="tb-chapter-roadmap__intro">{renderRichText(chapterGuide.mentorIntro)}</p>
              <div className="tb-mental-model">
                <strong>核心心智模型：</strong>
                {renderRichText(chapterGuide.keyMentalModel)}
              </div>
              <div className="tb-roadmap-steps" role="navigation" aria-label="本章五节递进学习路线">
                {chapterGuide.learningPath.map((step) => {
                  const isCurrent = step.episodeId === episode.id;
                  return (
                    <button
                      key={step.episodeId}
                      type="button"
                      className={`tb-roadmap-step ${isCurrent ? 'is-current' : ''}`}
                      onClick={() => onSelectEpisode(step.episodeId)}
                    >
                      <span className="tb-roadmap-step__tag">
                        {String(step.episodeId).padStart(3, '0')} · {step.stageTag}
                      </span>
                      <span className="tb-roadmap-step__focus">{step.focus}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {textbook ? (
            <>
              <div className="tb-lead-box">
                <p className="tb-lead-summary">{renderRichText(textbook.summaryOneLiner)}</p>
                <p className="tb-lead-city">{renderRichText(textbook.cityConnection)}</p>
              </div>

              {textbook.objectives.length > 0 && (
                <section className="tb-objectives">
                  <h2 className="tb-subhead">本节学习目标</h2>
                  <ul className="tb-bullets">
                    {textbook.objectives.map((obj, idx) => (
                      <li key={idx}>{renderRichText(obj)}</li>
                    ))}
                  </ul>
                </section>
              )}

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
                              setFullSheetOpen(false);
                            }}
                          >
                            <Play size={12} aria-hidden="true" />
                            载入 3D 实验室运行
                          </button>
                        </div>
                        <pre>
                          <code>{sec.code.code}</code>
                        </pre>
                        {sec.code.output && (
                          <div className="tb-code-output">
                            <span className="tb-code-output__label">运行输出</span>
                            <pre>{sec.code.output}</pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </section>
              ))}

              <section className="tutorial-section">
                <h2 className="tutorial-section__heading">常见错误对照</h2>
                <div className="tutorial-body">
                  {textbook.mistakes.map((m) => (
                    <div key={m.title} className="mistake-card">
                      <div className="mistake-card__title">{m.title}</div>
                      <div className="mistake-box mistake-box--wrong">
                        <div className="mistake-box__tag">
                          <XCircle size={13} aria-hidden="true" /> 错误写法
                        </div>
                        <pre>{m.wrongCode}</pre>
                      </div>
                      <div className="mistake-box mistake-box--right">
                        <div className="mistake-box__tag">
                          <CheckCircle2 size={13} aria-hidden="true" /> 正确写法
                        </div>
                        <pre>{m.rightCode}</pre>
                      </div>
                      <p className="mistake-reason">{renderRichText(m.reason)}</p>
                    </div>
                  ))}
                </div>
              </section>

              {episodeQuiz && (
                <section className="pause-quiz-card">
                  <div className="pause-quiz-card__head">
                    <HelpCircle size={15} aria-hidden="true" />
                    <span>导师随堂诊断题</span>
                    {isQuizSolved && <span className="quiz-solved-text">已答对</span>}
                  </div>
                  <p className="pause-quiz-card__prompt">{episodeQuiz.prompt}</p>
                  <div className="pause-quiz-options">
                    {episodeQuiz.options.map((opt) => {
                      const picked = selectedOption === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          className={`quiz-opt-btn ${
                            picked ? (opt.isCorrect ? 'is-correct' : 'is-wrong') : ''
                          }`}
                          onClick={() => {
                            setSelectedOption(opt.id);
                            if (opt.isCorrect) onSolveQuiz(episode.id);
                          }}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                  {selectedOption && (
                    <div className="pause-quiz-feedback" aria-live="polite">
                      {
                        episodeQuiz.options.find((o) => o.id === selectedOption)
                          ?.feedback
                      }
                    </div>
                  )}
                </section>
              )}

              {textbook.exercises.length > 0 && (
                <section className="tutorial-section">
                  <h2 className="tutorial-section__heading">动手编程实战</h2>
                  <div className="tutorial-body">
                    {textbook.exercises.map((ex) => {
                      const passed = passedExercises.includes(ex.id);
                      return (
                        <div key={ex.id} className="mistake-card">
                          <div className="mistake-card__title">
                            {ex.title} {passed && <span className="sp-pass">✓ 已通过</span>}
                          </div>
                          <p className="mistake-reason">{renderRichText(ex.goal)}</p>
                          <div className="tb-code-output">
                            <span className="tb-code-output__label">预期输出</span>
                            <pre>{ex.expectedOutput}</pre>
                          </div>
                          <div className="spatial-exercise__foot">
                            <button
                              type="button"
                              className="btn-primary btn-sm"
                              onClick={() => {
                                setSandboxCode(ex.starterCode);
                                setShowRightHud(true);
                                setFullSheetOpen(false);
                              }}
                            >
                              <Play size={13} aria-hidden="true" />
                              载入模板到代码台
                            </button>
                            <button
                              type="button"
                              className="btn-secondary btn-sm"
                              onClick={() => {
                                setSandboxCode(ex.solutionCode);
                                setShowRightHud(true);
                                setFullSheetOpen(false);
                              }}
                            >
                              查看参考答案
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              <div className="takeaway-callout">
                <div className="takeaway-callout__label">
                  <Lightbulb size={15} aria-hidden="true" /> 本节核心总结
                </div>
                <p className="takeaway-callout__text">{textbook.takeaway}</p>
              </div>

              <div className="tb-dialog-nav">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  disabled={episode.id <= 1}
                  onClick={() => onSelectEpisode(episode.id - 1)}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  上一节
                </button>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  disabled={episode.id >= totalEpisodes}
                  onClick={() => {
                    if (!isCompleted) onToggleComplete(episode.id);
                    onSelectEpisode(episode.id + 1);
                  }}
                >
                  标记掌握并进入下一节
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </>
          ) : (
            <div className="tutorial-body">
              {episode.lessonSections.map((sec) => (
                <section key={sec.num} className="tutorial-section">
                  <h2 className="tutorial-section__heading">{sec.heading}</h2>
                  <div className="tutorial-section__prose">
                    {sec.blocks.map((b, bi) => renderLegacyBlock(b, bi))}
                  </div>
                </section>
              ))}
              {episode.review.boundary && (
                <section className="pitfalls-card">
                  <div className="pitfalls-card__head">
                    <ShieldAlert size={15} aria-hidden="true" />
                    <h2>避坑边界</h2>
                  </div>
                  <p>{renderRichText(episode.review.boundary)}</p>
                </section>
              )}
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
};
