import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Code2, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { Chapter, Episode } from '../types';

interface GenericStepperStageProps {
  chapter: Chapter;
  episode: Episode;
  onSelectSnippet: (code: string) => void;
}

const ENGINE_DESC: Record<string, { title: string; tip: string }> = {
  'memory-pointer': {
    title: '便签与内存指针引擎',
    tip: '逐行观察变量指向与类型转换，右侧代码可直接修改并点击运行验证。',
  },
  'expression-branch': {
    title: '表达式与分支闸门引擎',
    tip: '注意括号优先级与条件真假走向，可在下方沙箱改边界数值测试。',
  },
  'loop-stepper': {
    title: '循环与计数器步进引擎',
    tip: '追踪循环起点、终点、状态更新和退出条件（break / continue）。',
  },
  'container-lab': {
    title: '容器操作舞台（列表/字典/元组/集合）',
    tip: '关注索引边界、原地修改与返回新对象的区别。',
  },
  'call-stack': {
    title: '函数调用栈与异常回溯引擎',
    tip: '区分参数传入、return 返回值、作用域及异常捕获路径。',
  },
  'storage-object': {
    title: '持久化与对象状态引擎',
    tip: '对比内存状态与文件/SQLite 持久状态，观察跨实例隔离。',
  },
  'api-chart': {
    title: 'API 契约与数据分析引擎',
    tip: '核对状态码、空值/超时降级以及筛选排序后的统计口径。',
  },
  'agent-pipeline': {
    title: 'Agent 工具调用与核验流水线',
    tip: '追踪意图解析 → 工具白名单分派 → 工具回信事实核验闭环。',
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
        <div className="scenario-tabs" role="tablist" aria-label="本集实验代码片段">
          {snippets.map((sn, idx) => (
            <button
              key={sn.index}
              type="button"
              role="tab"
              aria-selected={idx === snippetIdx}
              className={`scenario-tab ${idx === snippetIdx ? 'is-active' : ''}`}
              onClick={() => handleSwitchSnippet(idx)}
            >
              <Code2 size={13} aria-hidden="true" />
              实验 {idx + 1}（第 0{sn.sectionNum} 节）
            </button>
          ))}
        </div>
        <span className="engine-tag">
          <Sparkles size={12} aria-hidden="true" />
          {engineMeta.title}
        </span>
      </div>

      <div className="generic-stage-body">
        <div className="generic-stage-tip">
          <strong>{currentSnippet.sectionTitle}</strong> · {engineMeta.tip}
        </div>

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
          回到第 1 行
        </button>
        <button
          type="button"
          className="btn-primary btn-sm"
          style={{ marginInlineStart: 'auto' }}
          onClick={() => onSelectSnippet(currentSnippet.code)}
        >
          <Play size={14} aria-hidden="true" />
          载入下方实验室运行
        </button>
      </div>
    </section>
  );
};
