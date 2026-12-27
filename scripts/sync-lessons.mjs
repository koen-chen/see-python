import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const SOURCE_ROOT =
  process.env.LESSONS_SOURCE ||
  '/Users/koen/.gemini/antigravity/scratch/learning/gemini';

const STAGES = [
  {
    id: 1,
    name: '第一阶段 · 基础语法与条件分支',
    subtitle: '数据类型、变量赋值、算术运算、输入输出与 if/elif/else',
    range: '001–020',
    badge: '基础语法',
    goal: '掌握变量、基础数据类型、类型转换、字符串格式化与条件分支判断',
  },
  {
    id: 2,
    name: '第二阶段 · 循环控制与核心容器',
    subtitle: 'for/while 循环，以及 list、dict、tuple、set 四大内置容器',
    range: '021–045',
    badge: '循环与容器',
    goal: '能为有序序列、键值查找、不可变组合与去重集合分别选用合适的数据结构',
  },
  {
    id: 3,
    name: '第三阶段 · 函数、模块、异常与面向对象',
    subtitle: '函数封装、模块与虚拟环境、异常处理与单元测试、文件读写、类与继承',
    range: '046–070',
    badge: '工程与面向对象',
    goal: '能编写可复用模块、用单元测试防回归、持久化保存文件并用类封装状态',
  },
  {
    id: 4,
    name: '第四阶段 · 数据库、HTTP API 与 AI Agent',
    subtitle: 'SQLite、HTTP API、数据分析可视化、结构化输出与工具调用 Agent',
    range: '071–095',
    badge: '数据与 Agent',
    goal: '能构建数据库查询、API 容错缓存、数据分析排序以及安全可控的 AI Agent',
  },
];

const CHAPTER_META = [
  { id: 1, slug: '01-bakery', stageId: 1, name: '变量、赋值与基础数据类型', zone: '菠萝包面包店', workFile: 'inventory.py', engine: 'memory-pointer', icon: 'bakery' },
  { id: 2, slug: '02-checkout', stageId: 1, name: '算术运算、动态类型与优先级', zone: '智能便利店', workFile: 'checkout.py', engine: 'expression-branch', icon: 'cashier' },
  { id: 3, slug: '03-kiosk', stageId: 1, name: '输入输出、类型转换与字符串格式化', zone: '市集服务台', workFile: 'kiosk.py', engine: 'memory-pointer', icon: 'kiosk' },
  { id: 4, slug: '04-rules', stageId: 1, name: '比较运算、布尔逻辑与条件分支', zone: '配送服务站', workFile: 'delivery_rule.py', engine: 'expression-branch', icon: 'delivery' },
  { id: 5, slug: '05-streetlights', stageId: 2, name: 'for 循环、range() 与累加器', zone: '路灯控制塔', workFile: 'streetlights.py', engine: 'loop-stepper', icon: 'lamp' },
  { id: 6, slug: '06-shuttle', stageId: 2, name: 'while 循环、break 与 continue', zone: '公交总站', workFile: 'shuttle.py', engine: 'loop-stepper', icon: 'bus' },
  { id: 7, slug: '07-boarding-list', stageId: 2, name: '列表（list）、切片与深浅拷贝', zone: '公交站台', workFile: 'boarding_list.py', engine: 'container-lab', icon: 'queue' },
  { id: 8, slug: '08-resident-card', stageId: 2, name: '字典（dict）、增删改查与嵌套遍历', zone: '市民中心', workFile: 'resident_card.py', engine: 'container-lab', icon: 'card' },
  { id: 9, slug: '09-transfer-map', stageId: 2, name: '元组（tuple）、集合（set）与并行解包', zone: '街区地图室', workFile: 'transfer_map.py', engine: 'container-lab', icon: 'map' },
  { id: 10, slug: '10-fare-function', stageId: 3, name: '函数定义、参数传递与作用域', zone: '城市服务大厅', workFile: 'fare_service.py', engine: 'call-stack', icon: 'hall' },
  { id: 11, slug: '11-service-cli', stageId: 3, name: '模块导入、标准库与虚拟环境', zone: '工程工作间', workFile: 'terminal.py', engine: 'call-stack', icon: 'toolbox' },
  { id: 12, slug: '12-fare-tests', stageId: 3, name: '异常处理（try/except）与单元测试', zone: '市政检修室', workFile: 'fare_checked.py', engine: 'call-stack', icon: 'shield' },
  { id: 13, slug: '13-shift-log', stageId: 3, name: '文件读写、CSV 与 JSON 持久化', zone: '城市档案馆', workFile: 'shift_log.py', engine: 'storage-object', icon: 'archive' },
  { id: 14, slug: '14-bike-stations', stageId: 3, name: '面向对象编程：类、实例与继承', zone: '共享单车站', workFile: 'bike_network.py', engine: 'storage-object', icon: 'bike' },
  { id: 15, slug: '15-trip-ledger', stageId: 4, name: 'SQLite 数据库与 SQL 增删查统计', zone: '城市数据楼', workFile: 'trip_ledger.py', engine: 'storage-object', icon: 'database' },
  { id: 16, slug: '16-station-board', stageId: 4, name: 'HTTP API 请求、状态码与容错缓存', zone: '交通信息塔', workFile: 'station_board.py', engine: 'api-chart', icon: 'board' },
  { id: 17, slug: '17-rebalance-chart', stageId: 4, name: '数据筛选、排序汇总与图表可视化', zone: '调度分析室', workFile: 'rebalance.py', engine: 'api-chart', icon: 'chart' },
  { id: 18, slug: '18-inquiry-clerk', stageId: 4, name: '大模型结构化输出与多轮对话状态', zone: '智能问询窗口', workFile: 'inquiry_clerk.py', engine: 'agent-pipeline', icon: 'chat' },
  { id: 19, slug: '19-city-agent', stageId: 4, name: 'AI Agent 工具调用、核验与有界循环', zone: '城市服务总台', workFile: 'city_agent.py', engine: 'agent-pipeline', icon: 'robot' },
];

