import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Play,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { Chapter, CurriculumData, Episode, UserProgress } from '../types';
import { CityHeroRobotSvg } from './RobotIllustration';

interface CityMapHomeProps {
  data: CurriculumData;
  progress: UserProgress;
  onSelectEpisode: (episodeId: number) => void;
  onOpenSearch: () => void;
  onOpenCheatSheet: () => void;
}

type GoalFilter = 'all' | 'foundation' | 'data' | 'agent';

const ENGINE_LABELS: Record<string, string> = {
  'memory-pointer': '便签与内存指针',
  'expression-branch': '表达式与分支闸门',
  'loop-stepper': '循环与计数器',
  'container-lab': '容器操作舞台',
  'call-stack': '调用栈与排错',
  'storage-object': '内存 vs 磁盘/对象',
  'api-chart': 'API 与数据图表',
  'agent-pipeline': 'Agent 工具核验链',
};

export const CityMapHome: React.FC<CityMapHomeProps> = ({
  data,
  progress,
  onSelectEpisode,
  onOpenSearch,
  onOpenCheatSheet,
}) => {
  const [goalFilter, setGoalFilter] = useState<GoalFilter>('all');
  const [expandedChapterId, setExpandedChapterId] = useState<number>(1);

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

  const maxEpisodeForGoal =
    goalFilter === 'foundation' ? 70 : goalFilter === 'data' ? 85 : 95;

  const visibleChapters = useMemo(
    () => data.chapters.filter((ch) => ch.endEp <= maxEpisodeForGoal),
    [data.chapters, maxEpisodeForGoal]
  );

  const completedCount = progress.completedEpisodes.length;
  const completedChaptersCount = data.chapters.filter((ch) =>
    ch.episodeIds.every((id) => completedSet.has(id))
  ).length;

  const resumeEpId = progress.lastEpisodeId ?? 1;
  const resumeEp = data.episodes.find((e) => e.id === resumeEpId) ?? data.episodes[0];

  const renderChapterCard = (chapter: Chapter) => {
    const eps = episodesByChapter.get(chapter.id) ?? [];
    const doneInChapter = eps.filter((e) => completedSet.has(e.id)).length;
    const isLit = doneInChapter === eps.length && eps.length > 0;
    const isExpanded = expandedChapterId === chapter.id;
    const isMvpInteractive = chapter.id === 1;

    return (
      <article
        key={chapter.id}
        className={`city-card ${isLit ? 'city-card--lit' : ''} ${
          isExpanded ? 'city-card--expanded' : ''
        }`}
      >
        <div className="city-card__top">
          <div className="city-card__meta">
            <span className="mono-badge">第 {String(chapter.id).padStart(2, '0')} 章</span>
            <span className="zone-pill">{chapter.zone}</span>
            {isMvpInteractive && (
              <span className="mvp-pill">
                <Sparkles size={12} aria-hidden="true" />
                深度可视化已上线
              </span>
            )}
          </div>
          <span className="city-card__range">
            {String(chapter.startEp).padStart(3, '0')}–{String(chapter.endEp).padStart(3, '0')}
          </span>
        </div>

        <h3 className="city-card__title">{chapter.name}</h3>
        <p className="city-card__summary">{chapter.conceptsSummary}</p>

        <div className="city-card__footer">
          <div className="city-card__dots" aria-label={`本章已完成 ${doneInChapter} / 5 集`}>
            {eps.map((ep) => (
              <button
                key={ep.id}
                type="button"
                className={`ep-dot ${completedSet.has(ep.id) ? 'ep-dot--done' : ''} ${
                  ep.isCapstone ? 'ep-dot--capstone' : ''
                }`}
                onClick={() => onSelectEpisode(ep.id)}
                title={`${ep.code} ${ep.title}`}
                aria-label={`进入第 ${ep.code} 集：${ep.title}`}
              >
                {ep.code}
              </button>
            ))}
          </div>

          <div className="city-card__actions">
            <span className="engine-tag">{ENGINE_LABELS[chapter.engine]}</span>
            <button
              type="button"
              className="btn-ghost btn-sm"
              aria-expanded={isExpanded}
              onClick={() => setExpandedChapterId(isExpanded ? 0 : chapter.id)}
            >
              {isExpanded ? '收起目录' : '展开 5 集'}
            </button>
          </div>
        </div>

        {isExpanded && (
          <ol className="city-card__episodes">
            {eps.map((ep) => {
              const done = completedSet.has(ep.id);
              return (
                <li key={ep.id}>
                  <button
                    type="button"
                    className="ep-row-btn"
                    onClick={() => onSelectEpisode(ep.id)}
                  >
                    <span className="ep-row-btn__code">{ep.code}</span>
                    <span className="ep-row-btn__main">
                      <span className="ep-row-btn__title">
                        {ep.title}
                        {ep.isCapstone && <span className="capstone-chip">章末验收</span>}
                      </span>
                      <span className="ep-row-btn__concepts">{ep.conceptsRaw}</span>
                    </span>
                    <span className="ep-row-btn__right">
                      {done ? (
                        <CheckCircle2 size={18} className="icon-done" aria-label="已完成" />
                      ) : (
                        <ArrowRight size={16} aria-hidden="true" />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </article>
    );
  };

  return (
    <div className="city-home">
      <section className="hero-banner">
        <div className="hero-banner__copy">
          <p className="eyebrow">看见 PYTHON · 交互式可视化教程站</p>
          <h1 className="hero-title">和机器人一起建一座城</h1>
          <p className="hero-desc">
            从面包店的一张便签出发，到独立值班的城市问询 Agent。不用安装环境，在浏览器里
            <strong>一步步看懂内存指向、先猜后跑、真写 Python 并用反例验收 AI 代码</strong>。
          </p>

          <div className="hero-stats">
            <span>
              <strong>19</strong> 章城市地标
            </span>
            <span>
              <strong>95</strong> 集互动微课
            </span>
            <span>
              已通关 <strong>{completedCount}</strong> / 95 集（点亮{' '}
              <strong>{completedChaptersCount}</strong> 座建筑）
            </span>
          </div>

          <div className="hero-ctas">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onSelectEpisode(resumeEp.id)}
            >
              <Play size={16} aria-hidden="true" />
              {progress.lastEpisodeId
                ? `继续学习：${resumeEp.code} ${resumeEp.title}`
                : '从第 001 集：菠萝包开张开始'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onSelectEpisode(5)}
            >
              <Sparkles size={16} aria-hidden="true" />
              直接体验：005 AI 反例验收台
            </button>
            <button type="button" className="btn-ghost" onClick={onOpenCheatSheet}>
              <BookOpen size={16} aria-hidden="true" />
              报错图鉴与速查
            </button>
          </div>
        </div>

        <div className="hero-banner__art">
          <CityHeroRobotSvg className="hero-svg" />
          <div className="hero-art-caption">
            <span>绿色标变量名</span>
            <span>·</span>
            <span>橙色标当前值</span>
            <span>·</span>
            <span>浏览器直跑 Python 3</span>
          </div>
        </div>
      </section>

      <section className="goal-bar" aria-label="学习路线与搜索">
        <div className="goal-pills" role="group" aria-label="按目标筛选学习路线">
          <button
            type="button"
            className={`pill-btn ${goalFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setGoalFilter('all')}
          >
            <Compass size={14} aria-hidden="true" />
            全部 19 章（001–095）
          </button>
          <button
            type="button"
            className={`pill-btn ${goalFilter === 'foundation' ? 'is-active' : ''}`}
            onClick={() => setGoalFilter('foundation')}
          >
            打牢 Python 基础（001–070）
          </button>
          <button
            type="button"
            className={`pill-btn ${goalFilter === 'data' ? 'is-active' : ''}`}
            onClick={() => setGoalFilter('data')}
          >
            数据与图表应用（001–085）
          </button>
          <button
            type="button"
            className={`pill-btn ${goalFilter === 'agent' ? 'is-active' : ''}`}
            onClick={() => setGoalFilter('agent')}
          >
            直通 Agent 开发（001–095）
          </button>
        </div>

        <button type="button" className="search-trigger" onClick={onOpenSearch}>
          <Terminal size={15} aria-hidden="true" />
          搜索知识点、集号或报错（如：字典、005、TypeError）…
        </button>
      </section>

      <div className="stages-wrap">
        {data.stages.map((stage) => {
          const stageChapters = visibleChapters.filter((c) => c.stageId === stage.id);
          if (stageChapters.length === 0) return null;

          return (
            <section key={stage.id} className="stage-block">
              <div className="stage-block__header">
                <div>
                  <span className="stage-badge">
                    {stage.badge} · {stage.range}
                  </span>
                  <h2>{stage.name}</h2>
                  <p className="stage-subtitle">{stage.subtitle}</p>
                </div>
                <p className="stage-goal">
                  <strong>过关标志：</strong>
                  {stage.goal}
                </p>
              </div>

              <div className="city-grid">{stageChapters.map(renderChapterCard)}</div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
