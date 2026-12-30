import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, PlayCircle } from 'lucide-react';
import type { Chapter, Episode } from '../types';
import type { PyRunResult } from '../lib/pyodideRunner';
import type { WorldThemeMode } from '../lib/threeHelpers';
import { getGuidedSteps } from '../lib/guidedSteps';
import {
  CHAPTER_GUIDES,
  EPISODE_QUIZZES,
  TEXTBOOK_LESSONS,
} from '../data/textbook';
import { CHAPTER_VIDEOS } from '../data/chapterVideos';
import { ChapterScene2D } from './ChapterScene2D';
import { ChapterVideoDialog } from './ChapterVideoDialog';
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
  const textbook = TEXTBOOK_LESSONS[episode.id];
  const chapterGuide = CHAPTER_GUIDES[chapter.id];
  const episodeQuiz = EPISODE_QUIZZES[episode.id];
  const chapterVideo = CHAPTER_VIDEOS[chapter.id] ?? null;
  const guidedSteps = useMemo(
    () => getGuidedSteps(episode, chapter, textbook, chapterGuide, episodeQuiz),
    [episode, chapter, textbook, chapterGuide, episodeQuiz]
  );

  const [guideStepIdx, setGuideStepIdx] = useState(0);
  const [liveRun, setLiveRun] = useState<PyRunResult | null>(null);
  const [lastRanCode, setLastRanCode] = useState('');
  const [passedExercises, setPassedExercises] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    setGuideStepIdx(0);
    setLiveRun(null);
    setLastRanCode('');
    setPassedExercises([]);
    setSelectedOption(null);
  }, [episode, chapter]);

  useEffect(() => {
    setVideoOpen(false);
  }, [chapter.id]);

  const handleSandboxRunResult = (res: PyRunResult) => {
    setLiveRun(res);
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

  return (
    <div className="lesson-game-shell lesson-game-shell--split">
      {/* CLEAN TOP SUB-BAR: Chapter + Episodes | Mastered */}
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
          {chapterVideo && (
            <button
              type="button"
              className="hud-pill-btn hud-pill-btn--compact hud-video-btn"
              onClick={() => setVideoOpen(true)}
              title={chapterVideo.title}
            >
              <PlayCircle size={14} aria-hidden="true" />
              本章动画导学 ({chapterVideo.durationLabel})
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

      {/* 6:4 SPLIT WORKBENCH: Left 60% Interactive Textbook | Right 40% Living 2D Scene */}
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
          onSelectGuideStep={(idx) => setGuideStepIdx(idx)}
          onTriggerStepDemo={(idx) => setGuideStepIdx(idx)}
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
          <section
            className="split-stage-box split-stage-box--full split-stage-box--2d"
            aria-label={`2D ${chapter.zone}动态橱窗`}
          >
            <ChapterScene2D
              chapterId={chapter.id}
              episodeId={episode.id}
              guideStepIdx={guideStepIdx}
              liveRun={liveRun}
              ranCode={lastRanCode}
              themeMode={themeMode}
              onClearLiveRun={() => {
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
                    <span>左侧运行发现报错，修改后再点「运行」即可同步更新右侧动画</span>
                  </>
                )
              ) : (
                <>
                  <span className="split-stage-dot" aria-hidden="true" />
                  <span>在左侧任意代码块改写并点「运行」，右侧「{chapter.zone}」2D 动画实时响应</span>
                </>
              )}
            </div>
          </section>
        </div>
      </div>

      <ChapterVideoDialog
        open={videoOpen}
        video={chapterVideo}
        onClose={() => setVideoOpen(false)}
      />
    </div>
  );
};
