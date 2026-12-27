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
    name: '第一阶段 · 让市集开张',
    subtitle: '记录、计算、接单、判断',
    range: '001–020',
    badge: '市集启蒙',
    goal: '能解释为什么票号 02 要保留零，数量 02 却可以参与计算',
  },
  {
    id: 2,
    name: '第二阶段 · 从单人到全城',
    subtitle: '重复执行，按顺序、编号或范围查找',
    range: '021–045',
    badge: '街道与公交',
    goal: '能为候车队、乘客卡和两条线路分别选择合适的数据结构',
  },
  {
    id: 3,
    name: '第三阶段 · 从脚本到系统',
    subtitle: '复用、排错、跨天保存、隔离各站状态',
    range: '046–070',
    badge: '窗口与车站',
    goal: '能模拟跨站借还，用测试证明车没有凭空增加或消失',
  },
  {
    id: 4,
    name: '第四阶段 · 从记录到行动',
    subtitle: '查证、分析、追问、调用工具',
    range: '071–095',
    badge: '数据与 Agent',
    goal: '能指出回答依据哪条记录，遇到缺失数据能解释为什么答不了',
  },
];

const CHAPTER_META = [
  { id: 1, slug: '01-bakery', stageId: 1, name: '面包店开张了', zone: '菠萝包面包店', workFile: 'inventory.py', engine: 'memory-pointer', icon: 'bakery' },
  { id: 2, slug: '02-checkout', stageId: 1, name: '收银台第一次结账', zone: '街角收银台', workFile: 'checkout.py', engine: 'expression-branch', icon: 'cashier' },
  { id: 3, slug: '03-kiosk', stageId: 1, name: '自助取餐机', zone: '市集服务台', workFile: 'kiosk.py', engine: 'memory-pointer', icon: 'kiosk' },
  { id: 4, slug: '04-rules', stageId: 1, name: '城市第一条规则', zone: '配送服务站', workFile: 'delivery_rule.py', engine: 'expression-branch', icon: 'delivery' },
  { id: 5, slug: '05-streetlights', stageId: 2, name: '点亮整条街', zone: '沿河灯带', workFile: 'streetlights.py', engine: 'loop-stepper', icon: 'lamp' },
  { id: 6, slug: '06-shuttle', stageId: 2, name: '第一班接驳车', zone: '公交总站', workFile: 'shuttle.py', engine: 'loop-stepper', icon: 'bus' },
  { id: 7, slug: '07-boarding-list', stageId: 2, name: '排队上车的人', zone: '公交站台', workFile: 'boarding_list.py', engine: 'container-lab', icon: 'queue' },
  { id: 8, slug: '08-resident-card', stageId: 2, name: '居民服务档案', zone: '市民中心', workFile: 'resident_card.py', engine: 'container-lab', icon: 'card' },
  { id: 9, slug: '09-transfer-map', stageId: 2, name: '画出城市地图', zone: '街区地图室', workFile: 'transfer_map.py', engine: 'container-lab', icon: 'map' },
  { id: 10, slug: '10-fare-function', stageId: 3, name: '服务窗口共用一本手册', zone: '城市服务大厅', workFile: 'fare_service.py', engine: 'call-stack', icon: 'hall' },
  { id: 11, slug: '11-service-cli', stageId: 3, name: '城市工具库', zone: '工程工作间', workFile: 'terminal.py', engine: 'call-stack', icon: 'toolbox' },
  { id: 12, slug: '12-fare-tests', stageId: 3, name: '开门前的故障演习', zone: '市政检修室', workFile: 'fare_checked.py', engine: 'call-stack', icon: 'shield' },
  { id: 13, slug: '13-shift-log', stageId: 3, name: '让城市记住昨天', zone: '城市档案馆', workFile: 'shift_log.py', engine: 'storage-object', icon: 'archive' },
  { id: 14, slug: '14-bike-stations', stageId: 3, name: '给每一站自己的状态', zone: '双站单车网', workFile: 'bike_network.py', engine: 'storage-object', icon: 'bike' },
  { id: 15, slug: '15-trip-ledger', stageId: 4, name: '查清每一次借还', zone: '借还台账库', workFile: 'trip_ledger.py', engine: 'storage-object', icon: 'database' },
  { id: 16, slug: '16-station-board', stageId: 4, name: '接入全城站况', zone: '全城站况牌', workFile: 'station_board.py', engine: 'api-chart', icon: 'board' },
  { id: 17, slug: '17-rebalance-chart', stageId: 4, name: '哪一站需要补车', zone: '调度分析室', workFile: 'rebalance.py', engine: 'api-chart', icon: 'chart' },
  { id: 18, slug: '18-inquiry-clerk', stageId: 4, name: '听懂一句居民请求', zone: '智能问询窗口', workFile: 'inquiry_clerk.py', engine: 'agent-pipeline', icon: 'chat' },
  { id: 19, slug: '19-city-agent', stageId: 4, name: '机器人第一次独立值班', zone: '城市服务总台', workFile: 'city_agent.py', engine: 'agent-pipeline', icon: 'robot' },
];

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
  const title = h1Match ? h1Match[2].trim() : h1.replace(/^#\s+/, '').trim();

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
