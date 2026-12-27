import type { EpisodeVisualConfig } from '../types';

export const CH01_VISUALS: Record<number, EpisodeVisualConfig> = {
  1: {
    episodeId: 1,
    mode: 'memory-pointer',
    scenarios: [
      {
        id: 'card-and-types',
        label: '标准演示 · 商品卡与类型',
        tag: 'normal',
        code: `# 记录菠萝包的品名和剩余数量
print("菠萝包")
print(6)
print(type("菠萝包"))
print(type(6))`,
        steps: [
          {
            line: 1,
            caption: '遇到 # 注释，Python 直接跳过',
            detail: '第一行以 # 开头，是写给人看的笔记，程序不会执行也不会产生任何输出。',
            bunsOnTray: 6,
            showPhoto: true,
            vars: [],
            values: [],
            consoleLines: [],
          },
          {
            line: 2,
            caption: '收起照片，记录字符串 "菠萝包"',
            detail: '带英文引号的是字符串（str），print 把文字原样打印到输出区。',
            bunsOnTray: 6,
            showPhoto: false,
            vars: [],
            values: [
              { id: 'v1', value: '"菠萝包"', pyType: 'str', label: '品名', highlight: 'active' },
            ],
            consoleLines: ['菠萝包'],
          },
          {
            line: 3,
            caption: '记录整数 6（不带引号）',
            detail: '没有引号的 6 是整数（int），以后可以直接拿来做加减乘除。',
            bunsOnTray: 6,
            showPhoto: false,
            vars: [],
            values: [
              { id: 'v1', value: '"菠萝包"', pyType: 'str', label: '品名' },
              { id: 'v2', value: '6', pyType: 'int', unit: '个', label: '剩余数量', highlight: 'active' },
            ],
            consoleLines: ['菠萝包', '6'],
          },
          {
            line: 4,
            caption: '先内后外：type() 查出 str，print() 显示出来',
            detail: 'type("菠萝包") 告诉我们这是字符串类 <class \'str\'>。',
            bunsOnTray: 6,
            showPhoto: false,
            vars: [],
            values: [
              { id: 'v1', value: '"菠萝包"', pyType: 'str', label: '品名', highlight: 'computed' },
              { id: 'v2', value: '6', pyType: 'int', unit: '个', label: '剩余数量' },
            ],
            consoleLines: ['菠萝包', '6', "<class 'str'>"],
          },
          {
            line: 5,
            caption: 'type(6) 查出 int，电脑确认这是整数',
            detail: '数据类型决定了电脑接下来能对这个值做什么操作。',
            bunsOnTray: 6,
            showPhoto: false,
            vars: [],
            values: [
              { id: 'v1', value: '"菠萝包"', pyType: 'str', label: '品名' },
              { id: 'v2', value: '6', pyType: 'int', unit: '个', label: '剩余数量', highlight: 'computed' },
            ],
            consoleLines: ['菠萝包', '6', "<class 'str'>", "<class 'int'>"],
          },
        ],
      },
      {
        id: 'scale-and-bool',
        label: '变式实验 · 小数与布尔值',
        tag: 'fix',
        code: `print(type(80.5))
print(type(False))`,
        steps: [
          {
            line: 1,
            caption: '80.5 克带小数点，类型是 float（浮点数）',
            detail: '电子秤精确到小数点后一位，80.5 不再是 int，而是 float。',
            bunsOnTray: 6,
            showPhoto: false,
            vars: [],
            values: [
              { id: 'v3', value: '80.5', pyType: 'float', unit: '克', label: '单只重量', highlight: 'active' },
            ],
            consoleLines: ["<class 'float'>"],
          },
          {
            line: 2,
            caption: '“是否售罄”填 False，类型是 bool（布尔值）',
            detail: '盘子里还剩 6 个，所以“已售罄”是假的（False），专门表达真假的类型叫 bool。',
            bunsOnTray: 6,
            showPhoto: false,
            vars: [],
            values: [
              { id: 'v3', value: '80.5', pyType: 'float', unit: '克', label: '单只重量' },
              { id: 'v4', value: 'False', pyType: 'bool', label: '是否售罄', highlight: 'active' },
            ],
            consoleLines: ["<class 'float'>", "<class 'bool'>"],
          },
        ],
      },
    ],
    quiz: {
      prompt: '动手前先猜一猜：电子秤显示 80.5 克，且盘里还剩 6 个（未售罄），这两条记录在 Python 里分别是什么类型？',
      options: [
        {
          id: 'a',
          label: '都是 int（整数）',
          isCorrect: false,
          feedback: '80.5 带有小数点，不是整数；“是否售罄”表达的是真假，也不用整数记录。',
        },
        {
          id: 'b',
          label: '80.5 是 float（浮点数），False 是 bool（布尔值）',
          isCorrect: true,
          feedback: '答对了！带小数点的数是 float，专门表示真/假（True/False）的值是 bool。',
        },
        {
          id: 'c',
          label: '80.5 是 str，False 是 str',
          isCorrect: false,
          feedback: '只有加上英文引号（如 "80.5"、"False"）才是字符串 str，这里没有引号。',
        },
      ],
    },
  },

  2: {
    episodeId: 2,
    mode: 'memory-pointer',
    scenarios: [
      {
        id: 'name-vs-literal',
        label: '改价对比 · 写死数字 vs 变量名',
        tag: 'normal',
        code: `price = 8
stock = 6
print(10 * 6)
print(price * stock)`,
        steps: [
          {
            line: 1,
            caption: '先看右边 8，再让绿色标签 price 指向它',
            detail: '下午菠萝包降价到 8 元，我们把源头的 price 指向新的整数 8。',
            bunsOnTray: 6,
            vars: [{ name: 'price', targetId: 'v-price', badge: '单价', highlight: 'new' }],
            values: [{ id: 'v-price', value: '8', pyType: 'int', unit: '元/个', highlight: 'active' }],
            consoleLines: [],
          },
          {
            line: 2,
            caption: '再贴第二张标签：stock 指向 6',
            detail: '变量名就像可以移动的便利贴，让人一眼看懂每个数代表什么。',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v-price', badge: '单价' },
              { name: 'stock', targetId: 'v-stock', badge: '库存', highlight: 'new' },
            ],
            values: [
              { id: 'v-price', value: '8', pyType: 'int', unit: '元/个' },
              { id: 'v-stock', value: '6', pyType: 'int', unit: '个', highlight: 'active' },
            ],
            consoleLines: [],
          },
          {
            line: 3,
            caption: '写死的 10 * 6 没跟上降价，仍然输出 60',
            detail: '直接把数字写死在算式里，改价后必须满世界找旧数字，非常容易漏改！',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v-price', badge: '单价' },
              { name: 'stock', targetId: 'v-stock', badge: '库存' },
            ],
            values: [
              { id: 'v-price', value: '8', pyType: 'int', unit: '元/个' },
              { id: 'v-stock', value: '6', pyType: 'int', unit: '个' },
            ],
            calculator: '10 * 6 = 60（旧数字未更新）',
            consoleLines: ['60'],
            isBugStep: true,
          },
          {
            line: 4,
            caption: '顺着 price 和 stock 找到 8 和 6，自动算出 48！',
            detail: '只改源头一处，所有引用变量名的算式都会自动得到新结果。',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v-price', badge: '单价', highlight: 'read' },
              { name: 'stock', targetId: 'v-stock', badge: '库存', highlight: 'read' },
            ],
            values: [
              { id: 'v-price', value: '8', pyType: 'int', unit: '元/个', highlight: 'computed' },
              { id: 'v-stock', value: '6', pyType: 'int', unit: '个', highlight: 'computed' },
            ],
            calculator: 'price * stock → 8 * 6 = 48 元',
            consoleLines: ['60', '48'],
          },
        ],
      },
      {
        id: 'original-price',
        label: '原价演示 · 为什么 10 和 6 需要名字',
        tag: 'fix',
        code: `price = 10
stock = 6
print(price * stock)`,
        steps: [
          {
            line: 1,
            caption: '先看右边 10，再让 price 指向 10',
            detail: '命名规则：字母/数字/下划线组成、不能数字开头、区分大小写、不用关键字。',
            bunsOnTray: 6,
            vars: [{ name: 'price', targetId: 'v10', badge: '单价', highlight: 'new' }],
            values: [{ id: 'v10', value: '10', pyType: 'int', unit: '元', highlight: 'active' }],
            consoleLines: [],
          },
          {
            line: 2,
            caption: '让 stock 指向 6',
            detail: '贴上两张名字标签后，谁是单价、谁是库存一目了然。',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v10', badge: '单价' },
              { name: 'stock', targetId: 'v6', badge: '库存', highlight: 'new' },
            ],
            values: [
              { id: 'v10', value: '10', pyType: 'int', unit: '元' },
              { id: 'v6', value: '6', pyType: 'int', unit: '个', highlight: 'active' },
            ],
            consoleLines: [],
          },
          {
            line: 3,
            caption: '沿着标签取值相乘：10 * 6 = 60 元',
            detail: '读到 price * stock，连结果的业务含义和单位（元）都能推出来。',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v10', badge: '单价', highlight: 'read' },
              { name: 'stock', targetId: 'v6', badge: '库存', highlight: 'read' },
            ],
            values: [
              { id: 'v10', value: '10', pyType: 'int', unit: '元', highlight: 'computed' },
              { id: 'v6', value: '6', pyType: 'int', unit: '个', highlight: 'computed' },
            ],
            calculator: 'price * stock = 60 元',
            consoleLines: ['60'],
          },
        ],
      },
    ],
    quiz: {
      prompt: '动手前先猜一猜：只把第一行改成 price = 8，下面两行 print(10 * 6) 和 print(price * stock) 分别输出多少？',
      options: [
        {
          id: 'a',
          label: '两行都输出 48',
          isCorrect: false,
          feedback: '10 * 6 是写死的字面数字，和 price 变量没有关系，它不会跟着变。',
        },
        {
          id: 'b',
          label: '第一行仍是 60，第二行自动变成 48',
          isCorrect: true,
          feedback: '完全正确！这就是变量的威力：只改源头，所有用变量名写的算式自动同步。',
        },
        {
          id: 'c',
          label: '两行都输出 60',
          isCorrect: false,
          feedback: '第二行执行时会顺着 price 找到最新的 8，8 * 6 得到 48。',
        },
      ],
    },
  },

  3: {
    episodeId: 3,
    mode: 'memory-pointer',
    scenarios: [
      {
        id: 'bug-no-reassign',
        label: '翻车现场 · 只写表达式不赋值',
        tag: 'bug',
        code: `stock = 6
print(stock - 2)
print(stock)`,
        steps: [
          {
            line: 1,
            caption: '开张：stock 指向 6',
            detail: '库存簿记下 6 个菠萝包，柜台盘子里也是 6 个。',
            bunsOnTray: 6,
            vars: [{ name: 'stock', targetId: 'v6', badge: '库存簿', highlight: 'new' }],
            values: [{ id: 'v6', value: '6', pyType: 'int', unit: '个', highlight: 'active' }],
            consoleLines: [],
          },
          {
            line: 2,
            caption: '只按计算器 stock - 2 算出 4，但没写回库存簿！',
            detail: '表达式 stock - 2 算出了临时结果 4 并打印出来，但 stock 的箭头纹丝未动，依然指着 6。',
            bunsOnTray: 4,
            vars: [{ name: 'stock', targetId: 'v6', badge: '库存簿', highlight: 'stale' }],
            values: [
              { id: 'v6', value: '6', pyType: 'int', unit: '个', label: '仍在账上' },
              { id: 'v4', value: '4', pyType: 'int', unit: '个', label: '临时算出（未保存）', highlight: 'computed' },
            ],
            calculator: 'stock - 2 = 4（只显示，未写回）',
            consoleLines: ['4'],
            isBugStep: true,
          },
          {
            line: 3,
            caption: '再次查 stock，读到的竟然还是 6！',
            detail: '盘子里已经剩 4 个，账本却还写着 6——这就是只算表达式、不做重新赋值的经典坑。',
            bunsOnTray: 4,
            vars: [{ name: 'stock', targetId: 'v6', badge: '库存簿', highlight: 'stale' }],
            values: [
              { id: 'v6', value: '6', pyType: 'int', unit: '个', label: '未更新！', highlight: 'active' },
            ],
            consoleLines: ['4', '6'],
            isBugStep: true,
          },
        ],
      },
      {
        id: 'fix-reassign',
        label: '修复版 · 重新赋值 & 连续交易',
        tag: 'fix',
        code: `stock = 6
stock = stock - 2
stock = stock - 1
print(stock)`,
        steps: [
          {
            line: 1,
            caption: '开张：stock 指向 6',
            detail: '第一行建立初始库存 6。',
            bunsOnTray: 6,
            vars: [{ name: 'stock', targetId: 'v6', badge: '库存簿', highlight: 'new' }],
            values: [{ id: 'v6', value: '6', pyType: 'int', unit: '个', highlight: 'active' }],
            consoleLines: [],
          },
          {
            line: 2,
            caption: '先读右边 6 - 2 = 4，再把 stock 箭头转向 4！',
            detail: '这就是重新赋值（也可简写为 stock -= 2）：先读旧值 → 再计算 → 把新值交回原名字。',
            bunsOnTray: 4,
            vars: [{ name: 'stock', targetId: 'v4', badge: '库存簿', highlight: 'updated' }],
            values: [
              { id: 'v6', value: '6', pyType: 'int', unit: '个', label: '旧值', highlight: 'dim' },
              { id: 'v4', value: '4', pyType: 'int', unit: '个', label: '最新库存', highlight: 'active' },
            ],
            calculator: '6 - 2 = 4 → 写回 stock',
            consoleLines: [],
          },
          {
            line: 3,
            caption: '第二位顾客再买 1 个：从最新值 4 减 1 得 3',
            detail: '因为上一步已经更新了 stock，这一步读到的旧值是 4，算完后箭头再转向 3。',
            bunsOnTray: 3,
            vars: [{ name: 'stock', targetId: 'v3', badge: '库存簿', highlight: 'updated' }],
            values: [
              { id: 'v4', value: '4', pyType: 'int', unit: '个', label: '上一轮值', highlight: 'dim' },
              { id: 'v3', value: '3', pyType: 'int', unit: '个', label: '最新库存', highlight: 'active' },
            ],
            calculator: '4 - 1 = 3 → 写回 stock',
            consoleLines: [],
          },
          {
            line: 4,
            caption: '打印 stock：输出 3，账本和盘子完全对齐！',
            detail: '牢记三步口诀：先读旧值，再计算，最后写回原名字。',
            bunsOnTray: 3,
            vars: [{ name: 'stock', targetId: 'v3', badge: '库存簿', highlight: 'read' }],
            values: [{ id: 'v3', value: '3', pyType: 'int', unit: '个', label: '最新库存', highlight: 'computed' }],
            consoleLines: ['3'],
          },
        ],
      },
    ],
    quiz: {
      prompt: '动手前先猜一猜：执行完 stock = 6 和 stock = stock - 2 之后，下一行 stock = stock - 1 是从 6 还是从 4 开始减？',
      options: [
        {
          id: 'a',
          label: '从 6 开始减，最终得到 5',
          isCorrect: false,
          feedback: '第二行已经完成了重新赋值，stock 不再指向 6，而是指向了 4。',
        },
        {
          id: 'b',
          label: '从 4 开始减，最终库存更新为 3',
          isCorrect: true,
          feedback: '没错！第一笔交易已经把 stock 改指向 4，第二笔顺着名字取到的就是 4，减 1 得 3。',
        },
      ],
    },
  },

  4: {
    episodeId: 4,
    mode: 'memory-pointer',
    scenarios: [
      {
        id: 'eval-timing',
        label: '核心实验 · 降价不改旧小票',
        tag: 'normal',
        code: `price = 10
count = 6
total = price * count
price = 8
print(total)
print(price * count)`,
        steps: [
          {
            line: 1,
            caption: '昨天单价：price 指向 10',
            detail: '昨天菠萝包 10 元一个。',
            bunsOnTray: 6,
            vars: [{ name: 'price', targetId: 'v10', badge: '价签', highlight: 'new' }],
            values: [{ id: 'v10', value: '10', pyType: 'int', unit: '元', highlight: 'active' }],
            consoleLines: [],
          },
          {
            line: 2,
            caption: '购买数量：count 指向 6',
            detail: '小林买了 6 个菠萝包。',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v10', badge: '价签' },
              { name: 'count', targetId: 'v6', badge: '数量', highlight: 'new' },
            ],
            values: [
              { id: 'v10', value: '10', pyType: 'int', unit: '元' },
              { id: 'v6', value: '6', pyType: 'int', unit: '个', highlight: 'active' },
            ],
            consoleLines: [],
          },
          {
            line: 3,
            caption: '立刻求值！10 * 6 = 60 印到小票 total 上',
            detail: '算式在执行这一刻立即读出 10 和 6，把算出的 60 交给 total，而不是存下一条活公式！',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v10', badge: '价签', highlight: 'read' },
              { name: 'count', targetId: 'v6', badge: '数量', highlight: 'read' },
              { name: 'total', targetId: 'v60', badge: '昨天小票', highlight: 'new' },
            ],
            values: [
              { id: 'v10', value: '10', pyType: 'int', unit: '元' },
              { id: 'v6', value: '6', pyType: 'int', unit: '个' },
              { id: 'v60', value: '60', pyType: 'int', unit: '元', label: '已落盘快照', highlight: 'computed' },
            ],
            receipt: { label: '昨日实收小票 (total)', value: '60 元', note: '已打印固定' },
            consoleLines: [],
          },
          {
            line: 4,
            caption: '今天降价：只把 price 指向 8，total 纹丝不动！',
            detail: '换新价签只会改变 price 的箭头，total 依然稳稳指着 60。',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v8', badge: '新价签', highlight: 'updated' },
              { name: 'count', targetId: 'v6', badge: '数量' },
              { name: 'total', targetId: 'v60', badge: '昨天小票' },
            ],
            values: [
              { id: 'v8', value: '8', pyType: 'int', unit: '元', label: '今日新价', highlight: 'active' },
              { id: 'v6', value: '6', pyType: 'int', unit: '个' },
              { id: 'v60', value: '60', pyType: 'int', unit: '元', label: '昨天实收不变' },
            ],
            receipt: { label: '昨日实收小票 (total)', value: '60 元', note: '不受降价影响' },
            consoleLines: [],
          },
          {
            line: 5,
            caption: '打印 total：依然是昨天的 60 元',
            detail: '历史成交金额稳稳保住了！',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v8', badge: '新价签' },
              { name: 'count', targetId: 'v6', badge: '数量' },
              { name: 'total', targetId: 'v60', badge: '昨天小票', highlight: 'read' },
            ],
            values: [
              { id: 'v8', value: '8', pyType: 'int', unit: '元' },
              { id: 'v6', value: '6', pyType: 'int', unit: '个' },
              { id: 'v60', value: '60', pyType: 'int', unit: '元', highlight: 'computed' },
            ],
            receipt: { label: '昨日实收小票 (total)', value: '60 元' },
            consoleLines: ['60'],
          },
          {
            line: 6,
            caption: '重新计算 price * count：读到 8 和 6，输出 48 元',
            detail: '想按新价报价，就重新执行一次乘法算式，并用不同名字分开保存（paid_total vs new_quote）。',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v8', badge: '新价签', highlight: 'read' },
              { name: 'count', targetId: 'v6', badge: '数量', highlight: 'read' },
              { name: 'total', targetId: 'v60', badge: '昨天小票' },
            ],
            values: [
              { id: 'v8', value: '8', pyType: 'int', unit: '元', highlight: 'computed' },
              { id: 'v6', value: '6', pyType: 'int', unit: '个', highlight: 'computed' },
              { id: 'v60', value: '60', pyType: 'int', unit: '元' },
            ],
            calculator: '新报价：8 * 6 = 48 元',
            receipt: { label: '昨日实收小票 (total)', value: '60 元' },
            consoleLines: ['60', '48'],
          },
        ],
      },
      {
        id: 'separate-names',
        label: '规范写法 · 分开起名存两笔账',
        tag: 'fix',
        code: `price = 10
count = 6
paid_total = price * count
price = 8
new_quote = price * count
print(paid_total)
print(new_quote)`,
        steps: [
          {
            line: 3,
            caption: 'paid_total 专门保存昨天的 60 元',
            detail: '历史实收用 paid_total 锁定下来。',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v10' },
              { name: 'count', targetId: 'v6' },
              { name: 'paid_total', targetId: 'v60', badge: '实收', highlight: 'new' },
            ],
            values: [
              { id: 'v10', value: '10', pyType: 'int', unit: '元' },
              { id: 'v6', value: '6', pyType: 'int', unit: '个' },
              { id: 'v60', value: '60', pyType: 'int', unit: '元', highlight: 'active' },
            ],
            consoleLines: [],
          },
          {
            line: 5,
            caption: '降价后另起新名 new_quote 保存 48 元',
            detail: '两张标签各司其职，谁也不会顶掉谁！',
            bunsOnTray: 6,
            vars: [
              { name: 'price', targetId: 'v8', highlight: 'updated' },
              { name: 'paid_total', targetId: 'v60', badge: '实收' },
              { name: 'new_quote', targetId: 'v48', badge: '新报价', highlight: 'new' },
            ],
            values: [
              { id: 'v8', value: '8', pyType: 'int', unit: '元' },
              { id: 'v60', value: '60', pyType: 'int', unit: '元' },
              { id: 'v48', value: '48', pyType: 'int', unit: '元', highlight: 'active' },
            ],
            consoleLines: [],
          },
          {
            line: 7,
            caption: '两笔账清晰输出：60 和 48',
            detail: '历史记录与最新规则分开命名，程序一眼可读。',
            bunsOnTray: 6,
            vars: [
              { name: 'paid_total', targetId: 'v60', badge: '实收', highlight: 'read' },
              { name: 'new_quote', targetId: 'v48', badge: '新报价', highlight: 'read' },
            ],
            values: [
              { id: 'v60', value: '60', pyType: 'int', unit: '元', highlight: 'computed' },
              { id: 'v48', value: '48', pyType: 'int', unit: '元', highlight: 'computed' },
            ],
            consoleLines: ['60', '48'],
          },
        ],
      },
    ],
    quiz: {
      prompt: '动手前先猜一猜：如果同事把今天的新报价也重新赋给同一个名字 total，以后再读 total 还能找到昨天 60 元的实收吗？',
      options: [
        {
          id: 'a',
          label: '可以，Python 会自动记住旧历史',
          isCorrect: false,
          feedback: '变量名一次只能指向一个值，同名重新赋值会覆盖原来的指向。',
        },
        {
          id: 'b',
          label: '不能，total 会改指向 48，必须分开起名（如 paid_total 和 new_quote）',
          isCorrect: true,
          feedback: '精准！历史快照和最新报价要分开起名，才不会改一次新规则冲乱旧账。',
        },
      ],
    },
  },

  5: {
    episodeId: 5,
    mode: 'counterexample-lab',
    quiz: {
      prompt: '动手前先猜一猜：重置柜台（6 个菠萝包、每个 10 元），如果一次性把 6 个全部卖完，两份程序（甲写反初值 vs 乙正确）分别输出多少？',
      options: [
        {
          id: 'a',
          label: '甲输出 0，乙输出 0',
          isCorrect: false,
          feedback: '甲以为库存有 10 个，卖掉 6 个还剩 4 个，乘以它记错的单价 6 元，会荒谬地算出 24 元！',
        },
        {
          id: 'b',
          label: '甲荒谬地算出 24 元，乙正确算出 0 元',
          isCorrect: true,
          feedback: '漂亮！让“卖掉数量”单独变化，立刻把写反含义的假正确程序逼出原形。',
        },
      ],
    },
  },
};
