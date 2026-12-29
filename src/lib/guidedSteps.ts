import type {
  Chapter,
  ChapterGuide,
  Episode,
  GuidedStep,
  PauseQuiz,
  TextbookLesson,
} from '../types';

function buildProgressiveGuidedSteps(
  episode: Episode,
  chapter: Chapter,
  textbook?: TextbookLesson,
  chapterGuide?: ChapterGuide,
  quiz?: PauseQuiz
): GuidedStep[] {
  if (!textbook) {
    const firstCode = episode.codeBlocks[0]?.code ?? chapter.workCode ?? '';
    return [
      {
        id: `g-${episode.code}-1`,
        phase: 'concept',
        badge: '第 1 步 · 核心概念',
        title: episode.title,
        explain: episode.task || `本节核心知识点：${episode.conceptsRaw}。`,
        actionCode: firstCode,
        robotSay: `先明确本节核心知识点「${episode.title}」，再到代码台亲自验证！`,
      },
    ];
  }

  const steps: GuidedStep[] = [];
  const stepRole = chapterGuide?.learningPath.find((r) => r.episodeId === episode.id);
  const totalSections = textbook.sections.length;

  // Step 1: Mentor overview, objectives & complete syntax map
  steps.push({
    id: `g-${episode.code}-overview`,
    phase: 'concept',
    badge: `第 1 步 · ${stepRole?.stageTag ?? '课前导学'}`,
    title: episode.title,
    explain: textbook.summaryOneLiner,
    mentorTip: chapterGuide
      ? `本章心智模型：${chapterGuide.keyMentalModel}`
      : undefined,
    objectives: textbook.objectives,
    syntaxCards: textbook.syntaxCards,
    robotSay: textbook.cityConnection,
  });

  // Steps 2..(1 + totalSections): Full progressive walkthrough of EVERY textbook section
  const sectionStageLabels = ['概念入门', '深入规则', '原理进阶', '拓展深化'];
  textbook.sections.forEach((sec, idx) => {
    const stepNum = steps.length + 1;
    const stageLabel = sectionStageLabels[idx] ?? `第 ${idx + 1} 讲`;
    const mainPara =
      sec.paragraphs?.[0] ??
      (sec.bullets?.length
        ? '对照下方核心要点，逐条理清本节的语法规则：'
        : '结合下方对照表与示例代码，一步步拆解执行过程：');
    const extraParas = sec.paragraphs ? sec.paragraphs.slice(1) : undefined;

    steps.push({
      id: `g-${episode.code}-sec-${idx + 1}`,
      phase: idx === 0 ? 'concept' : idx === totalSections - 1 ? 'try' : 'observe',
      badge: `第 ${stepNum} 步 · ${stageLabel}`,
      title: sec.heading,
      explain: mainPara,
      extraParagraphs: extraParas && extraParas.length > 0 ? extraParas : undefined,
      bullets: sec.bullets,
      table: sec.table,
      codePreview: sec.code
        ? {
            caption: sec.code.caption,
            code: sec.code.code,
            output: sec.code.output,
          }
        : undefined,
      actionCode: sec.code?.code,
      robotSay:
        idx === 0
          ? `第 ${stepNum} 步先打牢基础！顺着代码从上往下读，预测一下输出再点运行验证。`
          : `第 ${stepNum} 步再往前走一小步！看清规则细节，随时点右侧代码台改参数试试。`,
    });
  });

  // Step N-1: Full mentor mistake dissection
  if (textbook.mistakes.length > 0) {
    const stepNum = steps.length + 1;
    steps.push({
      id: `g-${episode.code}-mistakes`,
      phase: 'try',
      badge: `第 ${stepNum} 步 · 导师避坑`,
      title: `避坑精讲：解剖本节最常见的 ${textbook.mistakes.length} 个坑`,
      explain:
        '真正吃透一条语法，不仅要知道怎么写对，更要看清**错在哪、Python 为什么这样处理**。对照下面每组分析：',
      mistakesList: textbook.mistakes,
      robotSay: `第 ${stepNum} 步帮你提前避雷！把这 ${textbook.mistakes.length} 个常见坑过一遍，写代码就能少踩弯路。`,
    });
  }

  // Final Step: Interactive diagnostic quiz + hands-on coding exercise + takeaway
  const primaryExercise = textbook.exercises[0];
  const finalNum = steps.length + 1;
  steps.push({
    id: `g-${episode.code}-challenge`,
    phase: 'challenge',
    badge: episode.isCapstone
      ? `第 ${finalNum} 步 · 本章实战`
      : `第 ${finalNum} 步 · 随堂通关`,
    title: quiz ? '随堂小测与动手练习' : primaryExercise?.title ?? '复盘总结与通关',
    explain: `**本节核心心法**：${textbook.takeaway}`,
    quickQuiz: quiz,
    mentorTip: primaryExercise
      ? `动手挑战 · ${primaryExercise.title}：${primaryExercise.goal}`
      : undefined,
    actionCode:
      primaryExercise?.starterCode ??
      (episode.isCapstone && chapter.workCode
        ? chapter.workCode
        : textbook.sections.find((s) => s.code)?.code?.code),
    solutionCode: primaryExercise?.solutionCode,
    expectedOutput: primaryExercise?.expectedOutput,
    robotSay: quiz
      ? '最后一步啦！先做完随堂小测检验掌握度，再把练习模板填入右侧跑通验证即可通关！'
      : '完成全部步骤！把代码填入右侧运行验证，再前往下一节继续探索吧！',
  });

  return steps;
}

export function getGuidedSteps(
  episode: Episode,
  chapter: Chapter,
  textbook?: TextbookLesson,
  chapterGuide?: ChapterGuide,
  quiz?: PauseQuiz
): GuidedStep[] {
  return buildProgressiveGuidedSteps(episode, chapter, textbook, chapterGuide, quiz);
}
