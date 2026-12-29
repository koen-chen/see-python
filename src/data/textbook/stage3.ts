import type { TextbookLesson } from '../../types';

export const TEXTBOOK_STAGE3: Record<number, TextbookLesson> = {
  46: {
    episodeId: 46,
    summaryOneLiner:
      '学会用 def 把重复步骤封装成函数，分清「定义函数（写手册）」与「调用函数（按下执行键）」的本质区别。',
    cityConnection:
      '漫游第 10 站「城轨站」：每个检票口都要反复执行同一套查票流程；把流程写成 def check_ticket() 后，检票口只要呼叫名字就能复用整套步骤。',
    objectives: [
      '掌握 def 函数名(): 的定义语法与缩进规则，理解函数体在定义阶段不会立即执行',
      '分清函数名本身（引用）与函数名加圆括号 ()（调用执行）的区别',
      '学会在主流程中多次调用同一个函数，观察代码执行顺序如何跳入函数体再返回',
    ],
    syntaxCards: [
      { syntax: 'def 函数名():', meaning: '定义一个函数并记住名字，此时只存步骤、不立即运行' },
      { syntax: '函数名()', meaning: '调用函数：真正跳进函数体按顺序执行内部代码' },
      { syntax: '函数名', meaning: '不加括号只代表函数对象本身，不会触发执行' },
    ],
    sections: [
      {
        heading: '1. 定义（def）≠ 执行：写好手册 vs 按下开关',
        paragraphs: [
          '在 Python 中，使用关键字 `def` 定义函数时，解释器只会把缩进块里的代码打包保存，并绑定到函数名上，**不会运行函数体里的任何一行**。',
          '只有写下带圆括号的调用语句（如 `check_ticket()`）时，程序才会跳进函数内部执行，执行完毕后再回到调用处的下一行继续运行。',
        ],
        table: {
          headers: ['写法', '含义', '是否运行函数体', '常见现象'],
          rows: [
            ['`def check_ticket(): ...`', '定义函数（建流程手册）', '❌ 否', '单独运行不会有任何输出'],
            ['`check_ticket()`', '调用函数（执行流程）', '✅ 是', '依次执行缩进块中的每一行'],
            ['`check_ticket`', '读取函数对象本身', '❌ 否', '打印时显示 `<function check_ticket ...>`'],
          ],
        },
        code: {
          caption: '观察主流程与函数调用的执行顺序',
          code: `def check_ticket():
    print("请出示车票")
    print("查票完成")

print("窗口开门")
check_ticket()
print("接待下一位")
check_ticket()`,
          output: `窗口开门
请出示车票
查票完成
接待下一位
请出示车票
查票完成`,
        },
      },
      {
        heading: '2. 函数命名规范与代码复用价值',
        bullets: [
          '**命名规范（PEP 8）**：函数名与变量名一样采用全小写加下划线（`snake_case`），通常用**动词或动宾短语**表达动作，例如 `check_ticket`、`calc_fare`。',
          '**先定义、后调用**：Python 从上往下执行，调用语句必须写在 `def` 定义之后，否则会触发 `NameError`。',
          '**一次修改，处处生效**：把 5 行查票逻辑封装进函数后，以后要在 10 个地方查票或修改提示语，只需改 `def` 里的一处。',
        ],
      },
    ],
    mistakes: [
      {
        title: '调用函数时漏写圆括号 ()',
        wrongCode: `def check_ticket():
    print("请出示车票")

check_ticket   # 什么都不会输出！`,
        rightCode: `def check_ticket():
    print("请出示车票")

check_ticket()  # 加上 () 才会真正执行`,
        reason: '不加括号只是取出函数对象本身，Python 不会报错也不会执行函数体。',
      },
      {
        title: '在定义之前就调用函数',
        wrongCode: `check_ticket()  # NameError: name 'check_ticket' is not defined

def check_ticket():
    print("请出示车票")`,
        rightCode: `def check_ticket():
    print("请出示车票")

check_ticket()`,
        reason: 'Python 逐行执行，运行到调用语句时必须已经执行过对应的 def 定义。',
      },
    ],
    exercises: [
      {
        id: 'ex-046-1',
        title: '练习 1：建立城轨站查票窗口函数并接待两位乘客',
        goal: '定义一个名为 `check_ticket` 的函数，函数内打印 `"请出示车票"`；接着先打印 `"窗口开门"`，连续调用两次 `check_ticket()`，最后打印 `"窗口关闭"`。',
        starterCode: `# 定义 check_ticket 函数


print("窗口开门")
# 在下面调用两次 check_ticket()

print("窗口关闭")`,
        solutionCode: `def check_ticket():
    print("请出示车票")

print("窗口开门")
check_ticket()
check_ticket()
print("窗口关闭")`,
        expectedOutput: `窗口开门
请出示车票
请出示车票
窗口关闭`,
      },
    ],
    takeaway: '执行 def 只是把步骤封装起来并记住名字，真正运行函数体必须靠带圆括号 () 的调用语句。',
  },

  47: {
    episodeId: 47,
    summaryOneLiner:
      '掌握形参/实参、位置参数、关键字参数、默认参数（及可变默认参数陷阱），以及 *args / **kwargs 可变参数与解包调用。',
    cityConnection:
      '城轨站售票口需要按里程和票种灵活计价：省略票种时默认按普通票处理，遇到团体票还能用 *args 一次接住多位乘客的里程！',
    objectives: [
      '分清形参（定义时的占位符）与实参（调用时传入的值），熟练使用位置参数、关键字参数与默认参数',
      '避开可变默认参数陷阱（绝不写 items=[]，改用 items=None 并在函数内初始化）',
      '掌握 *args（打包为元组）、**kwargs（打包为字典）以及调用时的 * / ** 参数解包',
    ],
    syntaxCards: [
      { syntax: 'def f(km, kind="普通"):', meaning: '默认参数必须放在普通必填参数之后；省略时自动套用默认值' },
      { syntax: 'f(10, kind="学生")', meaning: '关键字参数：按形参名传值，可读性高且不受位置限制' },
      { syntax: 'def f(*args, **kwargs):', meaning: '*args 收集多余位置参数为元组；**kwargs 收集多余关键字参数为字典' },
      { syntax: 'f(*nums, **cfg)', meaning: '调用端解包：将序列拆成位置参数、将字典拆成关键字参数传入' },
    ],
    sections: [
      {
        heading: '1. 位置参数、关键字参数与默认参数',
        paragraphs: [
          '定义函数时括号里的变量叫**形参（Parameter）**，调用时真正传进去的值叫**实参（Argument）**。给形参指定默认值后，调用者可以省略它，也可以通过位置或关键字覆盖它。',
        ],
        table: {
          headers: ['参数类型', '定义 / 调用写法', '特点与规则'],
          rows: [
            ['位置参数', '`show_fare(4, "学生")`', '按从左到右的顺序一一对应传入'],
            ['关键字参数', '`show_fare(km=4, kind="学生")`', '按名字传值，可任意调换顺序；必须写在位置参数之后'],
            ['默认参数', '`def show_fare(km, kind="普通"):`', '省略时用默认值；默认值形参必须放在无默认值形参之后'],
            ['`*args`', '`def total(*kms):`', '把任意数量的位置实参打包成 `tuple`（元组）'],
            ['`**kwargs`', '`def log(**info):`', '把任意数量的关键字实参打包成 `dict`（字典）'],
          ],
        },
        code: {
          caption: '默认参数与关键字参数计价',
          code: `def show_fare(km, kind="普通"):
    fare = km * 2
    if kind == "学生":
        fare = fare // 2
    print(kind, fare)

show_fare(6)                 # 省略 kind，使用默认 "普通"
show_fare(6, "学生")          # 位置参数覆盖
show_fare(10, kind="学生")    # 关键字参数，语义更清晰`,
          output: `普通 12
学生 6
学生 10`,
        },
      },
      {
        heading: '2. *args / **kwargs 与参数解包',
        paragraphs: [
          '当参数个数事先不确定（例如团体一次买多张票，或附带不定项的备注字段）时，可以用 `*args` 和 `**kwargs`。在调用端，也可以用 `*` 和 `**` 把现成的列表或字典拆开传给函数。',
        ],
        code: {
          caption: '用 *args 汇总团体票，用 ** 解包配置字典',
          code: `def group_fare(*kms, kind="普通"):
    total = 0
    for km in kms:
        fare = km * 2
        total += fare // 2 if kind == "学生" else fare
    print(f"{kind}团({len(kms)}人): {total}元")

group_fare(4, 6, 10)
trips = [4, 6]
opts = {"kind": "学生"}
group_fare(*trips, **opts)   # 解包列表与字典`,
          output: `普通团(3人): 40元
学生团(2人): 10元`,
        },
      },
      {
        heading: '3. 必避陷阱：可变默认参数（Mutable Default Argument）',
        paragraphs: [
          'Python 只在执行 `def` 定义函数时计算**一次**默认参数值，而不是每次调用重新创建。如果默认值写成 `records=[]`，多次调用会共用同一个列表并不断累加旧数据！正确写法是用 `None` 占位。',
        ],
      },
    ],
    mistakes: [
      {
        title: '把空列表 [] 直接当作默认参数',
        wrongCode: `def add_stop(stop, route=[]):
    route.append(stop)
    return route

print(add_stop("南站"))  # ['南站']
print(add_stop("北站"))  # ['南站', '北站'] ❌ 串台了！`,
        rightCode: `def add_stop(stop, route=None):
    if route is None:
        route = []
    route.append(stop)
    return route

print(add_stop("南站"))  # ['南站']
print(add_stop("北站"))  # ['北站'] ✅ 各自独立`,
        reason: '默认参数只在函数定义时求值一次；可变对象（list/dict/set）作默认值时必须用 None 并在函数体内新建。',
      },
      {
        title: '把无默认值的参数写在默认参数后面',
        wrongCode: `def show_fare(kind="普通", km):  # SyntaxError
    print(kind, km * 2)`,
        rightCode: `def show_fare(km, kind="普通"):
    print(kind, km * 2)`,
        reason: 'Python 语法规定所有必填位置形参必须排在带默认值的形参之前。',
      },
    ],
    exercises: [
      {
        id: 'ex-047-1',
        title: '练习 1：用 *args 与默认参数计算城轨团体总票价',
        goal: '补全 `calc_group_fare(*kms, kind="普通")`，每公里 2 元，若 `kind == "学生"` 则每张票整除 2（`fare // 2`），打印所有乘客的总票价。分别用 `(4, 6)` 和 `(4, 6, kind="学生")` 调用并输出结果。',
        starterCode: `def calc_group_fare(*kms, kind="普通"):
    total = 0
    # 遍历 kms 累加票价
    print(total)

calc_group_fare(4, 6)
calc_group_fare(4, 6, kind="学生")`,
        solutionCode: `def calc_group_fare(*kms, kind="普通"):
    total = 0
    for km in kms:
        fare = km * 2
        if kind == "学生":
            fare = fare // 2
        total += fare
    print(total)

calc_group_fare(4, 6)
calc_group_fare(4, 6, kind="学生")`,
        expectedOutput: `20
10`,
      },
    ],
    takeaway: '形参留接口、实参传数据；默认值避开可变对象（用 None 替代 []）；*args 收位置参数为元组，**kwargs 收关键字参数为字典。',
  },

  48: {
    episodeId: 48,
    summaryOneLiner:
      '彻底分清 return 返回值、print() 屏幕输出与默认返回值 None 的区别，并掌握多返回值（元组解包）与提前返回技巧。',
    cityConnection:
      '城轨站结算台要把两张车票合起来收款：如果算价函数只用 print() 喊出价格却不 return 交给结算台，结算台拿到的就是 None，一相加就会直接报错！',
    objectives: [
      '区分 print()（给人看）与 return（把值交回给调用者继续计算）的不同职责',
      '理解没有 return（或裸写 return）的函数默认返回 None，并能排查 NoneType 运算错误',
      '学会利用 return 提前结束函数，以及用 return a, b 返回多个值并在调用处解包',
    ],
    syntaxCards: [
      { syntax: 'return 表达式', meaning: '把计算结果交回给调用方，并立即结束当前函数的执行' },
      { syntax: 'return a, b', meaning: '多返回值：Python 自动打包成元组 (a, b)，调用处可用 x, y = f() 解包' },
      { syntax: 'None', meaning: '函数未执行 return 语句时的默认返回值，表示“空/无结果”' },
    ],
    sections: [
      {
        heading: '1. print() vs return vs None',
        paragraphs: [
          '初学函数最容易混淆的就是在函数里写了 `print()`，以为已经把结果“吐出来”了。其实 `print()` 只是把文字印在控制台屏幕上，函数调用表达式本身的值依然是 `None`。',
        ],
        table: {
          headers: ['对比项', '`print(x)`', '`return x`'],
          rows: [
            ['面向谁', '面向人类（显示在控制台屏幕）', '面向程序（交回给调用处的变量或算式）'],
            ['后续能否参与计算', '❌ 不能（调用结果仍是 `None`）', '✅ 可以（可赋值、加减、再传给别的函数）'],
            ['是否终止函数', '否，继续往下执行', '是，执行到 `return` 立刻退出函数'],
          ],
        },
        code: {
          caption: '对比只 print（拿到 None）与正确 return',
          code: `def show_fare(km):
    print(km * 2)          # 只打印，没有 return

ticket = show_fare(4)
print("拿到的是:", ticket)  # None

def calc_fare(km, kind="普通"):
    fare = km * 2
    if kind == "学生":
        return fare // 2   # 满足条件直接提前返回
    return fare

total = calc_fare(6, "普通") + calc_fare(6, "学生")
print("两张票合计:", total)`,
          output: `8
拿到的是: None
两张票合计: 18`,
        },
      },
      {
        heading: '2. 多返回值：自动打包元组与解包接收',
        paragraphs: [
          '当函数需要一次交回多个结果（如票种与票价、商与余数）时，直接用逗号分隔写出 `return kind, fare`。Python 会自动把它们打包成一个**元组（tuple）**，调用方可以直接用多个变量解包接收。',
        ],
        code: {
          caption: '一次返回票种与票价两个值并解包',
          code: `def quote_ticket(km, kind="普通"):
    fare = km * 2
    if kind == "学生":
        fare //= 2
    return kind, fare      # 等价于 return (kind, fare)

label, price = quote_ticket(5, "学生")
print(f"{label}票: {price}元")`,
          output: `学生票: 5元`,
        },
      },
    ],
    mistakes: [
      {
        title: '把只含 print() 的函数返回值拿来相加',
        wrongCode: `def show_fare(km):
    print(km * 2)

total = show_fare(4) + show_fare(6)  # TypeError: unsupported operand type(s) for +: 'NoneType' and 'NoneType'`,
        rightCode: `def calc_fare(km):
    return km * 2

total = calc_fare(4) + calc_fare(6)
print(total)`,
        reason: '没有 return 的函数返回 None，两个 None 无法做加法运算。',
      },
      {
        title: '在 return 后面写了永远执行不到的代码',
        wrongCode: `def calc_fare(km):
    return km * 2
    print("计算完毕")  # 死代码，永远不会运行`,
        rightCode: `def calc_fare(km):
    fare = km * 2
    print("计算完毕")
    return fare`,
        reason: '一旦执行到 return，函数立即结束并交回控制权，return 之后的语句不会运行。',
      },
    ],
    exercises: [
      {
        id: 'ex-048-1',
        title: '练习 1：返回多值元组并汇总两张车票总价',
        goal: '实现 `quote_ticket(km, kind="普通")`，每公里 2 元，学生票半价（整除 2），用 `return kind, fare` 返回元组。解包两次调用的结果（`6 公里普通票` 与 `6 公里学生票`），打印各自票价与两张票总价。',
        starterCode: `def quote_ticket(km, kind="普通"):
    # 计算票价并返回 (kind, fare)
    pass

k1, p1 = quote_ticket(6, "普通")
k2, p2 = quote_ticket(6, "学生")
print(f"{k1}:{p1} {k2}:{p2}")
print("总价:", p1 + p2)`,
        solutionCode: `def quote_ticket(km, kind="普通"):
    fare = km * 2
    if kind == "学生":
        fare = fare // 2
    return kind, fare

k1, p1 = quote_ticket(6, "普通")
k2, p2 = quote_ticket(6, "学生")
print(f"{k1}:{p1} {k2}:{p2}")
print("总价:", p1 + p2)`,
        expectedOutput: `普通:12 学生:6
总价: 18`,
      },
    ],
    takeaway: 'print() 只负责在屏幕显示，return 才把结果交给调用者；无 return 默认得 None，多返回值本质是元组解包。',
  },

  49: {
    episodeId: 49,
    summaryOneLiner:
      '掌握 Python 的 LEGB 作用域查找规则，分清局部变量（Local）与全局变量（Global），避开 UnboundLocalError 并慎用 global。',
    cityConnection:
      '城轨站服务大厅有全局公告牌（window = 1），售票窗口内部也有自己的临时编号（window = 9）：窗口内改自己的编号，不会改掉大厅公告牌！',
    objectives: [
      '熟记 LEGB 查找顺序（Local → Enclosing → Global → Built-in）',
      '理解函数内赋值会创建独立局部变量，不会影响外部同名全局变量',
      '知道 UnboundLocalError 的成因与 global 关键字的作用，养成用参数传进、return 传出的好习惯',
    ],
    syntaxCards: [
      { syntax: 'LEGB', meaning: '名字查找顺序：Local(局部) → Enclosing(嵌套外层) → Global(全局) → Built-in(内置)' },
      { syntax: 'global 变量名', meaning: '声明函数内要直接修改全局变量（工程中应尽量避免，改用 return）' },
      { syntax: 'nonlocal 变量名', meaning: '在嵌套内层函数中声明修改外层函数（Enclosing）的变量' },
    ],
    sections: [
      {
        heading: '1. LEGB 四层作用域速查',
        paragraphs: [
          '当你在代码中读取一个变量名时，Python 会严格按照 **L → E → G → B** 从内到外逐层查找，找到第一个匹配就停止；四层都找不到才报 `NameError`。',
        ],
        table: {
          headers: ['层级', '英文', '范围说明', '示例'],
          rows: [
            ['**L**', 'Local', '当前函数内部定义的变量与形参', '函数内 `window = 9`'],
            ['**E**', 'Enclosing', '嵌套函数的外层函数作用域', '闭包外层的 `rate = 0.8`'],
            ['**G**', 'Global', '当前 `.py` 模块顶层定义的变量', '文件顶部的 `base_fare = 2`'],
            ['**B**', 'Built-in', 'Python 内置名字空间', '`len`、`print`、`int`、`sum`'],
          ],
        },
        code: {
          caption: '同名局部变量互不干扰；函数内可读全局变量',
          code: `window = 1
base_fare = 2

def serve():
    window = 9                 # 新建局部变量，不改全局 window
    print("窗口内:", window)

def calc_fare(km):
    return km * base_fare      # 局部没有 base_fare，自动向上读取全局

print("调用前:", window)
serve()
print("调用后:", window)
print("5公里票价:", calc_fare(5))`,
          output: `调用前: 1
窗口内: 9
调用后: 1
5公里票价: 10`,
        },
      },
      {
        heading: '2. 为什么先读后写会报 UnboundLocalError？',
        paragraphs: [
          'Python 判定一个名字是局部还是全局，是在**编译函数体时静态决定的**。只要函数体里任何位置出现了 `count = ...` 或 `count += 1` 这样的赋值语句，整个函数里的 `count` 都会被当成**局部变量**。',
          '如果在赋值前就先读取 `count`，Python 不会去读全局变量，而是直接报错 `UnboundLocalError`。',
        ],
        bullets: [
          '虽然可以用 `global count` 强行修改全局变量，但这会让多个函数暗中耦合同一份全局状态，极难排查 Bug。',
          '**推荐写法（纯函数思路）**：把当前状态作为参数传进去，算完后用 `return` 返回新值，再由外部显式接收更新。',
        ],
      },
    ],
    mistakes: [
      {
        title: '在函数内直接对全局变量做 += 触发 UnboundLocalError',
        wrongCode: `sold = 0

def sell_one():
    sold += 1  # UnboundLocalError: cannot access local variable 'sold'

sell_one()`,
        rightCode: `sold = 0

def sell_one(current):
    return current + 1

sold = sell_one(sold)
print(sold)  # 1`,
        reason: 'sold += 1 包含赋值，使 sold 在函数内被静态认定为局部变量；通过参数传入并用 return 返回是最清晰安全的改法。',
      },
    ],
    exercises: [
      {
        id: 'ex-049-1',
        title: '练习 1：用 return 更新状态，保护全局变量不被意外污染',
        goal: '已有全局 `ticket = 100`。编写函数 `issue_next(current)` 返回 `current + 1`（不要使用 `global`），调用它得到 `new_ticket`，分别打印 `new_ticket` 与原全局 `ticket`，验证外部变量保持不变。',
        starterCode: `ticket = 100

def issue_next(current):
    # 返回下一张票号
    pass

new_ticket = issue_next(ticket)
print("新票号:", new_ticket)
print("原票号:", ticket)`,
        solutionCode: `ticket = 100

def issue_next(current):
    return current + 1

new_ticket = issue_next(ticket)
print("新票号:", new_ticket)
print("原票号:", ticket)`,
        expectedOutput: `新票号: 101
原票号: 100`,
      },
    ],
    takeaway: 'Python 按 LEGB 顺序查名字；函数内出现赋值就会被静态视为局部变量；尽量用「参数传入 + return 返回」代替 global。',
  },

  50: {
    episodeId: 50,
    summaryOneLiner:
      '完成第 10 章综合作品：用 Docstring 和 Type Hints 编写共用票价函数，并认识高阶函数、lambda、map/filter、闭包与装饰器。',
    cityConnection:
      '城轨站实战交付 `fare_service.py`：让售票机和问询台共用同一个带文档和类型提示的 `calc_fare()`，改一次起步价，全大厅立刻同步！',
    objectives: [
      '为函数编写规范的 Docstring 文档字符串与 Type Hints 类型提示，并牢记类型提示在运行时不强制检查',
      '理解高阶函数（函数可作参数和返回值），会用 lambda、map() 和 filter() 处理批量数据',
      '建立对闭包（Closure）与装饰器（@decorator）的初步认知，读懂常见框架中的 @ 语法',
    ],
    syntaxCards: [
      { syntax: 'def f(km: int) -> int:', meaning: 'Type Hints 类型提示：给人和编辑器看的契约，运行时不会自动拦截错误类型' },
      { syntax: '"""函数说明"""', meaning: 'Docstring：函数体首行的三引号文档，可通过 函数名.__doc__ 查看' },
      { syntax: 'lambda x: x * 2', meaning: '匿名函数：用于 map/filter/sorted(key=...) 等一行简短逻辑' },
      { syntax: '@decorator', meaning: '装饰器语法糖：等价于 fn = decorator(fn)，在不改原函数源码的前提下增强功能' },
    ],
    sections: [
      {
        heading: '1. 共用函数 + Docstring + Type Hints',
        paragraphs: [
          '把计价规则放进同一个函数里，售票机和问询台都去调用它，就能保证“改一处、全大厅同价”。加上 **Type Hints（类型提示）** 和 **Docstring（文档字符串）**，协作者和编辑器都能立刻看懂接口约定。',
          '⚠️ **关键边界**：Python 的 Type Hints 在运行时**不会**自动报错或转换类型！遇到外部输入的字符串 `"8"`，必须在调用前显式用 `int("8")` 转换。',
        ],
        code: {
          caption: '带类型提示与文档字符串的共用票价函数',
          code: `def calc_fare(km: int, kind: str = "普通") -> int:
    """按里程与票种计算单程票价（起步 2 元，每公里 2 元）。"""
    fare = 2 + km * 2
    if kind == "学生":
        return fare // 2
    return fare

print("文档:", calc_fare.__doc__)
print("售票机:", calc_fare(5))
print("学生票:", calc_fare(5, "学生"))
print("转换后:", calc_fare(int("8"), "学生"))`,
          output: `文档: 按里程与票种计算单程票价（起步 2 元，每公里 2 元）。
售票机: 12
学生票: 6
转换后: 9`,
        },
      },
      {
        heading: '2. 高阶函数、lambda、map/filter 与装饰器速览',
        paragraphs: [
          '在 Python 中，**函数是一等公民**——它可以放进变量、作为参数传给另一个函数，也可以作为返回值返回（这就是**高阶函数**）。',
        ],
        table: {
          headers: ['概念', '核心用法', '一句话理解'],
          rows: [
            ['`lambda`', '`lambda x: x * 2`', '单行匿名函数，常配合 `sorted` / `map` / `filter` 使用'],
            ['`map(fn, seq)`', '`list(map(int, ["3", "5"]))`', '对序列每个元素套用函数，返回迭代器'],
            ['`filter(fn, seq)`', '`list(filter(lambda x: x > 5, [3, 8]))`', '保留使判断函数返回 `True` 的元素'],
            ['闭包（Closure）', '内层函数记住外层函数的变量', '即使外层函数已返回，内层仍能读取其自由变量'],
            ['装饰器 `@dec`', '`@log_call` 写在 `def` 上方', '用高阶函数+闭包无侵入地给函数加日志/计时/鉴权'],
          ],
        },
        code: {
          caption: '高阶函数：map/filter 与极简装饰器示例',
          code: `def tag_call(fn):
    def wrapper(*args, **kwargs):
        print("[调用]", fn.__name__)
        return fn(*args, **kwargs)
    return wrapper

@tag_call
def calc_fare(km: int) -> int:
    return 2 + km * 2

raw_kms = ["3", "5", "8"]
kms = list(map(int, raw_kms))
long_kms = list(filter(lambda k: k >= 5, kms))
print("长途里程:", long_kms)
print("8公里票价:", calc_fare(8))`,
          output: `长途里程: [5, 8]
[调用] calc_fare
8公里票价: 18`,
        },
      },
    ],
    mistakes: [
      {
        title: '误以为写了 km: int 后 Python 会自动把 "5" 转成 5',
        wrongCode: `def calc_fare(km: int) -> int:
    return 2 + km * 2

calc_fare("5")  # TypeError: can only concatenate str (not "int") to str`,
        rightCode: `def calc_fare(km: int) -> int:
    return 2 + km * 2

print(calc_fare(int("5")))  # 先显式转成 int，输出 12`,
        reason: 'Type Hints 仅供阅读与静态检查工具（如 mypy/IDE）使用，运行时仍需对外部文本输入显式转换或校验。',
      },
    ],
    exercises: [
      {
        id: 'ex-050-1',
        title: '练习 1：批量转换文本里程并计算票价',
        goal: '编写带 Type Hints 的 `calc_fare(km: int, kind: str = "普通") -> int`（起步 2 元，每公里 2 元，学生票整除 2）。将 `raw_kms = ["3", "5", "8"]` 用 `map(int, raw_kms)` 转成整数后，再用 `list(map(calc_fare, ...))` 算出所有普通票价并打印，同时打印 `calc_fare(8, "学生")`。',
        starterCode: `def calc_fare(km: int, kind: str = "普通") -> int:
    """按里程与票种计算单程票价。"""
    # 补全计价逻辑
    pass

raw_kms = ["3", "5", "8"]
# 1. 转成整数列表
# 2. 用 map 计算普通票价列表并打印
# 3. 打印 8 公里学生票价
`,
        solutionCode: `def calc_fare(km: int, kind: str = "普通") -> int:
    """按里程与票种计算单程票价。"""
    fare = 2 + km * 2
    if kind == "学生":
        return fare // 2
    return fare

raw_kms = ["3", "5", "8"]
kms = list(map(int, raw_kms))
fares = list(map(calc_fare, kms))
print("普通票价:", fares)
print("8公里学生票:", calc_fare(8, "学生"))`,
        expectedOutput: `普通票价: [8, 12, 18]
8公里学生票: 9`,
      },
    ],
    takeaway: '共用函数配 Docstring 与 Type Hints 让接口清晰易维护；记住类型提示不替代运行时转换，高阶函数与装饰器是 Python 进阶复用的利器。',
  },

  51: {
    episodeId: 51,
    summaryOneLiner:
      '学会把共用逻辑拆成独立模块，熟练运用 import / from ... import / as 别名，并速览 math、random、os、sys、string、re 等高频内置模块。',
    cityConnection:
      '漫游第 11 站「创客工坊」：南站和北站不再各自抄一份票价代码，而是把规则抽到共享模块 `fares.py`，改一处、全城同步！',
    objectives: [
      '理解模块（.py 文件）的复用价值，掌握 import、from ... import 与 as 别名的三种导入写法',
      '认识 Python 常用标准库模块（math、random、os、sys、string）的典型用途',
      '掌握正则表达式模块 re 的三个高频函数：re.findall()、re.search() 与 re.sub()',
    ],
    syntaxCards: [
      { syntax: 'import math', meaning: '导入整个模块，调用时需加模块名前缀（如 math.ceil(3.2)）' },
      { syntax: 'from math import ceil', meaning: '只导入指定函数/变量，可直接写 ceil(3.2)' },
      { syntax: 'import datetime as dt', meaning: '使用 as 起简短别名，避免长名字或命名冲突' },
      { syntax: 're.findall(r"\\d+", s)', meaning: '正则提取字符串中所有匹配片段，返回列表' },
    ],
    sections: [
      {
        heading: '1. 三种 import 写法对比',
        paragraphs: [
          '任意一个 `.py` 文件都是一个**模块（Module）**。把经常一起变化的业务规则（例如 `fares.py` 中的 `calc_fare`）抽成模块，其他脚本通过导入复用，既避免复制粘贴，也能在调价时一次修改全局生效。',
        ],
        table: {
          headers: ['导入写法', '调用方式', '优点与适用场景'],
          rows: [
            ['`import fares`', '`fares.calc_fare(4)`', '来源一目了然，绝不会与当前文件同名函数冲突（推荐）'],
            ['`from fares import calc_fare`', '`calc_fare(4)`', '书写简洁，适合频繁调用的个别工具函数'],
            ['`import fares as fr`', '`fr.calc_fare(4)`', '给较长模块名起别名，如 `import numpy as np`'],
          ],
        },
      },
      {
        heading: '2. 高频内置标准库速览（开箱即用）',
        paragraphs: [
          'Python 标榜“自带电池（Batteries Included）”，安装好 Python 就内置了大量高质量标准库，无需额外下载即可 `import`：',
        ],
        table: {
          headers: ['模块', '核心用途', '高频示例'],
          rows: [
            ['`math`', '数学运算与常量', '`math.ceil(3.2)`、`math.floor(3.8)`、`math.sqrt(16)`、`math.pi`'],
            ['`random`', '随机数与抽样', '`random.randint(1, 6)`、`random.choice(["南站", "北站"])`'],
            ['`os` / `sys`', '系统路径与解释器信息', '`os.getcwd()`、`sys.version`、`sys.executable`'],
            ['`string`', '常用字符集常量', '`string.ascii_lowercase`、`string.digits`'],
            ['`re`', '正则表达式匹配与替换', '`re.findall()`、`re.search()`、`re.sub()`'],
          ],
        },
        code: {
          caption: '用 math 与 re 从问询文本中提取里程并计算向上取整票价',
          code: `import math
import re

text = "乘客从南站出发，预计行程 4.2 公里，另加接驳 1.5 公里"
nums = [float(x) for x in re.findall(r"\\d+\\.\\d+|\\d+", text)]
total_km = math.ceil(sum(nums))
cleaned = re.sub(r"\\d+\\.\\d+", "X", text)

print("提取数字:", nums)
print("向上取整里程:", total_km)
print("脱敏文本:", cleaned)`,
          output: `提取数字: [4.2, 1.5]
向上取整里程: 6
脱敏文本: 乘客从南站出发，预计行程 X 公里，另加接驳 X 公里`,
        },
      },
    ],
    mistakes: [
      {
        title: '把自己的脚本命名为 math.py 或 random.py 遮蔽标准库',
        wrongCode: `# 文件名取成了 random.py
import random
print(random.randint(1, 6))  # AttributeError: partially initialized module 'random'`,
        rightCode: `# 文件名改为 my_lottery.py 或 dice_demo.py
import random
print(random.randint(1, 6))`,
        reason: 'Python 优先在当前目录查找模块，自定义脚本若与标准库同名会造成循环导入或遮蔽标准库。',
      },
      {
        title: '滥用 from module import * 污染命名空间',
        wrongCode: `from math import *
from random import *   # 不知道哪个名字来自哪个模块，容易意外覆盖`,
        rightCode: `import math
from random import choice`,
        reason: '星号导入会把模块内所有名字直接倒进当前作用域，极易引发难以排查的同名覆盖。',
      },
    ],
    exercises: [
      {
        id: 'ex-051-1',
        title: '练习 1：组合标准库 re 与 math 提取里程并核算票价',
        goal: '导入 `re` 和 `math`，从字符串 `msg = "南站4公里，北站7公里"` 中用 `re.findall(r"\\d+", msg)` 提取全部数字转成整数求和，再用 `math.ceil(total_km / 2)` 计算折算积分并依次打印数字列表、总里程与积分。',
        starterCode: `import math
import re

msg = "南站4公里，北站7公里"
# 1. 用 re.findall 提取数字并转为 int 列表
# 2. 计算总里程 total_km 与积分 points = math.ceil(total_km / 2)
`,
        solutionCode: `import math
import re

msg = "南站4公里，北站7公里"
kms = [int(x) for x in re.findall(r"\\d+", msg)]
total_km = sum(kms)
points = math.ceil(total_km / 2)
print("里程列表:", kms)
print("总里程:", total_km)
print("折算积分:", points)`,
        expectedOutput: `里程列表: [4, 7]
总里程: 11
折算积分: 6`,
      },
    ],
    takeaway: '把共用逻辑抽成模块并用 import 复用，能做到「改一处、全处同步」；善用 math、random、os、sys、re 等内置标准库能省去大量重复造轮子。',
  },

  52: {
    episodeId: 52,
    summaryOneLiner:
      '理解模块导入时的顶层执行副作用，掌握用 if __name__ == "__main__": 区分「直接运行脚本」与「被其他文件导入」。',
    cityConnection:
      '创客工坊的问询台只想借用 `fares.py` 里的 `calc_fare` 函数，结果一 `import` 竟然弹出了购票欢迎语！加上 `if __name__ == "__main__":` 就能彻底解决。',
    objectives: [
      '理解 import 一个模块时，Python 会从头到尾执行该模块的所有顶层语句',
      '分清内置变量 __name__ 在直接运行（"__main__"）与被导入（模块名）时的不同取值',
      '养成把测试代码和启动入口放进 if __name__ == "__main__": 的标准工程习惯',
    ],
    syntaxCards: [
      { syntax: '__name__', meaning: '当前模块的内置名字：直接运行时为 "__main__"，被导入时为文件名（不含 .py）' },
      { syntax: 'if __name__ == "__main__":', meaning: '主入口保护守卫：只有直接运行本文件时才执行块内代码' },
    ],
    sections: [
      {
        heading: '1. 什么是「导入副作用」？',
        paragraphs: [
          '当你在 `desk.py` 中写下 `import fares` 时，Python 并不是只把 `def` 挑出来，而是会把 `fares.py` **从第一行到最后一行完整执行一遍**。',
          '如果 `fares.py` 顶层裸写着 `print("欢迎购票！")` 甚至 `input("请输入里程：")`，那么任何导入它的文件都会被迫弹出欢迎语或卡在输入提示上——这就是**导入副作用**。',
        ],
        table: {
          headers: ['运行方式', '`fares.py` 中 `__name__` 的值', '`if __name__ == "__main__":` 内代码是否执行'],
          rows: [
            ['终端直接运行 `python3 fares.py`', `'"__main__"'`, '✅ 执行（运行演示/自测）'],
            ['其他文件写 `import fares`', `'"fares"'`, '❌ 跳过（安静地只提供函数定义）'],
          ],
        },
        code: {
          caption: '带主入口保护的标准模块写法（fares.py）',
          code: `def calc_fare(km: int) -> int:
    return 3 if km <= 5 else 5

if __name__ == "__main__":
    print("当前 __name__:", __name__)
    print("自测 4 公里:", calc_fare(4))
    print("自测 8 公里:", calc_fare(8))`,
          output: `当前 __name__: __main__
自测 4 公里: 3
自测 8 公里: 5`,
        },
      },
      {
        heading: '2. 推荐的模块结构模板',
        bullets: [
          '**文件顶部**：导入语句（`import ...`）与模块级常量（如 `BASE_FARE = 3`）。',
          '**文件主体**：纯函数或类的定义（不产生打印、写文件等副作用）。',
          '**文件底部**：`if __name__ == "__main__":` 块，负责调用 `main()` 或运行演示自测。',
        ],
      },
    ],
    mistakes: [
      {
        title: '拼错双下划线或少写引号导致入口永不执行',
        wrongCode: `if _name_ == "__main__":     # NameError: 单下划线拼错了
if __name__ == __main__:     # NameError: 缺少引号`,
        rightCode: `if __name__ == "__main__":
    print("主入口启动")`,
        reason: '__name__ 前后各有两条下划线，"__main__" 是字符串常量，必须带引号。',
      },
    ],
    exercises: [
      {
        id: 'ex-052-1',
        title: '练习 1：给票价模块加上 __main__ 保护守卫',
        goal: '定义 `calc_fare(km)`（`<= 5` 公里收 3 元，超过收 5 元），并在 `if __name__ == "__main__":` 保护块内依次打印 `__name__`、`calc_fare(4)` 和 `calc_fare(8)`。',
        starterCode: `def calc_fare(km):
    return 3 if km <= 5 else 5

# 请补全 if __name__ == "__main__": 保护块
`,
        solutionCode: `def calc_fare(km):
    return 3 if km <= 5 else 5

if __name__ == "__main__":
    print(__name__)
    print(calc_fare(4))
    print(calc_fare(8))`,
        expectedOutput: `__main__
3
5`,
      },
    ],
    takeaway: '把自测与启动代码放进 if __name__ == "__main__":，模块就能兼顾「自己跑时可演示，被导入时无副作用」。',
  },

  53: {
    episodeId: 53,
    summaryOneLiner:
      '掌握标准库 datetime 全家桶（datetime、date、time、timedelta、strftime、strptime），准确处理跨午夜、跨月与闰年时间计算。',
    cityConnection:
      '创客工坊的夜班公交时刻牌出了大乌龙：23:55 到次日 00:10 用纯分钟相减竟然算出 -1425 分钟！换成 `datetime` 与 `timedelta`，跨零点和闰年都能一次算准。',
    objectives: [
      '掌握 datetime、date、time 与 timedelta 四个核心类的创建与加减运算',
      '熟练使用 strftime() 将时间格式化为文本，使用 strptime() 将文本解析为 datetime 对象',
      '记住用 total_seconds() 而非 .seconds 换算跨天时间差，避免丢失天数部分',
    ],
    syntaxCards: [
      { syntax: 'datetime(2026, 5, 1, 23, 55)', meaning: '构造带日期和时刻的完整时间点对象（datetime.now() 获取当前时刻）' },
      { syntax: 'timedelta(days=1, minutes=20)', meaning: '表示一段时间间隔，可与 datetime 做加减运算' },
      { syntax: 'dt.strftime("%Y-%m-%d %H:%M")', meaning: 'Format：把 datetime 对象按指定格式转成字符串' },
      { syntax: 'datetime.strptime(s, fmt)', meaning: 'Parse：把符合格式的字符串解析回 datetime 对象' },
    ],
    sections: [
      {
        heading: '1. datetime 全家桶与常用格式符',
        paragraphs: [
          '手写 `小时 * 60 + 分钟` 一遇到跨零点、跨月（28/30/31 天）或闰年（2 月 29 日）就会立刻翻车。用标准库 `datetime` 统一管理日期与时间，所有日历进位都由 Python 自动保证正确。',
        ],
        table: {
          headers: ['工具 / 格式符', '含义', '示例'],
          rows: [
            ['`datetime.now()`', '获取当前系统日期时间', '`datetime(2026, 5, 1, 23, 55, ...)`'],
            ['`date` / `time`', '仅日期 / 仅时刻对象', '`date(2026, 5, 1)`、`time(23, 55)`'],
            ['`timedelta`', '两个时间点的差值或偏移量', '`last_bus - now`、`timedelta(minutes=20)`'],
            ['`%Y / %m / %d`', '四位年 / 两位月 / 两位日', '`2026-05-01`'],
            ['`%H / %M / %S`', '24小时制时 / 分 / 秒', '`23:55:00`'],
          ],
        },
        code: {
          caption: '跨午夜候车计算、晚点顺延与闰年验证',
          code: `from datetime import datetime, timedelta

now = datetime(2026, 5, 1, 23, 55)
last_bus = datetime(2026, 5, 2, 0, 10)

wait = last_bus - now
print("等待间隔:", wait)
print("等待分钟:", int(wait.total_seconds() // 60))

next_bus = now + timedelta(minutes=20)
print("顺延发车:", next_bus.strftime("%m-%d %H:%M"))

eve = datetime(2024, 2, 28, 23, 50)
print("闰年跨日:", (eve + timedelta(minutes=20)).strftime("%Y-%m-%d %H:%M"))`,
          output: `等待间隔: 0:15:00
等待分钟: 15
顺延发车: 05-02 00:15
闰年跨日: 2024-02-29 00:10`,
        },
      },
      {
        heading: '2. 文本解析（strptime）与 total_seconds() 陷阱',
        bullets: [
          '**区分记忆**：`strf` = string **f**ormat（对象 → 字符串），`strp` = string **p**arse（字符串 → 对象）。',
          '**务必用 `total_seconds()`**：`timedelta(days=1, minutes=10).seconds` 只返回**不含整天**的 `600` 秒，而 `.total_seconds()` 才返回完整的 `87000.0` 秒！',
        ],
      },
    ],
    mistakes: [
      {
        title: '用 timedelta.seconds 代替 total_seconds() 导致跨天少算整天',
        wrongCode: `from datetime import timedelta
delta = timedelta(days=1, minutes=15)
print(delta.seconds // 60)          # 15 ❌ 丢掉了整整 1 天（1440 分钟）！`,
        rightCode: `from datetime import timedelta
delta = timedelta(days=1, minutes=15)
print(int(delta.total_seconds() // 60))  # 1455 ✅`,
        reason: 'timedelta.seconds 仅表示扣除整天后的余数秒（0~86399），换算总时长必须用 total_seconds()。',
      },
    ],
    exercises: [
      {
        id: 'ex-053-1',
        title: '练习 1：解析跨午夜时刻表并推算下一班发车时间',
        goal: '使用 `datetime.strptime` 将 `"2026-05-01 23:55"` 和 `"2026-05-02 00:10"` 解析为 `now` 和 `last_bus`，打印等待分钟数；再给 `now` 加上 `timedelta(minutes=20)`，用 `strftime("%m-%d %H:%M")` 格式化输出。',
        starterCode: `from datetime import datetime, timedelta

fmt = "%Y-%m-%d %H:%M"
now_str = "2026-05-01 23:55"
bus_str = "2026-05-02 00:10"

# 1. 解析 now 和 last_bus
# 2. 计算等待分钟数并打印
# 3. 计算 20 分钟后的发车时间并格式化打印
`,
        solutionCode: `from datetime import datetime, timedelta

fmt = "%Y-%m-%d %H:%M"
now_str = "2026-05-01 23:55"
bus_str = "2026-05-02 00:10"

now = datetime.strptime(now_str, fmt)
last_bus = datetime.strptime(bus_str, fmt)
wait_min = int((last_bus - now).total_seconds() // 60)
next_bus = now + timedelta(minutes=20)

print("候车分钟:", wait_min)
print("下一班:", next_bus.strftime("%m-%d %H:%M"))`,
        expectedOutput: `候车分钟: 15
下一班: 05-02 00:15`,
      },
    ],
    takeaway: '日期时刻运算一律交给 datetime + timedelta；文本互转用 strptime/strftime；换算总时长牢记用 total_seconds()。',
  },

  54: {
    episodeId: 54,
    summaryOneLiner:
      '理解 venv 虚拟环境的依赖隔离原理，掌握创建、激活虚拟环境的命令，并学会用 sys.executable 排查“装了包却导不进来”。',
    cityConnection:
      '创客工坊里的售票程序和大屏程序需要不同版本的第三方库：给每个项目配一间独立的 `.venv` 虚拟环境，互不打架！',
    objectives: [
      '理解为什么不能把所有第三方包都装在全局 Python 里（避免不同项目的版本冲突）',
      '掌握使用 python3 -m venv .venv 创建虚拟环境及在 macOS/Linux/Windows 下激活与退出的方法',
      '学会打印 sys.executable 与 sys.prefix，快速定位“pip 安装环境和代码运行环境不一致”的经典问题',
    ],
    syntaxCards: [
      { syntax: 'python3 -m venv .venv', meaning: '在当前项目目录下创建名为 .venv 的独立虚拟环境' },
      { syntax: 'source .venv/bin/activate', meaning: 'macOS / Linux 激活虚拟环境（Windows 用 .venv\\Scripts\\activate）' },
      { syntax: 'sys.executable', meaning: '在 Python 代码中查看当前正在运行的解释器绝对路径' },
    ],
    sections: [
      {
        heading: '1. 创建与激活虚拟环境命令速查',
        paragraphs: [
          '每个项目根目录建一个 `.venv` 文件夹，里面放着专属的 Python 解释器和第三方包目录。激活后，终端提示符前会出现 `(.venv)`，此时运行 `python` 和 `pip` 都只影响当前项目。',
        ],
        table: {
          headers: ['操作', 'macOS / Linux 命令', 'Windows (PowerShell) 命令'],
          rows: [
            ['创建虚拟环境', '`python3 -m venv .venv`', '`python -m venv .venv`'],
            ['激活虚拟环境', '`source .venv/bin/activate`', `'.venv\\Scripts\\Activate.ps1'`],
            ['查看当前解释器', '`which python`', '`where.exe python`'],
            ['退出虚拟环境', '`deactivate`', '`deactivate`'],
          ],
        },
      },
      {
        heading: '2. 排查“明明 pip install 了，运行却报 ModuleNotFoundError”',
        paragraphs: [
          '新手最常遇到的环境故障，几乎 90% 都是因为**装包时用的 Python 和运行脚本时用的 Python 不是同一个**（例如终端激活了 `.venv`，但编辑器里选的还是系统全局 `/usr/bin/python3`）。',
        ],
        code: {
          caption: '用 sys 与 pathlib 核对安装环境与运行解释器是否一致',
          code: `from pathlib import Path

install_py = Path("/city/ticket_app/.venv/bin/python")
run_py = Path("/usr/bin/python3")

print("安装环境目录:", install_py.parent.parent.name)
if install_py == run_py:
    print("环境一致，可以运行")
else:
    print("环境不一致：请切换解释器")`,
          output: `安装环境目录: .venv
环境不一致：请切换解释器`,
        },
      },
    ],
    mistakes: [
      {
        title: '把 .venv 文件夹提交进 Git 仓库或跨电脑复制',
        wrongCode: `# 错误做法：把几百 MB 的 .venv 打包发给同事
git add .venv`,
        rightCode: `# 正确做法：把 .venv 写入 .gitignore，只分享 requirements.txt
# 同事拉代码后自己执行 python3 -m venv .venv && pip install -r requirements.txt`,
        reason: '虚拟环境包含与本机操作系统和绝对路径绑定的二进制文件，不可直接复制移植，应通过依赖清单重建。',
      },
    ],
    exercises: [
      {
        id: 'ex-054-1',
        title: '练习 1：编写解释器一致性核验脚本',
        goal: '使用 `pathlib.Path` 检查 `ticket_py = Path("/city/ticket_app/.venv/bin/python")` 与 `screen_py = Path("/city/screen_app/.venv/bin/python")` 是否指向同一解释器，并打印各自的所属项目名（`parent.parent.parent.name`）与是否隔离（`ticket_py != screen_py`）。',
        starterCode: `from pathlib import Path

ticket_py = Path("/city/ticket_app/.venv/bin/python")
screen_py = Path("/city/screen_app/.venv/bin/python")

# 打印两个项目名称以及是否相互隔离
`,
        solutionCode: `from pathlib import Path

ticket_py = Path("/city/ticket_app/.venv/bin/python")
screen_py = Path("/city/screen_app/.venv/bin/python")

print("项目1:", ticket_py.parent.parent.parent.name)
print("项目2:", screen_py.parent.parent.parent.name)
print("环境已隔离:", ticket_py != screen_py)`,
        expectedOutput: `项目1: ticket_app
项目2: screen_app
环境已隔离: True`,
      },
    ],
    takeaway: '一个项目一套 .venv 虚拟环境；遇到“装了却导不进来”，第一时间核对 sys.executable，确保装包和运行指向同一个解释器。',
  },

  55: {
    episodeId: 55,
    summaryOneLiner:
      '掌握 pip 包管理全套高频命令与 requirements.txt 版本锁定规范，完成第 11 章城市服务终端的可复现交付。',
    cityConnection:
      '创客工坊实战交付 `terminal.py`：光把代码发给别的街区还不够，必须附上锁定版本号的 `requirements.txt`，才能在干净电脑上一键重现运行！',
    objectives: [
      '熟练掌握 pip install / uninstall / list / show / freeze 等常用包管理命令',
      '理解用 == 锁定版本号并生成 requirements.txt 的工程意义，会用 pip install -r requirements.txt 复原环境',
      '学会用程序离线校验依赖清单的完整性与版本锁定，以及用 importlib.util.find_spec 检测模块就绪状态',
    ],
    syntaxCards: [
      { syntax: 'pip install requests==2.32.3', meaning: '安装指定版本的第三方包（推荐用 python -m pip 确保对应当前解释器）' },
      { syntax: 'pip freeze > requirements.txt', meaning: '把当前虚拟环境中所有已安装包及精确版本导出为依赖清单' },
      { syntax: 'pip install -r requirements.txt', meaning: '在新环境中按清单一次性复原所有依赖' },
      { syntax: 'pip list / pip show 包名', meaning: '查看当前环境已安装的包列表，或查询单个包的详细信息与安装路径' },
    ],
    sections: [
      {
        heading: '1. pip 核心命令速查表',
        paragraphs: [
          '**pip** 是 Python 官方包管理工具，用于从 PyPI 仓库安装与管理第三方库。为了防止误装到其他 Python 里，工程中更推荐用 `python -m pip ...` 的写法。',
        ],
        table: {
          headers: ['命令', '作用', '示例'],
          rows: [
            ['`pip install 包名`', '安装最新版或指定版本包', '`python -m pip install requests==2.32.3`'],
            ['`pip uninstall 包名`', '卸载不需要的包', '`python -m pip uninstall requests`'],
            ['`pip list`', '列出当前环境所有已安装包', '`python -m pip list`'],
            ['`pip show 包名`', '查看某包的版本、依赖和安装位置', '`python -m pip show requests`'],
            ['`pip freeze > requirements.txt`', '导出带 `==` 精确版本的依赖清单', '`python -m pip freeze > requirements.txt`'],
            ['`pip install -r requirements.txt`', '根据清单批量安装全部依赖', '`python -m pip install -r requirements.txt`'],
          ],
        },
      },
      {
        heading: '2. 交付前自动验收依赖清单与模块就绪状态',
        paragraphs: [
          '交接项目前，可以写一小段核验逻辑：检查 `requirements.txt` 是否遗漏了依赖、是否每行都用 `==` 锁死了版本，并用标准库 `importlib.util.find_spec()` 在不触发导入副作用的前提下探测模块是否已安装。',
        ],
        code: {
          caption: '离线核验 requirements.txt 清单与模块就绪状态',
          code: `import importlib.util

manifest = """
requests==2.32.3
matplotlib==3.9.2
"""
needed = {"requests", "matplotlib"}
items = [line.strip() for line in manifest.strip().splitlines() if line.strip()]
pinned = all("==" in item for item in items)
declared = {item.split("==")[0] for item in items}

print("版本已锁定:", pinned)
print("清单完整:", needed <= declared)
for mod in ["datetime", "json", "missing_plugin"]:
    ready = importlib.util.find_spec(mod) is not None
    print(mod, "就绪" if ready else "缺失")`,
          output: `版本已锁定: True
清单完整: True
datetime 就绪
json 就绪
missing_plugin 缺失`,
        },
      },
    ],
    mistakes: [
      {
        title: '在 requirements.txt 里不写版本号，导致几个月后新环境装出不兼容版本',
        wrongCode: `# requirements.txt（未锁定版本，存在升级破坏风险）
requests
matplotlib`,
        rightCode: `# requirements.txt（使用 == 锁定经过测试的精确版本）
requests==2.32.3
matplotlib==3.9.2`,
        reason: '不锁定版本号时，未来重新安装可能拉取带有破坏性变更的新主版本，导致原本正常的程序崩溃。',
      },
    ],
    exercises: [
      {
        id: 'ex-055-1',
        title: '练习 1：编写 requirements.txt 清单质检工具',
        goal: '给定 `manifest` 文本和需求集合 `needed = {"requests", "matplotlib", "pytest"}`，解析出已声明的包名，检查是否全部含 `"=="` 锁定版本，并按字母顺序打印缺少的依赖列表。',
        starterCode: `manifest = """
requests==2.32.3
matplotlib==3.9.2
"""
needed = {"requests", "matplotlib", "pytest"}

# 1. 解析非空行到 items
# 2. 判断是否全部包含 "=="
# 3. 找出缺少的依赖 missing（排序后列表）并打印
`,
        solutionCode: `manifest = """
requests==2.32.3
matplotlib==3.9.2
"""
needed = {"requests", "matplotlib", "pytest"}

items = [line.strip() for line in manifest.strip().splitlines() if line.strip()]
pinned = all("==" in item for item in items)
declared = {item.split("==")[0] for item in items}
missing = sorted(needed - declared)

print("全部锁定:", pinned)
print("缺少依赖:", missing)`,
        expectedOutput: `全部锁定: True
缺少依赖: ['pytest']`,
      },
    ],
    takeaway: '代码加上版本锁定的 requirements.txt 才算完整交付；善用 python -m pip 管理依赖，交付前在干净环境中验证可复现运行。',
  },

  56: {
    episodeId: 56,
    summaryOneLiner:
      '学会「从底向上」倒读 Traceback 异常回溯栈，掌握 Python 最常见的 11 种内置异常类型及其成因。',
    cityConnection:
      '漫游第 12 站「应急检修站」：售票机突然刷屏报错不要慌——Traceback 就是事故黑匣子，从最后一行倒着看，3 秒锁定罪魁祸首！',
    objectives: [
      '掌握阅读 Traceback 的三步法：先看最后一行异常类型与说明 → 向上找自己写的那一行 → 追查脏数据来源',
      '熟记 Python 11 种高频内置异常（SyntaxError、NameError、IndexError、KeyError、TypeError、ValueError 等）的触发条件',
      '能在代码中通过 type(err).__name__ 识别不同输入触发的具体异常类型',
    ],
    syntaxCards: [
      { syntax: 'Traceback (most recent call last):', meaning: '调用栈回溯：越靠下的条目离报错现场越近，最后一行是异常类型与原因' },
      { syntax: 'type(err).__name__', meaning: '获取异常对象的准确类型名（如 "ValueError"、"TypeError"）' },
    ],
    sections: [
      {
        heading: '1. 三步倒读 Traceback（异常回溯栈）',
        paragraphs: [
          '当函数 A 调用函数 B、函数 B 又在 `int("abc")` 处崩溃时，Python 会把整条调用链打印成 **Traceback**。记住顺序是 `most recent call last`（最近的调用在最下面），所以一定要**从下往上读**：',
        ],
        bullets: [
          '**第 1 步（看最底行）**：一眼锁定异常类型和错误说明，例如 `ValueError: invalid literal for int() with base 10: \'abc\'`。',
          '**第 2 步（往上找自己的代码）**：跳过第三方库或标准库帧，定位到你自己写的 `.py` 文件名与行号。',
          '**第 3 步（追问数据来源）**：报错行只是事故现场，顺着调用栈继续往上找，查清 `"abc"` 或 `None` 最初是从哪里传进来的。',
        ],
      },
      {
        heading: '2. Python 常见内置异常全表',
        table: {
          headers: ['异常类型', '常见触发原因', '典型示例'],
          rows: [
            ['`SyntaxError`', '语法拼写错误（运行前就被拦截）', '漏写冒号、中文引号、括号不配对'],
            ['`NameError`', '使用了未定义的变量或函数名', '定义 `price` 却写 `print(Price)`'],
            ['`IndexError`', '列表/元组/字符串下标越界', '`[1, 2][5]`'],
            ['`KeyError`', '访问字典中不存在的键', '`{"a": 1}["b"]`'],
            ['`TypeError`', '对不兼容的类型执行操作或传错参数', '`"5" + 2`、`int(None)`'],
            ['`ValueError`', '类型对了，但取值内容不合法', '`int("abc")`、`math.sqrt(-1)`'],
            ['`ZeroDivisionError`', '除数或取模右操作数为 0', '`10 / 0`、`10 % 0`'],
            ['`AttributeError`', '对象没有对应的属性或方法', '`(123).append(1)`'],
            ['`ModuleNotFoundError`', '找不到要导入的模块或未装包', '`import no_such_pkg`'],
            ['`ImportError`', '模块存在，但从中导入指定名字失败', '`from math import no_func`'],
            ['`FileNotFoundError`', '以读模式打开不存在的文件', '`open("missing.txt", "r")`'],
          ],
        },
        code: {
          caption: '对比不同脏输入触发 ValueError 与 TypeError',
          code: `for sample in ["abc", None]:
    try:
        int(sample)
    except (ValueError, TypeError) as err:
        print(repr(sample), "->", type(err).__name__)`,
          output: `'abc' -> ValueError
None -> TypeError`,
        },
      },
    ],
    mistakes: [
      {
        title: '混淆 ValueError 和 TypeError',
        wrongCode: `# 以为 int(None) 和 int("abc") 报同一种错
int(None)   # 实际是 TypeError（类型不对）
int("abc")  # 实际是 ValueError（类型是 str 但内容不是数字）`,
        rightCode: `# 按成因区分：类型不对 -> TypeError；类型对但值非法 -> ValueError
try:
    int(raw)
except (ValueError, TypeError) as err:
    print(type(err).__name__)`,
        reason: 'ValueError 表示类型受支持但具体内容非法；TypeError 表示传入的对象类型本身就不受该操作支持。',
      },
    ],
    exercises: [
      {
        id: 'ex-056-1',
        title: '练习 1：批量诊断售票机输入的异常类型',
        goal: '遍历列表 `samples = ["abc", None, "6"]`，对每项尝试 `int(item)`；转换成功则打印 `f"{item} -> 成功:{num}"`，若触发 `ValueError` 或 `TypeError` 则打印 `f"{item} -> {type(err).__name__}"`。',
        starterCode: `samples = ["abc", None, "6"]
for item in samples:
    # 尝试 int(item) 并分别输出成功值或异常类型名
    pass`,
        solutionCode: `samples = ["abc", None, "6"]
for item in samples:
    try:
        num = int(item)
        print(f"{item} -> 成功:{num}")
    except (ValueError, TypeError) as err:
        print(f"{item} -> {type(err).__name__}")`,
        expectedOutput: `abc -> ValueError
None -> TypeError
6 -> 成功:6`,
      },
    ],
    takeaway: '读 Traceback 从最后一行倒着看：先认异常类型，再找自己的代码行，最后追查非法数据的源头。',
  },

  57: {
    episodeId: 57,
    summaryOneLiner:
      '掌握 try / except SpecificError as e / else / finally 完整执行路径，坚持“只捕获具体异常、绝不吞掉代码 Bug”的防坑准则。',
    cityConnection:
      '应急检修站给售票口装上精准护栏：居民误填字母时温和提示重填，但如果程序员把变量名拼错了，绝不能被宽泛的 except 偷偷掩盖！',
    objectives: [
      '掌握 try / except / else / finally 四个分支在“正常执行”与“发生异常”时的完整路径',
      '学会使用 except SpecificError as e 精准捕获预期异常，并按需要同时捕获多个具体异常',
      '理解裸 except: 或宽泛 except Exception: 会掩盖 NameError 等真实代码 Bug 的危害',
    ],
    syntaxCards: [
      { syntax: 'try: ... except ValueError as e:', meaning: '精准捕获指定异常类型，并用变量 e 拿到异常说明' },
      { syntax: 'else:', meaning: '仅在 try 块完全没有发生异常时执行（把正常后续逻辑放在这里，缩小 try 范围）' },
      { syntax: 'finally:', meaning: '无论是否发生异常、甚至是否提前 return，都一定会执行的清理收尾块' },
    ],
    sections: [
      {
        heading: '1. try / except / else / finally 四段完整路径',
        paragraphs: [
          '把可能因外部输入或外部环境失败的那一两行代码放进 `try`，用 `except` 处理你**预料得到且知道如何恢复**的具体异常；没出错时进入 `else`；不管成败都需要执行的清理动作（如记录审计日志、释放连接）放进 `finally`。',
        ],
        table: {
          headers: ['分支', '无异常时执行？', '发生匹配异常时执行？', '典型用途'],
          rows: [
            ['`try`', '✅ 执行完毕', '执行到出错行中断', '包裹可能失败的最小语句'],
            ['`except Err as e`', '❌ 跳过', '✅ 执行', '温和提示、降级兜底、记录错误'],
            ['`else`', '✅ 执行', '❌ 跳过', '仅在 `try` 成功后的正常业务计算'],
            ['`finally`', '✅ 执行', '✅ 执行', '无论成败都必须完成的收尾清理'],
          ],
        },
        code: {
          caption: '演示完整四分支执行顺序',
          code: `def parse_and_quote(raw):
    try:
        km = int(raw)
    except ValueError as err:
        print(f"输入无效({err})")
    else:
        fare = 3 if km <= 5 else 5
        print(f"{km} 公里，应收 {fare} 元")
    finally:
        print("--- 本次处理结束 ---")

parse_and_quote("abc")
parse_and_quote("6")`,
          output: `输入无效(invalid literal for int() with base 10: 'abc')
--- 本次处理结束 ---
6 公里，应收 5 元
--- 本次处理结束 ---`,
        },
      },
      {
        heading: '2. 为什么严禁宽泛捕获 except Exception？',
        paragraphs: [
          '如果你把 `km` 误拼成了 `km_num`，原本 Python 会立刻报 `NameError` 提醒你修 Bug；但如果你写了宽泛的 `except Exception: return "请重新输入数字"`，这个拼写 Bug 就会被静默吞掉，连输入正确的 `"4"` 都会永远提示“请重新输入数字”！',
        ],
      },
    ],
    mistakes: [
      {
        title: '用 except Exception 或裸 except: 吞掉拼写错误等程序 Bug',
        wrongCode: `def bad_catch(raw):
    try:
        km = int(raw)
        return 3 if km_num <= 5 else 5  # 拼错了变量名！
    except Exception:                   # ❌ 吞掉了 NameError
        return "请重新输入数字"`,
        rightCode: `def safe_fare(raw):
    try:
        km = int(raw)
    except ValueError:                  # ✅ 只捕获 int() 转换失败
        return "请输入整数里程"
    return f"{3 if km <= 5 else 5} 元"`,
        reason: '缩小 try 范围并指定具体异常类型，既能拦截脏输入，又不会掩盖代码本身的逻辑或拼写错误。',
      },
    ],
    exercises: [
      {
        id: 'ex-057-1',
        title: '练习 1：用 try / except / else / finally 实现安全除法',
        goal: '补全 `safe_divide(a, b)`：在 `try` 中计算 `res = a / b`，用 `except ZeroDivisionError` 打印 `"不能除以 0"`，在 `else` 中打印 `f"结果:{res}"`，在 `finally` 中打印 `"完成"`。依次调用 `safe_divide(10, 2)` 和 `safe_divide(10, 0)`。',
        starterCode: `def safe_divide(a, b):
    # 使用 try / except ZeroDivisionError / else / finally
    pass

safe_divide(10, 2)
safe_divide(10, 0)`,
        solutionCode: `def safe_divide(a, b):
    try:
        res = a / b
    except ZeroDivisionError:
        print("不能除以 0")
    else:
        print(f"结果:{res}")
    finally:
        print("完成")

safe_divide(10, 2)
safe_divide(10, 0)`,
        expectedOutput: `结果:5.0
完成
不能除以 0
完成`,
      },
    ],
    takeaway: '异常处理讲究「范围小、名字准」：try 只包最小风险代码，except 只接能恢复的具体异常，else 放成功逻辑，finally 做必达收尾。',
  },

  58: {
    episodeId: 58,
    summaryOneLiner:
      '学会用 raise 主动抛出异常，在函数入口用参数校验（守卫子句）把负数、零值与非法类型挡在门外。',
    cityConnection:
      '应急检修站发现一个荒唐漏洞：输入 `-3` 公里也能顺利转成整数，旧函数竟然开出了“3 元票”！用 `raise ValueError` 在入口直接拦截非法业务数据。',
    objectives: [
      '分清「格式合法（能转成 int）」与「业务合法（里程必须 > 0 且 <= 100）」的区别',
      '熟练使用 raise ValueError("说明") 与 raise TypeError("说明") 在函数入口主动拒绝非法参数',
      '避开 Python 经典冷坑：bool 是 int 的子类（isinstance(True, int) 为 True），校验整数时需先排除 bool',
    ],
    syntaxCards: [
      { syntax: 'raise ValueError("里程必须大于 0")', meaning: '主动抛出值错误异常，并附带清晰的人类可读原因' },
      { syntax: 'raise TypeError("里程必须是整数")', meaning: '主动抛出类型错误异常，拦截非预期类型的实参' },
      { syntax: 'if isinstance(km, bool) or not isinstance(km, int):', meaning: '严谨的整数类型守卫：先排除 True/False，再确认是 int' },
    ],
    sections: [
      {
        heading: '1. 格式过关 ≠ 业务合法：在函数入口设好守卫子句',
        paragraphs: [
          '如果函数只在被调用时默默算出一个荒唐结果（如 `-3` 公里收 3 元），错误就会悄悄流向下游账单。可靠的函数遵循 **Fail Fast（尽早失败）** 原则：入口第一件事就是校验参数，不合法立刻 `raise`。',
        ],
        code: {
          caption: '用守卫子句校验类型与范围，并观察调用方如何捕获',
          code: `def calc_fare(km: int) -> int:
    if isinstance(km, bool) or not isinstance(km, int):
        raise TypeError("里程必须是整数")
    if km <= 0 or km > 100:
        raise ValueError("里程需在 1 到 100 公里之间")
    return 3 if km <= 5 else 5

for val in [True, -3, 0, 5, 101]:
    try:
        print(f"{val!r} -> {calc_fare(val)} 元")
    except (TypeError, ValueError) as err:
        print(f"{val!r} -> 拒绝({type(err).__name__}: {err})")`,
          output: `True -> 拒绝(TypeError: 里程必须是整数)
-3 -> 拒绝(ValueError: 里程需在 1 到 100 公里之间)
0 -> 拒绝(ValueError: 里程需在 1 到 100 公里之间)
5 -> 3 元
101 -> 拒绝(ValueError: 里程需在 1 到 100 公里之间)`,
        },
      },
      {
        heading: '2. 什么时候选 TypeError，什么时候选 ValueError？',
        table: {
          headers: ['场景', '应抛出的异常', '示例'],
          rows: [
            ['传入了错误的类型（如字符串、布尔、None）', '`TypeError`', '`calc_fare("5")`、`calc_fare(True)`'],
            ['类型正确（是 `int`），但取值违反业务范围', '`ValueError`', '`calc_fare(0)`、`calc_fare(-3)`、`calc_fare(999)`'],
          ],
        },
      },
    ],
    mistakes: [
      {
        title: '只写 not isinstance(km, int) 导致 True/False 漏网',
        wrongCode: `print(isinstance(True, int))  # True！因为 Python 中 bool 继承自 int`,
        rightCode: `if isinstance(km, bool) or not isinstance(km, int):
    raise TypeError("里程必须是整数")`,
        reason: '在 Python 中 True == 1 且 bool 是 int 的子类，仅检查 isinstance(x, int) 会放行布尔值。',
      },
    ],
    exercises: [
      {
        id: 'ex-058-1',
        title: '练习 1：给票价函数加上类型与区间双重守卫',
        goal: '实现 `calc_fare(km)`：若 `km` 是 `bool` 或不是 `int` 则 `raise TypeError("里程必须是整数")`；若 `km <= 0` 或 `km > 100` 则 `raise ValueError("里程越界")`；否则 `<= 5` 返回 `3`，其余返回 `5`。对 `[True, -2, 5, 101]` 逐一测试并打印结果或异常类型名。',
        starterCode: `def calc_fare(km):
    # 1. 校验类型（排除 bool）
    # 2. 校验范围 1..100
    # 3. 返回票价
    pass

for sample in [True, -2, 5, 101]:
    try:
        print(f"{sample} -> {calc_fare(sample)}")
    except (TypeError, ValueError) as err:
        print(f"{sample} -> {type(err).__name__}")`,
        solutionCode: `def calc_fare(km):
    if isinstance(km, bool) or not isinstance(km, int):
        raise TypeError("里程必须是整数")
    if km <= 0 or km > 100:
        raise ValueError("里程越界")
    return 3 if km <= 5 else 5

for sample in [True, -2, 5, 101]:
    try:
        print(f"{sample} -> {calc_fare(sample)}")
    except (TypeError, ValueError) as err:
        print(f"{sample} -> {type(err).__name__}")`,
        expectedOutput: `True -> TypeError
-2 -> ValueError
5 -> 3
101 -> ValueError`,
      },
    ],
    takeaway: '可靠的函数会在计算之前主动校验参数，用 raise TypeError / ValueError 把非法数据挡在门外，别忘了先拦截 bool。',
  },

  59: {
    episodeId: 59,
    summaryOneLiner:
      '学会用 assert 断言编写自动核验，掌握分段规则的「边界值 + 左右两侧」三点测试法，并牢记 assert 不可替代生产校验。',
    cityConnection:
      '应急检修站收到投诉：“5 公里以内（含 5 公里）收 3 元”，结果有人坐 5 公里被收了 5 元！用三点边界断言立刻抓出少写一个等号（`< 5` vs `<= 5`）的经典漏洞。',
    objectives: [
      '掌握 assert 条件, "失败说明" 的语法，理解条件为 False 时会触发 AssertionError',
      '熟练运用「边界值 + 边界减 1 + 边界加 1」的三点测法验证所有分段条件',
      '牢记 assert 与 if ... raise 的职责分工：assert 只用于测试/调试/内部不变量，绝不能用于生产输入校验',
    ],
    syntaxCards: [
      { syntax: 'assert 表达式', meaning: '断言表达式为真；若为假则立刻抛出 AssertionError' },
      { syntax: 'assert got == want, "提示"', meaning: '带自定义诊断信息的断言，失败时一眼看出预期值与实际值' },
    ],
    sections: [
      {
        heading: '1. 为什么分段条件总在临界点出 Bug？',
        paragraphs: [
          '“5 公里以内（含 5 公里）”写成 `km < 5` 时，测试 `km = 4`（得 3）和 `km = 6`（得 5）全都会蒙混过关——只有正好测到临界点 `km = 5` 才会暴露错误！',
          '因此验收任何分段规则，都必须把**临界点以及它左右各偏 1 的值**（例如 4、5、6）成组写进断言。',
        ],
        code: {
          caption: '用边界三点断言抓出少写等号的 Bug',
          code: `def calc_fare_buggy(km):
    return 3 if km < 5 else 5   # 漏写了等号！

for km, want in [(4, 3), (5, 3), (6, 5)]:
    try:
        got = calc_fare_buggy(km)
        assert got == want, f"{km}公里预期{want}元，实际{got}元"
        print(f"{km}公里 通过")
    except AssertionError as err:
        print(f"失败: {err}")`,
          output: `4公里 通过
失败: 5公里预期3元，实际5元
6公里 通过`,
        },
      },
      {
        heading: '2. assert vs if ... raise（重要工程红线）',
        table: {
          headers: ['对比维度', '`assert`', '`if ... raise`'],
          rows: [
            ['适用场景', '单元测试、开发调试、程序内部不变量检查', '外部用户输入校验、权限检查、业务规则守卫'],
            ['受 `python -O` 影响？', '⚠️ **会！开启优化模式后所有 `assert` 全部被跳过**', '✅ 不会，永远生效'],
            ['抛出异常类型', '固定为 `AssertionError`', '可精准抛出 `ValueError` / `TypeError` 等'],
          ],
        },
      },
    ],
    mistakes: [
      {
        title: '把 assert 当作生产环境的输入校验或给 assert 加上多余括号',
        wrongCode: `assert (calc_fare(5) == 3, "5公里应为3元")  # ⚠️ 非空元组永远为 True，断言彻底失效！`,
        rightCode: `assert calc_fare(5) == 3, "5公里应为3元"`,
        reason: 'assert 是语句而不是函数！加上圆括号会让 Python 把它当成判断一个 2 元素非空元组的真值，永远通过不报错。',
      },
    ],
    exercises: [
      {
        id: 'ex-059-1',
        title: '练习 1：用三点边界断言验收三档票价函数',
        goal: '编写三档票价函数 `calc_fare(km)`：`<= 5` 返回 `3`，`<= 10` 返回 `5`，超过 10 返回 `8`。用 `assert` 依次验证临界点及两侧 `(4, 5, 6, 9, 10, 11)`，全部通过后打印 `"三档边界断言全部通过"`。',
        starterCode: `def calc_fare(km):
    # <=5 返回 3，<=10 返回 5，其余返回 8
    pass

# 请补充对 4, 5, 6, 9, 10, 11 的 assert 断言

print("三档边界断言全部通过")`,
        solutionCode: `def calc_fare(km):
    if km <= 5:
        return 3
    if km <= 10:
        return 5
    return 8

assert calc_fare(4) == 3
assert calc_fare(5) == 3
assert calc_fare(6) == 5
assert calc_fare(9) == 5
assert calc_fare(10) == 5
assert calc_fare(11) == 8
print("三档边界断言全部通过")`,
        expectedOutput: `三档边界断言全部通过`,
      },
    ],
    takeaway: '分段逻辑必测「边界值 + 左右两侧」；assert 是测试与内部不变量利器，但生产输入校验必须使用 if ... raise。',
  },

  60: {
    episodeId: 60,
    summaryOneLiner:
      '掌握标准库 unittest 单元测试框架（TestCase、assertEqual、assertRaises），建立“发现一个 Bug 就沉淀一条回归测试”的工程习惯。',
    cityConnection:
      '应急检修站实战交付 `fare_checked.py`：以后每次改代码或合并 AI 补丁，一键跑完 `unittest` 验收单，带回退 Bug 的补丁当场现形！',
    objectives: [
      '掌握继承 unittest.TestCase 编写测试类，知道测试方法必须以 test_ 开头',
      '熟练使用 self.assertEqual() 验证正常/边界输出，以及 with self.assertRaises() 验证预期异常',
      '理解回归测试（Regression Testing）的价值：把修过的每个 Bug 固化成永久用例，防止未来改代码时旧病复发',
    ],
    syntaxCards: [
      { syntax: 'class TestX(unittest.TestCase):', meaning: '定义一个单元测试类，所有以 test_ 开头的方法会被自动发现并运行' },
      { syntax: 'self.assertEqual(actual, expected)', meaning: '验证函数实际返回值与预期结果完全相等' },
      { syntax: 'with self.assertRaises(ValueError):', meaning: '上下文管理器断言：块内代码必须抛出指定异常，否则判定测试失败' },
    ],
    sections: [
      {
        heading: '1. 用 unittest 建立三类标准验收用例',
        paragraphs: [
          '零散的 `assert` 一旦第一条失败就会中止整个脚本，看不到后面还有哪些用例挂了。使用标准库 `unittest`，所有测试方法会**相互独立地跑完**，最后汇总通过数、失败数和报错详情。',
          '一份合格的单元测试通常覆盖三类场景：**正常路径**、**临界边界**和**异常输入**。',
        ],
        table: {
          headers: ['常用断言方法', '含义', '示例'],
          rows: [
            ['`self.assertEqual(a, b)`', '断言 `a == b`', '`self.assertEqual(calc_fare(5), 3)`'],
            ['`self.assertTrue(x)` / `assertFalse(x)`', '断言布尔真假', '`self.assertTrue(result.wasSuccessful())`'],
            ['`with self.assertRaises(Err):`', '断言块内触发指定异常', '验证 `calc_fare(-3)` 抛出 `ValueError`'],
          ],
        },
        code: {
          caption: '覆盖正常、边界与异常的 unittest 回归测试',
          code: `import unittest

def calc_fare(km: int) -> int:
    if isinstance(km, bool) or not isinstance(km, int):
        raise TypeError("里程必须是整数")
    if km <= 0:
        raise ValueError("里程必须大于 0")
    return 3 if km <= 5 else 5

class TestFare(unittest.TestCase):
    def test_short_and_boundary(self):
        self.assertEqual(calc_fare(1), 3)
        self.assertEqual(calc_fare(5), 3)
        self.assertEqual(calc_fare(6), 5)

    def test_invalid_inputs(self):
        with self.assertRaises(ValueError):
            calc_fare(0)
        with self.assertRaises(TypeError):
            calc_fare(True)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestFare)
result = unittest.TestResult()
suite.run(result)
print(f"运行 {result.testsRun} 组测试，全部通过：{result.wasSuccessful()}")`,
          output: `运行 2 组测试，全部通过：True`,
        },
      },
      {
        heading: '2. 回归测试思维：如何验收 AI 补丁',
        bullets: [
          '**先跑测试再合并**：把 AI 改完的新代码放进测试套件跑一遍，只要有一条旧用例变红，立刻拦截。',
          '**把每个新 Bug 变成新用例**：例如某天发现 `calc_fare(True)` 没被拦住，修完后马上补写 `test_reject_bool`，从此这个 Bug 永远不会再复发。',
        ],
      },
    ],
    mistakes: [
      {
        title: '测试方法没有以 test_ 开头，导致测试根本没被运行',
        wrongCode: `class TestFare(unittest.TestCase):
    def check_boundary(self):   # ❌ 没以 test_ 开头，loader 会直接忽略！
        self.assertEqual(calc_fare(5), 3)`,
        rightCode: `class TestFare(unittest.TestCase):
    def test_boundary(self):    # ✅ 以 test_ 开头才会被自动执行
        self.assertEqual(calc_fare(5), 3)`,
        reason: 'unittest 默认只收集名称以 test_ 开头的方法；写完测试后一定要核对 result.testsRun 的数量是否符合预期。',
      },
    ],
    exercises: [
      {
        id: 'ex-060-1',
        title: '练习 1：为票价函数编写 unittest 回归测试套件',
        goal: '在下方 `TestFare` 类中补全两个测试方法：`test_boundary` 用 `assertEqual` 验证 `calc_fare(5) == 3` 和 `calc_fare(6) == 5`；`test_invalid` 用 `assertRaises` 验证 `calc_fare(-1)` 抛 `ValueError` 且 `calc_fare("5")` 抛 `TypeError`。运行套件并打印测试组数与是否全部通过。',
        starterCode: `import unittest

def calc_fare(km):
    if isinstance(km, bool) or not isinstance(km, int):
        raise TypeError("里程必须是整数")
    if km <= 0:
        raise ValueError("里程必须大于 0")
    return 3 if km <= 5 else 5

class TestFare(unittest.TestCase):
    # 请补全 test_boundary 和 test_invalid
    pass

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestFare)
result = unittest.TestResult()
suite.run(result)
print("测试组数:", result.testsRun)
print("全部通过:", result.wasSuccessful())`,
        solutionCode: `import unittest

def calc_fare(km):
    if isinstance(km, bool) or not isinstance(km, int):
        raise TypeError("里程必须是整数")
    if km <= 0:
        raise ValueError("里程必须大于 0")
    return 3 if km <= 5 else 5

class TestFare(unittest.TestCase):
    def test_boundary(self):
        self.assertEqual(calc_fare(5), 3)
        self.assertEqual(calc_fare(6), 5)

    def test_invalid(self):
        with self.assertRaises(ValueError):
            calc_fare(-1)
        with self.assertRaises(TypeError):
            calc_fare("5")

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestFare)
result = unittest.TestResult()
suite.run(result)
print("测试组数:", result.testsRun)
print("全部通过:", result.wasSuccessful())`,
        expectedOutput: `测试组数: 2
全部通过: True`,
      },
    ],
    takeaway: '每发现一个 Bug 就补一条 unittest 回归测试；测试网越密，你的程序就越敢重构、越经得起迭代。',
  },

  61: {
    episodeId: 61,
    summaryOneLiner:
      '分清内存（断电即失）与磁盘持久化（重启犹存），掌握现代标准库 pathlib.Path 的跨平台路径操作（/ 拼接、exists、mkdir、unlink）并对比 os.path。',
    cityConnection:
      '漫游第 13 站「图书馆」：程序一关，内存里的变量全清空；只有用 `pathlib.Path` 把交班记录落盘到磁盘文件，明天开馆才能接着续写！',
    objectives: [
      '理解内存变量与磁盘文件在生命周期上的本质差异（持久化）',
      '掌握 pathlib.Path 的核心操作：/ 路径拼接、exists()、mkdir(parents=True, exist_ok=True)、read_text()、write_text() 与 unlink()',
      '了解 pathlib.Path 相比传统 os.path 的优势（面向对象、跨 Windows/macOS/Linux 自动处理分隔符）',
    ],
    syntaxCards: [
      { syntax: 'Path("archive") / "note.txt"', meaning: '用 / 运算符安全拼接跨平台路径，告别手拼斜杠' },
      { syntax: 'p.exists() / p.unlink()', meaning: '检查路径是否存在；unlink() 删除文件（传 missing_ok=True 防报错）' },
      { syntax: 'p.write_text(s, encoding="utf-8")', meaning: '一行把文本以 UTF-8 写入文件；对应 p.read_text(encoding="utf-8") 读取' },
    ],
    sections: [
      {
        heading: '1. pathlib.Path 对比传统 os.path',
        paragraphs: [
          'Python 3.4+ 引入了现代化的 `pathlib.Path`，把路径抽象成对象而非普通字符串，读写更简洁且天然跨平台（自动适配 Windows `\\` 与 macOS/Linux `/`）。',
        ],
        table: {
          headers: ['常见操作', '现代 `pathlib.Path`（推荐）', '传统 `os.path`'],
          rows: [
            ['拼接路径', '`Path("archive") / "note.txt"`', '`os.path.join("archive", "note.txt")`'],
            ['判断是否存在', '`p.exists()`', '`os.path.exists(p)`'],
            ['获取文件名 / 后缀', '`p.name` / `p.suffix`', '`os.path.basename(p)` / `os.path.splitext(p)[1]`'],
            ['创建多级目录', '`d.mkdir(parents=True, exist_ok=True)`', '`os.makedirs(d, exist_ok=True)`'],
            ['删除文件', '`p.unlink(missing_ok=True)`', '`os.remove(p)`'],
          ],
        },
        code: {
          caption: '用 Path 在临时目录建档、读回与清理',
          code: `from pathlib import Path
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    archive_dir = Path(tmp) / "archive"
    archive_dir.mkdir(parents=True, exist_ok=True)

    book = archive_dir / "shift_note.txt"
    book.write_text("余量 4 个", encoding="utf-8")
    print("文件名:", book.name)
    print("存在吗:", book.exists())
    print("读回内容:", book.read_text(encoding="utf-8"))

    book.unlink()
    print("删除后存在吗:", book.exists())`,
          output: `文件名: shift_note.txt
存在吗: True
读回内容: 余量 4 个
删除后存在吗: False`,
        },
      },
      {
        heading: '2. 读取前先检查 exists()，避免 FileNotFoundError',
        bullets: [
          '**写入前建目录**：目标文件所在的父目录若不存在，直接写会报 `FileNotFoundError`，先调用 `path.parent.mkdir(parents=True, exist_ok=True)` 最稳妥。',
          '**读取前判存在**：首次启动程序时存档文件通常还不存在，先用 `if path.exists():` 分支处理，缺档时给出明确默认值。',
        ],
      },
    ],
    mistakes: [
      {
        title: '用字符串硬拼反斜杠，在跨平台或转义字符处翻车',
        wrongCode: `path = "archive\\new_log.txt"  # \\n 被当成换行符！`,
        rightCode: `from pathlib import Path
path = Path("archive") / "new_log.txt"`,
        reason: '字符串里的反斜杠 \\ 会触发转义（\\n 变换行、\\t 变制表符），用 Path 和 / 拼接最安全。',
      },
    ],
    exercises: [
      {
        id: 'ex-061-1',
        title: '练习 1：用 pathlib.Path 完成建档、读取与删除闭环',
        goal: '在 `tempfile.TemporaryDirectory()` 临时目录中，用 `Path` 创建子目录 `archive` 并在其中写入 `shift_note.txt`（内容 `"余量 4 个"`），依次打印 `book.name`、读回的文本内容，最后调用 `book.unlink()` 并打印删除后的 `book.exists()`。',
        starterCode: `from pathlib import Path
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    archive = Path(tmp) / "archive"
    # 1. 创建 archive 目录
    # 2. 拼接 book = archive / "shift_note.txt" 并写入 "余量 4 个"
    # 3. 打印文件名与读回内容
    # 4. 用 unlink() 删除文件并打印是否存在
`,
        solutionCode: `from pathlib import Path
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    archive = Path(tmp) / "archive"
    archive.mkdir(parents=True, exist_ok=True)
    book = archive / "shift_note.txt"
    book.write_text("余量 4 个", encoding="utf-8")
    print("文件名:", book.name)
    print("内容:", book.read_text(encoding="utf-8"))
    book.unlink()
    print("删除后存在:", book.exists())`,
        expectedOutput: `文件名: shift_note.txt
内容: 余量 4 个
删除后存在: False`,
      },
    ],
    takeaway: '内存变量随程序结束消失，磁盘文件实现跨次运行持久化；路径操作首选 pathlib.Path，读取前先检查 exists()。',
  },

  62: {
    episodeId: 62,
    summaryOneLiner:
      '掌握 with open(..., encoding="utf-8") 上下文管理机制、完整文件打开模式表（r/w/a/x/r+/b）以及 read/readline/readlines/逐行遍历的区别。',
    cityConnection:
      '图书馆的交班留言簿如果用 `"w"` 模式打开，白班一写就把夜班留言全清空了！换成 `"a"` 追加模式并配合 `with open` 与 `utf-8`，中文留言永不丢失、绝不乱码。',
    objectives: [
      '理解 with open(...) as f 的上下文管理优势：离开缩进块自动关闭文件，即使中途报错也不会泄漏句柄',
      '掌握常见文件模式（r、w、a、x、r+、b）的行为差异，特别是 w（覆盖）与 a（追加）的边界',
      '分清 f.read()、f.readline()、f.readlines() 与 for line in f 逐行迭代的适用场景',
    ],
    syntaxCards: [
      { syntax: 'with open(p, "a", encoding="utf-8") as f:', meaning: '安全打开文件并追加中文文本，退出 with 块自动 f.close()' },
      { syntax: 'for line in f:', meaning: '逐行流式遍历大文件，内存占用恒定，是最推荐的读法' },
      { syntax: 'f.read() / f.readlines()', meaning: 'read() 一次读成单个大字符串；readlines() 读成包含每行的列表' },
    ],
    sections: [
      {
        heading: '1. 文件打开模式完整速查表',
        table: {
          headers: ['模式', '含义', '文件不存在时', '文件已存在时'],
          rows: [
            ['`"r"`', '只读（默认）', '报 `FileNotFoundError`', '从头读取，不可写'],
            ['`"w"`', '覆盖写入', '自动创建新文件', '⚠️ **清空原有全部内容后重头写**'],
            ['`"a"`', '末尾追加', '自动创建新文件', '保留原内容，在末尾续写'],
            ['`"x"`', '独占创建', '创建新文件并可写', '报 `FileExistsError`（防误覆盖）'],
            ['`"r+"`', '读写模式', '报 `FileNotFoundError`', '不清空内容，可读可写'],
            ['`"rb"` / `"wb"`', '二进制读写', '同 `r` / `w`', '用于图片/音频/PDF（不传 `encoding`）'],
          ],
        },
      },
      {
        heading: '2. 四种读取方法与写入对比',
        paragraphs: [
          '文本读写务必显式写上 `encoding="utf-8"`（否则在部分 Windows 机器上默认使用 GBK，读写中文极易乱码或报 `UnicodeDecodeError`）。读取大日志时优先用 `for line in f:` 逐行处理，避免 `f.read()` 一次性撑爆内存。',
        ],
        code: {
          caption: '用 w 初始化、用 a 追加、再逐行读取交班簿',
          code: `from pathlib import Path
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    log = Path(tmp) / "notes.txt"
    with open(log, "w", encoding="utf-8") as f:
        f.write("夜班：剩 4 个菠萝包\\n")

    with open(log, "a", encoding="utf-8") as f:
        f.write("白班：已补货牛奶\\n")

    with open(log, "r", encoding="utf-8") as f:
        for idx, line in enumerate(f, start=1):
            print(f"{idx}. {line.strip()}")`,
          output: `1. 夜班：剩 4 个菠萝包
2. 白班：已补货牛奶`,
        },
      },
    ],
    mistakes: [
      {
        title: '想追加日志却误用了 "w" 模式，导致历史记录瞬间清空',
        wrongCode: `with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("白班：已补货\\n")   # ❌ 昨天夜班的记录全部被覆盖抹除！`,
        rightCode: `with open("notes.txt", "a", encoding="utf-8") as f:
    f.write("白班：已补货\\n")   # ✅ 追加到文件末尾`,
        reason: '"w" 模式在打开文件的瞬间就会把原文件截断为 0 字节；留痕续写必须使用 "a" 模式。',
      },
      {
        title: '忘记给 write() 加换行符 \\n，所有记录粘在同一行',
        wrongCode: `f.write("第一条")
f.write("第二条")  # 文件内容变成：第一条第二条`,
        rightCode: `f.write("第一条\\n")
f.write("第二条\\n")`,
        reason: '与 print() 不同，f.write() 不会自动附加换行符，需要显式写入 \\n。',
      },
    ],
    exercises: [
      {
        id: 'ex-062-1',
        title: '练习 1：用 with open 安全追加并逐行编号读取交班留言',
        goal: '在 `tempfile.TemporaryDirectory()` 中创建 `notes.txt`：先用 `"w"` 模式写入 `"夜班：剩 4 个\\n"`，再用 `"a"` 模式追加 `"白班：卖 1 个\\n"`，最后用 `"r"` 模式配合 `for idx, line in enumerate(f, 1):` 打印带行号的去空白文本。',
        starterCode: `from pathlib import Path
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    log = Path(tmp) / "notes.txt"
    # 1. 用 "w" 写入第一行
    # 2. 用 "a" 追加第二行
    # 3. 用 "r" 逐行读取并打印 "行号: 内容"
`,
        solutionCode: `from pathlib import Path
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    log = Path(tmp) / "notes.txt"
    with open(log, "w", encoding="utf-8") as f:
        f.write("夜班：剩 4 个\\n")
    with open(log, "a", encoding="utf-8") as f:
        f.write("白班：卖 1 个\\n")
    with open(log, "r", encoding="utf-8") as f:
        for idx, line in enumerate(f, start=1):
            print(f"{idx}: {line.strip()}")`,
        expectedOutput: `1: 夜班：剩 4 个
2: 白班：卖 1 个`,
      },
    ],
    takeaway: '覆盖重来选 "w"，留痕续写选 "a"，只读选 "r"；始终搭配 with open(..., encoding="utf-8")，大文件用 for line in f 逐行遍历。',
  },

  63: {
    episodeId: 63,
    summaryOneLiner:
      '掌握标准库 csv 模块（csv.reader、csv.DictReader、csv.DictWriter），牢记 CSV 读入全为字符串，按业务含义逐列做类型转换。',
    cityConnection:
      '图书馆整理每日销量表 `sales.csv`：直接把两行销量相加竟然得到 `"106"` 而不是 `16`！原来 CSV 读出来的全是字符串，必须把编号留作 `str`、把销量转成 `int`、把单价转成 `float`。',
    objectives: [
      '分清 csv.reader（每行是列表）与 csv.DictReader（每行是按表头映射的字典），会用 csv.DictWriter 写出表格',
      '牢记打开 CSV 文件时要传 newline=""，避免 Windows 下写出多余空行',
      '养成逐列判断类型的习惯：前导零编号/邮编/手机号保留 str，数量转 int，金额转 float',
    ],
    syntaxCards: [
      { syntax: 'csv.DictReader(f)', meaning: '以首行表头为键，把每一行数据读成字典（如 row["sold"]）' },
      { syntax: 'csv.DictWriter(f, fieldnames=[...])', meaning: '按表头顺序写出字典行，需先调用 writeheader() 再 writerow()' },
      { syntax: 'open(p, "r", encoding="utf-8", newline="")', meaning: '官方文档要求读写 CSV 时显式指定 newline=""' },
    ],
    sections: [
      {
        heading: '1. csv.reader vs csv.DictReader vs csv.DictWriter',
        table: {
          headers: ['工具', '每行结构', '典型优势'],
          rows: [
            ['`csv.reader(f)`', '字符串列表 `["01", "菠萝包", "10"]`', '轻量、速度快，适合无表头或固定列位置数据'],
            ['`csv.DictReader(f)`', '字典 `{"item_id": "01", "sold": "10"}`', '按列名取值，列顺序调整也不易出错（最推荐）'],
            ['`csv.DictWriter(f, fieldnames)`', '把字典写成 CSV 文本行', '配合 `writeheader()` 和 `writerows()` 规范导出'],
          ],
        },
        code: {
          caption: '用 io.StringIO + DictReader 正确转换销量与单价，保留前导零编号',
          code: `import csv
import io

csv_text = """item_id,name,sold,price
01,菠萝包,10,4.5
02,牛奶,6,3.0
"""

ids = []
total_sold = 0
revenue = 0.0

for row in csv.DictReader(io.StringIO(csv_text)):
    ids.append(row["item_id"])              # 编号保留 str，防止 "01" 变成 1
    sold = int(row["sold"])                 # 数量转 int
    price = float(row["price"])             # 单价转 float
    total_sold += sold
    revenue += sold * price

print("商品编号:", ids)
print("销量合计:", total_sold)
print("营业额:", revenue)`,
          output: `商品编号: ['01', '02']
销量合计: 16
营业额: 63.0`,
        },
      },
      {
        heading: '2. 用 csv.DictWriter 写出规范 CSV',
        code: {
          caption: '用 DictWriter 生成带表头的 CSV 文本',
          code: `import csv
import io

buf = io.StringIO()
writer = csv.DictWriter(buf, fieldnames=["item_id", "name", "sold"])
writer.writeheader()
writer.writerow({"item_id": "01", "name": "菠萝包", "sold": 10})
print(buf.getvalue().strip())`,
          output: `item_id,name,sold
01,菠萝包,10`,
        },
      },
    ],
    mistakes: [
      {
        title: '忘记转换 CSV 字段类型，导致字符串拼接 "10" + "6" == "106"',
        wrongCode: `total = ""
for row in csv.DictReader(f):
    total += row["sold"]   # ❌ 算出 "106" 而不是 16`,
        rightCode: `total = 0
for row in csv.DictReader(f):
    total += int(row["sold"])  # ✅ 算出整数 16`,
        reason: 'CSV 本质是纯文本格式，不存储类型信息，csv 模块读出的所有单元格永远是 str。',
      },
    ],
    exercises: [
      {
        id: 'ex-063-1',
        title: '练习 1：用 csv.DictReader 汇总商品销量与销售额',
        goal: '使用 `io.StringIO` 和 `csv.DictReader` 读取给定的 CSV 文本：保留所有 `item_id` 到列表 `ids`（保留前导零），将 `sold` 转成 `int` 求和，将 `int(sold) * float(price)` 累加得到 `revenue`，最后按要求打印三行结果。',
        starterCode: `import csv
import io

data = """item_id,name,sold,price
01,菠萝包,2,4.5
02,牛角包,3,6.0
"""

ids = []
total_sold = 0
revenue = 0.0
# 用 csv.DictReader 遍历 io.StringIO(data)

print("编号:", ids)
print("总销量:", total_sold)
print("销售额:", revenue)`,
        solutionCode: `import csv
import io

data = """item_id,name,sold,price
01,菠萝包,2,4.5
02,牛角包,3,6.0
"""

ids = []
total_sold = 0
revenue = 0.0
for row in csv.DictReader(io.StringIO(data)):
    ids.append(row["item_id"])
    sold = int(row["sold"])
    total_sold += sold
    revenue += sold * float(row["price"])

print("编号:", ids)
print("总销量:", total_sold)
print("销售额:", revenue)`,
        expectedOutput: `编号: ['01', '02']
总销量: 5
销售额: 27.0`,
      },
    ],
    takeaway: '读 CSV 牢记所有字段最初都是字符串：编号/邮编留作 str 保住前导零，数量转 int，金额转 float；读写文件传 newline=""。',
  },

  64: {
    episodeId: 64,
    summaryOneLiner:
      '掌握标准库 json 的序列化与反序列化（dumps/loads 与 dump/load），熟练使用 ensure_ascii=False 和 indent=2，避开 JSON 键全转字符串的陷阱。',
    cityConnection:
      '图书馆的居民服务卡同时包含前导零票号、预约列表、整数余量和布尔状态——纯文本和扁平 CSV 装不下嵌套结构，用 JSON 就能原汁原味存盘与还原！',
    objectives: [
      '分清 json.dumps/loads（面向内存字符串）与 json.dump/load（面向文件对象）的用法',
      '记住写中文 JSON 必传 ensure_ascii=False，需要可读缩进时加 indent=2',
      '了解 JSON 与 Python 的类型映射关系，以及“JSON 对象键一律变为字符串”的经典细节',
    ],
    syntaxCards: [
      { syntax: 'json.dumps(obj, ensure_ascii=False, indent=2)', meaning: '序列化：把 Python 字典/列表转成易读的中文 JSON 字符串' },
      { syntax: 'json.loads(text)', meaning: '反序列化：把 JSON 字符串还原为 Python 字典/列表/数字/布尔' },
      { syntax: 'json.dump(obj, f) / json.load(f)', meaning: '直接向已打开的文件对象写入或读取 JSON（不带 s）' },
    ],
    sections: [
      {
        heading: '1. dumps/loads vs dump/load 与类型对照表',
        paragraphs: [
          '记法很简单：带 **`s`** 的 `dumps` / `loads` 表示 **s**tring（字符串），不带 `s` 的 `dump` / `load` 直接操作文件句柄 `f`。',
        ],
        table: {
          headers: ['Python 类型', 'JSON 类型', '注意事项'],
          rows: [
            ['`dict`', 'object `{...}`', '⚠️ JSON 规范要求对象键必须是字符串，整数键 `1` 读回后会变成 `"1"`'],
            ['`list` / `tuple`', 'array `[...]`', '元组写入 JSON 后读回会变成列表 `list`'],
            ['`str`', 'string `"..."`', 'JSON 严格要求使用双引号'],
            ['`int` / `float`', 'number', '保留数值类型，无需手动 `int()`'],
            ['`True` / `False`', '`true` / `false`', '自动互转，大小写不同'],
            ['`None`', '`null`', '自动互转'],
          ],
        },
        code: {
          caption: '居民服务卡的 JSON 序列化、还原与整数键陷阱验证',
          code: `import json

card = {
    "ticket_no": "02",
    "bookings": ["借书", "领面包"],
    "count": 4,
    "active": True,
}
text = json.dumps(card, ensure_ascii=False, indent=2)
loaded = json.loads(text)

print("票号:", loaded["ticket_no"], type(loaded["ticket_no"]).__name__)
print("余量:", loaded["count"], type(loaded["count"]).__name__)
print("激活:", loaded["active"] is True)

# 整数键经过 JSON 往返会变成字符串键
restored_keys = list(json.loads(json.dumps({1: "南站"}, ensure_ascii=False)).keys())
print("键变成:", restored_keys, type(restored_keys[0]).__name__)`,
          output: `票号: 02 str
余量: 4 int
激活: True
键变成: ['1'] str`,
        },
      },
      {
        heading: '2. 文件版 json.dump / json.load 与读写守则',
        bullets: [
          '**文件直接读写**：搭配 `with open(path, "w", encoding="utf-8") as f: json.dump(card, f, ensure_ascii=False, indent=2)` 与 `json.load(f)`，无需手工拼中转字符串。',
          '**前导零编号存字符串**：像 `"02"`、`"0018"` 这类票号必须以字符串写入 JSON，否则写成数字会丢失前导零。',
          '**读回后核对类型**：特别是字典键（全部变成 `str`）和元组（读回变成 `list`），需要时在读取层显式还原。',
        ],
      },
    ],
    mistakes: [
      {
        title: '漏写 ensure_ascii=False 导致中文全变成 \\uXXXX 转义码',
        wrongCode: `print(json.dumps({"站名": "南站"}))
# 输出 {"\\u7ad9\\u540d": "\\u5357\\u7ad9"}，人眼无法阅读`,
        rightCode: `print(json.dumps({"站名": "南站"}, ensure_ascii=False, indent=2))`,
        reason: 'json.dumps 默认 ensure_ascii=True 会把所有非 ASCII 字符转义成 \\uXXXX；保存中文 JSON 建议显式关闭。',
      },
    ],
    exercises: [
      {
        id: 'ex-064-1',
        title: '练习 1：把居民服务卡序列化为中文 JSON 并核对还原类型',
        goal: '将给定字典 `card` 用 `json.dumps(card, ensure_ascii=False)` 序列化为字符串 `raw`，再用 `json.loads(raw)` 还原为 `restored`，打印还原后的 `ticket_no`、`count` 的类型名以及 `bookings` 列表长度。',
        starterCode: `import json

card = {
    "ticket_no": "02",
    "bookings": ["借书", "领面包"],
    "count": 4,
    "active": True,
}
# 序列化并反序列化，核对字段与类型
`,
        solutionCode: `import json

card = {
    "ticket_no": "02",
    "bookings": ["借书", "领面包"],
    "count": 4,
    "active": True,
}
raw = json.dumps(card, ensure_ascii=False)
restored = json.loads(raw)
print("票号:", restored["ticket_no"], type(restored["ticket_no"]).__name__)
print("余量:", restored["count"], type(restored["count"]).__name__)
print("预约数:", len(restored["bookings"]))`,
        expectedOutput: `票号: 02 str
余量: 4 int
预约数: 2`,
      },
    ],
    takeaway: 'JSON 是保存嵌套结构的首选格式：记清 dumps/loads 对字符串、dump/load 对文件；写中文加 ensure_ascii=False，并留意对象键一律转成 str。',
  },

  65: {
    episodeId: 65,
    summaryOneLiner:
      '完成第 13 章综合作品：区分“文件缺失（按默认建档）”与“文件损坏（JSONDecodeError 等，保留原件报警）”，打造重启不丢数据的稳健交班簿。',
    cityConnection:
      '图书馆实战交付 `shift_log.py`：停电重启后能从 JSON 自动续卖；一旦档案被意外写坏，绝不静默归零覆盖，而是保留案发现场原件并立刻报警！',
    objectives: [
      '严格区分“文件不存在（首次建档）”与“文件已损坏（语法坏、缺字段、值非法）”两种故障语义',
      '熟练捕获 json.JSONDecodeError 及 (KeyError, ValueError, TypeError) 实现安全兜底',
      '掌握“读取 → 校验 → 修改 → 落盘”的持久化状态闭环设计',
    ],
    syntaxCards: [
      { syntax: 'except json.JSONDecodeError:', meaning: '精准捕获 JSON 文本格式损坏（如括号不配对、截断乱码）' },
      { syntax: 'if not path.exists(): return default, "首次建档"', meaning: '仅在文件确实不存在时才安全初始化默认值' },
    ],
    sections: [
      {
        heading: '1. 数据安全铁律：绝不把“文件损坏”当成“首次启动”',
        paragraphs: [
          '如果把 `FileNotFoundError` 和 `JSONDecodeError` 混在同一个 `except` 里都返回默认库存 `0` 并立刻写盘，那么一旦某天磁盘断电导致 JSON 写了一半，下次启动程序就会**把你珍贵的旧档案静默覆盖成 0**！',
        ],
        table: {
          headers: ['启动场景', '判定条件', '正确处理策略'],
          rows: [
            ['**首次启动（缺文件）**', '`not path.exists()`', '返回约定的默认初值（如 `4`），状态标为 `"首次建档"`'],
            ['**正常重启（档案完好）**', 'JSON 合法、含 `"bread"` 且为非负整数', '返回真实库存，状态标为 `"读取成功"`'],
            ['**档案损坏（内容异常）**', '触发 `JSONDecodeError / KeyError / ValueError / TypeError`', '返回 `None` + 报警文案，**绝不覆盖原文件**，保留现场待人工核对'],
          ],
        },
        code: {
          caption: '区分首次建档、正常读取与损坏保留原件的完整实现',
          code: `import json
from pathlib import Path
import tempfile

def safe_load_stock(path: Path, default: int = 0):
    if not path.exists():
        return default, "首次建档"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        count = int(data["bread"])
        if count < 0:
            raise ValueError("库存不能为负")
        return count, "读取成功"
    except (json.JSONDecodeError, KeyError, ValueError, TypeError):
        return None, "档案已损坏，已保留原件"

with tempfile.TemporaryDirectory() as tmp:
    base = Path(tmp)
    # 1. 首次启动
    print(safe_load_stock(base / "new.json", default=4))
    # 2. 损坏档案
    broken = base / "broken.json"
    broken.write_text("{bread: ???", encoding="utf-8")
    print(safe_load_stock(broken))
    print("原件保留:", broken.read_text(encoding="utf-8"))`,
          output: `(4, '首次建档')
(None, '档案已损坏，已保留原件')
原件保留: {bread: ???`,
        },
      },
      {
        heading: '2. 跨日交班簿的“读档 → 扣减 → 落盘”闭环',
        bullets: [
          '**启动读档**：每次业务动作前先调用 `safe_load_stock()`，若返回 `stock is None`（档案损坏），立即中止写入并上报状态。',
          '**校验后再落盘**：确认 `stock > 0` 才扣减 1 并调用 `save_stock()` 写回磁盘，同时用 `"a"` 模式追加一条 UTF-8 交班日志。',
          '**三场景验收**：交付持久化程序前，务必用「首次建档、正常续卖、损坏原件」三组用例逐一验收。',
        ],
      },
    ],
    mistakes: [
      {
        title: '捕获异常后静默覆盖原文件，导致数据永久丢失',
        wrongCode: `try:
    data = json.loads(path.read_text(encoding="utf-8"))
except Exception:
    path.write_text('{"bread": 0}', encoding="utf-8")  # ❌ 损坏原件被彻底销毁！`,
        rightCode: `except (json.JSONDecodeError, KeyError, ValueError, TypeError):
    return None, "档案已损坏，已保留原件请人工核对"`,
        reason: '损坏的档案往往还留着可手工抢救的数据，程序应当拒绝继续自动写入并把原文件完好留给人工排查。',
      },
    ],
    exercises: [
      {
        id: 'ex-065-1',
        title: '练习 1：三场景验收稳健 JSON 读档函数',
        goal: '在 `tempfile.TemporaryDirectory()` 中实现 `safe_load_stock(path, default=4)`（区分首次建档、读取成功与损坏保留），依次测试：① 不存在的 `new.json`；② 写入 `{"bread": 3}` 的 `ok.json`；③ 写入 `{"bread": "四个"}` 的 `bad.json`，分别打印返回的 `(stock, status)`。',
        starterCode: `import json
from pathlib import Path
import tempfile

def safe_load_stock(path, default=4):
    # 区分缺文件、正常读取、损坏兜底
    pass

with tempfile.TemporaryDirectory() as tmp:
    base = Path(tmp)
    ok_file = base / "ok.json"
    ok_file.write_text('{"bread": 3}', encoding="utf-8")
    bad_file = base / "bad.json"
    bad_file.write_text('{"bread": "四个"}', encoding="utf-8")

    print("1:", safe_load_stock(base / "new.json"))
    print("2:", safe_load_stock(ok_file))
    print("3:", safe_load_stock(bad_file))`,
        solutionCode: `import json
from pathlib import Path
import tempfile

def safe_load_stock(path, default=4):
    if not path.exists():
        return default, "首次建档"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        count = int(data["bread"])
        if count < 0:
            raise ValueError("库存不能为负")
        return count, "读取成功"
    except (json.JSONDecodeError, KeyError, ValueError, TypeError):
        return None, "档案损坏"

with tempfile.TemporaryDirectory() as tmp:
    base = Path(tmp)
    ok_file = base / "ok.json"
    ok_file.write_text('{"bread": 3}', encoding="utf-8")
    bad_file = base / "bad.json"
    bad_file.write_text('{"bread": "四个"}', encoding="utf-8")

    print("1:", safe_load_stock(base / "new.json"))
    print("2:", safe_load_stock(ok_file))
    print("3:", safe_load_stock(bad_file))`,
        expectedOutput: `1: (4, '首次建档')
2: (3, '读取成功')
3: (None, '档案损坏')`,
      },
    ],
    takeaway: '持久化恢复的铁律：文件缺失可按约定初始化，文件损坏（JSONDecodeError 等）必须保留原件并报警，绝不静默覆盖。',
  },

  66: {
    episodeId: 66,
    summaryOneLiner:
      '迈入面向对象编程（OOP）：理解类（class）与实例（Instance）的关系，分清独立对象与引用别名，会用 isinstance() 检查对象归属。',
    cityConnection:
      '漫游第 14 站「共享单车站」：南站和北站都按同一份 `Station` 施工蓝图建成，但南站改名绝不会把北站的牌子也改掉！',
    objectives: [
      '理解类（设计蓝图）与实例（具体对象）的区别，掌握用 class Name: 定义类（大驼峰 PascalCase 命名）',
      '验证每次调用类名 Station() 都会创建独立的新实例，分清“新实例”与“同一对象的别名（alias = south）”',
      '会用 isinstance(obj, ClassName) 检查实例类型，并用 is 运算符判断两个变量是否指向同一个对象',
    ],
    syntaxCards: [
      { syntax: 'class Station:', meaning: '定义一个类（蓝图），按 PEP 8 规范类名使用大驼峰 PascalCase' },
      { syntax: 'south = Station()', meaning: '实例化：按蓝图造出一个全新的独立对象' },
      { syntax: 'isinstance(south, Station)', meaning: '判断 south 是否是 Station（或其子类）的实例，返回 True/False' },
      { syntax: 'south is north', meaning: '身份比较：判断两个变量是否指向内存中的同一个对象' },
    ],
    sections: [
      {
        heading: '1. 类是蓝图，实例是具体站点',
        paragraphs: [
          '当程序需要同时管理几十个“结构相同、但各自状态独立”的实体（如南站、北站、东站）时，用**类（Class）**描述共同规格，再用 `Station()` 批量创建各自独立的**实例（Instance）**，比维护一堆零散字典清晰得多。',
        ],
        table: {
          headers: ['概念', '比喻', 'Python 写法', '关键特点'],
          rows: [
            ['类（Class）', '车站设计蓝图', '`class Station:`', '定义一类对象共有的结构和行为'],
            ['实例（Instance）', '具体建成的南站/北站', '`south = Station()`', '每次调用都新建独立对象，互不干扰'],
            ['别名（Alias）', '同一个站的两个称呼', '`alias = south`', '指向同一对象（`alias is south` 为 `True`），改一处两边都变'],
          ],
        },
        code: {
          caption: '验证独立实例 vs 引用别名与 isinstance()',
          code: `class Station:
    pass

south = Station()
south.name = "南站"
north = Station()
north.name = "北站"

print("是 Station 实例:", isinstance(south, Station))
print("south is north:", south is north)

alias = south
alias.name = "南门站"
print("改别名后 south:", south.name)
print("北站不受影响:", north.name)`,
          output: `是 Station 实例: True
south is north: False
改别名后 south: 南门站
北站不受影响: 北站`,
        },
      },
      {
        heading: '2. 为什么用 isinstance() 而不是 type(x) == Station？',
        bullets: [
          '**支持继承体系**：`isinstance(obj, Station)` 不仅对 `Station` 实例返回 `True`，对未来继承自 `Station` 的子类（如 `ElectricStation`）同样返回 `True`。',
          '**支持多类型元组**：可以一次判断多个候选类型，例如 `isinstance(x, (int, float))`。',
          '**命名规范**：类名使用大驼峰（`Station`、`BikeNetwork`），实例变量名使用小写加下划线（`south_station`）。',
        ],
      },
    ],
    mistakes: [
      {
        title: '把 alias = south 误以为复制出了一个新站点对象',
        wrongCode: `south = Station()
south.name = "南站"
north = south          # ❌ 只是起了别名，没有调用 Station()
north.name = "北站"
print(south.name)      # 竟然也变成了 "北站"！`,
        rightCode: `south = Station()
south.name = "南站"
north = Station()      # ✅ 重新调用类名创建独立实例
north.name = "北站"`,
        reason: '赋值语句只复制引用（指针），不会克隆对象；要造新站点必须再次调用类名 Station()。',
      },
    ],
    exercises: [
      {
        id: 'ex-066-1',
        title: '练习 1：创建两座独立车站实例并校验身份与类型',
        goal: '定义空类 `Station`，创建 `south` 和 `north` 两个实例并分别给 `.name` 赋值为 `"南站"` 和 `"北站"`；依次打印 `isinstance(south, Station)`、`south is north`，以及两个站点的 `.name`。',
        starterCode: `class Station:
    pass

# 创建 south 和 north 实例并设置 name
`,
        solutionCode: `class Station:
    pass

south = Station()
south.name = "南站"
north = Station()
north.name = "北站"

print("类型校验:", isinstance(south, Station))
print("同一对象:", south is north)
print(south.name, north.name)`,
        expectedOutput: `类型校验: True
同一对象: False
南站 北站`,
      },
    ],
    takeaway: '类是蓝图、实例是具体对象；每次调用类名都产生独立新对象，用 isinstance() 查类型、用 is 辨身份。',
  },

  67: {
    episodeId: 67,
    summaryOneLiner:
      '掌握构造方法 __init__(self, ...) 与默认参数，在创建实例的同时一次性初始化每个对象专属的实例属性。',
    cityConnection:
      '共享单车站不能先建空站再人工补挂站牌和车数：把初始化规则写进 `__init__`，建站那一刻站名和初始车数就全部就位！',
    objectives: [
      '理解调用 Station("南站", 2) 时 Python 会自动触发 __init__ 构造方法并传入当前新建对象作为 self',
      '学会在 __init__ 中通过 self.属性名 = 参数 为实例绑定初始数据，并支持默认参数（如 bikes=0）',
      '验证各实例的属性完全由各自传入的参数决定，与创建先后顺序无关',
    ],
    syntaxCards: [
      { syntax: 'def __init__(self, name, bikes=0):', meaning: '构造方法：实例化时自动调用，第一个参数必须是 self，支持默认参数' },
      { syntax: 'self.name = name', meaning: '把传入的参数保存为当前实例的专属属性（离开 __init__ 后依然保留）' },
    ],
    sections: [
      {
        heading: '1. __init__ 自动初始化与默认参数',
        paragraphs: [
          '上一节手动写 `south.name = "南站"` 既繁琐又容易漏掉属性（例如忘了设 `bikes`）。定义 `__init__` 后，创建对象时只需写 `Station("南站", 2)`，Python 就会自动把新对象传给 `self`，把 `"南站"` 和 `2` 传给 `name` 和 `bikes`。',
          '就像普通函数一样，`__init__` 的形参也可以带默认值（例如 `bikes=0`），新建空站时写 `Station("西站")` 即可。',
        ],
        code: {
          caption: '用 __init__ 和默认参数一次性初始化多座车站',
          code: `class Station:
    def __init__(self, name, bikes=0):
        self.name = name
        self.bikes = bikes

west = Station("西站")          # 省略 bikes，默认 0 辆
south = Station("南站", 2)
north = Station("北站", 5)

print(west.name, west.bikes)
print(south.name, south.bikes)
print(north.name, north.bikes)`,
          output: `西站 0
南站 2
北站 5`,
        },
      },
      {
        heading: '2. 为什么必须写 self.name = name 而不是 name = name？',
        bullets: [
          '不加 `self.` 的变量只是 `__init__` 函数里的普通**局部变量**，构造方法一结束就会立刻销毁。',
          '加上 `self.` 才会把值挂在**当前实例对象**上，后续在任何方法或外部代码中都能通过 `south.name` 读到。',
        ],
      },
    ],
    mistakes: [
      {
        title: '漏写 self. 或把 __init__ 拼成单下划线 _init_',
        wrongCode: `class Station:
    def _init_(self, name):   # ❌ 单下划线！Python 不会自动调用
        name = name           # ❌ 没挂到 self 上`,
        rightCode: `class Station:
    def __init__(self, name): # ✅ 前后各两条下划线
        self.name = name`,
        reason: '__init__ 是 Python 规定的魔术方法名，前后必须各有两个下划线，且实例属性必须绑定到 self。',
      },
    ],
    exercises: [
      {
        id: 'ex-067-1',
        title: '练习 1：编写带默认参数的 Station.__init__ 构造方法',
        goal: '定义 `Station` 类，其 `__init__(self, name, bikes=0)` 将站名与初始车数保存为实例属性。依次创建 `west = Station("西站")` 和 `south = Station("南站", 2)` 并打印两座站的站名与车数。',
        starterCode: `class Station:
    # 请补全 __init__(self, name, bikes=0)
    pass

west = Station("西站")
south = Station("南站", 2)
print(west.name, west.bikes)
print(south.name, south.bikes)`,
        solutionCode: `class Station:
    def __init__(self, name, bikes=0):
        self.name = name
        self.bikes = bikes

west = Station("西站")
south = Station("南站", 2)
print(west.name, west.bikes)
print(south.name, south.bikes)`,
        expectedOutput: `西站 0
南站 2`,
      },
    ],
    takeaway: '创建实例时 __init__ 自动把参数绑定到 self 属性上；配合默认参数可让建站既规范又灵活。',
  },

  68: {
    episodeId: 68,
    summaryOneLiner:
      '掌握实例方法与 self 自动绑定机制，并学会通过 __str__ 和 __repr__ 魔术方法让对象拥有清晰的展示与调试输出。',
    cityConnection:
      '共享单车站的借车和还车不再由外部直接改数字，而是封装成 `south.borrow()` 与 `north.return_bike()`：点号前面是谁，`self` 就自动绑定到谁！',
    objectives: [
      '理解实例方法的本质：调用 south.borrow() 时，Python 自动把点号前面的 south 作为第一个实参传给 self',
      '学会让状态变更方法返回布尔值（True/False）反馈操作成败，防止库存被扣成负数',
      '掌握 __str__（面向用户的友好展示，供 print/str 使用）与 __repr__（面向开发者的调试表示）魔术方法',
    ],
    syntaxCards: [
      { syntax: 'def borrow(self):', meaning: '实例方法：通过 self 读写当前对象的属性；调用时无需手动传 self' },
      { syntax: 'def __str__(self) -> str:', meaning: '魔术方法：定义 print(obj) 或 f"{obj}" 时显示的人类友好文本' },
      { syntax: 'def __repr__(self) -> str:', meaning: '魔术方法：定义 repr(obj) 或列表内打印时的开发者调试文本' },
    ],
    sections: [
      {
        heading: '1. 实例方法与 self 绑定机制',
        paragraphs: [
          '当你写下 `south.borrow()` 时，Python 在底层会把它翻译成 `Station.borrow(south)`。因此方法体里的 `self.bikes -= 1` 只会扣减 `south` 的库存，而 `north` 纹丝不动。',
          '在 `borrow()` 里先判断 `if self.bikes > 0:` 并返回 `True / False`，既守住了“车数不能为负”的底线，也让调用方清楚这次借车到底成功还是被拦截。',
        ],
        code: {
          caption: '封装 borrow / return_bike 方法与 __str__ / __repr__',
          code: `class Station:
    def __init__(self, name, bikes=0):
        self.name = name
        self.bikes = bikes

    def borrow(self):
        if self.bikes > 0:
            self.bikes -= 1
            return True
        return False

    def return_bike(self):
        self.bikes += 1

    def __str__(self):
        return f"{self.name}({self.bikes}辆)"

    def __repr__(self):
        return f"Station(name={self.name!r}, bikes={self.bikes})"

south = Station("南站", 1)
print("借车1:", south.borrow(), south)
print("借车2:", south.borrow(), south)
south.return_bike()
print("还车后:", repr(south))`,
          output: `借车1: True 南站(0辆)
借车2: False 南站(0辆)
还车后: Station(name='南站', bikes=1)`,
        },
      },
      {
        heading: '2. __str__ vs __repr__ 一眼分清',
        table: {
          headers: ['魔术方法', '触发场景', '编写目标'],
          rows: [
            ['`__str__`', '`print(obj)`、`str(obj)`、`f"{obj}"`', '给人看：简洁友好（如 `"南站(2辆)"`）'],
            ['`__repr__`', '`repr(obj)`、调试器、打印 `[south, north]` 列表时', '给开发者看：准确无歧义，最好像重建代码（如 `"Station(\'南站\', 2)"`）'],
          ],
        },
      },
    ],
    mistakes: [
      {
        title: '定义实例方法时忘了写第一个参数 self',
        wrongCode: `class Station:
    def borrow():         # ❌ 漏写 self
        print("借车")

Station().borrow()        # TypeError: Station.borrow() takes 0 positional arguments but 1 was given`,
        rightCode: `class Station:
    def borrow(self):     # ✅ 必须以 self 为第一参数
        print("借车")`,
        reason: '通过实例调用方法时，Python 会自动把实例对象作为第 1 个实参传进去，方法定义必须用 self 接住。',
      },
    ],
    exercises: [
      {
        id: 'ex-068-1',
        title: '练习 1：为车站实现 borrow、return_bike 与 __str__',
        goal: '补全 `Station` 类：实现 `borrow()`（有车则减 1 返回 `True`，否则返回 `False`）、`return_bike()`（加 1）以及 `__str__()`（返回 `f"{self.name}({self.bikes}辆)"`）。创建 `Station("南站", 1)`，依次执行两次借车、一次还车并按要求打印。',
        starterCode: `class Station:
    def __init__(self, name, bikes=0):
        self.name = name
        self.bikes = bikes

    # 补全 borrow, return_bike, __str__


south = Station("南站", 1)
print(south.borrow(), south)
print(south.borrow(), south)
south.return_bike()
print(south)`,
        solutionCode: `class Station:
    def __init__(self, name, bikes=0):
        self.name = name
        self.bikes = bikes

    def borrow(self):
        if self.bikes > 0:
            self.bikes -= 1
            return True
        return False

    def return_bike(self):
        self.bikes += 1

    def __str__(self):
        return f"{self.name}({self.bikes}辆)"

south = Station("南站", 1)
print(south.borrow(), south)
print(south.borrow(), south)
south.return_bike()
print(south)`,
        expectedOutput: `True 南站(0辆)
False 南站(0辆)
南站(1辆)`,
      },
    ],
    takeaway: '通过哪个实例调用方法，self 就绑定到哪个实例；加上 __str__ 和 __repr__，打印和调试对象都会清爽很多。',
  },

  69: {
    episodeId: 69,
    summaryOneLiner:
      '分清类属性（全类共享）与实例属性（对象独享），避免类上放可变列表导致串台；掌握单继承 class Sub(Base):、super().__init__() 与方法重写。',
    cityConnection:
      '共享单车站的故障表竟然在南站登记、北站同步冒出来！把 `repairs = []` 移进 `__init__` 彻底隔离后，再用继承扩建出带充电桩的 `ElectricStation`！',
    objectives: [
      '分清类属性（适合不可变共享常量如 city = "星城"）与实例属性（必须在 __init__ 用 self 新建，尤其可变列表/字典）',
      '掌握单继承语法 class Sub(Base):，理解子类自动复用父类的属性与方法',
      '会用 super().__init__(...) 复用父类初始化逻辑，并能通过方法重写（Overriding）定制子类行为',
    ],
    syntaxCards: [
      { syntax: 'city = "星城"  # 类属性', meaning: '写在 class 体内、方法之外：所有实例共用同一份，适合不可变常量' },
      { syntax: 'self.repairs = []  # 实例属性', meaning: '写在 __init__ 内：每个实例各自新建独立列表，绝不串台' },
      { syntax: 'class ElectricStation(Station):', meaning: '单继承：ElectricStation 继承 Station 的全部属性与方法' },
      { syntax: 'super().__init__(name, bikes)', meaning: '在子类构造方法中调用父类 __init__，避免重复写初始化代码' },
    ],
    sections: [
      {
        heading: '1. 类属性 vs 实例属性（警惕可变列表串台！）',
        paragraphs: [
          '如果把 `repairs = []` 直接写在 `class Station:` 下方，它就成了**类属性**——南站和北站会指向内存里的**同一个列表对象**，在南站 `append` 一条故障，北站也会立刻多出一条！',
        ],
        table: {
          headers: ['对比维度', '类属性（Class Attribute）', '实例属性（Instance Attribute）'],
          rows: [
            ['定义位置', '直接在 `class` 缩进下', '在 `__init__` 等方法中用 `self.xxx = ...`'],
            ['归属范围', '整个类及所有实例共享', '每个实例独享一份，互不干扰'],
            ['适用场景', '不可变常量（如 `city = "星城"`）', '各对象独立状态，**尤其是 list / dict 等可变对象**'],
          ],
        },
      },
      {
        heading: '2. 单继承、super().__init__() 与方法重写',
        paragraphs: [
          '如果城市新增了“电动助力车站”，它既有普通车站的 `name`、`bikes` 和 `borrow()`，又多出“充电桩数量 `chargers`”。用**继承**让 `ElectricStation(Station)` 复用基类代码，用 `super().__init__()` 委派基础初始化，再**重写（Override）** `status()` 展示充电桩信息。',
        ],
        code: {
          caption: '类属性隔离 + 子类继承、super() 与方法重写',
          code: `class Station:
    city = "星城"

    def __init__(self, name, bikes=0):
        self.name = name
        self.bikes = bikes
        self.repairs = []          # 每个实例独立的新列表

    def status(self):
        return f"[{self.city}]{self.name}: {self.bikes}辆"

class ElectricStation(Station):
    def __init__(self, name, bikes=0, chargers=4):
        super().__init__(name, bikes)   # 复用父类初始化
        self.chargers = chargers

    def status(self):                   # 方法重写（Overriding）
        return f"{super().status()} | 充电桩{self.chargers}个"

south = Station("南站", 2)
north = Station("北站", 5)
south.repairs.append("车铃松动")
print("故障表独立:", south.repairs, north.repairs)

e_hub = ElectricStation("科技园站", 3, chargers=6)
print(e_hub.status())
print("是 Station 实例吗:", isinstance(e_hub, Station))`,
          output: `故障表独立: ['车铃松动'] []
[星城]科技园站: 3辆 | 充电桩6个
是 Station 实例吗: True`,
        },
      },
    ],
    mistakes: [
      {
        title: '把可变列表写在类属性上导致所有实例串台',
        wrongCode: `class Station:
    repairs = []   # ❌ 全类共享同一个列表！

s1, s2 = Station(), Station()
s1.repairs.append("刹车松")
print(s2.repairs)  # ['刹车松'] 串台了！`,
        rightCode: `class Station:
    def __init__(self):
        self.repairs = []  # ✅ 每个实例各自建空列表`,
        reason: '类属性只在定义类时创建一次；所有可变容器（list/dict/set）只要属于单个实例状态，都必须放到 __init__ 中创建。',
      },
    ],
    exercises: [
      {
        id: 'ex-069-1',
        title: '练习 1：修复故障表串台，并继承扩展电动车站子类',
        goal: '完善 `Station`（类属性 `city = "星城"`，`__init__` 中初始化 `self.name`、`self.bikes`、`self.repairs = []`，提供 `status()` 返回 `f"{self.name}:{self.bikes}辆"`）以及子类 `ElectricStation(Station)`（用 `super().__init__` 并新增 `self.chargers`，重写 `status()` 返回 `f"{super().status()}/桩{self.chargers}"`）。验证两站故障表独立并打印子类状态。',
        starterCode: `class Station:
    city = "星城"

    def __init__(self, name, bikes=0):
        # 初始化 name, bikes, repairs
        pass

    def status(self):
        return f"{self.name}:{self.bikes}辆"

class ElectricStation(Station):
    def __init__(self, name, bikes=0, chargers=2):
        # 调用 super().__init__ 并设置 self.chargers
        pass

    def status(self):
        # 重写 status()
        pass

south = Station("南站", 2)
north = Station("北站", 5)
south.repairs.append("车铃松动")
print(south.repairs, north.repairs)
e_station = ElectricStation("东站", 3, chargers=4)
print(e_station.city, e_station.status())`,
        solutionCode: `class Station:
    city = "星城"

    def __init__(self, name, bikes=0):
        self.name = name
        self.bikes = bikes
        self.repairs = []

    def status(self):
        return f"{self.name}:{self.bikes}辆"

class ElectricStation(Station):
    def __init__(self, name, bikes=0, chargers=2):
        super().__init__(name, bikes)
        self.chargers = chargers

    def status(self):
        return f"{super().status()}/桩{self.chargers}"

south = Station("南站", 2)
north = Station("北站", 5)
south.repairs.append("车铃松动")
print(south.repairs, north.repairs)
e_station = ElectricStation("东站", 3, chargers=4)
print(e_station.city, e_station.status())`,
        expectedOutput: `['车铃松动'] []
星城 东站:3辆/桩4`,
      },
    ],
    takeaway: '不可变共享常量放类属性，实例专属数据（尤其是可变列表）放 __init__；单继承配合 super().__init__() 与方法重写能优雅复用并扩展行为。',
  },

  70: {
    episodeId: 70,
    summaryOneLiner:
      '完成第 14 章综合作品：用对象组合（Composition）构建 BikeNetwork 协调多座车站，并在每步借还后核验“站内 + 在途 = 总车数”的跨对象守恒不变量。',
    cityConnection:
      '共享单车站实战交付 `bike_network.py`：单座车站只管自己的车桩，跨站借还必须由组合对象 `BikeNetwork` 统筹在途车数，确保全城 7 辆单车永远不凭空多出一辆、也不神秘消失！',
    objectives: [
      '分清「继承（is-a，是一种）」与「组合（has-a，拥有多个）」的建模选择，用 BikeNetwork 组合多个 Station 实例',
      '学会在组合对象中维护跨对象规则：根据 Station.borrow() 的返回值决定是否增加在途车数，无在途车时拦截还车',
      '掌握跨对象状态守恒核验（不变量 Invariant）：每次操作后检查 sum(各站车数) + in_transit 恒等于初始总量',
    ],
    syntaxCards: [
      { syntax: 'self.stations = stations', meaning: '对象组合（Composition）：BikeNetwork 内部持有并管理多个 Station 对象' },
      { syntax: 'if self.stations[name].borrow():', meaning: '严格检查子对象操作返回值，只有真正借出成功才把 in_transit 加 1' },
      { syntax: 'sum(s.bikes for s in self.stations.values()) + self.in_transit', meaning: '系统守恒不变量核验：所有站内车辆加在途车辆必须恒定不变' },
    ],
    sections: [
      {
        heading: '1. 继承（is-a）vs 组合（has-a）',
        paragraphs: [
          '并不是所有类之间都要用继承！`ElectricStation` **是一种** `Station`（is-a），适合继承；而 `BikeNetwork` 不是一座车站，它**拥有多座** `Station` 并统筹在途车辆（has-a），这正是**对象组合（Composition）**的最佳场景。',
        ],
        table: {
          headers: ['设计关系', '判断口诀', '共享单车示例', '核心作用'],
          rows: [
            ['继承（Inheritance）', 'A **是一种** B（is-a）', '`ElectricStation(Station)`', '复用并特化单个对象的行为'],
            ['组合（Composition）', 'A **拥有/协调** B（has-a）', '`BikeNetwork` 持有 `dict[str, Station]`', '管住跨对象规则与全局中间状态'],
          ],
        },
      },
      {
        heading: '2. 跨对象状态守恒核验（抓出“凭空造车”Bug）',
        paragraphs: [
          '如果 `BikeNetwork.borrow_from()` 不检查 `station.borrow()` 的返回值就直接 `self.in_transit += 1`，那么在空站强行借车时，站内仍是 0、在途却多出 1 辆——全城总车数瞬间从 7 变成 8！',
          '加上返回值判断与无在途还车拦截后，无论怎么操作，总车数永远守恒为 7。',
        ],
        code: {
          caption: '两站借还网络与 6 步边界守恒核验（bike_network.py 核心）',
          code: `class Station:
    def __init__(self, name, bikes=0):
        self.name = name
        self.bikes = bikes

    def borrow(self):
        if self.bikes > 0:
            self.bikes -= 1
            return True
        return False

    def return_bike(self):
        self.bikes += 1

class BikeNetwork:
    def __init__(self, stations):
        self.stations = stations
        self.in_transit = 0

    def borrow_from(self, name):
        if self.stations[name].borrow():
            self.in_transit += 1
            return True
        return False

    def return_to(self, name):
        if self.in_transit > 0:
            self.stations[name].return_bike()
            self.in_transit -= 1
            return True
        return False

    def total(self):
        return sum(s.bikes for s in self.stations.values()) + self.in_transit

net = BikeNetwork({"南站": Station("南站", 2), "北站": Station("北站", 5)})
steps = [("借", "南站"), ("借", "南站"), ("还", "北站"), ("借", "南站"), ("还", "北站"), ("还", "北站")]
for act, name in steps:
    ok = net.borrow_from(name) if act == "借" else net.return_to(name)
    s, n = net.stations["南站"].bikes, net.stations["北站"].bikes
    print(f"{act}{name} {'成功' if ok else '拦截'} -> 南{s} 北{n} 途{net.in_transit} 总{net.total()}")`,
          output: `借南站 成功 -> 南1 北5 途1 总7
借南站 成功 -> 南0 北5 途2 总7
还北站 成功 -> 南0 北6 途1 总7
借南站 拦截 -> 南0 北6 途1 总7
还北站 成功 -> 南0 北7 途0 总7
还北站 拦截 -> 南0 北7 途0 总7`,
        },
      },
    ],
    mistakes: [
      {
        title: '调用子对象方法却忽略其返回值，破坏系统守恒',
        wrongCode: `def borrow_from(self, name):
    self.stations[name].borrow()  # ❌ 忽略了 False 返回值！
    self.in_transit += 1          # 空站借车也会凭空多出一辆在途车`,
        rightCode: `def borrow_from(self, name):
    if self.stations[name].borrow():
        self.in_transit += 1
        return True
    return False`,
        reason: '跨对象状态流转必须是原子一致的：只有借出方确实扣减了库存，中间态 in_transit 才能同步加 1。',
      },
    ],
    exercises: [
      {
        id: 'ex-070-1',
        title: '练习 1：实现守恒的 BikeNetwork 并验收空站借车与无途还车拦截',
        goal: '补全 `BikeNetwork` 的 `borrow_from`、`return_to` 和 `total` 方法，使南站(2辆)与北站(5辆)在执行 4 步操作 `("借","南站"), ("借","南站"), ("还","北站"), ("借","南站")` 时，空站借车被拦截且每步总车数恒为 7。',
        starterCode: `class Station:
    def __init__(self, name, bikes=0):
        self.name = name
        self.bikes = bikes

    def borrow(self):
        if self.bikes > 0:
            self.bikes -= 1
            return True
        return False

    def return_bike(self):
        self.bikes += 1

class BikeNetwork:
    def __init__(self, stations):
        self.stations = stations
        self.in_transit = 0

    # 请补全 borrow_from, return_to, total


net = BikeNetwork({"南站": Station("南站", 2), "北站": Station("北站", 5)})
for act, name in [("借", "南站"), ("借", "南站"), ("还", "北站"), ("借", "南站")]:
    ok = net.borrow_from(name) if act == "借" else net.return_to(name)
    s, n = net.stations["南站"].bikes, net.stations["北站"].bikes
    print(f"{act}{name} {'成功' if ok else '拦截'} -> 南{s} 北{n} 途{net.in_transit} 总{net.total()}")`,
        solutionCode: `class Station:
    def __init__(self, name, bikes=0):
        self.name = name
        self.bikes = bikes

    def borrow(self):
        if self.bikes > 0:
            self.bikes -= 1
            return True
        return False

    def return_bike(self):
        self.bikes += 1

class BikeNetwork:
    def __init__(self, stations):
        self.stations = stations
        self.in_transit = 0

    def borrow_from(self, name):
        if self.stations[name].borrow():
            self.in_transit += 1
            return True
        return False

    def return_to(self, name):
        if self.in_transit > 0:
            self.stations[name].return_bike()
            self.in_transit -= 1
            return True
        return False

    def total(self):
        return sum(s.bikes for s in self.stations.values()) + self.in_transit

net = BikeNetwork({"南站": Station("南站", 2), "北站": Station("北站", 5)})
for act, name in [("借", "南站"), ("借", "南站"), ("还", "北站"), ("借", "南站")]:
    ok = net.borrow_from(name) if act == "借" else net.return_to(name)
    s, n = net.stations["南站"].bikes, net.stations["北站"].bikes
    print(f"{act}{name} {'成功' if ok else '拦截'} -> 南{s} 北{n} 途{net.in_transit} 总{net.total()}")`,
        expectedOutput: `借南站 成功 -> 南1 北5 途1 总7
借南站 成功 -> 南0 北5 途2 总7
还北站 成功 -> 南0 北6 途1 总7
借南站 拦截 -> 南0 北6 途1 总7`,
      },
    ],
    takeaway: '多对象协同流转时用对象组合（Composition）统筹全局规则与中间态，并用守恒不变量核验每一步状态是否一致。',
  },
};