// Direct, textbook-grade Python knowledge-point titles for all 95 episodes
const EPISODE_TITLES = {
  1: '基础数据类型（str/int/float/bool）与 print() / # 注释',
  2: '变量、赋值（=）与变量命名规则',
  3: '表达式求值、重新赋值与复合赋值（+= / -=）',
  4: '即时求值机制与变量状态追踪',
  5: '综合实战：单变量反例测试与代码逻辑验收',
  6: '整数加法（+）与字符串拼接的区别',
  7: '动态类型、type() 检查与 TypeError 报错',
  8: '整除（//）、取余（%）、乘方（**）与还原验算',
  9: '运算符优先级与圆括号 () 分组',
  10: '综合实战：组合算术运算与边界订单验收',
  11: 'input() 用户输入与字符串返回值特性',
  12: 'int() / float() 类型转换与转换时机',
  13: '字符串不可变性、strip()/replace() 与索引切片',
  14: 'f-string 格式化（:.2f）、转义字符与多行字符串',
  15: '综合实战：输入清洗、类型转换与小票格式化',
  16: '比较运算符（>、>=、==）与布尔值（True/False）',
  17: 'if / else 条件分支、缩进与单行条件表达式',
  18: 'elif 多分支判断与条件排列顺序',
  19: '逻辑运算符（and / or / not）与括号分组',
  20: '综合实战：常量命名规范与三点边界测试',
  21: 'for 循环基础与 range(stop) 序列遍历',
  22: 'range(start, stop) 左闭右开区间规律',
  23: 'range(start, stop, step) 步长控制与奇偶筛选',
  24: '循环计数器与累加器的初始值位置',
  25: '综合实战：嵌套循环与分组计数边界验收',
  26: 'while 条件循环的基本结构与执行流程',
  27: '循环终止条件、状态更新与排查死循环',
  28: 'break 语句：提前跳出当前循环',
  29: 'continue 语句：跳过本轮循环（对比 break）',
  30: '综合实战：多退出条件循环与最大轮数保护',
  31: '列表（list）基础、正负索引与空列表检查',
  32: '列表增删改排序：append/insert/pop/remove/sort',
  33: '列表切片 list[start:stop] 与左闭右开规则',
  34: '可变对象引用共享、浅拷贝 .copy() 与深拷贝 deepcopy()',
  35: '综合实战：enumerate(..., start=1) 与名单快照',
  36: '字典（dict）结构与键值对（Key-Value）存取',
  37: '成员检查 in、dict.get() 默认值与缺失键处理',
  38: '字典更新 update() 与 del / pop() 删除键',
  39: '字典列表（list[dict]）与 .keys()/.values()/.items() 遍历',
  40: '综合实战：按唯一键安全查询与更新字典记录',
  41: '元组（tuple）不可变特性与位置解包',
  42: '多重赋值（解包赋值）与无临时变量交换',
  43: 'zip() 并行配对遍历与等长校验',
  44: '集合（set）去重统计与 add/remove/discard',
  45: '集合运算：交集（&）、并集（|）与差集（-）',
  46: '函数定义 def 与函数调用机制',
  47: '形参、实参、默认参数、关键字参数与可变参数',
  48: 'return 返回值、print() 显示与 None 的区别',
  49: '局部作用域（Local）与全局作用域（Global）',
  50: '综合实战：函数复用、Docstring 文档与 Type Hints',
  51: '模块拆分与 import / from ... import 导入',
  52: '导入副作用与主入口 if __name__ == "__main__":',
  53: '标准库 datetime 与 timedelta 跨零点时间计算',
  54: 'venv 虚拟环境隔离与 Python 解释器选择',
  55: '综合实战：pip 包管理与 requirements.txt 依赖清单',
  56: '读懂 Traceback 异常回溯栈与常见异常类型',
  57: 'try / except / else / finally 与捕获具体异常',
  58: '主动抛出异常 raise 与函数参数校验',
  59: 'assert 断言与边界用例验证',
  60: '综合实战：unittest 单元测试与回归检查',
  61: '内存 vs 文件持久化与 pathlib.Path 路径对象',
  62: 'with open 上下文管理、UTF-8 编码与 r/w/a 模式',
  63: 'csv.DictReader 读取表格与字段类型转换',
  64: 'JSON 序列化（json.dump）与反序列化（json.load）',
  65: '综合实战：文件状态恢复与损坏/缺失异常处理',
  66: '面向对象基础：类（class）与实例（Instance）',
  67: '构造方法 __init__ 与实例属性初始化',
  68: '实例方法与 self 绑定机制',
  69: '类属性 vs 实例属性与类的继承（Inheritance）',
  70: '综合实战：对象组合与跨对象状态守恒核验',
  71: 'sqlite3 数据库连接、建表（CREATE TABLE）与主键',
  72: 'INSERT 插入数据、事务提交（commit）与回滚（rollback）',
  73: 'SELECT / WHERE 条件查询与防注入参数绑定',
  74: 'SQL 分组聚合统计：GROUP BY 与 COUNT',
  75: '综合实战：UNIQUE 唯一约束与防重复入账处理',
  76: 'HTTP API 请求（Request）与响应（Response）模型',
  77: 'HTTP 状态码（200/404/500）与业务状态字段区分',
  78: '解析响应 JSON 与深层嵌套字典取值',
  79: 'TimeoutError 超时异常处理与带时间戳缓存兜底',
  80: '综合实战：API 接口契约检查与异常状态验收',
  81: '列表推导式（List Comprehension）与半开区间筛选',
  82: 'sorted() 排序与 key 排序键函数',
  83: 'statistics.mean 均值陷阱与分时段汇总分析',
  84: '数据可视化：Matplotlib 柱状图对齐、零基线与单位标注',
  85: '综合实战：多指标排序与公开决策规则验收',
  86: '意图识别（intent）、槽位参数与任务单字典结构',
  87: '大模型输入输出契约与 Few-Shot 示例约束',
  88: '结构化输出、JSON 解析与必需字段严格校验',
  89: '多轮对话状态（state）维护与缺失信息追问补全',
  90: '综合实战：人工标注评测集与意图分类准确率评估',
  91: 'Agent 工具注册表（Registry）、用途描述与参数约定',
  92: '候选动作解析、只读白名单校验与受控分派执行',
  93: '工具返回值核验、数据溯源与冲突回退模板',
  94: 'Agent 有界执行循环（MAX_STEPS）与安全停止条件',
  95: '综合实战：城市服务 AI Agent 端到端全链路验收',
};

