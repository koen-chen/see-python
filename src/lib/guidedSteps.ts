import type {
  Chapter,
  ChapterGuide,
  Episode,
  GuidedStep,
  PauseQuiz,
  TextbookLesson,
} from '../types';
import { CH01_VISUALS } from '../data/ch01Visuals';

const CH01_GUIDED_STEPS: Record<number, GuidedStep[]> = {
  1: [
    {
      id: 'g-001-1',
      phase: 'concept',
      badge: '第 1 步 · 文字与数字',
      title: '用 print() 输出字符串（str）和整数（int）',
      explain:
        'Python 里每个值都有明确类型：**套上英文引号的 `"菠萝包"` 是字符串（`str`），不带引号的 `6` 是整数（`int`）**，只有数字才能直接做加减；`#` 开头是注释，运行时自动跳过。',
      codePreview: {
        code: `# 记录商品卡（注释不运行）\nprint("菠萝包")\nprint(6)`,
        output: `菠萝包\n6`,
      },
      demoLabel: '▶ 在 3D 场景演示这一步',
      actionCode: `# 井号开头是注释，Python 运行时自动跳过
print("菠萝包")
print(6)`,
      robotSay: '第 1 步：看 3D 里的橙色方块——带英文引号的 "菠萝包" 是 str，不带引号的 6 是 int！',
      syncVisual: { scenarioIdx: 0, stepIdx: 2 },
    },
    {
      id: 'g-001-2',
      phase: 'observe',
      badge: '第 2 步 · 查出数据类型',
      title: '用 type() 让 Python 亲口告诉你类型',
      explain:
        '把 `type(值)` 套进 `print()` 里，**Python 会先算内层的 `type()`，再打印出它的真实类型**。注意：**不加引号的 `6` 是整数 `int`，套上引号的 `"6"` 则是字符串 `str`！**',
      codePreview: {
        code: `print(type("菠萝包"))  # <class 'str'>\nprint(type(6))         # <class 'int'>\nprint(type("6"))       # <class 'str'>`,
      },
      demoLabel: '▶ 演示 type() 查出 str / int',
      actionCode: `print(type("菠萝包"))
print(type(6))
print(type("6"))  # 套上引号后不再是数字！`,
      robotSay: '第 2 步：点击 3D 里的橙色方块，我也能直接告诉你它对应的 type() 结果！',
      syncVisual: { scenarioIdx: 0, stepIdx: 4 },
    },
    {
      id: 'g-001-3',
      phase: 'try',
      badge: '第 3 步 · 小数与布尔值',
      title: '认识 float（浮点数）与 bool（布尔值）',
      explain:
        '**带小数点的 `80.5` 是浮点数（`float`）；专门表达真假的 `True` / `False` 是布尔值（`bool`），且首字母必须大写。**',
      miniCompare: {
        wrong: 'print(false)  # ❌ 小写会报 NameError',
        right: 'print(False)  # ✅ 首字母大写才是 bool',
      },
      demoLabel: '▶ 切换 3D 演示 80.5 与 False',
      actionCode: `print(type(80.5))   # 浮点数 float
print(type(False))  # 布尔值 bool`,
      robotSay: '第 3 步：看 3D 切换成了 80.5（float）和 False（bool）——记住首字母要大写！',
      syncVisual: { scenarioIdx: 1, stepIdx: 1 },
    },
    {
      id: 'g-001-4',
      phase: 'challenge',
      badge: '第 4 步 · 通关验收',
      title: '快速自测：分清 4 种基础数据类型',
      explain:
        '不用打开代码台也能直接检验掌握度！答对下方小题即可通关（想亲手写代码也可以点「代码台手写」）。',
      quickQuiz: CH01_VISUALS[1].quiz,
      actionCode: `# 选做：补全 4 行的 print(type(...))
print("牛角包")
print(type("牛角包"))
print(type(12.5))
print(type(8))
print(type(True))`,
      solutionCode: `print("牛角包")
print(type("牛角包"))
print(type(12.5))
print(type(8))
print(type(True))`,
      expectedOutput: `牛角包
<class 'str'>
<class 'float'>
<class 'int'>
<class 'bool'>`,
      robotSay: '最后一步啦！选出正确答案即可通关本节；如果想亲手敲代码，也可以随时打开代码台！',
      syncVisual: { scenarioIdx: 1, stepIdx: 1 },
    },
  ],

  2: [
    {
      id: 'g-002-1',
      phase: 'concept',
      badge: '第 1 步 · 变量与赋值',
      title: '用等号 = 给值贴上名字标签',
      explain:
        '执行 `price = 10` 时，**Python 先计算等号右边得到 `10`，再让左边变量名 `price` 指向它**——**单个等号 `=` 是“贴标签绑定”，不是数学里的“等于”。**',
      codePreview: {
        code: `price = 10\nstock = 6\nprint(price * stock)  # 60`,
      },
      demoLabel: '▶ 在 3D 里演示绿色光束指向',
      actionCode: `price = 10
stock = 6
print(price * stock)`,
      robotSay: '第 1 步：看 3D 绿色方块 price 和 stock，光束把它们分别连到了 10 和 6！',
      syncVisual: { scenarioIdx: 1, stepIdx: 2 },
    },
    {
      id: 'g-002-2',
      phase: 'observe',
      badge: '第 2 步 · 变量的威力',
      title: '改价对比：写死数字 vs 用变量名',
      explain:
        '下午降价到 `price = 8` 时，写死的 `10 * 6` 还会错算成 `60`；**用变量名写 `price * stock`，只需改源头一处，所有算式会自动更新为 `48`！**',
      codePreview: {
        code: `price = 8\nstock = 6\nprint(10 * 6)         # 60（漏改！）\nprint(price * stock)  # 48（自动更新）`,
      },
      demoLabel: '▶ 在 3D 里切换降价到 8 元',
      actionCode: `price = 8
stock = 6
print(10 * 6)
print(price * stock)`,
      robotSay: '第 2 步：看 3D 里的 price 已经指向 8！只改源头一处，所有算式自动同步！',
      syncVisual: { scenarioIdx: 0, stepIdx: 3 },
    },
    {
      id: 'g-002-3',
      phase: 'try',
      badge: '第 3 步 · 命名 4 条红线',
      title: '变量命名必须遵守的 4 条硬规则',
      explain:
        '**变量命名 4 条硬规则：只能用字母/数字/下划线、不能以数字开头、严格区分大小写（`price ≠ Price`）、不能使用 `if`/`for`/`class` 等关键字。**',
      miniCompare: {
        wrong: '1price = 10  /  unit price = 10  # ❌ SyntaxError',
        right: 'price_1 = 10  /  unit_price = 10  # ✅ 规范合法',
      },
      demoLabel: '▶ 演示合法变量绑定',
      actionCode: `unit_price = 12
stock = 6
print(unit_price * stock)`,
      robotSay: '第 3 步：牢记 4 条命名红线，多单词用下划线连接，比如 unit_price！',
      syncVisual: { scenarioIdx: 0, stepIdx: 1 },
    },
    {
      id: 'g-002-4',
      phase: 'challenge',
      badge: '第 4 步 · 通关验收',
      title: '快速自测：改价后两行代码各输出多少？',
      explain: '选出你预测的正确答案即可完成本节学习；也可以选做代码台实操。',
      quickQuiz: CH01_VISUALS[2].quiz,
      actionCode: `# 选做：把 unit_price 改成 12 再运行
unit_price = 8
stock = 6
print(unit_price * stock)`,
      solutionCode: `unit_price = 12
stock = 6
print(unit_price * stock)`,
      expectedOutput: `72`,
      robotSay: '最后一关！选出正确结果即可通关第 002 节，加油！',
      syncVisual: { scenarioIdx: 0, stepIdx: 3 },
    },
  ],

  3: [
    {
      id: 'g-003-1',
      phase: 'concept',
      badge: '第 1 步 · 看清经典翻车',
      title: '只写 stock - 2，为什么库存还是 6？',
      explain:
        '**`stock - 2` 只是表达式求值——临时算出 `4` 但不会写回原变量**，所以 3D 里 `stock` 的箭头依然指着 `6`！**没有等号 `=` 赋值，原变量永远不会被修改。**',
      codePreview: {
        code: `stock = 6\nprint(stock - 2)  # 临时算出 4\nprint(stock)      # stock 依然是 6！`,
      },
      demoLabel: '▶ 在 3D 里看翻车瞬间',
      actionCode: `stock = 6
print(stock - 2)
print(stock)`,
      robotSay: '第 1 步：看 3D 托盘只剩 4 个面包，但账本 stock 的橙色警告箭头还死死连着 6！',
      syncVisual: { scenarioIdx: 0, stepIdx: 1 },
    },
    {
      id: 'g-003-2',
      phase: 'observe',
      badge: '第 2 步 · 重新赋值三步法',
      title: '用 stock = stock - 2 真正更新指向',
      explain:
        '**重新赋值牢记三步：① 先读等号右边旧值 `6` → ② 算出 `6 - 2 = 4` → ③ 把左边 `stock` 的绿色光束改指向 `4`！**',
      codePreview: {
        code: `stock = 6\nstock = stock - 2  # 6 → 4\nprint(stock)       # 现在是 4！`,
      },
      demoLabel: '▶ 在 3D 里演示光束转向 4',
      actionCode: `stock = 6
stock = stock - 2
stock = stock - 1
print(stock)`,
      robotSay: '第 2 步：看！绿色光束已经从旧值 6（变灰）甩向了新值 4，账物完全对齐！',
      syncVisual: { scenarioIdx: 1, stepIdx: 1 },
    },
    {
      id: 'g-003-3',
      phase: 'try',
      badge: '第 3 步 · 复合赋值简写',
      title: '用 -= 和 += 写出更干净的更新语句',
      explain:
        '连续更新自己时，**`stock -= 2` 完全等价于 `stock = stock - 2`；补货用 `stock += 3`**，写法更简洁且不易拼错变量名。',
      miniCompare: {
        wrong: 'stock = stock - 2  （完整写法）',
        right: 'stock -= 2  /  stock += 3  （✅ 复合赋值简写）',
      },
      demoLabel: '▶ 在 3D 里演示连续卖出剩 3 个',
      actionCode: `stock = 6
stock -= 2
stock -= 1
print(stock)`,
      robotSay: '第 3 步：第二笔卖出 1 个时，会从最新值 4 减 1 变成 3，3D 盘子现在正好剩 3 个！',
      syncVisual: { scenarioIdx: 1, stepIdx: 2 },
    },
    {
      id: 'g-003-4',
      phase: 'challenge',
      badge: '第 4 步 · 通关验收',
      title: '快速自测：连续减法从哪个值开始算？',
      explain: '在 3D 黑板上选出正确答案即可通关；也可以点「代码台手写」亲自用 `-=` 和 `+=` 驱动 3D 托盘。',
      quickQuiz: CH01_VISUALS[3].quiz,
      actionCode: `stock = 6
# 选做：用 -= 卖 4 个，再用 += 补 1 个
stock -= 4
stock += 1
print(stock)`,
      solutionCode: `stock = 6
stock -= 4
stock += 1
print(stock)`,
      expectedOutput: `3`,
      robotSay: '最后一关！选对答案就彻底掌握重新赋值与复合赋值啦！',
      syncVisual: { scenarioIdx: 1, stepIdx: 3 },
    },
  ],

  4: [
    {
      id: 'g-004-1',
      phase: 'concept',
      badge: '第 1 步 · 即时求值',
      title: '赋值瞬间立即算出结果，不是“活公式”',
      explain:
        '**Python 赋值是即时求值：执行 `total = price * count` 那一刻就立刻算出 `60` 并固定下来**，后续把 `price` 改成 `8`，已存进 `total` 的 `60` **不会自动重算**！',
      codePreview: {
        code: `price = 10; count = 6\ntotal = price * count  # 立刻算出 60 并固定\nprice = 8              # 仅改 price，total 仍是 60`,
      },
      demoLabel: '▶ 在 3D 里演示降价不改旧账',
      actionCode: `price = 10
count = 6
total = price * count
price = 8
print(total)
print(price * count)`,
      robotSay: '第 1 步：看 3D 里 price 改成 8 了，但 total 依然稳稳指向昨天的 60！',
      syncVisual: { scenarioIdx: 0, stepIdx: 3 },
    },
    {
      id: 'g-004-2',
      phase: 'observe',
      badge: '第 2 步 · 追踪当下状态',
      title: '想要新报价？用新值重新执行乘法',
      explain:
        '降价后读 `total` 仍得到昨天的 `60`；再算一次 `price * count` 才会按最新 `price = 8` 得到 `48`。',
      codePreview: {
        code: `print(total)          # 60（历史快照）\nprint(price * count)  # 48（按新价重算）`,
      },
      demoLabel: '▶ 在 3D 里演示按新价重算 48',
      robotSay: '第 2 步：Python 永远按代码执行到当前行时变量的最新指向来计算！',
      syncVisual: { scenarioIdx: 0, stepIdx: 5 },
    },
    {
      id: 'g-004-3',
      phase: 'try',
      badge: '第 3 步 · 分开命名避坑',
      title: '历史实收与今日新报价要分开起名',
      explain:
        '如果改价后还写 `total = price * count`，昨天 60 元的账会被直接覆盖！**需要同时保留历史快照和最新报价时，必须用不同变量名分开保存。**',
      miniCompare: {
        wrong: 'total = price * count  # ❌ 同名覆盖旧记录',
        right: 'paid_total = ... / new_quote = ...  # ✅ 两笔账共存',
      },
      demoLabel: '▶ 在 3D 里看两笔账同时共存',
      actionCode: `price = 10
count = 6
paid_total = price * count
price = 8
new_quote = price * count
print(paid_total, new_quote)`,
      robotSay: '第 3 步：看 3D 场景——paid_total 和 new_quote 各司其职，谁也不覆盖谁！',
      syncVisual: { scenarioIdx: 1, stepIdx: 2 },
    },
    {
      id: 'g-004-4',
      phase: 'challenge',
      badge: '第 4 步 · 通关验收',
      title: '快速自测：同名重新赋值会发生什么？',
      explain: '直接点选下方答案验收通关；想动手敲代码也可随时打开代码台。',
      quickQuiz: CH01_VISUALS[4].quiz,
      actionCode: `price = 10
count = 5
origin_total = price * count
price = 8
member_total = price * count
print(origin_total)
print(member_total)`,
      solutionCode: `price = 10
count = 5
origin_total = price * count
price = 8
member_total = price * count
print(origin_total)
print(member_total)`,
      expectedOutput: `50
40`,
      robotSay: '最后一关！选出正确结论，彻底掌握即时求值与分名保存！',
      syncVisual: { scenarioIdx: 1, stepIdx: 2 },
    },
  ],

  5: [
    {
      id: 'g-005-1',
      phase: 'concept',
      badge: '第 1 步 · 发现巧合陷阱',
      title: '单次输出相同（都是 60 元）≠ 逻辑正确',
      explain:
        '**单次输出巧合相同（都是 60 元），绝不代表代码逻辑正确！** 左柜台甲把单价和库存写反成 `price = 6, stock = 10`，只因为 `6 * 10 == 10 * 6` 才蒙混过关。',
      codePreview: {
        code: `# 甲（写反）: price = 6,  stock = 10 → 60\n# 乙（正确）: price = 10, stock = 6  → 60`,
      },
      demoLabel: '▶ 在 3D 里看初始 60 元假象',
      robotSay: '第 1 步：看 3D 里的甲乙双柜台——现在都显示 60 元，单看开张总价根本分不出谁错！',
      syncVisual: { qaSold: 0 },
    },
    {
      id: 'g-005-2',
      phase: 'observe',
      badge: '第 2 步 · 单变量反例法',
      title: '只变动「卖出 2 个」，立刻逼出假正确！',
      explain:
        '**构造单变量反例：只改变 `sold = 2`！** 现实剩 4 个×10 元 = **40 元**；写反的甲算出 `6 * (10 - 2) = 48 元`，**立刻变红露馅！**',
      codePreview: {
        code: `sold = 2\n# 现实预期：4 * 10 = 40 元\n# 甲算错：6 * 8 = 48 元 ❌  |  乙算对：10 * 4 = 40 元 ✅`,
      },
      demoLabel: '▶ 在 3D 里演示卖出 2 个抓现形',
      actionCode: `price = 10
stock = 6
sold = 2
stock = stock - sold
print("剩余库存:", stock)
print("剩余货值:", price * stock)`,
      robotSay: '第 2 步：看左边的 3D 甲柜台变红报警了！让单个变量变化，隐藏 Bug 无处遁形！',
      syncVisual: { qaSold: 2 },
    },
    {
      id: 'g-005-3',
      phase: 'try',
      badge: '第 3 步 · 验收三步铁律',
      title: '验收手写或 AI 代码的 3 个标准动作',
      explain:
        '**① 先手算现实预期** → **② 测单变量扰动与极端边界（如全部卖光 `sold = 6`）** → **③ 同时打印关键中间状态**（库存 + 货值）。',
      miniCompare: {
        wrong: 'print(price * stock)  # ❌ 只打总价易被巧合掩盖',
        right: 'print("剩余库存:", stock); print("剩余货值:", price * stock)  # ✅ 账物透明',
      },
      demoLabel: '▶ 在 3D 里演示卖光 6 个极端边界',
      actionCode: `price = 10
stock = 6
sold = 6
stock = stock - sold
print("剩余库存:", stock)
print("剩余货值:", price * stock)`,
      robotSay: '第 3 步：看 3D 盘子空了！正确乙柜台是 0 元，写反的甲柜台居然还算 24 元！',
      syncVisual: { qaSold: 6 },
    },
    {
      id: 'g-005-4',
      phase: 'challenge',
      badge: '第 4 步 · 通关验收',
      title: '快速自测：全部卖光 6 个时甲乙各算多少？',
      explain: '选出正确结果即可完成第 01 章全部学习！也可以选做代码台运行验证。',
      quickQuiz: CH01_VISUALS[5].quiz,
      actionCode: `price = 10
stock = 6
sold = 6
stock = stock - sold
print("剩余库存:", stock)
print("剩余货值:", price * stock)`,
      solutionCode: `price = 10
stock = 6
sold = 6
stock = stock - sold
print("剩余库存:", stock)
print("剩余货值:", price * stock)`,
      expectedOutput: `剩余库存: 0
剩余货值: 0`,
      robotSay: '第 01 章终极验收！答对这题，你就掌握了验收程序与 AI 代码的核心思维！',
      syncVisual: { qaSold: 6 },
    },
  ],
};

