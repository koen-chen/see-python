import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const TEXTBOOK_DIR = path.join(PROJECT_ROOT, 'docs', 'textbook');

const STAGES = [
  {
    id: 1,
    name: '第一阶段 · 入门基础与条件判断',
    subtitle: '输出与变量、运算符、字符串与输入输出、布尔值与条件分支',
    range: '001–020',
    badge: '入门基础',
    goal: '能看懂并写出带变量、算术、文字处理和条件分支的基础 Python 程序',
  },
  {
    id: 2,
    name: '第二阶段 · 循环控制与四大核心容器',
    subtitle: 'for/while 循环，以及 list、dict、tuple、set 四大内置数据结构',
    range: '021–045',
    badge: '循环与容器',
    goal: '能用循环自动处理重复工作，并为不同数据场景选用合适容器',
  },
  {
    id: 3,
    name: '第三阶段 · 函数、工程化与面向对象',
    subtitle: '函数封装、模块与标准库、异常处理与测试、文件读写、类与对象',
    range: '046–070',
    badge: '工程与类',
    goal: '能写出模块化、容错、可持久化存盘并用类组织的规范程序',
  },
  {
    id: 4,
    name: '第四阶段 · 高效进阶与综合应用',
    subtitle: '推导式与正则、HTTP API 调用、数据统计可视化与迷你 AI 助手',
    range: '071–090',
    badge: '进阶实战',
    goal: '掌握 Pythonic 高效写法，独立串联真实数据、接口与 AI 助手项目',
  },
];

const CHAPTER_META = [
  { id: 1, slug: '01-bakery', stageId: 1, workFile: 'bakery_bill.py', engine: 'memory-pointer', icon: 'bakery' },
  { id: 2, slug: '02-checkout', stageId: 1, workFile: 'checkout.py', engine: 'expression-branch', icon: 'cashier' },
  { id: 3, slug: '03-kiosk', stageId: 1, workFile: 'coffee_kiosk.py', engine: 'memory-pointer', icon: 'kiosk' },
  { id: 4, slug: '04-delivery', stageId: 1, workFile: 'dessert_delivery.py', engine: 'expression-branch', icon: 'delivery' },
  { id: 5, slug: '05-streetlights', stageId: 2, workFile: 'streetlights.py', engine: 'loop-stepper', icon: 'lamp' },
  { id: 6, slug: '06-shuttle', stageId: 2, workFile: 'bus_dispatch.py', engine: 'loop-stepper', icon: 'bus' },
  { id: 7, slug: '07-boarding-list', stageId: 2, workFile: 'boarding_queue.py', engine: 'container-lab', icon: 'queue' },
  { id: 8, slug: '08-pet-station', stageId: 2, workFile: 'pet_station.py', engine: 'container-lab', icon: 'card' },
  { id: 9, slug: '09-starlight-cinema', stageId: 2, workFile: 'starlight_cinema.py', engine: 'container-lab', icon: 'map' },
  { id: 10, slug: '10-ticket-machine', stageId: 3, workFile: 'ticket_machine.py', engine: 'call-stack', icon: 'hall' },
  { id: 11, slug: '11-maker-workshop', stageId: 3, workFile: 'maker_tools.py', engine: 'call-stack', icon: 'toolbox' },
  { id: 12, slug: '12-repair-station', stageId: 3, workFile: 'safe_checker.py', engine: 'call-stack', icon: 'shield' },
  { id: 13, slug: '13-library-files', stageId: 3, workFile: 'library_log.py', engine: 'storage-object', icon: 'archive' },
  { id: 14, slug: '14-bike-station', stageId: 3, workFile: 'bike_station.py', engine: 'storage-object', icon: 'bike' },
  { id: 15, slug: '15-parcel-sorter', stageId: 4, workFile: 'parcel_sorter.py', engine: 'api-chart', icon: 'database' },
  { id: 16, slug: '16-signal-tower', stageId: 4, workFile: 'signal_board.py', engine: 'api-chart', icon: 'board' },
  { id: 17, slug: '17-weather-roof', stageId: 4, workFile: 'weather_stats.py', engine: 'api-chart', icon: 'chart' },
  { id: 18, slug: '18-tech-hq', stageId: 4, workFile: 'tech_hq_assistant.py', engine: 'agent-pipeline', icon: 'robot' },
];

const STAGE_TAGS = ['① 概念入门', '② 核心规则', '③ 进阶用法', '④ 深入机制', '⑤ 综合实战'];