function cleanInline(text) {
  return text.replace(/<br\s*\/?>/gi, '').trim();
}

// Strip video storyboard / director cues so web readers see pure, clear tutorial prose
function cleanQuoteLine(raw) {
  const q = cleanInline(raw.replace(/^>\s*/, ''));
  // Drop pure video-editing director instructions
  if (/^停\s*3\s*秒/.test(q)) return null;
  if (/供上屏选用|不逐字朗读|剪辑时|画面只|镜头/.test(q)) return null;
  return q;
}

function parseMarkdownBlocks(body) {
  const codeBlocks = [];
  const lines = body.split('\n');
  const blocks = [];
  let inCode = false;
  let codeLang = 'python';
  let codeBuf = [];
  let paraBuf = [];
  let tableBuf = [];

  const flushPara = () => {
    if (paraBuf.length) {
      const joined = paraBuf.join('\n').trim();
      if (joined) blocks.push({ type: 'paragraph', text: joined });
      paraBuf = [];
    }
  };
  const flushTable = () => {
    if (tableBuf.length >= 2) {
      const rows = tableBuf
        .filter((r) => !/^\|\s*[-:]+/.test(r))
        .map((r) =>
          r
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim())
        );
      if (rows.length > 0) {
        blocks.push({ type: 'table', headers: rows[0], rows: rows.slice(1) });
      }
    }
    tableBuf = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith('```')) {
      flushPara();
      flushTable();
      if (!inCode) {
        inCode = true;
        codeLang = line.slice(3).trim() || 'python';
        codeBuf = [];
      } else {
        const code = codeBuf.join('\n');
        const idx = codeBlocks.length;
        if (codeLang === 'python' || codeLang === '') {
          codeBlocks.push(code);
        }
        blocks.push({ type: 'code', lang: codeLang, code, codeIndex: idx });
        inCode = false;
        codeBuf = [];
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(raw);
      continue;
    }
    if (line.startsWith('|')) {
      flushPara();
      tableBuf.push(line);
      continue;
    } else if (tableBuf.length) {
      flushTable();
    }

    if (line.startsWith('>')) {
      flushPara();
      const cleaned = cleanQuoteLine(line);
      if (cleaned) {
        blocks.push({ type: 'quote', text: cleaned, isPause: false });
      }
      continue;
    }

    if (line.trim() === '' || line.trim() === '---') {
      flushPara();
      continue;
    }

    paraBuf.push(line.trim());
  }
  flushPara();
  flushTable();

  return { blocks, codeBlocks };
}

