import type { TextbookLesson } from '../types';

export const TEXTBOOK_CH01: Record<number, TextbookLesson> = {
  1: {
    episodeId: 1,
    summaryOneLiner:
      '认识 Python 中最常用的 4 种基础数据类型（str、int、float、bool），学会用 print() 输出、用 type() 查看类型，并写出规范的 # 注释。',
    cityConnection:
      '漫游第 1 站「菠萝包面包店」：商店要让电脑看懂货架，第一步是把品名、数量、重量和售罄状态分别存成对应的 Python 数据类型。',
    objectives: [
      '分清字符串（str）、整数（int）、浮点数（float）和布尔值（bool）的写法与用途',
      '使用 print() 打印结果，使用 type() 检查任意值的数据类型',
      '掌握 .py 脚本运行方式以及用 # 编写单行注释',
    ],
    syntaxCards: [
      { syntax: 'print(值)', meaning: '把括号里的内容输出到控制台屏幕' },
      { syntax: 'type(值)', meaning: '返回该值的数据类型（如 <class \'int\'>）' },
      { syntax: '# 注释文字', meaning: '单行注释，写给人看的说明，Python 运行时自动跳过' },
    ],
    sections: [
      {
        heading: '1. 四种最常用的基础数据类型',
        paragraphs: [
          '在 Python 中，每一个**值（Value）**都有明确的**数据类型（Data Type）**。类型决定了 Python 允许你对这个值做什么操作（例如数字可以加减，文字可以拼接）。',
        ],
        table: {
          headers: ['类型名', '中文名', '书写方式', '面包店示例'],
          rows: [
            ['`str`', '字符串', '用英文单引号或双引号包住', '`"菠萝包"`'],
            ['`int`', '整数', '不带小数点的正负整数或 0', '`6`、`10`'],
            ['`float`', '浮点数', '带小数点的数字', '`80.5`、`12.0`'],
            ['`bool`', '布尔值', '只有 `True`（真）和 `False`（假），首字母必须大写', '`False`（未售罄）'],
          ],
        },
      },
      {
        heading: '2. 用 print() 输出与 type() 查类型',
        paragraphs: [
          '平时写好的代码会保存为 `.py` 文件（例如 `bakery.py`），通过编辑器运行或在终端执行 `python3 bakery.py`。Python 会从上往下逐行执行，遇到 `#` 开头的注释自动跳过。',
          '把 `type(...)` 放进 `print(...)` 里面时，Python 会**先算内层的 `type()`，再由外层的 `print()` 显示结果**。',
        ],
        code: {
          caption: '输出商品信息并查看 4 种基础数据类型',
          code: `# 记录菠萝包的基础信息（这行是注释，不会运行）
print("菠萝包")
print(6)

# 用 type() 查看四种基础类型
print(type("菠萝包"))  # str
print(type(6))         # int
print(type(80.5))      # float
print(type(False))     # bool`,
          output: `菠萝包
6
<class 'str'>
<class 'int'>
<class 'float'>
<class 'bool'>`,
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
    takeaway: '值决定内容，数据类型决定操作规则；str 记文本、int 记整数、float 记小数、bool 记真假，# 用于写注释。',
  },

  2: {
    episodeId: 2,
    summaryOneLiner:
      '理解变量与赋值（=）的本质——让名字指向具体的值，掌握 Python 变量命名的 4 条硬性语法规则与 snake_case 风格。',
    cityConnection:
      '在面包店交班时，只写 10 和 6 会分不清单价和库存；在右侧 3D 场景里，绿色方块代表变量名，橙色方块代表值，光束就是赋值建立的指向关系。',
    objectives: [
      '理解赋值语句「先计算等号右边，再让左边变量名指向结果」的执行顺序',
      '记住变量命名的 4 条语法硬规则（字符集、不能数字开头、区分大小写、避开关键字）',
      '体会用变量替代写死数字的好处：只改源头一处，所有算式自动更新',
    ],
    syntaxCards: [
      { syntax: '变量名 = 值', meaning: '赋值语句：让左边的变量名指向右边的值（不是数学上的“等于”）' },
      { syntax: 'unit_price = 10', meaning: 'PEP 8 推荐命名风格（snake_case）：全小写加下划线' },
    ],
    sections: [
      {
        heading: '1. 变量与赋值：给值贴上名字标签',
        paragraphs: [
          '在 Python 中，**变量（Variable）**是用来指代某个值的名字，**赋值（Assignment）**通过单个等号 `=` 完成。',
          '执行 `price = 10` 时，Python 先看等号右边得到整数 `10`，再让左边的名字 `price` 指向它。之后在表达式里写 `price * stock`，Python 会顺着两个名字分别取出 `10` 和 `6` 再相乘。',
        ],
        code: {
          caption: '对比写死数字与使用变量（把 price 改成 8 看看区别）',
          code: `price = 8
stock = 6

print(10 * 6)         # 写死数字：降价后仍输出 60
print(price * stock)  # 使用变量：自动读到 8 * 6 = 48`,
          output: `60
48`,
        },
      },
      {
        heading: '2. 变量命名的 4 条硬规则（必须遵守）',
        paragraphs: [
          'Python 对变量名有严格的语法要求，违反任意一条都会直接触发 `SyntaxError`：',
        ],
        table: {
          headers: ['规则', '✅ 合法示例', '❌ 非法示例', '说明'],
          rows: [
            ['仅限字母、数字、下划线', '`unit_price`、`item_2`', '`unit-price`、`my price`', '不能含空格、减号或标点'],
            ['不能以数字开头', '`box1`、`_temp`', '`1price`、`2nd_item`', '首字符必须是字母或下划线'],
            ['严格区分大小写', '`price` ≠ `Price`', '定义 `price` 却打印 `Price`', '大小写不同会被当成两个变量'],
            ['不能用 Python 关键字', '`class_name`、`for_sale`', '`if = 1`、`for = 6`、`class = 2`', '保留字被语法占用，不可作变量名'],
          ],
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
        title: '拼写或大小写不一致导致找不到变量',
        wrongCode: 'price = 10\nprint(Price)  # NameError: name \'Price\' is not defined',
        rightCode: 'price = 10\nprint(price)',
        reason: 'Python 严格区分大小写，`Price` 和 `price` 是完全不同的名字。',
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
    takeaway: '变量是指向值的名字；赋值先算右边再绑定左边；命名遵守「字母/数字/下划线、不以数字开头、区分大小写、避开关键字」。',
  },

  3: {
    episodeId: 3,
    summaryOneLiner:
      '分清「表达式求值」和「重新赋值」的区别，掌握 stock = stock - 2 的三步执行模型，以及复合赋值简写 += / -=。',
    cityConnection:
      '面包店卖出 2 个菠萝包后，只算 stock - 2 就像只在计算器上按出了 4 却没改账本；在 3D 场景里运行重新赋值，绿色光束才会真正从 6 甩向 4！',
    objectives: [
      '区分「仅计算表达式（不改变量）」与「重新赋值（更新变量指向）」',
      '理解 x = x - 2 的三步顺序：读旧值 → 算新值 → 写回原变量名',
      '熟练使用复合赋值运算符 +=、-=、*=、/=',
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
        heading: '2. 复合赋值运算符速查表',
        paragraphs: [
          '「读取旧值 → 运算 → 写回自己」在编程里极常见，Python 提供了简洁的**复合赋值运算符**：',
        ],
        table: {
          headers: ['简写写法', '等价完整写法', '常见场景'],
          rows: [
            ['`stock -= 2`', '`stock = stock - 2`', '卖出库存、扣减余额'],
            ['`stock += 3`', '`stock = stock + 3`', '进货补库、计数器加 1'],
            ['`price *= 2`', '`price = price * 2`', '金额翻倍'],
            ['`total /= 2`', '`total = total / 2`', '对半平分（结果为 float）'],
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
    takeaway: '更新变量记住三步：先读等号右边旧值，再算出新结果，最后把原名字改指向新值；常用 += / -= 简写。',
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
        code: {
          caption: '用不同变量名分开保存「昨日实收」与「今日新报价」',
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
};