function parseBlocks(md) {
  const lines = md.split('\n');
  const paragraphs = [];
  const bullets = [];
  let table = null;
  const codeBlocks = [];

  let i = 0;
  let paraBuf = [];
  const flushPara = () => {
    if (paraBuf.length > 0) {
      const text = paraBuf.join(' ').trim();
      if (text) paragraphs.push(text);
      paraBuf = [];
    }
  };

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (trimmed.startsWith('```')) {
      flushPara();
      const lang = trimmed.slice(3).trim() || 'text';
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        buf.push(lines[i]);
        i++;
      }
      codeBlocks.push({ lang, code: buf.join('\n').trimEnd() });
      i++;
      continue;
    }

    if (trimmed.startsWith('|')) {
      flushPara();
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const rows = tableLines
        .filter((l) => !/^\|\s*[-:]+/.test(l))
        .map((l) =>
          l
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim())
        );
      if (rows.length >= 2) {
        table = { headers: rows[0], rows: rows.slice(1) };
      }
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      flushPara();
      bullets.push(trimmed.replace(/^[-*]\s+/, '').trim());
      i++;
      continue;
    }

    if (trimmed.startsWith('>')) {
      flushPara();
      const q = trimmed.replace(/^>\s*/, '').trim();
      if (q) paragraphs.push(q);
      i++;
      continue;
    }

    if (trimmed === '' || trimmed === '---' || trimmed === '运行输出：') {
      flushPara();
      i++;
      continue;
    }

    paraBuf.push(trimmed);
    i++;
  }
  flushPara();

  // Pair python code blocks with immediately following text output blocks
  const pairedCodes = [];
  for (let c = 0; c < codeBlocks.length; c++) {
    const blk = codeBlocks[c];
    if (blk.lang === 'python' || blk.lang === 'bash' || blk.lang === 'shell') {
      const next = codeBlocks[c + 1];
      if (next && next.lang === 'text') {
        pairedCodes.push({ code: blk.code, output: next.code });
        c++;
      } else {
        pairedCodes.push({ code: blk.code, output: undefined });
      }
    }
  }

  return { paragraphs, bullets, table, pairedCodes };
}

