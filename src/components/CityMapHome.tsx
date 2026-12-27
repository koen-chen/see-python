import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Play } from 'lucide-react';
import type { Chapter, CurriculumData, Episode, UserProgress } from '../types';
import { IsometricCityMap } from './IsometricCityMap';

interface CityMapHomeProps {
  data: CurriculumData;
  progress: UserProgress;
  onSelectEpisode: (episodeId: number) => void;
  onOpenSearch: () => void;
  onOpenCheatSheet: () => void;
}

export const CityMapHome: React.FC<CityMapHomeProps> = ({
  data,
  progress,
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
  const selectedEpisodes = episodesByChapter.get(selectedChapter.id) ?? [];
  const selectedDoneCount = selectedEpisodes.filter((e) =>
    completedSet.has(e.id)
  ).length;

  const resumeEpId = progress.lastEpisodeId ?? 1;
  const resumeEp =
    data.episodes.find((e) => e.id === resumeEpId) ?? data.episodes[0];

  const handleSelectStage = (stageId: number | null) => {
    setStageFilter(stageId);
    if (stageId !== null) {
      const firstInStage = data.chapters.find((c) => c.stageId === stageId);
      if (firstInStage) setSelectedChapterId(firstInStage.id);
    }
  };

  return (
    <div className="diorama-home">
      {/* Monumental Centered Opening + Full-Width Living 2.5D Diorama above the fold */}
      <section className="monument-hero">
        <div className="monument-hero__header">
          <h1 className="monument-title">和机器人一起建一座城</h1>
          <p className="monument-lead">
            点选沙盘里的任意建筑，在浏览器里边看内存动画、边写 Python 3。
          </p>
          <div className="monument-cta-row">
            <button
              type="button"
              className="btn-primary btn-lg"
              onClick={() => onSelectEpisode(resumeEp.id)}
            >
              <Play size={16} aria-hidden="true" />
              {progress.lastEpisodeId
                ? `继续建造 · ${resumeEp.code} ${resumeEp.title}`
                : '点亮第一座建筑 · 001 面包店开张'}
            </button>
          </div>
        </div>

        {/* Connected Segmented Control (non-button cluster) for spotlighting districts */}
        <div className="diorama-stage-shell">
          <div className="diorama-toolbar">
            <div
              className="segmented-control"
              role="tablist"
              aria-label="按街区聚焦城市沙盘"
            >
              <button
                type="button"
                role="tab"
                aria-selected={stageFilter === null}
                className={stageFilter === null ? 'is-active' : ''}
                onClick={() => handleSelectStage(null)}
              >
                全城 19 座
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={stageFilter === 1}
                className={stageFilter === 1 ? 'is-active' : ''}
                onClick={() => handleSelectStage(1)}
              >
                市集 01–04
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={stageFilter === 2}
                className={stageFilter === 2 ? 'is-active' : ''}
                onClick={() => handleSelectStage(2)}
              >
                沿河公交 05–09
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={stageFilter === 3}
                className={stageFilter === 3 ? 'is-active' : ''}
                onClick={() => handleSelectStage(3)}
              >
                服务单车 10–14
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={stageFilter === 4}
                className={stageFilter === 4 ? 'is-active' : ''}
                onClick={() => handleSelectStage(4)}
              >
                数据总台 15–19
              </button>
            </div>

            <div className="diorama-legend" aria-hidden="true">
              <span className="legend-dot legend-dot--solid" />
              <span>已点亮 / 选中</span>
              <span className="legend-dot legend-dot--wire" />
              <span>待建蓝图</span>
            </div>
          </div>

          <div className="diorama-workspace">
            <IsometricCityMap
              chapters={data.chapters}
              completedEpisodes={completedSet}
              selectedChapterId={selectedChapter.id}
              activeStageFilter={stageFilter}
              onSelectChapter={setSelectedChapterId}
            />

            {/* Architectural Building Inspector Drawer */}
            <aside
              className="building-inspector"
              aria-label="当前选中建筑详情"
            >
              <div className="inspector-head">
                <div className="inspector-kicker">
                  第 {String(selectedChapter.id).padStart(2, '0')} 号建筑 ·{' '}
                  {selectedChapter.zone}
                </div>
                <h2 className="inspector-title">{selectedChapter.name}</h2>
                <p className="inspector-meta">
                  章末交付 <code>{selectedChapter.workFile}</code> · 已掌握{' '}
                  {selectedDoneCount} / 5 集
                </p>
              </div>

              <ol className="inspector-episodes">
                {selectedEpisodes.map((ep) => {
                  const done = completedSet.has(ep.id);
                  return (
                    <li key={ep.id}>
                      <button
                        type="button"
                        className="inspector-ep-btn"
                        onClick={() => onSelectEpisode(ep.id)}
                      >
                        <span className="inspector-ep-btn__num">{ep.code}</span>
                        <span className="inspector-ep-btn__text">
                          <span className="inspector-ep-btn__title">{ep.title}</span>
                          <span className="inspector-ep-btn__sub">
                            {ep.conceptsRaw}
                          </span>
                        </span>
                        {done ? (
                          <CheckCircle2
                            size={16}
                            className="icon-done"
                            aria-label="已完成"
                          />
                        ) : (
                          <ArrowRight size={15} aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </aside>
          </div>
        </div>
      </section>

      {/* Editorial 4-District Architectural Blueprint Index (Clean hairlines, zero card soup) */}
      <section className="blueprint-index" aria-label="全城 19 章路线目录">
        <div className="blueprint-index__top">
          <h2>全城建造蓝图</h2>
          <p>
            想打牢 Python 基础走到第 070 集，做数据应用到第 085 集，入门 Agent 开发直通第 095 集。
          </p>
        </div>

        <div className="district-list">
          {data.stages.map((stage) => {
            const stageChapters = data.chapters.filter(
              (c) => c.stageId === stage.id
            );
            return (
              <div key={stage.id} className="district-row">
                <div className="district-row__intro">
                  <h3>{stage.name}</h3>
                  <p className="district-row__range">{stage.range} 集</p>
                  <p className="district-row__goal">{stage.goal}</p>
                </div>

                <ol className="district-chapters">
                  {stageChapters.map((ch) => {
                    const eps = episodesByChapter.get(ch.id) ?? [];
                    const done = eps.filter((e) => completedSet.has(e.id)).length;
                    return (
                      <li key={ch.id} className="chapter-line">
                        <button
                          type="button"
                          className="chapter-line__main"
                          onClick={() => onSelectEpisode(ch.startEp)}
                        >
                          <span className="chapter-line__num">
                            {String(ch.id).padStart(2, '0')}
                          </span>
                          <span className="chapter-line__info">
                            <span className="chapter-line__name">
                              {ch.name}
                              <span className="chapter-line__zone">
                                {ch.zone}
                              </span>
                            </span>
                            <span className="chapter-line__concepts">
                              {ch.conceptsSummary}
                            </span>
                          </span>
                          <span className="chapter-line__progress">
                            {done}/5
                          </span>
                          <ArrowRight size={16} aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