function buildProgressiveGuidedSteps(
  episode: Episode,
  chapter: Chapter,
  textbook?: TextbookLesson,
  chapterGuide?: ChapterGuide,
  quiz?: PauseQuiz
): GuidedStep[] {
  if (!textbook) {
    const firstCode = episode.codeBlocks[0]?.code ?? chapter.workCode ?? '';
    return [
      {
        id: `g-${episode.code}-1`,
        phase: 'concept',
        badge: '第 1 步 · 核心概念',
        title: episode.title,
        explain: episode.task || `本节核心知识点：${episode.conceptsRaw}。`,
        actionCode: firstCode,
        robotSay: `先明确本节核心知识点「${episode.title}」，再到代码台亲自验证！`,
      },
    ];
  }

  const steps: GuidedStep[] = [];
  const stepRole = chapterGuide?.learningPath.find((r) => r.episodeId === episode.id);
  const totalSections = textbook.sections.length;

  // Step 1: Mentor overview, objectives & complete syntax map
  steps.push({
    id: `g-${episode.code}-overview`,
    phase: 'concept',
    badge: `第 1 步 · ${stepRole?.stageTag ?? '课前导学'}`,
    title: episode.title,
    explain: textbook.summaryOneLiner,
    mentorTip: stepRole
      ? `本章递进定位（${stepRole.stageTag}）：${stepRole.focus}`
      : chapterGuide
      ? `本章心智模型：${chapterGuide.keyMentalModel}`
      : undefined,
    objectives: textbook.objectives,
    syntaxCards: textbook.syntaxCards,
    robotSay: textbook.cityConnection,
  });

  // Steps 2..(1 + totalSections): Full progressive walkthrough of EVERY textbook section
  const sectionStageLabels = ['概念入门', '深入规则', '原理进阶', '拓展深化'];
  textbook.sections.forEach((sec, idx) => {
    const stepNum = steps.length + 1;
    const stageLabel = sectionStageLabels[idx] ?? `第 ${idx + 1} 讲`;
    const mainPara =
      sec.paragraphs?.[0] ??
      (sec.bullets?.length
        ? '对照下方核心要点，逐条理清本节的语法规则与工程约束：'
        : '结合下方对照表与示例代码，一步步拆解执行过程：');
    const extraParas = sec.paragraphs ? sec.paragraphs.slice(1) : undefined;

    steps.push({
      id: `g-${episode.code}-sec-${idx + 1}`,
      phase: idx === 0 ? 'concept' : idx === totalSections - 1 ? 'try' : 'observe',
      badge: `第 ${stepNum} 步 · ${stageLabel}`,
      title: sec.heading,
      explain: mainPara,
      extraParagraphs: extraParas && extraParas.length > 0 ? extraParas : undefined,
      bullets: sec.bullets,
      table: sec.table,
      codePreview: sec.code
        ? {
            caption: sec.code.caption,
            code: sec.code.code,
            output: sec.code.output,
          }
        : undefined,
      actionCode: sec.code?.code,
      robotSay:
        idx === 0
          ? `第 ${stepNum} 步先打牢基础！顺着代码从上往下读，预测一下输出再对照结果。`
          : `第 ${stepNum} 步更进一步！看清规则细节与对比表，你可以随时载入代码台改动参数验证。`,
    });
  });

  // Step N-1: Full mentor mistake dissection (never truncates multi-line code!)
  if (textbook.mistakes.length > 0) {
    const stepNum = steps.length + 1;
    steps.push({
      id: `g-${episode.code}-mistakes`,
      phase: 'try',
      badge: `第 ${stepNum} 步 · 导师避坑`,
      title: `避坑精讲：解剖本节最常见的 ${textbook.mistakes.length} 个误区`,
      explain:
        '真正吃透一条语法，不仅要知道怎么写对，更要看清**错在哪、Python 为什么这样报错或算错**。对照下面每组正误写法：',
      mistakesList: textbook.mistakes,
      robotSay: `第 ${stepNum} 步是提分关键！把这 ${textbook.mistakes.length} 个高频易错点过一遍，写代码就能少踩 80% 的坑。`,
    });
  }

  // Final Step: Interactive diagnostic quiz + hands-on coding exercise + takeaway
  const primaryExercise = textbook.exercises[0];
  const finalNum = steps.length + 1;
  steps.push({
    id: `g-${episode.code}-challenge`,
    phase: 'challenge',
    badge: episode.isCapstone
      ? `第 ${finalNum} 步 · 本章验收`
      : `第 ${finalNum} 步 · 随堂通关`,
    title: quiz ? '随堂诊断与实战验收' : primaryExercise?.title ?? '复盘总结与通关',
    explain: `**本节核心心法**：${textbook.takeaway}`,
    quickQuiz: quiz,
    mentorTip: primaryExercise
      ? `动手挑战 · ${primaryExercise.title}：${primaryExercise.goal}`
      : undefined,
    actionCode:
      primaryExercise?.starterCode ??
      (episode.isCapstone && chapter.workCode
        ? chapter.workCode
        : textbook.sections.find((s) => s.code)?.code?.code),
    solutionCode: primaryExercise?.solutionCode,
    expectedOutput: primaryExercise?.expectedOutput,
    robotSay: quiz
      ? '最后一步啦！先做完这道导师诊断题检验掌握度，再点「代码台实操」跑通实战练习即可通关！'
      : '完成全部步骤！点击「代码台实操」运行验收，再前往下一节继续探索吧！',
  });

  return steps;
}

export function getGuidedSteps(
  episode: Episode,
  chapter: Chapter,
  textbook?: TextbookLesson,
  chapterGuide?: ChapterGuide,
  quiz?: PauseQuiz
): GuidedStep[] {
  const ch01Custom = CH01_VISUALS[episode.id] ? CH01_GUIDED_STEPS[episode.id] : undefined;
  if (ch01Custom && textbook) {
    // Preserve custom 3D animation sync hooks for Ch01 while enriching Step 1 with full objectives & syntax cards
    return ch01Custom.map((step, idx) => {
      if (idx === 0) {
        return {
          ...step,
          objectives: textbook.objectives,
          syntaxCards: textbook.syntaxCards,
          mentorTip: chapterGuide
            ? `本章心智模型：${chapterGuide.keyMentalModel}`
            : undefined,
        };
      }
      return step;
    });
  }
  return buildProgressiveGuidedSteps(episode, chapter, textbook, chapterGuide, quiz);
}
