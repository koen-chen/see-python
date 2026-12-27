import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  HelpCircle,
  Maximize2,
  Minimize2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Chapter, ContentBlock, Episode } from '../types';
import { CH01_VISUALS } from '../data/ch01Visuals';
import { MemoryPointerStage } from './MemoryPointerStage';
import { CounterexampleLab } from './CounterexampleLab';
import { GenericStepperStage } from './GenericStepperStage';
import { PythonSandbox } from './PythonSandbox';

interface LessonStudioProps {
  chapter: Chapter;
  chapterEpisodes: Episode[];
  episode: Episode;
  isCompleted: boolean;
  isQuizSolved: boolean;
  totalEpisodes: number;
  onNavigateHome: () => void;
  onSelectEpisode: (episodeId: number) => void;
  onToggleComplete: (episodeId: number) => void;
  onSolveQuiz: (episodeId: number) => void;
}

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
  isCompleted,
  isQuizSolved,
  totalEpisodes,
  onNavigateHome,
  onSelectEpisode,
  onToggleComplete,
  onSolveQuiz,
}) => {
  const visualConfig = CH01_VISUALS[episode.id];
  const initialCode =
    visualConfig?.scenarios?.[0]?.code ??
    episode.codeBlocks[0]?.code ??
    chapter.workCode ??
    '# 在这里输入 Python 代码';

  const [sandboxCode, setSandboxCode] = useState(initialCode);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [focusMode, setFocusMode] = useState(false);

  useEffect(() => {
    const nextCode =
      CH01_VISUALS[episode.id]?.scenarios?.[0]?.code ??
      episode.codeBlocks[0]?.code ??
      chapter.workCode ??
      '# 在这里输入 Python 代码';
    setSandboxCode(nextCode);
    setSelectedOption(null);
  }, [episode.id, episode.codeBlocks, chapter.workCode]);

  const handleChooseQuiz = (optId: string, isCorrect: boolean) => {
    setSelectedOption(optId);
    if (isCorrect) {
      onSolveQuiz(episode.id);
    }
  };

  const renderBlock = (block: ContentBlock, idx: number) => {
    if (block.type === 'paragraph') {
      return <p key={idx}>{renderRichText(block.text)}</p>;
    }
    if (block.type === 'quote') {
      return (
        <blockquote
          key={idx}
          className={`lesson-quote ${block.isPause ? 'lesson-quote--pause' : ''}`}
        >
          {renderRichText(block.text)}
        </blockquote>
      );
    }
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
            <span>{block.lang || 'python'}</span>
            {block.lang !== 'text' && (
              <button
                type="button"
                className="btn-link"
                onClick={() => setSandboxCode(block.code)}
              >
                载入右侧运行 →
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

  return (
    <div className={`lesson-studio ${focusMode ? 'lesson-studio--focus' : ''}`}>
      {/* Top chapter breadcrumb + episode switcher */}
      <div className="studio-topbar">
        <div className="studio-topbar__left">
          <button type="button" className="btn-ghost btn-sm" onClick={onNavigateHome}>
            <ArrowLeft size={15} aria-hidden="true" />
            返回城市地图
          </button>
          <span className="studio-crumb">
            第 {String(chapter.id).padStart(2, '0')} 章 · {chapter.name}（{chapter.zone}）
          </span>
        </div>

        <nav className="chapter-ep-strip" aria-label="本章剧集切换">
          {chapterEpisodes.map((ep) => (
            <button
              key={ep.id}
              type="button"
              className={`strip-pill ${ep.id === episode.id ? 'is-current' : ''}`}
              aria-current={ep.id === episode.id ? 'page' : undefined}
              onClick={() => onSelectEpisode(ep.id)}
              title={`${ep.code} ${ep.title}`}
            >
              {ep.code}
            </button>
          ))}
        </nav>

        <div className="studio-topbar__right">
          <button
            type="button"
            className={`btn-ghost btn-sm ${focusMode ? 'is-pressed' : ''}`}
            aria-pressed={focusMode}
            onClick={() => setFocusMode((f) => !f)}
            title="隐藏文字讲稿，放大可视化舞台与代码区，适合演示或录屏"
          >
            {focusMode ? (
              <>
                <Minimize2 size={14} aria-hidden="true" />
                退出录屏模式
              </>
            ) : (
              <>
                <Maximize2 size={14} aria-hidden="true" />
                录屏演示模式
              </>
            )}
          </button>

          <button
            type="button"
            className={`btn-sm ${isCompleted ? 'btn-done' : 'btn-primary'}`}
            onClick={() => onToggleComplete(episode.id)}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 size={15} aria-hidden="true" />
                已掌握
              </>
            ) : (
              <>
                <Circle size={15} aria-hidden="true" />
                标记完成
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main 2-column studio */}
      <div className="studio-grid">
        {!focusMode && (
          <article className="studio-narrative">
            <header className="episode-header">
              <div className="episode-header__badges">
                <span className="mono-badge">EP {episode.code}</span>
                {episode.isCapstone && (
                  <span className="mvp-pill">
                    <Sparkles size={12} aria-hidden="true" />
                    章末作品验收
                  </span>
                )}
              </div>
              <h1 className="episode-title">{episode.title}</h1>
              <p className="episode-task">
                <strong>本集任务：</strong>
                {episode.task}
              </p>
              <div className="concept-chips">
                {episode.concepts.map((c) => (
                  <span key={c} className="concept-chip">
                    {renderRichText(c)}
                  </span>
                ))}
              </div>
            </header>

            <div className="episode-sections">
              {episode.sections.map((sec) => (
                <section
                  key={sec.num}
                  className={`ep-section ${sec.num === 5 ? 'ep-section--pause' : ''} ${
                    sec.num === 6 ? 'ep-section--summary' : ''
                  }`}
                >
                  <div className="ep-section__meta">
                    <span className="ep-section__num">0{sec.num}</span>
                    <span className="ep-section__time">{sec.timeRange}</span>
                  </div>
                  <h2 className="ep-section__heading">{sec.heading}</h2>
                  <div className="ep-section__body">
                    {sec.blocks.map((b, bi) => renderBlock(b, bi))}
                  </div>

                  {/* Interactive 「停 3 秒」 Predict-then-Run Quiz Card */}
                  {sec.num === 5 && visualConfig?.quiz && (
                    <div className="pause-quiz-card">
                      <div className="pause-quiz-card__head">
                        <HelpCircle size={16} aria-hidden="true" />
                        <span>互动「停 3 秒」先猜后跑</span>
                        {isQuizSolved && <span className="quiz-solved-tag">已答对</span>}
                      </div>
                      <p className="pause-quiz-card__prompt">{visualConfig.quiz.prompt}</p>
                      <div className="pause-quiz-options">
                        {visualConfig.quiz.options.map((opt) => {
                          const picked = selectedOption === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              className={`quiz-opt-btn ${
                                picked
                                  ? opt.isCorrect
                                    ? 'is-correct'
                                    : 'is-wrong'
                                  : ''
                              }`}
                              onClick={() => handleChooseQuiz(opt.id, opt.isCorrect)}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                      {selectedOption && (
                        <div className="pause-quiz-feedback" aria-live="polite">
                          {
                            visualConfig.quiz.options.find((o) => o.id === selectedOption)
                              ?.feedback
                          }
                        </div>
                      )}
                    </div>
                  )}
                </section>
              ))}
            </div>

            {(episode.review.boundary || episode.review.output) && (
              <details className="boundary-box">
                <summary>
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>查看本集避坑边界与验收核对</span>
                </summary>
                <div className="boundary-box__content">
                  {episode.review.output && (
                    <p>
                      <strong>输出核对：</strong>
                      {renderRichText(episode.review.output)}
                    </p>
                  )}
                  {episode.review.boundary && (
                    <p>
                      <strong>关键边界：</strong>
                      {renderRichText(episode.review.boundary)}
                    </p>
                  )}
                  {episode.review.standalone && (
                    <p>
                      <strong>独立观看：</strong>
                      {renderRichText(episode.review.standalone)}
                    </p>
                  )}
                </div>
              </details>
            )}

            <div className="episode-pager">
              <button
                type="button"
                className="btn-secondary"
                disabled={episode.id <= 1}
                onClick={() => onSelectEpisode(episode.id - 1)}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                上一集 {episode.id > 1 ? String(episode.id - 1).padStart(3, '0') : ''}
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={episode.id >= totalEpisodes}
                onClick={() => onSelectEpisode(episode.id + 1)}
              >
                下一集 {episode.id < totalEpisodes ? String(episode.id + 1).padStart(3, '0') : ''}
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </article>
        )}

        <div className="studio-interactive">
          {visualConfig?.mode === 'memory-pointer' && visualConfig.scenarios ? (
            <MemoryPointerStage
              scenarios={visualConfig.scenarios}
              onLoadCodeToSandbox={setSandboxCode}
            />
          ) : visualConfig?.mode === 'counterexample-lab' ? (
            <CounterexampleLab
              onPassCapstone={() => {
                if (!isCompleted) onToggleComplete(episode.id);
              }}
              onSyncCode={setSandboxCode}
            />
          ) : (
            <GenericStepperStage
              chapter={chapter}
              episode={episode}
              onSelectSnippet={setSandboxCode}
            />
          )}

          <PythonSandbox
            code={sandboxCode}
            defaultCode={initialCode}
            capstoneFile={episode.isCapstone ? chapter.workFile : undefined}
            capstoneCode={episode.isCapstone ? chapter.workCode : undefined}
            expectedNote={episode.review.output}
            onChangeCode={setSandboxCode}
          />
        </div>
      </div>
    </div>
  );
};
