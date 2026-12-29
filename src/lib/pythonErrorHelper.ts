export interface FriendlyErrorDiagnosis {
  errorType: string;
  lineNum: number | null;
  title: string;
  explanation: string;
  fixTip: string;
}

export interface OutputDiffLine {
  lineNum: number;
  actual: string;
  expected: string;
  ok: boolean;
}

export interface OutputComparison {
  matched: boolean;
  whitespaceOnlyDiff: boolean;
  lines: OutputDiffLine[];
}

const CHINESE_PUNCT_RE = /[“”‘’：，；（）【】]/;

export function diagnosePythonError(
  stderr: string,
  code: string
): FriendlyErrorDiagnosis {
  const lines = stderr.trim().split('\n').filter(Boolean);
  const lastLine = lines[lines.length - 1] ?? '运行出错';

  // Extract line number from `<see-python>`, line N
  const lineMatches = [...stderr.matchAll(/File "<see-python>", line (\d+)/g)];
  const lineNum =
    lineMatches.length > 0
      ? parseInt(lineMatches[lineMatches.length - 1][1], 10)
      : null;

  const codeLines = code.split('\n');
  const offendingLine =
    lineNum && lineNum >= 1 && lineNum <= codeLines.length
      ? codeLines[lineNum - 1]
      : '';

  const typeMatch = lastLine.match(/^([A-Za-z0-9_.]+Error|Exception):\s*(.*)$/);
  const errorType = typeMatch ? typeMatch[1] : 'RuntimeError';
  const errorMsg = typeMatch ? typeMatch[2] : lastLine;

  // High-signal beginner pattern checks on the offending line first
  if (offendingLine && CHINESE_PUNCT_RE.test(offendingLine)) {
    const found = offendingLine.match(CHINESE_PUNCT_RE)?.[0] ?? '';
    return {
      errorType,
      lineNum,
      title: '检测到中文标点符号',
      explanation: `第 ${lineNum} 行出现了中文符号「${found}」。Python 语法只认英文半角引号 "" / ''、英文冒号 : 和英文括号 ()。`,
      fixTip: `请把第 ${lineNum} 行的中文标点切换成英文输入法重新输入。`,
    };
  }

  if (
    errorType === 'SyntaxError' &&
    /^\s*(if|elif|else|for|while|def|class|try|except|finally|with)\b/.test(
      offendingLine
    ) &&
    !offendingLine.replace(/#.*$/, '').trimEnd().endsWith(':')
  ) {
    return {
      errorType,
      lineNum,
      title: '行尾可能漏写了英文冒号 :',
      explanation: `第 ${lineNum} 行是控制流/定义语句，Python 要求这类语句末尾必须加上英文冒号 : 来引出下方缩进块。`,
      fixTip: `在第 ${lineNum} 行末尾补上一个英文冒号 :，并确保下一行缩进 4 个空格。`,
    };
  }

  if (
    errorType === 'SyntaxError' &&
    /^\s*(if|elif|while)\b.*[^=!<>]=[^=]/.test(offendingLine)
  ) {
    return {
      errorType,
      lineNum,
      title: '条件判断里把 == 写成了单个 =',
      explanation: `单个等号 = 表示“赋值”（把右边交给左边），判断两边是否相等必须用双等号 ==。`,
      fixTip: `把第 ${lineNum} 行条件中的 = 改成 ==。`,
    };
  }

  if (errorType === 'IndentationError' || errorType === 'TabError') {
    return {
      errorType,
      lineNum,
      title: '代码缩进没有对齐',
      explanation:
        'Python 靠每行开头的空格数量来划分代码块（if / for / while / def 内部必须统一缩进 4 个空格）。',
      fixTip: lineNum
        ? `检查第 ${lineNum} 行（及上一行）的开头空格：冒号后应缩进 4 格，同级语句左边缘必须完全对齐。`
        : '统一用 Tab 键（4 个空格）对齐同一代码块内的每一行。',
    };
  }

  if (errorType === 'NameError') {
    const nameMatch = errorMsg.match(/name '([^']+)' is not defined/);
    const missingName = nameMatch?.[1];
    if (missingName && /^(true|false|none)$/i.test(missingName)) {
      const fixed =
        missingName.toLowerCase() === 'true'
          ? 'True'
          : missingName.toLowerCase() === 'false'
          ? 'False'
          : 'None';
      return {
        errorType,
        lineNum,
        title: `关键字大小写错了：应写成 ${fixed}`,
        explanation: `Python 严格区分大小写，布尔值和空值首字母必须大写，不能写成 ${missingName}。`,
        fixTip: `把代码中的 ${missingName} 改成 ${fixed}。`,
      };
    }
    return {
      errorType,
      lineNum,
      title: missingName
        ? `找不到名字「${missingName}」`
        : '使用了尚未定义的变量或函数名',
      explanation:
        'Python 运行到这一行时，还不认识这个名字——通常是拼写有细微差别、大小写不一致、先用后定义，或者忘了给文字加引号。',
      fixTip: missingName
        ? `核对「${missingName}」是否在前文已赋值、拼写/大小写是否完全一致；如果它本是一段文字，请加上英文引号 "${missingName}"。`
        : '检查变量或函数名的拼写、大小写以及定义顺序。',
    };
  }

  if (errorType === 'TypeError') {
    if (/unsupported operand type|can only concatenate str/i.test(errorMsg)) {
      return {
        errorType,
        lineNum,
        title: '不同数据类型不能直接这样运算',
        explanation:
          '你把不兼容的类型混在了一起（最常见是把整数 int 和字符串 str 用 + 相加，或者对 None 做了运算）。',
        fixTip:
          '先用 print(type(...)) 确认两边类型：想做数学加法请用 int()/float() 转成数字；想拼文字请用 str() 或 f-string。',
      };
    }
    if (/not callable/i.test(errorMsg)) {
      return {
        errorType,
        lineNum,
        title: '把非函数对象当成函数调用了',
        explanation:
          '括号 () 只能跟在函数名后面。可能是变量名把内置函数覆盖了（例如写了 list = ... 或 sum = ...），或者把方括号 [] 误写成了圆括号 ()。',
        fixTip: '检查取下标是否该用方括号 []，并避免用内置函数名做变量名。',
      };
    }
    return {
      errorType,
      lineNum,
      title: '数据类型不匹配（TypeError）',
      explanation: `当前操作不支持传入的数据类型（详情：${errorMsg}）。`,
      fixTip: '检查函数参数个数、对象类型，必要时先用 int()/float()/str() 显式转换。',
    };
  }

  if (errorType === 'ValueError') {
    return {
      errorType,
      lineNum,
      title: '数据的值不合法（ValueError）',
      explanation: `类型虽然对，但内容无法完成操作（常见如 int("abc")、int("12.5")，或列表/解包数量不匹配）。`,
      fixTip: '核对转换前的字符串格式（带小数点先转 float）、解包变量个数或传入参数的取值范围。',
    };
  }

  if (errorType === 'IndexError') {
    return {
      errorType,
      lineNum,
      title: '索引越界了（IndexError）',
      explanation:
        '你访问了超出列表/字符串长度的下标（别忘了 Python 下标从 0 开始，长度为 n 的列表最大下标是 n - 1），或者列表此时是空的。',
      fixTip: '取值前先确认 len(列表) > 0，且下标在 0 到 len - 1 之间（或使用安全的切片）。',
    };
  }

  if (errorType === 'KeyError') {
    return {
      errorType,
      lineNum,
      title: `字典里没有这个键：${errorMsg}`,
      explanation:
        '用 字典[键] 直接读取或删除一个不存在的键时，Python 会立刻抛出 KeyError。',
      fixTip: '查询前先用 `if key in d:` 判断，或改用更安全的 `d.get(key, 默认值)`。',
    };
  }

  if (errorType === 'ZeroDivisionError') {
    return {
      errorType,
      lineNum,
      title: '除数不能为 0（ZeroDivisionError）',
      explanation: '数学和 Python 都不允许除以 0（例如空列表求平均值时 len(nums) 为 0）。',
      fixTip: '在做 `/`、`//` 或 `%` 运算前，先用 `if count > 0:` 兜底判断分母不为 0。',
    };
  }

  if (errorType === 'AttributeError') {
    return {
      errorType,
      lineNum,
      title: '该对象没有这个属性或方法（AttributeError）',
      explanation: `可能是方法名拼写错误，或变量当前的值其实是 None / 字符串 / 整数，不具备这个方法（${errorMsg}）。`,
      fixTip: '先打印 type(对象) 核对真实类型，检查方法名拼写是否准确。',
    };
  }

  if (errorType === 'UnboundLocalError') {
    return {
      errorType,
      lineNum,
      title: '局部变量在赋值前就被读取了',
      explanation:
        '你在函数内部对某个变量重新赋值了（如 count += 1），Python 会把它当成局部变量，但读取时它还没在函数内初始化。',
      fixTip: '推荐通过函数参数传入并返回新值（return），避免在函数内直接修改外部全局变量。',
    };
  }

  if (errorType === 'EOFError') {
    return {
      errorType,
      lineNum,
      title: '缺少模拟键盘输入内容',
      explanation: '代码调用了 input()，但下方「模拟键盘输入」框里还没有填够对应行数的内容。',
      fixTip: '在编辑器下方的「模拟键盘输入」框中，按每行一次回车填好输入值，再点击运行。',
    };
  }

  if (errorType === 'SyntaxError') {
    return {
      errorType,
      lineNum,
      title: '语法格式有误（SyntaxError）',
      explanation: `Python 读不懂这行代码的写法（${errorMsg}）。常见原因是括号/引号没配对、漏了冒号或逗号。`,
      fixTip: lineNum
        ? `重点检查第 ${lineNum} 行以及它的上一行末尾，确认所有 () [] {} "" 都成对闭合。`
        : '检查括号、引号是否成对闭合，语句末尾是否漏了冒号。',
    };
  }

  return {
    errorType,
    lineNum,
    title: `运行遇到 ${errorType}`,
    explanation: errorMsg || '代码执行过程中触发了异常。',
    fixTip: lineNum
      ? `先定位到第 ${lineNum} 行，结合下方的完整报错信息排查变量值与边界条件。`
      : '查看下方报错详情，定位最后一行错误类型与触发行号。',
  };
}