function parseMistakes(md) {
  const mistakes = [];
  const chunks = md.split(/(?=\*\*坑[^*]*\*\*)/).filter((c) => c.trim());

  for (const chunk of chunks) {
    const titleM = chunk.match(/^\*\*坑[^：:]*[：:]\s*([^*]+)\*\*/);
    const title = titleM ? titleM[1].trim() : '常见易错点';
    const codeM = chunk.match(/```python\n([\s\S]*?)```/);
    const quoteLines = [...chunk.matchAll(/^>\s*(.+)$/gm)].map((m) => m[1].trim());
    let reason = quoteLines.join(' ').replace(/^\*\*为什么会错？\*\*\s*/, '').trim();

    const bodyWithoutTitle = chunk.replace(/^\*\*坑[^*]+\*\*\s*/, '').trim();
    const proseWithoutCode = bodyWithoutTitle
      .replace(/```[\s\S]*?```/g, '')
      .split('\n')
      .map((l) => l.replace(/^>\s*/, '').replace(/^[-*]\s+/, '• ').trim())
      .filter(Boolean)
      .join(' ');

    let wrongCode = '';
    let rightCode = '';
    if (codeM) {
      const rawCode = codeM[1].trim();
      const splitIdx = rawCode.search(/^#\s*✅/m);
      if (splitIdx !== -1) {
        wrongCode = rawCode.slice(0, splitIdx).trim();
        rightCode = rawCode.slice(splitIdx).trim();
      } else {
        wrongCode = rawCode;
      }
      if (!reason) {
        const wrongComment = wrongCode.match(/^#\s*❌[^\n]*?[（(]([^）)]+)[）)]/m);
        const colonComment = wrongCode.match(/^#\s*❌[^：:]*[：:]\s*(.+)$/m);
        reason =
          proseWithoutCode ||
          wrongComment?.[1]?.trim() ||
          colonComment?.[1]?.trim() ||
          '对照上下两段写法，留意语法细节与执行顺序的差异。';
      }
    } else if (!reason) {
      reason = proseWithoutCode;
    }

    if (wrongCode || rightCode || reason) {
      mistakes.push({
        title,
        wrongCode,
        rightCode,
        reason,
      });
    }
  }

  return mistakes;
}

function parseQuiz(md) {
  const lines = md.split('\n');
  const promptParts = [];
  const codeBlocks = [];
  const options = [];
  let inCode = false;
  let codeBuf = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      if (!inCode) {
        inCode = true;
        codeBuf = [];
      } else {
        inCode = false;
        const block = codeBuf.join('\n').replace(/^\n+|\n+$/g, '');
        if (block) codeBlocks.push(block);
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(line);
      continue;
    }

    const optM = trimmed.match(/^-\s+(?:\*\*)?([A-D])\.\s*(.+)$/);
    if (optM) {
      const id = optM[1].toLowerCase();
      let rest = optM[2].trim();
      const isCorrect = rest.includes('✅');

      // Split label and feedback cleanly
      let label = rest;
      let feedback = '';

      if (isCorrect) {
        const parts = rest.split(/✅\s*[—–-]*\s*/);
        label = parts[0].replace(/\*\*/g, '').trim();
        feedback = parts[1]
          ? `✅ ${parts[1].replace(/\*\*/g, '').trim()}`
          : '✅ 回答正确！掌握得很扎实。';
      } else {
        const parenM = rest.match(/^(.+?)\s*[（(]([^）)]+)[）)]\s*$/);
        if (parenM) {
          label = parenM[1].replace(/\*\*/g, '').replace(/❌/g, '').trim();
          const fb = parenM[2].replace(/❌/g, '').trim();
          feedback = `❌ ${fb}`;
        } else {
          label = rest.replace(/\*\*/g, '').replace(/❌/g, '').trim();
          feedback = '❌ 再对照本节核心规则想一想哦，提示就在上面的示例里。';
        }
      }

      options.push({ id, label: `${optM[1]}. ${label}`, isCorrect, feedback });
      continue;
    }

    if (trimmed) {
      promptParts.push(trimmed);
    }
  }

  if (options.length < 2) return null;
  if (!options.some((o) => o.isCorrect)) {
    options[0].isCorrect = true;
  }

  const code = codeBlocks.length > 0 ? codeBlocks.join('\n\n') : undefined;
  return {
    prompt: promptParts.join('\n'),
    ...(code ? { code } : {}),
    options,
  };
}

function buildStarterFromSolution(solutionCode) {
  const lines = solutionCode.split('\n');
  // Keep initial data setup lines (top assignments/imports) and turn logic/print into TODO prompt
  const kept = [];
  for (const line of lines) {
    if (
      kept.length < 3 &&
      (/^(import |from )/.test(line) || /^[a-zA-Z_]\w*\s*=\s*[^=]/.test(line)) &&
      !line.includes('print(')
    ) {
      kept.push(line);
    } else {
      break;
    }
  }
  if (kept.length > 0 && kept.length < lines.length) {
    return `${kept.join('\n')}\n# 请在下方补全你的代码，并点击「运行代码」验证输出\n`;
  }
  return `# 请根据左侧题目要求编写 Python 代码，并点击「运行代码」验证输出\n`;
}

function parseExercise(md, epCode, epTitle) {
  const parsed = parseBlocks(md);
  const goal = parsed.paragraphs.join(' ') || `完成「${epTitle}」动手练习。`;
  const firstPair = parsed.pairedCodes[0];
  if (!firstPair) return null;

  const solutionCode = firstPair.code.replace(/^#\s*参考答案\s*\n/, '').trim();
  const expectedOutput = (firstPair.output ?? '').trim();
  const starterCode = buildStarterFromSolution(solutionCode);

  return {
    id: `ex-${epCode}-1`,
    title: `动手小练习 · ${epTitle}`,
    goal,
    starterCode,
    solutionCode,
    expectedOutput,
  };
}

function extractSyntaxCards(epTitle, sections) {
  const cards = [];
  const seen = new Set();

  // Pull backticked syntax items from lesson title and section headings/bullets
  const addCard = (syntax, meaning) => {
    const clean = syntax.trim();
    if (!clean || seen.has(clean) || cards.length >= 4) return;
    seen.add(clean);
    cards.push({ syntax: clean, meaning });
  };

  for (const sec of sections) {
    const headingClean = sec.heading.replace(/^\d+\.\s*/, '').trim();
    const ticks = [...headingClean.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    if (ticks.length > 0) {
      addCard(ticks.join(' / '), headingClean.replace(/`[^`]+`/g, (m) => m.slice(1, -1)));
    } else if (sec.code?.code) {
      const firstLine = sec.code.code
        .split('\n')
        .find((l) => l.trim() && !l.trim().startsWith('#'));
      if (firstLine) {
        addCard(firstLine.trim().slice(0, 42), headingClean);
      }
    }
  }

  if (cards.length === 0) {
    const titleTicks = [...epTitle.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    if (titleTicks.length > 0) {
      addCard(titleTicks.join(' / '), epTitle.replace(/`/g, ''));
    } else {
      addCard(epTitle, '本节核心语法与应用要点');
    }
  }

  return cards;
}

function main() {
  const chapters = [];
  const episodes = [];
  const chapterGuides = {};
  const lessons = {};
  const quizzes = {};

  for (const meta of CHAPTER_META) {
    const chCode = String(meta.id).padStart(2, '0');
    const filePath = path.join(TEXTBOOK_DIR, `ch${chCode}.md`);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing chapter markdown: ${filePath}`);
    }
    const raw = fs.readFileSync(filePath, 'utf-8');

    const h1M = raw.match(/^#\s+第\s*\d+\s*章\s*·\s*(.+)$/m);
    const chapterName = h1M ? h1M[1].trim() : `第 ${chCode} 章`;

    const sceneLine = raw.match(/^>\s*\*\*3D 生活场景\*\*[：:]\s*(.+)$/m)?.[1]?.trim() ?? '';
    const zone = sceneLine.split(/[（(]/)[0].trim() || `场景 ${chCode}`;
    const prerequisites =
      raw.match(/^>\s*\*\*前置知识\*\*[：:]\s*(.+)$/m)?.[1]?.trim() ?? '已掌握前面章节基础语法。';
    const chapterGoal =
      raw.match(/^>\s*\*\*本章目标\*\*[：:]\s*(.+)$/m)?.[1]?.trim() ?? '';
    const keyMentalModel =
      raw.match(/^>\s*\*\*核心心智模型\*\*[：:]\s*(.+)$/m)?.[1]?.trim() ?? chapterGoal;

    const lessonSplits = raw.split(/(?=^##\s+\d{3}\s+·)/m).slice(1);
    if (lessonSplits.length !== 5) {
      throw new Error(`Expected 5 lessons in ch${chCode}.md, got ${lessonSplits.length}`);
    }

    const epIds = [];
    const learningPath = [];
    let chapterWorkCode = '';
    const chapterConceptsList = [];

    for (let li = 0; li < lessonSplits.length; li++) {
      const part = lessonSplits[li];
      const h2M = part.match(/^##\s+(\d{3})\s+·\s+(.+)$/m);
      const epCode = h2M[1];
      const epId = parseInt(epCode, 10);
      const epTitle = h2M[2].trim();
      const isCapstone = li === 4;

      epIds.push(epId);
      chapterConceptsList.push(epTitle.split(/[：:]/)[0].replace(/`/g, '').trim());

      // Split into ### subsections
      const subParts = part.split(/(?=^###\s+)/m).slice(1);
      let introPara = '';
      const teachingSections = [];
      let mistakes = [];
      let quiz = null;
      let exercise = null;
      let reviewBullets = [];
      const allCodeBlocks = [];

      for (const sp of subParts) {
        const shM = sp.match(/^###\s+(.+)$/m);
        if (!shM) continue;
        const heading = shM[1].trim();
        const body = sp.slice(shM[0].length).trim();

        if (heading.includes('画面感引入') || heading.includes('场景任务')) {
          introPara = parseBlocks(body).paragraphs.join(' ');
        } else if (heading.includes('最常踩')) {
          mistakes = parseMistakes(body);
        } else if (heading.includes('随堂小测')) {
          quiz = parseQuiz(body);
        } else if (heading.includes('动手小练习')) {
          exercise = parseExercise(body, epCode, epTitle);
        } else if (heading.includes('核心回顾')) {
          reviewBullets = parseBlocks(body).bullets;
        } else {
          const parsed = parseBlocks(body);
          for (const pc of parsed.pairedCodes) {
            allCodeBlocks.push({
              index: allCodeBlocks.length,
              sectionNum: teachingSections.length + 1,
              sectionTitle: heading,
              code: pc.code,
            });
          }

          if (parsed.pairedCodes.length <= 1) {
            teachingSections.push({
              heading,
              paragraphs: parsed.paragraphs.length ? parsed.paragraphs : undefined,
              bullets: parsed.bullets.length ? parsed.bullets : undefined,
              table: parsed.table ?? undefined,
              code: parsed.pairedCodes[0]
                ? {
                    caption: heading.replace(/^\d+\.\s*/, ''),
                    code: parsed.pairedCodes[0].code,
                    output: parsed.pairedCodes[0].output,
                  }
                : undefined,
            });
          } else {
            // Preserve all code blocks inside the subsection cleanly
            teachingSections.push({
              heading,
              paragraphs: parsed.paragraphs.length ? parsed.paragraphs : undefined,
              bullets: parsed.bullets.length ? parsed.bullets : undefined,
              table: parsed.table ?? undefined,
              code: {
                caption: `${heading.replace(/^\d+\.\s*/, '')}（示例 1）`,
                code: parsed.pairedCodes[0].code,
                output: parsed.pairedCodes[0].output,
              },
            });
            for (let k = 1; k < parsed.pairedCodes.length; k++) {
              teachingSections.push({
                heading: `${heading}（续 ${k}）`,
                code: {
                  caption: `${heading.replace(/^\d+\.\s*/, '')}（示例 ${k + 1}）`,
                  code: parsed.pairedCodes[k].code,
                  output: parsed.pairedCodes[k].output,
                },
              });
            }
          }
        }
      }

      if (isCapstone && allCodeBlocks.length > 0) {
        chapterWorkCode = allCodeBlocks[0].code;
      }

      const syntaxCards = extractSyntaxCards(epTitle, teachingSections);
      const objectives = teachingSections
        .slice(0, 3)
        .map((s) => `掌握「${s.heading.replace(/^\d+\.\s*/, '')}」的用法与运行过程`);
      if (objectives.length < 2 && exercise) {
        objectives.push(`独立完成「${epTitle}」的动手编程验证`);
      }

      const takeaway =
        reviewBullets.length > 0
          ? reviewBullets.map((b) => b.replace(/\*\*/g, '')).join('；')
          : introPara || `吃透「${epTitle}」的核心规则并避开常见误区。`;

      lessons[epId] = {
        episodeId: epId,
        summaryOneLiner: introPara || `循序渐进掌握「${epTitle}」。`,
        cityConnection: `3D 场景「${zone}」：${sceneLine || introPara}`,
        objectives,
        syntaxCards,
        sections: teachingSections,
        mistakes,
        exercises: exercise ? [exercise] : [],
        takeaway,
      };

      if (quiz) {
        quizzes[epId] = quiz;
      }

      learningPath.push({
        episodeId: epId,
        stageTag: STAGE_TAGS[li] ?? `第 ${li + 1} 节`,
        focus: epTitle,
      });

      episodes.push({
        id: epId,
        code: epCode,
        chapterId: meta.id,
        chapterSlug: meta.slug,
        stageId: meta.stageId,
        isCapstone,
        title: epTitle,
        conceptsRaw: syntaxCards.map((c) => c.syntax).join('、'),
        concepts: syntaxCards.map((c) => c.syntax),
        task: introPara,
        introText: introPara,
        keyTakeaway: takeaway,
        lessonSections: [],
        practiceSection: null,
        summarySection: null,
        practiceSteps: exercise
          ? [
              {
                title: exercise.title,
                desc: exercise.goal,
                code: exercise.starterCode,
                actionLabel: '载入练习模板',
              },
            ]
          : [],
        codeBlocks: allCodeBlocks,
        review: {
          output: exercise?.expectedOutput
            ? `运行练习参考代码后预期输出：\n${exercise.expectedOutput}`
            : undefined,
          boundary: mistakes[0]?.reason,
        },
      });
    }

    chapterGuides[meta.id] = {
      chapterId: meta.id,
      prerequisites,
      mentorIntro: `${chapterGoal} 本章在「${zone}」3D 生活场景中边演示边写代码。`,
      keyMentalModel: keyMentalModel.replace(/\*\*/g, ''),
      learningPath,
      milestoneOutcome: `独立完成 ${meta.workFile}，扎实掌握「${chapterName}」。`,
    };

    chapters.push({
      ...meta,
      name: chapterName,
      zone,
      startEp: epIds[0],
      endEp: epIds[epIds.length - 1],
      episodeIds: epIds,
      workCode: chapterWorkCode,
      conceptsSummary: chapterConceptsList.join(' · '),
    });
  }

  const curriculumPath = path.join(PROJECT_ROOT, 'src', 'data', 'curriculum.json');
  const generatedPath = path.join(
    PROJECT_ROOT,
    'src',
    'data',
    'textbook',
    'generatedTextbook.json'
  );

  const curriculumPayload = {
    generatedAt: new Date().toISOString(),
    totalChapters: chapters.length,
    totalEpisodes: episodes.length,
    stages: STAGES,
    chapters,
    episodes,
  };

  const textbookPayload = {
    generatedAt: new Date().toISOString(),
    chapterGuides,
    lessons,
    quizzes,
  };

  fs.writeFileSync(curriculumPath, JSON.stringify(curriculumPayload, null, 2), 'utf-8');
  fs.writeFileSync(generatedPath, JSON.stringify(textbookPayload, null, 2), 'utf-8');

  console.log(
    `Synced ${chapters.length} chapters, ${episodes.length} episodes, ${Object.keys(lessons).length} textbook lessons, ${Object.keys(quizzes).length} quizzes!`
  );
}

main();
