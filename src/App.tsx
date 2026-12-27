import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Map as MapIcon, Search } from 'lucide-react';
import rawCurriculum from './data/curriculum.json';
import type { CurriculumData, UserProgress } from './types';
import { loadProgress, saveProgress } from './lib/storage';
import { CityMapHome } from './components/CityMapHome';
import { LessonStudio } from './components/LessonStudio';
import { CheatSheetDialog } from './components/CheatSheetDialog';
import { SearchDialog } from './components/SearchDialog';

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
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setActiveEpisodeId(parseHashEpisodeId());
    };
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('scroll', onScroll);
    };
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
      document.title = `${activeEpisode.code} ${activeEpisode.title} | 看见 Python`;
    } else {
      document.title = '看见 Python · 和机器人一起建一座城';
    }
  }, [activeEpisode]);

  const navigateHome = useCallback(() => {
    window.location.hash = '#/';
    setActiveEpisodeId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectEpisode = useCallback((episodeId: number) => {
    const code = String(episodeId).padStart(3, '0');
    window.location.hash = `#/ep/${code}`;
    setActiveEpisodeId(episodeId);
    setProgress((prev) => ({ ...prev, lastEpisodeId: episodeId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      return {
        ...prev,
        solvedQuizzes: [...prev.solvedQuizzes, episodeId],
      };
    });
  }, []);

  const pct = Math.round(
    (progress.completedEpisodes.length / curriculum.totalEpisodes) * 100
  );

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        跳至主内容
      </a>

      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="site-header__inner">
          <button type="button" className="brand-btn" onClick={navigateHome}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <polygon points="12,2 22,7.5 12,13 2,7.5" fill="#FFA866" />
              <polygon points="2,7.5 12,13 12,22 2,16.5" fill="#E85D2A" />
              <polygon points="22,7.5 22,16.5 12,22 12,13" fill="#0C8C6C" />
            </svg>
            <span className="brand-name">看见 Python</span>
          </button>

          <nav className="site-nav" aria-label="主导航">
            <button
              type="button"
              className={`nav-btn ${!activeEpisode ? 'is-active' : ''}`}
              onClick={navigateHome}
            >
              <MapIcon size={15} aria-hidden="true" />
              城市沙盘
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={15} aria-hidden="true" />
              搜索 95 集
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => setCheatSheetOpen(true)}
            >
              <BookOpen size={15} aria-hidden="true" />
              报错速查
            </button>
          </nav>

          <div
            className="progress-meter"
            title={`已点亮 ${progress.completedEpisodes.length} / 95 集`}
          >
            <span className="progress-meter__track">
              <span style={{ inlineSize: `${pct}%` }} />
            </span>
            <span className="progress-meter__text">
              {progress.completedEpisodes.length}/95
            </span>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="site-main">
        {activeEpisode && activeChapter ? (
          <LessonStudio
            chapter={activeChapter}
            chapterEpisodes={activeChapterEpisodes}
            episode={activeEpisode}
            isCompleted={progress.completedEpisodes.includes(activeEpisode.id)}
            isQuizSolved={progress.solvedQuizzes.includes(activeEpisode.id)}
            totalEpisodes={curriculum.totalEpisodes}
            onNavigateHome={navigateHome}
            onSelectEpisode={selectEpisode}
            onToggleComplete={toggleComplete}
            onSolveQuiz={solveQuiz}
          />
        ) : (
          <CityMapHome
            data={curriculum}
            progress={progress}
            onSelectEpisode={selectEpisode}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenCheatSheet={() => setCheatSheetOpen(true)}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <span>看见 Python · 和机器人一起建一座城（19 章 · 95 集）</span>
          <span>Pyodide 浏览器直跑 Python 3 · 学习进度本地保存</span>
        </div>
      </footer>

      <CheatSheetDialog
        open={cheatSheetOpen}
        onClose={() => setCheatSheetOpen(false)}
        onJumpEpisode={selectEpisode}
      />
      <SearchDialog
        open={searchOpen}
        episodes={curriculum.episodes}
        chapters={curriculum.chapters}
        onClose={() => setSearchOpen(false)}
        onSelectEpisode={selectEpisode}
      />
    </div>
  );
};

export default App;
