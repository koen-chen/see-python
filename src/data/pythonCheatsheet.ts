export type CheatsheetBlock =
  | { kind: 'code'; code: string; caption?: string }
  | { kind: 'note'; text: string }
  | { kind: 'table'; headers: string[]; rows: string[][] };

export interface CheatsheetSection {
  id: string;
  title: string;
  enTag: string;
  summary: string;
  blocks: CheatsheetBlock[];
}

export interface CheatsheetCategory {
  id: string;
  name: string;
  sections: CheatsheetSection[];
}

export const PYTHON_CHEATSHEET_CATEGORIES: CheatsheetCategory[] = [
  {
    id: 'collections',
    name: '1. 容器与迭代',
    sections: [
      {
        id: 'list',
        title: '列表',
        enTag: 'list',
        summary: '有序、可增删改的通用序列，按 0 开始的下标访问，负下标从末尾倒数。',
        blocks: [
          {
            kind: 'code',
            caption: '创建、索引与切片',
            code: `items = ["面包", "牛奶", "咖啡", "苹果"]
first = items[0]          # "面包"（第 1 个）
last = items[-1]          # "苹果"（倒数第 1 个）
sub = items[1:3]          # ["牛奶", "咖啡"]（含头不含尾）
rev = items[::-1]         # 反转得到新列表，不改原列表`,
          },
          {
            kind: 'code',
            caption: '常用增删改查与排序',
            code: `items.append("蛋糕")       # 末尾追加 1 项
items.extend(["茶", "汁"]) # 末尾批量追加多个元素
items.insert(1, "黄油")    # 在下标 1 插入，后面元素顺移
popped = items.pop()       # 弹出末尾元素（传下标可删指定位置）
items.remove("牛奶")       # 删除首次出现的匹配项（不存在会报错）

nums = [5, 2, 9, 1]
nums.sort(reverse=True)          # 原地降序排序（返回 None）
new_nums = sorted(nums)          # 返回排好序的新列表，原列表不变
total, top = sum(nums), max(nums)# 求和与最大值（还有 min / len）`,
          },
          {
            kind: 'note',
            text: '排序自定义规则用 key=lambda x: ...；想同时保留原顺序优先用 sorted() 而不是 .sort()。',
          },
        ],
      },
      {
        id: 'dict',
        title: '字典与计数器',
        enTag: 'dict / Counter / defaultdict',
        summary: '按“键 → 值”快速查找（O(1)），Python 3.7+ 保持插入顺序。',
        blocks: [
          {
            kind: 'code',
            caption: '安全取值、遍历与合并',
            code: `prices = {"拿铁": 18, "美式": 14}
prices["摩卡"] = 20                     # 新增或修改键值

p = prices.get("绿茶", 0)               # 键不存在时返回默认值 0，不报错
prices.setdefault("红茶", 12)           # 仅当键不存在时写入默认值

for name, price in prices.items():      # 同时遍历键和值（还有 .keys() / .values()）
    print(f"{name}: {price}元")

merged = prices | {"可可": 16}          # 3.9+ 合并生成新字典（右侧覆盖左侧）
removed = prices.pop("美式", None)      # 删除并取出值，缺省不报错`,
          },
          {
            kind: 'code',
            caption: '词频统计 Counter 与自动默认值 defaultdict',
            code: `from collections import Counter, defaultdict

cnt = Counter(["晴", "雨", "晴", "阴", "晴"])
cnt.most_common(2)           # [("晴", 3), ("雨", 1)]

groups = defaultdict(list)   # 缺省自动创建空列表，省去手写 if 判断
groups["早班"].append("01路")`,
          },
        ],
      },
      {
        id: 'set',
        title: '集合',
        enTag: 'set',
        summary: '天然去重、无顺序、成员判断极快，适合交集 / 并集 / 差集运算。',
        blocks: [
          {
            kind: 'code',
            caption: '去重与集合运算',
            code: `a = {"数学", "编程", "物理"}
b = {"编程", "英语", "物理"}
empty = set()              # 注意：空集合必须写 set()，{} 是空字典！

a.add("化学")              # 添加 1 项；a.discard("历史") 删除且不报错
both = a & b               # 交集：两科都选
all_sub = a | b            # 并集：合并去重
only_a = a - b             # 差集：只在 a 不在 b
xor_sub = a ^ b            # 对称差：仅在其中一方出现
{"编程"} <= a              # 判断子集（True）`,
          },
        ],
      },
      {
        id: 'tuple',
        title: '元组与命名元组',
        enTag: 'tuple / namedtuple',
        summary: '不可变序列，适合存放坐标、RGB 颜色、函数多返回值，也可作字典的键。',
        blocks: [
          {
            kind: 'code',
            caption: '创建、拆包与命名元组',
            code: `point = (3, 5)
single = (42,)             # 单元素元组必须带逗号！
x, y = point               # 拆包赋值；交换变量直接 a, b = b, a

from collections import namedtuple
Seat = namedtuple("Seat", ["row", "col"])
s = Seat(row=2, col=6)     # 可用 s.row 访问，比下标更清晰`,
          },
        ],
      },
      {
        id: 'iter',
        title: '范围、配对与生成器',
        enTag: 'range / enumerate / zip / yield',
        summary: '告别手动维护下标变量 i += 1，写出地道又省内存的循环。',
        blocks: [
          {
            kind: 'code',
            caption: 'range、enumerate 与 zip',
            code: `range(5)                   # 0, 1, 2, 3, 4（含头不含尾）
range(10, 0, -2)           # 10, 8, 6, 4, 2（倒序步长）

for idx, name in enumerate(["A站", "B站"], start=1):
    print(idx, name)       # 带序号遍历：1 A站 / 2 B站

for city, temp in zip(["北京", "上海"], [22, 26]):
    print(city, temp)      # 并行配对遍历（按较短列表截断）`,
          },
          {
            kind: 'code',
            caption: '惰性生成器（大数据省内存）',
            code: `def countdown(n):
    while n > 0:
        yield n            # 每次按需吐出一个值并暂停
        n -= 1

gen = (x * x for x in range(1000))  # 生成器表达式，不占整块内存
first_val = next(gen, None)         # 取下一个元素，耗尽返回 None`,
          },
        ],
      },
    ],
  },
  {
    id: 'types',
    name: '2. 数据类型与文本',
    sections: [
      {
        id: 'type-conv',
        title: '类型判断与转换',
        enTag: 'type / isinstance / 真值表',
        summary: 'Python 是强类型动态语言：变量本身不绑死类型，但不同类型不会乱拼（如 "1" + 2 会报错）。',
        blocks: [
          {
            kind: 'code',
            caption: '类型检查与安全转换',
            code: `isinstance(42, int)          # True（推荐，兼容继承关系）
isinstance(3.14, (int, float)) # 可一次判断多个类型
int("123"), float("3.5"), str(99), bool("")  # (123, 3.5, "99", False)`,
          },
          {
            kind: 'table',
            headers: ['在 if 中被当成 False 的“空值”', '常见真值（True）'],
            rows: [
              ['False、None、0、0.0', '任何非零数字（含负数）'],
              ['""（空串）、[]、{}、set()、()', '任何非空字符串/非空容器'],
            ],
          },
        ],
      },
      {
        id: 'string',
        title: '字符串处理',
        enTag: 'str',
        summary: '字符串不可原地修改，所有方法都会返回处理后的新字符串。',
        blocks: [
          {
            kind: 'code',
            caption: '清洗、切分、拼接与查找',
            code: `s = "  Hello, Python 3!  "
s.strip()                  # 去两端空白（lstrip / rstrip 去单侧）
s.lower(), s.upper()       # 转小写 / 转大写
s.replace("Python", "世界") # 替换子串

cols = "苹果,香蕉,梨".split(",")   # 按逗号拆成列表
line = " - ".join(cols)            # 用分隔符把字符串列表拼回去

"hello.py".startswith("hello")     # 判断前缀（还有 .endswith(".py")）
"12345".isdigit()                  # 是否全为数字字符`,
          },
        ],
      },
      {
        id: 'format',
        title: 'f-string 格式化',
        enTag: 'f"{val:spec}"',
        summary: 'Python 3.6+ 首选格式化方式，冒号后可精确控制小数位、对齐、补零与千分位。',
        blocks: [
          {
            kind: 'code',
            caption: '常用格式速查',
            code: `price, rate, big, num = 12.5, 0.856, 1250000, 7
f"{price:.2f}"         # "12.50"（保留 2 位小数）
f"{rate:.1%}"          # "85.6%"（百分比）
f"{big:,}"             # "1,250,000"（千分位逗号）
f"{num:03d}"           # "007"（不足 3 位左补零）
f"{'标题':^10}"        # "    标题    "（宽度 10 居中，< 左对齐，> 右对齐）
f"{price=}"            # "price=12.5"（3.8+ 调试神器，连变量名一起打）`,
          },
        ],
      },
      {
        id: 'numbers',
        title: '数字、运算与随机',
        enTag: 'int / float / math / random',
        summary: '区分普通除 / 与整除 //，涉及金额精确计算请使用 Decimal。',
        blocks: [
          {
            kind: 'code',
            caption: '算术运算与常用数学库',
            code: `7 / 2      # 3.5（总是浮点）
7 // 2     # 3（向下取整除）
7 % 2      # 1（取余，常用于判奇偶 n % 2 == 0）
2 ** 10    # 1024（幂运算）
round(3.14159, 2)  # 3.14

import math, random
math.sqrt(16), math.ceil(2.1), math.floor(2.9)  # 4.0, 3, 2
random.randint(1, 6)           # 含两端的随机整数（1~6）
random.choice(["红", "蓝"])     # 随机抽 1 个；random.sample(lst, 2) 无放回抽 2 个`,
          },
          {
            kind: 'note',
            text: '浮点精度坑：0.1 + 0.2 == 0.30000000000000004，比较小数用 math.isclose(a, b)，金融金额用 decimal.Decimal("0.1")。',
          },
        ],
      },
      {
        id: 'regex',
        title: '正则表达式',
        enTag: 're',
        summary: '从杂乱文本中按形状提取手机号、日期、单号或批量清洗字符，写模式串始终加 r"" 原始字符串。',
        blocks: [
          {
            kind: 'code',
            caption: '提取、查找与替换',
            code: `import re
text = "订单 SF20260518，电话 13812345678，日期 2026-05-19"

m = re.search(r"1[3-9]\d{9}", text)   # 找第一处匹配
phone = m.group() if m else ""        # "13812345678"

dates = re.findall(r"\d{4}-\d{2}-\d{2}", text)  # 找全部匹配 -> 列表
clean = re.sub(r"\d{4}$", "****", phone)        # 正则替换脱敏`,
          },
          {
            kind: 'table',
            headers: ['元字符', '含义', '量词', '含义'],
            rows: [
              ['\\d / \\w / \\s', '数字 / 字母数字下划线 / 空白', '* / + / ?', '0+ 次 / 1+ 次 / 0或1次'],
              ['. / ^ / $', '任意字符(除换行) / 开头 / 结尾', '{n} / {n,m}', '恰好 n 次 / n 到 m 次'],
              ['(...) / [abc]', '捕获分组 / 字符集合', '*? / +?', '非贪婪（尽量少匹配）'],
            ],
          },
        ],
      },
      {
        id: 'datetime',
        title: '日期与时间',
        enTag: 'datetime',
        summary: '处理当前时间、时间差加减、字符串解析与格式化输出。',
        blocks: [
          {
            kind: 'code',
            caption: '获取、格式化、解析与加减',
            code: `from datetime import datetime, timedelta

now = datetime.now()
text = now.strftime("%Y-%m-%d %H:%M:%S")          # 时间 -> 字符串
dt = datetime.strptime("2026-06-01", "%Y-%m-%d")  # 字符串 -> 时间

next_week = now + timedelta(days=7, hours=2)      # 时间加减
days_left = (dt - now).days                       # 计算相差天数`,
          },
        ],
      },
    ],
  },
  {
    id: 'syntax',
    name: '3. 语法、函数与类',
    sections: [
      {
        id: 'inline',
        title: '推导式、三元与匿名函数',
        enTag: 'comprehension / lambda',
        summary: '用一行清晰表达“遍历 + 筛选 + 变换”，逻辑超过两层时请拆回普通 for 循环保证可读性。',
        blocks: [
          {
            kind: 'code',
            caption: '三大推导式、三元表达式与 lambda',
            code: `nums = [1, 2, 3, 4, 5, 6]
evens_sq = [x * x for x in nums if x % 2 == 0]        # 列表推导式
price_map = {k: v * 0.9 for k, v in {"A": 10}.items()}# 字典推导式
domains = {e.split("@")[1] for e in ["a@x.com"]}      # 集合推导式

tag = "成年" if 20 >= 18 else "未成年"                # 三元表达式

# lambda 常配合 sorted / min / max 的 key 使用
orders = [("咖啡", 18), ("吐司", 12), ("蛋糕", 28)]
orders.sort(key=lambda item: item[1])                 # 按价格升序`,
          },
        ],
      },
      {
        id: 'function',
        title: '函数、参数与解包',
        enTag: 'def / *args / **kwargs',
        summary: '用 return 交还结果（不写 return 默认返回 None）；默认参数绝不要使用可变对象（如 [] 或 {}）。',
        blocks: [
          {
            kind: 'code',
            caption: '参数类型、星号解包与安全默认参数',
            code: `def calc_fare(km, base=3, discount=1.0):
    return round((base + km * 1.5) * discount, 2)

calc_fare(5, discount=0.8)   # 关键字参数更清晰

def add_item(item, box=None):# ✅ 避免默认参数 [] 在多次调用间共享
    if box is None:
        box = []
    box.append(item)
    return box

def log_all(*args, **kwargs):# 接收任意位置参数(元组)与关键字参数(字典)
    print(args, kwargs)

first, *middle, last = [10, 20, 30, 40]  # 星号解包 -> middle=[20, 30]`,
          },
        ],
      },
      {
        id: 'decorator',
        title: '闭包与装饰器',
        enTag: 'closure / @decorator',
        summary: '装饰器本质是“接收函数、返回增强后新函数”的高阶函数，常用于计时、缓存与权限检查。',
        blocks: [
          {
            kind: 'code',
            caption: '标准装饰器模板与内置缓存',
            code: `from functools import wraps, lru_cache
import time

def timer(fn):
    @wraps(fn)               # 保留原函数名与文档说明
    def wrapper(*args, **kwargs):
        t0 = time.perf_counter()
        res = fn(*args, **kwargs)
        print(f"{fn.__name__} 耗时 {(time.perf_counter()-t0)*1000:.1f}ms")
        return res
    return wrapper

@lru_cache(maxsize=128)      # 内置记忆化缓存，秒提速递归/重复计算
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)`,
          },
        ],
      },
      {
        id: 'class',
        title: '类、继承与数据类',
        enTag: 'class / @dataclass',
        summary: '把数据和操作数据的方法打包在一起；纯数据结构优先用 @dataclass 省去手写 __init__ 和 __repr__。',
        blocks: [
          {
            kind: 'code',
            caption: '经典类、属性封装与 dataclass',
            code: `class Bike:
    def __init__(self, bid, battery=100):
        self.bid = bid
        self._battery = battery      # 单下划线约定为内部属性

    @property                        # 像读属性一样调用方法
    def is_ready(self):
        return self._battery >= 20

    def __repr__(self):              # 友好打印对象信息
        return f"Bike({self.bid}, {self._battery}%)"

from dataclasses import dataclass

@dataclass
class Parcel:                        # 自动生成 __init__、__repr__、== 比较
    code: str
    weight: float
    urgent: bool = False`,
          },
        ],
      },
      {
        id: 'exceptions',
        title: '异常处理与上下文',
        enTag: 'try / except / raise / match',
        summary: '只捕获具体异常，别用裸 except 吞掉所有 Bug；finally 无论是否报错都会执行清理。',
        blocks: [
          {
            kind: 'code',
            caption: '完整异常捕获结构与 match 模式匹配',
            code: `try:
    n = int(user_text)
    ratio = 100 / n
except ValueError:
    print("请输入合法数字")
except ZeroDivisionError:
    print("除数不能为 0")
else:
    print("一切正常，结果:", ratio)   # 仅无异常时执行
finally:
    print("收尾清理")                 # 无论成败都执行

# Python 3.10+ 结构化模式匹配
match status_code:
    case 200:
        msg = "成功"
    case 404 | 410:
        msg = "资源不存在"
    case code if code >= 500:
        msg = "服务端开小差"
    case _:
        msg = "其他状态"`,
          },
        ],
      },
    ],
  },
  {
    id: 'system',
    name: '4. 文件与系统',
    sections: [
      {
        id: 'files',
        title: '文件读写',
        enTag: 'with open(...)',
        summary: '始终使用 with 语句打开文件（自动关闭不泄漏），并显式指定 encoding="utf-8" 防止中文乱码。',
        blocks: [
          {
            kind: 'code',
            caption: '读取、覆盖写入与追加写入',
            code: `# 读取全文或逐行流式读取（大文件推荐逐行）
with open("notes.txt", "r", encoding="utf-8") as f:
    content = f.read()

with open("notes.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())

# "w" 覆盖写入，"a" 末尾追加写入
with open("log.txt", "a", encoding="utf-8") as f:
    f.write("今日借阅记录 +1\n")`,
          },
        ],
      },
      {
        id: 'pathlib',
        title: '现代路径操作',
        enTag: 'pathlib.Path',
        summary: '替代老旧的 os.path 字符串拼接，用 / 运算符跨平台（Mac/Windows/Linux）优雅拼接路径。',
        blocks: [
          {
            kind: 'code',
            caption: '路径拼接、拆解与目录遍历',
            code: `from pathlib import Path

base = Path("data")
file_path = base / "2026" / "report.csv"   # 自动适配斜杠
file_path.parent.mkdir(parents=True, exist_ok=True)  # 递归建目录

file_path.name      # "report.csv"
file_path.stem      # "report"（不含后缀）
file_path.suffix    # ".csv"
file_path.exists()  # 是否存在

# 快捷读写文本 & 按通配符找文件
file_path.write_text("hello", encoding="utf-8")
txt = file_path.read_text(encoding="utf-8")
py_files = list(Path(".").rglob("*.py"))   # 递归查找全部 .py`,
          },
        ],
      },
      {
        id: 'cli-subproc',
        title: '命令行参数与子进程',
        enTag: 'argparse / subprocess / __main__',
        summary: '写脚本工具时保护入口代码，并用 subprocess 安全调用外部命令。',
        blocks: [
          {
            kind: 'code',
            caption: '入口保护、参数解析与执行外部命令',
            code: `import sys, subprocess

if __name__ == "__main__":      # 被其他文件 import 时不自动执行
    args = sys.argv[1:]         # 命令行参数列表

# 推荐以列表传参，避免 shell 注入风险
res = subprocess.run(
    ["python3", "--version"],
    capture_output=True, text=True, check=True
)
print(res.stdout.strip())`,
          },
        ],
      },
    ],
  },
  {
    id: 'data',
    name: '5. 数据格式与并发',
    sections: [
      {
        id: 'json-csv',
        title: 'JSON 与 CSV 读写',
        enTag: 'json / csv',
        summary: 'API 通信和配置存储首选 JSON，表格数据交换首选 CSV；写中文 JSON 记得加 ensure_ascii=False。',
        blocks: [
          {
            kind: 'code',
            caption: 'JSON 序列化与反序列化',
            code: `import json

data = {"站点": "科技大厦", "可用单车": 8}
s = json.dumps(data, ensure_ascii=False, indent=2)  # 对象 -> JSON 文本
obj = json.loads(s)                                 # JSON 文本 -> 字典

with open("state.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)`,
          },
          {
            kind: 'code',
            caption: 'CSV 按表头字典读写（DictReader / DictWriter）',
            code: `import csv

with open("weather.csv", "r", encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))     # 每行自动变成 {"日期": ..., "温度": ...}

with open("out.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["站名", "人数"])
    writer.writeheader()
    writer.writerow({"站名": "城轨站", "人数": 120})`,
          },
        ],
      },
      {
        id: 'bytes-deque',
        title: '字节编码与双端队列',
        enTag: 'bytes / collections.deque',
        summary: '网络传输和二进制文件使用 bytes；高频队列进出用 deque（两端 O(1)），比 list.pop(0) 快得多。',
        blocks: [
          {
            kind: 'code',
            caption: 'UTF-8 编解码与 deque 队列',
            code: `raw = "看见Python".encode("utf-8")   # str -> bytes
txt = raw.decode("utf-8")            # bytes -> str

from collections import deque
q = deque(["乘客1", "乘客2"], maxlen=5) # maxlen 可自动当滑动窗口
q.append("乘客3")       # 右侧入队
head = q.popleft()      # 左侧 O(1) 出队`,
          },
        ],
      },
      {
        id: 'logging-async',
        title: '日志与异步基础',
        enTag: 'logging / asyncio',
        summary: '正式项目用 logging 替代随手 print；大量网络 IO 并发等待时用 asyncio 协程。',
        blocks: [
          {
            kind: 'code',
            caption: '简洁日志配置与并发抓取骨架',
            code: `import logging, asyncio

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)
logging.info("服务启动成功")

async def fetch(name):
    await asyncio.sleep(0.5)         # 模拟异步等待 IO，不阻塞其他任务
    return f"{name} 完成"

async def main():
    results = await asyncio.gather(fetch("天气"), fetch("路况"))
    print(results)
# asyncio.run(main())`,
          },
        ],
      },
    ],
  },
  {
    id: 'ecosystem',
    name: '6. 常用库与排错',
    sections: [
      {
        id: 'http-data',
        title: 'HTTP、Pandas 与 NumPy 速查',
        enTag: 'requests / pandas / numpy',
        summary: 'Python 最常用的三大实战扩展库高频一行命令，安装命令均为 pip install <包名>。',
        blocks: [
          {
            kind: 'code',
            caption: 'requests 调接口（务必加 timeout！）',
            code: `import requests

resp = requests.get(
    "https://api.example.com/weather",
    params={"city": "Shanghai"},
    timeout=5                        # 防止网络卡死
)
resp.raise_for_status()              # 非 2xx 状态码主动抛异常
payload = resp.json()                # 直接解析 JSON 响应`,
          },
          {
            kind: 'code',
            caption: 'Pandas 表格分析 & NumPy 向量计算',
            code: `import pandas as pd
import numpy as np

df = pd.read_csv("sales.csv")
df.head(5)                           # 看前 5 行；df.info() 看列类型与缺失
top = df[df["金额"] > 100].sort_values("金额", ascending=False)
by_shop = df.groupby("门店")["金额"].agg(["count", "mean", "sum"])

arr = np.array([10, 20, 30, 40])
arr * 1.1                            # 向量化广播运算，无需写 for 循环
arr.mean(), arr.std(), arr[arr > 15] # 均值、标准差与布尔掩码筛选`,
          },
        ],
      },
      {
        id: 'errors-quick',
        title: '常见报错 1 秒定位',
        enTag: 'Troubleshooting',
        summary: '遇到红字先看最后一行错误类型与行号，90% 的新手问题都在下面这 8 种里。',
        blocks: [
          {
            kind: 'table',
            headers: ['报错类型', '常见原因', '快速排查方法'],
            rows: [
              ['SyntaxError', '少冒号、括号/引号未成对、用了中文标点', '检查报错行以及它的上一行末尾'],
              ['IndentationError', '缩进空格不对齐或混用了 Tab 和空格', '统一用 4 个空格，检查 if/for/def 下一行'],
              ['NameError', '变量名拼错、大小写不对或未先赋值', '核对拼写，确认变量已在使用前定义'],
              ['TypeError', '不同类型硬算（如 "价格" + 10）或函数少传参数', '用 f-string 拼接或先 int()/str() 转换'],
              ['ValueError', '类型对但值不合法（如 int("abc")）', '打印原值确认内容，必要时加 try/except'],
              ['IndexError', '列表下标越界（长度 n 最大下标是 n-1）', '检查 len()，优先直接 for x in lst 遍历'],
              ['KeyError', '访问了字典里不存在的键', '改用 d.get(key, 默认值) 或先 if key in d'],
              ['ZeroDivisionError', '除数为 0', '除法前先判断分母 != 0'],
            ],
          },
        ],
      },
    ],
  },
];

export const CHEATSHEET_TOTAL_SECTIONS = PYTHON_CHEATSHEET_CATEGORIES.reduce(
  (sum, c) => sum + c.sections.length,
  0
);
