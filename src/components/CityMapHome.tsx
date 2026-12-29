import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Play, RotateCcw } from 'lucide-react';
import type { Chapter, CurriculumData, Episode, UserProgress } from '../types';
import type { WorldThemeMode } from '../lib/threeHelpers';
import { CHAPTER_GUIDES } from '../data/textbook';
import { CityWorld3D } from './CityWorld3D';

interface CityMapHomeProps {
  data: CurriculumData;
  progress: UserProgress;
  themeMode: WorldThemeMode;
  onSelectEpisode: (episodeId: number) => void;
}

export const CityMapHome: React.FC<CityMapHomeProps> = ({
  data,
  progress,
  themeMode,
  onSelectEpisode,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<number>(() => {
    if (progress.lastEpisodeId) {
      const ep = data.episodes.find((e) => e.id === progress.lastEpisodeId);
      if (ep) return ep.chapterId;
    }
    return 1;
  });
  const [stageFilter, setStageFilter] = useState<number | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  const completedSet = useMemo(
    () => new Set(progress.completedEpisodes),
    [progress.completedEpisodes]
  );

  const episodesByChapter = useMemo(() => {
    const map = new Map<number, Episode[]>();
    for (const ep of data.episodes) {
      const list = map.get(ep.chapterId) ?? [];
      list.push(ep);
      map.set(ep.chapterId, list);
    }
    return map;
  }, [data.episodes]);

  const selectedChapter: Chapter =
    data.chapters.find((c) => c.id === selectedChapterId) ?? data.chapters[0];
  const selectedGuide = CHAPTER_GUIDES[selectedChapter.id];
  const selectedEpisodes = episodesByChapter.get(selectedChapter.id) ?? [];
  const selectedDoneCount = selectedEpisodes.filter((e) =>
    completedSet.has(e.id)
  ).length;

  const handleSelectStage = (stageId: number | null) => {
    setStageFilter(stageId);
    if (stageId !== null) {
      const firstInStage = data.chapters.find((c) => c.stageId === stageId);
      if (firstInStage) setSelectedChapterId(firstInStage.id);
    }
  };

  return (
    <div className="overworld-shell">
      {/* FULL-SCREEN 100dvw x 100dvh 3D CITY WORLD */}
      <CityWorld3D
        chapters={data.chapters}
        completedEpisodes={completedSet}
        selectedChapterId={selectedChapter.id}
        activeStageFilter={stageFilter}
        themeMode={themeMode}
        resetSignal={resetSignal}
        onSelectChapter={setSelectedChapterId}
        onEnterChapter={(chId) => {
          const ch = data.chapters.find((c) => c.id === chId);
          if (ch) onSelectEpisode(ch.startEp);
        }}
      />

      {/* Top-Left Minimal Floating Title Card (never blocks the 3D center) */}
      <section className="hud-corner-intro" aria-label="城市漫游导览">
        <h1>和机器人漫游一座城</h1>
        <p>
          游览 19 处城市地标，用真实 Python 3 代码揭开每一处运转的底层原理。
        </p>
      </section>

      {/* Right Floating Translucent Glass Landmark Inspector Card */}
      <aside className="hud-landmark-panel" aria-label="当前地标探索站">
        <div className="hud-landmark-panel__head">
          <div className="hud-landmark-num">
            第 {String(selectedChapter.id).padStart(2, '0')} 章 · 3D 场景：{selectedChapter.zone}
          </div>
          <h2>{selectedChapter.name}</h2>
          {selectedGuide ? (
            <>
              <p className="hud-landmark-mentor">{selectedGuide.mentorIntro}</p>
              <div className="hud-landmark-model">
                <strong>心智模型：</strong>
                {selectedGuide.keyMentalModel}
              </div>
            </>
          ) : (
            <p className="hud-landmark-meta">
              核心语法：{selectedChapter.conceptsSummary}
            </p>
          )}
        </div>

        <ol className="hud-ep-list">
          {selectedEpisodes.map((ep) => {
            const done = completedSet.has(ep.id);
            const role = selectedGuide?.learningPath.find((r) => r.episodeId === ep.id);
            return (
              <li key={ep.id}>
                <button
                  type="button"
                  className="hud-ep-btn"
                  onClick={() => onSelectEpisode(ep.id)}
                  title={role?.focus}
                >
                  <span className="hud-ep-btn__code">{ep.code}</span>
                  <span className="hud-ep-btn__main">
                    {role && <span className="hud-ep-btn__tag">{role.stageTag}</span>}
                    <span className="hud-ep-btn__title">{ep.title}</span>
                  </span>
                  {done ? (
                    <CheckCircle2 size={15} className="icon-done" aria-label="已探索" />
                  ) : (
                    <ArrowRight size={14} aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="hud-landmark-foot">
          <span className="hud-landmark-prog">
            本站进度 {selectedDoneCount}/5
          </span>
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={() => onSelectEpisode(selectedChapter.startEp)}
          >
            <Play size={14} aria-hidden="true" />
            进入探索（按 E）
          </button>
        </div>
      </aside>

      {/* Bottom-Center Floating Game Dock: District Camera Jumps + WASD Controls Hint */}
      <div className="hud-bottom-dock">
        <div
          className="segmented-control hud-glass-dock"
          role="tablist"
          aria-label="漫游街区快捷视角"
        >
          <button
            type="button"
            role="tab"
            aria-selected={stageFilter === null}
            className={stageFilter === null ? 'is-active' : ''}
            onClick={() => handleSelectStage(null)}
          >
            <Compass size={14} aria-hidden="true" />
            全城漫游
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stageFilter === 1}
            className={stageFilter === 1 ? 'is-active' : ''}
            onClick={() => handleSelectStage(1)}
          >
            01 基础语法
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stageFilter === 2}
            className={stageFilter === 2 ? 'is-active' : ''}
            onClick={() => handleSelectStage(2)}
          >
            02 循环与容器
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stageFilter === 3}
            className={stageFilter === 3 ? 'is-active' : ''}
            onClick={() => handleSelectStage(3)}
          >
            03 工程与类
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stageFilter === 4}
            className={stageFilter === 4 ? 'is-active' : ''}
            onClick={() => handleSelectStage(4)}
          >
            04 数据与 Agent
          </button>
          <button
            type="button"
            onClick={() => {
              setStageFilter(null);
              setResetSignal((n) => n + 1);
            }}
            title="居中俯瞰整个城市"
          >
            <RotateCcw size={14} aria-hidden="true" /> 居中俯瞰
          </button>
        </div>

        <div className="hud-controls-tip">
          左键拖拽旋转 · 右键 / 按住<kbd>空格</kbd>拖拽左右平移 · <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 悬浮漫游 · 点击建筑选中
        </div>
      </div>
    </div>
  );
};
