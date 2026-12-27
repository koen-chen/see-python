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

function parseMarkdownBlocks(body) {
  const codeBlocks = [];
  const lines = body.split('\n');
  const blocks = [];
  let inCode = false;
  let codeLang = 'python';
  let codeBuf = [];
  let paraBuf = [];
  let tableBuf = [];
  let pausePrompt = null;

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
      const q = cleanInline(line.replace(/^>\s*/, ''));
      if (q.includes('停 3 秒')) {
        pausePrompt = pausePrompt ? `${pausePrompt}\n${q}` : q;
      }
      blocks.push({ type: 'quote', text: q, isPause: q.includes('停 3 秒') });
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

  return { blocks, codeBlocks, pausePrompt };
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

  const sections = [];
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

    sections.push({
      num: sectionNum,
      timeRange: m[2].trim(),
      heading: m[3].trim(),
      blocks: parsed.blocks,
      pausePrompt: parsed.pausePrompt,
    });
  }

  const review = {};
  for (const rline of reviewPart.split('\n')) {
    const rm = rline.match(/^-\s+\*\*(.+?)\*\*[\s　]+(.+)$/);
    if (rm) {
      const k = rm[1].trim();
      const v = rm[2].trim();
      if (k.includes('独立')) review.standalone = v;
      else if (k.includes('输出')) review.output = v;
      else if (k.includes('边界')) review.boundary = v;
    }
  }

  const introSection = sections.find((s) => s.num === 1);
  const introText =
    introSection?.blocks.find((b) => b.type === 'paragraph')?.text || '';

  return {
    id,
    code,
    chapterId: chapter.id,
    chapterSlug: chapter.slug,
    stageId: chapter.stageId,
    isCapstone: id % 5 === 0,
    title,
    conceptsRaw,
    concepts,
    task,
    introText,
    sections,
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
    `Synced ${chapters.length} chapters & ${episodes.length} episodes -> ${path.relative(PROJECT_ROOT, outPath)}`
  );
}

main();
