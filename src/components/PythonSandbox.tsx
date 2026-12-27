import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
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

interface PythonSandboxProps {
  code: string;
  defaultCode: string;
  capstoneFile?: string;
  capstoneCode?: string;
  expectedNote?: string;
  onChangeCode: (next: string) => void;
  onRunSuccess?: () => void;
}

export const PythonSandbox: React.FC<PythonSandboxProps> = ({
  code,
  defaultCode,
  capstoneFile,
  capstoneCode,
  expectedNote,
  onChangeCode,
  onRunSuccess,
}) => {
  const [pyStatus, setPyStatus] = useState(getPyodideStatus());
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PyRunResult | null>(null);
  const [stdinText, setStdinText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => subscribePyodideStatus(setPyStatus), []);

  useEffect(() => {
    setResult(null);
  }, [defaultCode]);

  const needsInput = /\binput\s*\(/.test(code);

  const handleRun = async () => {
    if (running) return;
    setRunning(true);
    const res = await runPythonInBrowser(code, stdinText);
    setResult(res);
    setRunning(false);
    if (res.ok && onRunSuccess) {
      onRunSuccess();
    }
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleRun();
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${code.slice(0, start)}    ${code.slice(end)}`;
      onChangeCode(next);
      window.requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  return (
    <section className="py-sandbox" aria-label="浏览器 Python 3 实时代码实验室">
      <div className="py-sandbox__header">
        <div className="py-sandbox__title">
          <Terminal size={15} aria-hidden="true" />
          <span>Python 3 实时实验室</span>
          <span className={`runtime-pill runtime-pill--${pyStatus}`}>
            {pyStatus === 'idle' && '点击运行按需加载 Pyodide'}
            {pyStatus === 'loading' && '首次加载 Python 3 运行时…'}
            {pyStatus === 'ready' && 'Python 3 就绪'}
            {pyStatus === 'error' && '运行时加载失败'}
          </span>
        </div>

        <div className="py-sandbox__actions">
          {capstoneCode && capstoneFile && (
            <button
              type="button"
              className="dark-btn"
              onClick={() => onChangeCode(capstoneCode)}
              title={`载入本章完整作品 ${capstoneFile}`}
            >
              <FileCode2 size={14} aria-hidden="true" />
              载入 {capstoneFile}
            </button>
          )}
          <button
            type="button"
            className="dark-btn"
            onClick={() => onChangeCode(defaultCode)}
            title="恢复默认代码"
          >
            <RotateCcw size={14} aria-hidden="true" />
            还原
          </button>
          <button
            type="button"
            className="dark-btn"
            onClick={handleCopy}
            title="复制代码"
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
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
                <Loader2 size={14} className="spin" aria-hidden="true" />
                运行中…
              </>
            ) : (
              <>
                <Play size={14} aria-hidden="true" />
                运行代码 (⌘↵)
              </>
            )}
          </button>
        </div>
      </div>

      <div className="py-sandbox__editor-wrap">
        <label htmlFor="py-code-editor" className="visually-hidden">
          Python 代码编辑区
        </label>
        <textarea
          id="py-code-editor"
          className="py-sandbox__textarea"
          value={code}
          onChange={(e) => onChangeCode(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          rows={Math.max(6, Math.min(16, code.split('\n').length + 1))}
        />
      </div>

      {needsInput && (
        <div className="py-sandbox__stdin">
          <label htmlFor="py-stdin">
            模拟键盘输入（本代码含 <code>input()</code>，每行对应一次回车）：
          </label>
          <textarea
            id="py-stdin"
            rows={2}
            placeholder="例如第 1 行填 02，第 2 行填 2"
            value={stdinText}
            onChange={(e) => setStdinText(e.target.value)}
          />
        </div>
      )}

      <div className="py-sandbox__output" aria-live="polite">
        <div className="py-sandbox__output-head">
          <span>运行输出</span>
          {result && (
            <span className={result.ok ? 'out-ok' : 'out-err'}>
              {result.ok ? `运行成功 · ${result.durationMs}ms` : `捕获异常 · ${result.durationMs}ms`}
            </span>
          )}
        </div>

        {!result ? (
          <p className="py-sandbox__placeholder">
            可以自由修改数字、变量名或条件，然后按「运行代码」亲自验证结果。
          </p>
        ) : (
          <>
            {result.stdout && <pre className="out-stdout">{result.stdout}</pre>}
            {result.stderr && <pre className="out-stderr">{result.stderr}</pre>}
            {result.ok && !result.stdout && !result.stderr && (
              <p className="py-sandbox__placeholder">
                （代码已执行完毕，无 print 输出）
              </p>
            )}
          </>
        )}

        {expectedNote && (
          <div className="py-sandbox__expected">
            <strong>预期核对：</strong>
            {expectedNote}
          </div>
        )}
      </div>
    </section>
  );
};
