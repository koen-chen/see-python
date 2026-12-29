import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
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
import {
  formatPythonStdoutForSpeech,
  isSpeechSupported,
  loadVoiceEnabled,
  saveVoiceEnabled,
  speakRobotText,
  stopRobotSpeech,
} from '../lib/robotVoice';
import { LessonWorld3D } from './LessonWorld3D';
import { Ch01BakeryLab2D } from './Ch01BakeryLab2D';
import { MentorLessonPane } from './MentorLessonPane';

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
  const visualConfig = episode.id <= 4 ? CH01_VISUALS[episode.id] : undefined;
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
  const [lastRanCode, setLastRanCode] = useState('');
  const [resetCamSignal, setResetCamSignal] = useState(0);

  const [passedExercises, setPassedExercises] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const speechAvailable = useMemo(() => isSpeechSupported(), []);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(() => loadVoiceEnabled());
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speakText = useCallback((rawText: string) => {
    const clean = rawText.trim();
    if (!clean) return;
    speakRobotText(clean, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  }, []);

  const toggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      saveVoiceEnabled(next);
      if (!next) {
        stopRobotSpeech();
        setIsSpeaking(false);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      stopRobotSpeech();
    };
  }, []);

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
  };

  useEffect(() => {
    const cfg = episode.id <= 4 ? CH01_VISUALS[episode.id] : undefined;
    const tb = TEXTBOOK_LESSONS[episode.id];
    const cg = CHAPTER_GUIDES[chapter.id];
    const qz = EPISODE_QUIZZES[episode.id] ?? cfg?.quiz;
    const stepsList = getGuidedSteps(episode, chapter, tb, cg, qz);
    const firstSync = stepsList[0]?.syncVisual;

    stopRobotSpeech();
    setIsSpeaking(false);
    setGuideStepIdx(0);
    setScenarioIdx(firstSync?.scenarioIdx ?? 0);
    setStepIdx(firstSync?.stepIdx ?? 0);
    setIsPlaying(false);
    setQaSold(firstSync?.qaSold ?? 0);
    setLiveRun(null);
    setLastRanCode('');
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
    if (n > 0 && !isCompleted) {
      onToggleComplete(episode.id);
    }
  };

  const handleSandboxRunResult = (res: PyRunResult) => {
    setLiveRun(res);

    if (voiceEnabled && speechAvailable) {
      if (res.ok && res.stdout.trim()) {
        const spoken = formatPythonStdoutForSpeech(res.stdout);
        if (spoken) speakText(spoken);
      } else if (!res.ok) {
        speakText('代码运行遇到一个小报错，对照左边排错提示修改后再试试吧');
      }
    }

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
              disabled={stepIdx <= 0}
              onClick={() => {
                setIsPlaying(false);
                setLiveRun(null);
                setStepIdx((s) => Math.max(0, s - 1));
              }}
              aria-label="上一步"
            >
              <ChevronLeft size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => {
                setLiveRun(null);
                if (stepIdx >= totalSteps - 1) {
                  setStepIdx(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
            >
              {isPlaying ? (
                <>
                  <Pause size={12} aria-hidden="true" /> 暂停
                </>
              ) : (
                <>
                  <Play size={12} aria-hidden="true" />
                  {stepIdx + 1}/{totalSteps}
                </>
              )}
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm"
              disabled={stepIdx >= totalSteps - 1}
              onClick={() => {
                setIsPlaying(false);
                setLiveRun(null);
                setStepIdx((s) => Math.min(totalSteps - 1, s + 1));
              }}
              aria-label="下一步"
            >
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      );
    }

    if (visualConfig?.mode === 'counterexample-lab') {
      return (
        <div className="segmented-control" role="tablist" aria-label="反例试卖数量">
          {[0, 1, 2, 3, 4].map((n) => (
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
    <div className="lesson-game-shell lesson-game-shell--split">
      {/* CLEAN TOP SUB-BAR: Chapter + Episodes | Robot Voice Toggle + Mastered */}
      <div className="lesson-subbar lesson-subbar--split">
        <div className="lesson-subbar__group">
          <span
            className="lesson-subbar__place"
            title={`${chapter.name}（场景：${chapter.zone}）`}
          >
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
          {speechAvailable && (
            <button
              type="button"
              className={`hud-pill-btn hud-pill-btn--compact ${
                voiceEnabled ? 'is-voice-on' : ''
              }`}
              onClick={toggleVoice}
              title={
                voiceEnabled
                  ? '已开启机器人语音播报运行结果（点击静音）'
                  : '已静音（点击开启机器人语音播报）'
              }
            >
              {voiceEnabled ? (
                <>
                  <Volume2 size={13} aria-hidden="true" />
                  {isSpeaking ? '播报中…' : '语音播报'}
                </>
              ) : (
                <>
                  <VolumeX size={13} aria-hidden="true" />
                  语音已关
                </>
              )}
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

      {/* 6:4 SPLIT WORKBENCH (Left 60% Interactive Textbook | Right 40% Visual Stage) */}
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
          onTriggerStepDemo={(idx) => applyGuideStepSync(idx)}
          onPickQuizOption={(optionId, isCorrect) => {
            setSelectedOption(optionId);
            if (isCorrect) {
              onSolveQuiz(episode.id);
            }
          }}
          onInlineRunResult={(ranCode, res) => {
            setLastRanCode(ranCode);
            handleSandboxRunResult(res);
          }}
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
          {chapter.id === 1 ? (
            /* Chapter 1: Living Animated 2D Bakery Shop Window */
            <section
              className="split-stage-box split-stage-box--full split-stage-box--2d"
              aria-label="2D 面包店动态橱窗"
            >
              <Ch01BakeryLab2D
                episodeId={episode.id}
                guideStepIdx={guideStepIdx}
                liveRun={liveRun}
                ranCode={lastRanCode}
                themeMode={themeMode}
                isSpeaking={isSpeaking}
                speechAvailable={speechAvailable}
                onSpeakOutput={(text) => speakText(text)}
                onClearLiveRun={() => {
                  stopRobotSpeech();
                  setIsSpeaking(false);
                  setLiveRun(null);
                  setLastRanCode('');
                }}
              />
              <div className="split-stage-foot" aria-live="polite">
                {liveRun ? (
                  liveRun.ok ? (
                    <>
                      <span className="split-stage-dot is-ok" aria-hidden="true" />
                      <span>
                        已与左侧运行结果实时联动（{liveRun.durationMs}ms）
                        {liveRun.vars.length > 0 &&
                          ` · ${liveRun.vars
                            .slice(0, 3)
                            .map((v) => `${v.name}=${v.value}`)
                            .join('，')}`}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="split-stage-dot is-err" aria-hidden="true" />
                      <span>左侧运行发现报错，修改后再点「运行」即可同步更新面包店橱窗</span>
                    </>
                  )
                ) : (
                  <>
                    <span className="split-stage-dot" aria-hidden="true" />
                    <span>在左侧任意代码块改写并点「运行」，右侧面包店动画与机器人语音实时响应</span>
                  </>
                )}
              </div>
            </section>
          ) : (
            /* Chapters 02-18: Full-Height Dedicated Live 3D Stage */
            <section
              className="split-stage-box split-stage-box--full"
              aria-label="3D 概念演示舞台"
            >
              <div className="split-stage-bar">
                <div className="split-stage-bar__left">
                  <span className="split-stage-bar__title">
                    3D 互动场景 · {chapter.zone}
                  </span>
                  {render3DControlsInline()}
                </div>
                <div className="split-stage-bar__right">
                  <button
                    type="button"
                    className="stage-icon-btn"
                    onClick={() => setResetCamSignal((n) => n + 1)}
                    title="复位 3D 视角"
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    复位视角
                  </button>
                </div>
              </div>

              <div className="split-stage-canvas">
                <LessonWorld3D
                  mode="district-live"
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

              <div className="split-stage-foot" aria-live="polite">
                {liveRun ? (
                  liveRun.ok ? (
                    <>
                      <span className="split-stage-dot is-ok" aria-hidden="true" />
                      <span>
                        已与左侧运行结果实时联动（{liveRun.durationMs}ms）
                        {liveRun.vars.length > 0 &&
                          ` · ${liveRun.vars
                            .slice(0, 3)
                            .map((v) => `${v.name}=${v.value}`)
                            .join('，')}`}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="split-stage-dot is-err" aria-hidden="true" />
                      <span>左侧运行发现报错，修改后再点「运行」即可同步更新 3D 演示</span>
                    </>
                  )
                ) : (
                  <>
                    <span className="split-stage-dot" aria-hidden="true" />
                    <span>在左侧任意知识段落中直接改代码并点「运行」，右侧 3D 场景与语音实时响应</span>
                  </>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
