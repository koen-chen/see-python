import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import type { Chapter, Episode } from '../types';

interface SearchDialogProps {
  open: boolean;
  episodes: Episode[];
  chapters: Chapter[];
  onClose: () => void;
  onSelectEpisode: (episodeId: number) => void;
}

export const SearchDialog: React.FC<SearchDialogProps> = ({
  open,
  episodes,
  chapters,
  onClose,
  onSelectEpisode,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pressedOutsideRef = useRef(false);
  const [query, setQuery] = useState('');

  const chapterMap = useMemo(
    () => new Map(chapters.map((c) => [c.id, c])),
    [chapters]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return episodes.slice(0, 12);
    return episodes
      .filter((ep) => {
        const ch = chapterMap.get(ep.chapterId);
        const hay = `${ep.code} ${ep.title} ${ep.conceptsRaw} ${ep.task} ${
          ch?.name ?? ''
        } ${ch?.zone ?? ''} ${ep.review.boundary ?? ''}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 20);
  }, [query, episodes, chapterMap]);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-labelledby="search-dialog-title"
      onClose={onClose}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutside(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutside(e)) {
          dialogRef.current?.close();
        }
      }}
    >
      <div className="dialog-head">
        <h1 id="search-dialog-title" className="dialog-title">
          搜索全站 95 集课程
        </h1>
        <button
          type="button"
          className="icon-close-btn"
          aria-label="关闭搜索窗口"
          onClick={() => dialogRef.current?.close()}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="search-input-wrap">
        <Search size={16} aria-hidden="true" />
        <label htmlFor="global-search-input" className="visually-hidden">
          输入知识点、集号或报错关键词
        </label>
        <input
          ref={inputRef}
          id="global-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入关键词：如 变量、切片、字典、SQLite、Agent、005…"
        />
      </div>

      <div className="search-results">
        {results.length === 0 ? (
          <p className="search-empty">没有找到匹配「{query}」的剧集，试试换个关键词。</p>
        ) : (
          <ul className="search-list">
            {results.map((ep) => {
              const ch = chapterMap.get(ep.chapterId);
              return (
                <li key={ep.id}>
                  <button
                    type="button"
                    className="ep-row-btn"
                    onClick={() => {
                      onSelectEpisode(ep.id);
                      dialogRef.current?.close();
                    }}
                  >
                    <span className="ep-row-btn__code">{ep.code}</span>
                    <span className="ep-row-btn__main">
                      <span className="ep-row-btn__title">{ep.title}</span>
                      <span className="ep-row-btn__concepts">
                        第 {String(ep.chapterId).padStart(2, '0')} 章 {ch?.name} ·{' '}
                        {ep.conceptsRaw}
                      </span>
                    </span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </dialog>
  );
};
