import type { PyRunResult, PyVarSnapshot } from '../../lib/pyodideRunner';
export function splitOutLines(stdout: string): string[] {
  return stdout
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);
}

export function stripQuotes(raw: string): string {
  return raw.trim().replace(/^['"]|['"]$/g, '');
}

export function parsePyListItems(repr: string): string[] {
  const s = repr.trim();
  if (!((s.startsWith('[') && s.endsWith(']')) || (s.startsWith('(') && s.endsWith(')')) || (s.startsWith('{') && s.endsWith('}')))) {
    return [];
  }
  const inner = s.slice(1, -1).trim();
  if (!inner) return [];
  const items: string[] = [];
  let cur = '';
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (quote) {
      cur += ch;
      if (ch === quote && inner[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === '[' || ch === '{' || ch === '(') {
      depth++;
      cur += ch;
    } else if (ch === ']' || ch === '}' || ch === ')') {
      depth = Math.max(0, depth - 1);
      cur += ch;
    } else if (ch === ',' && depth === 0) {
      if (cur.trim()) items.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) items.push(cur.trim());
  return items;
}

export function parsePyDictPairs(repr: string): { key: string; val: string }[] {
  const s = repr.trim();
  if (!s.startsWith('{') || !s.endsWith('}')) return [];
  const entries = parsePyListItems(s);
  const pairs: { key: string; val: string }[] = [];
  for (const e of entries) {
    let quote: string | null = null;
    let depth = 0;
    let colonIdx = -1;
    for (let i = 0; i < e.length; i++) {
      const ch = e[i];
      if (quote) {
        if (ch === quote && e[i - 1] !== '\\') quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '[' || ch === '{' || ch === '(') depth++;
      else if (ch === ']' || ch === '}' || ch === ')') depth--;
      else if (ch === ':' && depth === 0) {
        colonIdx = i;
        break;
      }
    }
    if (colonIdx > 0) {
      pairs.push({
        key: stripQuotes(e.slice(0, colonIdx)),
        val: e.slice(colonIdx + 1).trim(),
      });
    }
  }
  return pairs;
}

export function findNumericVar(
  vars: PyVarSnapshot[],
  names: string[],
  fallback: number | null = null
): number | null {
  for (const n of names) {
    const v = vars.find((x) => x.name === n);
    if (typeof v?.numericValue === 'number') return v.numericValue;
  }
  return fallback;
}

export function extractVarHistory(liveRun: PyRunResult | null) {
  const history = new Map<string, string[]>();
  if (!liveRun?.ok || !liveRun.trace) return history;
  for (const step of liveRun.trace) {
    for (const v of step.vars) {
      const list = history.get(v.name) ?? [];
      if (list[list.length - 1] !== v.value) {
        list.push(v.value);
        history.set(v.name, list);
      }
    }
  }
  return history;
}
