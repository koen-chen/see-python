import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FileCode2,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import {
  getPyodideStatus,
  runPythonInBrowser,
  subscribePyodideStatus,
  type PyRunResult,
} from '../lib/pyodideRunner';
import {
  compareOutputs,
  diagnosePythonError,
} from '../lib/pythonErrorHelper';

interface PythonSandboxProps {
  code: string;
  defaultCode: string;
  variant?: 'panel' | 'inline';
  title?: string;
  predictOutput?: string;
  demoButtonLabel?: string;
  onTriggerDemo?: () => void;
  capstoneFile?: string;
  capstoneCode?: string;
  expectedOutput?: string;
  expectedNote?: string;
  activeExerciseTitle?: string;
  runTrigger?: number;
  hasNextEpisode?: boolean;
  onNextEpisode?: () => void;
  onChangeCode: (next: string) => void;
  onRunResult?: (res: PyRunResult, executedCode: string) => void;
}

const PY_KEYWORDS = new Set([
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
]);

const PY_BUILTINS = new Set([
  'print',
  'type',
  'len',
  'range',
  'int',
  'float',
  'str',
  'bool',
  'list',
  'dict',
  'tuple',
  'set',
  'input',
  'sorted',
  'enumerate',
  'zip',
  'sum',
  'min',
  'max',
  'abs',
  'round',
  'isinstance',
  'open',
  'map',
  'filter',
  'super',
]);

const TOKEN_RE =
  /(#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|[fFrRuUbB]?"(?:\\.|[^"\\\n])*"|[fFrRuUbB]?'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

function highlightPythonCode(source: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;

  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN_RE.exec(source)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(source.slice(lastIndex, match.index));
    }
    const token = match[0];
    let cls = '';
    if (token.startsWith('#')) {
      cls = 'py-tok-comment';
    } else if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      /^[fFrRuUbB]["']/.test(token)
    ) {
      cls = 'py-tok-string';
    } else if (/^\d/.test(token)) {
      cls = 'py-tok-number';
    } else if (PY_KEYWORDS.has(token)) {
      cls =
        token === 'True' || token === 'False' || token === 'None'
          ? 'py-tok-const'
          : 'py-tok-keyword';
    } else if (PY_BUILTINS.has(token)) {
      cls = 'py-tok-builtin';
    }

    if (cls) {
      nodes.push(
        <span key={key++} className={cls}>
          {token}
        </span>
      );
    } else {
      nodes.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < source.length) {
    nodes.push(source.slice(lastIndex));
  }
  // Trailing newline keeps highlight <pre> height aligned with textarea when code ends with \n
  nodes.push('\n');
  return nodes;
}