export function compareOutputs(
  actualRaw: string,
  expectedRaw: string
): OutputComparison {
  const actualTrim = actualRaw.trim();
  const expectedTrim = expectedRaw.trim();

  if (actualTrim === expectedTrim) {
    return {
      matched: true,
      whitespaceOnlyDiff: false,
      lines: expectedTrim.split('\n').map((line, i) => ({
        lineNum: i + 1,
        actual: line,
        expected: line,
        ok: true,
      })),
    };
  }

  const normalizeWs = (s: string) =>
    s
      .split('\n')
      .map((l) => l.trim().replace(/\s+/g, ' '))
      .join('\n');

  const whitespaceOnlyDiff = normalizeWs(actualTrim) === normalizeWs(expectedTrim);

  const aLines = actualTrim ? actualTrim.split('\n') : [];
  const eLines = expectedTrim ? expectedTrim.split('\n') : [];
  const maxLen = Math.max(aLines.length, eLines.length, 1);
  const lines: OutputDiffLine[] = [];

  for (let i = 0; i < maxLen; i++) {
    const a = aLines[i] ?? '';
    const e = eLines[i] ?? '';
    lines.push({
      lineNum: i + 1,
      actual: a,
      expected: e,
      ok: a === e,
    });
  }

  return {
    matched: false,
    whitespaceOnlyDiff,
    lines,
  };
}
