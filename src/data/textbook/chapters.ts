import type { ChapterGuide } from '../../types';

export const CHAPTER_GUIDES: Record<number, ChapterGuide> = {
  1: {
    chapterId: 1,
    prerequisites: '零编程基础即可上手；只需要能看懂日常算术与中文逻辑',
    mentorIntro:
      '一切真实程序都始于“怎么把现实世界记成数据，并在状态变化时准确更新它”。在「面包店」里，你会把菠萝包的单价、托盘余量和结账小票拆成看得见的值与标签，亲眼观察 Python 如何在内存中记录并更新状态。',
    keyMentalModel:
      '变量不是装值的盒子，而是贴在值上的名字标签；赋值永远先算右边，再把标签贴过去。',
    learningPath: [
      {
        episodeId: 1,
        stageTag: '① 建立直觉',
        focus: '认识 str、int、float、bool 四种基础数据类型与 print() / # 注释，先把现实信息准确录成值。',
      },
      {
        episodeId: 2,
        stageTag: '② 核心语法',
        focus: '在认识值的基础上，用赋值语句 = 给值贴上可读的变量名，让算式能随源头改动自动更新。',
      },
      {
        episodeId: 3,
        stageTag: '③ 状态更新',
        focus: '掌握“先读旧值、再计算、最后写回原名”的重新赋值与 += / -=，让库存变量真正跟上售卖变化。',
      },
      {
        episodeId: 4,
        stageTag: '④ 机制深挖',
        focus: '厘清表达式的即时求值机制，分清已落定的历史结果与改价后的新报价，不再把变量误当成联动公式。',
      },
      {
        episodeId: 5,
        stageTag: '⑤ 综合验收',
        focus: '设计能暴露逻辑错误的反例条件，从看似输出相同的代码里验出真正正确的库存计算程序。',
      },
    ],
    milestoneOutcome:
      '能够独立编写并验收 inventory.py，用清晰命名的变量追踪商品单价、售出量与剩余库存，并用反例测试核对业务逻辑是否正确。',
  },
  2: {
    chapterId: 2,
    prerequisites: '已掌握第 1 章的变量赋值、基础数据类型与即时求值规律',
    mentorIntro:
      '算术写错一行、类型混用一次，收银台就会算错账甚至直接崩溃。走进「智能便利店」，你将借助整袋打包与满减收银场景，摸透动态类型的运算边界、整除取余组合与优先级规则。',
    keyMentalModel:
      '运算符做什么由两边“此刻指向的值的类型”决定；复杂算式先用括号锁定业务语义，再用边界订单反推验算。',
    learningPath: [
      {
        episodeId: 6,
        stageTag: '① 类型直觉',
        focus: '通过金额求和与取餐号拼接的对照，看懂同一个 + 号在 int 与 str 上截然不同的行为。',
      },
      {
        episodeId: 7,
        stageTag: '② 类型边界',
        focus: '承接上一课的类型意识，理解动态类型如何随重赋值切换，学会用 type() 诊断并避开 TypeError。',
      },
      {
        episodeId: 8,
        stageTag: '③ 分组运算',
        focus: '掌握 // 整除、% 取余与 ** 乘方，并用“组数 × 每组数 + 余数”还原验算确保一分不差。',
      },
      {
        episodeId: 9,
        stageTag: '④ 优先级控制',
        focus: '把多个运算符放进同一条收银规则，利用优先级规律与圆括号 () 精确区分“整单减”与“单件减”。',
      },
      {
        episodeId: 10,
        stageTag: '⑤ 综合验收',
        focus: '组合 //、% 与乘法实现团购计价，并用整袋与散装边界订单揪出有隐蔽偏差的算式。',
      },
    ],
    milestoneOutcome:
      '能够独立完成 checkout.py，准确实现满袋与散装混合计价，并能用整除边界样例（如刚好整袋、不足一袋）验证算式无误。',
  },
  3: {
    chapterId: 3,
    prerequisites: '已掌握第 1–2 章的变量、基础类型、算术运算与类型边界意识',
    mentorIntro:
      '写死数据的脚本只能演示一次，真正有用的程序必须能接住外部输入、洗干净脏文本并输出整洁结果。在「街角咖啡亭」的自助取餐机前，你会亲手打通“收输入 → 洗文本 → 转类型 → 打小票”的完整 I/O 管道。',
    keyMentalModel:
      'input() 读进来永远是字符串，且字符串不可原地修改——必须先接住清洗后的新文本，再按“算不算数”决定留字符串还是转数字。',
    learningPath: [
      {
        episodeId: 11,
        stageTag: '① 输入特性',
        focus: '用 input() 接收顾客输入并检查类型，理解为何原始输入恒为 str、以及编号前导零如何借此保留。',
      },
      {
        episodeId: 12,
        stageTag: '② 按需转换',
        focus: '基于字符串输入的铁律，学会用 int() 与 float() 在正确时机转换数值，同时把纯编号留在 str 中。',
      },
      {
        episodeId: 13,
        stageTag: '③ 文本清洗',
        focus: '理解字符串不可变性，组合 strip()、replace() 与切片清理多余空格并把返回值重新绑定给变量。',
      },
      {
        episodeId: 14,
        stageTag: '④ 格式输出',
        focus: '用 f-string 与 :.2f 精度格式、转义字符把清洗并算好的字段装进统一规范的小票模板。',
      },
      {
        episodeId: 15,
        stageTag: '⑤ 综合验收',
        focus: '串联 input()、strip()、类型转换与 f-string，打造一套可同时服务多档口的小票打印流程。',
      },
    ],
    milestoneOutcome:
      '能够独立编写 kiosk.py，构建“接收用户输入 → 清洗首尾空格 → 区分编号与数值转换 → 输出两位小数格式化小票”的通用交互程序骨架。',
  },
  4: {
    chapterId: 4,
    prerequisites: '已掌握第 1–3 章的变量、运算符、布尔值与格式化输出',
    mentorIntro:
      '没有条件判断的程序只是一条走到底的传送带，加上分支之后程序才开始拥有“按规则做决定”的能力。在「配送服务站」里，满减免运费、分级赠礼与营业接单规则将把抽象的布尔逻辑变成清晰的岔路口。',
    keyMentalModel:
      '条件分支的本质是先算出 True/False，再沿缩进决定的唯一路径落子；多档条件从严到宽排，复用门槛提成常量。',
    learningPath: [
      {
        episodeId: 16,
        stageTag: '① 真假基石',
        focus: '用 >、>=、== 把业务门槛翻译成布尔结果，彻底划清赋值 = 与相等比较 == 的界限。',
      },
      {
        episodeId: 17,
        stageTag: '② 双路分支',
        focus: '把真假判断接入 if / else 与缩进块，分清哪些语句只归某条分支管、哪些语句汇合后必执行。',
      },
      {
        episodeId: 18,
        stageTag: '③ 多档互斥',
        focus: '升级到 if / elif / else 多档判断，掌握条件重叠时“高门槛在前、低门槛在后”的防截胡排布法。',
      },
      {
        episodeId: 19,
        stageTag: '④ 组合逻辑',
        focus: '用 and、or、not 表达复合接单规则，并养成在混用 and 与 or 时主动加括号锁死逻辑的习惯。',
      },
      {
        episodeId: 20,
        stageTag: '⑤ 综合验收',
        focus: '把分散门槛抽成全大写常量实现公告与判断同源，并用“门槛下、正好到、刚超过”三点边界完成验收。',
      },
    ],
    milestoneOutcome:
      '能够独立交付 delivery_rule.py，用集中常量和多条件逻辑实现零偏差的配送计费规则，并养成用三点边界单回归核查的工程习惯。',
  },
  5: {
    chapterId: 5,
    prerequisites: '已掌握第 1–4 章的变量更新、算术运算与 if 条件判断',
    mentorIntro:
      '真实项目动辄要处理成百上千条记录，手工复制粘贴代码既笨拙又极易出错。站在「路灯控制塔」俯瞰整条街道，你将学会用 for 循环与 range() 把重复动作只写一遍，精准调度每一盏灯的开关与统计。',
    keyMentalModel:
      'for + range(起点, 终点, 步长) 按左闭右开逐轮派出新编号，统计用的计数器与累加器必须站在循环门外初始化。',
    learningPath: [
      {
        episodeId: 21,
        stageTag: '① 循环直觉',
        focus: '用 for 与 range(stop) 替代重复代码，体会“写一次动作、按次数自动执行”的迭代思维。',
      },
      {
        episodeId: 22,
        stageTag: '② 区间规律',
        focus: '破解 range(start, stop) 左闭右开的边界规则，消除末端少算一号的经典差一错误。',
      },
      {
        episodeId: 23,
        stageTag: '③ 步长控制',
        focus: '引入第三参数 step 实现单双号分侧巡检与倒序遍历，掌握步长为正、为负的移动方向。',
      },
      {
        episodeId: 24,
        stageTag: '④ 累计状态',
        focus: '把循环体与变量更新结合，分清计数器（+1）与累加器（+当前值），并将初始值稳妥放在循环外部。',
      },
      {
        episodeId: 25,
        stageTag: '⑤ 综合验收',
        focus: '将分组计数、嵌套循环与 total + 1 终点法则合流，用奇数街与单灯街做闭环总数核对。',
      },
    ],
    milestoneOutcome:
      '能够独立编写 streetlights.py，精准控制左闭右开区间与步长完成分侧统计，并用分组之和等于总数的恒等式完成边界自检。',
  },
  6: {
    chapterId: 6,
    prerequisites: '已掌握第 4–5 章的布尔条件判断、状态更新与 for 计数循环',
    mentorIntro:
      '并不是所有重复任务都提前知道要跑几轮——比如候车发车、等待确认或读取实时事件流。在「公交总站」的发车调度屏前，你会掌握条件驱动的 while 循环，学会用 break、continue 和上限保护稳稳驾驭不确定轮次的流程。',
    keyMentalModel:
      'while 先验条件再进门，循环体必须朝终止边界推进；continue 跳过本轮（先改状态再跳），break 立刻撤出当前循环。',
    learningPath: [
      {
        episodeId: 26,
        stageTag: '① 条件驱动',
        focus: '掌握 while 的“先判断后执行”流程，区分未满员持续运行与一开始就不满足直接跳过的行为。',
      },
      {
        episodeId: 27,
        stageTag: '② 防死循环',
        focus: '紧扣条件依赖的状态变量，定位不更新或反向更新造成的死循环，确保循环必然收敛。',
      },
      {
        episodeId: 28,
        stageTag: '③ 提前退出',
        focus: '在常规条件之外引入 break，响应紧急发车或关站指令并立刻转入循环后的收尾步骤。',
      },
      {
        episodeId: 29,
        stageTag: '④ 单轮跳过',
        focus: '对比 break 与 continue 的适用分界，学会跳过“问路”类无效事件，同时确保轮数更新位于 continue 之前。',
      },
      {
        episodeId: 30,
        stageTag: '⑤ 综合验收',
        focus: '整合满员条件、最大轮数兜底、break/continue 与退出原因记录，通过三类极端调度场景验收。',
      },
    ],
    milestoneOutcome:
      '能够独立编写 shuttle.py，驾驭带最大轮数保护与多退出路径的 while 事件循环，杜绝死循环并准确汇报每种发车原因。',
  },
  7: {
    chapterId: 7,
    prerequisites: '已掌握第 5–6 章的循环遍历与变量标签模型',
    mentorIntro:
      '当你要管理一整队候车乘客而不是单个数字时，零散变量很快就会失控。来到「公交站台」，有序排队的乘客队列让你直观理解列表的索引、原地修改、切片分车，以及 Python 中最容易踩坑的可变对象引用共享。',
    keyMentalModel:
      '列表是按位置编号的可变容器：直接赋值只是给同一队人多贴一张名牌，想留住历史快照必须切片或拷贝。',
    learningPath: [
      {
        episodeId: 31,
        stageTag: '① 序列索引',
        focus: '用 list 按顺序存放一组数据，掌握 0 起始正索引、-1 负索引以及访问前的空列表判空保护。',
      },
      {
        episodeId: 32,
        stageTag: '② 原地操作',
        focus: '运用 append、insert、pop、remove、sort 完成入队、插队与出队，看清原地改写对原列表的影响。',
      },
      {
        episodeId: 33,
        stageTag: '③ 切片切分',
        focus: '沿用左闭右开思维使用 list[start:stop]，学会用同一分界下标无重无漏地切分出新列表。',
      },
      {
        episodeId: 34,
        stageTag: '④ 引用深挖',
        focus: '揭开可变对象引用共享的真相，对比直接赋值、.copy() 浅拷贝与 copy.deepcopy() 深拷贝的隔离边界。',
      },
      {
        episodeId: 35,
        stageTag: '⑤ 综合验收',
        focus: '结合切片快照与 enumerate(..., start=1) 按位编号，彻底规避同名乘客查找冲突与出队冲毁记录。',
      },
    ],
    milestoneOutcome:
      '能够独立完成 boarding_list.py，安全执行列表增删、切片留档与带序号遍历，并能在嵌套结构中正确选择浅拷贝或深拷贝避免数据串改。',
  },
  8: {
    chapterId: 8,
    prerequisites: '已掌握第 7 章的列表遍历、可变对象引用与条件筛选',
    mentorIntro:
      '靠下标记住“第 0 项是名字、第 2 项是站名”既脆弱又难读，真实业务档案几乎都靠字段名来查。在「市民中心」的档案柜前，你会把零散位置升级为键值对字典，再把字典装进列表构建微型数据表。',
    keyMentalModel:
      '按先后次序排班用列表，按字段含义寻址用字典；选填键用 .get() 防错，批量档案靠唯一编号精准定位。',
    learningPath: [
      {
        episodeId: 36,
        stageTag: '① 键值建模',
        focus: '对比列表下标与字典键值对，用 dict 按语义名称存取字段，彻底摆脱字段顺序调换的风险。',
      },
      {
        episodeId: 37,
        stageTag: '② 缺失键防护',
        focus: '掌握 in 键存在检查与 dict.get() 默认值，精确区分“键不存在”和“键存在但值为空字符串”。',
      },
      {
        episodeId: 38,
        stageTag: '③ 增改与删除',
        focus: '学会更新字段与使用 pop()/del 删键，并彻底分清 del d[k] 删数据字段与 del var 仅解绑名字的区别。',
      },
      {
        episodeId: 39,
        stageTag: '④ 巢状表遍历',
        focus: '用 list[dict] 组织多条居民档案，结合 .keys()/.values()/.items() 遍历筛选，用唯一票号消解同名歧义。',
      },
      {
        episodeId: 40,
        stageTag: '⑤ 综合验收',
        focus: '实现按唯一键定位、安全更新与缺省字段回退的完整查询台，覆盖同名、缺字段与查无此号三类边界。',
      },
    ],
    milestoneOutcome:
      '能够独立编写 resident_card.py，使用字典列表管理结构化业务档案，实现零 KeyError 的按唯一键查询、条件筛选与安全更新。',
  },
  9: {
    chapterId: 9,
    prerequisites: '已掌握第 7–8 章的列表、字典及循环解包基础',
    mentorIntro:
      '选对数据结构，一半的 Bug 就不会出生：固定坐标不该被误改，重复站点需要一键去重，多条线路还得求共同换乘点。走进「城市规划馆」的交通沙盘，你会补齐 Python 四大内置容器的最后两块拼图——元组与集合。',
    keyMentalModel:
      '不可变固定组合用 tuple，顺序同步配对用 zip，去重与关系运算（交 &、并 |、差 -）交给 set。',
    learningPath: [
      {
        episodeId: 41,
        stageTag: '① 不可变组合',
        focus: '用 tuple 锁定不应随意改动的成组坐标，并通过位置解包一次把各分量读入清晰变量。',
      },
      {
        episodeId: 42,
        stageTag: '② 多重赋值',
        focus: '将解包思维延伸至 a, b = b, a，理解右侧先整体求值再按位赋值的机制，优雅实现无临时变量交换。',
      },
      {
        episodeId: 43,
        stageTag: '③ 并行配对',
        focus: '用 zip() 同步遍历站名与坐标两列资料，并养成先做等长校验以防静默截断的好习惯。',
      },
      {
        episodeId: 44,
        stageTag: '④ 集合去重',
        focus: '引入 set 快速统计独立覆盖站点，学会 add/remove/discard，并分清留列表保顺序与转集合去重的分工。',
      },
      {
        episodeId: 45,
        stageTag: '⑤ 综合验收',
        focus: '运用交集 &、并集 | 与有方向差集 - 计算线路换乘图，覆盖有交点与无交点两类规划场景。',
      },
    ],
    milestoneOutcome:
      '能够独立完成 transfer_map.py，熟练组合 tuple 解包、zip 校验与 set 集合运算，快速输出确定有序的换乘与覆盖分析结果。',
  },
  10: {
    chapterId: 10,
    prerequisites: '已掌握第 1–9 章的控制流与列表、字典、元组、集合容器',
    mentorIntro:
      '当同一套计价规则要在售票机、问询台和移动端重复使用，复制粘贴迟早会造成“一边改了价、另一边忘改”的事故。在「城轨站」的统一票务窗口，你会学会用函数封装逻辑，迈出构建可复用软件的第一大步。',
    keyMentalModel:
      'def 是把步骤装进带入口（参数）和出口（return）的独立工位；print 只是给屏幕看，return 才把结果交回给后续计算。',
    learningPath: [
      {
        episodeId: 46,
        stageTag: '① 封装直觉',
        focus: '用 def 定义函数并带括号调用，彻底分清“写好流程手册”与“实际执行流程”两个阶段。',
      },
      {
        episodeId: 47,
        stageTag: '② 参数接口',
        focus: '通过形参、实参、默认参数、关键字参数与可变参数，让同一个函数灵活适配多种调用场景。',
      },
      {
        episodeId: 48,
        stageTag: '③ 返回机制',
        focus: '划清 return 返回值与 print() 屏幕显示的界限，理解省略 return 时隐式返回 None 导致的链式运算报错。',
      },
      {
        episodeId: 49,
        stageTag: '④ 作用域深挖',
        focus: '通过 LEGB 查找规则分清局部变量与全局变量，避免函数内同名赋值引发的读取误判。',
      },
      {
        episodeId: 50,
        stageTag: '⑤ 综合验收',
        focus: '为共享计价函数补齐 Docstring 与 Type Hints，同时明确类型提示不替运行时做强制转换的边界。',
      },
    ],
    milestoneOutcome:
      '能够独立编写 fare_service.py，封装带默认参数、类型提示与清晰返回值的可复用计价函数，让多处业务入口共享唯一逻辑源头。',
  },
  11: {
    chapterId: 11,
    prerequisites: '已掌握第 10 章的函数定义、返回值与作用域隔离',
    mentorIntro:
      '真实软件从不只靠一个单文件打天下，而要懂得拆分模块、借力标准库，并让代码换台电脑也能稳定跑起来。在「创客工坊」里，你会把零散脚本升级成结构清晰、环境可控、依赖可复现的工程化项目。',
    keyMentalModel:
      '代码按职责拆模块并用 __name__ == "__main__" 隔离演示代码，项目依赖用 venv 隔离解释器并用 requirements.txt 锁定版本。',
    learningPath: [
      {
        episodeId: 51,
        stageTag: '① 模块拆分',
        focus: '把共享逻辑抽成独立模块并用 import / from ... import 复用，做到改一处文件全系统生效。',
      },
      {
        episodeId: 52,
        stageTag: '② 入口防护',
        focus: '认识导入即执行的副作用，用 if __name__ == "__main__": 让模块“被导时安静、自跑时演示”。',
      },
      {
        episodeId: 53,
        stageTag: '③ 标准库实战',
        focus: '借力标准库 datetime 与 timedelta 处理跨午夜与闰年时间计算，牢记用 total_seconds() 换算总时长。',
      },
      {
        episodeId: 54,
        stageTag: '④ 环境隔离',
        focus: '用 venv 为不同项目划分独立运行空间，并学会用 sys.executable 快速排查“装了却导不到”的解释器错配。',
      },
      {
        episodeId: 55,
        stageTag: '⑤ 综合验收',
        focus: '用 pip 与锁版本的 requirements.txt 完成依赖核验与跨环境复现，交付可独立运行的服务终端。',
      },
    ],
    milestoneOutcome:
      '能够独立交付 terminal.py 及配套模块与依赖清单，完成多文件模块导入、跨零点时间计算，并能在全新虚拟环境中零误差重现运行。',
  },
  12: {
    chapterId: 12,
    prerequisites: '已掌握第 10–11 章的函数设计、模块组织与基础控制流',
    mentorIntro:
      '好程序不仅在输入完美时能算对，更要在遇到脏输入、越界值和未来改动时稳住阵脚。进入「应急检修站」，你会从读懂红字报错起步，学会精准捕获异常、主动设防校验，并用自动化单元测试为代码穿上护甲。',
    keyMentalModel:
      '对外来输入用具体 except 优雅兜底，对非法业务参数用 if ... raise 主动拦门，用 unittest 回归测试把修过的坑永久焊死。',
    learningPath: [
      {
        episodeId: 56,
        stageTag: '① 读懂报错',
        focus: '学会从末行倒读 Traceback 回溯栈，先认异常类型再顺藤摸瓜定位自己代码里的错因源头。',
      },
      {
        episodeId: 57,
        stageTag: '② 精准捕获',
        focus: '运用 try / except / else / finally 只捕获可恢复的具体异常，杜绝宽泛 except Exception 掩盖真正 Bug。',
      },
      {
        episodeId: 58,
        stageTag: '③ 主动校验',
        focus: '在函数入口用 if ... raise 主动拒绝负数、零值与错误类型，把业务非法数据挡在计算门外。',
      },
      {
        episodeId: 59,
        stageTag: '④ 断言验证',
        focus: '用 assert 把临界点与左右两侧写成可执行的边界检查，并分清测试断言与生产校验的不同职责。',
      },
      {
        episodeId: 60,
        stageTag: '⑤ 综合验收',
        focus: '使用标准库 unittest 编织覆盖正常、边界与异常路径的回归测试套件，自动拦截带回退缺陷的补丁。',
      },
    ],
    milestoneOutcome:
      '能够独立编写 fare_checked.py，实现带严格参数校验的票价服务与完整 unittest 回归测试集，一键验证正常、边界与非法输入行为。',
  },
  13: {
    chapterId: 13,
    prerequisites: '已掌握第 8 章字典、第 11 章标准库与第 12 章异常处理',
    mentorIntro:
      '内存里的变量只要程序一关闭就会清零，想让应用跨天记住状态，就必须学会和磁盘文件打交道。在「图书馆」的档案室里，你将按顺序驾驭纯文本、CSV 表格与 JSON 结构化文件，打造断电重启也不丢账的持久化系统。',
    keyMentalModel:
      'Path 管路径、with open + UTF-8 管安全落盘；读档永远把“首次缺失”与“档案损坏”分开处理，绝不静默覆盖原件。',
    learningPath: [
      {
        episodeId: 61,
        stageTag: '① 持久化入门',
        focus: '分清内存临时状态与磁盘文件寿命，用 pathlib.Path 跨平台管理文件路径并在读前检查是否存在。',
      },
      {
        episodeId: 62,
        stageTag: '② 上下文读写',
        focus: '规范使用 with open 与 encoding="utf-8"，按场景准确选用 r 只读、w 覆盖与 a 追加三种模式。',
      },
      {
        episodeId: 63,
        stageTag: '③ 表格解析',
        focus: '用 csv.DictReader 按表头读取表格数据，并逐列完成“编号留字符串、数量金额转数值”的类型还原。',
      },
      {
        episodeId: 64,
        stageTag: '④ 结构化存取',
        focus: '掌握 json.dumps/loads（与 dump/load）保存嵌套字典与列表，并留意前导零与 JSON 键恒为字符串的规则。',
      },
      {
        episodeId: 65,
        stageTag: '⑤ 综合验收',
        focus: '融合 JSON 落盘、追加日志与细粒度异常捕获，分别验收首次建档、跨日续卖与损坏档案保留原件报警。',
      },
    ],
    milestoneOutcome:
      '能够独立完成 shift_log.py，实现重启可恢复的跨日交班簿，安全读写文本/CSV/JSON 并在文件缺失或损坏时采取截然不同的容错策略。',
  },
  14: {
    chapterId: 14,
    prerequisites: '已掌握第 7–8 章容器可变性与第 10–12 章函数及参数校验',
    mentorIntro:
      '当系统里同时存在几十座共享单车站，每座站都要各自维护车数、报修单与借还动作，靠散落的全局字典很快就会缠成乱麻。在「共享单车站」里，面向对象编程让你把每个实体的“数据 + 行为”打包成清晰独立的对象。',
    keyMentalModel:
      '类是造对象的蓝图，self 指向此刻干活的那个实例；每份独立状态必须在 __init__ 中创建，跨对象守恒交给组合类统一看护。',
    learningPath: [
      {
        episodeId: 66,
        stageTag: '① 类与实例',
        focus: '建立 class 蓝图与独立实例对象的直觉，分清新建实例的独立性与变量别名的共享指向。',
      },
      {
        episodeId: 67,
        stageTag: '② 构造初始化',
        focus: '用 __init__ 与默认参数在创建瞬间初始化各站属性，让对象一出生就带着合法初始状态。',
      },
      {
        episodeId: 68,
        stageTag: '③ 方法与 self',
        focus: '为类编写借车、还车等实例方法，看清点号前的调用者如何自动绑定为 self 并只改动自身状态。',
      },
      {
        episodeId: 69,
        stageTag: '④ 属性隔离与继承',
        focus: '排查类属性可变列表导致的多实例串台坑，分清类属性与实例属性分工，并初识类继承的扩展思路。',
      },
      {
        episodeId: 70,
        stageTag: '⑤ 综合验收',
        focus: '用组合类 BikeNetwork 统筹多座 Station 与在途车辆，在每次借还与拦截后核验全城总车数守恒。',
      },
    ],
    milestoneOutcome:
      '能够独立编写 bike_network.py，用类封装站点状态与借还行为，并通过组合调度类维持空站拦截、无在途拦截与总车数不变量守恒。',
  },
  15: {
    chapterId: 15,
    prerequisites: '已掌握第 12 章异常处理、第 13 章文件持久化与基础数据结构',
    mentorIntro:
      '当记录涨到成千上万条、既要按条件快查又要分组统计还得防重复记账时，纯文本和 JSON 文件就力不从心了。走进「数据中心」，你将直接用 Python 内置的 sqlite3 与 SQL 语句，建立具备事务与唯一约束的可靠台账。',
    keyMentalModel:
      '表结构与主键/UNIQUE 约束守住数据底线，commit/rollback 守住落盘一致性，所有外部查询值一律通过 ? 参数绑定传入。',
    learningPath: [
      {
        episodeId: 71,
        stageTag: '① 建表与主键',
        focus: '连接 sqlite3 并用 CREATE TABLE 建表，理解为何每行必须靠唯一主键而非时间戳来精准标识。',
      },
      {
        episodeId: 72,
        stageTag: '② 事务落盘',
        focus: '掌握 INSERT 写入、commit 提交与 rollback 回滚，并养成“关连接重开再查”的真实落盘验收习惯。',
      },
      {
        episodeId: 73,
        stageTag: '③ 安全查询',
        focus: '用 SELECT 与 WHERE 精准筛选记录，使用 ? 占位符参数绑定杜绝 SQL 拼接注入并妥善处理空结果。',
      },
      {
        episodeId: 74,
        stageTag: '④ 分组聚合',
        focus: '组合 WHERE 先过滤再用 GROUP BY 与 COUNT 分组汇总，确保无关类型事件不会污染统计口径。',
      },
      {
        episodeId: 75,
        stageTag: '⑤ 综合验收',
        focus: '给回执编号加上 UNIQUE 约束并捕获 IntegrityError，构建防重复入账、可追溯的完整借还台账。',
      },
    ],
    milestoneOutcome:
      '能够独立交付 trip_ledger.py，完成建表、事务写入、防注入条件查询、分组借车统计以及基于 UNIQUE 约束的防重复入账闭环。',
  },
  16: {
    chapterId: 16,
    prerequisites: '已掌握第 8 章嵌套字典、第 12 章异常处理与第 13 章 JSON 解析',
    mentorIntro:
      '现代软件几乎都不是信息孤岛，它们通过 HTTP API 彼此问询、实时同步状态——但也随时可能遭遇断网、超时或字段变动。登上「通信塔」，你将学会看懂接口契约，写出在网络抖动时依然诚实可靠的客户端代码。',
    keyMentalModel:
      '先验 HTTP 状态码再解业务 JSON，用 is None 区分 0 与缺失；超时降级必须亮出上次更新时间，绝不替系统编造假数字。',
    learningPath: [
      {
        episodeId: 76,
        stageTag: '① 请求响应模型',
        focus: '理解 Request 参数与 Response 结构的契约关系，学会在写代码前先核清路径、编号规范与返回字段。',
      },
      {
        episodeId: 77,
        stageTag: '② 状态码分层',
        focus: '把 HTTP 状态码（200/404/503）与业务字段分开判定，准确区分“有站但余 0 辆”与“根本查无此站”。',
      },
      {
        episodeId: 78,
        stageTag: '③ 嵌套解析防护',
        focus: '逐层安全提取深层嵌套 JSON 字段，用 .get() 搭配 is None 避免把合法的 0 辆误判成数据缺失。',
      },
      {
        episodeId: 79,
        stageTag: '④ 超时与缓存',
        focus: '捕获 TimeoutError 实现带时间戳的缓存降级，有旧档就标明更新时间展示，无缓存则坦诚提示暂不可查。',
      },
      {
        episodeId: 80,
        stageTag: '⑤ 综合验收',
        focus: '用正常、空站、404 与超时四类边界回信做接口契约验收，淘汰会顺手伪造 0 辆的粗糙实现。',
      },
    ],
    milestoneOutcome:
      '能够独立完成 station_board.py，实现遵循接口契约、严格区分状态码与业务空值，并在请求超时时带时间戳优雅降级的全城站况信息牌。',
  },
  17: {
    chapterId: 17,
    prerequisites: '已掌握第 7–9 章列表/字典/元组与第 10 章函数（含排序键回调）',
    mentorIntro:
      '手握一堆原始日志并不等于拥有洞见：把全天混算成一个平均数或把柱状图纵轴截断，都会把决策引向误区。走进「气象站」的数据分析室，你将学会用 Python 干净地筛选、排序、分时汇总并画出诚实可核对的图表。',
    keyMentalModel:
      '结论的可信度取决于口径与证据边界——半开区间精准切片、分时汇总防平均陷阱、零基线对齐画图、决策必报缺失范围。',
    learningPath: [
      {
        episodeId: 81,
        stageTag: '① 推导式筛选',
        focus: '用列表推导式与半开区间简洁过滤早高峰记录，并用区间起点前后与终点三条边界与普通循环互核。',
      },
      {
        episodeId: 82,
        stageTag: '② 自定义排序',
        focus: '使用 sorted() 搭配 key 排序键函数与 reverse=True 生成不破坏原表的优先级榜单。',
      },
      {
        episodeId: 83,
        stageTag: '③ 均值陷阱拆解',
        focus: '借助 statistics.mean 对比全天均值与分时段均值，识破跨时段混算如何掩盖真实高峰缺口。',
      },
      {
        episodeId: 84,
        stageTag: '④ 诚实可视化',
        focus: '掌握柱状图的站名数值绑定、零基线原则与单位标注，通过回查原记录防范标签错位与视觉夸大。',
      },
      {
        episodeId: 85,
        stageTag: '⑤ 综合验收',
        focus: '把筛选、分时均值、零基线图表与公开排序规则串联，妥善处理并列第一、缺失站点与空观测边界。',
      },
    ],
    milestoneOutcome:
      '能够独立编写 rebalance.py，输出口径透明、带零基线柱状图、支持并列提示且明确标出缺失站点证据边界的早高峰补车建议报告。',
  },
  18: {
    chapterId: 18,
    prerequisites: '已掌握第 8 章字典、第 13 章 JSON 解析与第 16 章契约校验思维',
    mentorIntro:
      '自然语言千变万化，但下游程序只认结构清晰、字段合法的指令单。在「AI 体验馆」里，你会把大模型的语义理解装进 Python 的工程护栏里——约束输出格式、严格校验 JSON、在多轮对话中追问补槽，并用标注集量化评估。',
    keyMentalModel:
      '大模型负责提议候选语义，Python 代码负责 JSON 质检、白名单把关与多轮 state 补齐，好不好用必须拿标注评测集说话。',
    learningPath: [
      {
        episodeId: 86,
        stageTag: '① 意图与槽位',
        focus: '把口语问句抽象成包含 intent 与参数的任务单字典，并用允许意图白名单区分已开放与未开放服务。',
      },
      {
        episodeId: 87,
        stageTag: '② 示例约束契约',
        focus: '通过输入输出约定与 Few-Shot 对照样例引导模型统一同义问法，并保留原句用于人工复核与找盲区。',
      },
      {
        episodeId: 88,
        stageTag: '③ 结构化质检',
        focus: '对模型原始回复依次执行 JSON 解析、字典结构、必填字段、类型与非空值校验，拦截一切脏输出。',
      },
      {
        episodeId: 89,
        stageTag: '④ 多轮状态维护',
        focus: '用 state 字典持久保存已确认意图，对仍为 None 的缺失槽位定向追问，待信息补全后再放行执行。',
      },
      {
        episodeId: 90,
        stageTag: '⑤ 综合验收',
        focus: '基于人工标注评测集跑通自动评估，把总分拆成“错意图”与“漏/错站名”两项指标定位真实短板。',
      },
    ],
    milestoneOutcome:
      '能够独立交付 inquiry_clerk.py，建成一套可做 JSON 严格校验、支持多轮追问补槽并附带 10 条标注集自动评估的城市问询员系统。',
  },
  19: {
    chapterId: 19,
    prerequisites: '已掌握第 1–18 章全部 Python 核心技能、API 容错与第 18 章大模型结构化输出',
    mentorIntro:
      '从开城第一天在面包店数 6 个菠萝包出发，你终于来到了「科技大厦」的压轴工程——亲手组装一个能自主查证、绝不越权、有界停止的只读城市服务 AI Agent，把全书 19 章的知识融成闭环。',
    keyMentalModel:
      '可靠的 AI Agent 不是黑盒魔法，而是“意图追问 + 白名单受控分派 + 有界步数上限 + 证据溯源核验”四道铁律编织的确定性闭环。',
    learningPath: [
      {
        episodeId: 91,
        stageTag: '① 工具注册表',
        focus: '设计包含函数引用、参数约定与用途描述的工具注册表，让路由依据真实意图而非表面地名选对工具。',
      },
      {
        episodeId: 92,
        stageTag: '② 白名单受控分派',
        focus: '把模型“提议动作”与 Python“实际执行”彻底解耦，用只读白名单、参数检查与审计日志拦住越权操作。',
      },
      {
        episodeId: 93,
        stageTag: '③ 证据核验溯源',
        focus: '逐字段比对模型草稿与工具回信的类型及数值，发现冲突时立刻按带来源与时间戳的原始证据重写答复。',
      },
      {
        episodeId: 94,
        stageTag: '④ 有界执行循环',
        focus: '给多步自动调用加上 MAX_STEPS 步数封顶与成功即停规则，连续超时时体面停止并交代缺失信息。',
      },
      {
        episodeId: 95,
        stageTag: '⑤ 毕业全链路验收',
        focus: '重回面包店场景跑通缺站追问、正常查证、草稿冲突修正、空站播报、超时停止与拒预订六项端到端验收。',
      },
    ],
    milestoneOutcome:
      '能够独立交付毕业作品 city_agent.py，构建经得起六项严苛场景验收、每一条数字回答都能追溯来源与时间的只读城市服务 AI Agent。',
  },
};

export function getChapterGuide(chapterId: number): ChapterGuide | undefined {
  return CHAPTER_GUIDES[chapterId];
}