export const PythonSandbox: React.FC<PythonSandboxProps> = ({
  code,
  defaultCode,
  variant = 'panel',
  title,
  predictOutput,
  demoButtonLabel,
  onTriggerDemo,
  capstoneFile,
  capstoneCode,
  expectedOutput,
  expectedNote,
  activeExerciseTitle,
  runTrigger,
  hasNextEpisode,
  onNextEpisode,
  onChangeCode,
  onRunResult,
}) => {
  const reactId = useId();
  const editorDomId = `py-code-editor-${reactId}`;
  const stdinDomId = `py-stdin-${reactId}`;
  const isInline = variant === 'inline';

  const [pyStatus, setPyStatus] = useState(getPyodideStatus());
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PyRunResult | null>(null);
  const [stdinText, setStdinText] = useState('');
  const [copied, setCopied] = useState(false);
  const [predictOpen, setPredictOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const lastRunTriggerRef = useRef<number | undefined>(runTrigger);
  const latestCodeRef = useRef(code);
  latestCodeRef.current = code;

  useEffect(() => subscribePyodideStatus(setPyStatus), []);

  useEffect(() => {
    setResult(null);
    setPredictOpen(false);
  }, [defaultCode]);

  const needsInput = /\binput\s*\(/.test(code);
  const lineCount = useMemo(() => Math.max(1, code.split('\n').length), [code]);
  const highlighted = useMemo(() => highlightPythonCode(code), [code]);

  const diagnosis = useMemo(() => {
    if (!result || result.ok || !result.stderr) return null;
    return diagnosePythonError(result.stderr, code);
  }, [result, code]);

  const outputDiff = useMemo(() => {
    if (!result || !result.ok || !expectedOutput) return null;
    return compareOutputs(result.stdout, expectedOutput);
  }, [result, expectedOutput]);

  const executeCode = async (targetCode: string) => {
    if (running) return;
    setRunning(true);
    const res = await runPythonInBrowser(targetCode, stdinText);
    setResult(res);
    setRunning(false);
    onRunResult?.(res, targetCode);
  };

  useEffect(() => {
    if (runTrigger !== undefined && runTrigger !== lastRunTriggerRef.current) {
      lastRunTriggerRef.current = runTrigger;
      void executeCode(latestCodeRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runTrigger]);

  const handleRun = () => {
    void executeCode(code);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    const start = target.selectionStart;
    const end = target.selectionEnd;

    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void executeCode(code);
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        const lineStart = code.lastIndexOf('\n', start - 1) + 1;
        const linePrefix = code.slice(lineStart, lineStart + 4);
        const spaces = linePrefix.match(/^ {1,4}/)?.[0].length ?? 0;
        if (spaces > 0) {
          const next = code.slice(0, lineStart) + code.slice(lineStart + spaces);
          onChangeCode(next);
          window.requestAnimationFrame(() => {
            target.selectionStart = Math.max(lineStart, start - spaces);
            target.selectionEnd = Math.max(lineStart, end - spaces);
          });
        }
      } else {
        const next = `${code.slice(0, start)}    ${code.slice(end)}`;
        onChangeCode(next);
        window.requestAnimationFrame(() => {
          target.selectionStart = target.selectionEnd = start + 4;
        });
      }
      return;
    }

    // Smart auto-indent on Enter (+4 spaces after ':')
    if (e.key === 'Enter' && start === end) {
      e.preventDefault();
      const lineStart = code.lastIndexOf('\n', start - 1) + 1;
      const currentLine = code.slice(lineStart, start);
      const baseIndent = currentLine.match(/^ */)?.[0] ?? '';
      const trimmedBeforeComment = currentLine.replace(/#.*$/, '').trimEnd();
      const extraIndent = trimmedBeforeComment.endsWith(':') ? '    ' : '';
      const insertion = `\n${baseIndent}${extraIndent}`;
      const next = `${code.slice(0, start)}${insertion}${code.slice(end)}`;
      onChangeCode(next);
      window.requestAnimationFrame(() => {
        const pos = start + insertion.length;
        target.selectionStart = target.selectionEnd = pos;
      });
    }
  };

  const inlineVisibleRows = Math.max(3, Math.min(15, lineCount + 1));
  const inlineEditorStyle: React.CSSProperties | undefined = isInline
    ? { height: `${Math.round(inlineVisibleRows * 21.6 + 22)}px` }
    : undefined;

  return (
    <section
      className={`py-sandbox ${isInline ? 'py-sandbox--inline' : ''}`}
      aria-label={title ? `可运行代码：${title}` : '浏览器 Python 3 实时代码实验室'}
    >
      <div className="py-sandbox__header">
        <div className="py-sandbox__title">
          <Terminal size={14} aria-hidden="true" />
          <span>{title || 'Python 3 实时代码台'}</span>
          {(!isInline || pyStatus === 'loading' || pyStatus === 'error') && (
            <span className={`runtime-pill runtime-pill--${pyStatus}`}>
              {pyStatus === 'idle' && '点运行自动启动 Python 3'}
              {pyStatus === 'loading' && '首次加载 Python 3…'}
              {pyStatus === 'ready' && 'Python 3 就绪'}
              {pyStatus === 'error' && '运行时加载失败'}
            </span>
          )}
        </div>

        <div className="py-sandbox__actions">
          {demoButtonLabel && onTriggerDemo && (
            <button
              type="button"
              className="dark-btn"
              onClick={onTriggerDemo}
            >
              {demoButtonLabel}
            </button>
          )}
          {capstoneCode && capstoneFile && (
            <button
              type="button"
              className="dark-btn"
              onClick={() => onChangeCode(capstoneCode)}
              title={`载入本章完整作品 ${capstoneFile}`}
            >
              <FileCode2 size={14} aria-hidden="true" />
              {capstoneFile}
            </button>
          )}
          <button
            type="button"
            className="dark-btn"
            onClick={() => {
              onChangeCode(defaultCode);
              setResult(null);
            }}
            title="恢复原始代码"
          >
            <RotateCcw size={13} aria-hidden="true" />
            还原
          </button>
          <button
            type="button"
            className="dark-btn"
            onClick={handleCopy}
            title="复制代码"
          >
            {copied ? (
              <Check size={13} aria-hidden="true" />
            ) : (
              <Copy size={13} aria-hidden="true" />
            )}
            {copied ? '已复制' : '复制'}
          </button>
          <button
            type="button"
            className="run-btn"
            disabled={running}
            onClick={handleRun}
          >
            {running ? (
              <>
                <Loader2 size={13} className="spin" aria-hidden="true" />
                运行中…
              </>
            ) : (
              <>
                <Play size={13} aria-hidden="true" />
                {isInline ? '运行 (⌘↵)' : '运行代码 (⌘↵)'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Editor with Synchronized Line Numbers & Syntax Highlight */}
      <div className="py-editor-shell" style={inlineEditorStyle}>
        <div
          ref={gutterRef}
          className="py-editor-gutter"
          aria-hidden="true"
        >
          {Array.from({ length: lineCount }, (_, idx) => {
            const num = idx + 1;
            const isErr = diagnosis?.lineNum === num;
            return (
              <div
                key={num}
                className={`py-editor-ln ${isErr ? 'is-error-line' : ''}`}
              >
                {num}
              </div>
            );
          })}
        </div>

        <div className="py-editor-stage">
          <label htmlFor={editorDomId} className="visually-hidden">
            Python 代码编辑区（支持 Tab 缩进、冒号回车自动缩进、Command 或 Ctrl 加回车运行）
          </label>
          <pre
            ref={preRef}
            className="py-editor-highlight"
            aria-hidden="true"
          >
            <code>{highlighted}</code>
          </pre>
          <textarea
            ref={textareaRef}
            id={editorDomId}
            className="py-editor-input"
            value={code}
            onChange={(e) => onChangeCode(e.target.value)}
            onKeyDown={handleKeyDown}
            onScroll={syncScroll}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
          />
        </div>
      </div>

      {needsInput && (
        <div className="py-sandbox__stdin">
          <label htmlFor={stdinDomId}>
            模拟键盘输入（检测到 <code>input()</code>，每行对应一次回车）：
          </label>
          <textarea
            id={stdinDomId}
            rows={2}
            placeholder="例如第 1 行填 02，第 2 行填 2"
            value={stdinText}
            onChange={(e) => setStdinText(e.target.value)}
          />
        </div>
      )}

      {isInline && predictOutput && !result && (
        <div className="mentor-predict-box">
          <button
            type="button"
            className="mentor-predict-toggle"
            onClick={() => setPredictOpen((v) => !v)}
          >
            {predictOpen ? (
              <>
                <EyeOff size={13} aria-hidden="true" />
                收起预期输出
              </>
            ) : (
              <>
                <Eye size={13} aria-hidden="true" />
                先在脑中预测输出，再点此核对（或直接改代码点上方「运行」）
              </>
            )}
          </button>
          {predictOpen && <pre className="mentor-predict-out">{predictOutput}</pre>}
        </div>
      )}

      {/* Output + Live Variables + Friendly Chinese Error Mentor + Diff Grader */}
      {(!isInline || result || expectedNote) && (
        <div className="py-sandbox__output" aria-live="polite">
          <div className="py-sandbox__output-head">
            <span>
              运行输出
              {activeExerciseTitle && (
                <span className="py-ex-chip">自动判题</span>
              )}
            </span>
            {result && (
              <span className={result.ok ? 'out-ok' : 'out-err'}>
                {result.ok
                  ? `运行成功 · ${result.durationMs}ms`
                  : `发现错误 · ${result.durationMs}ms`}
              </span>
            )}
          </div>

          {!result ? (
            <p className="py-sandbox__placeholder">
              按 <strong>运行代码 (⌘↵)</strong> 查看结果；也可以改改数字、条件或文字，观察输出和右侧 3D 场景的实时变化。
            </p>
          ) : (
            <>
              {result.stdout && <pre className="out-stdout">{result.stdout}</pre>}

              {result.ok && !result.stdout && !result.stderr && (
                <p className="py-sandbox__placeholder">
                  （代码已顺利跑完，但没有 <code>print()</code> 输出。想看到结果可以加一行 <code>print(...)</code>。）
                </p>
              )}

              {/* Live Variable State Inspector */}
              {result.ok && result.vars.length > 0 && (
                <div className="py-vars-strip" aria-label="当前变量实时状态">
                  <span className="py-vars-strip__label">内存变量</span>
                  {result.vars.slice(0, 6).map((v) => (
                    <span key={v.name} className="py-var-pill">
                      <strong>{v.name}</strong> = <code>{v.value}</code>
                      <em>{v.pyType}</em>
                    </span>
                  ))}
                </div>
              )}

              {/* Friendly Chinese Beginner Error Mentor */}
              {diagnosis && (
                <div className="py-mentor-error">
                  <div className="py-mentor-error__head">
                    <AlertTriangle size={15} aria-hidden="true" />
                    <strong>
                      {diagnosis.lineNum ? `第 ${diagnosis.lineNum} 行 · ` : ''}
                      {diagnosis.title}
                    </strong>
                    <span className="py-mentor-error__tag">{diagnosis.errorType}</span>
                  </div>
                  <p className="py-mentor-error__desc">{diagnosis.explanation}</p>
                  <p className="py-mentor-error__fix">
                    <strong>修改建议：</strong>
                    {diagnosis.fixTip}
                  </p>
                  <details className="py-raw-trace">
                    <summary>查看 Python 原始报错堆栈（学会看懂英文 Traceback）</summary>
                    <pre className="out-stderr">{result.stderr}</pre>
                  </details>
                </div>
              )}

              {/* Exercise Auto-Grader & Line-by-Line Output Comparison */}
              {outputDiff && (
                outputDiff.matched ? (
                  <div className="py-grade-pass">
                    <div className="py-grade-pass__text">
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>
                        <strong>验收通过！</strong> 你的输出与预期结果完全一致 🎉
                      </span>
                    </div>
                    {hasNextEpisode && onNextEpisode && (
                      <button
                        type="button"
                        className="py-grade-next-btn"
                        onClick={onNextEpisode}
                      >
                        进入下一节
                        <ArrowRight size={13} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="py-grade-diff">
                    <div className="py-grade-diff__head">
                      <strong>输出还未完全匹配预期</strong>
                      {outputDiff.whitespaceOnlyDiff && (
                        <span>（提示：内容对了，检查一下空格或换行是否一致）</span>
                      )}
                    </div>
                    <div className="py-diff-grid">
                      <div className="py-diff-col">
                        <div className="py-diff-col__title">你的输出</div>
                        {outputDiff.lines.map((l) => (
                          <div
                            key={l.lineNum}
                            className={`py-diff-row ${l.ok ? 'is-ok' : 'is-mismatch'}`}
                          >
                            <span className="py-diff-ln">{l.lineNum}</span>
                            <code>{l.actual || '（空行/无输出）'}</code>
                          </div>
                        ))}
                      </div>
                      <div className="py-diff-col">
                        <div className="py-diff-col__title">预期输出</div>
                        {outputDiff.lines.map((l) => (
                          <div
                            key={l.lineNum}
                            className={`py-diff-row ${l.ok ? 'is-ok' : 'is-expected'}`}
                          >
                            <span className="py-diff-ln">{l.lineNum}</span>
                            <code>{l.expected || '（空）'}</code>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              )}
            </>
          )}

          {!outputDiff && expectedNote && (
            <div className="py-sandbox__expected">
              <strong>预期核对：</strong>
              {expectedNote}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
