import type { ChapterSceneProps as Props } from './Stage1Scenes2D';

export const clean = (s: string) =>
  s
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\u20E3]/gu, '')
    .replace(/\t/g, '    ');
export const unquote = (s: string) => clean(s.replace(/^(['"])(.*)\1$/s, '$2'));
export function data(p: Props) {
  const run = p.liveRun,
    vars = run?.vars ?? [],
    trace = run?.trace ?? [];
  const exception = run?.caughtException || run?.exceptions?.at(-1);
  const stdout = clean(run?.stdout ?? '')
    .trimEnd()
    .split('\n')
    .filter(Boolean);
  const lines = !run
    ? []
    : [
        ...stdout,
        ...(!run.ok
          ? [clean(run.stderr.trim().split('\n').at(-1) || 'Error')]
          : exception
            ? ['except · ' + exception]
            : []),
      ];
  return {
    night: p.themeMode === 'night',
    run,
    vars,
    trace,
    stdout,
    lines: lines.length ? lines : vars.map((v) => v.name + ' = ' + clean(v.value)),
    get: (key: string) => vars.find((v) => v.name === key),
    code: p.ranCode.split('\n'),
  };
}

// Split a Python repr only at top level, including quoted punctuation and nested collections.
export function parts(raw: string, sep = ',') {
  if (raw === 'set()') return [];
  const s = raw.slice(1, -1),
    out: string[] = [];
  let quote = '',
    depth = 0,
    start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = '';
      continue;
    }
    if (c === "'" || c === '"') quote = c;
    else if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (!depth && c === sep) {
      out.push(s.slice(start, i).trim());
      start = i + 1;
    }
  }
  if (s.slice(start).trim()) out.push(s.slice(start).trim());
  return out;
}
