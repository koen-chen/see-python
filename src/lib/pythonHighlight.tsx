import React from 'react';

const PY_KEYWORDS = new Set([
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'case',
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
  'match',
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

const PY_CONSTS = new Set(['False', 'None', 'True', 'self', 'cls', 'Ellipsis']);

const PY_BUILTINS = new Set([
  'abs',
  'all',
  'any',
  'bool',
  'bytearray',
  'bytes',
  'callable',
  'chr',
  'classmethod',
  'dict',
  'dir',
  'divmod',
  'enumerate',
  'Exception',
  'FileNotFoundError',
  'filter',
  'float',
  'frozenset',
  'getattr',
  'hasattr',
  'hash',
  'hex',
  'id',
  'IndexError',
  'input',
  'int',
  'isinstance',
  'issubclass',
  'iter',
  'KeyError',
  'len',
  'list',
  'map',
  'max',
  'min',
  'NameError',
  'next',
  'object',
  'open',
  'ord',
  'pow',
  'print',
  'property',
  'range',
  'repr',
  'reversed',
  'round',
  'set',
  'setattr',
  'slice',
  'sorted',
  'staticmethod',
  'str',
  'sum',
  'super',
  'SyntaxError',
  'tuple',
  'type',
  'TypeError',
  'ValueError',
  'ZeroDivisionError',
  'zip',
]);

const TOKEN_RE =
  /(#[^\n]*|@[A-Za-z_][A-Za-z0-9_.]*|"""[\s\S]*?"""|'''[\s\S]*?'''|[fFrRuUbB]{1,2}"(?:\\.|[^"\\\n])*"|[fFrRuUbB]{1,2}'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b0[xXoObB][0-9a-fA-F_]+\b|\b\d[\d_]*(?:\.[\d_]+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

export function highlightPythonLine(line: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;

  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    const nextChar = line[match.index + token.length] ?? '';
    let cls = '';

    if (token.startsWith('#')) {
      cls = 'cs-tok-comment';
    } else if (token.startsWith('@')) {
      cls = 'cs-tok-decorator';
    } else if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      /^[fFrRuUbB]{1,2}["']/.test(token)
    ) {
      cls = 'cs-tok-string';
    } else if (/^\d/.test(token)) {
      cls = 'cs-tok-number';
    } else if (PY_KEYWORDS.has(token)) {
      cls = 'cs-tok-keyword';
    } else if (PY_CONSTS.has(token)) {
      cls = 'cs-tok-const';
    } else if (PY_BUILTINS.has(token)) {
      cls = 'cs-tok-builtin';
    } else if (nextChar === '(') {
      cls = 'cs-tok-func';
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

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : [' '];
}
