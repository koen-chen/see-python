export interface PyVarSnapshot {
  name: string;
  value: string;
  pyType: string;
  numericValue?: number;
  listPreview?: { length: number; entries: string[]; sharedWith?: string };
}

export interface PyTraceStep {
  line: number;
  stdout: string;
  vars: PyVarSnapshot[];
}

export interface PyRunResult {
  stdout: string;
  stderr: string;
  durationMs: number;
  ok: boolean;
  vars: PyVarSnapshot[];
  exceptions?: string[];
  caughtException?: string;
  trace?: PyTraceStep[];
}

type PyodideStatus = 'idle' | 'loading' | 'ready' | 'error';

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (name: string, value: unknown) => void;
    delete: (name: string) => void;
  };
}

declare global {
  interface Window {
    loadPyodide?: (options?: { indexURL?: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_INDEX = 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/';
let pyodidePromise: Promise<PyodideInstance> | null = null;
let currentStatus: PyodideStatus = 'idle';
const listeners = new Set<(s: PyodideStatus) => void>();

function setStatus(s: PyodideStatus) {
  currentStatus = s;
  for (const fn of listeners) fn(s);
}

export function getPyodideStatus(): PyodideStatus {
  return currentStatus;
}

export function subscribePyodideStatus(fn: (s: PyodideStatus) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('无法加载 Pyodide 运行时，请检查网络连接。'));
    document.head.appendChild(script);
  });
}

async function ensurePyodide(): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise;
  setStatus('loading');
  pyodidePromise = (async () => {
    try {
      await loadScript(`${PYODIDE_INDEX}pyodide.js`);
      if (!window.loadPyodide) {
        throw new Error('Pyodide 加载失败。');
      }
      const py = await window.loadPyodide({ indexURL: PYODIDE_INDEX });
      setStatus('ready');
      return py;
    } catch (err) {
      pyodidePromise = null;
      setStatus('error');
      throw err;
    }
  })();
  return pyodidePromise;
}

export async function runPythonInBrowser(
  code: string,
  stdinText = ''
): Promise<PyRunResult> {
  const start = performance.now();
  try {
    const py = await ensurePyodide();
    py.globals.set('__user_code__', code);
    py.globals.set('__user_stdin__', stdinText);

    const raw = (await py.runPythonAsync(`
import io, sys, traceback, json, builtins

_out = io.StringIO()
_err = io.StringIO()
_stdin_lines = __user_stdin__.splitlines()
_stdin_idx = 0

def _mock_input(prompt=""):
    global _stdin_idx
    if prompt:
        _out.write(str(prompt))
    if _stdin_idx < len(_stdin_lines):
        val = _stdin_lines[_stdin_idx]
        _stdin_idx += 1
        _out.write(val + "\\n")
        return val
    raise EOFError("未提供足够的模拟输入，请在下方「模拟输入」框逐行填写后再运行。")

_old_out, _old_err, _old_in = sys.stdout, sys.stderr, builtins.input
sys.stdout, sys.stderr, builtins.input = _out, _err, _mock_input
_ok = True
_ns = {"__name__": "__main__"}
_trace = []
_exceptions = []

def _snapshot_vars(ns):
    items = []
    for _k, _v in ns.items():
        if _k.startswith("_") or callable(_v) or type(_v).__name__ == "module":
            continue
        _val_repr = repr(_v)
        if hasattr(_v, "__dict__") and not isinstance(_v, type):
            try:
                _val_repr = f"{type(_v).__name__}({_v.__dict__})"
            except Exception:
                pass
        _entry = {
            "name": _k,
            "value": _val_repr[:160],
            "pyType": type(_v).__name__,
        }
        if isinstance(_v, (int, float)) and not isinstance(_v, bool):
            _entry["numericValue"] = float(_v)
        items.append(_entry)
    return items[:12]

_prev_line = [None]
def _tracer(frame, event, arg):
    if frame.f_code.co_filename != "<see-python>":
        return None
    # Keep function faults separate from the module-level variable timeline.
    if event == "exception" and len(_exceptions) < 40:
        _exceptions.append(arg[0].__name__)
    if frame.f_code.co_name != "<module>":
        frame.f_trace_lines = False
        return _tracer
    if event == "line":
        if _prev_line[0] is not None and len(_trace) < 40:
            _trace.append({
                "line": _prev_line[0],
                "stdout": _out.getvalue(),
                "vars": _snapshot_vars(frame.f_locals),
            })
        _prev_line[0] = frame.f_lineno
    elif event == "return":
        if _prev_line[0] is not None and len(_trace) < 40:
            _trace.append({
                "line": _prev_line[0],
                "stdout": _out.getvalue(),
                "vars": _snapshot_vars(frame.f_locals),
            })
    return _tracer

try:
    sys.settrace(_tracer)
    exec(compile(__user_code__, "<see-python>", "exec"), _ns)
except Exception:
    _ok = False
    traceback.print_exc(file=_err)
finally:
    sys.settrace(None)
    sys.stdout, sys.stderr, builtins.input = _old_out, _old_err, _old_in

_vars = _snapshot_vars(_ns)
# Keep the actual tail and identity even when the 160-character repr is truncated.
_seen_lists = {}
for _item in _vars:
    _obj = _ns[_item['name']]
    if type(_obj) is list:
        _item['listPreview'] = {
            'length': len(_obj),
            'entries': [repr(x)[:160] for x in (_obj if len(_obj) <= 7 else _obj[:6] + _obj[-1:])],
            'sharedWith': _seen_lists.get(id(_obj)),
        }
        _seen_lists[id(_obj)] = _item['name']

json.dumps({
    "stdout": _out.getvalue(),
    "stderr": _err.getvalue(),
    "ok": _ok,
    "vars": _vars,
    "trace": _trace,
    "exceptions": _exceptions,
}, ensure_ascii=False)
`)) as string;

    const parsed = JSON.parse(raw) as {
      stdout: string;
      stderr: string;
      ok: boolean;
      vars: PyVarSnapshot[];
      exceptions?: string[];
      trace?: PyTraceStep[];
    };
    return {
      stdout: parsed.stdout,
      stderr: parsed.stderr,
      ok: parsed.ok,
      vars: parsed.vars ?? [],
      exceptions: parsed.exceptions,
      caughtException: parsed.ok ? parsed.exceptions?.at(-1) : undefined,
      trace: parsed.trace ?? [],
      durationMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    return {
      stdout: '',
      stderr: err instanceof Error ? err.message : String(err),
      ok: false,
      vars: [],
      durationMs: Math.round(performance.now() - start),
    };
  }
}
