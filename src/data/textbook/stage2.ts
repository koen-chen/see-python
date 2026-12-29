import type { TextbookLesson } from '../../types';

export const TEXTBOOK_STAGE2: Record<number, TextbookLesson> = {
  // ==================== 第 5 章：for 循环、range() 与累加器（Ep 21-25） ====================
  21: {
    episodeId: 21,
    summaryOneLiner:
      '学会用 for 循环逐个遍历 range(stop)、字符串与列表，把重复动作只写一遍，由序列长度自动决定执行轮数。',
    cityConnection:
      '漫游第 5 站「路灯控制塔」（`streetlights.py`）：整条街有几十盏路灯，靠手工复制粘贴 print 既容易漏又难改；用 `for` 搭配 `range()`，一次就能按编号点亮整排路灯。',
    objectives: [
      '掌握 `for 变量 in 可迭代对象:` 的基本语法与缩进规则',
      '理解 `range(stop)` 生成从 `0` 到 `stop - 1` 的整数序列，以及 `range(0)` 执行 0 轮的边界',
      '能够用 `for` 遍历 `range()`、字符串（`str`）和列表（`list`）三种常见对象',
    ],
    syntaxCards: [
      { syntax: 'for x in range(n):', meaning: '循环 n 次，循环变量 x 依次取 0, 1, ..., n-1' },
      { syntax: 'for ch in "ABC":', meaning: '逐个字符遍历字符串，依次取出 "A"、"B"、"C"' },
      { syntax: 'for item in lst:', meaning: '逐个元素遍历列表，每轮取出列表里的下一项' },
    ],
    sections: [
      {
        heading: '1. for 循环与 range(stop)：把重复动作只写一遍',
        paragraphs: [
          '在 Python 中，**`for` 循环**用来依次取出一个序列（可迭代对象）中的每个元素，并重复执行缩进块里的代码。',
          '配合内置函数 `range(stop)` 时，它会生成从 **`0` 开始、到 `stop - 1` 结束**的连续整数，总共恰好 `stop` 个数；如果 `stop` 为 `0` 或负数，序列为空，循环体一次也不执行。',
        ],
        code: {
          caption: '点亮 3 盏路灯，并验证 range(0) 的空循环行为',
          code: `for lamp in range(3):
    print("点亮", lamp)

total = 0
for lamp in range(0):
    total = total + 1
print("空循环计数:", total)`,
          output: `点亮 0
点亮 1
点亮 2
空循环计数: 0`,
        },
      },
      {
        heading: '2. for 不仅能遍历 range，还能直接遍历字符串和列表',
        paragraphs: [
          '只要对象是**可迭代的（Iterable）**，都可以直接放进 `for ... in ...` 里，无需手动维护下标：',
        ],
        table: {
          headers: ['遍历对象', '示例代码', '每轮取出的值'],
          rows: [
            ['`range(stop)`', '`for i in range(3):`', '`0`、`1`、`2`（共 3 轮）'],
            ['字符串 `str`', '`for ch in "灯塔":`', '`"灯"`、`"塔"`（逐字取出）'],
            ['列表 `list`', '`for zone in ["东区", "西区"]:`', '`"东区"`、`"西区"`（逐项取出）'],
          ],
        },
        code: {
          caption: '用 for 遍历路灯编号字符与巡检区域列表',
          code: `for ch in "AB":
    print("线路:", ch)

for zone in ["北街", "南街"]:
    print("巡检:", zone)`,
          output: `线路: A
线路: B
巡检: 北街
巡检: 南街`,
        },
      },
    ],
    mistakes: [
      {
        title: '漏写冒号或循环体没有缩进',
        wrongCode: `for lamp in range(3)
print("点亮", lamp)   # SyntaxError / IndentationError`,
        rightCode: `for lamp in range(3):
    print("点亮", lamp)`,
        reason: 'for 语句行末必须加英文冒号 `:`，属于循环体的每一行代码都必须向右缩进 4 个空格。',
      },
      {
        title: '误以为 range(3) 会包含 3',
        wrongCode: `# 想打印 1, 2, 3，却写了 range(3)
for lamp in range(3):
    print(lamp)       # 实际输出 0, 1, 2`,
        rightCode: `# range(3) 产出 0, 1, 2；若要 1~3 可用 lamp + 1 或 range(1, 4)
for lamp in range(3):
    print(lamp + 1)`,
        reason: 'range(stop) 默认从 0 起算、到 stop - 1 截止，总共 stop 轮，不包含 stop 本身。',
      },
    ],
    exercises: [
      {
        id: 'ex-021-1',
        title: '练习 1：点亮前 4 盏编号路灯并统计总数',
        goal: '用 `for lamp in range(4):` 依次打印 `点亮 0` 到 `点亮 3`，并用变量 `count` 统计共点亮了几盏，最后打印 `总计: 4`。',
        starterCode: `count = 0
# 用 for lamp in range(4): 点亮每盏灯并累计 count

print("总计:", count)`,
        solutionCode: `count = 0
for lamp in range(4):
    print("点亮", lamp)
    count = count + 1
print("总计:", count)`,
        expectedOutput: `点亮 0
点亮 1
点亮 2
点亮 3
总计: 4`,
      },
    ],
    takeaway: 'for 循环配合 range(stop)、字符串或列表，把重复动作只写一遍；range(n) 从 0 到 n - 1 共执行 n 轮，range(0) 执行 0 轮。',
  },

  22: {
    episodeId: 22,
    summaryOneLiner:
      '掌握 range(start, stop) 的「左闭右开」区间规律：包含起点 start、排除终点 stop，要取到 n 时终点写成 n + 1。',
    cityConnection:
      '路灯控制塔的街道编号从 1 号开始、到 10 号结束；如果直接写 `range(1, 10)`，第 10 号路灯就会一直黑着。',
    objectives: [
      '理解 `range(start, stop)` 生成的数学区间 `[start, stop)`（含头不含尾）',
      '熟练运用 `range(1, n + 1)` 覆盖从 `1` 到 `n` 的完整自然数编号',
      '能快速心算 `range(start, stop)` 的元素个数：`max(0, stop - start)`',
    ],
    syntaxCards: [
      { syntax: 'range(start, stop)', meaning: '生成 start, start+1, ..., stop-1（包含 start，不含 stop）' },
      { syntax: 'range(1, n + 1)', meaning: '从 1 开始一直取到 n（含 n），共 n 个整数' },
    ],
    sections: [
      {
        heading: '1. 左闭右开：为什么 10 号路灯漏亮了？',
        paragraphs: [
          'Python 几乎所有区间操作（`range()`、字符串切片、列表切片）都统一采用**左闭右开 `[start, stop)`** 规则：起点 `start` 在内，终点 `stop` 在外。',
          '这样设计的两大好处：一是元素个数直接等于 `stop - start`（例如 `range(5, 9)` 恰好有 `9 - 5 = 4` 个数）；二是相邻两段 `range(1, 5)` 和 `range(5, 9)` 无缝衔接，既不重叠也不遗漏。',
        ],
        table: {
          headers: ['写法', '生成的编号', '数量（stop - start）', '说明'],
          rows: [
            ['`range(1, 10)`', '`1, 2, ..., 9`', '`9`', '少了 10 号灯 ❌'],
            ['`range(1, 11)`', '`1, 2, ..., 10`', '`10`', '覆盖 1~10 号灯 ✅'],
            ['`range(5, 9)`', '`5, 6, 7, 8`', '`4`', '中段巡检 5~8 号灯'],
            ['`range(5, 5)`', '空序列', '`0`', '起点等于终点，执行 0 轮'],
          ],
        },
      },
      {
        heading: '2. 对比排查与变量化终点',
        paragraphs: [
          '实际写程序时，路灯总数通常保存在变量 `total` 里，因此要写成 `range(1, total + 1)`，这样不管街道是 5 盏还是 50 盏，末尾那一盏都不会漏。',
        ],
        code: {
          caption: '用 total + 1 保证最后一盏灯必亮',
          code: `total = 4
for lamp in range(1, total + 1):
    print("开启路灯:", lamp)`,
          output: `开启路灯: 1
开启路灯: 2
开启路灯: 3
开启路灯: 4`,
        },
      },
    ],
    mistakes: [
      {
        title: '把终点写成 total 导致差一错误（Off-by-one）',
        wrongCode: `total = 10
for lamp in range(1, total):
    print(lamp)   # 只打印到 9，10 号灯漏亮`,
        rightCode: `total = 10
for lamp in range(1, total + 1):
    print(lamp)   # 完整打印 1 到 10`,
        reason: 'range(start, stop) 严格排除 stop，要包含最后一个编号 total，必须将终点设为 total + 1。',
      },
    ],
    exercises: [
      {
        id: 'ex-022-1',
        title: '练习 1：巡检 5 号到 8 号中段路灯',
        goal: '使用 `range(start, stop)` 依次打印 5、6、7、8 四个路灯编号（包含 8 号），每行一个数字。',
        starterCode: `# 请补全 range 的起点和终点，打印 5 到 8（含 8）
for lamp in range(5, 8):
    print(lamp)`,
        solutionCode: `for lamp in range(5, 9):
    print(lamp)`,
        expectedOutput: `5
6
7
8`,
      },
    ],
    takeaway: 'range(start, stop) 遵循左闭右开：包含起点、排除终点；每次加 1 时，想取到 n 就把终点写成 n + 1。',
  },

  23: {
    episodeId: 23,
    summaryOneLiner:
      '掌握 range(start, stop, step) 的步长控制：用正步长做奇偶筛选与等差跳步，用负步长（如 range(10, 0, -1)）实现倒序巡检。',
    cityConnection:
      '马路左边是单号路灯（1, 3, 5...），右边是双号路灯（2, 4, 6...），深夜收班还要从高编号倒序熄灯——三个参数的 `range()` 一次搞定。',
    objectives: [
      '掌握 `range(start, stop, step)` 三个整数参数的含义与奇偶筛选写法',
      '学会使用负步长（如 `range(10, 0, -1)`、`range(10, 0, -2)`）实现倒序遍历',
      '避开步长为 `0`（`ValueError`）和起点/终点与步长方向相反（空序列）两类常见坑',
    ],
    syntaxCards: [
      { syntax: 'range(1, 11, 2)', meaning: '从 1 起步、步长 2、小于 11：产出 1, 3, 5, 7, 9（单号）' },
      { syntax: 'range(2, 11, 2)', meaning: '从 2 起步、步长 2、小于 11：产出 2, 4, 6, 8, 10（双号）' },
      { syntax: 'range(10, 0, -1)', meaning: '负步长倒序：从 10 递减到 1（包含 10，不含 0）' },
    ],
    sections: [
      {
        heading: '1. 正步长跳步与单双号分侧巡检',
        paragraphs: [
          '`range(start, stop, step)` 的第 3 个参数 `step` 表示每次前进的**步长**（默认为 `1`）。三个参数都**必须是整数**，且 `step` **不能为 `0`**。',
          '起点决定奇偶，步长 `2` 决定每次跨两盏灯：从 `1` 起步得到单号，从 `2` 起步得到双号。',
        ],
        code: {
          caption: '分侧巡检 1~6 号单双路灯',
          code: `print("单号:", list(range(1, 7, 2)))
print("双号:", list(range(2, 7, 2)))`,
          output: `单号: [1, 3, 5]
双号: [2, 4, 6]`,
        },
      },
      {
        heading: '2. 负步长倒序遍历：起点要比终点大',
        paragraphs: [
          '当 `step < 0` 时，`range()` 从大往小递减，依然遵守**包含 `start`、排除 `stop`** 的规则。因此想从 `10` 倒数到 `1`，终点要写成 `0`（而不是 `1`）。',
        ],
        table: {
          headers: ['表达式', '产出序列', '方向与说明'],
          rows: [
            ['`range(5, 0, -1)`', '`5, 4, 3, 2, 1`', '倒计时到 1，不含 0'],
            ['`range(10, 0, -2)`', '`10, 8, 6, 4, 2`', '倒序巡检双号灯'],
            ['`range(1, 10, -1)`', '空序列 `[]`', '起点 < 终点却往回走，0 轮'],
            ['`range(1, 10, 0)`', '报错 `ValueError`', '步长绝不能为 0'],
          ],
        },
        code: {
          caption: '从 10 号到 2 号倒序巡检双号路灯',
          code: `for lamp in range(10, 0, -2):
    print("倒序熄灯:", lamp)`,
          output: `倒序熄灯: 10
倒序熄灯: 8
倒序熄灯: 6
倒序熄灯: 4
倒序熄灯: 2`,
        },
      },
    ],
    mistakes: [
      {
        title: '倒序遍历时忘记把起点设得比终点大',
        wrongCode: `for i in range(1, 5, -1):
    print(i)   # 什么都不输出，因为 1 往回走永远到不了 5`,
        rightCode: `for i in range(5, 0, -1):
    print(i)   # 输出 5, 4, 3, 2, 1`,
        reason: '负步长要求 start > stop 才会执行；如果想要包含 1，stop 必须写成 0。',
      },
      {
        title: '给 range() 传入小数步长或 0',
        wrongCode: `range(1, 10, 0)    # ValueError: range() arg 3 must not be zero
range(1, 5, 0.5)   # TypeError: 'float' object cannot be interpreted as an integer`,
        rightCode: `range(1, 10, 2)`,
        reason: 'range() 只接受整数参数，且步长不可为 0。',
      },
    ],
    exercises: [
      {
        id: 'ex-023-1',
        title: '练习 1：倒序关闭 9 号到 1 号单号路灯',
        goal: '使用负步长 `range(start, stop, step)` 从 9 倒序打印到 1 的所有单号路灯（9, 7, 5, 3, 1），每行一个数字。',
        starterCode: `# 请用负步长 range 倒序输出 9, 7, 5, 3, 1
for lamp in range(9, 1, -2):
    print(lamp)`,
        solutionCode: `for lamp in range(9, 0, -2):
    print(lamp)`,
        expectedOutput: `9
7
5
3
1`,
      },
    ],
    takeaway: 'range(start, stop, step) 三参皆为整数且 step ≠ 0；正步长递增、负步长递减，始终包含 start、排除 stop。',
  },

  24: {
    episodeId: 24,
    summaryOneLiner:
      '掌握循环中「计数器」与「累加器」的标准写法：初始值必须放在循环外面，循环内每次加 1 数个数、加当前值求总和。',
    cityConnection:
      '巡检 5 盏路灯后，控制塔报表却显示只查了 1 盏——原来把 `checked = 0` 写进了循环体里，每查一盏就把账本清零重记！',
    objectives: [
      '分清「在循环外初始化」与「在循环内反复归零」的执行差异',
      '区分计数器（`count += 1`）与累加器（`total += val`）的语义与常见用途',
      '能用逐轮状态追踪表排查循环统计结果偏小或恒为 1 的 Bug',
    ],
    syntaxCards: [
      { syntax: 'count = 0\nfor x in seq:\n    count += 1', meaning: '计数器模式：循环外归零，每轮加 1 统计次数' },
      { syntax: 'total = 0\nfor x in seq:\n    total += x', meaning: '累加器模式：循环外归零，每轮加上当前数值求总和' },
    ],
    sections: [
      {
        heading: '1. 初始值放错位置：为什么 5 盏灯只数出 1 盏？',
        paragraphs: [
          '循环体内的每一行代码，都会在**每一轮**从头再执行一遍。如果把 `checked = 0` 放在 `for` 里面，第 1 轮归零加 1 得 `1`，第 2 轮又归零加 1 还是 `1`……跑完 5 轮只剩最后一轮的 `1`。',
        ],
        table: {
          headers: ['轮次（lamp）', '错误写法（循环内归零）', '正确写法（循环外归零）', '累加器 `total_kwh += lamp`'],
          rows: [
            ['循环前', '未定义', '`checked = 0`', '`total_kwh = 0`'],
            ['第 1 轮（`1`）', '`0 → 1`', '`0 → 1`', '`0 → 1`'],
            ['第 2 轮（`2`）', '`0 → 1` ❌ 被清零', '`1 → 2`', '`1 → 3`'],
            ['第 5 轮（`5`）', '`0 → 1` ❌', '`4 → 5` ✅', '`10 → 15` ✅'],
          ],
        },
      },
      {
        heading: '2. 计数器与累加器的标准模板',
        paragraphs: [
          '在循环外先准备好初始值（求和/计数从 `0` 开始，求连乘积则从 `1` 开始），在循环内用 `+=` 持续更新，循环结束后再打印最终结果。',
        ],
        code: {
          caption: '同时统计巡检盏数与总耗电量（1+2+3+4+5）',
          code: `checked = 0
total_kwh = 0
for lamp in range(1, 6):
    checked += 1
    total_kwh += lamp

print("巡检盏数:", checked)
print("总耗电量:", total_kwh)`,
          output: `巡检盏数: 5
总耗电量: 15`,
        },
      },
    ],
    mistakes: [
      {
        title: '把计数器/累加器初始化语句写进循环体',
        wrongCode: `for lamp in range(1, 6):
    checked = 0
    checked += 1
print(checked)   # 恒输出 1`,
        rightCode: `checked = 0
for lamp in range(1, 6):
    checked += 1
print(checked)   # 输出 5`,
        reason: '放在循环体内的初始化语句每轮都会重置变量，必须提到 for 语句之前。',
      },
      {
        title: '把最终 print() 缩进到循环体里导致重复打印',
        wrongCode: `total = 0
for x in range(1, 4):
    total += x
    print(total)   # 会依次输出 1、3、6 三行`,
        rightCode: `total = 0
for x in range(1, 4):
    total += x
print(total)       # 只输出最终总和 6`,
        reason: '只在全部轮次结束后输出汇总结果时，print() 必须取消缩进放到循环外部。',
      },
    ],
    exercises: [
      {
        id: 'ex-024-1',
        title: '练习 1：统计 1~10 号中所有偶号路灯的盏数与编号总和',
        goal: '遍历 `range(2, 11, 2)`，用计数器 `even_count` 数出偶号灯数量，用累加器 `even_sum` 求它们的编号之和，循环结束后分两行打印两者。',
        starterCode: `even_count = 0
even_sum = 0
# 遍历 2, 4, 6, 8, 10 并更新 even_count 与 even_sum

print(even_count)
print(even_sum)`,
        solutionCode: `even_count = 0
even_sum = 0
for lamp in range(2, 11, 2):
    even_count += 1
    even_sum += lamp
print(even_count)
print(even_sum)`,
        expectedOutput: `5
30`,
      },
    ],
    takeaway: '计数器与累加器的初始值必须在循环外定义；循环内加 1 数个数、加当前值求总和，汇总输出放在循环外。',
  },

  25: {
    episodeId: 25,
    summaryOneLiner:
      '综合运用分组计数与边界验收交付 streetlights.py，并掌握嵌套循环、for ... else 与 pass 占位符三大进阶结构。',
    cityConnection:
      '路灯控制塔交付站（`streetlights.py`）：用 9 盏灯（奇数）、1 盏灯和 0 盏灯验收单双侧分组计数，同时巡检「多条街道 × 多盏路灯」的二维网格。',
    objectives: [
      '掌握单双分组计数 + 总数闭环核对（`odd_count + even_count == total`）的边界验收法',
      '理解嵌套 `for` 循环的执行顺序（外层走 1 步，内层走完一整轮）',
      '了解 `for ... else`（未触发 `break` 正常结束时执行）与空语句占位符 `pass` 的用法',
    ],
    syntaxCards: [
      { syntax: 'for row in ...:\n    for col in ...:', meaning: '嵌套循环：外层每前进 1 轮，内层完整遍历一遍' },
      { syntax: 'for x in seq:\n    ...\nelse:\n    ...', meaning: 'for ... else：循环完整跑完且未被 break 中断时，才执行 else' },
      { syntax: 'pass', meaning: '空操作占位符：语法需要缩进块但暂不写逻辑时用来防止报错' },
    ],
    sections: [
      {
        heading: '1. 单双侧分组计数与边界验收（streetlights.py）',
        paragraphs: [
          '当一条街有奇数盏灯（例如 `total = 9`）时，如果终点误写成 `total` 而不是 `total + 1`，第 9 号单号灯就会漏计，导致 `odd_count + even_count == 8 != 9`。用 `odd_count + even_count == total` 做自动核对，哪怕 `total = 1` 或 `total = 0` 也能一次验出真伪。',
        ],
        code: {
          caption: 'streetlights.py 核心逻辑与闭环验收',
          code: `total = 9
odd_count = 0
for lamp in range(1, total + 1, 2):
    odd_count += 1
even_count = 0
for lamp in range(2, total + 1, 2):
    even_count += 1
print(odd_count, even_count, odd_count + even_count == total)`,
          output: `5 4 True`,
        },
      },
      {
        heading: '2. 嵌套循环、for ... else 与 pass',
        paragraphs: [
          '需要按「街道 → 路灯」两级结构巡检时，把一个 `for` 放进另一个 `for` 里面，就构成**嵌套循环**。',
          'Python 还支持独特的 **`for ... else`** 语法：只有当循环**正常走完所有元素、没有被 `break` 提前打断**时，才会执行 `else` 块，非常适合写“全部检查无异常”或“未找到目标”。而 **`pass`** 则用于在先搭框架、后补逻辑时充当合法空语句。',
        ],
        code: {
          caption: '嵌套循环巡检 + for ... else 全检通过提示 + pass 占位',
          code: `for street in range(1, 3):
    for lamp in range(1, 3):
        print(f"{street}街-{lamp}号")

for status in ["正常", "正常"]:
    if status == "故障":
        print("发现故障")
        break
    else:
        pass
else:
    print("全线正常")`,
          output: `1街-1号
1街-2号
2街-1号
2街-2号
全线正常`,
        },
      },
    ],
    mistakes: [
      {
        title: '误以为 for ... else 在循环结束后总会执行',
        wrongCode: `# 误以为 break 之后也会走 else
for x in [1, 2, 3]:
    if x == 2:
        break
else:
    print("这里不会执行！")`,
        rightCode: `# else 仅在没有触发 break 时执行，适合做“全部未命中”收尾
for x in [1, 3, 5]:
    if x == 2:
        break
else:
    print("未找到 2")`,
        reason: 'for ... else 中的 else 含义是“no break（未中途跳出）”，一旦执行了 break 就会直接跳过 else。',
      },
    ],
    exercises: [
      {
        id: 'ex-025-1',
        title: '练习 1：验收 1 盏灯边界并输出 streetlights 核对报告',
        goal: '设 `total = 1`，分别用 `range(1, total + 1, 2)` 和 `range(2, total + 1, 2)` 统计单双侧盏数 `odd_count` 和 `even_count`，分四行打印 `odd_count`、`even_count`、两者之和，以及 `odd_count + even_count == total`。',
        starterCode: `total = 1
odd_count = 0
# 统计单号灯

even_count = 0
# 统计双号灯

print(odd_count)
print(even_count)
print(odd_count + even_count)
print(odd_count + even_count == total)`,
        solutionCode: `total = 1
odd_count = 0
for lamp in range(1, total + 1, 2):
    odd_count += 1
even_count = 0
for lamp in range(2, total + 1, 2):
    even_count += 1
print(odd_count)
print(even_count)
print(odd_count + even_count)
print(odd_count + even_count == total)`,
        expectedOutput: `1
0
1
True`,
      },
    ],
    takeaway: '分组计数用 total + 1 保住末尾并用合计闭环校验；嵌套循环处理多维组合，for ... else 负责“未 break 正常结束”的收尾，pass 用于语法占位。',
  },

  // ==================== 第 6 章：while 循环、break 与 continue（Ep 26-30） ====================
  26: {
    episodeId: 26,
    summaryOneLiner:
      '掌握 while 条件循环「先判断、再执行」的流程与 while ... else 语法，学会处理事前未知轮数的持续等待场景。',
    cityConnection:
      '漫游第 6 站「公交总站」（`shuttle.py`）：发车不按固定次序，而是“只要车上不满 4 人就继续等客”——这种看条件决定是否继续的循环，正是 `while` 的主场。',
    objectives: [
      '理解 `while 条件:` 每轮开始前先判断条件，初始为 `False` 时循环体 0 次执行',
      '分清何时优先选 `for`（次数或序列已知）与何时选 `while`（按条件持续等待）',
      '掌握 `while ... else` 在条件变为 `False` 正常退出时的执行时机',
    ],
    syntaxCards: [
      { syntax: 'while 条件:', meaning: '只要条件为 True 就重复执行循环体；首次即为 False 则直接跳过' },
      { syntax: 'while 条件:\n    ...\nelse:\n    ...', meaning: '当条件自然变为 False（未被 break 中断）时执行 else 块' },
    ],
    sections: [
      {
        heading: '1. while 的执行流程：先验票，再上车',
        paragraphs: [
          '每次准备进入 `while` 循环体前，Python 都会重新计算条件表达式：结果为 `True` 就执行一遍循环体，再回到顶部重新判断；一旦结果为 `False`，立即跳出循环执行后续代码。',
          '因此，如果一开始车上就已经有 `4` 人（`riders < 4` 为 `False`），循环体会**一次也不执行**。',
        ],
        code: {
          caption: '对比车上已有 2 人与已有 4 人时的 while 行为',
          code: `riders = 2
while riders < 4:
    riders += 1
    print("上车后人数:", riders)
print("发车人数:", riders)

riders = 4
while riders < 4:
    riders += 1
    print("不会执行")
print("直接发车:", riders)`,
          output: `上车后人数: 3
上车后人数: 4
发车人数: 4
直接发车: 4`,
        },
      },
      {
        heading: '2. while ... else 与 for / while 选型对照',
        paragraphs: [
          '与 `for ... else` 类似，`while ... else` 的 `else` 块会在循环条件变为 `False`、**正常结束（未遇 `break`）**时执行，适合写满员发车广播。',
        ],
        table: {
          headers: ['维度', '`for` 循环', '`while` 循环'],
          rows: [
            ['适用场景', '已知遍历序列或明确次数', '不知轮数，需按实时条件决定何时停'],
            ['状态推进', '自动取出下一个元素', '必须由程序员在循环体内手动更新状态'],
            ['`else` 触发', '序列遍历完且未 `break`', '条件变为 `False` 且未 `break`'],
          ],
        },
        code: {
          caption: '用 while ... else 在满员时自动广播发车',
          code: `riders = 2
while riders < 4:
    riders += 1
else:
    print("已满员，准时发车:", riders)`,
          output: `已满员，准时发车: 4`,
        },
      },
    ],
    mistakes: [
      {
        title: '边界符号写错（<= 写成 < 或相反）导致多跑或少跑一轮',
        wrongCode: `riders = 0
while riders <= 4:   # riders 为 4 时仍会再加 1，变成 5 人超载！
    riders += 1
print(riders)        # 5`,
        rightCode: `riders = 0
while riders < 4:    # 满 4 人即停
    riders += 1
print(riders)        # 4`,
        reason: '写 while 条件时要代入边界值检查：riders == 4 时应停止，所以条件必须是 riders < 4。',
      },
    ],
    exercises: [
      {
        id: 'ex-026-1',
        title: '练习 1：统计从 0 人等到 3 人的候车轮数',
        goal: '初始 `riders = 0`、`waits = 0`，用 `while riders < 3:` 每轮让 `riders` 和 `waits` 各加 1，最后打印 `waits` 和 `riders`（空格分隔）。',
        starterCode: `riders = 0
waits = 0
# 用 while 循环等到 3 人

print(waits, riders)`,
        solutionCode: `riders = 0
waits = 0
while riders < 3:
    riders += 1
    waits += 1
print(waits, riders)`,
        expectedOutput: `3 3`,
      },
    ],
    takeaway: 'while 每轮先判条件再执行，初始为假直接跳过；条件自然变假且未 break 时会触发 while ... else。',
  },

  27: {
    episodeId: 27,
    summaryOneLiner:
      '学会分析 while 循环终止条件与状态更新方向，快速定位并修复「忘记更新」或「反向更新」引起的死循环。',
    cityConnection:
      '公交总站的候车大屏卡在“本轮人数: 2”不动了！在限步模拟器里检查为什么 `riders < 4` 永远为真，把状态更新改回逼近终点的正确方向。',
    objectives: [
      '掌握死循环的两大元凶：忘记更新条件依赖的变量、或更新方向背离终止条件',
      '学会在调试阶段加「安全限步（`steps < 3`）」把潜在死循环变成可控演练',
      '养成写完 `while` 后立刻检查「状态怎么变、何时变假」的习惯',
    ],
    syntaxCards: [
      { syntax: 'while cond and steps < 3:', meaning: '调试限步保护：防止排查死循环时把程序卡死' },
      { syntax: 'riders = riders + 1', meaning: '正向逼近终止条件 riders < 4，确保循环可结束' },
    ],
    sections: [
      {
        heading: '1. 死循环排查三问',
        paragraphs: [
          '写 `while` 循环最常见的事故是**死循环（Infinite Loop）**——条件永远为 `True`，程序停不下来。排查时按顺序问自己三个问题：',
        ],
        bullets: [
          '**条件依赖谁？** 例如 `while riders < 4:` 依赖的是 `riders`。',
          '**循环体里改它了吗？** 如果只改了 `steps` 没改 `riders`，`riders` 纹丝不动就会死循环。',
          '**改的方向对吗？** `riders` 初始为 `2`、目标 `>= 4`，若错写成 `riders -= 1`，会越走越远（`1 → 0 → -1`），同样永远停不下来。',
        ],
        table: {
          headers: ['情况', '循环体写法', '变化轨迹（起于 2）', '能否到达 riders >= 4'],
          rows: [
            ['忘记更新', '只 `print(riders)`', '`2 → 2 → 2 ...`', '❌ 死循环'],
            ['方向写反', '`riders -= 1`', '`2 → 1 → 0 → -1 ...`', '❌ 越跑越远'],
            ['正确逼近', '`riders += 1`', '`2 → 3 → 4`', '✅ 2 轮后正常终止'],
          ],
        },
      },
      {
        heading: '2. 用限步模拟器安全复现并修复',
        paragraphs: [
          '调试可疑循环时，可以临时加上 `and steps < 3` 限制最多跑 3 轮，观察变量走势就能立刻锁定病根。',
        ],
        code: {
          caption: '限步复现「忘记更新」与「正向修复」对比',
          code: `# 限步复现：riders 没更新，3 轮后依然是 2
riders = 2
steps = 0
while riders < 4 and steps < 3:
    steps += 1
print("未更新三轮后:", riders)

# 正确修复：正向更新 riders += 1
riders = 2
while riders < 4:
    riders += 1
print("修复后发车:", riders)`,
          output: `未更新三轮后: 2
修复后发车: 4`,
        },
      },
    ],
    mistakes: [
      {
        title: '循环体内更新了无关变量或减错了方向',
        wrongCode: `riders = 2
steps = 0
while riders < 4 and steps < 3:
    riders -= 1   # 方向反了，人数变成负数！
    steps += 1`,
        rightCode: `riders = 2
while riders < 4:
    riders += 1   # 向终止阈值 4 逼近`,
        reason: '每次迭代必须让条件状态朝终止边界单调靠近，否则条件永远不会变假。',
      },
    ],
    exercises: [
      {
        id: 'ex-027-1',
        title: '练习 1：修复倒计时发车脚本的更新方向',
        goal: '下面代码想从 `countdown = 3` 倒数到 `1`（每行输出当前数字），结束后打印 `发车!`。请补上正确的状态更新语句，避免死循环。',
        starterCode: `countdown = 3
while countdown > 0:
    print(countdown)
    # 请补上一行正确方向的状态更新，避免死循环
    break
print("发车!")`,
        solutionCode: `countdown = 3
while countdown > 0:
    print(countdown)
    countdown -= 1
print("发车!")`,
        expectedOutput: `3
2
1
发车!`,
      },
    ],
    takeaway: 'while 循环要能正常结束，循环体内必须更新条件所依赖的状态，且更新方向确实逼近终止条件。',
  },

  28: {
    episodeId: 28,
    summaryOneLiner:
      '掌握 break 语句：在满足紧急条件时立刻跳出当前最内层循环，跳过本轮剩余语句与后续轮次，直接执行循环后的收尾代码。',
    cityConnection:
      '公交总站里刚上完 2 位乘客，调度员突然下达“发车”指令——用 `break` 立即结束候车循环，关门发车，不再接待指令后面的乘客。',
    objectives: [
      '理解 `break` 的作用范围：立即终止当前最内层循环，但循环外后续语句照常执行',
      '看清 `break` 在首轮就触发（0 人上车直接发车）的边界表现',
      '记住 `break` 跳出循环时会跳过配对的 `for ... else` / `while ... else`',
    ],
    syntaxCards: [
      { syntax: 'if event == "发车":\n    break', meaning: '满足条件立即终止当前这层循环，跳到循环体之后' },
      { syntax: 'for a in ...:\n    for b in ...:\n        break', meaning: '嵌套循环中的 break 只跳出最内层循环，外层照常继续' },
    ],
    sections: [
      {
        heading: '1. 没有 break vs 加上 break 的区别',
        paragraphs: [
          '如果只写 `if event == "发车": print(...)` 而不写 `break`，循环打印完提示后还会继续往下读取后面的 `"上车"` 事件，导致车已经说发车了却又多塞进一位乘客。',
          '加上 `break` 后，程序立刻离开循环，既不执行本轮 `break` 后面的代码，也不再处理列表剩余元素。',
        ],
        code: {
          caption: '收到“发车”指令立即 break，不再统计后续上车',
          code: `riders = 0
for event in ["上车", "上车", "发车", "上车"]:
    if event == "发车":
        print("收到提前发车指令")
        break
    riders += 1
print("最终发车人数:", riders)
print("关闭车门，发车")`,
          output: `收到提前发车指令
最终发车人数: 2
关闭车门，发车`,
        },
      },
      {
        heading: '2. 多层嵌套时 break 只跳出「最内层」',
        paragraphs: [
          '在嵌套循环中，内层的 `break` **只会结束当前最内层那一个循环**，外层循环会继续进入下一轮。',
        ],
        code: {
          caption: '内层 break 只结束当前线路，外层继续巡检下一条线',
          code: `for line in [1, 2]:
    for stop in ["A", "停运", "B"]:
        if stop == "停运":
            break
        print(f"{line}号线-{stop}")`,
          output: `1号线-A
2号线-A`,
        },
      },
    ],
    mistakes: [
      {
        title: '把统计代码写在 break 之前或忘记写 break',
        wrongCode: `riders = 0
for event in ["上车", "发车", "上车"]:
    if event == "发车":
        print("提前发车")   # 漏写 break，后面的上车仍会被算入！
    else:
        riders += 1
print(riders)              # 输出 2（错误，应为 1）`,
        rightCode: `riders = 0
for event in ["上车", "发车", "上车"]:
    if event == "发车":
        print("提前发车")
        break
    riders += 1
print(riders)              # 输出 1`,
        reason: '缺少 break 时循环会继续扫描剩余事件；触发停止指令必须用 break 显式退出。',
      },
    ],
    exercises: [
      {
        id: 'ex-028-1',
        title: '练习 1：遇到“发车”立刻停客并输出最终人数',
        goal: '遍历 `events = ["上车", "上车", "上车", "发车", "上车"]`，遇到 `"发车"` 立即 `break`，否则 `riders += 1`，循环结束后打印 `最终人数:` 和 `riders`。',
        starterCode: `events = ["上车", "上车", "上车", "发车", "上车"]
riders = 0
for event in events:
    # 遇到 "发车" 立刻 break，否则 riders += 1
    pass
print("最终人数:", riders)`,
        solutionCode: `events = ["上车", "上车", "上车", "发车", "上车"]
riders = 0
for event in events:
    if event == "发车":
        break
    riders += 1
print("最终人数:", riders)`,
        expectedOutput: `最终人数: 3`,
      },
    ],
    takeaway: 'break 立即终止当前最内层循环，跳过本轮剩余代码和后续轮次，直接继续执行循环之后的语句。',
  },

  29: {
    episodeId: 29,
    summaryOneLiner:
      '掌握 continue 语句：只跳过本轮剩余代码并立刻进入下一轮；通过对比 break，记住「在 while 里状态更新要写在 continue 之前」。',
    cityConnection:
      '公交总站车门前既有上车乘客，也有只是来问路的市民：问路的人不计入上车人数，但车门不能关，还要继续接待下一位——这正是 `continue` 与 `break` 的根本区别。',
    objectives: [
      '分清 `continue`（跳过本轮，继续下一轮）与 `break`（彻底终止整层循环）的本质区别',
      '能在处理混合事件流时用 `continue` 过滤无关项',
      '避开 `while` 循环中把计数更新写在 `continue` 之后导致的死循环陷阱',
    ],
    syntaxCards: [
      { syntax: 'if event == "问路":\n    continue', meaning: '跳过本轮余下语句，直接开始下一轮循环判断' },
      { syntax: 'break vs continue', meaning: 'break 结束整个循环；continue 只结束当前这一轮' },
    ],
    sections: [
      {
        heading: '1. 一句话分清 continue 与 break',
        paragraphs: [
          '每次纠结写 `break` 还是 `continue`，先问自己一句：**“处理完眼前这个情况后，还要不要继续处理下一位？”** 要继续就用 `continue`，到此为止就用 `break`。',
        ],
        table: {
          headers: ['语句', '本轮剩余代码', '后续轮次', '公交站台类比'],
          rows: [
            ['`continue`', '跳过不执行', '照常继续下一轮', '指完路送走问路市民，继续迎下一位乘客'],
            ['`break`', '跳过不执行', '全部取消，退出循环', '收到关站/发车指令，立刻关门不再迎客'],
          ],
        },
        code: {
          caption: '同一份事件流，对比 break 与 continue 的结果差异',
          code: `events = ["上车", "问路", "上车"]

# 用 continue：跳过问路，继续接待后面的乘客
handled = 0
riders = 0
for event in events:
    handled += 1
    if event == "问路":
        continue
    riders += 1
print("处理次数:", handled, "上车人数:", riders)`,
          output: `处理次数: 3 上车人数: 2`,
        },
      },
      {
        heading: '2. 高频隐患：while 循环中状态更新必须放在 continue 之前',
        paragraphs: [
          '在 `for` 循环中，Python 会自动帮你把游标推向下一项；但在 `while` 循环中，游标 `idx += 1` 是你手动写的。如果把 `idx += 1` 写在 `continue` 后面，一旦命中 `continue` 就会跳过自增，永远卡在同一个 `"问路"` 上形成死循环！',
        ],
        code: {
          caption: 'while 循环里先推进 idx，再判断 continue',
          code: `events = ["问路", "上车", "问路", "上车"]
idx = 0
riders = 0
while idx < len(events):
    event = events[idx]
    idx += 1          # 务必写在 continue 之前！
    if event == "问路":
        continue
    riders += 1
print("上车人数:", riders)`,
          output: `上车人数: 2`,
        },
      },
    ],
    mistakes: [
      {
        title: '在 while 循环中把索引递增写在 continue 之后',
        wrongCode: `idx = 0
while idx < len(events):
    if events[idx] == "问路":
        continue      # 跳过下面的 idx += 1，永远停在 "问路" 死循环！
    idx += 1`,
        rightCode: `idx = 0
while idx < len(events):
    event = events[idx]
    idx += 1          # 先推进游标，再决定是否跳过本轮
    if event == "问路":
        continue`,
        reason: 'continue 会跳过本轮后面的所有代码，在 while 循环里绝不能让它跳过循环变量的更新。',
      },
    ],
    exercises: [
      {
        id: 'ex-029-1',
        title: '练习 1：过滤全部“问路”，统计总处理次数与上车人数',
        goal: '遍历 `events = ["问路", "上车", "问路", "上车", "问路"]`，每轮 `handled += 1`，遇到 `"问路"` 用 `continue` 跳过，否则 `riders += 1`，最后打印 `handled` 和 `riders`。',
        starterCode: `events = ["问路", "上车", "问路", "上车", "问路"]
handled = 0
riders = 0
for event in events:
    handled += 1
    # 遇到 "问路" 跳过，否则 riders += 1

print("处理次数:", handled, "上车人数:", riders)`,
        solutionCode: `events = ["问路", "上车", "问路", "上车", "问路"]
handled = 0
riders = 0
for event in events:
    handled += 1
    if event == "问路":
        continue
    riders += 1
print("处理次数:", handled, "上车人数:", riders)`,
        expectedOutput: `处理次数: 5 上车人数: 2`,
      },
    ],
    takeaway: 'continue 只跳过本轮剩余代码并进入下一轮，break 彻底退出当前循环；在 while 中务必把状态更新写在 continue 之前。',
  },

  30: {
    episodeId: 30,
    summaryOneLiner:
      '综合运用多退出条件、哨兵值（"关站"）、最大轮数保护（max_rounds）与原因追踪变量，完成公交总站 shuttle.py 验收交付。',
    cityConnection:
      '公交总站交付站（`shuttle.py`）：一辆班车可能因为「满员发车」「提前关站」或「超时发车」三种原因结束候车，缺一不可且绝不能因连续问路卡死。',
    objectives: [
      '学会用复合 `while` 条件同时守护「业务目标（满员）」「最大轮数上限 `max_rounds`」和「输入长度边界」',
      '掌握哨兵值（Sentinel Value，如 `"关站"`）触发 `break` 的标准写法',
      '养成用专门变量（如 `reason`）记录多分支退出原因，并覆盖全部场景做验收的习惯',
    ],
    syntaxCards: [
      { syntax: 'while riders < 4 and rounds < max_rounds and rounds < len(events):', meaning: '三重守门：未满员、未超轮数上限、且还有事件可处理' },
      { syntax: 'if event == "关站":\n    reason = "提前关站"\n    break', meaning: '哨兵值退出：先写明退出原因，再 break 离场' },
    ],
    sections: [
      {
        heading: '1. 三种退出原因如何各司其职',
        paragraphs: [
          '复杂循环往往不止一个出口。清晰的做法是：先给 `reason` 设默认兜底值 `"超时发车"`，再用 `while` 条件管住满员和 `max_rounds` 上限，用 `continue` 跳过 `"问路"`，用哨兵值 `"关站"` 触发 `break` 并改写 `reason`。',
        ],
        table: {
          headers: ['验收场景', '事件序列示例', '触发机制', '最终输出'],
          rows: [
            ['满员发车', '`["上车", "问路", "上车", "上车", "上车", "上车"]`', '`riders == 4`', '`4` / `满员发车`'],
            ['提前关站', '`["上车", "问路", "关站", "上车"]`', '哨兵 `"关站"` + `break`', '`1` / `提前关站`'],
            ['超时发车', '`["问路", "问路", "问路", "问路", "问路", "上车"]`', '`rounds == max_rounds`', '`0` / `超时发车`'],
          ],
        },
      },
      {
        heading: '2. 完整可验收的 shuttle.py 结构',
        paragraphs: [
          '注意 `rounds += 1` 紧跟在取事件之后、`continue` 之前，确保哪怕连续 5 次 `"问路"` 也能在 `max_rounds = 5` 轮后安全超时发车。',
        ],
        code: {
          caption: 'shuttle.py 满员发车验收运行',
          code: `events = ["上车", "问路", "上车", "上车", "上车", "上车"]
riders = 0
rounds = 0
max_rounds = 5
reason = "超时发车"

while riders < 4 and rounds < max_rounds and rounds < len(events):
    event = events[rounds]
    rounds += 1
    if event == "问路":
        continue
    if event == "关站":
        reason = "提前关站"
        break
    riders += 1
    if riders == 4:
        reason = "满员发车"

print(riders)
print(reason)`,
          output: `4
满员发车`,
        },
      },
    ],
    mistakes: [
      {
        title: '忘记设置 max_rounds 或把 rounds += 1 放在 continue 后面',
        wrongCode: `# 连续 5 次 "问路" 且 rounds += 1 在 continue 之后 → 无限死循环
while riders < 4 and rounds < max_rounds:
    event = events[rounds]
    if event == "问路":
        continue
    rounds += 1`,
        rightCode: `while riders < 4 and rounds < max_rounds and rounds < len(events):
    event = events[rounds]
    rounds += 1
    if event == "问路":
        continue`,
        reason: '最大轮数保护只有在“每一轮（包括跳过轮）都递增 rounds”时才能真正起到兜底作用。',
      },
    ],
    exercises: [
      {
        id: 'ex-030-1',
        title: '练习 1：验收“提前关站”哨兵场景',
        goal: '运行含 `"关站"` 哨兵的事件流 `["上车", "问路", "关站", "上车"]`，补全 `"问路"` 跳过与 `"关站"` 提前退出逻辑，最终分两行打印 `riders` 和 `reason`。',
        starterCode: `events = ["上车", "问路", "关站", "上车"]
riders = 0
rounds = 0
max_rounds = 5
reason = "超时发车"

while riders < 4 and rounds < max_rounds and rounds < len(events):
    event = events[rounds]
    rounds += 1
    # 1. 遇到 "问路" 跳过本轮
    # 2. 遇到 "关站" 设置 reason = "提前关站" 并 break
    riders += 1
    if riders == 4:
        reason = "满员发车"

print(riders)
print(reason)`,
        solutionCode: `events = ["上车", "问路", "关站", "上车"]
riders = 0
rounds = 0
max_rounds = 5
reason = "超时发车"

while riders < 4 and rounds < max_rounds and rounds < len(events):
    event = events[rounds]
    rounds += 1
    if event == "问路":
        continue
    if event == "关站":
        reason = "提前关站"
        break
    riders += 1
    if riders == 4:
        reason = "满员发车"

print(riders)
print(reason)`,
        expectedOutput: `1
提前关站`,
      },
    ],
    takeaway: '多退出循环用 while 管满员与 max_rounds 上限、continue 跳过干扰项、哨兵值 + break 处理紧急中断，并用 reason 变量明确记录退出原因。',
  },

  // ==================== 第 7 章：列表（list）、切片与深浅拷贝（Ep 31-35） ====================
  31: {
    episodeId: 31,
    summaryOneLiner:
      '掌握列表（list）的创建（[] / list()）、正负索引访问、空列表安全检查，以及星号解包（first, *rest = lst）。',
    cityConnection:
      '漫游第 7 站「公交站台」（`boarding_list.py`）：站台上按先来后到排起长队，列表能把一串有序的乘客名单装进同一个变量里，随时查队首、查队尾、看长度。',
    objectives: [
      '会用 `[]` 与 `list()` 创建列表，并用 `len()` 查看列表长度',
      '熟练使用正索引（从 `0` 起）与负索引（`-1` 为队尾），并在访问前做空列表检查',
      '学会用星号解包 `first, *rest = queue` 优雅拆出队首与其余候车乘客',
    ],
    syntaxCards: [
      { syntax: 'queue = ["小林", "阿南"]', meaning: '用方括号 [] 创建有序、可修改的列表（空列表可写 [] 或 list()）' },
      { syntax: 'queue[0] / queue[-1]', meaning: '正索引 0 取队首；负索引 -1 取队尾，-2 取倒数第二' },
      { syntax: 'first, *rest = queue', meaning: '星号解包：first 拿第一项，rest 以列表形式接收剩余所有项' },
    ],
    sections: [
      {
        heading: '1. 列表创建、正负索引与空列表防越界',
        paragraphs: [
          '**列表（`list`）**是 Python 最常用的有序容器，既可以写字面量 `["小林", "阿南"]`，也可以用 `list()` 把其他序列转为列表（如 `list(range(3))` 得到 `[0, 1, 2]`）。',
          '列表下标从 `0` 开始，也支持从末尾倒数的负索引；但如果列表为空，直接取 `queue[0]` 或 `queue[-1]` 会立刻抛出 `IndexError`，因此访问前必须先检查 `if queue:` 或 `if len(queue) > 0:`。',
        ],
        table: {
          headers: ['元素', '`"小林"`', '`"阿南"`', '`"周周"`', '`"老陈"`'],
          rows: [
            ['正索引', '`0`', '`1`', '`2`', '`3`'],
            ['负索引', '`-4`', '`-3`', '`-2`', '`-1`'],
          ],
        },
        code: {
          caption: '读取队首、队尾、长度，并在空队时安全兜底',
          code: `queue = ["小林", "阿南", "周周", "老陈"]
print("队首:", queue[0], "队尾:", queue[-1], "总人数:", len(queue))

empty_queue = list()
if empty_queue:
    print("队首:", empty_queue[0])
else:
    print("站台暂时没人")`,
          output: `队首: 小林 队尾: 老陈 总人数: 4
站台暂时没人`,
        },
      },
      {
        heading: '2. 星号解包：一行拆出队首与其余成员',
        paragraphs: [
          '当你想把列表的队首、队尾和中间部分拆进不同变量时，可以在接收变量前加星号 `*`，它会把余下的元素打包成一个新列表（哪怕只剩 0 个也会得到 `[]`）。',
        ],
        code: {
          caption: '用 first, *rest 与 first, *mid, last 拆解候车队列',
          code: `queue = ["小林", "阿南", "周周", "老陈"]
first, *rest = queue
print("排头:", first, "其余:", rest)

head, *middle, tail = queue
print("首尾:", head, tail, "中间:", middle)`,
          output: `排头: 小林 其余: ['阿南', '周周', '老陈']
首尾: 小林 老陈 中间: ['阿南', '周周']`,
        },
      },
    ],
    mistakes: [
      {
        title: '对空列表直接索引或把最后一项下标误写成 len(queue)',
        wrongCode: `queue = ["小林", "阿南"]
print(queue[2])     # IndexError: list index out of range（有效下标为 0, 1）`,
        rightCode: `queue = ["小林", "阿南"]
if queue:
    print(queue[-1])   # 输出 阿南`,
        reason: '长度为 n 的列表最大正索引是 n - 1，取末尾元素最简洁安全的写法是 queue[-1]（先确保非空）。',
      },
    ],
    exercises: [
      {
        id: 'ex-031-1',
        title: '练习 1：用正负索引与星号解包读取候车队列',
        goal: '给定 `queue = ["小林", "阿南", "周周", "老陈"]`，先打印队首和队尾，再用星号解包 `first, *rest = queue` 打印 `rest`。',
        starterCode: `queue = ["小林", "阿南", "周周", "老陈"]
# 1. 打印队首和队尾（空格分隔）
# 2. 用星号解包拆出 first 与 rest，并打印 rest
`,
        solutionCode: `queue = ["小林", "阿南", "周周", "老陈"]
print(queue[0], queue[-1])
first, *rest = queue
print(rest)`,
        expectedOutput: `小林 老陈
['阿南', '周周', '老陈']`,
      },
    ],
    takeaway: '非空列表首项索引为 0、末项为 -1，访问前先判空；用 first, *rest = lst 可直接解包队首与剩余元素。',
  },

  32: {
    episodeId: 32,
    summaryOneLiner:
      '系统掌握列表的增删改查与排序全集（append/extend/insert、remove/pop/del/clear、count/index、reverse/sort vs sorted）。',
    cityConnection:
      '公交站台人来人往：队尾来新人（`append`）、旅行团整批并队（`extend`）、老人优先插队（`insert`）、队首上车（`pop(0)`）、乘客临时离队（`remove`），全靠列表方法原地维护。',
    objectives: [
      '分清 `append()`（末尾加单个元素）、`extend()`（末尾拼接整个可迭代对象）与 `insert(i, x)`（指定位置插入）',
      '分清 `pop([i])`（按位置删并返回）、`remove(val)`（按值删首次出现）、`del` 与 `clear()`',
      '理解原地修改方法（`sort()`、`reverse()` 返回 `None`）与返回新列表函数（`sorted()`）的本质区别',
    ],
    syntaxCards: [
      { syntax: 'lst.append(x) / lst.extend(seq) / lst.insert(i, x)', meaning: '三种增加方式：尾加单项 / 尾拼多项 / 指定索引插入' },
      { syntax: 'lst.pop(0) / lst.remove(x) / del lst[i] / lst.clear()', meaning: '四种删除方式：按位弹回 / 按值删首个 / 按位删除 / 全部清空' },
      { syntax: 'lst.count(x) / lst.index(x)', meaning: '统计 x 出现次数 / 查找 x 首次出现的下标（找不到报错）' },
      { syntax: 'lst.sort() vs sorted(lst)', meaning: 'sort() 原地排序返回 None；sorted() 保留原列表并返回排好序的新列表' },
    ],
    sections: [
      {
        heading: '1. 列表增删改查方法速查表',
        paragraphs: [
          '列表是**可变对象（Mutable）**，下面绝大多数方法都会**直接原地改写原列表**（且除 `pop()` 外大多返回 `None`）：',
        ],
        table: {
          headers: ['分类', '方法 / 语法', '效果与注意点'],
          rows: [
            ['增', '`append(x)` / `extend(seq)` / `insert(i, x)`', '`append` 加 1 项；`extend` 展开拼接多项；`insert` 指定下标插入'],
            ['删', '`pop(i=-1)` / `remove(x)` / `del lst[i]` / `clear()`', '`pop` 返回被删元素；`remove` 只删首个匹配值，无则报 `ValueError`'],
            ['查', '`count(x)` / `index(x)`', '数出现次数 / 找首次位置（无则报 `ValueError`）'],
            ['排', '`reverse()` / `sort(reverse=False)` / `sorted(lst)`', '`reverse`/`sort` 原地改写返回 `None`；`sorted()` 不改原表并返回新表'],
          ],
        },
        code: {
          caption: '模拟站台来人、插队、出队与按值离队',
          code: `queue = ["小林", "阿南", "周周"]
queue.append("老陈")          # 队尾加 1 人
queue.extend(["小赵", "阿明"]) # 队尾并入 2 人
queue.insert(0, "王阿姨")      # 队首优先插队
boarded = queue.pop(0)        # 队首上车并返回姓名
queue.remove("周周")           # 周周临时离队
print("已上车:", boarded)
print("剩余名单:", queue)`,
          output: `已上车: 王阿姨
剩余名单: ['小林', '阿南', '老陈', '小赵', '阿明']`,
        },
      },
      {
        heading: '2. sort() 原地排序 vs sorted() 返回新列表',
        paragraphs: [
          '新手最高频的坑之一是写出 `new_list = nums.sort()`——因为 `.sort()` 和 `.reverse()` 都是**原地修改并返回 `None`**。如果需要保留原顺序再拿一份排好序的副本，请用内置函数 `sorted()`。',
        ],
        code: {
          caption: '对比 sorted() 与 list.sort()、list.reverse()、count()/index()',
          code: `nums = [30, 10, 20, 10]
print("10出现次数:", nums.count(10), "首次位置:", nums.index(10))

asc = sorted(nums)            # 返回新列表，不改原 nums
print("sorted新表:", asc, "原表不变:", nums)

nums.sort(reverse=True)       # 原地降序
nums.reverse()                # 原地再翻转回升序
print("原地操作后:", nums)`,
          output: `10出现次数: 2 首次位置: 1
sorted新表: [10, 10, 20, 30] 原表不变: [30, 10, 20, 10]
原地操作后: [10, 10, 20, 30]`,
        },
      },
    ],
    mistakes: [
      {
        title: '把原地方法 sort() / append() 的返回值赋给变量，结果拿到 None',
        wrongCode: `nums = [3, 1, 2]
nums = nums.sort()
print(nums)        # None！原列表丢失`,
        rightCode: `nums = [3, 1, 2]
nums.sort()        # 原地排序，不要赋值覆盖
# 或者：sorted_nums = sorted(nums)
print(nums)        # [1, 2, 3]`,
        reason: 'list.sort()、list.reverse()、list.append() 等原地修改方法统一返回 None，用来提醒调用者“修改已发生在原列表上”。',
      },
      {
        title: '混淆 append() 与 extend()',
        wrongCode: `q = ["小林"]
q.append(["阿南", "周周"])
print(q)           # ['小林', ['阿南', '周周']]（变成了嵌套列表！）`,
        rightCode: `q = ["小林"]
q.extend(["阿南", "周周"])
print(q)           # ['小林', '阿南', '周周']`,
        reason: 'append 把整个参数当成单个元素追加；extend 会遍历参数并把里面的每个元素依次加入列表末尾。',
      },
    ],
    exercises: [
      {
        id: 'ex-032-1',
        title: '练习 1：用增删改与排序整理站台候车队',
        goal: '从 `queue = ["阿南", "周周", "老陈"]` 开始：在队首 `insert` `"王阿姨"`，在队尾 `append` `"小林"`，用 `pop()` 让队尾离队并存到 `left`，最后依次打印 `left`、`queue` 以及 `sorted(queue)`。',
        starterCode: `queue = ["阿南", "周周", "老陈"]
# 1. 队首插入 "王阿姨"
# 2. 队尾追加 "小林"
# 3. 弹出队尾存到 left
left = ""
print("离队:", left)
print("当前:", queue)
print("排序副本:", sorted(queue))`,
        solutionCode: `queue = ["阿南", "周周", "老陈"]
queue.insert(0, "王阿姨")
queue.append("小林")
left = queue.pop()
print("离队:", left)
print("当前:", queue)
print("排序副本:", sorted(queue))`,
        expectedOutput: `离队: 小林
当前: ['王阿姨', '阿南', '周周', '老陈']
排序副本: ['周周', '王阿姨', '老陈', '阿南']`,
      },
    ],
    takeaway: 'append/extend/insert 管增，pop/remove/del/clear 管删，count/index 管查；原地方法 sort()/reverse() 返回 None，要新列表用 sorted()。',
  },

  33: {
    episodeId: 33,
    summaryOneLiner:
      '掌握列表切片 list[start:stop:step] 的左闭右开与不越界特性，会用 [:k] 与 [k:] 无缝切分队列，并用 [::-1] 一行反转列表。',
    cityConnection:
      '公交站台有 5 位乘客，第一班车限载 3 人：用同一个分界下标 `3` 切成 `queue[:3]` 和 `queue[3:]`，既不会漏人也不会重算，而且原队列完好无损。',
    objectives: [
      '掌握切片完整语法 `lst[start:stop:step]` 及其默认省略规则',
      '理解用同一分界下标 `k` 拆分 `lst[:k]` 与 `lst[k:]` 必然满足 `lst[:k] + lst[k:] == lst`',
      '学会用步长切片（如 `[::2]`、`[::-1]`）隔项抽取与快速反转列表',
    ],
    syntaxCards: [
      { syntax: 'lst[start:stop]', meaning: '左闭右开切片，返回新列表，不修改原列表且越界不报错' },
      { syntax: 'lst[:k] / lst[k:]', meaning: '取前 k 项 / 取从下标 k 开始的剩余全部项' },
      { syntax: 'lst[start:stop:step]', meaning: '带步长切片；lst[::2] 隔项取，lst[::-1] 倒序反转新列表' },
    ],
    sections: [
      {
        heading: '1. 左闭右开切片与自动安全截断',
        paragraphs: [
          '切片永远返回一个**新的列表**，不会修改原列表。更友好的是：**切片不会因为下标超出长度而抛出 `IndexError`**——如果站台只有 2 个人，取 `queue[:3]` 会自动返回全部 2 人，`queue[3:]` 自动返回空列表 `[]`。',
        ],
        table: {
          headers: ['切片写法', '含义', '对 `["A", "B", "C", "D", "E"]` 的结果'],
          rows: [
            ['`lst[:3]`', '前 3 项（下标 0, 1, 2）', '`["A", "B", "C"]`'],
            ['`lst[3:]`', '第 4 项起到末尾', '`["D", "E"]`'],
            ['`lst[-2:]`', '最后 2 项', '`["D", "E"]`'],
            ['`lst[::2]`', '步长为 2 隔项取', '`["A", "C", "E"]`'],
            ['`lst[::-1]`', '步长 -1 完整反转（新列表）', '`["E", "D", "C", "B", "A"]`'],
          ],
        },
        code: {
          caption: '用分界下标 3 切分两班车并验算拼回一致',
          code: `queue = ["小林", "阿南", "周周", "老陈", "小赵"]
first_bus = queue[:3]
second_bus = queue[3:]
print("第一班:", first_bus)
print("第二班:", second_bus)
print("拼回一致:", first_bus + second_bus == queue)
print("倒序查看:", queue[::-1])`,
          output: `第一班: ['小林', '阿南', '周周']
第二班: ['老陈', '小赵']
拼回一致: True
倒序查看: ['小赵', '老陈', '周周', '阿南', '小林']`,
        },
      },
      {
        heading: '2. 边界演示：人数不足一车容量时',
        paragraphs: [
          '哪怕 `queue` 里只剩 2 人，同样写成 `queue[:3]` 和 `queue[3:]` 也完全安全，无需额外写 `if len(queue) < 3` 判断。',
        ],
        code: {
          caption: '候车人数少于容量时的切片行为',
          code: `short_queue = ["小林", "阿南"]
print("第一班:", short_queue[:3])
print("第二班:", short_queue[3:])`,
          output: `第一班: ['小林', '阿南']
第二班: []`,
        },
      },
    ],
    mistakes: [
      {
        title: '把切片结束下标当成包含在内，导致前后两段重复同一个人',
        wrongCode: `queue = ["小林", "阿南", "周周", "老陈", "小赵"]
first = queue[0:3]    # ['小林', '阿南', '周周']
second = queue[2:]    # ['周周', '老陈', '小赵'] ❌ 周周上了两班车！`,
        rightCode: `queue = ["小林", "阿南", "周周", "老陈", "小赵"]
first = queue[:3]
second = queue[3:]    # 用同一个分界下标 3，不重不漏`,
        reason: '切片左闭右开，前一段到 3 停止（不含 3），后一段正好从 3 开始，拼回才等于原列表。',
      },
    ],
    exercises: [
      {
        id: 'ex-033-1',
        title: '练习 1：切出前 3 人、隔项抽检与倒序名单',
        goal: '给定 `queue = ["小林", "阿南", "周周", "老陈", "小赵"]`，分别打印前 3 人 `queue[:3]`、每隔 1 人抽检 `queue[::2]` 和倒序名单 `queue[::-1]`。',
        starterCode: `queue = ["小林", "阿南", "周周", "老陈", "小赵"]
# 依次打印前 3 人、步长 2 抽检、反转名单
`,
        solutionCode: `queue = ["小林", "阿南", "周周", "老陈", "小赵"]
print(queue[:3])
print(queue[::2])
print(queue[::-1])`,
        expectedOutput: `['小林', '阿南', '周周']
['小林', '周周', '小赵']
['小赵', '老陈', '周周', '阿南', '小林']`,
      },
    ],
    takeaway: '列表切片遵循左闭右开且不改动原列表、越界不报错；[:k] 与 [k:] 无缝切分，[::-1] 快速生成反转副本。',
  },

  34: {
    episodeId: 34,
    summaryOneLiner:
      '彻底搞懂可变对象的「引用共享（=）」「浅拷贝（.copy() / [:]）」与「深拷贝（copy.deepcopy()）」三层差异。',
    cityConnection:
      '公交站台想留一份“发车前原始名单”当底账：如果直接写 `snapshot = queue`，乘客出队时底账也会跟着被删空！',
    objectives: [
      '理解对列表执行 `b = a` 只是让两个名字指向同一份内存对象（引用共享）',
      '会用 `.copy()` 或 `[:]` 创建浅拷贝，隔离开一维列表的增删操作',
      '理解浅拷贝在嵌套可变结构（如列表套列表）下的局限，并掌握 `copy.deepcopy()` 彻底隔离',
    ],
    syntaxCards: [
      { syntax: 'b = a', meaning: '引用共享：a 和 b 指向同一个列表，改一个另一个同步变' },
      { syntax: 'b = a.copy()  # 或 a[:]', meaning: '浅拷贝：新建外层列表，但内层嵌套的可变子对象仍共享引用' },
      { syntax: 'import copy\nb = copy.deepcopy(a)', meaning: '深拷贝：递归复制所有层级，内外层彻底互不影响' },
    ],
    sections: [
      {
        heading: '1. 三种复制方式全景对比',
        paragraphs: [
          '数字和字符串是不可变的，所以 `x = 10; y = x; x = 20` 不会影响 `y`。但列表是**可变对象（Mutable）**，原地调用 `.pop()` 或修改元素时，所有指向同一份列表的变量都会同时看到变化。',
        ],
        table: {
          headers: ['方式', '外层列表是否独立', '内层嵌套列表是否独立', '适用场景'],
          rows: [
            ['直接赋值 `b = a`', '❌ 共享同一对象', '❌ 共享', '只起别名，不是复制'],
            ['浅拷贝 `a.copy()` / `a[:]`', '✅ 独立', '❌ 仍共享内层引用', '元素全是 `str`/`int` 等不可变类型的一维列表'],
            ['深拷贝 `copy.deepcopy(a)`', '✅ 独立', '✅ 完全独立', '含嵌套列表/字典的多层结构快照'],
          ],
        },
        code: {
          caption: '对比直接赋值与浅拷贝 .copy() 在出队时的区别',
          code: `# 1. 直接赋值：共享同一份名单
queue = ["小林", "阿南", "周周"]
draft = queue
draft.pop(0)
print("引用共享 - 原名单:", queue)

# 2. 浅拷贝：一维字符串名单各自独立
queue = ["小林", "阿南", "周周"]
snapshot = queue.copy()   # 等价于 queue[:]
queue.pop(0)
print("浅拷贝 - 队伍:", queue, "快照:", snapshot)`,
          output: `引用共享 - 原名单: ['阿南', '周周']
浅拷贝 - 队伍: ['阿南', '周周'] 快照: ['小林', '阿南', '周周']`,
        },
      },
      {
        heading: '2. 嵌套列表陷阱与 copy.deepcopy()',
        paragraphs: [
          '如果列表里面装的还是列表（例如 `[["小林", "1车"], ["阿南", "1车"]]`），浅拷贝只复制了最外层盒子，里面两个子列表依然是共享的。要彻底隔离，必须使用标准库 `copy` 的 `deepcopy()`。',
        ],
        code: {
          caption: '嵌套结构下对比浅拷贝与深拷贝',
          code: `import copy

nested = [["小林", "1车"], ["阿南", "1车"]]
shallow = nested.copy()
deep = copy.deepcopy(nested)

nested[0][1] = "2车"
print("浅拷贝被联动:", shallow)
print("深拷贝完好:", deep)`,
          output: `浅拷贝被联动: [['小林', '2车'], ['阿南', '1车']]
深拷贝完好: [['小林', '1车'], ['阿南', '1车']]`,
        },
      },
    ],
    mistakes: [
      {
        title: '用直接赋值保存历史快照，结果原列表修改把快照一起改坏',
        wrongCode: `queue = ["小林", "阿南"]
snapshot = queue
queue.pop(0)
print(snapshot)   # ['阿南'] ❌ 历史记录丢失了小林！`,
        rightCode: `queue = ["小林", "阿南"]
snapshot = queue.copy()
queue.pop(0)
print(snapshot)   # ['小林', '阿南'] ✅`,
        reason: 'snapshot = queue 没有创建新列表，只是多贴了一个变量标签；留底必须用 .copy() / [:]（嵌套结构用 copy.deepcopy()）。',
      },
    ],
    exercises: [
      {
        id: 'ex-034-1',
        title: '练习 1：用 deepcopy() 保护嵌套车次表快照',
        goal: '使用 `import copy` 与 `copy.deepcopy(plan)` 保存发车前快照 `snapshot`，再把 `plan[0][1]` 改成 `"2车"`，分别打印 `plan` 和 `snapshot` 验证快照不受影响。',
        starterCode: `import copy

plan = [["小林", "1车"], ["阿南", "1车"]]
# 请用 deepcopy 保存 snapshot
snapshot = plan
plan[0][1] = "2车"
print("现行:", plan)
print("快照:", snapshot)`,
        solutionCode: `import copy

plan = [["小林", "1车"], ["阿南", "1车"]]
snapshot = copy.deepcopy(plan)
plan[0][1] = "2车"
print("现行:", plan)
print("快照:", snapshot)`,
        expectedOutput: `现行: [['小林', '2车'], ['阿南', '1车']]
快照: [['小林', '1车'], ['阿南', '1车']]`,
      },
    ],
    takeaway: '直接赋值共享引用；一维不可变元素列表用 .copy() 或 [:] 浅拷贝；嵌套可变结构要彻底隔离必须用 copy.deepcopy()。',
  },

  35: {
    episodeId: 35,
    summaryOneLiner:
      '综合运用切片快照与 enumerate(seq, start=1) 解决重名配号与发车留底问题，完成公交站台 boarding_list.py 验收交付。',
    cityConnection:
      '公交站台交付站（`boarding_list.py`）：候车队里来了两位都叫“小林”的乘客！用 `.index()` 查座号会让两人同时拿到 1 号座，换用 `enumerate(..., start=1)` 顺着位置发号才稳妥。',
    objectives: [
      '看清用 `list.index(name)` 在存在重复元素时永远返回首个下标的逻辑漏洞',
      '熟练使用 `enumerate(seq, start=1)` 在遍历的同时拿到从 1 开始的序号与元素',
      '将「切片留快照 → 循环出队 → enumerate 发号」组合成完整的 `boarding_list.py`',
    ],
    syntaxCards: [
      { syntax: 'for idx, item in enumerate(seq):', meaning: '默认从 0 开始，每轮同时产出 (下标, 元素)' },
      { syntax: 'for seat, name in enumerate(snapshot, start=1):', meaning: '指定 start=1，从 1 号座起顺次配号，不怕重名' },
    ],
    sections: [
      {
        heading: '1. 为什么重名乘客会让 .index() 翻车？',
        paragraphs: [
          '`bus.index("小林")` 每次都从列表第 0 项往后找**第一个**叫 `"小林"` 的位置。所以排在第 3 位的小林查出来的依然是 `0 + 1 = 1号座`，造成座位冲突！',
          '内置函数 **`enumerate(seq, start=1)`** 直接按遍历顺序逐一发号，不靠值反查位置，既更快又绝不会撞号。',
        ],
        code: {
          caption: '对比 .index() 撞号与 enumerate(..., start=1) 正确发号',
          code: `bus = ["小林", "阿南", "小林"]

print("--- 错误: index 撞号 ---")
for name in bus:
    print(f"{bus.index(name) + 1}号座: {name}")

print("--- 正确: enumerate ---")
for seat, name in enumerate(bus, start=1):
    print(f"{seat}号座: {name}")`,
          output: `--- 错误: index 撞号 ---
1号座: 小林
2号座: 阿南
1号座: 小林
--- 正确: enumerate ---
1号座: 小林
2号座: 阿南
3号座: 小林`,
        },
      },
      {
        heading: '2. boarding_list.py 完整发车流程',
        paragraphs: [
          '先用切片 `snapshot = queue[:capacity]` 留住本班车快照（哪怕人数少于 `capacity` 也不会越界），再按 `len(snapshot)` 从原队列出队，最后基于快照用 `enumerate(snapshot, start=1)` 逐个出票。',
        ],
        code: {
          caption: 'boarding_list.py 完整运行效果',
          code: `queue = ["小林", "阿南", "小林", "周周", "老陈"]
capacity = 3
snapshot = queue[:capacity]
for _ in range(len(snapshot)):
    queue.pop(0)
for seat, name in enumerate(snapshot, start=1):
    print(f"{seat}号座: {name}")
print("历史快照:", snapshot)
print("候车剩余:", queue)`,
          output: `1号座: 小林
2号座: 阿南
3号座: 小林
历史快照: ['小林', '阿南', '小林']
候车剩余: ['周周', '老陈']`,
        },
      },
    ],
    mistakes: [
      {
        title: '忘记给 enumerate() 传 start=1，发出“0号座”',
        wrongCode: `for seat, name in enumerate(["小林", "阿南"]):
    print(f"{seat}号座: {name}")   # 输出 0号座、1号座`,
        rightCode: `for seat, name in enumerate(["小林", "阿南"], start=1):
    print(f"{seat}号座: {name}")   # 输出 1号座、2号座`,
        reason: 'enumerate() 默认 start=0；面向现实序号（座位号、排名、行号）时显式传 start=1 更清晰不易错。',
      },
    ],
    exercises: [
      {
        id: 'ex-035-1',
        title: '练习 1：验收人数不足满载时的快照出票程序',
        goal: '设 `queue = ["小林", "小林"]`、`capacity = 3`，先切片留快照 `snapshot = queue[:capacity]`，再将已上车人员从 `queue` 中 `pop(0)`，用 `enumerate(snapshot, start=1)` 打印座位号，最后打印 `候车剩余:` 与 `queue`。',
        starterCode: `queue = ["小林", "小林"]
capacity = 3
# 1. 切片留快照 snapshot
# 2. 按 len(snapshot) 循环 queue.pop(0)
# 3. 用 enumerate(snapshot, start=1) 打印 "{seat}号座: {name}"
# 4. 打印 "候车剩余:", queue
`,
        solutionCode: `queue = ["小林", "小林"]
capacity = 3
snapshot = queue[:capacity]
for _ in range(len(snapshot)):
    queue.pop(0)
for seat, name in enumerate(snapshot, start=1):
    print(f"{seat}号座: {name}")
print("候车剩余:", queue)`,
        expectedOutput: `1号座: 小林
2号座: 小林
候车剩余: []`,
      },
    ],
    takeaway: '发车出队前先切片或 .copy() 留住快照，再用 enumerate(..., start=1) 按位置顺次配号，彻底避免重名撞号与历史丢失。',
  },

  // ==================== 第 8 章：字典（dict）、增删改查与嵌套遍历（Ep 36-40） ====================
  36: {
    episodeId: 36,
    summaryOneLiner:
      '认识字典（dict）的键值对结构，理解「按键访问不受顺序影响」、键必须可哈希（不可变）以及 len(d) 统计键值对数量。',
    cityConnection:
      '漫游第 8 站「市民中心」（`resident_card.py`）：如果用列表存乘车凭条，只要把票号和站名调换顺序，`card[1]` 就会读错字段；换成字典按键读取 `card["stop"]`，顺序怎么变都不怕。',
    objectives: [
      '分清列表（按位置下标存取）与字典（按字段键名存取）的核心分工',
      '掌握字典字面量 `{key: value}` 创建、`d[key]` 读取、`len(d)` 统计键数',
      '理解字典的键（Key）必须唯一且可哈希（如 `str`/`int`/`tuple`），不能用列表等可变对象作键',
    ],
    syntaxCards: [
      { syntax: 'card = {"ticket": "T01", "name": "小林"}', meaning: '用花括号创建键值对字典（空字典写 {} 或 dict()）' },
      { syntax: 'card["stop"]', meaning: '按键读取对应值；键不存在时会触发 KeyError' },
      { syntax: 'len(card)', meaning: '返回字典中键值对的总个数' },
    ],
    sections: [
      {
        heading: '1. 为什么市民卡要用字典而不是列表？',
        paragraphs: [
          '当一条记录包含姓名、票号、站名、座位等多个**含义不同的字段**时，列表只记位置不记字段名，一旦字段增减或调序，所有下标全错。**字典（`dict`）**把每个值绑定到明确的**键（Key）**上，读 `card["stop"]` 语义一目了然且与位置无关。',
        ],
        table: {
          headers: ['特性', '列表 `list`', '字典 `dict`'],
          rows: [
            ['存取依据', '整数位置下标（`0, 1, -1`）', '唯一键名（如 `"ticket"`、`"stop"`）'],
            ['键的要求', '—', '必须唯一且**可哈希/不可变**（`str`/`int`/`tuple`）；`list` 不可作键'],
            ['值（Value）要求', '任意类型，可重复', '任意类型（字符串、数字、列表、嵌套字典均可），可重复'],
            ['`len()` 含义', '元素个数', '键值对个数'],
          ],
        },
        code: {
          caption: '调换字段顺序后，字典仍能准确按键读取',
          code: `card_a = {"name": "小林", "stop": "北站", "ticket": "T01"}
card_b = {"ticket": "T01", "stop": "北站", "name": "小林", "seat": "3A"}

print(card_a["stop"], card_b["stop"])
print("字段数:", len(card_a), len(card_b))`,
          output: `北站 北站
字段数: 3 4`,
        },
      },
      {
        heading: '2. 键的唯一性与可哈希规则',
        paragraphs: [
          '在同一个字典里如果写了重复的键，**后面的值会覆盖前面的值**。另外，键必须是不可变（可哈希）对象，例如字符串、整数或只含不可变元素的元组；如果拿列表 `[1, 2]` 当键，会直接触发 `TypeError: unhashable type: \'list\'`。',
        ],
        code: {
          caption: '元组可作坐标键，重复键会被后值覆盖',
          code: `station_map = {(2, 5): "北站", (7, 3): "东站"}
print(station_map[(2, 5)])

dup = {"stop": "北站", "stop": "东站"}
print(dup)`,
          output: `北站
{'stop': '东站'}`,
        },
      },
    ],
    mistakes: [
      {
        title: '用可变对象（如列表）作为字典的键',
        wrongCode: `pos = {[2, 5]: "北站"}   # TypeError: unhashable type: 'list'`,
        rightCode: `pos = {(2, 5): "北站"}   # 改用不可变的元组作为键`,
        reason: '字典底层依赖键的哈希值做快速定位，列表内容可变无法稳定哈希，必须改用字符串、数字或元组。',
      },
    ],
    exercises: [
      {
        id: 'ex-036-1',
        title: '练习 1：建立一张含 4 个字段的市民乘车卡',
        goal: '定义字典 `card`，包含 `"ticket": "T01"`、`"name": "小林"`、`"stop": "北站"`、`"seat": "3A"`，依次打印 `card["ticket"]`、`card["seat"]` 以及 `len(card)`。',
        starterCode: `# 定义字典 card 并打印 ticket、seat 与字段数量
card = {}
`,
        solutionCode: `card = {"ticket": "T01", "name": "小林", "stop": "北站", "seat": "3A"}
print(card["ticket"])
print(card["seat"])
print(len(card))`,
        expectedOutput: `T01
3A
4`,
      },
    ],
    takeaway: '按先后位置找“第几位”用列表，按字段含义找“哪一项”用字典；字典的键必须唯一且不可变（可哈希），len() 返回键值对数量。',
  },

  37: {
    episodeId: 37,
    summaryOneLiner:
      '掌握字典成员检查 in（默认查键）、安全读取 d.get(k, default) 与 d.setdefault(k, default)，精准区分「缺失键」和「键存在但值为空字符串」。',
    cityConnection:
      '市民中心的乘车卡允许居民不填选填电话：既要防止查缺失字段时崩出 `KeyError`，也要分清“压根没登记电话键”和“填了空字符串 `""`”两种情况。',
    objectives: [
      '明确 `x in d` 默认只检查字典的**键**（不检查值）',
      '熟练用 `d.get(key, default)` 安全读取可能缺失的键，并知道键存在时即使值为 `""`/`0`/`False`/`None` 也不会触发默认值',
      '学会使用 `d.setdefault(key, default)` 在键缺失时自动写入默认值并返回结果',
    ],
    syntaxCards: [
      { syntax: '"phone" in card', meaning: '成员检查：只判断 "phone" 是否是字典的键（返回 bool）' },
      { syntax: 'card.get("phone", "未登记")', meaning: '安全取值：键不存在时返回默认值（省略默认返回 None），不改字典' },
      { syntax: 'card.setdefault("phone", "未登记")', meaning: '若键存在返回原值；若键不存在则把键值对写入字典并返回默认值' },
    ],
    sections: [
      {
        heading: '1. in 检查键、get() 防 KeyError 与「缺失键 vs 空值」辨析',
        paragraphs: [
          '直接写 `lin["phone"]` 访问不存在的键会抛出 `KeyError` 导致程序中断。改用 `lin.get("phone", "未登记")` 就能在键缺失时优雅兜底。',
          '但要特别小心：**`get()` 的默认值只在“键不存在”时生效**。如果阿明卡里有 `"phone": ""`，`"phone" in ming` 为 `True`，`ming.get("phone", "未登记")` 会原样返回 `""`！此时需要额外判断空字符串。',
        ],
        table: {
          headers: ['字典状态', '`"phone" in d`', '`d.get("phone", "未登记")`', '如何统一显示 `"未登记"`'],
          rows: [
            ['无 `"phone"` 键', '`False`', '`"未登记"`', '`get()` 直接生效'],
            ['`"phone": ""`', '`True`', '`""`（空串！）', '取出后再判 `if not phone: phone = "未登记"`'],
            ['`"phone": "1001"`', '`True`', '`"1001"`', '正常返回电话号码'],
          ],
        },
        code: {
          caption: '对比缺失键与空字符串值，并用统一逻辑兜底',
          code: `lin = {"name": "小林", "stop": "北站"}
ming = {"name": "阿明", "stop": "南门", "phone": ""}

print("小林有键:", "phone" in lin, "get:", lin.get("phone", "未登记"))
print("阿明有键:", "phone" in ming, "get:", "[" + ming.get("phone", "未登记") + "]")

phone = ming.get("phone", "")
if phone == "":
    phone = "未登记"
print("规范化后:", phone)`,
          output: `小林有键: False get: 未登记
阿明有键: True get: []
规范化后: 未登记`,
        },
      },
      {
        heading: '2. setdefault()：读取并在缺失时就地补齐',
        paragraphs: [
          '`get()` 绝不会修改原字典；而 **`setdefault(key, default)`** 在键缺失时，除了返回默认值，还会**顺手把 `key: default` 写进字典里**（键已存在则原样返回且不覆盖）。',
        ],
        code: {
          caption: '用 setdefault() 为缺失字段补全默认状态',
          code: `card = {"name": "小林"}
status = card.setdefault("status", "正常")
card.setdefault("name", "匿名")   # 已存在，不会被覆盖
print(status, card)`,
          output: `正常 {'name': '小林', 'status': '正常'}`,
        },
      },
    ],
    mistakes: [
      {
        title: '误以为 in 会搜索字典的“值”',
        wrongCode: `card = {"name": "小林", "stop": "北站"}
print("北站" in card)             # False！in 只查键不查值`,
        rightCode: `card = {"name": "小林", "stop": "北站"}
print("stop" in card)             # True（查键）
print("北站" in card.values())    # True（明确查值）`,
        reason: 'x in d 默认只在键集合里查找（O(1) 极快）；真要查值必须显式写 x in d.values()。',
      },
    ],
    exercises: [
      {
        id: 'ex-037-1',
        title: '练习 1：兼容“缺失电话键”与“电话为空字符串”的读取器',
        goal: '对 `ming = {"name": "阿明", "stop": "南门", "phone": ""}`，先打印 `"phone" in ming`，再安全取出电话——若缺失或为空串统一转为 `"未登记"`，最后打印结果。',
        starterCode: `ming = {"name": "阿明", "stop": "南门", "phone": ""}
# 1. 打印 "phone" in ming
# 2. 用 get() 取出 phone，若为 "" 则改为 "未登记"，并打印
`,
        solutionCode: `ming = {"name": "阿明", "stop": "南门", "phone": ""}
print("phone" in ming)
phone = ming.get("phone", "")
if phone == "":
    phone = "未登记"
print(phone)`,
        expectedOutput: `True
未登记`,
      },
    ],
    takeaway: 'in 默认只查键；get(k, default) 仅在键缺失时返回默认值且不改字典，遇到空字符串需额外判断；setdefault() 会在缺失时就地补写。',
  },

  38: {
    episodeId: 38,
    summaryOneLiner:
      '全面掌握字典的更新与合并（update()、Python 3.9+ 的 |）、删除（pop/popitem/del/clear）、拷贝（.copy()），并分清 del d[k] 与 del 变量名。',
    cityConnection:
      '市民中心需要撤掉过期临时站点、批量更新卡面信息，还要分清“撕掉卡上的一个字段”和“扔掉手里的一个变量标签”为什么结果截然不同。',
    objectives: [
      '掌握单键改写 `d[k] = v`、批量更新 `d.update(...)` 与 Python 3.9+ 非破坏合并运算符 `d1 | d2`',
      '熟练区分 `pop(k, default)`、`popitem()`、`del d[k]`、`clear()` 四种删除方式',
      '彻底辨析 `del card["temp_stop"]`（修改字典本身）与 `del card`（仅解除变量名绑定），并会用 `.copy()` 留底',
    ],
    syntaxCards: [
      { syntax: 'd.update({"a": 1}) / d1 | d2', meaning: 'update 原地批量更新；|（3.9+）返回合并后的新字典（右侧同名键覆盖左侧）' },
      { syntax: 'd.pop(k, default) / d.popitem()', meaning: 'pop 按键删除并返回值（给 default 防报错）；popitem 弹出最后插入的键值对' },
      { syntax: 'del d[k] / d.clear() / d.copy()', meaning: 'del d[k] 删指定键；clear 清空字典；copy 创建浅拷贝副本' },
    ],
    sections: [
      {
        heading: '1. 字典更新、合并与删除方法全览',
        paragraphs: [
          '字典是可变容器，增改删既有**原地操作**也有**返回新字典**的写法，按需求选用：',
        ],
        table: {
          headers: ['操作', '语法', '特点与注意点'],
          rows: [
            ['单键增/改', '`d[k] = v`', '键不存在则新增，存在则覆盖'],
            ['批量原地更新', '`d.update(other)`', '把 `other` 的键值对合入 `d`（返回 `None`）'],
            ['合并新字典', '`merged = d1 | d2`', 'Python 3.9+：不改 `d1`/`d2`，同名键以右侧为准'],
            ['按键弹出', '`d.pop(k, default)`', '删除键并返回其值；带 `default` 时键缺失不报 `KeyError`'],
            ['弹出末项', '`d.popitem()`', '移除并返回最后插入的 `(key, value)` 元组'],
            ['删除/清空', '`del d[k]` / `d.clear()`', '`del d[k]` 键不存在报错；`clear()` 清空成 `{}`'],
          ],
        },
        code: {
          caption: '演示 update()、| 合并、pop() 与 .copy()',
          code: `card = {"name": "小林", "stop": "北站", "temp_stop": "西广场"}
snap = card.copy()

removed = card.pop("temp_stop", None)
card.update({"stop": "东站", "status": "正常"})
merged = snap | {"stop": "南门"}   # 不修改 snap

print("移除临时站:", removed)
print("更新后:", card)
print("合并新卡:", merged)`,
          output: `移除临时站: 西广场
更新后: {'name': '小林', 'stop': '东站', 'status': '正常'}
合并新卡: {'name': '小林', 'stop': '南门', 'temp_stop': '西广场'}`,
        },
      },
      {
        heading: '2. 关键辨析：del card["stop"] vs del card',
        paragraphs: [
          '**`del card["stop"]`** 修改的是**字典对象本身**，所以所有指向这份字典的变量（例如 `backup = card`）都会同步看到 `"stop"` 消失。',
          '而 **`del card`** 只是**解除 `card` 这个变量名的绑定**，并不会破坏数据本身——只要 `backup` 还指向它，字典就完好无损。',
        ],
        code: {
          caption: '对比 del 字典[键] 与 del 变量名',
          code: `card = {"name": "小林", "stop": "北站"}
backup = card
del card              # 只解除 card 变量名，数据仍在
print("backup 完好:", backup)`,
          output: `backup 完好: {'name': '小林', 'stop': '北站'}`,
        },
      },
    ],
    mistakes: [
      {
        title: '对不存在的键直接 del 或不带默认值的 pop() 导致 KeyError',
        wrongCode: `card = {"name": "小林"}
card.pop("temp_stop")        # KeyError: 'temp_stop'`,
        rightCode: `card = {"name": "小林"}
card.pop("temp_stop", None)  # 安全返回 None，不报错`,
        reason: '不确定键是否存在时，优先用 pop(key, None) 或先用 key in d 判断，避免 KeyError 中断程序。',
      },
    ],
    exercises: [
      {
        id: 'ex-038-1',
        title: '练习 1：安全撤掉临时站点并更新目标站',
        goal: '从 `card = {"name": "小林", "stop": "北站", "temp_stop": "西广场"}` 出发，用 `pop("temp_stop", None)` 移除临时站，用 `update({"stop": "东站"})` 更新站点，最后打印被移除的值和更新后的 `card`。',
        starterCode: `card = {"name": "小林", "stop": "北站", "temp_stop": "西广场"}
# 1. 用 pop 移除 "temp_stop" 并保存到 removed
# 2. 用 update 把 "stop" 改为 "东站"
removed = ""
print(removed)
print(card)`,
        solutionCode: `card = {"name": "小林", "stop": "北站", "temp_stop": "西广场"}
removed = card.pop("temp_stop", None)
card.update({"stop": "东站"})
print(removed)
print(card)`,
        expectedOutput: `西广场
{'name': '小林', 'stop': '东站'}`,
      },
    ],
    takeaway: '改字典用 update() / | 合并、删键用 pop(k, default) / popitem() / del d[k] / clear()；del d[k] 改数据，del d 只解绑名字。',
  },

  39: {
    episodeId: 39,
    summaryOneLiner:
      '掌握字典的 .keys() / .values() / .items() 遍历方式，并学会操作「字典列表（list[dict]）」按条件筛选与按唯一编号区分同名记录。',
    cityConnection:
      '市民中心的档案柜里放着成百上千张居民卡——每一张卡是一个 `dict`，整柜档案就是一个 `list[dict]`；两位都叫“小林”的居民，必须靠唯一票号 `ticket` 才能稳稳区分。',
    objectives: [
      '熟练使用 `.keys()`、`.values()` 和 `.items()` 遍历单个字典的键、值与键值对',
      '掌握 `list[dict]`（列表套字典）结构，能用 `for card in cards:` 逐条筛选记录',
      '建立核心数据管理意识：姓名可能重复，真正用来精确定位的是唯一编号（如 `ticket`）',
    ],
    syntaxCards: [
      { syntax: 'for k, v in d.items():', meaning: '同时遍历字典的键和值（最常用的字典遍历写法）' },
      { syntax: 'd.keys() / d.values()', meaning: '分别获取字典所有键 / 所有值的视图对象' },
      { syntax: 'for card in cards:\n    if card["stop"] == "北站":', meaning: '遍历字典列表 list[dict]，按字段条件筛选目标记录' },
    ],
    sections: [
      {
        heading: '1. 遍历单个字典的三种视图方法',
        paragraphs: [
          '直接对字典执行 `for k in d:` 默认遍历的是**所有键**；若需要同时拿到键和值，推荐直接解包 **`d.items()`**，简洁又高效。',
        ],
        code: {
          caption: '用 .keys() / .values() / .items() 遍历一张市民卡',
          code: `card = {"ticket": "T01", "name": "小林", "stop": "北站"}
print("键:", list(card.keys()))
print("值:", list(card.values()))
for k, v in card.items():
    print(f"{k}={v}")`,
          output: `键: ['ticket', 'name', 'stop']
值: ['T01', '小林', '北站']
ticket=T01
name=小林
stop=北站`,
        },
      },
      {
        heading: '2. 字典列表（list[dict]）筛选与唯一编号原则',
        paragraphs: [
          '把多张结构相同的字典放进一个列表，就是最贴近真实数据库表和 JSON 接口的 **`list[dict]`** 结构。注意：名单里可能有两位叫 `"小林"` 的乘客，按姓名筛选会命中两条；只有结合唯一键 `ticket`（如 `"T01"` vs `"T03"`）才能精确指向某一张卡。',
        ],
        code: {
          caption: '遍历 list[dict] 按站点筛选并输出唯一票号',
          code: `cards = [
    {"ticket": "T01", "name": "小林", "stop": "北站"},
    {"ticket": "T02", "name": "阿明", "stop": "北站"},
    {"ticket": "T03", "name": "小林", "stop": "南门"},
]
for card in cards:
    if card["stop"] == "北站":
        print(card["ticket"], card["name"])`,
          output: `T01 小林
T02 阿明`,
        },
      },
    ],
    mistakes: [
      {
        title: '遍历字典时忘了写 .items() 却尝试解包 k, v',
        wrongCode: `card = {"ticket": "T01", "name": "小林"}
for k, v in card:   # ValueError: too many values to unpack`,
        rightCode: `card = {"ticket": "T01", "name": "小林"}
for k, v in card.items():
    print(k, v)`,
        reason: '直接遍历字典只会依次产出键字符串，必须调用 card.items() 才会产出 (key, value) 二元组。',
      },
    ],
    exercises: [
      {
        id: 'ex-039-1',
        title: '练习 1：从居民卡列表中筛出所有叫“小林”的记录',
        goal: '遍历给定的 `cards` 列表，找出 `card["name"] == "小林"` 的每条记录，按 `票号 站名` 格式打印出来。',
        starterCode: `cards = [
    {"ticket": "T01", "name": "小林", "stop": "北站"},
    {"ticket": "T02", "name": "阿明", "stop": "北站"},
    {"ticket": "T03", "name": "小林", "stop": "南门"},
]
# 遍历 cards，筛出 name 为 "小林" 的记录并打印 ticket 与 stop
`,
        solutionCode: `cards = [
    {"ticket": "T01", "name": "小林", "stop": "北站"},
    {"ticket": "T02", "name": "阿明", "stop": "北站"},
    {"ticket": "T03", "name": "小林", "stop": "南门"},
]
for card in cards:
    if card["name"] == "小林":
        print(card["ticket"], card["stop"])`,
        expectedOutput: `T01 北站
T03 南门`,
      },
    ],
    takeaway: '单字典用 .keys()/.values()/.items() 遍历，多记录用 list[dict] 存储；条件筛选能缩小范围，但唯独唯一编号能稳稳区分同名档案。',
  },

  40: {
    episodeId: 40,
    summaryOneLiner:
      '综合运用「按唯一键查找 → 命中则原地更新 → 选填字段用 get() 兜底 → 未命中给明确提示」完成市民中心 resident_card.py 验收交付。',
    cityConnection:
      '市民中心交付站（`resident_card.py`）：补票服务台必须经受住三组严苛验收——同名卡（只改 `T03` 不误伤 `T01`）、缺失电话卡（不报 `KeyError`）和查无此票（`T99` 提示未找到）。',
    objectives: [
      '掌握在 `list[dict]` 中按唯一键查找并更新指定字段的标准模式（含 `found` 标记）',
      '熟练在输出环节用 `card.get("phone", "未登记")` 兼容缺失选填字段的记录',
      '会设计三类边界测试用例（同名、缺字段、不存在键）完成程序闭环验收',
    ],
    syntaxCards: [
      { syntax: 'found = False\nfor card in cards:\n    if card["ticket"] == target:\n        ...\n        found = True', meaning: '按唯一键查找更新并记录是否命中' },
      { syntax: 'if not found:\n    print("未找到记录")', meaning: '循环结束后统一处理“查无此号”的边界情况' },
    ],
    sections: [
      {
        heading: '1. 三大边界用例验收清单',
        paragraphs: [
          '写完增删改查功能后，不能只测“资料齐全且一定存在”的理想数据。针对市民卡系统，至少必须跑通以下三组用例：',
        ],
        table: {
          headers: ['测试票号', '覆盖的边界场景', '预期结果'],
          rows: [
            ['`target = "T03"`', '同名乘客（两位小林）+ 缺失 `phone` 字段', '仅 `T03` 变 `"已补票"`，电话显示 `"未登记"`，`T01` 保持 `"正常"`'],
            ['`target = "T99"`', '不存在的唯一编号', '打印 `"未找到记录"`，全部卡片状态不变'],
            ['`target = "T01"`', '正常齐全记录', '仅 `T01` 变 `"已补票"`，正确打印 `"1001"`'],
          ],
        },
      },
      {
        heading: '2. resident_card.py 完整验收代码',
        paragraphs: [
          '注意不要把 `else: print("未找到记录")` 写进 `for` 循环内部——否则每扫到一张不匹配的卡都会刷屏打印一次！应该用 `found = False` 标记，等整轮循环扫完再统一判断 `if not found:`。',
        ],
        code: {
          caption: 'resident_card.py 对 T03（同名 + 缺电话）的验收运行',
          code: `cards = [
    {"ticket": "T01", "name": "小林", "stop": "北站", "phone": "1001", "status": "正常"},
    {"ticket": "T02", "name": "阿明", "stop": "东站", "phone": "1002", "status": "正常"},
    {"ticket": "T03", "name": "小林", "stop": "南门", "status": "正常"},
]
target = "T03"
found = False
for card in cards:
    if card["ticket"] == target:
        card["status"] = "已补票"
        found = True
        print(card["ticket"], card["name"], card["status"], card.get("phone", "未登记"))
if not found:
    print("未找到记录")
for card in cards:
    print(card["ticket"], card["status"])`,
          output: `T03 小林 已补票 未登记
T01 正常
T02 正常
T03 已补票`,
        },
      },
    ],
    mistakes: [
      {
        title: '把“未找到记录”写在 for 循环的 else 分支里，导致每条不匹配记录都报错',
        wrongCode: `for card in cards:
    if card["ticket"] == "T03":
        print("找到")
    else:
        print("未找到记录")   # 会把 T01、T02 也误报成未找到！`,
        rightCode: `found = False
for card in cards:
    if card["ticket"] == "T03":
        found = True
        print("找到")
if not found:
    print("未找到记录")`,
        reason: '必须遍历完所有记录确认无一命中，才能判定“未找到记录”（或使用 for ... break ... else）。',
      },
    ],
    exercises: [
      {
        id: 'ex-040-1',
        title: '练习 1：验收“查无此票（T99）”边界场景',
        goal: '使用与 `resident_card.py` 相同的 `cards` 列表，设 `target = "T99"`，按唯一键查找更新；未找到时打印 `"未找到记录"`，最后逐行打印每张卡的 `ticket` 和 `status`。',
        starterCode: `cards = [
    {"ticket": "T01", "name": "小林", "stop": "北站", "phone": "1001", "status": "正常"},
    {"ticket": "T02", "name": "阿明", "stop": "东站", "phone": "1002", "status": "正常"},
    {"ticket": "T03", "name": "小林", "stop": "南门", "status": "正常"},
]
target = "T99"
found = False
# 补全查找、未找到提示与最终状态打印
`,
        solutionCode: `cards = [
    {"ticket": "T01", "name": "小林", "stop": "北站", "phone": "1001", "status": "正常"},
    {"ticket": "T02", "name": "阿明", "stop": "东站", "phone": "1002", "status": "正常"},
    {"ticket": "T03", "name": "小林", "stop": "南门", "status": "正常"},
]
target = "T99"
found = False
for card in cards:
    if card["ticket"] == target:
        card["status"] = "已补票"
        found = True
        print(card["ticket"], card["name"], card["status"], card.get("phone", "未登记"))
if not found:
    print("未找到记录")
for card in cards:
    print(card["ticket"], card["status"])`,
        expectedOutput: `未找到记录
T01 正常
T02 正常
T03 正常`,
      },
    ],
    takeaway: '按唯一编号逐条查找，命中后原地更新并用 get() 安全读取选填字段；用 found 标记在循环外统一处理未命中边界。',
  },

  // ==================== 第 9 章：元组（tuple）、集合（set）与并行解包（Ep 41-45） ====================
  41: {
    episodeId: 41,
    summaryOneLiner:
      '掌握元组（tuple）的不可变特性、单元素元组必须加逗号 (x,)、tuple <-> list 互转、count/index/+ 操作与位置解包。',
    cityConnection:
      '漫游第 9 站「城市规划馆」（`transfer_map.py`）：每个公交站的横纵坐标 `(2, 5)` 建成后固定不动，用元组打包既能防止意外改写，又能一行解包出 `x` 和 `y`。',
    objectives: [
      '理解元组（`tuple`）有序且不可变的特点，记住单元素元组必须写成 `(x,)`',
      '会做 `tuple(lst)` 与 `list(tup)` 互转，以及元组的 `count()`、`index()`、`+` 拼接与切片',
      '熟练用位置解包（如 `name, x, y = stop`）拆出固定结构的成组数据',
    ],
    syntaxCards: [
      { syntax: 'coord = (2, 5) / single = (2,)', meaning: '圆括号创建不可变元组；单元素元组末尾必须带逗号！' },
      { syntax: 'x, y = coord', meaning: '位置解包：按顺序把元组元素赋给左侧变量（个数须一致）' },
      { syntax: 'list(t) / tuple(lst)', meaning: '元组与列表互转：需修改内容时转 list 改完再转回 tuple' },
      { syntax: 't.count(x) / t.index(x) / t1 + t2', meaning: '元组常用只读查询与拼接（拼接产生新元组）' },
    ],
    sections: [
      {
        heading: '1. 元组的不可变性、单元素逗号陷阱与常用操作',
        paragraphs: [
          '**元组（`tuple`）**和列表一样按位置有序存放元素，支持索引、切片、`len()`、`count()`、`index()` 和 `+` 拼接；但元组一旦创建**不可原地增删改**（写 `coord[0] = 9` 会报 `TypeError`），因此特别适合存坐标、日期、RGB 颜色等固定记录，也能作为字典的键。',
          '若确实需要“修改”元组，标准做法是 `list(t)` 转成列表改完后再 `tuple(...)` 转回，或者通过切片与 `+` 拼出新元组。',
        ],
        table: {
          headers: ['写法', '类型 `type()`', '说明'],
          rows: [
            ['`()` 或 `tuple()`', '`tuple`', '空元组'],
            ['`(5,)`', '`tuple`', '单元素元组（逗号不可省略！）'],
            ['`(5)`', '`int` ❌', '没有逗号只是数学小括号，不是元组'],
            ['`("北站", 2, 5)`', '`tuple`', '可混合存放不同类型，按约定位置解包'],
          ],
        },
        code: {
          caption: '元组创建、位置解包、互转与 count/index/+ 演示',
          code: `single = (5,)
stop = ("北站", 2, 5)
name, x, y = stop
print(type(single), name, x, y)

# 需要改动时可 tuple <-> list 转换，或用 + 拼接新元组
coords = (2, 5) + (2,)
print("计数:", coords.count(2), "首位置:", coords.index(5))
as_list = list(stop)
as_list[0] = "北站枢纽"
print(tuple(as_list))`,
          output: `<class 'tuple'> 北站 2 5
计数: 2 首位置: 1
('北站枢纽', 2, 5)`,
        },
      },
      {
        heading: '2. 位置解包必须约定好顺序与个数',
        paragraphs: [
          '解包时，等号左边变量的个数必须与元组长度严格一致，否则会触发 `ValueError`；同时要牢记每个位置的含义，把 `(x, y)` 误解成 `(y, x)` 会让地图坐标跑到另一头。',
        ],
        code: {
          caption: '交换坐标分量生成新元组，原元组不受影响',
          code: `north_stop = (2, 5)
x, y = north_stop
swapped = (y, x)
print("原坐标:", north_stop, "对调后:", swapped)`,
          output: `原坐标: (2, 5) 对调后: (5, 2)`,
        },
      },
    ],
    mistakes: [
      {
        title: '创建单元素元组漏写逗号',
        wrongCode: `one = ("北站")
print(type(one))    # <class 'str'>，并不是元组！`,
        rightCode: `one = ("北站",)
print(type(one))    # <class 'tuple'>`,
        reason: '圆括号在 Python 里既表分组又表元组，只有一个元素时必须靠末尾逗号 `,` 来表明这是元组。',
      },
      {
        title: '尝试直接修改元组元素',
        wrongCode: `coord = (2, 5)
coord[0] = 9        # TypeError: 'tuple' object does not support item assignment`,
        rightCode: `coord = (2, 5)
coord = (9, coord[1])`,
        reason: '元组是不可变类型，不能原地改值，只能构造新元组或先转 list 修改后再转回 tuple。',
      },
    ],
    exercises: [
      {
        id: 'ex-041-1',
        title: '练习 1：解包站点元组并拼接新状态',
        goal: '定义 `stop = ("北站", 2, 5)`，解包出 `name, x, y` 并打印；再将 `stop` 与单元素元组 `("已开通",)` 用 `+` 拼接成新元组 `full_stop` 并打印。',
        starterCode: `stop = ("北站", 2, 5)
# 1. 解包 name, x, y 并打印
# 2. 用 + 拼接单元素元组 ("已开通",) 成 full_stop 并打印
`,
        solutionCode: `stop = ("北站", 2, 5)
name, x, y = stop
print(name, x, y)
full_stop = stop + ("已开通",)
print(full_stop)`,
        expectedOutput: `北站 2 5
('北站', 2, 5, '已开通')`,
      },
    ],
    takeaway: '固定顺序、不该随意修改的成组数据用元组；单元素元组必须加逗号 (x,)，需要改写时用 tuple <-> list 转换。',
  },

  42: {
    episodeId: 42,
    summaryOneLiner:
      '理解多重赋值（解包赋值）的执行原理：先求完右侧所有值再按位赋给左侧，掌握无临时变量交换 a, b = b, a 与星号解包。',
    cityConnection:
      '城市规划馆要互换 A、B 两辆公交车的停车位：如果直接逐行写 `bus_a = bus_b; bus_b = bus_a`，旧车位号会被覆盖丢掉；用 `bus_a, bus_b = bus_b, bus_a` 一行安全互换！',
    objectives: [
      '看清逐行赋值 `a = b; b = a` 覆盖旧值的错误过程',
      '理解 `a, b = b, a` 背后的机制：先求右侧全部旧值打包成临时元组，再依次解包赋给左侧',
      '能灵活运用三变量轮换 `a, b, c = b, c, a` 与星号解包 `first, *mid, last = seq`',
    ],
    syntaxCards: [
      { syntax: 'a, b = b, a', meaning: '无临时变量交换：先算右边 (b, a) 的旧值，再同时赋给 a 和 b' },
      { syntax: 'a, b, c = b, c, a', meaning: '多变量轮换赋值，一行完成多车位顺次挪动' },
      { syntax: 'first, *mid, last = seq', meaning: '星号解包：无论序列多长，稳稳拆出首项、尾项与中间列表' },
    ],
    sections: [
      {
        heading: '1. 为什么逐行覆盖会丢值，而 a, b = b, a 不会？',
        paragraphs: [
          '执行 `bus_a = bus_b` 时，`bus_a` 原来的值 `3` 被立刻覆盖成 `8`；下一行 `bus_b = bus_a` 读到的已经是被覆盖后的 `8`，最终两辆车全挤在 `8` 号位！',
          '而 Python 的**多重赋值（解包赋值）**保证：**先完整计算等号右边的所有表达式**（算出旧值元组 `(8, 3)`），**再按从左到右的顺序依次绑定给左边的变量**。',
        ],
        table: {
          headers: ['写法', '初始 `(bus_a, bus_b)`', '执行后 `(bus_a, bus_b)`', '结果'],
          rows: [
            ['`bus_a = bus_b; bus_b = bus_a`', '`(3, 8)`', '`(8, 8)`', '❌ 原值 3 丢失'],
            ['`bus_a, bus_b = bus_b, bus_a`', '`(3, 8)`', '`(8, 3)`', '✅ 安全互换'],
            ['`a, b, c = b, c, a`', '`(1, 2, 3)`', '`(2, 3, 1)`', '✅ 三位循环左移'],
          ],
        },
        code: {
          caption: '互换停车位与三变量轮换演示',
          code: `bus_a = 3
bus_b = 8
bus_a, bus_b = bus_b, bus_a
print("互换后:", bus_a, bus_b)

a, b, c = 1, 2, 3
a, b, c = b, c, a
print("轮换后:", a, b, c)`,
          output: `互换后: 8 3
轮换后: 2 3 1`,
        },
      },
      {
        heading: '2. 星号解包处理任意长度的序列',
        paragraphs: [
          '解包赋值不仅适用于元组，也适用于列表、字符串等任何可迭代对象。加上单个 `*` 变量后，首尾固定位置直接取走，中间不管有 0 个还是 100 个元素都自动收进列表里。',
        ],
        code: {
          caption: '拆出首末站与全部途经站',
          code: `line = ("北站", "广场", "公园", "东站")
start, *middle, end = line
print("起点:", start, "终点:", end)
print("途经:", middle)`,
          output: `起点: 北站 终点: 东站
途经: ['广场', '公园']`,
        },
      },
    ],
    mistakes: [
      {
        title: '把两变量交换拆成两条独立赋值语句',
        wrongCode: `bus_a = 3
bus_b = 8
bus_a = bus_b   # bus_a 变成 8，旧值 3 丢失
bus_b = bus_a   # bus_b 也是 8`,
        rightCode: `bus_a = 3
bus_b = 8
bus_a, bus_b = bus_b, bus_a`,
        reason: '不借用临时变量时，必须把交换写在同一条多重赋值语句中，才能确保右侧读到的都是交换前的旧值。',
      },
    ],
    exercises: [
      {
        id: 'ex-042-1',
        title: '练习 1：三车位轮换并拆解线路首末站',
        goal: '已知 `a, b, c = 10, 20, 30`，用一行多重赋值将其轮换为 `20, 30, 10` 并打印；再用星号解包从 `stops = ("北站", "广场", "公园", "东站")` 拆出 `first, *via, last`，打印 `first`、`last` 与 `via`。',
        starterCode: `a, b, c = 10, 20, 30
# 1. 一行轮换为 20, 30, 10 并打印

stops = ("北站", "广场", "公园", "东站")
# 2. 星号解包出 first, *via, last 并打印
`,
        solutionCode: `a, b, c = 10, 20, 30
a, b, c = b, c, a
print(a, b, c)

stops = ("北站", "广场", "公园", "东站")
first, *via, last = stops
print(first, last, via)`,
        expectedOutput: `20 30 10
北站 东站 ['广场', '公园']`,
      },
    ],
    takeaway: '多重赋值先求完右侧全部旧值再按位赋给左侧；a, b = b, a 优雅交换变量，first, *mid, last 适配任意长度解包。',
  },

  43: {
    episodeId: 43,
    summaryOneLiner:
      '掌握 zip() 并行配对遍历两列或多列数据，理解默认按短截断的风险，学会用长度校验或 Python 3.10+ 的 strict=True 防静默丢数据。',
    cityConnection:
      '城市规划馆里有“站名表”和“坐标表”两列资料：如果漏录了一个坐标，直接 `zip()` 会悄悄把最后一个站名扔掉而不报错！配对前必须校验等长。',
    objectives: [
      '会用 `for a, b in zip(seq1, seq2):` 同时并行遍历多个序列',
      '理解 `zip()` 默认在最短序列耗尽时静默停止截断的特性',
      '掌握两种防漏配方案：显式比较 `len(names) != len(coords)`，以及 Python 3.10+ 的 `zip(..., strict=True)`',
    ],
    syntaxCards: [
      { syntax: 'for name, coord in zip(names, coords):', meaning: '把多个序列同位置元素打包成元组并行遍历（默认按最短截断）' },
      { syntax: 'if len(a) != len(b): ...', meaning: '配对前主动检查长度一致，防止数据静默丢失' },
      { syntax: 'zip(names, coords, strict=True)', meaning: 'Python 3.10+ 严格模式：两列长度不等时直接抛出 ValueError' },
    ],
    sections: [
      {
        heading: '1. zip() 的静默截断隐患与长度校验',
        paragraphs: [
          '`zip(names, coords)` 像拉链一样把两列数据的第 0 项、第 1 项……两两扣合在一起。但如果 `names` 有 3 个站名、`coords` 只有 2 个坐标，默认 `zip()` 只产出 2 对，**第 3 个站名 `"东站"` 会毫无声息地消失**！',
          '因此处理必须一一对应的资料时，务必先用 `len()` 检查等长，或在 Python 3.10+ 中传入 **`strict=True`** 让长度不一致立刻暴露为 `ValueError`。',
        ],
        code: {
          caption: '先校验长度再 zip 配对，杜绝静默漏站',
          code: `names = ["北站", "广场", "东站"]
coords = [(2, 5), (4, 4), (7, 3)]

if len(names) != len(coords):
    print("数量不一致:", len(names), len(coords))
else:
    for name, coord in zip(names, coords, strict=True):
        print(name, coord)`,
          output: `北站 (2, 5)
广场 (4, 4)
东站 (7, 3)`,
        },
      },
      {
        heading: '2. zip() 进阶：快速拼出字典',
        paragraphs: [
          '把等长的键列表和值列表传给 `dict(zip(keys, values))`，一行就能组装出映射字典，非常实用。',
        ],
        code: {
          caption: '用 dict(zip(...)) 将两列资料合成为站名坐标字典',
          code: `names = ["北站", "广场"]
coords = [(2, 5), (4, 4)]
stop_dict = dict(zip(names, coords))
print(stop_dict)`,
          output: `{'北站': (2, 5), '广场': (4, 4)}`,
        },
      },
    ],
    mistakes: [
      {
        title: '直接 zip() 不查长度，悄悄丢掉末尾未配对记录',
        wrongCode: `names = ["北站", "广场", "东站"]
coords = [(2, 5), (4, 4)]
for n, c in zip(names, coords):
    print(n, c)   # 悄悄漏掉了 "东站"，程序不报任何错！`,
        rightCode: `names = ["北站", "广场", "东站"]
coords = [(2, 5), (4, 4)]
if len(names) != len(coords):
    print("数量不一致:", len(names), len(coords))`,
        reason: 'zip() 默认按最短序列截断；业务要求严格一一对应时，必须先查 len() 或启用 strict=True。',
      },
    ],
    exercises: [
      {
        id: 'ex-043-1',
        title: '练习 1：带长度校验的站名与坐标并行配对',
        goal: '给定 `names = ["北站", "广场", "东站"]` 和 `coords = [(2, 5), (4, 4)]`，若长度不等打印 `数量不一致: 3 2`，否则用 `zip()` 逐行打印配对结果。',
        starterCode: `names = ["北站", "广场", "东站"]
coords = [(2, 5), (4, 4)]
# 请先校验长度是否一致，再决定报错还是 zip 遍历
`,
        solutionCode: `names = ["北站", "广场", "东站"]
coords = [(2, 5), (4, 4)]
if len(names) != len(coords):
    print("数量不一致:", len(names), len(coords))
else:
    for name, coord in zip(names, coords):
        print(name, coord)`,
        expectedOutput: `数量不一致: 3 2`,
      },
    ],
    takeaway: 'zip() 可将多列数据并行配对；为防默认按短截断静默丢数据，配对前先查 len() 一致，或在 Python 3.10+ 使用 strict=True。',
  },

  44: {
    episodeId: 44,
    summaryOneLiner:
      '掌握集合（set）的创建（空集合必须写 set()，{} 是空字典）、自动去重特性，以及增删全集（add/update/remove/discard/pop/clear）。',
    cityConnection:
      '城市规划馆的环线公交一天经过 3 次“广场”：放进 `set(route)` 瞬间算出覆盖了几个**不同**站点，但原来的 `route` 列表要留好，因为集合不保留顺序和重复次数。',
    objectives: [
      '牢记空集合必须用 `set()` 创建（`{}` 是空字典），理解集合「无序、元素唯一、元素须可哈希」三大特征',
      '会用 `set(list)` 快速去重，并用 `sorted(s)` 获得稳定的有序输出',
      '全面掌握集合增删方法：`add`、`update`、`remove`、`discard`、`pop`、`clear`（重点区分 `remove` vs `discard`）',
    ],
    syntaxCards: [
      { syntax: 's = set() / s = {"北站", "广场"}', meaning: '创建空集合必须用 set()（{} 是空字典）；非空集合用花括号' },
      { syntax: 's.add(x) / s.update(seq)', meaning: 'add 添加单个元素；update 批量并入多个元素（自动去重）' },
      { syntax: 's.remove(x) vs s.discard(x)', meaning: '均删除元素 x；不存在时 remove 报 KeyError，discard 静默跳过不报错' },
      { syntax: 's.pop() / s.clear()', meaning: 'pop 弹出并返回一个元素；clear 清空集合' },
    ],
    sections: [
      {
        heading: '1. 集合去重与列表的分工',
        paragraphs: [
          '**集合（`set`）**只关心“有哪些不同的元素”，自动剔除重复项，且 `x in s` 成员判断速度极快（O(1)）。但集合**没有索引顺序**，也不记录某项出现过几次。',
          '因此工程上的黄金分工是：**用 `set` 算覆盖范围与去重，把原 `list` 保留下来查先后顺序和 `.count()` 次数**。打印集合时搭配 `sorted(s)`，可确保每次运行输出顺序完全确定。',
        ],
        code: {
          caption: '统计环线不同站数，同时保留原列表查次数与首末站',
          code: `route = ["北站", "广场", "公园", "广场", "东站", "广场"]
unique_stops = set(route)
print("总经停次:", len(route), "不同站数:", len(unique_stops))
print("广场次数:", route.count("广场"), "首末站:", route[0], "->", route[-1])
print("去重排序:", sorted(unique_stops))`,
          output: `总经停次: 6 不同站数: 4
广场次数: 3 首末站: 北站 -> 广场
去重排序: ['东站', '公园', '北站', '广场']`,
        },
      },
      {
        heading: '2. 集合增删方法全集：remove vs discard',
        paragraphs: [
          '向集合加 1 个元素用 `add()`，批量加多个用 `update()`；删除元素时，如果不确定元素是否在集合中，优先用 **`discard()`**——它在元素不存在时绝不会抛出 `KeyError`。',
        ],
        table: {
          headers: ['方法', '作用', '元素不存在时'],
          rows: [
            ['`s.add(x)`', '添加单个元素 `x`（已存在则忽略）', '正常加入'],
            ['`s.update(iterable)`', '批量添加可迭代对象中的所有元素', '逐个加入并去重'],
            ['`s.remove(x)`', '删除元素 `x`', '❌ 抛出 `KeyError`'],
            ['`s.discard(x)`', '安全删除元素 `x`', '✅ 静默忽略，不报错'],
            ['`s.pop()` / `s.clear()`', '弹出任一元素 / 清空整个集合', '空集合 `pop()` 报 `KeyError`'],
          ],
        },
        code: {
          caption: '演示空集合 set()、add/update 与 discard 安全删除',
          code: `stops = set()
stops.add("北站")
stops.update(["广场", "北站", "公园"])
stops.discard("不存在的站")    # 安全，不报错
stops.remove("公园")
print(sorted(stops))`,
          output: `['北站', '广场']`,
        },
      },
    ],
    mistakes: [
      {
        title: '用 {} 创建空集合，实际建成了空字典',
        wrongCode: `empty = {}
print(type(empty))   # <class 'dict'>！调用 empty.add("北站") 会报 AttributeError`,
        rightCode: `empty = set()
print(type(empty))   # <class 'set'>
empty.add("北站")`,
        reason: '花括号 {} 留给了空字典，创建空集合唯一正确的写法是 set()。',
      },
    ],
    exercises: [
      {
        id: 'ex-044-1',
        title: '练习 1：用集合去重并维护站点集合',
        goal: '将 `route = ["北站", "广场", "公园", "广场", "东站", "广场"]` 转为集合 `stops`，用 `add("医院")` 新增站点，用 `discard("机场")` 安全尝试删除不存在站，最后打印 `len(stops)` 和 `sorted(stops)`。',
        starterCode: `route = ["北站", "广场", "公园", "广场", "东站", "广场"]
# 1. 转为集合 stops
# 2. add("医院")，discard("机场")
# 3. 打印 len(stops) 与 sorted(stops)
`,
        solutionCode: `route = ["北站", "广场", "公园", "广场", "东站", "广场"]
stops = set(route)
stops.add("医院")
stops.discard("机场")
print(len(stops))
print(sorted(stops))`,
        expectedOutput: `5
['东站', '公园', '北站', '医院', '广场']`,
      },
    ],
    takeaway: '空集合必须写 set()；集合用来快速去重和统计覆盖范围，add/update 管增，remove/discard/pop/clear 管删（不确定是否存在时优先 discard）。',
  },

  45: {
    episodeId: 45,
    summaryOneLiner:
      '全面掌握集合运算全集（并集 |、交集 &、差集 -、对称差集 ^、子集/超集 <= >=、isdisjoint），完成城市规划馆换乘地图 transfer_map.py 验收交付。',
    cityConnection:
      '城市规划馆交付站（`transfer_map.py`）：两条公交线能换乘的站是交集 `&`，总覆盖站是并集 `|`，某条线独有站是差集 `-`；最后还要同时验收「有换乘站」与「完全无交点」两种线路！',
    objectives: [
      '熟练使用四大集合运算符及对应方法：并集 `|`/`union`、交集 `&`/`intersection`、差集 `-`/`difference`、对称差集 `^`/`symmetric_difference`',
      '会判断集合关系：子集 `<=`/`issubset`、超集 `>=`/`issuperset` 与无交集 `isdisjoint()`',
      '理解差集具有方向性（`A - B ≠ B - A`），并在 `transfer_map.py` 中覆盖有交点与无交点两种边界验收',
    ],
    syntaxCards: [
      { syntax: 'a | b  /  a.union(b)', meaning: '并集：两条线路覆盖的全部站点（自动去重）' },
      { syntax: 'a & b  /  a.intersection(b)', meaning: '交集：两条线路共同经过的可换乘站点' },
      { syntax: 'a - b  /  a ^ b', meaning: '差集（仅在 a 不在 b，有方向）；对称差集（只在其中一条线的站）' },
      { syntax: 'a <= b / a >= b / a.isdisjoint(b)', meaning: '子集（issubset）/ 超集（issuperset）/ 是否完全无交点（isdisjoint）' },
    ],
    sections: [
      {
        heading: '1. 集合运算与关系判断全表',
        paragraphs: [
          'Python 把数学里的集合论运算直接做进了运算符和方法里，运算结果都是**新集合**（不修改原集合）：',
        ],
        table: {
          headers: ['运算名称', '运算符', '等价方法', '公交线路含义'],
          rows: [
            ['并集', '`a | b`', '`a.union(b)`', '两线总覆盖站点'],
            ['交集', '`a & b`', '`a.intersection(b)`', '两线共同可换乘站'],
            ['差集（有方向）', '`a - b`', '`a.difference(b)`', '仅 1 号线有、2 号线没有的站'],
            ['对称差集', '`a ^ b`', '`a.symmetric_difference(b)`', '两条线各自独有（不可换乘）的站'],
            ['子集 / 超集', '`a <= b` / `a >= b`', '`a.issubset(b)` / `a.issuperset(b)`', '某支线是否被主线完全覆盖'],
            ['是否无交集', '—', '`a.isdisjoint(b)`', '两条线是否完全没有共同站（`True` 表示无法换乘）'],
          ],
        },
        code: {
          caption: 'transfer_map.py：交集、并集、双向差集与对称差集',
          code: `line1 = {"北站", "广场", "公园", "东站"}
line2 = {"南门", "广场", "东站", "医院"}

print("可换乘(&):", sorted(line1 & line2))
print("总覆盖(|):", len(line1 | line2), sorted(line1 | line2))
print("仅1号线(-):", sorted(line1 - line2))
print("非换乘站(^):", sorted(line1 ^ line2))`,
          output: `可换乘(&): ['东站', '广场']
总覆盖(|): 6 ['东站', '公园', '北站', '医院', '南门', '广场']
仅1号线(-): ['公园', '北站']
非换乘站(^): ['公园', '北站', '医院', '南门']`,
        },
      },
      {
        heading: '2. 集合关系与“完全无交点”边界验收',
        paragraphs: [
          '验收换乘程序时，除了测有共同站的 `line1` 与 `line2`，还必须测**完全没有共同站**的 `line1` 与 `line3`：`line1.isdisjoint(line3)` 为 `True`，交集为空集合 `set()`，此时 `if transfers:` 为 `False`，应明确提示 `"可换乘: 无"`。',
        ],
        code: {
          caption: '子集/超集判断与无交点线路验收',
          code: `line1 = {"北站", "广场", "公园", "东站"}
shuttle = {"北站", "广场"}
line3 = {"西湖", "机场"}

print("支线是1号线子集:", shuttle <= line1, line1.issuperset(shuttle))
print("1与3无交点:", line1.isdisjoint(line3))

transfers = line1 & line3
if transfers:
    print("可换乘:", sorted(transfers))
else:
    print("可换乘: 无")`,
          output: `支线是1号线子集: True True
1与3无交点: True
可换乘: 无`,
        },
      },
    ],
    mistakes: [
      {
        title: '误以为差集满足交换律（把 line1 - line2 当成 line2 - line1）',
        wrongCode: `# 想找“仅 2 号线独有站”，却写了 line1 - line2
only_line2 = line1 - line2   # 得到的是仅 1 号线的站！`,
        rightCode: `only_line1 = line1 - line2   # 仅 1 号线独有
only_line2 = line2 - line1   # 仅 2 号线独有`,
        reason: '并集 |、交集 &、对称差集 ^ 满足交换律，但差集 - 有严格方向性，a - b 表示“在 a 中但不在 b 中”。',
      },
    ],
    exercises: [
      {
        id: 'ex-045-1',
        title: '练习 1：验收换乘地图 transfer_map.py',
        goal: '给定 `line1 = {"北站", "广场", "公园", "东站"}` 与 `line2 = {"南门", "广场", "东站", "医院"}`，计算交集 `transfers`、并集 `all_stops`、差集 `only_line1` 与 `only_line2`，并按 `transfer_map.py` 格式用 `sorted()` 打印 4 行报告。',
        starterCode: `line1 = {"北站", "广场", "公园", "东站"}
line2 = {"南门", "广场", "东站", "医院"}
# 计算 transfers, all_stops, only_line1, only_line2 并打印
`,
        solutionCode: `line1 = {"北站", "广场", "公园", "东站"}
line2 = {"南门", "广场", "东站", "医院"}
transfers = line1 & line2
all_stops = line1 | line2
only_line1 = line1 - line2
only_line2 = line2 - line1
if transfers:
    print("可换乘:", sorted(transfers))
else:
    print("可换乘: 无")
print("总覆盖:", len(all_stops), sorted(all_stops))
print("仅首条线:", sorted(only_line1))
print("仅次条线:", sorted(only_line2))`,
        expectedOutput: `可换乘: ['东站', '广场']
总覆盖: 6 ['东站', '公园', '北站', '医院', '南门', '广场']
仅首条线: ['公园', '北站']
仅次条线: ['医院', '南门']`,
      },
    ],
    takeaway: '交集 & 找共同换乘站、并集 | 算总覆盖、差集 - 找单方独有（注意方向）、对称差集 ^ 找非重叠项，再用 <= / >= / isdisjoint 判断包含与无交点边界。',
  },
};
