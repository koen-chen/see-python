import type { PauseQuiz } from '../../types';

export const QUIZZES_PART1: Record<number, PauseQuiz> = {
  // ==================== 第 2 章：运算符、动态类型与优先级（Ep 6–10） ====================
  6: {
    prompt:
      '智能便利店收银代码执行下面两行时，结果分别是什么？\nprint("10" + "6")\nprint(10 + "6")',
    options: [
      {
        id: 'a',
        label: '第一行输出 16，第二行输出 16',
        isCorrect: false,
        feedback:
          '❌ "10" 和 "6" 带着引号，都是字符串 str；字符串用 + 做的是首尾拼接而不是数学加法。',
      },
      {
        id: 'b',
        label: '第一行输出 106，第二行触发 TypeError 报错',
        isCorrect: true,
        feedback:
          '✅ 精准！运算符行为由值的类型决定：str + str 做拼接得 "106"，而强类型的 Python 禁止 int 与 str 直接相加。',
      },
      {
        id: 'c',
        label: '第一行输出 106，第二行自动把 10 转成字符串输出 106',
        isCorrect: false,
        feedback:
          '❌ Python 不会偷偷做隐式类型转换，10 + "6" 会直接抛出 TypeError，必须显式转换或用逗号分隔传给 print()。',
      },
    ],
  },

  7: {
    prompt:
      '便利店排队系统依次执行下面三行代码，运行到第 3 行时会发生什么？\nticket = 3\nticket = "已取餐"\nprint(ticket - 1)',
    options: [
      {
        id: 'a',
        label: '触发 TypeError：此时 ticket 指向字符串 "已取餐"，不支持减法',
        isCorrect: true,
        feedback:
          '✅ 正确！Python 是动态类型语言，允许变量改指向新类型的值，但运算能否执行始终取决于它此刻指向的值的类型。',
      },
      {
        id: 'b',
        label: '正常输出 2，因为 ticket 最初绑定的是整数 3',
        isCorrect: false,
        feedback:
          '❌ 第 2 行已经把 ticket 改指向 "已取餐"，原来的 3 不再被 ticket 引用，第 3 行读到的是字符串。',
      },
      {
        id: 'c',
        label: '第 2 行就会报错，Python 不允许给整数变量赋字符串',
        isCorrect: false,
        feedback:
          '❌ 变量名本身没有固定类型，第 2 行改绑字符串完全合法；真正报错的是第 3 行对 str 做减法。',
      },
    ],
  },

  8: {
    prompt:
      '便利店打包面包时运行下面两行代码，输出结果分别是？\nprint(20 / 5, type(20 / 5))\nprint(17 // 5, 17 % 5)',
    options: [
      {
        id: 'a',
        label: "第一行 4 <class 'int'>，第二行 3 2",
        isCorrect: false,
        feedback:
          '❌ Python 3 中真除法 / 即使刚好除尽，返回值也永远是浮点数 float（4.0），而不是整数 4。',
      },
      {
        id: 'b',
        label: "第一行 4.0 <class 'float'>，第二行 3.4 2",
        isCorrect: false,
        feedback:
          '❌ 整除运算符 // 会向下取整求完整组数，17 // 5 得到整数 3，只有真除 17 / 5 才得 3.4。',
      },
      {
        id: 'c',
        label: "第一行 4.0 <class 'float'>，第二行 3 2",
        isCorrect: true,
        feedback:
          '✅ 漂亮！真除 / 恒返回 float，分组计算用 // 得整袋数 3、用 % 得余数 2，且 3 * 5 + 2 == 17 闭环验算成立。',
      },
    ],
  },

  9: {
    prompt:
      '已知 price = 10; count = 3; discount = 2。运行 print(price - discount * count) 和 print(-3 ** 2)，分别输出多少？',
    options: [
      {
        id: 'a',
        label: '24 和 9',
        isCorrect: false,
        feedback:
          '❌ 乘法 * 高于减法 -，不加括号会先算 2 * 3 = 6；乘方 ** 高于一元负号，-3 ** 2 等价于 -(3 ** 2)。',
      },
      {
        id: 'b',
        label: '4 和 -9',
        isCorrect: true,
        feedback:
          '✅ 完全正确！牢记优先级「() > ** > 一元正负号 > * / // % > + -」，有歧义时果断加圆括号最稳妥。',
      },
      {
        id: 'c',
        label: '4 和 9',
        isCorrect: false,
        feedback:
          '❌ 第一式算对了，但 ** 的优先级高于一元负号 -，所以 -3 ** 2 会先算 3 ** 2 得 9 再取负得 -9，想算 (-3) 的平方必须加括号。',
      },
    ],
  },

  10: {
    prompt:
      '团购规则：每 5 个一袋 40 元，散装 10 元/个。某段代码误写成 bags = (count - 1) // 5; left = count - bags * 5。用哪笔测试订单能立刻揪出这个 Bug？',
    options: [
      {
        id: 'a',
        label: 'count = 17（有零头），它会错算整袋数',
        isCorrect: false,
        feedback:
          '❌ 代入 17 时 (17 - 1) // 5 恰好也得 3 袋余 2 个（140 元），普通订单会让这个 Bug 蒙混过关！',
      },
      {
        id: 'b',
        label: 'count = 3（不足一袋），它会多算 1 袋',
        isCorrect: false,
        feedback:
          '❌ 代入 3 时 (3 - 1) // 5 == 0 袋余 3 个（30 元），同样碰巧和正确答案一样，抓不出问题。',
      },
      {
        id: 'c',
        label: 'count = 15（刚好整袋），它会误算成 2 袋 5 散共 130 元，而非 120 元',
        isCorrect: true,
        feedback:
          '✅ 太准了！分组逻辑一定要测“刚好整除（余数为 0）”的边界订单，(15 - 1) // 5 == 2 会立刻暴露少算一袋的漏洞。',
      },
    ],
  },

  // ==================== 第 3 章：输入、类型转换、字符串与格式化（Ep 11–15） ====================
  11: {
    prompt:
      '在咖啡亭自助机中运行 qty = input("数量：")，顾客敲下 05 并回车。随后执行 print(qty + qty) 和 print(type(qty))，输出什么？',
    options: [
      {
        id: 'a',
        label: "第一行输出 0505，第二行输出 <class 'str'>",
        isCorrect: true,
        feedback:
          '✅ 牢记铁律：input() 读到的永远是字符串 str，因此既会原样保住前导零 "05"，也会在 + 运算时拼成 "0505"。',
      },
      {
        id: 'b',
        label: "第一行输出 10，第二行输出 <class 'int'>",
        isCorrect: false,
        feedback:
          '❌ input() 绝不会自动把用户输入转成整数，无论敲下什么字符，它返回的都是 str。',
      },
      {
        id: 'c',
        label: "第一行输出 55，第二行输出 <class 'str'>",
        isCorrect: false,
        feedback:
          '❌ input() 不会自动去掉字符串开头的前导零，只有用 int("05") 转为整数后前导 0 才会消失。',
      },
    ],
  },

  12: {
    prompt: '关于 Python 显式类型转换与真值规则，下面哪一组结果完全正确？',
    options: [
      {
        id: 'a',
        label: 'int("2.5") 得到 2，bool("0") 得到 False',
        isCorrect: false,
        feedback:
          '❌ int() 不能直接解析含小数点的字符串（int("2.5") 会报 ValueError）；且 "0" 是非空字符串，bool("0") 为 True。',
      },
      {
        id: 'b',
        label: 'int(3.9) 得到 4，bool("") 得到 True',
        isCorrect: false,
        feedback:
          '❌ int(3.9) 是直接截断小数部分得到 3（不是四舍五入）；空字符串 "" 属于 Falsy，bool("") 为 False。',
      },
      {
        id: 'c',
        label: 'float("2.5") 得到 2.5，bool("0") 得到 True',
        isCorrect: true,
        feedback:
          '✅ 准确！带小数点的文本要用 float() 转换；bool() 里只有零值、None 和空字符串/空容器是 False，非空串 "0" 恒为 True。',
      },
    ],
  },

  13: {
    prompt:
      '运行下面这段清洗咖啡取餐站名的代码，控制台最终打印出什么？\nstation = "  市集 东门  "\nstation.strip()\nprint("[" + station + "]")',
    options: [
      {
        id: 'a',
        label: '[市集东门]',
        isCorrect: false,
        feedback:
          '❌ 一错在没用变量接住返回值，二错在 strip() 只清首尾空白、不会删中间空格（中间空格要靠 replace(" ", "")）。',
      },
      {
        id: 'b',
        label: '[  市集 东门  ]',
        isCorrect: true,
        feedback:
          '✅ 抓到要害了！字符串是不可变对象，station.strip() 只返回新字符串而不改原变量，必须写 station = station.strip() 接住。',
      },
      {
        id: 'c',
        label: '[市集 东门]',
        isCorrect: false,
        feedback:
          '❌ 第 2 行没有把返回值重新赋给 station，所以第 3 行打印的仍然是带首尾空格的原始字符串。',
      },
    ],
  },

  14: {
    prompt:
      '已知 price = 12.5; qty = 2，下面哪行代码能严格打印出「合计：25.00元」且不修改原变量？',
    options: [
      {
        id: 'a',
        label: 'print(f"合计：{price * qty:.2f}元")',
        isCorrect: true,
        feedback:
          '✅ 正确！引号前加 f 启用 f-string，:.2f 会在显示时把 25.0 补齐为两位小数 25.00，同时不改动原数值。',
      },
      {
        id: 'b',
        label: 'print("合计：{price * qty:.2f}元")',
        isCorrect: false,
        feedback:
          '❌ 引号前面漏写了 f，Python 会把它当普通字符串，原样印出字面花括号 {price * qty:.2f}。',
      },
      {
        id: 'c',
        label: 'print(f"合计：{price * qty}元")',
        isCorrect: false,
        feedback:
          '❌ 12.5 * 2 的浮点结果是 25.0，不加 :.2f 时只会输出「合计：25.0元」，缺少末尾补零。',
      },
    ],
  },

  15: {
    prompt:
      '通用自助机 kiosk.py 要同时处理面包店单价 "10" 与咖啡亭单价 "12.5"，并保住取餐号 " 007 " 的前导零。转换步骤该怎么写？',
    options: [
      {
        id: 'a',
        label: 'ticket = int(raw_ticket.strip()); price = int(raw_price.strip()); qty = int(raw_qty.strip())',
        isCorrect: false,
        feedback:
          '❌ ticket 转成 int 会把前导零 "007" 吃成 7，且 price 用 int() 遇到 "12.5" 会直接触发 ValueError 崩溃。',
      },
      {
        id: 'b',
        label: 'ticket = raw_ticket.strip(); price = float(raw_price.strip()); qty = int(raw_qty.strip())',
        isCorrect: true,
        feedback:
          '✅ 规范！编号留 str 保前导零，单价用 float() 兼容整数与小数价格，数量用 int()，各归其位。',
      },
      {
        id: 'c',
        label: 'ticket = raw_ticket.strip(); price = int(raw_price.strip()); qty = float(raw_qty.strip())',
        isCorrect: false,
        feedback:
          '❌ 写反了：单价才可能带小数（必须用 float），把 "12.5" 交给 int() 会直接报 ValueError。',
      },
    ],
  },

  // ==================== 第 4 章：比较运算、条件分支与逻辑组合（Ep 16–20） ====================
  16: {
    prompt:
      '配送站规则“满 30 元免运费”。当 amount = 30 时，依次计算 amount > 30、amount >= 30、20 <= amount <= 50，结果分别是？',
    options: [
      {
        id: 'a',
        label: 'True、True、True',
        isCorrect: false,
        feedback:
          '❌ 严格大于 > 不包含边界本身，30 > 30 的结果是 False；中文里的“满 30”必须写成 >= 30。',
      },
      {
        id: 'b',
        label: 'False、True、False',
        isCorrect: false,
        feedback:
          '❌ Python 支持链式比较，20 <= 30 <= 50 等价于 (20 <= 30) and (30 <= 50)，两边都成立所以为 True。',
      },
      {
        id: 'c',
        label: 'False、True、True',
        isCorrect: true,
        feedback:
          '✅ 准确！> 排除边界、>= 包含边界，链式比较 20 <= amount <= 50 则能一步完成区间判定。',
      },
    ],
  },

  17: {
    prompt:
      '运行下面这段配送费判断代码，控制台一共会打印几行？\namount = 35\nif amount >= 30:\n    print("免配送费")\nelse:\n    print("未满 30 元")\nprint("请付配送费 5 元")',
    options: [
      {
        id: 'a',
        label: '只打印 1 行："免配送费"',
        isCorrect: false,
        feedback:
          '❌ 注意看最后一行没有缩进！它不在 else 块内，而是两条分支汇合后的顶格语句，所以仍然会执行。',
      },
      {
        id: 'b',
        label: '报 IndentationError 缩进错误，无法运行',
        isCorrect: false,
        feedback:
          '❌ 这段代码语法完全合法，Python 只会把顶格的最后一行当作 if/else 结束后的普通语句照常运行。',
      },
      {
        id: 'c',
        label: '打印 2 行："免配送费" 和 "请付配送费 5 元"',
        isCorrect: true,
        feedback:
          '✅ 慧眼如炬！Python 靠 4 空格缩进决定代码归属，取消缩进就离开分支，无论条件真假都会执行。',
      },
    ],
  },

  18: {
    prompt:
      '满赠规则：“满 50 送杯子，满 30 送贴纸，每单只送一件”。若写成 if amount >= 30: print("送贴纸") 接 elif amount >= 50: print("送杯子")，amount = 55 时会输出什么？',
    options: [
      {
        id: 'a',
        label: '输出 "送贴纸"，50 元档被排在前面的 30 元档提前截胡',
        isCorrect: true,
        feedback:
          '✅ 切中要害！if / elif 自上而下命中首项即停，存在包含关系的条件必须把高门槛（>= 50）写在最前面。',
      },
      {
        id: 'b',
        label: '输出 "送杯子"，因为 Python 会挑最接近 55 的档位',
        isCorrect: false,
        feedback:
          '❌ Python 不会比较“哪个更接近”，它只按代码从上往下的顺序检查，55 >= 30 先为真就会立刻进入第一分支。',
      },
      {
        id: 'c',
        label: '同时输出 "送贴纸" 和 "送杯子"',
        isCorrect: false,
        feedback:
          '❌ 只有写成两个独立的 if 才会同时触发；elif 与 if 互斥，命中前一个就会跳过后面的 elif。',
      },
    ],
  },

  19: {
    prompt:
      '已知 in_stock = False; is_open = False; can_pickup = True。对比不加括号的 in_stock and is_open or can_pickup 与加括号的 in_stock and (is_open or can_pickup)，结果分别是？',
    options: [
      {
        id: 'a',
        label: 'False 和 False',
        isCorrect: false,
        feedback:
          '❌ 因为 and 优先级高于 or，不加括号时会先算 False and False 得 False，再算 False or True，缺货也会误判成 True！',
      },
      {
        id: 'b',
        label: 'True 和 False',
        isCorrect: true,
        feedback:
          '✅ 精准！逻辑优先级为 not > and > or，混写 and 与 or 时务必用圆括号 () 明确业务分组。',
      },
      {
        id: 'c',
        label: 'True 和 True',
        isCorrect: false,
        feedback:
          '❌ 加括号后先算括号内得 True，再与 in_stock (False) 做 and，一假即假，结果是 False。',
      },
    ],
  },

  20: {
    prompt:
      '配送站把常量 FREE_LIMIT 从 30 降到了 20。为了验证公告与 if amount >= FREE_LIMIT 的边界都没写错（例如误写成 >），最应该用哪三笔订单验收？',
    options: [
      {
        id: 'a',
        label: '10 元、25 元、100 元',
        isCorrect: false,
        feedback:
          '❌ 这三笔全避开了 20 元临界点，就算代码里把 >= 错写成 >，这三笔测试也完全测不出来。',
      },
      {
        id: 'b',
        label: '20 元、30 元、50 元',
        isCorrect: false,
        feedback:
          '❌ 这三笔全都免运费，缺少门槛下方（19 元）的反例，无法确认未满 20 元时能正常收取配送费。',
      },
      {
        id: 'c',
        label: '19 元、20 元、21 元',
        isCorrect: true,
        feedback:
          '✅ 标准三点边界测试法！「门槛 - 1、正好到门槛、门槛 + 1」能一次性把符号写反与边界漏判全部测透。',
      },
    ],
  },

  // ==================== 第 5 章：for 循环、range() 与累加器（Ep 21–25） ====================
  21: {
    prompt:
      '运行下面这段路灯巡检代码，最后打印的 lamp 和 count 分别是多少？\ncount = 0\nfor lamp in range(3):\n    count += 1\nfor x in range(0):\n    count += 10\nprint(lamp, count)',
    options: [
      {
        id: 'a',
        label: '2 和 3',
        isCorrect: true,
        feedback:
          '✅ 精准！range(3) 依次产出 0、1、2 共 3 轮（末值为 2），而 range(0) 是空序列，循环体一次也不执行。',
      },
      {
        id: 'b',
        label: '3 和 3',
        isCorrect: false,
        feedback:
          '❌ range(3) 从 0 起算、到 3 - 1 结束，只产出 0、1、2，不包含 3 本身。',
      },
      {
        id: 'c',
        label: '2 和 13',
        isCorrect: false,
        feedback:
          '❌ range(0) 没有任何元素，第二个循环执行 0 轮，count += 10 根本不会被运行。',
      },
    ],
  },

  22: {
    prompt:
      '街道共有 total = 10 盏路灯（1 号到 10 号）。对比 range(1, total) 和 range(1, total + 1)，它们分别覆盖到几号灯为止？',
    options: [
      {
        id: 'a',
        label: '前者到 10 号，后者到 11 号',
        isCorrect: false,
        feedback:
          '❌ range(start, stop) 严格排除终点 stop（左闭右开），所以两者都不会包含终点本身。',
      },
      {
        id: 'b',
        label: '前者只到 9 号（漏掉 10 号灯），后者完整覆盖到 10 号灯',
        isCorrect: true,
        feedback:
          '✅ 记牢左闭右开 [start, stop)：含头不含尾，想从 1 数到 total 必须把终点写成 total + 1。',
      },
      {
        id: 'c',
        label: '两者都覆盖到 10 号灯，后者只是多空转一轮',
        isCorrect: false,
        feedback:
          '❌ range(1, 10) 只生成 9 个数（1~9），10 号灯真的会漏亮；这是最经典的差一错误（Off-by-one）。',
      },
    ],
  },

  23: {
    prompt: '要用负步长倒序巡检 5 号到 1 号路灯，下面哪个表达式能产出 [5, 4, 3, 2, 1]？',
    options: [
      {
        id: 'a',
        label: 'list(range(5, 1, -1))',
        isCorrect: false,
        feedback:
          '❌ 负步长依然遵循「含起点、不含终点」，stop 写 1 会在 2 处停下，产出 [5, 4, 3, 2]，漏掉了 1 号灯。',
      },
      {
        id: 'b',
        label: 'list(range(1, 5, -1))',
        isCorrect: false,
        feedback:
          '❌ 步长为负却把起点设得比终点小（1 < 5），方向相反，结果直接是空列表 []。',
      },
      {
        id: 'c',
        label: 'list(range(5, 0, -1))',
        isCorrect: true,
        feedback:
          '✅ 漂亮！负步长要求 start > stop，且因为排除终点 stop，想倒数到 1 必须把终点写成 0。',
      },
    ],
  },

  24: {
    prompt:
      '巡检 5 盏路灯时写出了下面这段代码，最终打印的 checked 是多少？\nfor lamp in range(1, 6):\n    checked = 0\n    checked += 1\nprint(checked)',
    options: [
      {
        id: 'a',
        label: '5',
        isCorrect: false,
        feedback:
          '❌ 看仔细：checked = 0 缩进在了循环体内部，每进入新一轮都会把之前记的数清空归零！',
      },
      {
        id: 'b',
        label: '1',
        isCorrect: true,
        feedback:
          '✅ 一眼揪出 Bug！计数器与累加器的初始值（checked = 0）必须放在 for 循环外面，放在里面每轮都会重置。',
      },
      {
        id: 'c',
        label: '15',
        isCorrect: false,
        feedback:
          '❌ 这里加的是 1（不是加 lamp），而且每轮开头都被 checked = 0 清零，最后只剩下第 5 轮的 1。',
      },
    ],
  },

  25: {
    prompt:
      '下面这段带 for ... else 的路灯全检代码，运行后会输出什么？\nfor s in ["正常", "故障", "正常"]:\n    if s == "故障":\n        print("发现故障")\n        break\nelse:\n    print("全线正常")',
    options: [
      {
        id: 'a',
        label: '只输出 "发现故障"，不会执行 else 块',
        isCorrect: true,
        feedback:
          '✅ 精准！for ... else 的 else 含义是“未触发 break 正常跑完”，一旦中途 break 就会直接跳过 else。',
      },
      {
        id: 'b',
        label: '先输出 "发现故障"，循环结束后再输出 "全线正常"',
        isCorrect: false,
        feedback:
          '❌ 很多人会误以为 else 总在循环后执行；其实它只在没有发生 break 时运行，被 break 打断就不会进 else。',
      },
      {
        id: 'c',
        label: '只输出 "全线正常"，因为列表最后一项是 "正常"',
        isCorrect: false,
        feedback:
          '❌ 循环在第 2 项 "故障" 时就触发了 break 立刻退出，压根不会走到第 3 项，也不会走 else。',
      },
    ],
  },

  // ==================== 第 6 章：while 循环、break 与 continue（Ep 26–30） ====================
  26: {
    prompt:
      '班车满 4 人发车。如果误把条件写成 while riders <= 4:，从 riders = 2 开始每轮 riders += 1，循环结束时 riders 是多少？',
    options: [
      {
        id: 'a',
        label: '4',
        isCorrect: false,
        feedback:
          '❌ 当 riders 变成 4 时，条件 4 <= 4 依然为 True，还会再执行一轮 riders += 1 导致超载。',
      },
      {
        id: 'b',
        label: '5',
        isCorrect: true,
        feedback:
          '✅ 准确！while 每轮先判条件再执行，4 <= 4 仍为真会多跑一轮变成 5；满 4 人即停应写 riders < 4。',
      },
      {
        id: 'c',
        label: '3',
        isCorrect: false,
        feedback:
          '❌ riders 为 3 时 3 <= 4 为真，循环还会继续；直到 riders 增到 5 使 5 <= 4 为假才会停止。',
      },
    ],
  },

  27: {
    prompt: '下面三段 while 循环中，哪一段能够正常终止而不会陷入死循环？',
    options: [
      {
        id: 'a',
        label: 'riders = 2; steps = 0\nwhile riders < 4:\n    steps += 1',
        isCorrect: false,
        feedback:
          '❌ 循环体只更新了无关变量 steps，条件依赖的 riders 永远停在 2，会无限死循环。',
      },
      {
        id: 'b',
        label: 'riders = 2\nwhile riders < 4:\n    riders -= 1',
        isCorrect: false,
        feedback:
          '❌ 更新方向写反了！riders 变成 1、0、-1……离终止边界 4 越来越远，永远满足 riders < 4。',
      },
      {
        id: 'c',
        label: 'riders = 2\nwhile riders < 4:\n    riders += 1',
        isCorrect: true,
        feedback:
          '✅ 正确！while 能结束的前提是：循环体内更新了条件依赖的状态，且方向确实朝终止边界逼近。',
      },
    ],
  },

  28: {
    prompt:
      '运行下面这段公交发车事件处理代码，最终打印的 riders 是多少？\nriders = 0\nfor event in ["上车", "发车", "上车", "上车"]:\n    if event == "发车":\n        break\n    riders += 1\nprint(riders)',
    options: [
      {
        id: 'a',
        label: '1',
        isCorrect: true,
        feedback:
          '✅ 精准！第 1 轮上车后 riders 变 1，第 2 轮遇到 "发车" 立刻 break 跳出整层循环，后面的 "上车" 不再处理。',
      },
      {
        id: 'b',
        label: '3',
        isCorrect: false,
        feedback:
          '❌ 那是 continue 的效果（只跳过 "发车" 继续往后读）；break 会直接终止整个 for 循环。',
      },
      {
        id: 'c',
        label: '0',
        isCorrect: false,
        feedback:
          '❌ 列表第 1 项是 "上车"，在遇到第 2 项 "发车" 之前已经成功执行过一次 riders += 1。',
      },
    ],
  },

  29: {
    prompt:
      '用 while 过滤问路事件时，不小心把 idx += 1 写在了 continue 后面：\nevents = ["问路", "上车"]\nidx = 0\nwhile idx < len(events):\n    if events[idx] == "问路":\n        continue\n    idx += 1\n运行后会怎样？',
    options: [
      {
        id: 'a',
        label: '跳过 "问路"，接着处理完 "上车" 后正常结束',
        isCorrect: false,
        feedback:
          '❌ 在 while 循环中游标 idx 不会像 for 那样自动推进，continue 会把本轮后面的 idx += 1 一并跳过！',
      },
      {
        id: 'b',
        label: '卡在 idx == 0 陷入死循环，因为 continue 跳过了 idx += 1',
        isCorrect: true,
        feedback:
          '✅ 排坑高手！在 while 循环里，推进游标/状态的语句（idx += 1）务必写在 continue 之前。',
      },
      {
        id: 'c',
        label: '触发 IndexError 列表越界错误',
        isCorrect: false,
        feedback:
          '❌ idx 根本没有机会增大，永远停在合法下标 0 上反复判断 "问路"，表现为死循环而非越界。',
      },
    ],
  },

  30: {
    prompt:
      '在 shuttle.py 中设 max_rounds = 5，且 rounds += 1 正确写在 continue 之前。若连续收到 6 次 "问路"，循环最终如何结束？',
    options: [
      {
        id: 'a',
        label: '因为一直触发 continue 跳过，导致程序死循环',
        isCorrect: false,
        feedback:
          '❌ 只要 rounds += 1 写在 continue 之前，哪怕每轮都是 "问路"，rounds 也会稳步递增到 5 触发安全退出。',
      },
      {
        id: 'b',
        label: '必须把 6 次 "问路" 全部处理完才会结束',
        isCorrect: false,
        feedback:
          '❌ while 条件里有 rounds < max_rounds（5 轮上限），跑完第 5 轮就会立刻兜底结束，不会去读第 6 条。',
      },
      {
        id: 'c',
        label: '跑满 5 轮后由 rounds < max_rounds 拦停，输出 0 人与 "超时发车"',
        isCorrect: true,
        feedback:
          '✅ 完美！max_rounds 保护配合先递增 rounds 再 continue，能彻底杜绝干扰事件把系统拖入死循环。',
      },
    ],
  },

  // ==================== 第 7 章：列表（list）、切片与深浅拷贝（Ep 31–35） ====================
  31: {
    prompt:
      '已知 queue = ["小林", "阿南", "周周", "老陈"]。执行 first, *rest = queue 后，queue[-1] 和 rest 的值分别是？',
    options: [
      {
        id: 'a',
        label: '"老陈" 和 ["阿南", "周周", "老陈"]',
        isCorrect: true,
        feedback:
          '✅ 准确！负索引 -1 指向队尾 "老陈"，星号解包 *rest 永远把剩余元素收集成一个新的列表 list。',
      },
      {
        id: 'b',
        label: '"小林" 和 ["阿南", "周周", "老陈"]',
        isCorrect: false,
        feedback:
          '❌ 队首下标是 0（queue[0] == "小林"），负索引 -1 表示倒数第 1 项即队尾 "老陈"。',
      },
      {
        id: 'c',
        label: '"老陈" 和 ("阿南", "周周", "老陈")',
        isCorrect: false,
        feedback:
          '❌ 注意类型细节：无论原序列是列表还是元组，带星号 * 的解包变量永远生成 list，而不是 tuple。',
      },
    ],
  },

  32: {
    prompt:
      '运行下面三行排序代码，控制台会打印出什么？\nnums = [3, 1, 2]\nres = nums.sort()\nprint(res, nums)',
    options: [
      {
        id: 'a',
        label: '[1, 2, 3] [3, 1, 2]',
        isCorrect: false,
        feedback:
          '❌ 那是内置函数 res = sorted(nums) 的表现；列表方法 nums.sort() 会直接修改原列表，且不返回新列表。',
      },
      {
        id: 'b',
        label: 'None [1, 2, 3]',
        isCorrect: true,
        feedback:
          '✅ 避开高频大坑！list.sort()、reverse()、append() 等原地方法统一返回 None；要保留原表拿新表请用 sorted()。',
      },
      {
        id: 'c',
        label: '[1, 2, 3] [1, 2, 3]',
        isCorrect: false,
        feedback:
          '❌ nums.sort() 原地排好 nums 后返回的是 None 而不是排好的列表，千万不要写 nums = nums.sort() 覆盖原变量！',
      },
    ],
  },

  33: {
    prompt:
      '公交站台目前只有 2 人：q = ["小林", "阿南"]。直接执行 print(q[:3], q[3:]) 会发生什么？',
    options: [
      {
        id: 'a',
        label: '触发 IndexError，因为下标 3 超出了列表长度',
        isCorrect: false,
        feedback:
          '❌ 单个下标索引 q[3] 才会报 IndexError；切片对越界下标极其宽容，会自动安全截断。',
      },
      {
        id: 'b',
        label: "输出 ['小林', '阿南'] [None]",
        isCorrect: false,
        feedback:
          '❌ 切片不会用 None 填充空缺，起点超过长度时直接返回空列表 []。',
      },
      {
        id: 'c',
        label: "输出 ['小林', '阿南'] []，切片越界不会报错",
        isCorrect: true,
        feedback:
          '✅ 精准！切片自动截断且不修改原列表，无论队列够不够 3 人，q[:3] + q[3:] == q 始终成立。',
      },
    ],
  },

  34: {
    prompt:
      '运行下面这段嵌套列表拷贝代码后，shallow[0][1] 和 deep[0][1] 分别是？\nimport copy\nplan = [["小林", "1车"]]\nshallow = plan.copy()\ndeep = copy.deepcopy(plan)\nplan[0][1] = "2车"',
    options: [
      {
        id: 'a',
        label: '"1车" 和 "1车"',
        isCorrect: false,
        feedback:
          '❌ plan.copy() 是浅拷贝，只复制了外层列表，里面的子列表 ["小林", "1车"] 依然和 plan 共享同一份引用。',
      },
      {
        id: 'b',
        label: '"2车" 和 "1车"',
        isCorrect: true,
        feedback:
          '✅ 通透！浅拷贝在嵌套可变结构下仍共享内层子对象，只有 copy.deepcopy() 会递归复制实现彻底隔离。',
      },
      {
        id: 'c',
        label: '"2车" 和 "2车"',
        isCorrect: false,
        feedback:
          '❌ copy.deepcopy() 已经把内层子列表也完整复制了一份，修改 plan[0][1] 完全不会影响 deep。',
      },
    ],
  },

  35: {
    prompt:
      '一班车上有两位同名乘客 bus = ["小林", "阿南", "小林"]。若用 for name in bus: print(bus.index(name) + 1, name) 发座号，第 3 位乘客会拿到几号座？',
    options: [
      {
        id: 'a',
        label: '1 号座（发生撞号），应改用 enumerate(bus, start=1)',
        isCorrect: true,
        feedback:
          '✅ 抓准病根！list.index(x) 每次都返回首次出现的下标，重名必定撞号；按位置配号请用 enumerate(seq, start=1)。',
      },
      {
        id: 'b',
        label: '3 号座，index() 会记住上次查找的位置继续往后找',
        isCorrect: false,
        feedback:
          '❌ index() 默认每次都从下标 0 从头搜索，因此第 3 位 "小林" 查出的下标依然是 0，加 1 后撞成 1 号座。',
      },
      {
        id: 'c',
        label: '报错 ValueError，列表不允许存放两个相同的字符串',
        isCorrect: false,
        feedback:
          '❌ 列表完全允许重复元素（去重是集合 set 的事），这里不会报错，但会悄悄发出错误座号。',
      },
    ],
  },

  // ==================== 第 8 章：字典（dict）、增删改查与嵌套遍历（Ep 36–40） ====================
  36: {
    prompt: '关于字典的键（Key），下面哪一行代码能够正常运行而不触发 TypeError？',
    options: [
      {
        id: 'a',
        label: 'station_map = {[2, 5]: "北站"}',
        isCorrect: false,
        feedback:
          '❌ 列表是可变对象，不可哈希，作字典键会立即报 TypeError: unhashable type: \'list\'。',
      },
      {
        id: 'b',
        label: 'station_map = {{"x": 2}: "北站"}',
        isCorrect: false,
        feedback:
          '❌ 字典本身也是可变对象，不可哈希，不能作为另一个字典的键（只能作为值）。',
      },
      {
        id: 'c',
        label: 'station_map = {(2, 5): "北站"}',
        isCorrect: true,
        feedback:
          '✅ 正确！字典的键必须可哈希（不可变），str、int 以及只含不可变元素的 tuple 都可以安全作键。',
      },
    ],
  },

  37: {
    prompt:
      '已知 ming = {"name": "阿明", "phone": ""}。执行 "阿明" in ming 和 ming.get("phone", "未登记")，结果分别是？',
    options: [
      {
        id: 'a',
        label: 'True 和 "未登记"',
        isCorrect: false,
        feedback:
          '❌ 一错在 in 默认只查字典的键不查值；二错在 "phone" 键已存在，get() 不会用默认值替换空字符串 ""。',
      },
      {
        id: 'b',
        label: 'False 和 ""（空字符串）',
        isCorrect: true,
        feedback:
          '✅ 太细心了！in 只查键（查值要写 in d.values()）；get() 仅在键缺失时返回默认值，遇空字符串需额外判空。',
      },
      {
        id: 'c',
        label: 'False 和 "未登记"',
        isCorrect: false,
        feedback:
          '❌ 查键判断对了，但 ming 里确实存在 "phone" 键（只是值为 ""），get() 见到键存在就会原样返回 ""。',
      },
    ],
  },

  38: {
    prompt:
      '依次执行下面四行代码，最后一行 print(backup) 会得到什么结果？\ncard = {"name": "小林", "stop": "北站"}\nbackup = card\ndel card\nprint(backup)',
    options: [
      {
        id: 'a',
        label: "输出 {'name': '小林', 'stop': '北站'}",
        isCorrect: true,
        feedback:
          '✅ 彻底分清了！del card 只解除变量名 card 的绑定，只要 backup 仍指向该字典，数据对象就完好无损。',
      },
      {
        id: 'b',
        label: '触发 NameError，因为字典数据已经被 del 销毁了',
        isCorrect: false,
        feedback:
          '❌ 只有继续访问已被解绑的名字 card 才会报 NameError；del card 不会清掉其他变量对同一对象的引用。',
      },
      {
        id: 'c',
        label: '输出 {}（空字典）',
        isCorrect: false,
        feedback:
          '❌ 清空字典内容的是 card.clear()，删单个键是 del card["stop"]；del card 只是删掉了变量标签本身。',
      },
    ],
  },

  39: {
    prompt:
      '遍历市民卡 card = {"ticket": "T01", "name": "小林"} 时，直接写成 for k, v in card: 会发生什么？',
    options: [
      {
        id: 'a',
        label: '正常依次解包出 ("ticket", "T01") 和 ("name", "小林")',
        isCorrect: false,
        feedback:
          '❌ 直接遍历字典只会依次产出键字符串（如 "ticket"），并不会自动给出对应的值。',
      },
      {
        id: 'b',
        label: '触发 ValueError：直接遍历只产出键名字符串，无法解包为 k, v',
        isCorrect: true,
        feedback:
          '✅ 精准！直接遍历 dict 得到的是键（等价于 .keys()），想同时拿到键和值必须写 for k, v in card.items():。',
      },
      {
        id: 'c',
        label: '不报错，但只把键名赋给 k，把 None 赋给 v',
        isCorrect: false,
        feedback:
          '❌ Python 解包要求数量严格匹配，尝试把 6 个字符的 "ticket" 拆成 2 个变量会立刻抛出 ValueError。',
      },
    ],
  },

  40: {
    prompt:
      '在含 T01、T02、T03 三张卡的列表中查找 target = "T03" 时，若把 else: print("未找到记录") 写进了 for 循环内的 if 后面，运行结果会怎样？',
    options: [
      {
        id: 'a',
        label: '只在确认全部记录都不匹配时打印 1 次 "未找到记录"',
        isCorrect: false,
        feedback:
          '❌ if 配对的 else 每轮都会执行，只要当前这张卡不是 T03 就会立刻打印一次，根本不会等整轮扫完。',
      },
      {
        id: 'b',
        label: '报 SyntaxError，for 循环内部不能写 else',
        isCorrect: false,
        feedback:
          '❌ 语法完全合法，错在逻辑位置：没找到的结论必须等整个列表遍历完才能下。',
      },
      {
        id: 'c',
        label: '扫到 T01 和 T02 时会误打印 2 次 "未找到记录"，随后才找到 T03',
        isCorrect: true,
        feedback:
          '✅ 经典排查案例！查找未命中提示应用 found 标记（或 for ... break ... else）放在循环外部统一判断。',
      },
    ],
  },

  // ==================== 第 9 章：元组（tuple）、集合（set）与并行解包（Ep 41–45） ====================
  41: {
    prompt:
      '运行下面三行代码，打印出来的两个类型分别是什么？\na = ("北站")\nb = ("北站",)\nprint(type(a), type(b))',
    options: [
      {
        id: 'a',
        label: "<class 'tuple'> <class 'tuple'>",
        isCorrect: false,
        feedback:
          '❌ 只有一个元素且没有逗号时，圆括号只起普通分组作用，("北站") 本质上仍是字符串 str。',
      },
      {
        id: 'b',
        label: "<class 'str'> <class 'tuple'>",
        isCorrect: true,
        feedback:
          '✅ 牢记单元素元组陷阱：决定元组的其实是逗号，单个元素的元组必须写成 (x,) 才算数。',
      },
      {
        id: 'c',
        label: "<class 'str'> <class 'list'>",
        isCorrect: false,
        feedback:
          '❌ 圆括号加逗号创建的是不可变元组 tuple，只有方括号 [] 才会创建列表 list。',
      },
    ],
  },

  42: {
    prompt:
      '已知 bus_a = 3; bus_b = 8。分别执行「写法甲：bus_a = bus_b; bus_b = bus_a」与「写法乙：bus_a, bus_b = bus_b, bus_a」，最终 (bus_a, bus_b) 分别是？',
    options: [
      {
        id: 'a',
        label: '写法甲得 (8, 8)，写法乙得 (8, 3)',
        isCorrect: true,
        feedback:
          '✅ 透彻！多重赋值会先把等号右侧所有旧值算完打包成元组，再同时赋给左侧，因此无需临时变量也不会覆盖旧值。',
      },
      {
        id: 'b',
        label: '写法甲得 (8, 3)，写法乙得 (8, 3)',
        isCorrect: false,
        feedback:
          '❌ 写法甲第一句就把 bus_a 改成了 8（旧值 3 已丢），第二句再把 8 赋给 bus_b，最终两变量全是 8。',
      },
      {
        id: 'c',
        label: '写法甲得 (3, 3)，写法乙得 (8, 3)',
        isCorrect: false,
        feedback:
          '❌ 赋值是从右往左读：bus_a = bus_b 是把右侧的 8 赋给左侧 bus_a，所以两者最后都变成 8 而非 3。',
      },
    ],
  },

  43: {
    prompt:
      '已知 names = ["北站", "广场", "东站"]，coords = [(2, 5), (4, 4)]。直接执行 list(zip(names, coords)) 会得到什么？',
    options: [
      {
        id: 'a',
        label: '直接抛出 ValueError，因为两个列表长度不等',
        isCorrect: false,
        feedback:
          '❌ 只有显式传入 strict=True（Python 3.10+）时才会报错；默认 zip() 不会报错，而是静默截断！',
      },
      {
        id: 'b',
        label: "[('北站', (2, 5)), ('广场', (4, 4)), ('东站', None)]",
        isCorrect: false,
        feedback:
          '❌ 内置 zip() 不会用 None 补齐短序列，只要最短的序列耗尽就会立刻停止。',
      },
      {
        id: 'c',
        label: "[('北站', (2, 5)), ('广场', (4, 4))]，悄悄丢掉了 \"东站\" 且不报错",
        isCorrect: true,
        feedback:
          '✅ 牢记 zip() 的静默截断特性！要求严格一一对应时，配对前务必先检查 len() 一致或使用 strict=True。',
      },
    ],
  },

  44: {
    prompt: '想新建一个空集合、加入 "北站"，并安全尝试删除可能不存在的 "机场"，哪段代码不会报错？',
    options: [
      {
        id: 'a',
        label: 's = {}; s.add("北站"); s.discard("机场")',
        isCorrect: false,
        feedback:
          '❌ {} 创建的是空字典 dict 而不是空集合，调用 s.add() 会直接触发 AttributeError！',
      },
      {
        id: 'b',
        label: 's = set(); s.add("北站"); s.discard("机场")',
        isCorrect: true,
        feedback:
          '✅ 满分！创建空集合必须用 set()，不确定元素是否存在时用 discard() 删除可以安全跳过不报错。',
      },
      {
        id: 'c',
        label: 's = set(); s.add("北站"); s.remove("机场")',
        isCorrect: false,
        feedback:
          '❌ 集合中不存在 "机场" 时，remove("机场") 会抛出 KeyError 中断程序，安全删除应改用 discard()。',
      },
    ],
  },

  45: {
    prompt:
      '已知 1 号线 a = {"北站", "广场", "公园"}，2 号线 b = {"广场", "医院"}。集合运算 a & b、a - b、b - a 的结果分别是？',
    options: [
      {
        id: 'a',
        label: '{"广场"}、{"北站", "公园"}、{"医院"}',
        isCorrect: true,
        feedback:
          '✅ 准确！交集 & 找共同换乘站，差集 - 有严格方向性：a - b 是仅 1 号线独有，b - a 是仅 2 号线独有。',
      },
      {
        id: 'b',
        label: '{"广场"}、{"北站", "公园"}、{"北站", "公园"}',
        isCorrect: false,
        feedback:
          '❌ 差集不满足交换律！a - b 表示“在 a 中但不在 b 中”，反过来 b - a 得到的是仅在 b 中的 {"医院"}。',
      },
      {
        id: 'c',
        label: '{"北站", "广场", "公园", "医院"}、{"北站", "公园"}、{"医院"}',
        isCorrect: false,
        feedback:
          '❌ 把交集 & 和并集 | 记反了：| 才是求总覆盖并集，& 求的是两条线都经过的共同站 {"广场"}。',
      },
    ],
  },

  // ==================== 第 10 章：函数定义、参数、返回值与作用域（Ep 46–50） ====================
  46: {
    prompt:
      '运行下面这段城轨检票代码，控制台会输出什么？\ndef check_ticket():\n    print("请出示车票")\nprint("窗口开门")\ncheck_ticket',
    options: [
      {
        id: 'a',
        label: '先输出 "窗口开门"，再输出 "请出示车票"',
        isCorrect: false,
        feedback:
          '❌ 最后一行只写了函数名 check_ticket 而漏掉了圆括号 ()，它只是读取函数对象本身，并不会运行函数体。',
      },
      {
        id: 'b',
        label: '只输出 "窗口开门"，函数体一次也不会执行',
        isCorrect: true,
        feedback:
          '✅ 精准！def 只是登记流程手册，不加 () 不会触发执行；真正调用必须写 check_ticket()。',
      },
      {
        id: 'c',
        label: '触发 SyntaxError，因为调用函数漏掉了圆括号',
        isCorrect: false,
        feedback:
          '❌ 在 Python 中函数也是普通对象，单独写下函数名完全符合语法不会报错，只是不会执行里面的代码。',
      },
    ],
  },

  47: {
    prompt:
      '下面这段代码错把空列表 [] 设为默认参数：\ndef add_stop(stop, route=[]):\n    route.append(stop)\n    return route\n依次调用 add_stop("南站") 和 add_stop("北站")，第二次调用的返回值是？',
    options: [
      {
        id: 'a',
        label: "['北站']，每次调用都会新建一个空列表",
        isCorrect: false,
        feedback:
          '❌ 默认参数值只在 def 定义函数时求值一次，而不是每次调用重新创建，两次调用共用的是同一个列表！',
      },
      {
        id: 'b',
        label: '触发 TypeError，Python 语法禁止把列表写成默认参数',
        isCorrect: false,
        feedback:
          '❌ Python 语法并不拦截这种写法，正因如此它才是最隐蔽的工程陷阱之一，需要开发者自觉用 None 规避。',
      },
      {
        id: 'c',
        label: "['南站', '北站']，两次调用共享同一个默认列表而串台",
        isCorrect: true,
        feedback:
          '✅ 避坑高手！可变对象（list/dict/set）绝不能直接作默认参数，标准写法是 route=None 并在函数内 if route is None: route = []。',
      },
    ],
  },

  48: {
    prompt:
      '运行下面这段城轨票价汇总代码，执行到第 3 行时会发生什么？\ndef show_fare(km):\n    print(km * 2)\ntotal = show_fare(4) + show_fare(6)\nprint(total)',
    options: [
      {
        id: 'a',
        label: '触发 TypeError：show_fare() 没有 return，默认返回 None，无法做 None + None',
        isCorrect: true,
        feedback:
          '✅ 彻底分清！print() 只把文字印在屏幕上，函数调用本身仍返回 None；要把结果交给后续算式必须用 return。',
      },
      {
        id: 'b',
        label: '依次输出 8、12，最后输出 20',
        isCorrect: false,
        feedback:
          '❌ show_fare(4) 和 show_fare(6) 确实会先在屏幕打印 8 和 12，但它们的返回值都是 None，相加立刻报错。',
      },
      {
        id: 'c',
        label: '输出 8、12，最后打印 None',
        isCorrect: false,
        feedback:
          '❌ None 不能参与 + 运算，执行 None + None 时就会抛出 TypeError，程序根本到不了第 4 行的 print(total)。',
      },
    ],
  },

  49: {
    prompt:
      '运行下面这段城轨售票计数代码，会发生什么？\nsold = 0\ndef sell_one():\n    sold += 1\nsell_one()',
    options: [
      {
        id: 'a',
        label: '全局变量 sold 正常加 1 变成 1',
        isCorrect: false,
        feedback:
          '❌ 在函数内只读全局变量是可以的，但只要函数体内出现对 sold 的赋值（包括 +=），Python 就会把它静态认定为局部变量。',
      },
      {
        id: 'b',
        label: '不报错，但外部的全局变量 sold 依然保持 0',
        isCorrect: false,
        feedback:
          '❌ 如果是直接写 sold = 1 才会新建局部变量而不报错；sold += 1 需要先读再写，读未初始化的局部变量会直接崩溃。',
      },
      {
        id: 'c',
        label: '触发 UnboundLocalError：sold 被视为局部变量，但执行 += 时尚未绑定初值',
        isCorrect: true,
        feedback:
          '✅ 精准拿捏 LEGB 作用域！遇到这种需求不要急着写 global，最佳实践是把 sold 当参数传入、用 return 返回新值。',
      },
    ],
  },

  50: {
    prompt:
      '定义了带类型提示的函数 def calc_fare(km: int) -> int: return 2 + km * 2。如果直接传入字符串调用 calc_fare("5")，会发生什么？',
    options: [
      {
        id: 'a',
        label: 'Python 按 km: int 自动把 "5" 转成整数 5，返回 12',
        isCorrect: false,
        feedback:
          '❌ Type Hints 只是给人和静态分析工具看的接口契约，Python 运行时绝不会帮你自动转换类型。',
      },
      {
        id: 'b',
        label: '触发 TypeError：类型提示在运行时不强制转换，"5" * 2 得 "55"，再算 2 + "55" 报错',
        isCorrect: true,
        feedback:
          '✅ 非常扎实！Type Hints 提升可读性与 IDE 检查能力，但外部文本输入在运行时仍必须显式用 int() 转换。',
      },
      {
        id: 'c',
        label: '直接返回字符串 "255"',
        isCorrect: false,
        feedback:
          '❌ "5" * 2 会算出字符串 "55"，接着执行 2 + "55" 时因为 int 与 str 不能直接相加，会抛出 TypeError。',
      },
    ],
  },
};