function extractKeyTakeaway(summaryBlocks) {
  for (const b of summaryBlocks) {
    if (b.type === 'paragraph') {
      const m = b.text.match(/\*\*([^*]{8,})\*\*/);
      if (m) return m[1].trim();
    }
  }
  return '';
}

function buildPracticeSteps(episodeTitle, practiceSection, codeBlocks, isCapstone, workFile) {
  const steps = [];
  const mainCode = codeBlocks[0];
  const practiceCode = practiceSection?.blocks.find(
    (b) => b.type === 'code' && b.lang !== 'text'
  );

  if (mainCode) {
    steps.push({
      title: '观察并运行核心示例',
      desc: `先在右侧步进观察代码执行过程，再点击「运行代码」确认实际输出是否符合预期。`,
      code: mainCode.code,
      actionLabel: '载入核心示例',
    });
  }

  if (practiceCode && practiceCode.type === 'code') {
    steps.push({
      title: `动手做变式实验：${practiceSection.heading}`,
      desc: '先在脑中预测结果，再载入下方变式代码到实验室运行，对比你的预测和 Python 真实输出。',
      code: practiceCode.code,
      actionLabel: '载入变式实验',
    });
  } else {
    steps.push({
      title: `修改参数自己验证：${episodeTitle}`,
      desc: '试着改动实验室里的数字、字符串或条件边界，再点运行，确认你理解了背后的规则。',
    });
  }

  if (isCapstone && workFile) {
    steps.push({
      title: `验收本章完整作品 ${workFile}`,
      desc: `在代码实验室点击「载入 ${workFile}」运行完整脚本，并对照下方预期输出逐项核对边界情况。`,
    });
  } else {
    steps.push({
      title: '核对边界与避坑点',
      desc: '展开文末「避坑与边界」对照表，确认自己避开了本节最容易踩的坑，然后点击「标记完成」点亮进度。',
    });
  }

  return steps;
}

