import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Code2,
  Columns2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { Chapter, Episode } from '../types';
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

export const LessonStudio: React.FC<LessonStudioProps> = ({
  chapter,
  chapterEpisodes,
  episode,
  completedEpisodes,
  isCompleted,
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

  // Beginner-first default: Split-screen workbench (Mentor Left + 3D Stage & Live Python Right)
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
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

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
      {/* CLEAN, MINIMAL TOP SUB-BAR (Zero modals, zero redundant buttons!) */}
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
          Left = Complete Mentor Lesson | Right = Embedded 3D + Live Python IDE
         ================================================================= */}
      {layoutMode === 'split' ? (
        <div className="split-workbench">
          <MentorLessonPane
            chapter={chapter}
            chapterGuide={chapterGuide}
            episode={episode}
            textbook={textbook}
            episodeQuiz={episodeQuiz}
            guidedSteps={guidedSteps}
            guideStepIdx={guideStepIdx}
            quizChoiceId={selectedOption}
            passedExercises={passedExercises}
            hasPrevEpisode={episode.id > 1}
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
            onPrevEpisode={() => {
              if (episode.id > 1) onSelectEpisode(episode.id - 1);
            }}
            onFinishAndNext={() => {
              if (!isCompleted) onToggleComplete(episode.id);
              if (episode.id < totalEpisodes) onSelectEpisode(episode.id + 1);
            }}
            onSelectEpisode={onSelectEpisode}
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
            onSwitchToSplit={() => setLayoutMode('split')}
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
    </div>
  );
};
