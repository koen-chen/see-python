import type { PauseQuiz } from '../../types';

export const QUIZZES_PART2: Record<number, PauseQuiz> = {
  // =========================================================================
  // 第十一章：模块、datetime、虚拟环境与 pip（Ep 51–55）
  // =========================================================================
  51: {
    prompt:
      '小李在当前目录新建了一个名为 `random.py` 的脚本，里面只写了两行：\n`import random`\n`print(random.randint(1, 6))`\n运行这个脚本会发生什么？',
    options: [
      {
        id: 'a',
        label: '报 `AttributeError`，因为当前目录的 `random.py` 遮蔽了标准库，触发了循环导入',
        isCorrect: true,
        feedback:
          '✅ 准确！Python 优先在当前脚本目录查找模块，与标准库同名的自定义文件会遮蔽标准库并引发循环导入。',
      },
      {
        id: 'b',
        label: '正常打印 1 到 6 的随机整数，因为标准库优先级高于当前目录',
        isCorrect: false,
        feedback:
          '❌ 顺序记反了！`sys.path[0]` 是当前脚本所在目录，Python 会先导入你自己的 `random.py`，根本轮不到标准库。',
      },
      {
        id: 'c',
        label: '报 `SyntaxError`，因为 `random` 是 Python 保留关键字，不能当文件名',
        isCorrect: false,
        feedback:
          '❌ `random` 是标准库模块名而非关键字，语法上允许建这个文件，但在运行时执行 `import random` 会因为自导入报 `AttributeError`。',
      },
    ],
  },

  52: {
    prompt:
      '`fares.py` 里顶层写着 `print("欢迎购票")`，底部写着：\n`if __name__ == "__main__":`\n`    print("自测完成")`\n当另一个文件 `desk.py` 执行 `import fares` 时，终端会输出什么？',
    options: [
      {
        id: 'a',
        label: '两行都会输出，因为 `import` 会执行整个文件包括 `__main__` 块',
        isCorrect: false,
        feedback:
          '❌ 被导入时 `fares.py` 的 `__name__` 是 `"fares"` 而非 `"__main__"`，所以 `if` 守卫里的 `"自测完成"` 会被跳过。',
      },
      {
        id: 'b',
        label: '什么都不会输出，因为 `import` 只读取函数定义，不会运行顶层语句',
        isCorrect: false,
        feedback:
          '❌ 常见误区！`import` 会从头到尾执行模块所有顶层语句，裸写的 `print("欢迎购票")` 会产生导入副作用并立刻打印。',
      },
      {
        id: 'c',
        label: '只输出 `"欢迎购票"`，`"自测完成"` 不会输出（此时 `fares.__name__` 为 `"fares"`）',
        isCorrect: true,
        feedback:
          '✅ 精准！把自测与入口逻辑放进 `if __name__ == "__main__":`，才能做到直接运行可执行、被导入时无副作用。',
      },
    ],
  },

  53: {
    prompt:
      '运行下面代码计算跨天时间间隔的分钟数，终端实际会输出多少？\n`from datetime import timedelta`\n`delta = timedelta(days=1, minutes=15)`\n`print(delta.seconds // 60)`',
    options: [
      {
        id: 'a',
        label: '输出 `1455`（1 天 1440 分钟 + 15 分钟）',
        isCorrect: false,
        feedback:
          '❌ 掉进 `.seconds` 经典坑了！`delta.seconds` 只包含扣除整天后的余数秒（900），把整整 1 天给丢掉了。',
      },
      {
        id: 'b',
        label: '输出 `15`，因为 `.seconds` 会忽略整天部分，换算总时长必须用 `delta.total_seconds()`',
        isCorrect: true,
        feedback:
          '✅ 漂亮！`timedelta.seconds` 范围仅在 `0~86399`，计算包含天数的完整时长务必调用 `.total_seconds()`。',
      },
      {
        id: 'c',
        label: '输出 `900`，因为 `// 60` 对 `timedelta` 属性无效',
        isCorrect: false,
        feedback:
          '❌ `delta.seconds` 是普通整数 `900`，执行 `900 // 60` 会正常整除得到 `15`，真正的问题是它漏算了 `days=1`。',
      },
    ],
  },

  54: {
    prompt:
      '你在终端激活 `.venv` 并成功执行了 `pip install requests`，但点编辑器“运行”按钮却报 `ModuleNotFoundError: No module named \'requests\'`，打印 `sys.executable` 显示 `/usr/bin/python3`。最根本的原因是什么？',
    options: [
      {
        id: 'a',
        label: '装包和运行用的不是同一个解释器，需要把编辑器切换为项目 `.venv` 里的 Python',
        isCorrect: true,
        feedback:
          '✅ 一针见血！遇到“装了却导不进来”，先查 `sys.executable`，确保安装和运行指向同一个虚拟环境解释器。',
      },
      {
        id: 'b',
        label: '`requests` 安装损坏，需要把同事电脑上的 `.venv` 文件夹直接压缩复制过来',
        isCorrect: false,
        feedback:
          '❌ `.venv` 绑定了本机系统路径与二进制环境，绝不能跨机器直接复制；这里只是编辑器仍指向全局 Python。',
      },
      {
        id: 'c',
        label: '在虚拟环境里安装的包只能在交互式终端使用，无法在 `.py` 脚本中 `import`',
        isCorrect: false,
        feedback:
          '❌ 虚拟环境正是为运行 `.py` 项目脚本服务的，只要用 `.venv/bin/python`（或 Windows 下的 `.venv\\Scripts\\python.exe`）运行即可正常导入。',
      },
    ],
  },

  55: {
    prompt:
      '要把城市服务终端项目交给别的同事在干净电脑上复现运行，为什么推荐提供锁定版本的 `requirements.txt`（如 `requests==2.32.3`）而不是只写包名或上传 `.venv`？',
    options: [
      {
        id: 'a',
        label: '因为 `pip install -r requirements.txt` 语法强制要求每行必须有 `==`，否则报错',
        isCorrect: false,
        feedback:
          '❌ 不写 `==` 也能安装，但以后拉取到不兼容的新主版本时程序可能突然崩溃；锁定版本是为了工程可复现性。',
      },
      {
        id: 'b',
        label: '用 `==` 锁定版本能防止未来拉到破坏性新版，且 `.venv` 含本机路径信息不可直接移植',
        isCorrect: true,
        feedback:
          '✅ 完全正确！源码配上 `pip freeze` 导出的版本锁定 `requirements.txt`，才能在任意干净环境里一键复原。',
      },
      {
        id: 'c',
        label: '写了 `==` 后 Python 运行时就不再需要安装第三方包，可直接离线执行',
        isCorrect: false,
        feedback:
          '❌ `requirements.txt` 只是依赖清单，同事仍需在新虚拟环境中执行 `pip install -r requirements.txt` 安装对应版本的包。',
      },
    ],
  },

  // =========================================================================
  // 第十二章：Traceback、异常处理、raise、assert 与 unittest（Ep 56–60）
  // =========================================================================
  56: {
    prompt:
      '依次执行 `int("abc")` 和 `int(None)` 时，Python 分别会抛出什么异常？',
    options: [
      {
        id: 'a',
        label: '两者都抛出 `ValueError`',
        isCorrect: false,
        feedback:
          '❌ `None` 根本不是 `int()` 支持的参数类型，属于类型错误 `TypeError`，而非内容取值错误 `ValueError`。',
      },
      {
        id: 'b',
        label: '两者都抛出 `TypeError`',
        isCorrect: false,
        feedback:
          '❌ `int()` 本身支持 `str` 类型（如 `int("12")`），只是 `"abc"` 的内容不合法，因此 `int("abc")` 抛出的是 `ValueError`。',
      },
      {
        id: 'c',
        label: '`int("abc")` 抛出 `ValueError`，`int(None)` 抛出 `TypeError`',
        isCorrect: true,
        feedback:
          '✅ 精准区分！类型受支持但内容非法报 `ValueError`，传入了不受支持的类型则报 `TypeError`。',
      },
    ],
  },

  57: {
    prompt:
      '下面这段票价函数不小心把变量名 `km` 拼成了 `km_num`，调用 `fare("4")` 会发生什么？\n`def fare(raw):`\n`    try:`\n`        km = int(raw)`\n`        return 3 if km_num <= 5 else 5`\n`    except Exception:`\n`        return "请输入数字"`',
    options: [
      {
        id: 'a',
        label: '程序崩溃并抛出 `NameError: name \'km_num\' is not defined`',
        isCorrect: false,
        feedback:
          '❌ `NameError` 是 `Exception` 的子类，宽泛的 `except Exception:` 把它静默拦住了，拼写 Bug 就这样被掩盖了！',
      },
      {
        id: 'b',
        label: '错误地返回 `"请输入数字"`，因为宽泛的 `except Exception:` 吞掉了 `NameError`',
        isCorrect: true,
        feedback:
          '✅ 切中要害！异常处理必须缩小 `try` 范围并只捕获具体异常（如 `except ValueError:`），绝不能掩盖代码本身的 Bug。',
      },
      {
        id: 'c',
        label: '正常返回 `3`，因为 `try` 块会自动忽略未定义的变量名',
        isCorrect: false,
        feedback:
          '❌ Python 不会忽略未定义变量，执行到 `km_num` 时会立刻触发 `NameError`，随即跳进 `except Exception:` 分支。',
      },
    ],
  },

  58: {
    prompt:
      '为了拦住非整数里程，某函数这样写守卫：\n`def check_km(km):`\n`    if not isinstance(km, int):`\n`        raise TypeError("必须是整数")`\n`    return km * 2`\n调用 `check_km(True)` 时会发生什么？',
    options: [
      {
        id: 'a',
        label: '不会报错，而是直接返回 `2`（因为 `bool` 是 `int` 的子类，`isinstance(True, int)` 为 `True`）',
        isCorrect: true,
        feedback:
          '✅ 经典 Python 冷坑掌握到位！校验整数时必须先排除布尔值：`if isinstance(km, bool) or not isinstance(km, int):`。',
      },
      {
        id: 'b',
        label: '抛出 `TypeError("必须是整数")`，成功拦住布尔值',
        isCorrect: false,
        feedback:
          '❌ 在 Python 中 `bool` 继承自 `int` 且 `True == 1`，仅靠 `isinstance(km, int)` 拦不住 `True`/`False`。',
      },
      {
        id: 'c',
        label: '抛出 `ValueError`，因为布尔值不能参与乘法运算',
        isCorrect: false,
        feedback:
          '❌ Python 中 `True * 2` 完全合法并算出 `2`，函数里也没有任何抛出 `ValueError` 的分支。',
      },
    ],
  },

  59: {
    prompt:
      '运行下面这段带括号的 `assert` 断言时，会发生什么？\n`fare = 5`\n`assert (fare == 3, "5公里应为3元")`\n`print("通过")`',
    options: [
      {
        id: 'a',
        label: '立即抛出 `AssertionError: 5公里应为3元`',
        isCorrect: false,
        feedback:
          '❌ 加上圆括号后，`(fare == 3, "5公里应为3元")` 变成了一个 2 元素的非空元组，Python 永远判定它为真，不会报错！',
      },
      {
        id: 'b',
        label: '报 `SyntaxError`，因为 `assert` 后面严禁写括号',
        isCorrect: false,
        feedback:
          '❌ 这在语法上是合法的（仅可能给出 SyntaxWarning 警告），但语义已经彻底变成断言一个非空元组，导致检查形同虚设。',
      },
      {
        id: 'c',
        label: '不会报错并直接打印 `"通过"`，因为括号让它变成了永为真的非空元组',
        isCorrect: true,
        feedback:
          '✅ 避坑成功！`assert` 是语句不是函数，应写 `assert fare == 3, "5公里应为3元"`，且生产输入校验必须改用 `if ... raise`。',
      },
    ],
  },

  60: {
    prompt:
      '在 `unittest.TestCase` 子类中写了如下方法，结果运行套件后发现 `result.testsRun` 竟然是 `0`，且 `wasSuccessful()` 为 `True`，原因是什么？\n`class TestFare(unittest.TestCase):`\n`    def check_zero(self):`\n`        with self.assertRaises(ValueError):`\n`            calc_fare(0)`',
    options: [
      {
        id: 'a',
        label: '方法名 `check_zero` 没有以 `test_` 开头，`unittest` 加载器直接跳过了它',
        isCorrect: true,
        feedback:
          '✅ 抓到假通过了！`unittest` 只收集 `test_` 开头的方法，跑完测试务必核对 `testsRun` 数量是否符合预期。',
      },
      {
        id: 'b',
        label: '`self.assertRaises(ValueError)` 不能搭配 `with` 语句使用',
        isCorrect: false,
        feedback:
          '❌ `with self.assertRaises(ValueError):` 正是验证预期异常的标准上下文管理器写法，问题在于方法本身根本没被执行。',
      },
      {
        id: 'c',
        label: '`TestFare` 类里缺少 `__init__` 方法，导致测试无法初始化',
        isCorrect: false,
        feedback:
          '❌ 继承自 `unittest.TestCase` 时不要自己乱覆写 `__init__`，测试方法不被发现纯粹是因为命名没以 `test_` 开头。',
      },
    ],
  },

  // =========================================================================
  // 第十三章：pathlib、文件读写、CSV、JSON 与损坏兜底（Ep 61–65）
  // =========================================================================
  61: {
    prompt:
      '想拼接目录 `archive` 下的文件 `new_log.txt`，直接写字符串 `"archive\\new_log.txt"` 和用 `Path("archive") / "new_log.txt"` 有什么本质区别？',
    options: [
      {
        id: 'a',
        label: '两者完全等价，只是 `Path` 的代码看起来更洋气',
        isCorrect: false,
        feedback:
          '❌ 普通字符串里的 `\\n` 会被解析成换行符而非路径分隔符，且硬写反斜杠在 macOS/Linux 上无法跨平台。',
      },
      {
        id: 'b',
        label: '字符串里的 `\\n` 会被当成换行转义符破坏路径；`Path /` 既防转义又自动跨平台',
        isCorrect: true,
        feedback:
          '✅ 没错！现代 Python 路径处理首选 `pathlib.Path` 配合 `/` 拼接，写文件前再用 `mkdir(parents=True, exist_ok=True)` 更稳妥。',
      },
      {
        id: 'c',
        label: '`Path` 只支持 macOS 和 Linux，在 Windows 上必须手写反斜杠字符串',
        isCorrect: false,
        feedback:
          '❌ 恰恰相反，`pathlib.Path` 的核心价值之一就是根据操作系统自动适配 Windows 反斜杠和 Unix 正斜杠。',
      },
    ],
  },

  62: {
    prompt:
      '交班簿 `notes.txt` 里原本写着 `"夜班：剩 4 个\\n"`。白班同事运行了下面代码后，文件里剩下什么内容？\n`with open("notes.txt", "w", encoding="utf-8") as f:`\n`    f.write("白班：已补货\\n")`',
    options: [
      {
        id: 'a',
        label: '保留两行：先是夜班记录，后面跟着白班记录',
        isCorrect: false,
        feedback:
          '❌ 只有 `"a"`（追加）模式才会保留原内容；`"w"` 模式在打开文件的瞬间就会把旧内容全部清空。',
      },
      {
        id: 'b',
        label: '报 `FileExistsError`，因为文件已经存在不允许覆盖',
        isCorrect: false,
        feedback:
          '❌ 独占创建 `"x"` 模式才会在文件已存在时抛 `FileExistsError`；`"w"` 模式会毫不犹豫地直接覆盖清空。',
      },
      {
        id: 'c',
        label: '只剩 `"白班：已补货\\n"`，夜班记录已被 `"w"` 模式清空，留痕续写必须改用 `"a"`',
        isCorrect: true,
        feedback:
          '✅ 牢记口诀：覆盖重来用 `"w"`，留痕续写用 `"a"`，只读用 `"r"`，并始终显式传入 `encoding="utf-8"`。',
      },
    ],
  },

  63: {
    prompt:
      '用 `csv.DictReader` 读取两行销量数据（`sold` 列分别为 `10` 和 `6`），执行下面代码后 `print(total)` 会输出什么？\n`total = ""`\n`for row in reader:`\n`    total += row["sold"]`',
    options: [
      {
        id: 'a',
        label: '输出 `16`，因为 `DictReader` 会自动把数字列识别为 `int`',
        isCorrect: false,
        feedback:
          '❌ CSV 是纯文本格式不携带类型，`csv` 模块读出的所有单元格一律是 `str`，不会自动转成 `int`。',
      },
      {
        id: 'b',
        label: '输出 `"106"`，因为 CSV 读出全是字符串，`+=` 做了拼接而非数值相加',
        isCorrect: true,
        feedback:
          '✅ 准确！读 CSV 必须按业务含义逐列转类型：数量转 `int`、金额转 `float`，而带前导零的编号则保留 `str`。',
      },
      {
        id: 'c',
        label: '报 `TypeError`，因为不能把整数 `10` 加到空字符串 `""` 上',
        isCorrect: false,
        feedback:
          '❌ 因为 `row["sold"]` 也是字符串 `"10"`，`"" + "10"` 完全合法不报错，反而悄悄算出错误的 `"106"`！',
      },
    ],
  },

  64: {
    prompt:
      '运行下面 JSON 往返代码，终端会打印什么？\n`import json`\n`raw = json.dumps({1: "南站"}, ensure_ascii=False)`\n`data = json.loads(raw)`\n`print(1 in data, "1" in data)`',
    options: [
      {
        id: 'a',
        label: '`False True`，因为 JSON 对象的键只能是字符串，整数键 `1` 读回后变成了 `"1"`',
        isCorrect: true,
        feedback:
          '✅ 掌握得非常扎实！JSON 规范要求对象键一律为字符串（且元组读回也会变列表），跨 JSON 往返后务必留意键类型。',
      },
      {
        id: 'b',
        label: '`True False`，因为 `json.loads` 会完整还原 Python 字典的整数键',
        isCorrect: false,
        feedback:
          '❌ JSON 标准不允许非字符串键，`json.dumps` 序列化时已把 `1` 转成 `"1"`，`json.loads` 无法自动猜回整数。',
      },
      {
        id: 'c',
        label: '在 `json.dumps` 处直接报 `TypeError`，因为 JSON 不接受整数键字典',
        isCorrect: false,
        feedback:
          '❌ Python 的 `json.dumps` 会静默把整数键 `1` 转成字符串 `"1"` 而不是报错，这正是它容易让人踩坑的地方。',
      },
    ],
  },

  65: {
    prompt:
      '程序启动读取本地 `stock.json` 时，文件存在但内容被断电截断成了 `{bread: ???`，导致 `json.loads()` 抛出 `JSONDecodeError`。最稳健的工程处理策略是什么？',
    options: [
      {
        id: 'a',
        label: '立刻用默认值 `{"bread": 0}` 覆盖写回 `stock.json`，让程序照常启动',
        isCorrect: false,
        feedback:
          '❌ 千万不可！这会把尚可人工抢救的损坏原件彻底销毁，还把真实库存静默归零了。',
      },
      {
        id: 'b',
        label: '把 `JSONDecodeError` 和 `FileNotFoundError` 合并成一个分支，统一按首次建档处理',
        isCorrect: false,
        feedback:
          '❌ 两者语义截然不同：文件缺失是“首次启动”，文件损坏是“历史账本出事了”，绝不能混为一谈。',
      },
      {
        id: 'c',
        label: '保留损坏原件绝不覆盖，返回失败状态并明确报警，交给人工核对修复',
        isCorrect: true,
        feedback:
          '✅ 数据安全铁律！缺失文件可按约定初始化，但损坏档案必须保护现场、拒绝自动覆盖。',
      },
    ],
  },

  // =========================================================================
  // 第十四章：面向对象 OOP、类属性与继承、组合与守恒（Ep 66–70）
  // =========================================================================
  66: {
    prompt:
      '运行下面代码，输出的结果是什么？\n`class Station: pass`\n`south = Station(); south.name = "南站"`\n`north = south; north.name = "北站"`\n`print(south.name, south is north)`',
    options: [
      {
        id: 'a',
        label: '`北站 True`，因为 `north = south` 只是起别名指向同一个实例，并没有新建站点',
        isCorrect: true,
        feedback:
          '✅ 概念清晰！赋值只复制引用不克隆对象，要建独立的新实例必须再次调用类名 `Station()`。',
      },
      {
        id: 'b',
        label: '`南站 False`，因为赋值给 `north` 时 Python 自动复制出一个新对象',
        isCorrect: false,
        feedback:
          '❌ Python 的 `=` 永远只绑定引用，不会自动深拷贝实例，改 `north.name` 改的正是 `south` 的属性。',
      },
      {
        id: 'c',
        label: '`南站 True`，因为 `south.name` 在改 `north` 之前就已经固定下来了',
        isCorrect: false,
        feedback:
          '❌ 既然 `south is north` 为 `True`（同一个内存对象），修改 `north.name` 后 `south.name` 读到的必然也是 `"北站"`。',
      },
    ],
  },

  67: {
    prompt:
      '下面构造方法中漏写了 `self.`，执行 `s = Station("南站", 2); print(s.bikes)` 会发生什么？\n`class Station:`\n`    def __init__(self, name, bikes=0):`\n`        self.name = name`\n`        bikes = bikes`',
    options: [
      {
        id: 'a',
        label: '正常打印 `2`，因为形参 `bikes` 会自动成为实例属性',
        isCorrect: false,
        feedback:
          '❌ 不会自动绑定！`bikes = bikes` 只是把局部变量赋给自己，离开 `__init__` 后就销毁了。',
      },
      {
        id: 'b',
        label: '打印默认值 `0`，因为赋值无效退回默认参数',
        isCorrect: false,
        feedback:
          '❌ 默认参数也是 `__init__` 的局部变量，不会挂到对象 `s` 上，访问 `s.bikes` 时找不到该属性。',
      },
      {
        id: 'c',
        label: '报 `AttributeError`，因为不加 `self.` 的 `bikes` 只是局部变量，未绑定到实例上',
        isCorrect: true,
        feedback:
          '✅ 准确！在 `__init__` 里只有写成 `self.bikes = bikes`，数据才会持久保存在当前实例对象上。',
      },
    ],
  },

  68: {
    prompt:
      '定义类方法时漏写了 `self`，执行 `Station("南站").show()` 会发生什么？\n`class Station:`\n`    def __init__(self, name): self.name = name`\n`    def show(): print("station")`',
    options: [
      {
        id: 'a',
        label: '正常打印 `"station"`，因为方法体里并没有用到 `self`',
        isCorrect: false,
        feedback:
          '❌ 无论方法体用不用 `self`，只要通过实例调用 `obj.show()`，Python 都会自动把 `obj` 作为第一个实参传进去。',
      },
      {
        id: 'b',
        label: '报 `TypeError`，因为实例调用会自动传入当前对象作为第 1 个参数，而 `show()` 接收 0 个参数',
        isCorrect: true,
        feedback:
          '✅ 精准命中机制！`s.show()` 等价于 `Station.show(s)`，实例方法的第一个形参必须留给 `self`。',
      },
      {
        id: 'c',
        label: '报 `NameError: name \'self\' is not defined`',
        isCorrect: false,
        feedback:
          '❌ 方法体里并没有写 `self`，不会触发 `NameError`；报错是因为传入参数个数（1 个）与定义（0 个）不匹配，属 `TypeError`。',
      },
    ],
  },

  69: {
    prompt:
      '运行下面代码，`print(s2.repairs)` 会输出什么？\n`class Station:`\n`    repairs = []`\n`s1, s2 = Station(), Station()`\n`s1.repairs.append("刹车松")`\n`print(s2.repairs)`',
    options: [
      {
        id: 'a',
        label: '`[\'刹车松\']`，因为 `repairs` 是全类共享的类属性，可变对象必须放进 `__init__` 用 `self.repairs = []` 新建',
        isCorrect: true,
        feedback:
          '✅ 抓住串台元凶了！不可变共享常量可放类属性，但每个实例独享的可变列表/字典必须在 `__init__` 中初始化。',
      },
      {
        id: 'b',
        label: '`[]`，因为每次调用 `Station()` 都会为新实例克隆一份独立的 `repairs` 列表',
        isCorrect: false,
        feedback:
          '❌ 类属性只在定义 `class` 时创建一次，所有实例读到的都是同一个列表引用，`append` 会立刻串台到所有站点！',
      },
      {
        id: 'c',
        label: '报 `AttributeError`，因为 `Station` 没有定义 `__init__` 方法',
        isCorrect: false,
        feedback:
          '❌ 没有 `__init__` 也能实例化，且实例查找属性时找不到自身属性会自动去查类属性，结果就改到了共享列表。',
      },
    ],
  },

  70: {
    prompt:
      '在 `BikeNetwork` 中，南站有 0 辆、北站有 7 辆、在途 `in_transit = 0`（总车数 7）。若 `borrow_from("南站")` 调用了 `station.borrow()`（返回 `False`、南站仍为 0）却**没检查返回值**，直接执行 `self.in_transit += 1`，会发生什么后果？',
    options: [
      {
        id: 'a',
        label: '全城总车数仍然守恒为 7，因为南站会自动扣成 `-1` 辆',
        isCorrect: false,
        feedback:
          '❌ `station.borrow()` 内部守住了底线不会扣成负数（返回 `False` 且保持 `0`），但外层仍把 `in_transit` 加了 1。',
      },
      {
        id: 'b',
        label: 'Python 会自动触发守恒回滚，把 `in_transit` 恢复为 0',
        isCorrect: false,
        feedback:
          '❌ Python 不会自动维护业务守恒不变量，必须由开发者在组合对象的方法里严格检查返回值。',
      },
      {
        id: 'c',
        label: '全城总车数会凭空从 7 变成 8，破坏了「站内 + 在途 = 总量」的跨对象守恒不变量',
        isCorrect: true,
        feedback:
          '✅ 洞察透彻！跨对象流转必须保持状态原子一致：只有 `if station.borrow():` 返回 `True` 时才递增 `in_transit`。',
      },
    ],
  },

  // =========================================================================
  // 第十五章：SQLite 数据库与 SQL（Ep 71–75）
  // =========================================================================
  71: {
    prompt:
      '共享单车在 `08:30:00` 这一秒可能同时发生两笔借车。如果建表时把 `happened_at TEXT PRIMARY KEY` 设为主键而不是另设 `id INTEGER PRIMARY KEY`，插入第二笔 `08:30:00` 借车时会怎样？',
    options: [
      {
        id: 'a',
        label: 'SQLite 会自动在第二个时间后面加上 `_2` 避免冲突',
        isCorrect: false,
        feedback:
          '❌ 数据库绝不会擅自篡改你的业务字段值；主键冲突时它会直接拒绝写入。',
      },
      {
        id: 'b',
        label: '直接抛出 `sqlite3.IntegrityError` 导致合法借车写入失败，必须用独立自增 `id INTEGER PRIMARY KEY`',
        isCorrect: true,
        feedback:
          '✅ 完全正确！时间与站名在业务中都可能重复，只应作描述字段；每行必须用唯一主键流水号标识。',
      },
      {
        id: 'c',
        label: 'SQLite 会把两笔同秒记录自动合并成一行',
        isCorrect: false,
        feedback:
          '❌ 标准 `INSERT` 遇到主键冲突不会自动合并，而是抛出 `IntegrityError` 拦截该笔写入。',
      },
    ],
  },

  72: {
    prompt:
      '向磁盘数据库 `city.db` 执行了 `conn.execute("INSERT INTO trips (station, action) VALUES (?, ?)", ("北站", "还车"))`，随后**未调用 `conn.commit()`**（也没用 `with conn:`）就直接 `conn.close()`。重新连接 `city.db` 查询时会看到什么？',
    options: [
      {
        id: 'a',
        label: '查不到这笔记录——未提交的事务在关闭连接时会被自动回滚，必须 `commit()` 或用 `with conn:`',
        isCorrect: true,
        feedback:
          '✅ 牢记事务规则！写操作必须 `commit()` 才真正落盘，工程上推荐用 `with conn:` 自动完成正常提交与异常回滚。',
      },
      {
        id: 'b',
        label: '能查到这笔记录，因为 `conn.close()` 关闭前会自动帮我们执行 `commit()`',
        isCorrect: false,
        feedback:
          '❌ 经典误解！`sqlite3` 的 `conn.close()` 不会自动提交，未提交的改动会全部丢失（被回滚）。',
      },
      {
        id: 'c',
        label: '执行 `conn.close()` 时会直接抛出异常提醒尚未提交',
        isCorrect: false,
        feedback:
          '❌ `conn.close()` 会安静地直接关闭并丢弃未提交事务，不会报错，因此持久化验收务必重开连接再查一遍。',
      },
    ],
  },

  73: {
    prompt:
      '运行下面这条看似参数化的 SQLite 查询语句，会发生什么？\n`conn.execute("SELECT * FROM trips WHERE station = ?", ("北站"))`',
    options: [
      {
        id: 'a',
        label: '正常返回北站记录，因为加了括号就是元组',
        isCorrect: false,
        feedback:
          '❌ 在 Python 中 `("北站")` 只是一对运算分组括号包裹的字符串，不是元组！',
      },
      {
        id: 'b',
        label: '不报错但永远返回空列表 `[]`',
        isCorrect: false,
        feedback:
          '❌ SQLite 会把 2 字字符串 `"北站"` 当作包含 2 个元素的序列去匹配 1 个 `?`，直接报绑定数量错误。',
      },
      {
        id: 'c',
        label: '报 `sqlite3.ProgrammingError`：单元素元组漏了尾逗号，`"北站"` 被拆成 2 个绑定值，应写 `("北站",)`',
        isCorrect: true,
        feedback:
          '✅ 眼光锐利！单个 `?` 参数绑定务必写成带尾逗号的单元素元组 `("北站",)`（或列表 `["北站"]`），且绝不用 f-string 拼 SQL。',
      },
    ],
  },

  74: {
    prompt:
      '下面这条想筛选“借车次数 >= 2 的站点”的 SQL 会报错，正确改法是什么？\n`SELECT station, COUNT(*) FROM trips WHERE COUNT(*) >= 2 GROUP BY station`',
    options: [
      {
        id: 'a',
        label: '把 `COUNT(*)` 改成 `SUM(*)` 就能放进 `WHERE` 里',
        isCorrect: false,
        feedback:
          '❌ 任何聚合函数都不能出现在 `WHERE` 中（且也没有 `SUM(*)` 这种写法），问题出在执行时机。',
      },
      {
        id: 'b',
        label: '`WHERE` 在分组前筛明细行，不能用聚合函数；应把 `COUNT(*) >= 2` 移到 `GROUP BY station` 后的 `HAVING` 中',
        isCorrect: true,
        feedback:
          '✅ 顺序清晰！牢记流水线：`WHERE` 先筛明细行 → `GROUP BY` 归组聚合 → `HAVING` 筛分组 → `ORDER BY` 排序。',
      },
      {
        id: 'c',
        label: '只要在 `WHERE` 后面加上 `ORDER BY station` 就能正常运行',
        isCorrect: false,
        feedback:
          '❌ `ORDER BY` 负责最后排序，无法解决 `WHERE` 子句中非法使用聚合函数 `COUNT(*)` 的语法错误。',
      },
    ],
  },

  75: {
    prompt:
      '台账表已给回执号加上 `receipt_no TEXT UNIQUE NOT NULL` 约束。某笔借车因网络超时重试时，客户端**重新生成了一个新编号 `R104`**（第一次是 `R102`）再次上报，数据库的 `UNIQUE` 约束还能拦住这笔重复入账吗？',
    options: [
      {
        id: 'a',
        label: '拦不住——幂等防重依赖“同一业务重试沿用原回执号 `R102`”，换新号会被数据库当成新业务放行',
        isCorrect: true,
        feedback:
          '✅ 抓住本质了！业务防重靠两件事配合：重试必须沿用同一幂等键 + 数据库底层加 `UNIQUE` 约束。',
      },
      {
        id: 'b',
        label: '能拦住，因为 SQLite 会自动比对站点和动作内容来识别重复',
        isCorrect: false,
        feedback:
          '❌ `UNIQUE` 只校验 `receipt_no` 列是否重复，同一站点本来就可以发生多笔合法借车，数据库无法靠站名判重。',
      },
      {
        id: 'c',
        label: '只要 SQL 改用 `INSERT OR IGNORE` 就能自动识别 `R104` 和 `R102` 是同一笔',
        isCorrect: false,
        feedback:
          '❌ `INSERT OR IGNORE` 同样只在触发唯一约束冲突时跳过；`R104` 并不冲突，依然会重复入账。',
      },
    ],
  },

  // =========================================================================
  // 第十六章：HTTP API、状态码、嵌套 JSON 与容错缓存（Ep 76–80）
  // =========================================================================
  76: {
    prompt:
      '按 RESTful API 规范，向共享单车服务发起“只读查询北站当前余车”和“提交新建一笔借车订单”两个请求，应分别选用哪两个 HTTP 方法？',
    options: [
      {
        id: 'a',
        label: '查余车用 `POST`，新建借车单用 `GET`',
        isCorrect: false,
        feedback:
          '❌ 语义用反了！`GET` 是安全只读查询，`POST` 才用于携带 JSON 请求体创建新资源或提交写入动作。',
      },
      {
        id: 'b',
        label: '两个都用 `GET`，把动作类型放进 URL 路径里区分即可',
        isCorrect: false,
        feedback:
          '❌ `GET` 应当保持无副作用（安全且幂等），绝不能用 `GET` 触发创建订单等写操作。',
      },
      {
        id: 'c',
        label: '只读查余车用 `GET`，新建借车订单用 `POST`',
        isCorrect: true,
        feedback:
          '✅ 标准 RESTful 语义：`GET` 查、`POST` 建、`PUT` 改、`DELETE` 删，方法表达动作、路径表达资源。',
      },
    ],
  },

  77: {
    prompt:
      '下面这段站况查询代码收到 `404` 响应后会输出什么，暴露了什么问题？\n`res = {"status": 404, "body": \'{"error": "not found"}\'}`\n`data = json.loads(res["body"])`\n`print("可借:", data.get("bikes", 0))`',
    options: [
      {
        id: 'a',
        label: '会在 `json.loads` 处直接崩溃，因为 404 响应体不能是 JSON',
        isCorrect: false,
        feedback:
          '❌ 404 响应体完全可以是合法 JSON（这里就是 `{"error": "not found"}`），代码不会崩，反而会悄悄输出误导结果。',
      },
      {
        id: 'b',
        label: '输出 `"可借: 0"`——跳过状态码检查并用 `0` 兜底，把「查无此站（404）」伪装成了「0 辆空站」',
        isCorrect: true,
        feedback:
          '✅ 精准排雷！HTTP 状态码表示请求成败，业务字段表示库存状态，永远先验状态码再读业务体。',
      },
      {
        id: 'c',
        label: '输出 `"可借: None"`，因为 `404` 响应里没有 `bikes` 字段',
        isCorrect: false,
        feedback:
          '❌ `data.get("bikes", 0)` 传了默认值 `0`，取不到键时返回 `0` 而不是 `None`，把未知站误报成了 0 辆空站。',
      },
    ],
  },

  78: {
    prompt:
      '下面代码解析西站（空站 0 辆）的嵌套 JSON，实际会输出什么？\n`data = {"station": {"inventory": {"bikes": 0}}}`\n`bikes = (data.get("station") or {}).get("inventory", {}).get("bikes")`\n`print("未知" if not bikes else f"{bikes} 辆")`',
    options: [
      {
        id: 'a',
        label: '输出 `"0 辆"`，因为 `bikes` 键确实存在',
        isCorrect: false,
        feedback:
          '❌ `not 0` 在 Python 中求值为 `True`，所以三元表达式走入了 `"未知"` 分支！',
      },
      {
        id: 'b',
        label: '报 `KeyError`，因为 `bikes` 的值是 0',
        isCorrect: false,
        feedback:
          '❌ 这里全程用了 `.get()` 不会报 `KeyError`，真正的 Bug 是用真值测试 `not bikes` 误伤了合法的数值 `0`。',
      },
      {
        id: 'c',
        label: '错误地输出 `"未知"`——Python 中 `0` 为假值，判断字段缺失必须用 `if bikes is None:`',
        isCorrect: true,
        feedback:
          '✅ 避开高频大坑！区分“真实 0 辆”和“字段缺失”，永远用 `is None` 而非 `not x`。',
      },
    ],
  },

  79: {
    prompt:
      '暴雨导致通信塔接口触发 `TimeoutError`。此时本地缓存有北站的 `{"bikes": 4, "updated_at": "08:20"}`，而南站从未缓存过。大屏最合理的容错降级展示是什么？',
    options: [
      {
        id: 'a',
        label: '北站展示 `"上次记录 4 辆（更新于 08:20）"`，南站如实展示 `"暂不可查"`',
        isCorrect: true,
        feedback:
          '✅ 教科书级降级！有缓存时必须亮出更新时间说明是旧快照，无缓存时坦诚告知暂不可查，绝不编造数字。',
      },
      {
        id: 'b',
        label: '北站直接显示 `"可借 4 辆"`，南站默认显示 `"可借 0 辆"` 以保持排版整齐',
        isCorrect: false,
        feedback:
          '❌ 两处都踩红线：隐瞒北站数据的过时时间会误导用户，给无缓存的南站编造 `0 辆` 更是伪造事实。',
      },
      {
        id: 'c',
        label: '不要捕获 `TimeoutError`，让大屏直接崩溃白屏等待重启',
        isCorrect: false,
        feedback:
          '❌ 网络抖动是常态，未捕获超时异常会导致整个服务不可用，应当捕获后按缓存状态优雅降级。',
      },
    ],
  },

  80: {
    prompt:
      '接口对东站返回了 HTTP `200`，但响应体缺少关键字段 `updated_at`（只有 `bikes: 3`）。此时缓存 `cache["east"]` 里还存着 08:15 的完整有效记录，应该用这次脏响应更新缓存吗？',
    options: [
      {
        id: 'a',
        label: '应该更新，只要状态码是 `200` 就说明数据可信，时间戳空着就行',
        isCorrect: false,
        feedback:
          '❌ HTTP `200` 只保证通信到达，不保证业务字段契约完整；把缺时间戳的脏数据写进缓存会污染后续降级展示。',
      },
      {
        id: 'b',
        label: '绝不能更新——必须先通过契约完整性校验（`bikes is not None` 且 `updated_at` 非空），才允许写入缓存',
        isCorrect: true,
        feedback:
          '✅ 守住缓存纯洁性！校验失败应拒收并提示数据缺失，避免一次残缺回信把原本完好的历史缓存覆盖掉。',
      },
      {
        id: 'c',
        label: '把缺失的 `updated_at` 自动补成 `"刚刚"` 后再写入缓存',
        isCorrect: false,
        feedback:
          '❌ 切忌编造时间戳！伪造的 `"刚刚"` 会让过时或残缺数据伪装成最新实时数据。',
      },
    ],
  },

  // =========================================================================
  // 第十七章：推导式、排序、statistics、图表防误导与可复核决策（Ep 81–85）
  // =========================================================================
  81: {
    prompt:
      '要将全天日志无重叠地切分为早高峰（7 点到 9 点）和上午（9 点到 12 点），为什么列表推导式推荐使用左闭右开 `"07:00" <= t < "09:00"`，而不是两边闭合 `"07:00" <= t <= "09:00"`？',
    options: [
      {
        id: 'a',
        label: '因为 Python 的链式比较语法不允许左右两边同时写 `<=`',
        isCorrect: false,
        feedback:
          '❌ Python 完全支持 `a <= x <= b` 语法，不用双闭区间是出于数据统计口径的严谨性。',
      },
      {
        id: 'b',
        label: '因为字符串 `"09:00"` 无法与 `"09:00"` 做 `<=` 比较',
        isCorrect: false,
        feedback:
          '❌ 固定 5 位 `HH:MM` 字符串按字典序比较完全有效，`<=` 也能正常运行，但会把 `09:00` 划进早高峰。',
      },
      {
        id: 'c',
        label: '半开区间 `[07:00, 09:00)` 与 `[09:00, 12:00)` 严丝合缝，可避免 `09:00` 整点记录被两段重复统计',
        isCorrect: true,
        feedback:
          '✅ 非常严谨！相邻时段划分统一用左闭右开 `[start, end)`，写完后拿起点前、起点上、终点上三点验证。',
      },
    ],
  },

  82: {
    prompt:
      '运行下面排序代码，`print(ranked)` 会输出什么？\n`stations = [{"station": "西站", "bikes": 2}, {"station": "北站", "bikes": 1}]`\n`ranked = stations.sort(key=lambda s: s["bikes"])`\n`print(ranked)`',
    options: [
      {
        id: 'a',
        label: '输出 `None`——`list.sort()` 原地修改原列表并返回 `None`，想拿到新列表且保留原表应改用 `sorted()`',
        isCorrect: true,
        feedback:
          '✅ 高频易错点轻松拿下！`sorted()` 返回新列表且不破坏原数据，配合多字段元组 `key` 还能把平局规则定死。',
      },
      {
        id: 'b',
        label: '输出按 `bikes` 升序排列的新列表 `[{\'station\': \'北站\', ...}, {\'station\': \'西站\', ...}]`',
        isCorrect: false,
        feedback:
          '❌ 原列表 `stations` 确实被排好序了，但 `list.sort()` 的返回值永远是 `None`，所以 `ranked` 接到的是 `None`。',
      },
      {
        id: 'c',
        label: '报 `TypeError`，因为包含字典的列表不能调用 `.sort()`',
        isCorrect: false,
        feedback:
          '❌ 既然已经传了 `key=lambda s: s["bikes"]`，`.sort()` 会按整数字段比较不会报 `TypeError`，问题在于误接了它的 `None` 返回值。',
      },
    ],
  },

  83: {
    prompt:
      '北站早高峰两次观测都是 `0` 辆，下午两次都是 `6` 辆。把 4 条混算得到 `statistics.mean([0, 0, 6, 6]) == 3`，但 `statistics.stdev` 高达 `3.46`。这说明了什么？',
    options: [
      {
        id: 'a',
        label: '北站全天稳定保持 3 辆左右，无需在早高峰安排补车',
        isCorrect: false,
        feedback:
          '❌ 掉进“均值陷阱”了！早高峰市民实际看到的是 0 辆空桩，跨时段混算把真实的结构性缺口彻底抹平了。',
      },
      {
        id: 'b',
        label: '跨时段混算掩盖了早高峰 0 辆的严重缺口，高标准差提示剧烈波动，必须先分时段再统计',
        isCorrect: true,
        feedback:
          '✅ 分析到位！平均数只代表放进去的那批样本，面对跨时段或极端值数据，要善用分组统计、中位数与标准差。',
      },
      {
        id: 'c',
        label: '`statistics.mean` 遇到 `0` 时会产生计算偏差，应该把 `0` 剔除后再算平均',
        isCorrect: false,
        feedback:
          '❌ `0` 是真实发生的空站观测，绝不能剔除；正确做法是按早高峰、下午等业务时段分别求均值。',
      },
    ],
  },

  84: {
    prompt:
      '广场站有 `4` 辆车，南站有 `6` 辆车（真实倍率 `1.5` 倍）。如果画柱状图时把纵轴基线截断在 `3` 而不是 `0`，南站柱子在视觉上会看起来是广场站的几倍？',
    options: [
      {
        id: 'a',
        label: '仍然是 `1.5` 倍，因为柱状图只看顶端刻度值',
        isCorrect: false,
        feedback:
          '❌ 人眼读柱状图靠的是柱条长度之比，截断基线会严重扭曲视觉比例。',
      },
      {
        id: 'b',
        label: '`2.0` 倍',
        isCorrect: false,
        feedback:
          '❌ 再算一次截断后的柱高：南站高度 `6 - 3 = 3`，广场站高度 `4 - 3 = 1`，视觉倍率高达 `3 / 1 = 3.0` 倍！',
      },
      {
        id: 'c',
        label: '`3.0` 倍（`(6 - 3) / (4 - 3)`），严重夸大差异，因此柱状图纵轴必须坚持零基线 `ylim(bottom=0)`',
        isCorrect: true,
        feedback:
          '✅ 图表防误导三铁律记牢：标签数值绑定排序、柱状图零基线、标题与坐标轴标明时段和单位。',
      },
    ],
  },

  85: {
    prompt:
      '全城有北站、广场站、南站 3 座站，但今天早高峰只收到 `{"广场站": 2, "南站": 2}`（北站传感器断线无数据）。以下哪种补车建议最符合“可复核决策”规范？',
    options: [
      {
        id: 'a',
        label: '输出 `并列优先: 南站,广场站 (2 辆)`，同时附注 `证据范围: 仅限已观测站，缺失：北站`',
        isCorrect: true,
        feedback:
          '✅ 满分决策报告！如实亮出平局、公开排序规则并严守证据边界，建议的范围绝不超过证据的范围。',
      },
      {
        id: 'b',
        label: '直接取排序第一项 `ranked[0]`，简洁输出 `全城最缺车：南站 (2 辆)`',
        isCorrect: false,
        feedback:
          '❌ 犯了两个大忌：一是吞掉了同为 2 辆的并列站广场站，二是忽略了缺失的北站却越界宣称“全城最缺”。',
      },
      {
        id: 'c',
        label: '把缺失的北站自动填成 `0` 辆，然后推荐优先给北站补车',
        isCorrect: false,
        feedback:
          '❌ 传感器断线不等于 0 辆车！凭空把缺失观测当成 0 会把调度车派去错误的方向。',
      },
    ],
  },

  // =========================================================================
  // 第十八章：意图槽位、Prompt 契约、输出质检、多轮状态与评测集（Ep 86–90）
  // =========================================================================
  86: {
    prompt:
      '今天城市问询台只开放了 `check_bikes` 一项服务。对比写法 A（`if intent != "rent_bike": run()`）与写法 B（`if intent in {"check_bikes"}: run()`），为什么工程上必须选 B？',
    options: [
      {
        id: 'a',
        label: '因为写法 A 遇到 `"rent_bike"` 时会抛出 `KeyError`',
        isCorrect: false,
        feedback:
          '❌ `!=` 比较不会抛 `KeyError`，写法 A 的真正隐患在于它是黑名单思路，拦不住其他未开放意图。',
      },
      {
        id: 'b',
        label: '因为 Python 中字符串不能用 `!=` 比较，必须放进集合里判断',
        isCorrect: false,
        feedback:
          '❌ 字符串完全可以用 `!=` 比较；选择集合白名单是安全架构设计原则，而非语法限制。',
      },
      {
        id: 'c',
        label: '写法 B 是白名单（默认拒绝），能自动拦住 `return_bike`、`unknown` 等所有未授权意图；黑名单 A 会把它们全放行',
        isCorrect: true,
        feedback:
          '✅ 安全意识拉满！面对千变万化的用户输入，始终用白名单集合守住服务边界。',
      },
    ],
  },

  87: {
    prompt:
      '你在 Prompt 里写了 3 条 Few-Shot 样例，随后拿这**一模一样的 3 句话**测大模型意图提取，拿到 `3/3 (100%)`。为什么不能据此认为模型泛化达标？',
    options: [
      {
        id: 'a',
        label: '因为 Few-Shot 样例最多只能写 2 条，写 3 条会导致格式出错',
        isCorrect: false,
        feedback:
          '❌ Few-Shot 通常放 2~4 条涵盖正反例就很合适，问题在于把训练集原句当考题无法检验真实泛化力。',
      },
      {
        id: 'b',
        label: '测原句只能说明模型抄对了样例，必须用未见过的同义/隐晦问法（如“西站空了吗？”）测盲区，并保留 `raw_text` 复核',
        isCorrect: true,
        feedback:
          '✅ 切中评估核心！永远用未见新问法（Hold-out 测试）检验泛化，并在结果旁保留原句 `raw_text` 方便排错。',
      },
      {
        id: 'c',
        label: '因为 `json.loads` 会缓存前 3 次调用结果，导致分数虚高',
        isCorrect: false,
        feedback:
          '❌ `json.loads` 不会缓存结果；分数虚高是因为测试题和 Prompt 里的示范答案完全重合。',
      },
    ],
  },

  88: {
    prompt:
      '大模型返回了两个异常站名：`{"station": 101}` 和 `{"station": "   "}`。下面哪个质检条件能**同时拦截两者且不崩溃**？',
    options: [
      {
        id: 'a',
        label: '`isinstance(val, str) and bool(val.strip())`',
        isCorrect: true,
        feedback:
          '✅ 滴水不漏！`and` 短路先确认类型是 `str`（防止 `101.strip()` 报错），再用 `.strip()` 拦住空串和纯空格。',
      },
      {
        id: 'b',
        label: '`val.strip() != ""`',
        isCorrect: false,
        feedback:
          '❌ 遇到整数 `101` 时，直接调用 `101.strip()` 会立刻抛出 `AttributeError` 让质检器自己崩溃！',
      },
      {
        id: 'c',
        label: '`val != ""`',
        isCorrect: false,
        feedback:
          '❌ 整数 `101 != ""` 和纯空格 `"   " != ""` 竟然都是 `True`，两条坏数据都会蒙混过关！',
      },
    ],
  },

  89: {
    prompt:
      '多轮对话第 1 轮用户问“附近有车吗？”，`state` 记住了 `{"intent": "check_bikes", "station": None}` 并追问站名。第 2 轮用户只回“北站”，本轮解析得到 `{"intent": None, "station": "北站"}`。如果代码直接写 `state["intent"] = parsed["intent"]`，会发生什么？',
    options: [
      {
        id: 'a',
        label: 'Python 字典自动忽略 `None` 赋值，第 1 轮的 `"check_bikes"` 安然无恙',
        isCorrect: false,
        feedback:
          '❌ 字典不会忽略 `None`，直接赋值会立刻把原来的 `"check_bikes"` 覆盖抹除。',
      },
      {
        id: 'b',
        label: '第 1 轮已确认的 `"check_bikes"` 意图会被 `None` 冲掉，系统瞬间“失忆”不知道要查什么',
        isCorrect: true,
        feedback:
          '✅ 抓到状态管理关键！合并多轮槽位时必须加守卫 `if parsed["intent"] is not None:`，绝不用空值覆盖旧状态。',
      },
      {
        id: 'c',
        label: '报 `TypeError`，因为不能用 `None` 覆盖原本存字符串的键',
        isCorrect: false,
        feedback:
          '❌ Python 是动态类型语言，把字典值从字符串改成 `None` 不会报任何错，只会悄悄破坏多轮上下文。',
      },
    ],
  },

  90: {
    prompt:
      '在 10 条人工标注的黄金评测集上跑分得到 `7/10`（错意图 `2` 条、漏/错站名 `1` 条）。为什么不能只汇报“总准确率 70%”，而要拆分错因并逐条打印错例？',
    options: [
      {
        id: 'a',
        label: '因为不算出 `wrong_intent` 就无法计算 `7 / 10` 的总分',
        isCorrect: false,
        feedback:
          '❌ 总分只需比对 `pred == gold` 即可算出，拆分错因是为了精准定位系统的短板所在。',
      },
      {
        id: 'b',
        label: '因为 `wrong_intent + wrong_station` 在数学上必然恒等于总错题数',
        isCorrect: false,
        feedback:
          '❌ 同一条错例完全可能既判错意图又漏掉站名（两者可以同时 +1），拆分是为了指导具体修复方向。',
      },
      {
        id: 'c',
        label: '拆因能指明改意图规则/反例还是补站点别名词典，后续重跑同一批评测集还能防回退',
        isCorrect: true,
        feedback:
          '✅ 工程化迭代思维！黄金评测集 + 错因拆解 = 每次改提示词或规则后可量化、可复现的质量标尺。',
      },
    ],
  },

  // =========================================================================
  // 第十九章：Agent 工具注册表、受控分派、返回值核验、有界循环与验收（Ep 91–95）
  // =========================================================================
  91: {
    prompt:
      '写 Agent 工具注册表时不小心写成了下面这样，运行这行定义时会发生什么？\n`TOOLS = {"check_bikes": get_bike_status()}`',
    options: [
      {
        id: 'a',
        label: '加括号会在建表瞬间立刻调用函数（缺参数直接报 `TypeError`）；注册表必须去掉括号存函数对象本身',
        isCorrect: true,
        feedback:
          '✅ 牢记一等函数用法：`get_bike_status` 是函数引用，`get_bike_status()` 是立刻执行；注册表里千万别加括号！',
      },
      {
        id: 'b',
        label: '报 `TypeError`，因为 Python 字典的值不能存放函数对象',
        isCorrect: false,
        feedback:
          '❌ 函数在 Python 中是一等公民，完全可以作为字典的值存储；报错是因为多写了 `()` 试图提前调用它。',
      },
      {
        id: 'c',
        label: '正常建表，只有以后执行 `TOOLS["check_bikes"]` 时才会真正调用函数',
        isCorrect: false,
        feedback:
          '❌ 字典字面量求值时会先计算冒号右侧的表达式，`get_bike_status()` 在定义 `TOOLS` 那一行就被立刻执行了。',
      },
    ],
  },

  92: {
    prompt:
      '市民说“帮我预订一辆广场站的车”，模型提议了 `{"tool": "reserve_bike", "args": {"station": "广场站"}}`。为什么调度器必须校验 `tool in READONLY_ALLOWLIST`，而严禁直接写 `globals()[tool](**args)`？',
    options: [
      {
        id: 'a',
        label: '因为 `globals()` 在 Python 3 中无法按字符串查找函数',
        isCorrect: false,
        feedback:
          '❌ `globals()` 确实能按名字查到当前模块里的任意函数——正因如此，它才极其危险，可能被诱导执行写操作甚至破坏性函数！',
      },
      {
        id: 'b',
        label: '因为 `READONLY_ALLOWLIST` 只能拦截参数为空的请求，无法拦截工具名',
        isCorrect: false,
        feedback:
          '❌ 恰好相反，`READONLY_ALLOWLIST` 的第一道职责就是拦截未授权的工具名（如 `reserve_bike`），参数校验是第二道防线。',
      },
      {
        id: 'c',
        label: '模型只有提议权没有执行权；白名单能拦住越权写操作并记入 `audit_log`，而 `globals()` 会放行任意危险函数',
        isCorrect: true,
        feedback:
          '✅ Agent 安全底线！永远把“模型提议”与“Python 受控执行”彻底解耦，白名单 + 参数闸门 + 审计日志缺一不可。',
      },
    ],
  },

  93: {
    prompt:
      '工具回信是 `{"bikes": 1}`，而模型草稿把字段误填成了布尔值 `{"bikes": True}`。运行 `print(draft["bikes"] != tool_reply["bikes"])` 会输出什么？核验器该如何改进？',
    options: [
      {
        id: 'a',
        label: '输出 `True`，说明仅靠 `!=` 就已经足够拦下所有字段冲突',
        isCorrect: false,
        feedback:
          '❌ Python 里 `True == 1`，所以 `True != 1` 的结果是 `False`，单纯用 `!=` 会把这次类型错误漏放过去！',
      },
      {
        id: 'b',
        label: '输出 `False`（因 `True == 1`）；严谨核验必须同时检查 `type(a) is not type(b) or a != b`',
        isCorrect: true,
        feedback:
          '✅ 细节控满分！核验工具回信与草稿时必须同时核对类型与值，一旦冲突立即丢弃草稿并按带来源/时间的模板重写。',
      },
      {
        id: 'c',
        label: '报 `TypeError`，因为不能把 `bool` 和 `int` 做 `!=` 比较',
        isCorrect: false,
        feedback:
          '❌ Python 允许 `bool` 与 `int` 直接比较相等性，且 `True == 1`、`False == 0`，不会报错反而静默放行。',
      },
    ],
  },

  94: {
    prompt:
      '在多步 Agent 的有界循环 `while step < MAX_STEPS:` 中，为什么推荐把 `step += 1` 写在循环体**最开头**（任何 `continue` 之前），而不是放在循环体末尾？',
    options: [
      {
        id: 'a',
        label: '若放末尾，一旦中间分支执行 `continue` 就会跳过自增，让有界循环退化成死循环',
        isCorrect: true,
        feedback:
          '✅ 工程老手习惯！把步数推进钉在循环最顶部，才能保证无论走哪条分支，循环都在 `MAX_STEPS` 步内必然终止。',
      },
      {
        id: 'b',
        label: '因为 Python 语法规定 `while` 里的计数器更新必须写在第一行',
        isCorrect: false,
        feedback:
          '❌ Python 语法并不限制 `step += 1` 的位置，但放末尾遇到提前 `continue` 会导致 `step` 永远不增长而卡死。',
      },
      {
        id: 'c',
        label: '放开头可以让 `MAX_STEPS = 3` 的循环多跑一次（共 4 步）',
        isCorrect: false,
        feedback:
          '❌ `step` 从 `0` 开始，循环条件 `step < 3` 时 `step` 依次变成 `1、2、3`，然后 `3 < 3` 为假退出，不多不少正好 3 步。',
      },
    ],
  },

  95: {
    prompt:
      '你的 `CityServiceAgent` 跑通了正常提问（“广场站有车吗？” → “据站况服务 08:10 的记录，广场站有 4 辆可借。”）。交付上线前，最关键的一步是什么？',
    options: [
      {
        id: 'a',
        label: '已经可以交付了，正常路径带上了来源和时间戳就证明整个 Agent 逻辑没问题',
        isCorrect: false,
        feedback:
          '❌ 只测一条顺手路径最容易在真实场景全线失守：草稿幻觉、0 辆空站、超时死循环或越权预订都还没考过它。',
      },
      {
        id: 'b',
        label: '跑完六项端到端边界验收：缺站追问、正常查证、草稿冲突重写、0 辆空站、3 步超时停止与拒绝越权预订',
        isCorrect: true,
        feedback:
          '✅ 毕业通关！可靠的 AI Agent 来自确定性的护栏与端到端回归测试，让每一个输出数字都有含义、单位、来源与时间证据。',
      },
      {
        id: 'c',
        label: '删掉 `MAX_STEPS` 步数限制和 `audit_log` 审计日志，以缩短代码长度提升运行速度',
        isCorrect: false,
        feedback:
          '❌ 拆掉护栏和审计日志会让 Agent 在故障时无限重试且出事无据可查，这恰恰是生产系统最不能省的底线。',
      },
    ],
  },
};
