import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Code2,
  Columns2,
  HelpCircle,
  Lightbulb,
  Maximize2,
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
import { MentorLessonPane } from './MentorLessonPane';
import { PythonSandbox } from './PythonSandbox';

interface LessonStudioProps {
  chapter: Chapter;
  chapterEpisodes: Episode[];
  episode: Episode;
  completedEpisodes: number[];
  isCompleted: boolean;
  isQuizSolved: boolean;
  totalEpisodes: number;
  themeMode: WorldThemeMode;
  onNavigateHome: () => void;
  onSelectEpisode: (episodeId: number) => void;
  onToggleComplete: (episodeId: number) => void;
  onSolveQuiz: (episodeId: number) => void;
}

type StudioLayoutMode = 'split' | 'stage3d';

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
  completedEpisodes,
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

  // Beginner-first default: Split-screen workbench (Mentor Left + 3D Stage & Live Python Right!)
  const [layoutMode, setLayoutMode] = useState<StudioLayoutMode>('split');
  const [stageCollapsed, setStageCollapsed] = useState(false);

  const [guideStepIdx, setGuideStepIdx] = useState(0);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [qaSold, setQaSold] = useState(0);
  const [liveRun, setLiveRun] = useState<PyRunResult | null>(null);
  const [resetCamSignal, setResetCamSignal] = useState(0);
  const [runTrigger, setRunTrigger] = useState(0);
  const [exerciseGradingActive, setExerciseGradingActive] = useState(false);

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
    const isChallengeStep = idx === stepsList.length - 1;
    setExerciseGradingActive(isChallengeStep);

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
    setExerciseGradingActive(false);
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
          if (!isCompleted) onToggleComplete(episode.id);
        }
      }
    }
  };

  const primaryExercise = textbook?.exercises[0];

  const handleLoadAndRun = (codeStr: string, exerciseMode = false) => {
    setSandboxCode(codeStr);
    setExerciseGradingActive(exerciseMode);
    if (layoutMode === 'stage3d') setShowRightHud(true);
    setRunTrigger((n) => n + 1);
  };

  const handleLoadCodeOnly = (codeStr: string, exerciseMode = false) => {
    setSandboxCode(codeStr);
    setExerciseGradingActive(exerciseMode);
    if (layoutMode === 'stage3d') setShowRightHud(true);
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
                  handleLoadAndRun(block.code, false);
                  setFullSheetOpen(false);
                }}
              >
                <Play size={12} aria-hidden="true" />
                载入代码台并运行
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

  const render3DControlsInline = () => {
    if (visualConfig?.mode === 'memory-pointer' && activeScenario) {
      return (
        <div className="stage-inline-controls">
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
                {sc.tag === 'bug' && <AlertTriangle size={11} aria-hidden="true" />}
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
              aria-label="上一步动画"
            >
              <ChevronLeft size={14} aria-hidden="true" />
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
                  <Pause size={13} aria-hidden="true" />
                  暂停
                </>
              ) : (
                <>
                  <Play size={13} aria-hidden="true" />
                  {stepIdx + 1 >= totalSteps ? '重播' : '步进'}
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
              aria-label="下一步动画"
            >
              <ChevronRight size={14} aria-hidden="true" />
            </button>
            <span className="step-counter">
              {stepIdx + 1}/{totalSteps}
            </span>
          </div>
        </div>
      );
    }
    if (visualConfig?.mode === 'counterexample-lab') {
      return (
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
              {n === 0 ? '初始 0' : `卖 ${n} 个`}
            </button>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`lesson-game-shell lesson-game-shell--${layoutMode}`}>
      {/* CLEAN, MINIMAL TOP SUB-BAR (Zero redundant tabs!) */}
      <div className={`lesson-subbar ${layoutMode === 'split' ? 'lesson-subbar--split' : ''}`}>
        <div className="lesson-subbar__group">
          <span className="lesson-subbar__place" title={`${chapter.name}（场景：${chapter.zone}）`}>
            第 {String(chapter.id).padStart(2, '0')} 章 · {chapter.name}
          </span>
          <nav className="segmented-control hud-glass-dock" aria-label="本章小节切换">
            {chapterEpisodes.map((ep) => {
              const epDone = completedEpisodes.includes(ep.id);
              return (
                <button
                  key={ep.id}
                  type="button"
                  className={`${ep.id === episode.id ? 'is-active' : ''} ${
                    epDone ? 'is-ep-done' : ''
                  }`}
                  aria-current={ep.id === episode.id ? 'page' : undefined}
                  onClick={() => onSelectEpisode(ep.id)}
                  title={`${ep.code} ${ep.title}`}
                >
                  {ep.code}
                  {epDone && <span className="ep-dot-done" aria-hidden="true" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="lesson-subbar__group">
          <div
            className="segmented-control hud-glass-dock"
            role="tablist"
            aria-label="切换学习视图模式"
          >
            <button
              type="button"
              role="tab"
              aria-selected={layoutMode === 'split'}
              className={layoutMode === 'split' ? 'is-active' : ''}
              onClick={() => setLayoutMode('split')}
              title="左讲义 + 右 3D 与实时代码台（最适合零基础边学边练）"
            >
              <Columns2 size={13} aria-hidden="true" />
              专注分屏
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={layoutMode === 'stage3d'}
              className={layoutMode === 'stage3d' ? 'is-active' : ''}
              onClick={() => setLayoutMode('stage3d')}
              title="全屏沉浸式 3D 教室漫游"
            >
              <Box size={13} aria-hidden="true" />
              全屏 3D
            </button>
          </div>

          <button
            type="button"
            className="hud-pill-btn hud-pill-btn--compact"
            onClick={() => setFullSheetOpen(true)}
          >
            <BookOpen size={13} aria-hidden="true" />
            完整教材
          </button>

          {layoutMode === 'stage3d' && (
            <button
              type="button"
              className={`hud-pill-btn hud-pill-btn--compact ${showRightHud ? 'is-on' : ''}`}
              onClick={() => setShowRightHud((v) => !v)}
            >
              <Code2 size={13} aria-hidden="true" />
              {showRightHud ? '关闭代码台' : '打开代码台'}
            </button>
          )}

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

      {/* =================================================================
          MODE A (DEFAULT): BEGINNER-FIRST SPLIT WORKBENCH
          Left = Focused Mentor Lesson | Right = Embedded 3D + Live Code IDE
         ================================================================= */}
      {layoutMode === 'split' ? (
        <div className="split-workbench">
          <MentorLessonPane
            chapter={chapter}
            chapterGuide={chapterGuide}
            episode={episode}
            textbook={textbook}
            guidedSteps={guidedSteps}
            guideStepIdx={guideStepIdx}
            quizChoiceId={selectedOption}
            passedExercises={passedExercises}
            hasNextEpisode={episode.id < totalEpisodes}
            onSelectGuideStep={(idx) => applyGuideStepSync(idx)}
            onTriggerStepDemo={(idx) => {
              setStageCollapsed(false);
              applyGuideStepSync(idx);
            }}
            onPickQuizOption={(optionId, isCorrect) => {
              setSelectedOption(optionId);
              if (isCorrect) {
                onSolveQuiz(episode.id);
              }
            }}
            onLoadAndRunCode={handleLoadAndRun}
            onLoadCodeOnly={handleLoadCodeOnly}
            onFinishAndNext={() => {
              if (!isCompleted) onToggleComplete(episode.id);
              if (episode.id < totalEpisodes) onSelectEpisode(episode.id + 1);
            }}
            onSelectEpisode={onSelectEpisode}
            onOpenFullSheet={() => setFullSheetOpen(true)}
          />

          <div className="split-right-col">
            {/* Top Embedded Live 3D Stage */}
            <section
              className={`split-stage-box ${stageCollapsed ? 'is-collapsed' : ''}`}
              aria-label="3D 概念演示舞台"
            >
              <div className="split-stage-bar">
                <div className="split-stage-bar__left">
                  <span className="split-stage-bar__title">
                    3D 互动演示 · {chapter.zone}
                  </span>
                  {!stageCollapsed && render3DControlsInline()}
                </div>
                <div className="split-stage-bar__right">
                  {!stageCollapsed && (
                    <>
                      <button
                        type="button"
                        className="stage-icon-btn"
                        onClick={() => setResetCamSignal((n) => n + 1)}
                        title="复位 3D 视角"
                      >
                        <RotateCcw size={13} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="stage-icon-btn"
                        onClick={() => setLayoutMode('stage3d')}
                        title="放大至全屏 3D 漫游"
                      >
                        <Maximize2 size={13} aria-hidden="true" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="stage-toggle-btn"
                    onClick={() => setStageCollapsed((v) => !v)}
                  >
                    {stageCollapsed ? (
                      <>
                        <ChevronDown size={13} aria-hidden="true" />
                        展开 3D 舞台
                      </>
                    ) : (
                      <>
                        <ChevronUp size={13} aria-hidden="true" />
                        收起给代码腾空间
                      </>
                    )}
                  </button>
                </div>
              </div>

              {!stageCollapsed && (
                <div className="split-stage-canvas">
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
                    boardMode="syntax"
                    boardOpen={false}
                    themeMode={themeMode}
                    resetSignal={resetCamSignal}
                    rightPanelOpen={false}
                  />
                </div>
              )}
            </section>

            {/* Bottom Always-Open Python 3 Code Lab */}
            <div className="split-sandbox-box">
              <PythonSandbox
                code={sandboxCode}
                defaultCode={initialCode}
                capstoneFile={episode.isCapstone ? chapter.workFile : undefined}
                capstoneCode={episode.isCapstone ? chapter.workCode : undefined}
                expectedOutput={
                  exerciseGradingActive && primaryExercise
                    ? primaryExercise.expectedOutput
                    : undefined
                }
                activeExerciseTitle={
                  exerciseGradingActive && primaryExercise
                    ? primaryExercise.title
                    : undefined
                }
                expectedNote={!exerciseGradingActive ? episode.review.output : undefined}
                runTrigger={runTrigger}
                hasNextEpisode={episode.id < totalEpisodes}
                onNextEpisode={() => {
                  if (!isCompleted) onToggleComplete(episode.id);
                  if (episode.id < totalEpisodes) onSelectEpisode(episode.id + 1);
                }}
                onChangeCode={setSandboxCode}
                onRunResult={handleSandboxRunResult}
              />
            </div>
          </div>
        </div>
      ) : (
        /* =================================================================
           MODE B (OPTIONAL): IMMERSIVE FULL-SCREEN 3D CLASSROOM
           ================================================================= */
        <>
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
              handleLoadCodeOnly(c, false);
              setShowRightHud(true);
            }}
            onOpenFullSheet={() => setFullSheetOpen(true)}
          />

          {showRightHud && (
            <aside className="hud-code-drawer" aria-label="Python 3 代码控制台">
              <PythonSandbox
                code={sandboxCode}
                defaultCode={initialCode}
                capstoneFile={episode.isCapstone ? chapter.workFile : undefined}
                capstoneCode={episode.isCapstone ? chapter.workCode : undefined}
                expectedOutput={
                  exerciseGradingActive && primaryExercise
                    ? primaryExercise.expectedOutput
                    : undefined
                }
                expectedNote={episode.review.output}
                runTrigger={runTrigger}
                onChangeCode={setSandboxCode}
                onRunResult={handleSandboxRunResult}
              />
            </aside>
          )}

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
                  上一节
                </button>

                {render3DControlsInline() ?? (
                  <div className="segmented-control" role="tablist" aria-label="切换本节实验代码">
                    {episode.codeBlocks.map((sn, idx) => (
                      <button
                        key={sn.index}
                        type="button"
                        role="tab"
                        onClick={() => handleLoadAndRun(sn.code, false)}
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
                    下一节
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* FULL TEXTBOOK REFERENCE DIALOG */}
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
                              handleLoadAndRun(sec.code!.code, false);
                              setFullSheetOpen(false);
                            }}
                          >
                            <Play size={12} aria-hidden="true" />
                            载入代码台运行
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
                                handleLoadCodeOnly(ex.starterCode, true);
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
                                handleLoadCodeOnly(ex.solutionCode, true);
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
