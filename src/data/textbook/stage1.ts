import type { TextbookLesson } from '../../types';

export const TEXTBOOK_STAGE1: Record<number, TextbookLesson> = {
  1: {
    episodeId: 1,
    summaryOneLiner:
      '认识 Python 最常用的 4 种基础数据类型（str、int、float、bool）与复数（complex），学会用 print() 输出、type() 查类型，以及编写 # 单行注释与 """...""" 多行说明。',
    cityConnection:
      '漫游第 1 站「面包店」：商店要让电脑看懂货架，第一步是把品名、数量、重量和售罄状态分别存成对应的 Python 数据类型。',
    objectives: [
      '分清字符串（str）、整数（int）、浮点数（float）、布尔值（bool）及复数（complex）的写法与用途',
      '使用 print() 打印结果，使用 type() 检查任意值的数据类型',
      '掌握 .py 脚本运行方式，以及用 # 写单行注释与 """...""" 写多行注释/文档说明',
    ],
    syntaxCards: [
      { syntax: 'print(值)', meaning: '把括号里的内容输出到控制台屏幕' },
      { syntax: 'type(值)', meaning: "返回该值的数据类型（如 <class 'int'>）" },
      { syntax: '# 注释文字', meaning: '单行注释，写给人看的说明，Python 运行时自动跳过' },
      { syntax: '"""多行说明"""', meaning: '三引号多行字符串，常用于多行注释或文件/函数文档说明' },
    ],
    sections: [
      {
        heading: '1. 四种核心基础类型与复数认知',
        paragraphs: [
          '在 Python 中，每一个**值（Value）**都有明确的**数据类型（Data Type）**。类型决定了 Python 允许你对这个值做什么操作（例如数字可以加减，文字可以拼接）。',
          '除日常高频使用的 4 种类型外，Python 还内置了科学计算常用的**复数类型 `complex`**（虚部用 `j` 表示，如 `1 + 2j`），先建立认知即可。',
        ],
        table: {
          headers: ['类型名', '中文名', '书写方式', '示例'],
          rows: [
            ['`str`', '字符串', '用英文单引号或双引号包住', '`"菠萝包"`、`\'A01\'`'],
            ['`int`', '整数', '不带小数点的正负整数或 0', '`6`、`-3`、`0`'],
            ['`float`', '浮点数', '带小数点的数字', '`80.5`、`12.0`'],
            ['`bool`', '布尔值', '只有 `True`（真）和 `False`（假），首字母大写', '`False`（未售罄）'],
            ['`complex`', '复数（了解）', '实部 + 虚部 `j`（科学计算/信号处理常用）', '`1 + 2j`'],
          ],
        },
      },
      {
        heading: '2. 用 print() 输出、type() 查类型与编写注释',
        paragraphs: [
          '写好的代码会保存为 `.py` 文件（如 `inventory.py`），在终端执行 `python3 inventory.py` 即可从上往下逐行运行。',
          '把 `type(...)` 放进 `print(...)` 里面时，Python 会**先算内层的 `type()`，再由外层的 `print()` 显示结果**。需要写单行说明时用 `#`；若要在文件开头写多行说明，常用三引号 `"""..."""`（它本质上是一个未赋值的多行字符串字面量，运行时不会产生输出）。',
        ],
        code: {
          caption: '输出商品信息、查看基础类型并规范添加注释',
          code: `"""
面包店货架商品卡
记录菠萝包的品名、库存、克重与售罄状态
"""
# 单行注释：记录菠萝包的基础信息
print("菠萝包")
print(6)

# 用 type() 查看基础数据类型
print(type("菠萝包"))  # str
print(type(6))         # int
print(type(80.5))      # float
print(type(False))     # bool
print(type(1 + 2j))    # complex`,
          output: `菠萝包
6
<class 'str'>
<class 'int'>
<class 'float'>
<class 'bool'>
<class 'complex'>`,
        },
      },
    ],
    mistakes: [
      {
        title: '给数字加上引号，误把数字写成了字符串',
        wrongCode: 'print(type("6"))   # 输出 str，无法直接做数学运算',
        rightCode: 'print(type(6))     # 输出 int，可以参与加减乘除',
        reason: '只要套上英文引号，Python 一律视为字符串 str；不加引号才是整数 int。',
      },
      {
        title: '布尔值首字母小写或用了中文引号',
        wrongCode: 'print(false)       # NameError: name \'false\' is not defined\nprint(“菠萝包”)    # SyntaxError: 中文引号非法',
        rightCode: 'print(False)\nprint("菠萝包")',
        reason: 'Python 严格区分大小写，布尔值只能写 True / False；字符串必须使用英文引号 "" 或 \'\'。',
      },
    ],
    exercises: [
      {
        id: 'ex-001-1',
        title: '练习 1：给新品「牛角包」建一份基础数据卡',
        goal: '在右侧代码台打印牛角包的品名（str）、单价 12.5（float）、库存 8（int）、是否打折 True（bool），并用 type() 验证这 4 个值的类型。',
        starterCode: `# 在下面补全 4 行 print(type(...))
print("牛角包")
print(12.5)
print(8)
print(True)
`,
        solutionCode: `# 牛角包基础数据卡
print("牛角包")
print(type("牛角包"))
print(type(12.5))
print(type(8))
print(type(True))`,
        expectedOutput: `牛角包
<class 'str'>
<class 'float'>
<class 'int'>
<class 'bool'>`,
      },
    ],
    takeaway: '值决定内容，数据类型决定操作规则；str 记文本、int 记整数、float 记小数、bool 记真假，# 写单行注释、"""...""" 写多行说明。',
  },

  2: {
    episodeId: 2,
    summaryOneLiner:
      '理解变量与赋值（=）的本质——让名字指向具体的值，掌握命名 4 条硬规则、keyword.kwlist、单行多变量赋值与常用内置函数速览。',
    cityConnection:
      '在面包店交班时，只写 10 和 6 会分不清单价和库存；在右侧 3D 场景里，绿色方块代表变量名，橙色方块代表值，光束就是赋值建立的指向关系。',
    objectives: [
      '理解赋值语句「先计算等号右边，再让左边变量名指向结果」及单行多变量赋值 a, b = 10, 6',
      '记住变量命名的 4 条语法硬规则，会用 keyword.kwlist 查看 Python 保留关键字',
      '熟悉 len()、abs()、round()、min()、max()、sum() 等高频内置函数，避免把变量名与它们冲突',
    ],
    syntaxCards: [
      { syntax: '变量名 = 值', meaning: '赋值语句：让左边的变量名指向右边的值（不是数学上的“等于”）' },
      { syntax: 'a, b = 10, 6', meaning: '单行多变量赋值（解包赋值）：一次按顺序绑定多个变量' },
      { syntax: 'unit_price = 10', meaning: 'PEP 8 推荐命名风格（snake_case）：全小写加下划线' },
      { syntax: 'keyword.kwlist', meaning: '导入 keyword 模块后可查看当前版本全部保留关键字列表' },
    ],
    sections: [
      {
        heading: '1. 变量、赋值与单行多变量赋值',
        paragraphs: [
          '在 Python 中，**变量（Variable）**是用来指代某个值的名字，**赋值（Assignment）**通过单个等号 `=` 完成。',
          '执行 `price = 10` 时，Python 先看等号右边得到整数 `10`，再让左边的名字 `price` 指向它。需要同时初始化几个关联变量时，还可以写成单行多变量赋值 `price, stock = 8, 6`。',
        ],
        code: {
          caption: '对比写死数字、变量赋值与单行多变量赋值',
          code: `price, stock = 8, 6   # 单行同时给 price 和 stock 赋值

print(10 * 6)         # 写死数字：降价后仍输出 60
print(price * stock)  # 使用变量：自动读到 8 * 6 = 48`,
          output: `60
48`,
        },
      },
      {
        heading: '2. 变量命名的 4 条硬规则与 keyword.kwlist',
        paragraphs: [
          'Python 对变量名有严格的语法要求，违反任意一条都会直接触发 `SyntaxError`。如果不确定某个英文词是不是保留关键字，可以 `import keyword` 后查看 `keyword.kwlist`。',
        ],
        table: {
          headers: ['规则', '✅ 合法示例', '❌ 非法示例', '说明'],
          rows: [
            ['仅限字母、数字、下划线', '`unit_price`、`item_2`', '`unit-price`、`my price`', '不能含空格、减号或标点'],
            ['不能以数字开头', '`box1`、`_temp`', '`1price`、`2nd_item`', '首字符必须是字母或下划线'],
            ['严格区分大小写', '`price` ≠ `Price`', '定义 `price` 却打印 `Price`', '大小写不同会被当成两个变量'],
            ['不能用 Python 关键字', '`class_name`、`for_sale`', '`if = 1`、`for = 6`、`class = 2`', '可用 `keyword.kwlist` 查看全部 35 个关键字'],
          ],
        },
      },
      {
        heading: '3. 高频内置函数速览（起变量名也要避开它们）',
        paragraphs: [
          '除了 `print()` 和 `type()`，Python 还自带一批开箱即用的**内置函数（Built-in Functions）**。命名变量时**不要用 `sum`、`min`、`max`、`len` 等内置函数名**，否则会遮蔽原函数导致后续报错。',
        ],
        table: {
          headers: ['内置函数', '作用', '示例与结果'],
          rows: [
            ['`len(x)`', '返回文本或容器的长度', '`len("菠萝包")` → `3`'],
            ['`abs(x)`', '返回绝对值', '`abs(-15)` → `15`'],
            ['`round(x, n)`', '按指定小数位四舍五入', '`round(12.567, 1)` → `12.6`'],
            ['`min(...)` / `max(...)`', '求最小值 / 最大值', '`min(10, 8, 12)` → `8`；`max(10, 8, 12)` → `12`'],
            ['`sum(iterable)`', '对数字序列求和', '`sum([10, 8, 12])` → `30`'],
          ],
        },
        code: {
          caption: '体验常用内置函数与查看关键字数量',
          code: `import keyword

print("关键字总数:", len(keyword.kwlist))
print("品名长度:", len("菠萝包"))
print("差价绝对值:", abs(8 - 10))
print("最高价:", max(8, 10, 12.5))
print("三日销量和:", sum([6, 8, 10]))`,
          output: `关键字总数: 35
品名长度: 3
差价绝对值: 2
最高价: 12.5
三日销量和: 24`,
        },
      },
    ],
    mistakes: [
      {
        title: '变量名以数字开头或包含空格',
        wrongCode: '1price = 10      # SyntaxError\nunit price = 10  # SyntaxError',
        rightCode: 'price_1 = 10\nunit_price = 10',
        reason: '标识符不能以数字开头，也不能包含空格；多个英文词之间请用下划线 `_` 连接。',
      },
      {
        title: '拼写大小写不一致或用内置函数名当变量名',
        wrongCode: 'price = 10\nprint(Price)   # NameError\nsum = 100      # 覆盖了内置函数 sum()！',
        rightCode: 'price = 10\nprint(price)\ntotal_sum = 100',
        reason: 'Python 严格区分大小写；且不要把 `sum`/`min`/`max`/`len`/`type` 当变量名，以免覆盖内置函数。',
      },
    ],
    exercises: [
      {
        id: 'ex-002-1',
        title: '练习 1：用规范变量名计算面包店降价后的总货值',
        goal: '定义 `unit_price = 8`、`stock = 6`，打印两者的乘积；再试着把 `unit_price` 改成 `12` 点击「运行驱动 3D」，观察 3D 场景中的变量方块与光束变化。',
        starterCode: `# 请修改单价并运行，观察 3D 场景实时变化
unit_price = 8
stock = 6
print(unit_price * stock)`,
        solutionCode: `unit_price = 12
stock = 6
print(unit_price * stock)`,
        expectedOutput: `72`,
      },
    ],
    takeaway: '变量是指向值的名字；赋值先算右边再绑定左边（支持 a, b = 10, 6）；命名避开关键字和内置函数名。',
  },

  3: {
    episodeId: 3,
    summaryOneLiner:
      '分清「表达式求值」和「重新赋值」的区别，掌握 stock = stock - 2 的三步执行模型，以及完整的复合赋值运算符（+= -= *= /= //= %= **=）。',
    cityConnection:
      '面包店卖出 2 个菠萝包后，只算 stock - 2 就像只在计算器上按出了 4 却没改账本；在 3D 场景里运行重新赋值，绿色光束才会真正从 6 甩向 4！',
    objectives: [
      '区分「仅计算表达式（不改变量）」与「重新赋值（更新变量指向）」',
      '理解 x = x - 2 的三步顺序：读旧值 → 算新值 → 写回原变量名',
      '掌握全部 7 种算术复合赋值运算符（+=、-=、*=、/=、//=、%=、**=）',
    ],
    syntaxCards: [
      { syntax: 'stock - 2', meaning: '表达式：算出结果 4，但不会修改 stock 原来的值' },
      { syntax: 'stock = stock - 2', meaning: '重新赋值：读旧值 6 减 2 得 4，再让 stock 改指向 4' },
      { syntax: 'stock -= 2', meaning: '复合赋值简写：与 stock = stock - 2 完全等价' },
    ],
    sections: [
      {
        heading: '1. 表达式 vs 重新赋值',
        paragraphs: [
          '像 `stock - 2` 这样能算出一个结果的式子叫**表达式（Expression）**。只写表达式或把它放进 `print()` 里，只会临时算出结果，**原变量依然指向旧值**。',
          '要真正更新变量，必须把新结果重新赋给原变量名：',
        ],
        code: {
          caption: '对比不赋值与重新赋值',
          code: `# 情况 A：只计算，不写回
stock = 6
print(stock - 2)  # 临时算出 4
print(stock)      # stock 依然是 6！

# 情况 B：重新赋值，真正更新
stock = stock - 2 # 先算右边 6-2=4，再让 stock 指向 4
print(stock)      # 现在 stock 变成 4`,
          output: `4
6
4`,
        },
      },
      {
        heading: '2. 完整复合赋值运算符速查表',
        paragraphs: [
          '「读取旧值 → 运算 → 写回自己」在编程里极常见，Python 为 7 种算术运算都提供了**复合赋值运算符**：',
        ],
        table: {
          headers: ['简写写法', '等价完整写法', '示例（初始 x = 10）', '常见场景'],
          rows: [
            ['`x += 3`', '`x = x + 3`', '`13`', '进货补库、计数器累加'],
            ['`x -= 2`', '`x = x - 2`', '`8`', '卖出库存、扣减余额'],
            ['`x *= 2`', '`x = x * 2`', '`20`', '金额翻倍、按倍率缩放'],
            ['`x /= 4`', '`x = x / 4`', '`2.5`（恒为 float）', '按份均分'],
            ['`x //= 3`', '`x = x // 3`', '`3`', '原地整除取商'],
            ['`x %= 3`', '`x = x % 3`', '`1`', '原地取余（循环计数/找零头）'],
            ['`x **= 2`', '`x = x ** 2`', '`100`', '原地乘方（平方/复利）'],
          ],
        },
      },
    ],
    mistakes: [
      {
        title: '以为 print(stock - 2) 已经修改了 stock',
        wrongCode: 'stock = 6\nprint(stock - 2)\nprint(stock)  # 输出 6，库存未变！',
        rightCode: 'stock = 6\nstock -= 2\nprint(stock)  # 输出 4，库存已更新',
        reason: 'print() 只负责显示表达式的计算结果，不会修改变量本身的绑定。',
      },
      {
        title: '把复合赋值写反成 =- 或 =+',
        wrongCode: 'stock = 6\nstock =- 2    # 等价于 stock = -2，把库存改成了 -2！',
        rightCode: 'stock = 6\nstock -= 2    # 正确：库存减 2，得到 4',
        reason: '复合赋值运算符的算术符号必须在等号左边（`-=`）；写成 `=-` 会被解析成“赋值为负数”。',
      },
    ],
    exercises: [
      {
        id: 'ex-003-1',
        title: '练习 1：用复合赋值模拟连续买卖，驱动 3D 托盘',
        goal: '开张 `stock = 6`，先用 `-=` 卖出 4 个，再用 `+=` 补货 1 个，最后打印 `stock`。点击「运行驱动 3D」，确认 3D 盘子里正好剩下 3 个菠萝包！',
        starterCode: `stock = 6
# 1. 用 -= 卖出 4 个
# 2. 用 += 补货 1 个
print(stock)`,
        solutionCode: `stock = 6
stock -= 4
stock += 1
print(stock)`,
        expectedOutput: `3`,
      },
    ],
    takeaway: '更新变量记住三步：先读等号右边旧值，再算出新结果，最后把原名字改指向新值；熟练使用 += -= *= /= //= %= **=。',
  },

  4: {
    episodeId: 4,
    summaryOneLiner:
      '掌握 Python 的「即时求值（Eager Evaluation）」机制：算式在执行那一刻立即取值算出结果，后续修改原变量不会自动改变之前保存的结果。',
    cityConnection:
      '面包店今天从 10 元降到 8 元，昨天打出的 60 元小票不会跟着变——学会分开命名「历史快照」和「最新报价」。',
    objectives: [
      '理解赋值语句在执行当下立即求值，而不是保存一条会自动联动的 Excel 公式',
      '学会用逐行状态表追踪多个变量在不同行时的值',
      '养成用不同变量名区分「历史记录」与「最新计算结果」的工程习惯',
    ],
    syntaxCards: [
      { syntax: 'paid_total = price * count', meaning: '立即读取当时的 price 和 count 算出整数，绑定到 paid_total' },
      { syntax: 'new_quote = price * count', meaning: '改价后重新执行乘法，用新名字保存新报价，避免覆盖旧账' },
    ],
    sections: [
      {
        heading: '1. 即时求值：变量存的是结果，不是“活公式”',
        paragraphs: [
          '很多人初学编程时会把 `total = price * count` 误解成电子表格里的动态公式。但在 Python 中，第 3 行执行完毕的那一刻，就已经算出整数 `60` 并交给了 `total`。',
          '第 4 行把 `price` 改成 `8` 时，只改变了 `price` 的指向，**`total` 不会回头重算**。',
        ],
        table: {
          headers: ['执行行', '代码', '`price`', '`count`', '`total`', '说明'],
          rows: [
            ['第 1–2 行', '`price = 10; count = 6`', '`10`', '`6`', '—', '建立昨日单价与数量'],
            ['第 3 行', '`total = price * count`', '`10`', '`6`', '`60`', '立刻算出 60 并固定'],
            ['第 4 行', '`price = 8`', '`8`', '`6`', '`60`', '仅改 price，total 不变'],
            ['第 5–6 行', '`print(total); print(price * count)`', '`8`', '`6`', '`60`', '依次输出 60 和 48'],
          ],
        },
      },
      {
        heading: '2. 用不同变量名分开保存“历史快照”与“最新报价”',
        paragraphs: [
          '在实际业务中，既要保留已经成交的账单金额，又要按最新价格给出新报价。最清晰的做法是**给两个不同时间点的结果分别起语义明确的变量名**，避免互相覆盖。',
        ],
        code: {
          caption: '分开保存「昨日实收」与「今日新报价」',
          code: `price = 10
count = 6
paid_total = price * count  # 锁定昨日成交 60 元

price = 8                   # 今日降价
new_quote = price * count   # 按新价重新计算 48 元

print("昨日实收:", paid_total)
print("今日报价:", new_quote)`,
          output: `昨日实收: 60
今日报价: 48`,
        },
      },
    ],
    mistakes: [
      {
        title: '复用同一个变量名覆盖了历史记录',
        wrongCode: 'total = price * count   # 60\nprice = 8\ntotal = price * count   # 覆盖成 48，昨日 60 元丢失！',
        rightCode: 'paid_total = price * count\nprice = 8\nnew_quote = price * count',
        reason: '对已有变量重新赋值会替换旧指向；需要同时保留历史值和最新值时，必须分开命名。',
      },
    ],
    exercises: [
      {
        id: 'ex-004-1',
        title: '练习 1：同时保存原价订单与会员 8 折报价',
        goal: '已知 `price = 10`、`count = 5`，先把原价总金额存到 `origin_total`，再把 `price` 改为 `8` 并把新总价存到 `member_total`，最后依次打印两者。',
        starterCode: `price = 10
count = 5
# 1. 保存原价总金额到 origin_total
# 2. 修改 price 为 8，并计算 member_total
`,
        solutionCode: `price = 10
count = 5
origin_total = price * count
price = 8
member_total = price * count
print(origin_total)
print(member_total)`,
        expectedOutput: `50
40`,
      },
    ],
    takeaway: 'Python 赋值是即时求值：算式在执行那一刻读取当前值并保存结果；历史快照与最新计算必须分开命名。',
  },

  5: {
    episodeId: 5,
    summaryOneLiner:
      '掌握程序验收与调试的核心思维——用「反例测试法」发现表面输出正确、但内部语义写反的隐蔽 Bug（尤其是验收 AI 生成的代码）。',
    cityConnection:
      '3D 面包店出现两座都能算出 60 元的 AI 柜台：用一笔单变量变化的交易（卖出 2 个或 6 个），立刻让写反 price 和 stock 的假正确柜台现形！',
    objectives: [
      '理解「单次输出正确 ≠ 程序逻辑正确」（如 6 * 10 与 10 * 6 巧合相等）',
      '掌握验收代码的 3 步标准法：写现实预期 → 设计单变量反例 → 运行核对',
      '学会同时打印关键中间状态（剩余库存 + 剩余货值），让错误更早暴露',
    ],
    syntaxCards: [
      { syntax: 'stock = stock - sold', meaning: '用变量 sold 独立表达售出量，方便代入不同反例测试' },
      { syntax: 'print(stock, price * stock)', meaning: '同时打印多个状态值，避免单一总价掩盖内部错位' },
    ],
    sections: [
      {
        heading: '1. 为什么初始输出 60 元分不出对错？',
        paragraphs: [
          '面包店真实情况是**单价 10 元、库存 6 个**。如果一份程序把两个初值写反成 `price = 6`、`stock = 10`，开张时计算 `price * stock` 照样输出 `60`——因为乘法满足交换律，单测初始总价根本抓不住这个错。',
        ],
        table: {
          headers: ['测试交易（sold）', '现实预期', '甲（写反：price=6, stock=10）', '乙（正确：price=10, stock=6）'],
          rows: [
            ['`sold = 0`（初始）', '`60 元`', '`60 元`（蒙混过关）', '`60 元`'],
            ['`sold = 2`（反例 1）', '`40 元`', '`48 元` ❌ 暴露错误', '`40 元` ✅'],
            ['`sold = 6`（反例 2）', '`0 元`', '`24 元` ❌ 空盘还有钱', '`0 元` ✅'],
          ],
        },
      },
      {
        heading: '2. 验收代码（含 AI 代码）的三步规范',
        bullets: [
          '**第 1 步：先写现实预期** — 在运行代码前，先自己算出正确结果（卖 2 个剩 4 个，值 40 元）。',
          '**第 2 步：构造分化反例** — 挑一个**只改变其中一个量**的输入（如只改 `sold`，不动 `price`），迫使不同实现算出不同答案。',
          '**第 3 步：亮出关键状态** — 不仅打印最终总价，也打印剩余 `stock`，一眼核对账物是否一致。',
        ],
        code: {
          caption: '可验收的规范库存脚本（把 sold 改成 2 或 6 试试）',
          code: `price = 10
stock = 6
sold = 2

stock = stock - sold
print("剩余库存:", stock)
print("剩余货值:", price * stock)`,
          output: `剩余库存: 4
剩余货值: 40`,
        },
      },
    ],
    mistakes: [
      {
        title: '只跑一组“刚好巧合”的输入就宣布代码正确',
        wrongCode: '# 只验证开张总价 == 60 就上线\nprice = 6; stock = 10; print(price * stock)  # 60',
        rightCode: '# 必须补测单变量变化（如 sold = 2）与边界值（sold = 6）\nprice = 10; stock = 6; sold = 6; stock -= sold; print(stock, price * stock)',
        reason: '有限样例通过不能证明程序在所有场景下正确，尤其是边界值（卖光为 0）和单变量扰动最能暴露逻辑错位。',
      },
    ],
    exercises: [
      {
        id: 'ex-005-1',
        title: '练习 1：在 3D 双柜台构造「全部卖光」反例',
        goal: '把下方代码里的 `sold` 改成 `6` 并点击「运行驱动 3D」，亲眼对比 3D 舞台上真实盘子（0 元）、甲柜台（24 元 ❌）和乙柜台（0 元 ✅）的差异！',
        starterCode: `price = 10
stock = 6
sold = 0  # 把这里改成 2 或 6，再点击「运行驱动 3D」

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
      },
    ],
    takeaway: '结果对了不代表逻辑对了；验收程序（尤其是 AI 代码）要做到：先写预期、再造单变量反例、最后核对状态。',
  },

  6: {
    episodeId: 6,
    summaryOneLiner:
      '理解同一个运算符（+ 和 *）在数字与字符串上的不同含义：数字 + 做加法、字符串 + 做拼接，字符串 * 整数做重复，且不同类型不能直接混加。',
    cityConnection:
      '漫游第 2 站「智能便利店」：收银台既要把面包 10 元和牛奶 6 元加出 16 元，又要把窗口号 "10" 和单号 "6" 拼成取餐号 "10-6"，还要用 "- " * 5 打印小票分隔线。',
    objectives: [
      '分清 int/float 上的 +（算术加法）与 str 上的 +（字符串首尾拼接）',
      '掌握字符串重复运算 str * int（如 "-" * 10），用于快速生成分隔线或缩进',
      '理解 Python 是强类型语言：int 与 str 不能直接用 + 相加，会触发 TypeError',
    ],
    syntaxCards: [
      { syntax: '10 + 6', meaning: '数字相加：算术求和，结果为整数 16' },
      { syntax: '"10" + "-" + "6"', meaning: '字符串拼接：首尾相连，结果为 "10-6"' },
      { syntax: '"- " * 5', meaning: '字符串重复：把字符串重复拼接 5 次，结果为 "- - - - - "' },
    ],
    sections: [
      {
        heading: '1. 运算符的行为由两边值的类型决定',
        paragraphs: [
          '在 Python 中，同一个运算符面对不同类型的数据会执行完全不同的动作（称为**运算符重载**）。',
          '当 `+` 两边都是数字时执行**数学加法**；当 `+` 两边都是字符串时执行**文本拼接**；而 `*` 一边是字符串、另一边是整数时执行**文本重复**。',
        ],
        table: {
          headers: ['表达式', '两边类型', '运算含义', '结果'],
          rows: [
            ['`10 + 6`', '`int + int`', '算术加法', '`16`'],
            ['`"10" + "6"`', '`str + str`', '字符串拼接', '`"106"`'],
            ['`"10" + "-" + "6"`', '`str + str + str`', '带分隔符拼接', '`"10-6"`'],
            ['`"- " * 5`', '`str * int`', '字符串重复 5 次', '`"- - - - - "`'],
            ['`10 + "6"`', '`int + str`', '类型不兼容，禁止隐式转换', '`TypeError` ❌'],
          ],
        },
      },
      {
        heading: '2. 收银台实战：算总价、拼取餐号与画分隔线',
        paragraphs: [
          '在智能便利店收银脚本里，金额必须保持数字类型以便求和；取餐窗口号和订单号则用字符串拼接，中间插入 `"-"` 避免 `"10"` 和 `"6"` 粘成 `"106"` 造成歧义。',
        ],
        code: {
          caption: '区分金额加法、编号拼接与分隔线重复',
          code: `bread = 10
milk = 6
window = "10"
order = "6"

print("总价:", bread + milk)
print("取餐号:", window + "-" + order)
print("-" * 12)`,
          output: `总价: 16
取餐号: 10-6
------------`,
        },
      },
    ],
    mistakes: [
      {
        title: '把整数和字符串直接用 + 相加',
        wrongCode: 'total = 16\nprint("总价:" + total)  # TypeError: can only concatenate str (not "int") to str',
        rightCode: 'total = 16\nprint("总价:", total)   # 用逗号分隔，或 str(total) 转换后再拼接',
        reason: 'Python 不会偷偷把数字变成字符串去拼接，必须保持 + 两边同类型，或用 print() 的逗号传参/格式化输出。',
      },
      {
        title: '漏掉分隔符导致取餐号产生歧义',
        wrongCode: 'print("10" + "6")   # 输出 106，分不清是 10 号窗 6 单还是 1 号窗 06 单',
        rightCode: 'print("10" + "-" + "6")  # 输出 10-6，清晰无歧义',
        reason: '拼接多段编号时，显式加上 "-" 或 ":" 等分隔符能避免视觉混淆。',
      },
    ],
    exercises: [
      {
        id: 'ex-006-1',
        title: '练习 1：打印便利店小票头与总价',
        goal: '定义 `window = "03"`、`order = "18"`、`bread = 12`、`milk = 8`，依次打印由 `"="` 重复 10 次构成的分隔线、拼接后的取餐号 `"03-18"`，以及面包与牛奶的总价 `20`。',
        starterCode: `window = "03"
order = "18"
bread = 12
milk = 8

# 1. 打印 "=" 重复 10 次
# 2. 打印拼接后的取餐号 03-18
# 3. 打印总价
`,
        solutionCode: `window = "03"
order = "18"
bread = 12
milk = 8

print("=" * 10)
print(window + "-" + order)
print(bread + milk)`,
        expectedOutput: `==========
03-18
20`,
      },
    ],
    takeaway: '运算符做什么取决于值的类型：数字 + 求和、字符串 + 拼接、字符串 * 整数做重复，数字与字符串不能直接用 + 混加。',
  },

  7: {
    episodeId: 7,
    summaryOneLiner:
      '理解 Python 的动态类型特性，学会用 type() 与 isinstance() 检查类型、规避 TypeError，并初步认识身份运算符 is 与成员运算符 in。',
    cityConnection:
      '便利店排队系统把同一个变量 ticket 先指向整数 3，取餐后又改指向文字 "已取餐"——一旦再做减法就会当场报 TypeError；把排队号和状态拆成两个变量才稳妥。',
    objectives: [
      '理解动态类型：变量本身没有固定类型，决定能做什么操作的是它此刻指向的值',
      '会用 type() 查看精确类型、用 isinstance(x, 类型) 判断对象是否属于某类型',
      '初步对比身份运算符 is / is not（判断是否为同一对象，常用于 None）与成员运算符 in / not in',
    ],
    syntaxCards: [
      { syntax: 'type(x)', meaning: '返回变量 x 此刻所指向值的精确类型' },
      { syntax: 'isinstance(x, (int, float))', meaning: '判断 x 是否是指定类型（或元组中任一类型），返回 bool' },
      { syntax: 'x is None / x is not None', meaning: '身份运算符：判断是否指向同一个对象（检查 None 的标准写法）' },
      { syntax: '"茶" in "柠檬茶"', meaning: '成员运算符：判断子串或元素是否包含在右侧序列中，返回 True/False' },
    ],
    sections: [
      {
        heading: '1. 动态类型、type() 与 isinstance()',
        paragraphs: [
          'Python 是**动态类型（Dynamic Typing）**语言：同一个变量名可以先指向整数 `3`，下一行改指向字符串 `"已取餐"`。但值本身的类型依然严格——一旦 `ticket` 指向字符串，再执行 `ticket - 1` 就会触发 `TypeError`。',
          '工程上检查类型时，除了 `type(x)`，更常用 **`isinstance(x, 类型)`**，因为它支持一次检查多种类型（例如 `isinstance(price, (int, float))` 判断是否为数字）。',
        ],
        code: {
          caption: '拆开排队号与状态，并用 type() / isinstance() 检查',
          code: `ticket_no = 3
status = "已取餐"

print(type(ticket_no))
print(isinstance(ticket_no, int))
print(isinstance(ticket_no, (int, float)))
print(ticket_no - 1)
print(status)`,
          output: `<class 'int'>
True
True
2
已取餐`,
        },
      },
      {
        heading: '2. 身份运算符 is 与成员运算符 in 速览',
        paragraphs: [
          '在排查变量状态或检查文本时，还会频繁遇到两个非常好读的英文运算符：`is`（身份判断）和 `in`（成员判断）。',
        ],
        table: {
          headers: ['运算符', '含义', '典型示例', '结果'],
          rows: [
            ['`is`', '两边是否指向**同一个内存对象**（常用来测 `None`）', '`coupon = None; coupon is None`', '`True`'],
            ['`is not`', '两边是否不是同一对象', '`status is not None`', '`True`'],
            ['`in`', '左边是否包含在右边（字符串/列表等）中', '`"取餐" in "已取餐"`', '`True`'],
            ['`not in`', '左边是否不包含在右边中', '`"外卖" not in "已取餐"`', '`True`'],
          ],
        },
        code: {
          caption: '用 is 检查空值、用 in 检查商品关键词',
          code: `coupon = None
item = "冰美式咖啡"

print(coupon is None)
print("咖啡" in item)
print("奶茶" not in item)`,
          output: `True
True
True`,
        },
      },
    ],
    mistakes: [
      {
        title: '用同一个变量混存数字编号和文字状态',
        wrongCode: 'ticket = 3\nticket = "已取餐"\nprint(ticket - 1)  # TypeError: unsupported operand type(s) for -: \'str\' and \'int\'',
        rightCode: 'ticket_no = 3\nstatus = "已取餐"\nprint(ticket_no - 1)\nprint(status)',
        reason: '一个变量应保持单一语义和稳定类型，不要把“排队号（int）”和“取餐状态（str）”塞进同一个名字。',
      },
      {
        title: '把 is 当成 == 来比较普通数字或字符串内容',
        wrongCode: '# 判断数值或文本内容相等应使用 ==，不要依赖 is',
        rightCode: 'coupon is None   # is 专门用于判断 None 等单例对象\nstatus == "已取餐"  # 比较值是否相等用 ==',
        reason: '`==` 比较值是否相等，`is` 比较是否是同一个对象；日常判断相等用 `==`，判断 `None` 才用 `is None`。',
      },
    ],
    exercises: [
      {
        id: 'ex-007-1',
        title: '练习 1：用 isinstance() 与 in 验证订单信息',
        goal: '定义 `ticket_no = 5`、`item = "鲜奶吐司"`、`note = None`，依次打印：`isinstance(ticket_no, int)`、`"吐司" in item`、`note is None`。',
        starterCode: `ticket_no = 5
item = "鲜奶吐司"
note = None

# 依次打印 3 个布尔判断结果
`,
        solutionCode: `ticket_no = 5
item = "鲜奶吐司"
note = None

print(isinstance(ticket_no, int))
print("吐司" in item)
print(note is None)`,
        expectedOutput: `True
True
True`,
      },
    ],
    takeaway: '决定变量能做什么的是它此刻指向的值的类型；用 type()/isinstance() 查类型，用 is None 判空，用 in 查包含。',
  },

  8: {
    episodeId: 8,
    summaryOneLiner:
      '系统掌握 Python 全部 7 种算术运算符（+ - * / // % **），牢记真除 / 恒返回 float，学会用整除 //、取余 % 与还原验算处理分组问题。',
    cityConnection:
      '便利店把 17 个面包按每袋 5 个打包：用 / 会算出 3.4 袋（现实里不能撕开半个袋子），用 // 得到 3 个整袋、用 % 得到 2 个散装，再用 3 * 5 + 2 == 17 验算！',
    objectives: [
      '掌握全部 7 种算术运算符：+、-、*、/、//、%、**',
      '记住 Python 3 中真除 / 即使整除也恒返回 float（如 20 / 5 == 4.0）',
      '熟练用 // 算整组数、% 算余数，并用「商 × 除数 + 余数 = 原总数」还原验算',
    ],
    syntaxCards: [
      { syntax: 'a / b', meaning: '真除法（True Division）：在 Python 3 中永远返回 float' },
      { syntax: 'a // b', meaning: '整除（Floor Division）：向下取整，算出完整组数（商）' },
      { syntax: 'a % b', meaning: '取余（Modulo）：算出分组后剩下的零头（余数）' },
      { syntax: 'a ** b', meaning: '乘方（Exponentiation）：计算 a 的 b 次方（如 2 ** 3 == 8）' },
    ],
    sections: [
      {
        heading: '1. Python 完整 7 种算术运算符速查表',
        paragraphs: [
          '相比日常四则运算，Python 额外提供了**整除 `//`**、**取余 `%`** 和**乘方 `**`**。特别注意：Python 3 中普通除法 `/` 无论能否除尽，**返回值永远是 `float`**。',
        ],
        table: {
          headers: ['运算符', '名称', '示例', '结果', '说明'],
          rows: [
            ['`+`', '加法', '`10 + 3`', '`13`', '两数相加'],
            ['`-`', '减法', '`10 - 3`', '`7`', '两数相减'],
            ['`*`', '乘法', '`10 * 3`', '`30`', '两数相乘'],
            ['`/`', '真除', '`20 / 5`、`17 / 5`', '`4.0`、`3.4`', '恒返回 `float`'],
            ['`//`', '整除', '`17 // 5`、`20 // 5`', '`3`、`4`', '向下取整（遇负数向更小整数取整）'],
            ['`%`', '取余', '`17 % 5`、`20 % 5`', '`2`、`0`', '余数为 0 表示刚好整除（常用来判奇偶）'],
            ['`**`', '乘方', '`2 ** 3`、`9 ** 0.5`', '`8`、`3.0`', '幂运算，支持小数次方开根号'],
          ],
        },
      },
      {
        heading: '2. 分组计算与还原验算公式',
        paragraphs: [
          '只要遇到“每 N 个装一袋/一箱/一页”的问题，都遵循通用公式：`组数 = 总数 // 每组数`，`余数 = 总数 % 每组数`。算完后用 `组数 * 每组数 + 余数` 检查是否等于原总数，就能确保没有算丢。',
        ],
        code: {
          caption: '17 个面包打包分袋与还原验算',
          code: `total = 17
per_bag = 5

print("真除结果:", total / per_bag)  # 3.4 (float)
bags = total // per_bag
left = total % per_bag
print("整袋数:", bags)
print("散装数:", left)
print("还原验算:", bags * per_bag + left)
print("2 的 5 次方:", 2 ** 5)`,
          output: `真除结果: 3.4
整袋数: 3
散装数: 2
还原验算: 17
2 的 5 次方: 32`,
        },
      },
    ],
    mistakes: [
      {
        title: '误以为 20 / 5 返回整数 4',
        wrongCode: 'bags = 20 / 5\nprint(bags, type(bags))  # 4.0 <class \'float\'>',
        rightCode: 'bags = 20 // 5\nprint(bags, type(bags))  # 4 <class \'int\'>',
        reason: 'Python 3 中 `/` 永远返回浮点数；明确需要整数商时请使用整除 `//`。',
      },
      {
        title: '除数为 0 引发 ZeroDivisionError',
        wrongCode: 'print(10 // 0)  # ZeroDivisionError: integer division or modulo by zero',
        rightCode: 'per_bag = 5\nprint(10 // per_bag)',
        reason: '`/`、`//`、`%` 的右操作数都不能为 0，否则程序立即抛出除零错误。',
      },
    ],
    exercises: [
      {
        id: 'ex-008-1',
        title: '练习 1：把 23 个饭团按每盒 6 个分装并还原验算',
        goal: '已知 `total = 23`、`per_box = 6`，用 `//` 计算整盒数 `boxes`，用 `%` 计算剩余散装数 `left`，再依次打印 `boxes`、`left` 以及还原验算值 `boxes * per_box + left`。',
        starterCode: `total = 23
per_box = 6
# 计算 boxes 和 left，并打印三行结果
`,
        solutionCode: `total = 23
per_box = 6
boxes = total // per_box
left = total % per_box
print(boxes)
print(left)
print(boxes * per_box + left)`,
        expectedOutput: `3
5
23`,
      },
    ],
    takeaway: '真除 / 恒返 float；分组必用 // 算商、% 算余，并用「商 * 每组 + 余 = 总数」验算；乘方用 **。',
  },

  9: {
    episodeId: 9,
    summaryOneLiner:
      '掌握 Python 完整的运算符优先级表，学会用圆括号 () 明确分组顺序，避免“整单立减”和“每件立减”算错账。',
    cityConnection:
      '便利店促销规则写着“满件减 2 元”：不加括号时 price * count - discount 是整单减 2 元，加上括号 (price - discount) * count 才变成每件减 2 元！',
    objectives: [
      '掌握 Python 完整运算符优先级（从括号、乘方、乘除、加减到比较和逻辑运算）',
      '能准确区分 price * count - discount 与 (price - discount) * count 的业务含义',
      '养成「只要有歧义就主动加圆括号 ()」的清晰编码习惯',
    ],
    syntaxCards: [
      { syntax: '(a - b) * c', meaning: '圆括号 () 拥有最高优先级，强制先算括号内部' },
      { syntax: '2 ** 3 * 4', meaning: '乘方 ** 高于乘除，先算 2**3=8，再算 8*4=32' },
      { syntax: '-3 ** 2', meaning: '注意：** 优先级高于一元负号，结果为 -(3**2) = -9！' },
    ],
    sections: [
      {
        heading: '1. Python 完整运算符优先级表（从高到低）',
        paragraphs: [
          '当一条表达式里出现多个运算符时，Python 会按固定优先级从高到低计算；同级运算符通常从左到右结合（**乘方 `**` 例外，是从右到左结合**，如 `2 ** 3 ** 2` 等价于 `2 ** (3 ** 2) = 512`）。',
        ],
        table: {
          headers: ['优先级', '运算符', '名称 / 说明'],
          rows: [
            ['1（最高）', '`(...)`', '圆括号分组（永远最先算）'],
            ['2', '`**`', '乘方（右结合：`2 ** 3 ** 2` 为 `512`）'],
            ['3', '`+x`、`-x`', '正负号（一元运算符）'],
            ['4', '`*`、`/`、`//`、`%`', '乘、真除、整除、取余（同级从左到右）'],
            ['5', '`+`、`-`', '加、减（同级从左到右）'],
            ['6', '`== != > < >= <=`、`is`、`in`', '比较、身份与成员运算符'],
            ['7', '`not`', '逻辑非'],
            ['8', '`and`', '逻辑与'],
            ['9（最低）', '`or`', '逻辑或'],
          ],
        },
      },
      {
        heading: '2. 用括号准确表达店规：整单减 vs 每件减',
        paragraphs: [
          '即使记住了优先级表，在写业务公式时也推荐用括号把意图写明白——括号不仅给 Python 看，更是给读代码的人看。',
        ],
        code: {
          caption: '对比整单减 2 元与每件减 2 元',
          code: `price = 10
count = 5
discount = 2

order_off = price * count - discount    # 先乘后减：整单减 2 元 -> 48
item_off = (price - discount) * count   # 先减后乘：每件减 2 元 -> 40

print("整单减:", order_off)
print("每件减:", item_off)
print("差额:", order_off - item_off)`,
          output: `整单减: 48
每件减: 40
差额: 8`,
        },
      },
    ],
    mistakes: [
      {
        title: '漏加括号导致“每件减”算成“整单减”',
        wrongCode: 'price = 10; count = 3; discount = 2\nprint(price - discount * count)  # 10 - 6 = 4（完全错！）',
        rightCode: 'price = 10; count = 3; discount = 2\nprint((price - discount) * count)  # 8 * 3 = 24',
        reason: '乘法 `*` 优先级高于减法 `-`，不加括号会先算 `discount * count`。',
      },
      {
        title: '误以为 -3 ** 2 等于 9',
        wrongCode: 'print(-3 ** 2)    # 输出 -9，因为 ** 比负号优先级高',
        rightCode: 'print((-3) ** 2)  # 输出 9，给负数加括号后再乘方',
        reason: '乘方 `**` 的优先级高于一元负号 `-`，对负数求幂必须把底数用括号包起来。',
      },
    ],
    exercises: [
      {
        id: 'ex-009-1',
        title: '练习 1：用括号计算“单价减优惠后再乘数量”并对比差额',
        goal: '已知 `price = 12`、`count = 4`、`discount = 3`，计算整单减 `order_off = price * count - discount` 和每件减 `item_off = (price - discount) * count`，依次打印 `order_off`、`item_off` 和两者的差额。',
        starterCode: `price = 12
count = 4
discount = 3
# 计算 order_off、item_off 并打印三行结果
`,
        solutionCode: `price = 12
count = 4
discount = 3
order_off = price * count - discount
item_off = (price - discount) * count
print(order_off)
print(item_off)
print(order_off - item_off)`,
        expectedOutput: `45
36
9`,
      },
    ],
    takeaway: '优先级记住「括号 > 乘方 > 乘除整除取余 > 加减 > 比较 > not > and > or」；复杂业务式子永远用括号写清楚意图。',
  },

  10: {
    episodeId: 10,
    summaryOneLiner:
      '综合运用 //、%、*、+ 编写团购结账程序，并用“有零头（17 个）”“刚好整袋（15 个）”“不足一袋（3 个）”三组边界订单验收代码。',
    cityConnection:
      '便利店上线“每 5 个一袋 40 元、散装 10 元/个”的团购结账单（checkout.py）：用 15 个的整袋边界单，立刻抓出 AI 写错的 (count - 1) // 5 假公式！',
    objectives: [
      '能把现实分段计价规则拆解为「整袋数 = count // per_bag」「散装数 = count % per_bag」',
      '用“有零头、刚好整袋、不足一袋”三类边界订单检验结账公式是否正确',
      '写出变量命名清晰、无硬编码魔法数字的可复用结账脚本 checkout.py',
    ],
    syntaxCards: [
      { syntax: 'bags = count // per_bag', meaning: '算出满袋的整袋数量' },
      { syntax: 'left = count % per_bag', meaning: '算出装不满一袋的散装数量' },
      { syntax: 'total = bags * bag_price + left * unit_price', meaning: '整袋金额与散装金额相加得到总价' },
    ],
    sections: [
      {
        heading: '1. 为什么 17 个通过了，15 个却翻车了？',
        paragraphs: [
          '假设某份 AI 代码误把整袋数写成了 `bags = (count - 1) // 5`。当顾客买 `17` 个时，`(17 - 1) // 5 = 3`，余 `2` 个，总价 `140` 元——居然和正确结果一模一样！',
          '但只要拿**刚好整袋的边界订单 `count = 15`** 一测，错误立刻暴露：',
        ],
        table: {
          headers: ['测试订单', '现实预期', '错误写法 `(count - 1) // 5`', '正确写法 `count // 5` & `count % 5`'],
          rows: [
            ['`count = 17`（有零头）', '3 袋 2 散 = `140` 元', '3 袋 2 散 = `140` 元（蒙混过关）', '3 袋 2 散 = `140` 元 ✅'],
            ['`count = 15`（刚好整袋）', '3 袋 0 散 = `120` 元', '2 袋 5 散 = `130` 元 ❌ 多收 10 元', '3 袋 0 散 = `120` 元 ✅'],
            ['`count = 3`（不足一袋）', '0 袋 3 散 = `30` 元', '0 袋 3 散 = `30` 元', '0 袋 3 散 = `30` 元 ✅'],
          ],
        },
      },
      {
        heading: '2. 交付版团购结账脚本（checkout.py）',
        paragraphs: [
          '把每袋数量 `per_bag`、整袋价 `bag_price`、散装单价 `unit_price` 全部抽成变量，公式只依赖变量名，后续调价只需改顶部配置。',
        ],
        code: {
          caption: 'checkout.py：清晰可复用的团购结账程序',
          code: `count = 17
per_bag = 5
bag_price = 40
unit_price = 10

bags = count // per_bag
left = count % per_bag
total = bags * bag_price + left * unit_price

print("整袋数:", bags)
print("散装数:", left)
print("应付总额:", total)`,
          output: `整袋数: 3
散装数: 2
应付总额: 140`,
        },
      },
    ],
    mistakes: [
      {
        title: '只测普通有零头订单，漏测“刚好整袋”的边界值',
        wrongCode: 'count = 15\nbags = (count - 1) // 5\nleft = count - bags * 5\nprint(bags * 40 + left * 10)  # 输出 130 ❌',
        rightCode: 'count = 15\nbags = count // 5\nleft = count % 5\nprint(bags * 40 + left * 10)  # 输出 120 ✅',
        reason: '涉及分组、整除、满减的逻辑，必须测试“刚好整除（余数为 0）”与“不足一组（商为 0）”这两个关键边界。',
      },
    ],
    exercises: [
      {
        id: 'ex-010-1',
        title: '练习 1：验收「刚好整袋 15 个」的团购结账单',
        goal: '按 `per_bag = 5`、`bag_price = 40`、`unit_price = 10`，设置 `count = 15`，用 `//` 和 `%` 计算 `bags`、`left` 和 `total`，并依次打印这 3 个结果。',
        starterCode: `count = 15
per_bag = 5
bag_price = 40
unit_price = 10

# 计算 bags、left、total 并依次打印
`,
        solutionCode: `count = 15
per_bag = 5
bag_price = 40
unit_price = 10

bags = count // per_bag
left = count % per_bag
total = bags * bag_price + left * unit_price
print(bags)
print(left)
print(total)`,
        expectedOutput: `3
0
120`,
      },
    ],
    takeaway: '团购计价用 // 算整袋、% 算散装；上线前务必用“有零头、刚好整袋、不足一袋”三组边界订单验收。',
  },

  11: {
    episodeId: 11,
    summaryOneLiner:
      '掌握 input() 接收用户输入的工作机制，牢记「input() 返回的值永远是字符串 str」，理解为什么 "2" + "2" 得 "22" 且 "02" 能保留前导零。',
    cityConnection:
      '漫游第 3 站「街角咖啡亭」：自助取餐机用 input() 接收顾客敲下的数字——取餐号 "02" 幸好是字符串才能保住开头的 0，但购买数量 "2" 如果不转换，相加就会变成 "22"！',
    objectives: [
      '掌握 input("提示语") 的基本语法：先显示提示文字，再等待用户输入并返回文本',
      '牢记铁律：无论用户输入数字、字母还是空格，input() 的返回值永远是 str 类型',
      '分清哪些输入应该保留为字符串（如取餐号 "02"、手机号），哪些必须转换后再运算',
    ],
    syntaxCards: [
      { syntax: 'text = input("请输入：")', meaning: '显示提示语并读取一行用户输入，返回值恒为 str' },
      { syntax: 'type(text)', meaning: '验证 input() 返回值始终为 <class \'str\'>' },
    ],
    sections: [
      {
        heading: '1. input() 的铁律：返回值永远是 str',
        paragraphs: [
          '在本地终端运行 `.py` 脚本时，`input("提示语")` 会暂停程序等待键盘输入，用户按回车后，程序把整行内容打包成**字符串 `str`** 返回。',
          '正因为是字符串，输入 `"2"` 时做 `qty + qty` 会执行**字符串拼接**得到 `"22"`；但反过来，输入取餐号 `"02"` 时也正因为是字符串，开头的 `"0"` 才不会被当成数字吃掉！',
        ],
        table: {
          headers: ['用户敲下的内容', '`input()` 返回的实际值', '数据类型', '说明'],
          rows: [
            ['`2`', '`"2"`', '`str`', '不是整数 2，直接相加会拼成 `"22"`'],
            ['`02`', '`"02"`', '`str`', '保留前导零，适合取餐号/编号/邮编'],
            ['`12.5`', '`"12.5"`', '`str`', '不是浮点数，不能直接乘数量'],
            ['直接按回车', '`""`', '`str`', '长度为 0 的空字符串'],
          ],
        },
      },
      {
        heading: '2. 对比终端交互与浏览器模拟输入',
        paragraphs: [
          '在本地 Python 终端里，我们会写 `qty = input("请输入数量：")`。在网页代码台做自动化测试时，常用预设字符串变量（如 `raw_qty = "05"`）来模拟 `input()` 返回的原始文本，效果完全等价。',
        ],
        code: {
          caption: '观察 input() 返回字符串的特性（此处用 raw_ 变量模拟输入）',
          code: `# 本地脚本中写成：qty = input("请输入数量：")
raw_qty = "2"
raw_ticket = "02"

print(raw_qty + raw_qty)   # 字符串拼接 -> 22
print(type(raw_qty))       # <class 'str'>
print(raw_ticket)          # 保留前导零 -> 02
print(type(raw_ticket))    # <class 'str'>`,
          output: `22
<class 'str'>
02
<class 'str'>`,
        },
      },
    ],
    mistakes: [
      {
        title: '直接拿 input() 的结果去做数学加法或比较大小',
        wrongCode: 'qty = input("请输入数量：")  # 假设输入 "2"\nprint(qty + qty)            # 输出 "22" 而不是 4！',
        rightCode: 'qty = int(input("请输入数量："))\nprint(qty + qty)            # 先转成 int，输出 4',
        reason: '`input()` 永远返回 `str`，参与数值运算前必须显式转换类型。',
      },
    ],
    exercises: [
      {
        id: 'ex-011-1',
        title: '练习 1：验证模拟输入的字符串特性',
        goal: '使用预设模拟输入 `raw_ticket = "08"` 和 `raw_qty = "05"`（模拟 `input()` 的返回值），依次打印 `raw_ticket`、`raw_qty + raw_qty` 以及 `type(raw_qty)`。',
        starterCode: `# 用预设字符串模拟 input() 读到的原始文本
raw_ticket = "08"
raw_qty = "05"

# 依次打印 raw_ticket、raw_qty + raw_qty、type(raw_qty)
`,
        solutionCode: `raw_ticket = "08"
raw_qty = "05"

print(raw_ticket)
print(raw_qty + raw_qty)
print(type(raw_qty))`,
        expectedOutput: `08
0505
<class 'str'>`,
      },
    ],
    takeaway: 'input() 读到的永远是字符串 str：取餐号等编号留作 str 保住前导零，参与计算的数量与价格必须先转换。',
  },

  12: {
    episodeId: 12,
    summaryOneLiner:
      '掌握 int()、float()、str()、bool() 四大显式类型转换函数，理解转换时机与 ValueError 边界，以及 Python 的 Truthy / Falsy 真值转换规则。',
    cityConnection:
      '咖啡亭自助机要同时处理三类输入：取餐号 "02" 留作字符串、杯数 "3" 用 int() 转整数、咖啡豆重量 "1.5" 用 float() 转小数，各归其位才不会报错！',
    objectives: [
      '熟练使用 int()、float()、str()、bool() 进行显式类型转换',
      '分清 int() 与 float() 的适用边界（如 int("2.5") 会触发 ValueError）',
      '记住 bool() 转换时的常见 Falsy（假值）清单：0、0.0、""、None、[]、{} 等',
    ],
    syntaxCards: [
      { syntax: 'int("02") / int(3.9)', meaning: '转为整数：字符串去前导零得 2；浮点数直接截断小数得 3' },
      { syntax: 'float("1.5")', meaning: '转为浮点数：支持整数或小数形式的字符串，返回 1.5' },
      { syntax: 'str(20)', meaning: '转为字符串：把数字等值变成文本 "20"，便于拼接' },
      { syntax: 'bool(x)', meaning: '转为布尔值：空值/零值转成 False，其余非空/非零值转成 True' },
    ],
    sections: [
      {
        heading: '1. 四大显式类型转换函数速查表',
        paragraphs: [
          'Python 不会在运算时随意帮你“猜类型”，需要你根据业务含义**显式调用转换函数**：不参与计算的编号保留 `str`，计数用 `int()`，金额/重量用 `float()`。',
        ],
        table: {
          headers: ['函数', '典型成功示例', '结果', '常见陷阱 / 注意事项'],
          rows: [
            ['`int(x)`', '`int("02")`、`int(3.9)`', '`2`、`3`', '`int("2.5")` 会报 `ValueError`；浮点转整是**直接截断**非四舍五入'],
            ['`float(x)`', '`float("12.5")`、`float("10")`', '`12.5`、`10.0`', '`float("abc")` 会报 `ValueError`'],
            ['`str(x)`', '`str(100)`、`str(True)`', '`"100"`、`"True"`', '几乎任意对象都能转成字符串'],
            ['`bool(x)`', '`bool("")`、`bool("0")`、`bool(0)`', '`False`、`True`、`False`', '**注意：`bool("0")` 和 `bool("False")` 都是 `True`！**因为是非空字符串'],
          ],
        },
      },
      {
        heading: '2. Truthy（真值）与 Falsy（假值）规则',
        paragraphs: [
          '把任意值放进 `bool()`（或后面学到的 `if` 条件）里时，Python 遵循极简的真值规则：**只有“空”或“零”是 `False`（Falsy），其他几乎全是 `True`（Truthy）**。',
        ],
        bullets: [
          '**常见 Falsy（转 bool 为 `False`）**：`False`、`None`、`0`、`0.0`、空字符串 `""`、空列表 `[]`、空字典 `{}`。',
          '**易错 Truthy（转 bool 为 `True`）**：`"0"`、`" "`（含空格的字符串）、`"False"`、`-1`、`[0]`。',
        ],
        code: {
          caption: '按用途分开转换取餐号、数量、重量，并测试 bool()',
          code: `raw_ticket = "02"
raw_qty = "3"
raw_weight = "1.5"

qty = int(raw_qty)
weight = float(raw_weight)

print("取餐号:", raw_ticket)
print("杯数总价:", qty * 10)
print("豆子总价:", weight * 12)
print("空串真值:", bool(""), "字符串0真值:", bool("0"))`,
          output: `取餐号: 02
杯数总价: 30
豆子总价: 18.0
空串真值: False 字符串0真值: True`,
        },
      },
    ],
    mistakes: [
      {
        title: '直接用 int() 转换带小数点的字符串',
        wrongCode: 'weight = int("2.5")  # ValueError: invalid literal for int() with base 10: \'2.5\'',
        rightCode: 'weight = float("2.5")  # 正确：2.5\n# 若确实要取整：int(float("2.5")) -> 2',
        reason: '`int()` 只能解析纯整数字符串，遇到小数点会直接报错；带小数请用 `float()`。',
      },
      {
        title: '误以为 bool("False") 或 bool("0") 会返回 False',
        wrongCode: 'print(bool("False"))  # 输出 True！因为它是长度为 5 的非空字符串',
        rightCode: 'text = "False"\nprint(text == "True")  # 输出 False，判断文字内容请用 ==',
        reason: '只要字符串长度大于 0（哪怕里面写着 "0" 或 "False"），`bool()` 一律返回 `True`。',
      },
    ],
    exercises: [
      {
        id: 'ex-012-1',
        title: '练习 1：把模拟输入按用途分别保留与转换',
        goal: '已知模拟输入 `raw_ticket = "02"`、`raw_qty = "4"`、`raw_weight = "2.5"`，保留 `raw_ticket`，把 `raw_qty` 转为 `int` 乘 `10`，把 `raw_weight` 转为 `float` 乘 `12`，依次打印 3 行结果。',
        starterCode: `raw_ticket = "02"
raw_qty = "4"
raw_weight = "2.5"

# 1. 打印取餐号
# 2. 转换数量并打印 qty * 10
# 3. 转换重量并打印 weight * 12
`,
        solutionCode: `raw_ticket = "02"
raw_qty = "4"
raw_weight = "2.5"

qty = int(raw_qty)
weight = float(raw_weight)
print(raw_ticket)
print(qty * 10)
print(weight * 12)`,
        expectedOutput: `02
40
30.0`,
      },
    ],
    takeaway: '编号留 str、整数转 int()、小数转 float()；bool() 里只有零值和空值为 False，非空字符串如 "0" 恒为 True。',
  },

  13: {
    episodeId: 13,
    summaryOneLiner:
      '理解字符串不可变性，掌握正负索引、切片 [start:stop:step] 与反转 [::-1]，以及 strip/replace/split/join 等高频字符串方法全表。',
    cityConnection:
      '顾客把带前后空格的取餐站名 "  市集 东门  " 粘贴进咖啡亭：只调用 station.strip() 却不赋回变量，原字符串纹丝不动——必须接住新字符串！',
    objectives: [
      '理解字符串不可变性（Immutability）：所有字符串方法都返回新字符串，必须用变量接住',
      '掌握正负索引（s[0]、s[-1]）、切片 s[start:stop:step]（左闭右开）与反转 s[::-1]',
      '掌握高频字符串方法：清洗（strip/replace）、大小写、拆分拼接（split/join）与查找判断',
    ],
    syntaxCards: [
      { syntax: 's = s.strip().replace(" ", "")', meaning: '链式清洗：去首尾空白并删掉中间空格，必须赋回给变量' },
      { syntax: 's[0] / s[-1]', meaning: '正负索引：0 是第 1 个字符，-1 是最后 1 个字符' },
      { syntax: 's[start:stop:step]', meaning: '切片（含头不含尾）：如 s[:3] 取前 3 字，s[::-1] 整串反转' },
      { syntax: '",".join(s.split())', meaning: 'split() 按空白拆成列表，join() 用指定分隔符拼回字符串' },
    ],
    sections: [
      {
        heading: '1. 字符串不可变性、正负索引与切片',
        paragraphs: [
          'Python 字符串是**不可变（Immutable）**的：你不能直接修改某个位置的字符，调用 `strip()`、`replace()` 等方法时，原字符串不会变，而是**返回一个新的字符串**。',
          '索引从 `0` 开始，负数从末尾 `-1` 倒数；切片 `s[start:stop:step]` 遵循**左闭右开**原则（包含 `start`，不包含 `stop`）。',
        ],
        code: {
          caption: '接住清洗返回值 + 体验正负索引、切片与反转',
          code: `station = "  市集 东门  "
station.strip()                 # 没接住返回值，原串未变！
print("未接住:", "[" + station + "]")

clean = station.strip().replace(" ", "")
print("清洗后:", "[" + clean + "]")
print("首尾字:", clean[0], clean[-1])
print("前两字:", clean[:2])
print("反转:", clean[::-1])`,
          output: `未接住: [  市集 东门  ]
清洗后: [市集东门]
首尾字: 市 门
前两字: 市集
反转: 门东集市`,
        },
      },
      {
        heading: '2. 高频字符串方法全表',
        paragraphs: [
          '日常数据清洗与文本处理，90% 的需求都可以靠下面这几组高频方法解决：',
        ],
        table: {
          headers: ['分类', '常用方法', '作用与示例'],
          rows: [
            ['空白清理', '`strip()` / `lstrip()` / `rstrip()`', '去首尾 / 左侧 / 右侧空白（空格、`\t`、`\n`）'],
            ['内容替换', '`replace(old, new)`', '把所有 `old` 替换为 `new`：`"a-b".replace("-", "_")` → `"a_b"`'],
            ['大小写', '`upper()` / `lower()` / `title()` / `capitalize()`', '全大写 / 全小写 / 词首大写 / 句首大写'],
            ['拆分拼接', '`split(sep)` / `sep.join(list)`', '`"a,b,c".split(",")` → `["a","b","c"]`；`"-".join(["A","01"])` → `"A-01"`'],
            ['查找统计', '`find(sub)` / `count(sub)`', '`find` 返回首次下标（找不到返回 `-1`）；`count` 统计出现次数'],
            ['前后缀', '`startswith(p)` / `endswith(s)`', '判断是否以某前缀/后缀开头或结尾，返回 `bool`'],
            ['字符判断', '`isdigit()` / `isalpha()`', '是否全为数字字符 / 全为字母文字，返回 `bool`'],
          ],
        },
        code: {
          caption: '常用字符串方法组合演示',
          code: `code = "  latte-01  ".strip().upper()
print(code)
print(code.startswith("LATTE"), code.endswith("01"))
parts = code.split("-")
print(parts[0], parts[1].isdigit())
print("_".join(parts))`,
          output: `LATTE-01
True True
LATTE True
LATTE_01`,
        },
      },
    ],
    mistakes: [
      {
        title: '调用 strip() 或 replace() 后忘记赋值接住结果',
        wrongCode: 'station = "  市集东门  "\nstation.strip()\nprint("[" + station + "]")  # 仍输出 [  市集东门  ]',
        rightCode: 'station = "  市集东门  "\nstation = station.strip()\nprint("[" + station + "]")  # 输出 [市集东门]',
        reason: '字符串不可变，方法不会原地修改原变量，必须把返回值赋给变量。',
      },
      {
        title: '以为 strip() 能删掉字符串中间的空格',
        wrongCode: 'print("  市集 东门  ".strip())  # 输出 "市集 东门"，中间空格还在！',
        rightCode: 'print("  市集 东门  ".strip().replace(" ", ""))  # 输出 "市集东门"',
        reason: '`strip()` 只清理两端空白，中间多余空格需要配合 `replace(" ", "")` 处理。',
      },
    ],
    exercises: [
      {
        id: 'ex-013-1',
        title: '练习 1：清洗咖啡杯贴码并提取关键信息',
        goal: '已知原始输入 `raw_code = "  coffee-08  "`，先去首尾空格并转为全大写存入 `code`，依次打印：`code`、`code[:6]`（前 6 个字符）、`code[-2:]`（最后 2 位编号）以及 `code[::-1]`（反转结果）。',
        starterCode: `raw_code = "  coffee-08  "
# 清洗并转大写，再按要求打印 4 行结果
`,
        solutionCode: `raw_code = "  coffee-08  "
code = raw_code.strip().upper()
print(code)
print(code[:6])
print(code[-2:])
print(code[::-1])`,
        expectedOutput: `COFFEE-08
COFFEE
08
80-EEFFOC`,
      },
    ],
    takeaway: '字符串不可变，方法返回值必须用变量接住；正负索引与左闭右开切片 [start:stop:step] 是文本提取利器。',
  },

  14: {
    episodeId: 14,
    summaryOneLiner:
      '熟练使用 f-string 与 :.2f 金额格式化，对比 %、.format()、f-string 三种格式化方式，掌握转义字符（\\n \\t \\\\ \\\' \\"）与多行字符串 """..."""。',
    cityConnection:
      '咖啡亭打印机要输出整齐的小票：商品、数量、单价和总价必须填进固定模板，金额统一保留两位小数（如 12.50 元），并用 \\n 和 \\t 排好版面。',
    objectives: [
      '熟练编写 f-string（f"..."），在花括号 {} 内嵌入变量、表达式与 :.2f 小数格式控制',
      '了解历史代码中常见的 % 格式化和 .format()，明白为什么现代 Python 首选 f-string',
      '掌握常用转义字符（\\n、\\t、\\\\、\\\'、\\"）以及三引号多行字符串 """..."""',
    ],
    syntaxCards: [
      { syntax: 'f"{item}：{price * qty:.2f}元"', meaning: 'f-string：引号前加 f，{} 内支持表达式，:.2f 格式化为两位小数' },
      { syntax: '\\n / \\t / \\\\', meaning: '转义字符：分别表示换行、水平制表符（缩进对齐）、反斜杠本身' },
      { syntax: '"""第一行\n第二行"""', meaning: '三引号多行字符串：原样保留换行和缩进，适合小票模板' },
    ],
    sections: [
      {
        heading: '1. 三种字符串格式化方式对比（首选 f-string）',
        paragraphs: [
          'Python 历史上演进出三种字符串格式化写法。日常开发**首选 Python 3.6+ 引入的 f-string**（最直观、性能最快），同时也要能看懂旧代码里的 `%` 和 `.format()`。',
          '注意：`{total:.2f}` 只改变**显示出来的文字格式**（补齐或四舍五入显示两位小数），**不会改动原数值变量**。另外，二进制浮点数存在精度误差（如 `0.1 + 0.2 == 0.30000000000000004`），展示金额时用 `:.2f` 能避免露出多余尾数。',
        ],
        table: {
          headers: ['方式', '示例写法', '特点与推荐度'],
          rows: [
            ['`f-string`（推荐）', '`f"合计：{total:.2f}元"`', '最简洁直观，支持直接写表达式 `price * qty`，现代 Python 首选'],
            ['`.format()`', `'"合计：{:.2f}元".format(total)'`, 'Python 3 早期主流，适合模板提前定义好再填入的场景'],
            ['`%` 格式化', `'"合计：%.2f元" % total'`, '源自 C 语言的老写法，维护旧代码时能看懂即可'],
          ],
        },
        code: {
          caption: '用 f-string 输出统一两位小数的咖啡亭小票',
          code: `item = "热可可"
price = 12.5
qty = 3

print(f"商品：{item}，数量：{qty}，单价：{price:.2f}元，合计：{price * qty:.2f}元")
print("合计：{:.2f}元".format(price * qty))
print("合计：%.2f元" % (price * qty))`,
          output: `商品：热可可，数量：3，单价：12.50元，合计：37.50元
合计：37.50元
合计：37.50元`,
        },
      },
      {
        heading: '2. 转义字符与多行字符串 """..."""',
        paragraphs: [
          '想在单行字符串里插入换行、对齐制表符或引号本身时，使用反斜杠 `\\` 开头的**转义字符**；如果需要排版大段小票或通知，直接用三引号 `"""..."""`（或 `f"""..."""`）更清晰。',
        ],
        table: {
          headers: ['转义字符', '含义', '示例'],
          rows: [
            ['`\\n`', '换行（Newline）', '`"第一行\\n第二行"`'],
            ['`\\t`', '制表符（Tab 对齐）', '`"品名\\t单价"`'],
            ['`\\\\`', '输出一个反斜杠 `\\`', '`"C:\\\\menu"` → `C:\\menu`'],
            ['`\\\'` / `\\"`', '在同款引号内输出单/双引号', '`"招牌\\"拿铁\\""` → `招牌"拿铁"`'],
          ],
        },
        code: {
          caption: '转义字符与多行 f-string 小票模板',
          code: `item = "拿铁"
total = 25
print("菜单:\\n\\t1. 招牌\\"拿铁\\"")
receipt = f"""--- 咖啡亭小票 ---
商品：{item}
实付：{total:.2f}元"""
print(receipt)`,
          output: `菜单:
	1. 招牌"拿铁"
--- 咖啡亭小票 ---
商品：拿铁
实付：25.00元`,
        },
      },
    ],
    mistakes: [
      {
        title: '漏写引号前面的 f，导致花括号原样输出',
        wrongCode: 'item = "热可可"; total = 37.5\nprint("商品：{item}，合计：{total:.2f}元")  # 原样印出 {item}！',
        rightCode: 'item = "热可可"; total = 37.5\nprint(f"商品：{item}，合计：{total:.2f}元")',
        reason: '只有引号紧贴前缀 `f`（或 `F`）时，Python 才会解析 `{}` 里面的变量与格式说明。',
      },
      {
        title: '在双引号字符串里直接嵌套双引号未转义',
        wrongCode: 'print("招牌"拿铁"")  # SyntaxError',
        rightCode: 'print("招牌\\"拿铁\\"")  # 或外单内双：print(\'招牌"拿铁"\')',
        reason: '同类引号会提前结束字符串，需用 `\\"` 转义，或改用单双引号交替嵌套。',
      },
    ],
    exercises: [
      {
        id: 'ex-014-1',
        title: '练习 1：用 f-string 输出带两位小数的咖啡小票',
        goal: '已知 `item = "冰美式"`、`price = 15`、`qty = 2`，用一行 f-string 打印：`商品：冰美式｜数量：2｜合计：30.00元`。',
        starterCode: `item = "冰美式"
price = 15
qty = 2

# 用 f-string 打印格式完全一致的小票行
`,
        solutionCode: `item = "冰美式"
price = 15
qty = 2

print(f"商品：{item}｜数量：{qty}｜合计：{price * qty:.2f}元")`,
        expectedOutput: `商品：冰美式｜数量：2｜合计：30.00元`,
      },
    ],
    takeaway: '现代 Python 格式化首选 f-string，金额用 :.2f 统一显示两位小数；排版用 \\n / \\t 转义字符或三引号多行字符串。',
  },

  15: {
    episodeId: 15,
    summaryOneLiner:
      '把「接收输入 → strip() 清洗 → 按需 int()/float() 转换 → f-string 格式化输出」串成标准四步管道，交付通用自助取餐机程序 kiosk.py。',
    cityConnection:
      '街角咖啡亭与隔壁面包店共用同一台自助取餐机（kiosk.py）：无论顾客买 10 元的菠萝包还是 12.5 元的柠檬茶，只要四步管道写规范，一套代码全搞定！',
    objectives: [
      '掌握命令行/交互程序的经典四步骨架：输入（Input）→ 清洗（Clean）→ 转换（Convert）→ 格式化输出（Format）',
      '能准确判断每个字段该保留 str、转 int 还是转 float（尤其用 float 兼容小数单价）',
      '用不同门店、带多余空格、带前导零和小数的订单测试并验收整条流水线',
    ],
    syntaxCards: [
      { syntax: 'ticket = raw_ticket.strip()', meaning: '第 2 步清洗：去掉取餐号首尾空格，保留前导零' },
      { syntax: 'price = float(raw_price.strip())', meaning: '第 3 步转换：用 float() 同时兼容整数价 10 与小数价 12.5' },
      { syntax: 'f"取餐号：{ticket}｜合计：{total:.2f}元"', meaning: '第 4 步输出：统一小票排版与两位小数金额' },
    ],
    sections: [
      {
        heading: '1. 通用输入处理程序的四步骨架',
        paragraphs: [
          '从第一版只能卖整数价格面包、遇到空格就变形的脚本，升级到能同时服务面包店和咖啡亭的通用程序，核心就是把每一步职责拆清楚：',
        ],
        table: {
          headers: ['阶段', '面包店示例', '咖啡亭示例', '关键代码'],
          rows: [
            ['1. 接收原始文本', '`" 02 "` / `"10"`', '`" 007 "` / `"9.5"`', '本地用 `input()`，测试可用预设字符串'],
            ['2. 清洗空白', '`"02"` / `"菠萝包"`', '`"007"` / `"美式咖啡"`', '`.strip()` 清理首尾空格'],
            ['3. 按需转换', '单价 `10.0`、数量 `2`', '单价 `9.5`、数量 `2`', '单价用 `float()`，数量用 `int()`'],
            ['4. 格式化输出', '合计 `20.00元`', '合计 `19.00元`', '`f"...{total:.2f}元"`'],
          ],
        },
      },
      {
        heading: '2. 完整流水线演示（kiosk.py 模拟运行）',
        paragraphs: [
          '下面用带首尾空格、前导零和小数单价的咖啡亭订单模拟完整运行过程（在本地终端时，只需把右侧字面量换成 `input(...)` 即可）：',
        ],
        code: {
          caption: '完整四步管道：清洗、转换与小票格式化',
          code: `# 模拟 input() 收到的原始用户输入（本地可替换为 input(...)）
raw_ticket = " 007 "
raw_item = "  美式咖啡  "
raw_price = " 9.5 "
raw_qty = " 2 "

ticket = raw_ticket.strip()
item = raw_item.strip()
price = float(raw_price.strip())
qty = int(raw_qty.strip())
total = price * qty

print(f"取餐号：{ticket}｜商品：{item}｜数量：{qty}｜合计：{total:.2f}元")`,
          output: `取餐号：007｜商品：美式咖啡｜数量：2｜合计：19.00元`,
        },
      },
    ],
    mistakes: [
      {
        title: '用 int() 转换商品单价，遇到 12.5 元饮品直接崩溃',
        wrongCode: 'price = int("12.5")  # ValueError！只能卖整数价商品',
        rightCode: 'price = float("12.5")  # 同时兼容 "10" 和 "12.5"',
        reason: '价格可能带角/分小数，必须用 `float()` 转换；整数价格用 `float("10")` 得到 `10.0` 也完全兼容。',
      },
    ],
    exercises: [
      {
        id: 'ex-015-1',
        title: '练习 1：跑通柠檬茶订单的完整四步小票管道',
        goal: '已知模拟用户输入 `raw_ticket = " 08 "`、`raw_item = " 柠檬茶 "`、`raw_price = " 12.5 "`、`raw_qty = " 3 "`，完成清洗、转换、计算总价，并用 f-string 打印：`取餐号：08｜商品：柠檬茶｜数量：3｜合计：37.50元`。',
        starterCode: `raw_ticket = " 08 "
raw_item = " 柠檬茶 "
raw_price = " 12.5 "
raw_qty = " 3 "

# 1. 清洗 ticket 和 item
# 2. 转换 price (float) 和 qty (int)
# 3. 计算 total 并按格式打印小票
`,
        solutionCode: `raw_ticket = " 08 "
raw_item = " 柠檬茶 "
raw_price = " 12.5 "
raw_qty = " 3 "

ticket = raw_ticket.strip()
item = raw_item.strip()
price = float(raw_price.strip())
qty = int(raw_qty.strip())
total = price * qty
print(f"取餐号：{ticket}｜商品：{item}｜数量：{qty}｜合计：{total:.2f}元")`,
        expectedOutput: `取餐号：08｜商品：柠檬茶｜数量：3｜合计：37.50元`,
      },
    ],
    takeaway: '交互脚本的通用四步骨架：input() 读原始文本 → strip() 清洗 → 按用途留 str / 转 int / 转 float → f-string 统一输出。',
  },

  16: {
    episodeId: 16,
    summaryOneLiner:
      '掌握 6 种比较运算符（== != > < >= <=）与 Python 特有的链式比较（10 <= x <= 20），分清赋值 = 与相等比较 ==，并巩固布尔真值与 Falsy 清单。',
    cityConnection:
      '漫游第 4 站「配送服务站」：要把“满 30 元免配送费”翻译成代码，关键就是分清 >（必须超过 30）和 >=（满 30 就算）——差一个等号，30 元订单就会被多收运费！',
    objectives: [
      '熟练使用全部 6 种比较运算符（==、!=、>、<、>=、<=），知道其结果恒为 bool（True/False）',
      '会用 Python 优雅的链式比较（如 10 <= x <= 20）判断数值区间',
      '牢记单等号 =（赋值）与双等号 ==（相等比较）的区别，并熟记 Falsy 假值清单',
    ],
    syntaxCards: [
      { syntax: 'amount >= 30', meaning: '大于等于：判断“满 30 元”（30 元本身为 True）' },
      { syntax: 'a == b / a != b', meaning: '相等 / 不相等比较（注意不要把 == 写成赋值 =）' },
      { syntax: '10 <= x <= 20', meaning: '链式比较：等价于 (10 <= x) and (x <= 20)，更贴近数学写法' },
    ],
    sections: [
      {
        heading: '1. 6 种比较运算符与链式比较',
        paragraphs: [
          '所有**比较运算符（Comparison Operators）**的求值结果都是布尔值 `True` 或 `False`。',
          'Python 还支持数学课本般的**链式比较**，例如判断订单是否在 20 到 50 元之间，可以直接写 `20 <= amount <= 50`。',
        ],
        table: {
          headers: ['运算符', '含义', '示例（amount = 30）', '结果'],
          rows: [
            ['`==`', '等于', '`amount == 30`', '`True`'],
            ['`!=`', '不等于', '`amount != 30`', '`False`'],
            ['`>`', '大于（不含边界）', '`amount > 30`', '`False`'],
            ['`<`', '小于（不含边界）', '`amount < 30`', '`False`'],
            ['`>=`', '大于等于（含边界，“满”）', '`amount >= 30`', '`True`'],
            ['`<=`', '小于等于（含边界，“不超过”）', '`amount <= 30`', '`True`'],
            ['链式比较', '同时判断上下界', '`20 <= amount <= 50`', '`True`'],
          ],
        },
        code: {
          caption: '对比 > 与 >= 在边界 30 元的表现，以及链式比较',
          code: `amount = 30

print("超过30:", amount > 30)
print("满30:", amount >= 30)
print("正好30:", amount == 30)
print("在20到50之间:", 20 <= amount <= 50)`,
          output: `超过30: False
满30: True
正好30: True
在20到50之间: True`,
        },
      },
      {
        heading: '2. 布尔真值与 Falsy 假值清单速记',
        paragraphs: [
          '除了比较表达式会直接产生 `True`/`False`，Python 里任何值在条件判断中都有真假性（Truthiness）。只要记住下面这几个 **Falsy（假值）**，其他值一律视为真：',
        ],
        bullets: [
          '**数字零**：`0`、`0.0`、`0j`',
          '**空文本与空容器**：`""`（空字符串）、`[]`（空列表）、`()`（空元组）、`{}`（空字典）、`set()`',
          '**特殊假值**：`False`、`None`',
        ],
      },
    ],
    mistakes: [
      {
        title: '把“满 30 元”错写成 > 30，漏掉边界 30 元',
        wrongCode: 'amount = 30\nprint(amount > 30)   # False！满 30 元却没免运费',
        rightCode: 'amount = 30\nprint(amount >= 30)  # True！含 30 元边界',
        reason: '中文里的“满 N”“不少于 N”“至少 N”都包含边界 N，必须用 `>=`。',
      },
      {
        title: '混淆赋值 = 和相等比较 ==',
        wrongCode: 'amount = 30\nprint(amount = 30)   # TypeError！单等号不是比较',
        rightCode: 'amount = 30\nprint(amount == 30)  # True',
        reason: '单个 `=` 是把右边赋给左边；判断是否相等必须写两个等号 `==`。',
      },
    ],
    exercises: [
      {
        id: 'ex-016-1',
        title: '练习 1：检验 30 元订单的边界比较与区间判断',
        goal: '已知 `amount = 30`，依次打印 `amount > 30`、`amount >= 30`、`amount != 29` 以及链式比较 `20 <= amount <= 40` 的布尔结果。',
        starterCode: `amount = 30
# 依次打印 4 个比较表达式的结果
`,
        solutionCode: `amount = 30
print(amount > 30)
print(amount >= 30)
print(amount != 29)
print(20 <= amount <= 40)`,
        expectedOutput: `False
True
True
True`,
      },
    ],
    takeaway: '比较运算恒返回 bool；“满”用 >=、相等用 ==、区间用链式比较 10 <= x <= 20；记住零值和空值为 Falsy。',
  },

  17: {
    episodeId: 17,
    summaryOneLiner:
      '掌握 if / else 条件分支与 4 空格缩进规范，学会用单行三元条件表达式（a if cond else b）简化二选一赋值，以及用 pass 占位。',
    cityConnection:
      '配送服务站要根据订单金额自动二选一：“免配送费”还是“收配送费 5 元”？缩进决定哪句归分支管，顶格写的“感谢下单”无论哪条路都会执行！',
    objectives: [
      '掌握 if / else 的冒号 : 与 4 空格缩进规范，分清分支内代码与分支外汇合代码',
      '会用单行三元条件表达式（值1 if 条件 else 值2）简洁地完成二选一赋值',
      '了解 pass 占位符的用途：先搭好分支骨架，留待后续补全逻辑而不报语法错',
    ],
    syntaxCards: [
      { syntax: 'if 条件:\n    语句块1\nelse:\n    语句块2', meaning: '二选一分支：条件为真执行缩进块 1，否则执行缩进块 2' },
      { syntax: 'fee = 0 if amount >= 30 else 5', meaning: '单行三元条件表达式：条件成立取左边，否则取右边' },
      { syntax: 'pass', meaning: '空操作占位符：语法上需要缩进块但暂不执行任何事时使用' },
    ],
    sections: [
      {
        heading: '1. if / else 语法与 4 空格缩进规范',
        paragraphs: [
          'Python 不使用大括号 `{}` 划分代码块，而是严格依靠**冒号 `:` + 统一缩进（PEP 8 规范为 4 个空格）**来决定哪些语句归 `if` 或 `else` 管理。',
          '取消缩进、回到顶格的那一行代码，代表**两条岔路已经汇合**，无论条件真假都会执行。',
        ],
        code: {
          caption: '区分分支内缩进代码与分支外顶格代码',
          code: `amount = 25

if amount >= 30:
    print("免配送费")
else:
    print("收配送费 5 元")

print("感谢下单")  # 顶格写：无论走哪条路都会执行`,
          output: `收配送费 5 元
感谢下单`,
        },
      },
      {
        heading: '2. 单行三元条件表达式与 pass 占位符',
        paragraphs: [
          '当 `if / else` 仅仅是为了给同一个变量赋予两个简单值之一时，可以写成一行**三元条件表达式**：`结果 = 真时取值 if 条件 else 假时取值`。',
          '如果在设计流程时，某个分支暂时还没想好怎么写，直接在冒号下面写 `pass` 即可通过语法检查，避免 `IndentationError`。',
        ],
        code: {
          caption: '用三元表达式计算运费，并用 pass 预留扩展分支',
          code: `amount = 35
fee = 0 if amount >= 30 else 5
print(f"订单 {amount} 元，运费 {fee} 元")

if amount >= 100:
    pass  # 预留：未来增加大额订单 VIP 短信通知`,
          output: `订单 35 元，运费 0 元`,
        },
      },
    ],
    mistakes: [
      {
        title: '忘记缩进，导致原本属于 else 的提示每次都执行',
        wrongCode: 'amount = 35\nif amount >= 30:\n    print("免配送费")\nelse:\n    print("未满 30 元")\nprint("请付配送费 5 元")  # 顶格写了！免配送费也会打印这句！',
        rightCode: 'amount = 35\nif amount >= 30:\n    print("免配送费")\nelse:\n    print("未满 30 元")\n    print("请付配送费 5 元")  # 缩进 4 空格，归 else 管',
        reason: 'Python 全靠缩进决定从属关系，少缩进一层就会跑到分支外面变成无条件执行。',
      },
      {
        title: '漏写冒号 : 或混用 Tab 与空格缩进',
        wrongCode: 'if amount >= 30    # SyntaxError: 漏写冒号 :\n    print("免配送费")',
        rightCode: 'if amount >= 30:\n    print("免配送费")',
        reason: '`if`、`elif`、`else` 行尾都必须带英文冒号 `:`，块内统一用 4 个空格缩进。',
      },
    ],
    exercises: [
      {
        id: 'ex-017-1',
        title: '练习 1：用 if/else 与三元表达式判断运费',
        goal: '已知 `amount = 30`，先用三元条件表达式计算 `fee = 0 if amount >= 30 else 5`，再用 `if/else` 判断满 30 打印 `"免配送费"`、否则打印 `"收配送费 5 元"`，最后顶格打印 `f"运费：{fee}元"`。',
        starterCode: `amount = 30
# 1. 用三元表达式算出 fee
# 2. 用 if / else 打印对应提示
# 3. 顶格打印运费
`,
        solutionCode: `amount = 30
fee = 0 if amount >= 30 else 5
if amount >= 30:
    print("免配送费")
else:
    print("收配送费 5 元")
print(f"运费：{fee}元")`,
        expectedOutput: `免配送费
运费：0元`,
      },
    ],
    takeaway: '条件成立走 if 缩进块，否则走 else 缩进块，汇合步骤顶格写；简单二选一赋值可用 a if cond else b，空块用 pass 占位。',
  },

  18: {
    episodeId: 18,
    summaryOneLiner:
      '掌握 if / elif / else 多档互斥分支、条件从严到宽的黄金排序原则，以及嵌套 if 在多维度判断中的用法。',
    cityConnection:
      '配送服务站搞活动：“满 30 送贴纸，满 50 送杯子，每单只送一件”。写成两个独立 if 会发两份礼，把 >= 30 写在前面又会截胡 55 元的大单——必须用 elif 从高门槛往低排！',
    objectives: [
      '分清「多个独立 if（可同时触发）」与「if / elif / else（互斥，只进第一个成立的分支）」',
      '掌握多档条件的黄金排序：范围更窄、门槛更严的条件写在最前面',
      '理解嵌套 if（在分支里再做第二层判断）的读写方式与缩进层次',
    ],
    syntaxCards: [
      { syntax: 'if 条件1:\n    ...\nelif 条件2:\n    ...\nelse:\n    ...', meaning: '多档互斥分支：自上而下只执行第一个为 True 的分支，else 兜底' },
      { syntax: 'if 外层条件:\n    if 内层条件:\n        ...', meaning: '嵌套 if：外层成立后，再缩进 4 空格（共 8 空格）做细分判断' },
    ],
    sections: [
      {
        heading: '1. 独立 if vs elif，以及条件顺序的黄金法则',
        paragraphs: [
          '`if / elif / else` 是一组**互斥通道**：Python 从上往下检查，**只要命中第一个为 `True` 的分支，就立刻跳过后面所有 `elif` 和 `else`**。',
          '因此，当多个条件存在包含关系（如满 50 必然也满 30）时，**必须把更严格、更高门槛的条件放在最前面**，否则低门槛会把高门槛全部截胡！',
        ],
        table: {
          headers: ['写法（测试 amount = 55）', '输出结果', '问题 / 结论'],
          rows: [
            ['两个独立 `if >= 50` 和 `if >= 30`', '`送杯子` + `送贴纸`', '❌ 重复发了两件赠品'],
            ['`if >= 30` 在前，`elif >= 50` 在后', '`送贴纸`', '❌ 55 元被 30 元档截胡，永远进不了 50 元档'],
            ['`if >= 50` 在前，`elif >= 30` 在后，`else` 兜底', '`送杯子`', '✅ 互斥且高门槛优先'],
          ],
        },
        code: {
          caption: '正确的满赠多档互斥分支',
          code: `amount = 55

if amount >= 50:
    print("送杯子")
elif amount >= 30:
    print("送贴纸")
else:
    print("暂无赠品")`,
          output: `送杯子`,
        },
      },
      {
        heading: '2. 嵌套 if：先判大类，再判细分条件',
        paragraphs: [
          '当业务需要先判断第一层条件（如“是否满 50 元”），满足后再细分第二层条件（如“是否是会员”）时，可以在分支内部再写一层 `if / else`。注意内层需要**缩进 8 个空格**，且实际工程中建议嵌套不超过 2~3 层以保持可读性。',
        ],
        code: {
          caption: '嵌套 if：满 50 元后按是否会员发放不同赠品',
          code: `amount = 55
is_vip = True

if amount >= 50:
    if is_vip:
        print("送限定保温杯")
    else:
        print("送普通杯子")
elif amount >= 30:
    print("送贴纸")
else:
    print("暂无赠品")`,
          output: `送限定保温杯`,
        },
      },
    ],
    mistakes: [
      {
        title: '把低门槛写在 elif 链的最前面，导致高门槛永远无法触发',
        wrongCode: 'amount = 55\nif amount >= 30:\n    print("送贴纸")   # 55 >= 30 为真，直接命中并结束！\nelif amount >= 50:\n    print("送杯子")   # 死代码，永远不会执行',
        rightCode: 'amount = 55\nif amount >= 50:\n    print("送杯子")\nelif amount >= 30:\n    print("送贴纸")',
        reason: '`elif` 按自上而下顺序短路匹配，范围更窄/门槛更高的条件必须排在前面。',
      },
    ],
    exercises: [
      {
        id: 'ex-018-1',
        title: '练习 1：编写三档配送满赠判断（测试 55 元与 30 元）',
        goal: '已知 `amount = 30`，编写从高到低的 `if / elif / else`：满 50 打印 `"送杯子"`，满 30 打印 `"送贴纸"`，否则打印 `"暂无赠品"`。',
        starterCode: `amount = 30
# 用 if / elif / else 实现三档互斥满赠
`,
        solutionCode: `amount = 30
if amount >= 50:
    print("送杯子")
elif amount >= 30:
    print("送贴纸")
else:
    print("暂无赠品")`,
        expectedOutput: `送贴纸`,
      },
    ],
    takeaway: '互斥多档用 if / elif / else；有重叠区间时务必把更严格、更高门槛的条件排在前面，最后用 else 兜底。',
  },

  19: {
    episodeId: 19,
    summaryOneLiner:
      '掌握逻辑运算符 and / or / not 的真值表、优先级与短路求值（Short-circuit）机制，学会用括号把混合逻辑条件分组清楚。',
    cityConnection:
      '配送服务站的接单规则是“有货，且（门店营业或自提柜开放）”：如果漏掉括号写成 in_stock and is_open or can_pickup，缺货时也会因为自提柜开着而误接单！',
    objectives: [
      '熟记 and（全真才真）、or（一真即真）、not（取反）的真值表',
      '理解逻辑优先级 not > and > or，混用 and 与 or 时必须加括号 ()',
      '理解短路求值（Short-circuit）：and 遇假即停、or 遇真即停，可用来防止除零或空值报错',
    ],
    syntaxCards: [
      { syntax: 'A and B', meaning: '逻辑与：两边都为真才返回真；若 A 为假则直接短路，不算 B' },
      { syntax: 'A or B', meaning: '逻辑或：只要一边为真就返回真；若 A 为真则直接短路，不算 B' },
      { syntax: 'not A', meaning: '逻辑非：真变假，假变真（优先级高于 and 和 or）' },
      { syntax: 'in_stock and (is_open or can_pickup)', meaning: '混用 and/or 时用括号明确分组，避免优先级陷阱' },
    ],
    sections: [
      {
        heading: '1. 真值表与优先级（not > and > or）',
        paragraphs: [
          '当一个判断需要组合多个布尔条件时，使用 `and`、`or`、`not`。三者的优先级顺序是 **`not` 最高，`and` 其次，`or` 最低**。',
        ],
        table: {
          headers: ['`A`', '`B`', '`A and B`', '`A or B`', '`not A`'],
          rows: [
            ['`True`', '`True`', '`True`', '`True`', '`False`'],
            ['`True`', '`False`', '`False`', '`True`', '`False`'],
            ['`False`', '`True`', '`False`', '`True`', '`True`'],
            ['`False`', '`False`', '`False`', '`False`', '`True`'],
          ],
        },
        code: {
          caption: '对比漏加括号与正确加括号的接单判断',
          code: `in_stock = False
is_open = False
can_pickup = True

# 漏括号：先算 in_stock and is_open (False)，再 or can_pickup -> True ❌
print("漏括号:", in_stock and is_open or can_pickup)

# 加括号：先算 (is_open or can_pickup) (True)，再 and in_stock -> False ✅
print("加括号:", in_stock and (is_open or can_pickup))`,
          output: `漏括号: True
加括号: False`,
        },
      },
      {
        heading: '2. 短路求值（Short-circuit Evaluation）',
        paragraphs: [
          'Python 计算 `and` 和 `or` 时非常“聪明”，一旦从左边就能确定最终结果，就**根本不会去执行右边的表达式**，这叫**短路求值**：',
        ],
        bullets: [
          '**`and` 短路**：左边为假时，整体必为假，右边直接跳过。常用来做安全守卫，如 `count > 0 and total / count >= 10`（当 `count == 0` 时不会触发除零错误！）。',
          '**`or` 短路**：左边为真时，整体必为真，右边直接跳过。常用来提供默认值，如 `display_name = nickname or "匿名顾客"`。',
        ],
        code: {
          caption: '用短路求值防止除零错误与设置默认昵称',
          code: `count = 0
total = 100
# count > 0 为 False，短路跳过 total / count，不会报 ZeroDivisionError
print(count > 0 and total / count >= 10)

nickname = ""
print(nickname or "匿名顾客")`,
          output: `False
匿名顾客`,
        },
      },
    ],
    mistakes: [
      {
        title: 'and 与 or 混写时不加括号，导致缺货也误接单',
        wrongCode: 'if in_stock and is_open or can_pickup:  # 等价于 (in_stock and is_open) or can_pickup',
        rightCode: 'if in_stock and (is_open or can_pickup):',
        reason: '`and` 优先级高于 `or`；凡是同时出现 `and` 和 `or`，务必用括号明确业务分组。',
      },
    ],
    exercises: [
      {
        id: 'ex-019-1',
        title: '练习 1：编写带缺货优先提示的配送站接单规则',
        goal: '已知 `in_stock = True`、`is_open = False`、`can_pickup = True`，如果 `not in_stock` 打印 `"已售罄，暂不接单"`；否则如果 `is_open or can_pickup` 打印 `"可以下单"`；否则打印 `"暂不接单"`。',
        starterCode: `in_stock = True
is_open = False
can_pickup = True

# 补全接单判断逻辑
`,
        solutionCode: `in_stock = True
is_open = False
can_pickup = True

if not in_stock:
    print("已售罄，暂不接单")
elif is_open or can_pickup:
    print("可以下单")
else:
    print("暂不接单")`,
        expectedOutput: `可以下单`,
      },
    ],
    takeaway: '同时满足用 and、任一满足用 or、取反用 not；and/or 混用必加括号；善用短路求值写安全守卫与默认值。',
  },

  20: {
    episodeId: 20,
    summaryOneLiner:
      '养成全大写常量命名规范（FREE_LIMIT / DELIVERY_FEE），消除散落硬编码，并用「门槛下、正好到、刚超过」三点边界测试验收条件分支程序。',
    cityConnection:
      '配送服务站把免运费门槛从 30 元降到 20 元：以前把数字散写在公告和 if 里，结果公告还写“满 30”、收银却按“满 20”算；集中写成常量 FREE_LIMIT，一改全改！',
    objectives: [
      '掌握 Python 全大写下划线常量命名约定（UPPER_SNAKE_CASE），理解它是工程约定而非只读语法锁',
      '消除“公告展示”和“条件判断”两处数字不同步的硬编码隐患（单一数据源）',
      '熟练执行三点边界测试法：用「门槛 - 1、门槛、门槛 + 1」三笔订单验收所有条件逻辑',
    ],
    syntaxCards: [
      { syntax: 'FREE_LIMIT = 20\nDELIVERY_FEE = 5', meaning: '全大写常量命名约定：集中放在脚本顶部，标识配置型固定参数' },
      { syntax: 'amount = 19 / 20 / 21', meaning: '三点边界测试：分别验证门槛下、正好到、刚超过三种状态' },
    ],
    sections: [
      {
        heading: '1. 为什么要用全大写常量（单一数据源）？',
        paragraphs: [
          'Python 语法本身没有强制只读的 `const` 关键字，但整个社区遵循 PEP 8 约定：**把业务门槛、费率等配置型常量写在文件顶部，全部使用大写字母加下划线（如 `FREE_LIMIT`、`DELIVERY_FEE`）**，提醒所有协作者不要在程序运行中途随意修改它。',
          '只要公告文案和 `if` 判断都引用同一个 `FREE_LIMIT`，调整活动门槛时**只需改顶部 1 行**，公告和算账永远同步。',
        ],
      },
      {
        heading: '2. 三点边界测试法验收 delivery_rule.py',
        paragraphs: [
          '每次修改门槛或比较符号，都应该代入 **“门槛下（19）、正好到（20）、刚超过（21）”** 三笔边界订单做回归验证，确保 `>=` 没有写错成 `>`，且边界切换精准无误：',
        ],
        table: {
          headers: ['测试点', '订单金额（FREE_LIMIT = 20）', '预期运费', '验证目标'],
          rows: [
            ['门槛下（`LIMIT - 1`）', '`19` 元', '`5` 元', '确认未达门槛时正确收费'],
            ['正好到（`LIMIT`）', '`20` 元', '`0` 元', '确认边界值命中免运费（抓出 `>` 误写）'],
            ['刚超过（`LIMIT + 1`）', '`21` 元', '`0` 元', '确认超过门槛后稳定免运费'],
          ],
        },
        code: {
          caption: 'delivery_rule.py：常量集中管理 + 边界订单验收',
          code: `FREE_LIMIT = 20
DELIVERY_FEE = 5
amount = 20

print(f"公告：满 {FREE_LIMIT} 元免配送费")
if amount >= FREE_LIMIT:
    fee = 0
    print(f"订单 {amount} 元：免配送费，运费 {fee} 元")
else:
    fee = DELIVERY_FEE
    print(f"订单 {amount} 元：未满 {FREE_LIMIT} 元，收配送费 {fee} 元")`,
          output: `公告：满 20 元免配送费
订单 20 元：免配送费，运费 0 元`,
        },
      },
    ],
    mistakes: [
      {
        title: '把门槛数字硬编码在公告和 if 两处，改活动时漏改一处',
        wrongCode: 'amount = 20\nprint("公告：满 30 元免配送费")  # 忘了改！\nif amount >= 20:\n    print("免配送费")',
        rightCode: 'FREE_LIMIT = 20\nprint(f"公告：满 {FREE_LIMIT} 元免配送费")\nif amount >= FREE_LIMIT:\n    print("免配送费")',
        reason: '同一业务规则在代码里只应有一个源头（Single Source of Truth），避免前后矛盾。',
      },
    ],
    exercises: [
      {
        id: 'ex-020-1',
        title: '练习 1：用常量配置验收「门槛下 19 元」边界订单',
        goal: '定义常量 `FREE_LIMIT = 20`、`DELIVERY_FEE = 5`，测试 `amount = 19`，按 `delivery_rule.py` 的格式依次打印公告行与订单运费判定行。',
        starterCode: `FREE_LIMIT = 20
DELIVERY_FEE = 5
amount = 19

# 打印公告行与 if/else 运费判定结果
`,
        solutionCode: `FREE_LIMIT = 20
DELIVERY_FEE = 5
amount = 19

print(f"公告：满 {FREE_LIMIT} 元免配送费")
if amount >= FREE_LIMIT:
    fee = 0
    print(f"订单 {amount} 元：免配送费，运费 {fee} 元")
else:
    fee = DELIVERY_FEE
    print(f"订单 {amount} 元：未满 {FREE_LIMIT} 元，收配送费 {fee} 元")`,
        expectedOutput: `公告：满 20 元免配送费
订单 19 元：未满 20 元，收配送费 5 元`,
      },
    ],
    takeaway: '反复用到的门槛和费率集中写成全大写常量（如 FREE_LIMIT）；每次调规则必做「门槛下、正好到、刚超过」三点边界验收。',
  },
};
