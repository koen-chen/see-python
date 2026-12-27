import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, RotateCcw } from 'lucide-react';
import type { Chapter, Episode } from '../types';

interface GenericStepperStageProps {
  chapter: Chapter;
  episode: Episode;
  onSelectSnippet: (code: string) => void;
}

const ENGINE_DESC: Record<string, { title: string; tip: string }> = {
  'memory-pointer': {
    title: '便签与内存指针',
    tip: '逐行观察变量指向与类型转换，可在下方沙箱修改数值实时运行。',
  },
  'expression-branch': {
    title: '表达式与分支闸门',
    tip: '关注括号优先级与条件真假分支，可在下方沙箱验证临界边界值。',
  },
  'loop-stepper': {
    title: '循环与计数器步进',
    tip: '追踪循环起点、终点、状态更新和退出路径（break / continue）。',
  },
  'container-lab': {
    title: '容器操作舞台',
    tip: '区分索引边界、原地修改与返回新对象，对比列表/字典/元组/集合。',
  },
  'call-stack': {
    title: '调用栈与排错',
    tip: '观察参数传入、return 返回值、作用域边界及异常回溯位置。',
  },
  'storage-object': {
    title: '持久化与对象状态',
    tip: '对比内存临时状态与文件/SQLite 持久状态，检验跨实例隔离。',
  },
  'api-chart': {
    title: 'API 契约与分析',
    tip: '核对状态码、空值与超时降级，以及筛选排序后的统计口径。',
  },
  'agent-pipeline': {
    title: 'Agent 工具核验链',
    tip: '追踪意图解析、工具白名单分派与工具回信事实核验闭环。',
  },
};

export const GenericStepperStage: React.FC<GenericStepperStageProps> = ({
  chapter,
  episode,
  onSelectSnippet,
}) => {
  const [snippetIdx, setSnippetIdx] = useState(0);
  const [activeLine, setActiveLine] = useState(1);

  const snippets = episode.codeBlocks;
  const currentSnippet = snippets[snippetIdx] ?? {
    index: 0,
    sectionNum: 1,
    sectionTitle: chapter.workFile,
    code: chapter.workCode || '# 本集暂无独立代码块',
  };

  const lines = currentSnippet.code.split('\n');
  const engineMeta = ENGINE_DESC[chapter.engine] ?? ENGINE_DESC['memory-pointer'];

  useEffect(() => {
    setSnippetIdx(0);
    setActiveLine(1);
  }, [episode.id]);

  const handleSwitchSnippet = (idx: number) => {
    setSnippetIdx(idx);
    setActiveLine(1);
    if (snippets[idx]) {
      onSelectSnippet(snippets[idx].code);
    }
  };

  return (
    <section className="visual-stage" aria-label="代码逐行步进舞台">
      <div className="visual-stage__toolbar">
        <div className="segmented-control" role="tablist" aria-label="本集实验代码片段">
          {snippets.map((sn, idx) => (
            <button
              key={sn.index}
              type="button"
              role="tab"
              aria-selected={idx === snippetIdx}
              className={idx === snippetIdx ? 'is-active' : ''}
              onClick={() => handleSwitchSnippet(idx)}
            >
              实验 {idx + 1}
            </button>
          ))}
        </div>
        <span className="step-counter">{engineMeta.title}</span>
      </div>

      <div className="generic-stage-body">
        <p className="generic-stage-tip">
          <strong>{currentSnippet.sectionTitle}：</strong>
          {engineMeta.tip}
        </p>

        <ol className="trace-code-list trace-code-list--large">
          {lines.map((line, i) => {
            const lineNo = i + 1;
            const isActive = lineNo === activeLine;
            return (
              <li
                key={lineNo}
                className={`trace-code-line ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveLine(lineNo)}
              >
                <span className="line-no">{lineNo}</span>
                <code>{line || ' '}</code>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="stage-controls">
        <button
          type="button"
          className="btn-secondary btn-sm"
          disabled={activeLine <= 1}
          onClick={() => setActiveLine((l) => Math.max(1, l - 1))}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          上一行
        </button>
        <button
          type="button"
          className="btn-secondary btn-sm"
          disabled={activeLine >= lines.length}
          onClick={() => setActiveLine((l) => Math.min(lines.length, l + 1))}
        >
          下一行
          <ChevronRight size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="btn-ghost btn-sm"
          onClick={() => setActiveLine(1)}
        >
          <RotateCcw size={14} aria-hidden="true" />
          第 1 行
        </button>
        <button
          type="button"
          className="btn-primary btn-sm"
          style={{ marginInlineStart: 'auto' }}
          onClick={() => onSelectSnippet(currentSnippet.code)}
        >
          <Play size={14} aria-hidden="true" />
          载入下方运行
        </button>
      </div>
    </section>
  );
};
