import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import {
  CHEATSHEET_TOTAL_SECTIONS,
  PYTHON_CHEATSHEET_CATEGORIES,
  type CheatsheetSection,
} from '../data/pythonCheatsheet';
import { highlightPythonLine } from '../lib/pythonHighlight';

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
    PYTHON_CHEATSHEET_CATEGORIES[0]?.id ?? 'collections'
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
      PYTHON_CHEATSHEET_CATEGORIES.find((c) => c.id === activeCatId) ??
      PYTHON_CHEATSHEET_CATEGORIES[0],
    [activeCatId]
  );

  const visibleSections = useMemo(() => {
    if (!trimmedQuery) {
      return activeCategory?.sections ?? [];
    }
    const hits: CheatsheetSection[] = [];
    for (const cat of PYTHON_CHEATSHEET_CATEGORIES) {
      for (const sec of cat.sections) {
        const metaMatch =
          sec.title.toLowerCase().includes(trimmedQuery) ||
          sec.enTag.toLowerCase().includes(trimmedQuery) ||
          sec.summary.toLowerCase().includes(trimmedQuery) ||
          cat.name.toLowerCase().includes(trimmedQuery);
        if (metaMatch) {
          hits.push(sec);
          continue;
        }
        const matchedBlocks = sec.blocks.filter((b) => {
          if (b.kind === 'code') {
            return (
              b.code.toLowerCase().includes(trimmedQuery) ||
              (b.caption?.toLowerCase().includes(trimmedQuery) ?? false)
            );
          }
          if (b.kind === 'note') {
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
            Python 3 中文速查手册
          </h1>
          <a
            href="https://github.com/gto76/python-cheatsheet"
            target="_blank"
            rel="noreferrer"
            className="cs-source-link"
          >
            基于 gto76/python-cheatsheet 体系精炼总结 · 共 {CHEATSHEET_TOTAL_SECTIONS} 个核心专题
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>

        <div className="cs-head-right">
          <label className="cs-search-box">
            <Search size={14} aria-hidden="true" />
            <input
              type="search"
              placeholder="搜中文或关键字（如 字典、切片、正则、json、报错…）"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="搜索 Python 中文速查手册"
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

      {/* 6 Curated Category Tabs */}
      {!trimmedQuery && (
        <div className="cs-cat-tabs" role="tablist" aria-label="速查分类">
          {PYTHON_CHEATSHEET_CATEGORIES.map((cat) => (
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
              {cat.name}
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
              <span>{sec.title}</span>
              <code>{sec.enTag}</code>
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
            没有找到与「{query}」匹配的条目，试试搜索「列表」「字典」「格式化」「正则」「文件」「报错」等关键词。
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
                  <span className="cs-section__title">{sec.title}</span>
                  <code className="cs-section__tag">{sec.enTag}</code>
                </h2>
                <p className="cs-section__summary">{sec.summary}</p>
              </div>

              <div className="cs-section__blocks">
                {sec.blocks.map((blk, bi) => {
                  const key = `${sec.id}-${bi}`;
                  if (blk.kind === 'note') {
                    return (
                      <div key={key} className="cs-tip-box">
                        <strong>💡 要点提醒：</strong>
                        {blk.text}
                      </div>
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
                  const codeLines = blk.code.split('\n');
                  return (
                    <div key={key} className="cs-code-wrap">
                      <div className="cs-code-head">
                        <div className="cs-code-title">
                          <span className="cs-code-lang" aria-hidden="true">
                            <Code2 size={12} />
                            Python
                          </span>
                          <span>{blk.caption || '代码示例'}</span>
                        </div>
                        <button
                          type="button"
                          className={`cs-copy-btn cs-copy-btn--inline ${isCopied ? 'is-copied' : ''}`}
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
                      </div>
                      <pre className="cs-code-pre">
                        <code className="cs-code-lines">
                          {codeLines.map((line, li) => (
                            <span key={li} className="cs-code-line">
                              <span className="cs-code-ln" aria-hidden="true">
                                {li + 1}
                              </span>
                              <span className="cs-code-text">
                                {highlightPythonLine(line)}
                              </span>
                            </span>
                          ))}
                        </code>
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
