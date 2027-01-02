import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, ListTree, Moon, Sun } from 'lucide-react';
import rawCurriculum from './data/curriculum.json';
import type { CurriculumData, UserProgress } from './types';
import type { WorldThemeMode } from './lib/threeHelpers';
import { loadProgress, saveProgress } from './lib/storage';
import { CityMapHome, type HomeViewMode } from './components/CityMapHome';
import { CityLoadingScreen } from './components/CityLoadingScreen';
import { LessonStudio } from './components/LessonStudio';
import { CheatSheetDialog } from './components/CheatSheetDialog';

const curriculum = rawCurriculum as unknown as CurriculumData;

function parseHashEpisodeId(): number | null {
  const hash = window.location.hash;
  const m = hash.match(/^#\/ep\/(\d+)$/);
  if (!m) return null;
  const id = parseInt(m[1], 10);
  return id >= 1 && id <= curriculum.totalEpisodes ? id : null;
}

export const App: React.FC = () => {
  const [activeEpisodeId, setActiveEpisodeId] = useState<number | null>(() =>
    parseHashEpisodeId()
  );
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [themeMode, setThemeMode] = useState<WorldThemeMode>('day');
  const [homeViewMode, setHomeViewMode] = useState<HomeViewMode>('map');
  const [syllabusResetKey, setSyllabusResetKey] = useState(0);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [hasCityRevealedOnce, setHasCityRevealedOnce] = useState(false);
  const [cityLoadState, setCityLoadState] = useState<{
    percent: number;
    label: string;
    ready: boolean;
  }>({
    percent: 6,
    label: '正在唤醒陪学小猫「小墨」并加载 3D 城市场景…',
    ready: false,
  });

  const handleCityLoadProgress = useCallback((percent: number, label: string) => {
    setCityLoadState((prev) => ({
      percent: Math.max(prev.percent, percent),
      label,
      ready: prev.ready,
    }));
  }, []);

  const handleCitySceneReady = useCallback(() => {
    setCityLoadState((prev) => ({
      percent: 100,
      label: prev.label || '所有场景已渲染完成，欢迎漫游！',
      ready: true,
    }));
  }, []);

  const handleLoaderExited = useCallback(() => {
    setHasCityRevealedOnce(true);
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveEpisodeId(parseHashEpisodeId());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const activeEpisode = useMemo(
    () =>
      activeEpisodeId
        ? curriculum.episodes.find((e) => e.id === activeEpisodeId) ?? null
        : null,
    [activeEpisodeId]
  );

  const activeChapter = useMemo(
    () =>
      activeEpisode
        ? curriculum.chapters.find((c) => c.id === activeEpisode.chapterId) ?? null
        : null,
    [activeEpisode]
  );

  const activeChapterEpisodes = useMemo(
    () =>
      activeChapter
        ? curriculum.episodes.filter((e) => e.chapterId === activeChapter.id)
        : [],
    [activeChapter]
  );

  useEffect(() => {
    if (activeEpisode) {
      document.title = `${activeEpisode.code} ${activeEpisode.title} | 看见 Python · 跟着顺顺游览一座城`;
    } else {
      document.title = '看见 Python · 跟着顺顺游览一座城';
    }
  }, [activeEpisode]);

  const navigateHome = useCallback(() => {
    window.location.hash = '#/';
    setActiveEpisodeId(null);
    setHomeViewMode('map');
  }, []);

  const navigateSyllabus = useCallback(() => {
    window.location.hash = '#/';
    setActiveEpisodeId(null);
    setHomeViewMode('syllabus');
    setSyllabusResetKey((k) => k + 1);
  }, []);

  const selectEpisode = useCallback((episodeId: number) => {
    const code = String(episodeId).padStart(3, '0');
    window.location.hash = `#/ep/${code}`;
    setActiveEpisodeId(episodeId);
    setProgress((prev) => ({ ...prev, lastEpisodeId: episodeId }));
  }, []);

  const toggleComplete = useCallback((episodeId: number) => {
    setProgress((prev) => {
      const exists = prev.completedEpisodes.includes(episodeId);
      const next = exists
        ? prev.completedEpisodes.filter((id) => id !== episodeId)
        : [...prev.completedEpisodes, episodeId];
      return { ...prev, completedEpisodes: next };
    });
  }, []);

  const solveQuiz = useCallback((episodeId: number) => {
    setProgress((prev) => {
      if (prev.solvedQuizzes.includes(episodeId)) return prev;
      return { ...prev, solvedQuizzes: [...prev.solvedQuizzes, episodeId] };
    });
  }, []);

  const showInitialCityLoader =
    !hasCityRevealedOnce && !activeEpisode && homeViewMode === 'map';

  return (
    <div className={`game-viewport game-viewport--${themeMode}`}>
      <div
        className={`game-viewport__shell ${showInitialCityLoader ? 'is-booting' : ''}`}
        {...(showInitialCityLoader ? ({ inert: true, 'aria-hidden': true } as Record<string, unknown>) : {})}
      >
      {/* Slim Floating Game Top HUD: Left Brand (=3D City), Center Theme Switch, Right Syllabus + Python Cheatsheet + Progress */}
      <header className="game-topbar">
        <button
          type="button"
          className="game-brand"
          onClick={navigateHome}
          title="返回 3D 城市地图"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <polygon points="12,2 22,7.5 12,13 2,7.5" fill="#FFB375" />
            <polygon points="2,7.5 12,13 12,22 2,16.5" fill="#EC6838" />
            <polygon points="22,7.5 22,16.5 12,22 12,13" fill="#119977" />
          </svg>
          <span className="game-brand__name">看见 Python</span>
          <span className="game-brand__sub">
            {activeEpisode || homeViewMode === 'syllabus'
              ? '返回 3D 城市'
              : '跟着顺顺游览一座城'}
          </span>
        </button>

        <div className="game-topbar__center">
          <button
            type="button"
            className="hud-pill-btn hud-theme-btn"
            onClick={() => setThemeMode((m) => (m === 'day' ? 'night' : 'day'))}
            aria-label={themeMode === 'day' ? '切换至城市夜景模式' : '切换至晴朗白昼模式'}
            title={themeMode === 'day' ? '切换夜景灯光' : '切换晴朗白昼'}
          >
            {themeMode === 'day' ? (
              <>
                <Moon size={15} aria-hidden="true" />
                夜景
              </>
            ) : (
              <>
                <Sun size={15} aria-hidden="true" />
                白昼
              </>
            )}
          </button>

          {!activeEpisode && homeViewMode === 'map' && (
            <div
              className="hud-controls-tip hud-controls-tip--top"
              aria-label="3D 城市快捷键提示"
            >
              <span className="hud-controls-tip__item">
                <kbd>W</kbd>
                <kbd>S</kbd> 拉近/拉远
              </span>
              <span className="hud-controls-tip__sep" aria-hidden="true">·</span>
              <span className="hud-controls-tip__item">
                <kbd>A</kbd>
                <kbd>D</kbd> 左移/右移
              </span>
              <span className="hud-controls-tip__sep" aria-hidden="true">·</span>
              <span className="hud-controls-tip__item">
                <kbd>空格</kbd>+拖拽 平移
              </span>
              <span className="hud-controls-tip__sep" aria-hidden="true">·</span>
              <span className="hud-controls-tip__item">
                <kbd>Enter</kbd> 进入章节
              </span>
            </div>
          )}
        </div>

        <nav className="game-hud-actions" aria-label="主功能控制">
          <button
            type="button"
            className={`hud-pill-btn ${!activeEpisode && homeViewMode === 'syllabus' ? 'is-on' : ''}`}
            onClick={navigateSyllabus}
          >
            <ListTree size={15} aria-hidden="true" />
            课程大纲
          </button>
          <button
            type="button"
            className="hud-pill-btn"
            onClick={() => setCheatSheetOpen(true)}
          >
            <BookOpen size={15} aria-hidden="true" />
            Python 速查
          </button>
          <div className="hud-progress-badge" title="已探索进度">
            已探索{' '}
            <strong>
              {
                progress.completedEpisodes.filter(
                  (id) => id >= 1 && id <= curriculum.totalEpisodes
                ).length
              }
            </strong>
            /{curriculum.totalEpisodes}
          </div>
        </nav>
      </header>

      {/* Full-Screen 100dvh 3D Game World (Overworld OR Lesson Stage) */}
      <main className="game-stage-root">
        {activeEpisode && activeChapter ? (
          <LessonStudio
            chapter={activeChapter}
            chapterEpisodes={activeChapterEpisodes}
            episode={activeEpisode}
            completedEpisodes={progress.completedEpisodes}
            isCompleted={progress.completedEpisodes.includes(activeEpisode.id)}
            isQuizSolved={progress.solvedQuizzes.includes(activeEpisode.id)}
            totalEpisodes={curriculum.totalEpisodes}
            themeMode={themeMode}
            onNavigateHome={navigateHome}
            onSelectEpisode={selectEpisode}
            onToggleComplete={toggleComplete}
            onSolveQuiz={solveQuiz}
          />
        ) : (
          <CityMapHome
            data={curriculum}
            progress={progress}
            themeMode={themeMode}
            viewMode={homeViewMode}
            syllabusResetKey={syllabusResetKey}
            suppressInlineLoader={showInitialCityLoader}
            onCityLoadProgress={handleCityLoadProgress}
            onCitySceneReady={handleCitySceneReady}
            onChangeViewMode={setHomeViewMode}
            onSelectEpisode={selectEpisode}
          />
        )}
      </main>

      <CheatSheetDialog
        open={cheatSheetOpen}
        onClose={() => setCheatSheetOpen(false)}
      />
      </div>

      {showInitialCityLoader && (
        <CityLoadingScreen
          percent={cityLoadState.percent}
          stageLabel={cityLoadState.label}
          ready={cityLoadState.ready}
          themeMode={themeMode}
          onExited={handleLoaderExited}
        />
      )}
    </div>
  );
};

export default App;
