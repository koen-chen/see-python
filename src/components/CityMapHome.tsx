import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Play,
} from 'lucide-react';
import type { Chapter, CurriculumData, Episode, UserProgress } from '../types';
import type { WorldThemeMode } from '../lib/threeHelpers';
import { CHAPTER_GUIDES } from '../data/textbook';
import { CityWorld3D } from './CityWorld3D';
import avatarShunshunUrl from '../assets/avatar-shunshun.jpg';
import avatarDadUrl from '../assets/avatar-dad.jpg';

export type HomeViewMode = 'map' | 'syllabus';

interface CityMapHomeProps {
  data: CurriculumData;
  progress: UserProgress;
  themeMode: WorldThemeMode;
  viewMode: HomeViewMode;
  syllabusResetKey?: number;
  suppressInlineLoader?: boolean;
  onCityLoadProgress?: (percent: number, stageLabel: string) => void;
  onCitySceneReady?: () => void;
  onChangeViewMode: (mode: HomeViewMode) => void;
  onSelectEpisode: (episodeId: number) => void;
}

const STAGE_SHORT_LABELS: Record<number, string> = {
  1: '第一阶段',
  2: '第二阶段',
  3: '第三阶段',
  4: '第四阶段',
};

export const CityMapHome: React.FC<CityMapHomeProps> = ({
  data,
  progress,
  themeMode,
  viewMode,
  syllabusResetKey = 0,
  suppressInlineLoader = false,
  onCityLoadProgress,
  onCitySceneReady,
  onChangeViewMode,
  onSelectEpisode,
}) => {
  const setViewMode = onChangeViewMode;
  const [selectedChapterId, setSelectedChapterId] = useState<number>(() => {
    if (progress.lastEpisodeId) {
      const ep = data.episodes.find((e) => e.id === progress.lastEpisodeId);
      if (ep) return ep.chapterId;
    }
    return 1;
  });
  const [mapStageFilter, setMapStageFilter] = useState<number | null>(null);
  const [syllabusStageFilter, setSyllabusStageFilter] = useState<number | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  useEffect(() => {
    if (viewMode === 'syllabus') {
      setSyllabusStageFilter(null);
    }
  }, [viewMode, syllabusResetKey]);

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

  // Compute recommended next episode for beginner quick-start CTA
  const recommendedEpisode: Episode = useMemo(() => {
    if (progress.lastEpisodeId) {
      const last = data.episodes.find((e) => e.id === progress.lastEpisodeId);
      if (last) {
        if (!completedSet.has(last.id)) return last;
        const nextAfterLast = data.episodes.find((e) => e.id === last.id + 1);
        if (nextAfterLast && !completedSet.has(nextAfterLast.id)) return nextAfterLast;
      }
    }
    const firstIncomplete = data.episodes.find((e) => !completedSet.has(e.id));
    return firstIncomplete ?? data.episodes[0];
  }, [data.episodes, progress.lastEpisodeId, completedSet]);

  const isBrandNew = progress.completedEpisodes.length === 0 && !progress.lastEpisodeId;
  const pctDone = Math.round(
    (progress.completedEpisodes.length / data.totalEpisodes) * 100
  );

  const selectedChapter: Chapter =
    data.chapters.find((c) => c.id === selectedChapterId) ?? data.chapters[0];
  const selectedGuide = CHAPTER_GUIDES[selectedChapter.id];
  const selectedEpisodes = episodesByChapter.get(selectedChapter.id) ?? [];
  const selectedDoneCount = selectedEpisodes.filter((e) =>
    completedSet.has(e.id)
  ).length;

  const handleSelectMapStage = (stageId: number | null) => {
    setMapStageFilter(stageId);
    if (stageId !== null) {
      const firstInStage = data.chapters.find((c) => c.stageId === stageId);
      if (firstInStage) setSelectedChapterId(firstInStage.id);
    }
  };

  if (viewMode === 'syllabus') {
    const visibleStages = syllabusStageFilter
      ? data.stages.filter((s) => s.id === syllabusStageFilter)
      : data.stages;

    return (
      <div className="syllabus-shell">
        <div className="syllabus-inner">
          {/* Beginner Quick-Start Hero Banner */}
          <section className="syllabus-hero">
            <div className="syllabus-hero__text">
              <div className="syllabus-hero__kicker">
                零基础系统学 Python 3 · 共 {data.stages.length} 阶段 / {data.totalChapters} 章 / {data.totalEpisodes} 节
              </div>
              <h1>循序渐进课程大纲</h1>
              <p>
                每节课均提供「导师分步精讲 + 实时可运行 Python 3 代码台 + 中文报错诊断 + 随堂测验」。按顺序从 001 学起，零安装即可上手。
              </p>
              <div className="syllabus-hero__actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onSelectEpisode(recommendedEpisode.id)}
                >
                  <Play size={15} aria-hidden="true" />
                  {isBrandNew
                    ? '从第 001 课开始零基础学习'
                    : `继续学习：${recommendedEpisode.code} ${recommendedEpisode.title}`}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setViewMode('map')}
                >
                  <Compass size={15} aria-hidden="true" />
                  切换回 3D 城市地图
                </button>
              </div>
            </div>

            <div className="syllabus-progress-card">
              <div className="syllabus-progress-card__num">
                <strong>{progress.completedEpisodes.length}</strong>
                <span>/ {data.totalEpisodes} 节已掌握（{pctDone}%）</span>
              </div>
              <div className="syllabus-progress-bar" aria-hidden="true">
                <div style={{ width: `${pctDone}%` }} />
              </div>
              <div className="syllabus-stage-filter" role="tablist" aria-label="按学习阶段筛选">
                <button
                  type="button"
                  role="tab"
                  aria-selected={syllabusStageFilter === null}
                  className={syllabusStageFilter === null ? 'is-active' : ''}
                  onClick={() => setSyllabusStageFilter(null)}
                >
                  全部 4 阶段
                </button>
                {data.stages.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    role="tab"
                    aria-selected={syllabusStageFilter === st.id}
                    className={syllabusStageFilter === st.id ? 'is-active' : ''}
                    onClick={() => setSyllabusStageFilter(st.id)}
                  >
                    {STAGE_SHORT_LABELS[st.id] ?? `第${st.id}阶段`} · {st.badge}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Stages & Chapters Grid */}
          {visibleStages.map((stage) => {
            const stageChapters = data.chapters.filter((c) => c.stageId === stage.id);
            return (
              <section key={stage.id} className="syllabus-stage-block">
                <div className="syllabus-stage-head">
                  <div>
                    <h2>{stage.name}</h2>
                    <p>{stage.goal}</p>
                  </div>
                  <span className="syllabus-stage-range">第 {stage.range} 课</span>
                </div>

                <div className="syllabus-chapter-grid">
                  {stageChapters.map((ch) => {
                    const guide = CHAPTER_GUIDES[ch.id];
                    const eps = episodesByChapter.get(ch.id) ?? [];
                    const firstEp = eps[0];
                    const firstEpId = firstEp?.id ?? ch.startEp;
                    const doneCount = eps.filter((e) => completedSet.has(e.id)).length;
                    return (
                      <article key={ch.id} className="syllabus-ch-card">
                        <div className="syllabus-ch-card__head">
                          <span className="syllabus-ch-num">
                            第 {String(ch.id).padStart(2, '0')} 章 · {ch.zone}
                          </span>
                          <span className="syllabus-ch-prog">
                            {doneCount}/5 已掌握
                          </span>
                        </div>
                        <h3>
                          <button
                            type="button"
                            className="syllabus-ch-title-btn"
                            onClick={() => onSelectEpisode(firstEpId)}
                            title={`进入第 ${String(ch.id).padStart(2, '0')} 章第 1 节：${firstEp?.title ?? ''}`}
                          >
                            <span>{ch.name}</span>
                            <ArrowRight size={15} className="syllabus-ch-title-btn__arrow" aria-hidden="true" />
                          </button>
                        </h3>
                        {guide && (
                          <>
                            <p className="syllabus-ch-intro">{guide.mentorIntro}</p>
                            <div className="syllabus-ch-model">
                              <strong>心智模型：</strong>
                              {guide.keyMentalModel}
                            </div>
                          </>
                        )}

                        <ol className="syllabus-ep-list">
                          {eps.map((ep) => {
                            const done = completedSet.has(ep.id);
                            const role = guide?.learningPath.find(
                              (r) => r.episodeId === ep.id
                            );
                            return (
                              <li key={ep.id}>
                                <button
                                  type="button"
                                  className={`syllabus-ep-row ${done ? 'is-done' : ''}`}
                                  onClick={() => onSelectEpisode(ep.id)}
                                >
                                  <span className="syllabus-ep-row__code">{ep.code}</span>
                                  {role && (
                                    <span className="syllabus-ep-row__tag">
                                      {role.stageTag}
                                    </span>
                                  )}
                                  <span className="syllabus-ep-row__title">{ep.title}</span>
                                  {done ? (
                                    <CheckCircle2
                                      size={14}
                                      className="icon-done"
                                      aria-label="已掌握"
                                    />
                                  ) : (
                                    <ArrowRight size={13} aria-hidden="true" />
                                  )}
                                </button>
                              </li>
                            );
                          })}
                        </ol>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="overworld-shell">
      {/* FULL-SCREEN 100dvw x 100dvh 3D CITY WORLD */}
      <CityWorld3D
        chapters={data.chapters}
        completedEpisodes={completedSet}
        selectedChapterId={selectedChapter.id}
        activeStageFilter={mapStageFilter}
        themeMode={themeMode}
        resetSignal={resetSignal}
        suppressInlineLoader={suppressInlineLoader}
        onLoadProgress={onCityLoadProgress}
        onSceneReady={onCitySceneReady}
        onSelectChapter={setSelectedChapterId}
        onEnterChapter={(chId) => {
          const ch = data.chapters.find((c) => c.id === chId);
          if (ch) onSelectEpisode(ch.startEp);
        }}
      />

      {/* Top-Left Beginner Quick-Start Card (Unmistakable Primary Entry!) */}
      <section className="hud-corner-intro hud-quickstart" aria-label="快速开始学习">
        <div className="hud-quickstart__brand-row">
          <div className="hud-quickstart__avatars" aria-hidden="true">
            <img src={avatarDadUrl} alt="" width={34} height={34} />
            <img src={avatarShunshunUrl} alt="" width={34} height={34} />
          </div>
          <h1>跟着顺顺游览一座城</h1>
        </div>
        <p>
          顺顺和顺顺爸陪你逛 {data.totalChapters} 处城市地标 · {data.totalEpisodes} 节边学边敲的 Python 3 互动课，浏览器直接写代码运行。
        </p>
        <div className="hud-quickstart__actions">
          <button
            type="button"
            className="btn-primary btn-sm hud-quickstart__cta"
            onClick={() => onSelectEpisode(recommendedEpisode.id)}
          >
            <Play size={14} aria-hidden="true" />
            {isBrandNew
              ? '从第 001 课开始学习'
              : `继续第 ${recommendedEpisode.code} 课`}
          </button>
        </div>
        {!isBrandNew && (
          <div className="hud-quickstart__next">
            <BookOpen size={12} aria-hidden="true" />
            <span>
              下一节：{recommendedEpisode.code} {recommendedEpisode.title}
            </span>
          </div>
        )}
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
            进入第 {String(selectedChapter.startEp).padStart(3, '0')} 课
          </button>
        </div>
      </aside>

      {/* Bottom-Center Floating Game Dock: Stage Camera Jumps */}
      <div className="hud-bottom-dock">
        <div
          className="segmented-control hud-glass-dock"
          role="tablist"
          aria-label="按学习阶段切换漫游视角"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mapStageFilter === null}
            className={mapStageFilter === null ? 'is-active' : ''}
            onClick={() => {
              handleSelectMapStage(null);
              setResetSignal((n) => n + 1);
            }}
          >
            <Compass size={14} aria-hidden="true" />
            全城漫游
          </button>
          {data.stages.map((st) => (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={mapStageFilter === st.id}
              className={mapStageFilter === st.id ? 'is-active' : ''}
              onClick={() => handleSelectMapStage(st.id)}
              title={`${st.name}（第 ${st.range} 课）`}
            >
              {st.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
