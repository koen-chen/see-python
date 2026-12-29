import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import rawCheatsheet from '../data/pythonCheatsheet.json';

type CheatsheetBlock =
  | { kind: 'code'; lang: string; code: string }
  | { kind: 'heading'; text: string }
  | { kind: 'note'; text: string }
  | { kind: 'table'; headers: string[]; rows: string[][] };

interface CheatsheetSection {
  id: string;
  title: string;
  zhTitle: string;
  blocks: CheatsheetBlock[];
}

interface CheatsheetCategory {
  id: string;
  zhName: string;
  enName: string;
  sections: CheatsheetSection[];
}

interface CheatsheetData {
  sourceUrl: string;
  sourceTitle: string;
  totalSections: number;
  totalSnippets: number;
  categories: CheatsheetCategory[];
}

const CHEATSHEET = rawCheatsheet as unknown as CheatsheetData;

interface CheatSheetDialogProps {
  open: boolean;
  onClose: () => void;
}

export const CheatSheetDialog: React.FC<CheatSheetDialogProps> = ({
  open,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const pressedOutsideRef = useRef(false);

  const [activeCatId, setActiveCatId] = useState<string>(
    CHEATSHEET.categories[0]?.id ?? 'collections'
  );
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const trimmedQuery = query.trim().toLowerCase();

  const activeCategory = useMemo(
    () =>
      CHEATSHEET.categories.find((c) => c.id === activeCatId) ??
      CHEATSHEET.categories[0],
    [activeCatId]
  );

  const visibleSections = useMemo(() => {
    if (!trimmedQuery) {
      return activeCategory?.sections ?? [];
    }
    const hits: CheatsheetSection[] = [];
    for (const cat of CHEATSHEET.categories) {
      for (const sec of cat.sections) {
        const titleMatch =
          sec.title.toLowerCase().includes(trimmedQuery) ||
          sec.zhTitle.toLowerCase().includes(trimmedQuery) ||
          cat.zhName.toLowerCase().includes(trimmedQuery) ||
          cat.enName.toLowerCase().includes(trimmedQuery);
        if (titleMatch) {
          hits.push(sec);
          continue;
        }
        const matchedBlocks = sec.blocks.filter((b) => {
          if (b.kind === 'code') return b.code.toLowerCase().includes(trimmedQuery);
          if (b.kind === 'heading' || b.kind === 'note') {
            return b.text.toLowerCase().includes(trimmedQuery);
          }
          return (
            b.headers.some((h) => h.toLowerCase().includes(trimmedQuery)) ||
            b.rows.some((r) => r.some((c) => c.toLowerCase().includes(trimmedQuery)))
          );
        });
        if (matchedBlocks.length > 0) {
          hits.push({ ...sec, blocks: matchedBlocks });
        }
      }
    }
    return hits;
  }, [activeCategory, trimmedQuery]);

  const handleCopy = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
      }, 1400);
    } catch {
      // Clipboard unavailable
    }
  };

  const scrollToSection = (secId: string) => {
    const el = bodyRef.current?.querySelector(`[data-cs-sec="${secId}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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
      className="app-dialog app-dialog--cheatsheet"
      aria-labelledby="cheatsheet-title"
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
      <div className="dialog-head cs-dialog-head">
        <div className="cs-dialog-title-wrap">
          <h1 id="cheatsheet-title" className="dialog-title">
            Python 速查手册
          </h1>
          <a
            href={CHEATSHEET.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="cs-source-link"
          >
            gto76/python-cheatsheet（{CHEATSHEET.totalSections} 专题 ·{' '}
            {CHEATSHEET.totalSnippets} 段代码）
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>

        <div className="cs-head-right">
          <label className="cs-search-box">
            <Search size={14} aria-hidden="true" />
            <input
              type="search"
              placeholder="搜索语法、方法或库（如 list、regex、json、pandas…）"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="搜索 Python 速查手册"
            />
          </label>
          <button
            type="button"
            className="icon-close-btn"
            aria-label="关闭速查手册"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 8 Top-Level Category Tabs */}
      {!trimmedQuery && (
        <div className="cs-cat-tabs" role="tablist" aria-label="速查分类">
          {CHEATSHEET.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={cat.id === activeCatId}
              className={`cs-cat-tab ${cat.id === activeCatId ? 'is-active' : ''}`}
              onClick={() => {
                setActiveCatId(cat.id);
                if (bodyRef.current) bodyRef.current.scrollTop = 0;
              }}
            >
              {cat.zhName}
            </button>
          ))}
        </div>
      )}

      {/* Quick Section Anchor Pills inside active category */}
      {!trimmedQuery && activeCategory && (
        <div className="cs-sec-pills" aria-label="当前分类专题跳转">
          {activeCategory.sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className="cs-sec-pill"
              onClick={() => scrollToSection(sec.id)}
            >
              <code>{sec.title}</code>
              <span>{sec.zhTitle}</span>
            </button>
          ))}
        </div>
      )}

      <div ref={bodyRef} className="dialog-body cs-dialog-body">
        {trimmedQuery && (
          <div className="cs-search-summary">
            找到 <strong>{visibleSections.length}</strong> 个相关专题
            <button
              type="button"
              className="btn-link"
              onClick={() => setQuery('')}
            >
              清除搜索
            </button>
          </div>
        )}

        {visibleSections.length === 0 ? (
          <div className="cs-empty">
            没有找到与「{query}」匹配的 Python 速查条目，换个关键词试试吧（例如 `dict`、`format`、`pathlib`、`try`）。
          </div>
        ) : (
          visibleSections.map((sec) => (
            <section
              key={sec.id}
              data-cs-sec={sec.id}
              className="cs-section"
            >
              <div className="cs-section__head">
                <h2>
                  <span className="cs-section__en">{sec.title}</span>
                  <span className="cs-section__zh">{sec.zhTitle}</span>
                </h2>
              </div>

              <div className="cs-section__blocks">
                {sec.blocks.map((blk, bi) => {
                  const key = `${sec.id}-${bi}`;
                  if (blk.kind === 'heading') {
                    return (
                      <h3 key={key} className="cs-subhead">
                        {blk.text}
                      </h3>
                    );
                  }
                  if (blk.kind === 'note') {
                    return (
                      <p key={key} className="cs-note">
                        • {blk.text}
                      </p>
                    );
                  }
                  if (blk.kind === 'table') {
                    return (
                      <div key={key} className="table-scroll">
                        <table className="lesson-table">
                          <thead>
                            <tr>
                              {blk.headers.map((h, hi) => (
                                <th key={hi} scope="col">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {blk.rows.map((r, ri) => (
                              <tr key={ri}>
                                {r.map((cell, ci) => (
                                  <td key={ci}>{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  }
                  const isCopied = copiedKey === key;
                  return (
                    <div key={key} className="cs-code-wrap">
                      <button
                        type="button"
                        className="cs-copy-btn"
                        onClick={() => handleCopy(key, blk.code)}
                        aria-label="复制代码"
                      >
                        {isCopied ? (
                          <>
                            <Check size={12} aria-hidden="true" />
                            已复制
                          </>
                        ) : (
                          <>
                            <Copy size={12} aria-hidden="true" />
                            复制
                          </>
                        )}
                      </button>
                      <pre className="cs-code-pre">
                        <code>{blk.code}</code>
                      </pre>
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </dialog>
  );
};