function parseEpisode(filePath, chapter) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const lines = raw.split('\n');

  const h1 = lines.find((l) => l.startsWith('# ')) || '';
  const h1Match = h1.match(/^#\s+(\d{3})[\s　]+(.+)$/);
  const code = h1Match ? h1Match[1] : path.basename(filePath, '.md');
  const id = parseInt(code, 10);
  const rawTitle = h1Match ? h1Match[2].trim() : h1.replace(/^#\s+/, '').trim();
  const title = EPISODE_TITLES[id] || rawTitle;

  const conceptsLine = lines.find((l) => l.startsWith('**本集知识点**')) || '';
  const conceptsRaw = cleanInline(conceptsLine.replace(/^\*\*本集知识点\*\*[\s　]*/, ''));
  const concepts = conceptsRaw
    .split(/[、，,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const taskLine = lines.find((l) => l.startsWith('**单集任务**')) || '';
  const task = cleanInline(taskLine.replace(/^\*\*单集任务\*\*[\s　]*/, ''));

  const [mainPart, reviewPart = ''] = raw.split(/\n##\s+评审核对\s*\n/);
  const sectionRegex = /^##\s+(\d{2})[\s　]+([0-9:–-]+)[\s　]+(.+)$/gm;
  const matches = [...mainPart.matchAll(sectionRegex)];

  const rawSections = [];
  const allCodeBlocks = [];

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const start = m.index + m[0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : mainPart.length;
    const body = mainPart.slice(start, end).trim();
    const parsed = parseMarkdownBlocks(body);
    const sectionNum = parseInt(m[1], 10);

    for (const c of parsed.codeBlocks) {
      allCodeBlocks.push({
        index: allCodeBlocks.length,
        sectionNum,
        sectionTitle: m[3].trim(),
        code: c,
      });
    }

    rawSections.push({
      num: sectionNum,
      heading: m[3].trim(),
      blocks: parsed.blocks,
    });
  }

  // Keep ONLY learner-useful notes (output verification & Python boundary/pitfalls);
  // strip video production cues ("独立观看", "画面", "剪辑时...")!
  const review = {};
  for (const rline of reviewPart.split('\n')) {
    const rm = rline.match(/^-\s+\*\*(.+?)\*\*[\s　]+(.+)$/);
    if (rm) {
      const k = rm[1].trim();
      const v = rm[2].trim();
      if (k.includes('输出')) review.output = v;
      else if (k.includes('边界')) review.boundary = v;
    }
  }

  const introSec = rawSections.find((s) => s.num === 1);
  const lessonSections = rawSections.filter((s) => s.num >= 2 && s.num <= 4);
  const practiceSection = rawSections.find((s) => s.num === 5) ?? null;
  const summarySection = rawSections.find((s) => s.num === 6) ?? null;

  const introText =
    introSec?.blocks
      .filter((b) => b.type === 'paragraph')
      .map((b) => b.text)
      .join(' ') || '';

  const keyTakeaway = summarySection ? extractKeyTakeaway(summarySection.blocks) : '';
  const isCapstone = id % 5 === 0;
  const practiceSteps = buildPracticeSteps(
    title,
    practiceSection,
    allCodeBlocks,
    isCapstone,
    chapter.workFile
  );

  return {
    id,
    code,
    chapterId: chapter.id,
    chapterSlug: chapter.slug,
    stageId: chapter.stageId,
    isCapstone,
    title,
    conceptsRaw,
    concepts,
    task,
    introText,
    keyTakeaway,
    lessonSections,
    practiceSection,
    summarySection,
    practiceSteps,
    codeBlocks: allCodeBlocks,
    review,
  };
}

function main() {
  if (!fs.existsSync(SOURCE_ROOT)) {
    console.error(`Source curriculum folder not found: ${SOURCE_ROOT}`);
    process.exit(1);
  }

  const chapters = [];
  const episodes = [];

  for (const ch of CHAPTER_META) {
    const chDir = path.join(SOURCE_ROOT, ch.slug);
    const workPath = path.join(chDir, ch.workFile);
    const workCode = fs.existsSync(workPath)
      ? fs.readFileSync(workPath, 'utf-8').trimEnd()
      : '';

    const startEp = (ch.id - 1) * 5 + 1;
    const epIds = [];
    for (let ep = startEp; ep < startEp + 5; ep++) {
      const epCode = String(ep).padStart(3, '0');
      const epPath = path.join(chDir, `${epCode}.md`);
      const parsed = parseEpisode(epPath, ch);
      episodes.push(parsed);
      epIds.push(ep);
    }

    chapters.push({
      ...ch,
      startEp,
      endEp: startEp + 4,
      episodeIds: epIds,
      workCode,
      conceptsSummary: episodes
        .filter((e) => e.chapterId === ch.id)
        .map((e) => e.concepts[0])
        .filter(Boolean)
        .join(' · '),
    });
  }

  const outDir = path.join(PROJECT_ROOT, 'src', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'curriculum.json');

  const payload = {
    generatedAt: new Date().toISOString(),
    totalChapters: chapters.length,
    totalEpisodes: episodes.length,
    stages: STAGES,
    chapters,
    episodes,
  };

  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf-8');
  console.log(
    `Synced ${chapters.length} chapters & ${episodes.length} tutorial episodes -> ${path.relative(PROJECT_ROOT, outPath)}`
  );
}

main();
