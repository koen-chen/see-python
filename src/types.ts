export interface Stage {
  id: number;
  name: string;
  subtitle: string;
  range: string;
  badge: string;
  goal: string;
}

export type VisualEngineId =
  | 'memory-pointer'
  | 'expression-branch'
  | 'loop-stepper'
  | 'container-lab'
  | 'call-stack'
  | 'storage-object'
  | 'api-chart'
  | 'agent-pipeline';

export interface Chapter {
  id: number;
  slug: string;
  stageId: number;
  name: string;
  zone: string;
  workFile: string;
  workCode: string;
  engine: VisualEngineId;
  icon: string;
  startEp: number;
  endEp: number;
  episodeIds: number[];
  conceptsSummary: string;
}

export type ContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'quote'; text: string; isPause: boolean }
  | { type: 'code'; lang: string; code: string; codeIndex: number }
  | { type: 'table'; headers: string[]; rows: string[][] };

export interface TutorialSection {
  num: number;
  heading: string;
  blocks: ContentBlock[];
}

export interface PracticeStep {
  title: string;
  desc: string;
  code?: string;
  actionLabel?: string;
}

export interface EpisodeCodeBlock {
  index: number;
  sectionNum: number;
  sectionTitle: string;
  code: string;
}

export interface EpisodeReview {
  output?: string;
  boundary?: string;
}

export interface Episode {
  id: number;
  code: string;
  chapterId: number;
  chapterSlug: string;
  stageId: number;
  isCapstone: boolean;
  title: string;
  conceptsRaw: string;
  concepts: string[];
  task: string;
  introText: string;
  keyTakeaway: string;
  lessonSections: TutorialSection[];
  practiceSection: TutorialSection | null;
  summarySection: TutorialSection | null;
  practiceSteps: PracticeStep[];
  codeBlocks: EpisodeCodeBlock[];
  review: EpisodeReview;
}

export interface CurriculumData {
  generatedAt: string;
  totalChapters: number;
  totalEpisodes: number;
  stages: Stage[];
  chapters: Chapter[];
  episodes: Episode[];
}

export interface VarPointerItem {
  name: string;
  targetId: string;
  badge?: string;
  highlight?: 'new' | 'updated' | 'read' | 'stale';
}

export interface ValueCardItem {
  id: string;
  value: string;
  pyType: 'str' | 'int' | 'float' | 'bool';
  unit?: string;
  label?: string;
  highlight?: 'active' | 'computed' | 'dim';
}

export interface VisualStep {
  line: number;
  caption: string;
  detail: string;
  bunsOnTray?: number;
  showPhoto?: boolean;
  vars: VarPointerItem[];
  values: ValueCardItem[];
  calculator?: string;
  receipt?: { label: string; value: string; note?: string };
  consoleLines: string[];
  isBugStep?: boolean;
}

export interface VisualScenario {
  id: string;
  label: string;
  tag?: 'normal' | 'bug' | 'fix';
  code: string;
  steps: VisualStep[];
}

export interface PauseQuiz {
  prompt: string;
  options: { id: string; label: string; isCorrect: boolean; feedback: string }[];
}

export interface EpisodeVisualConfig {
  episodeId: number;
  mode: 'memory-pointer' | 'counterexample-lab';
  scenarios?: VisualScenario[];
  quiz: PauseQuiz;
}

export interface UserProgress {
  completedEpisodes: number[];
  solvedQuizzes: number[];
  lastEpisodeId: number | null;
}

/* Structured Interactive Python 3 Textbook Schema (decoupled from video voiceover scripts) */
export interface SyntaxCard {
  syntax: string;
  meaning: string;
}

export interface TextbookSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: { headers: string[]; rows: string[][] };
  code?: { code: string; caption?: string; output?: string };
}

export interface MistakeCompare {
  title: string;
  wrongCode: string;
  rightCode: string;
  reason: string;
}

export interface CodingExercise {
  id: string;
  title: string;
  goal: string;
  starterCode: string;
  solutionCode: string;
  expectedOutput: string;
}

export interface ChapterStepRole {
  episodeId: number;
  stageTag: string;
  focus: string;
}

export interface ChapterGuide {
  chapterId: number;
  prerequisites: string;
  mentorIntro: string;
  keyMentalModel: string;
  learningPath: ChapterStepRole[];
  milestoneOutcome: string;
}

export interface GuidedStep {
  id: string;
  phase: 'concept' | 'observe' | 'try' | 'challenge';
  badge: string;
  title: string;
  explain: string;
  extraParagraphs?: string[];
  objectives?: string[];
  bullets?: string[];
  syntax?: { code: string; meaning: string };
  syntaxCards?: SyntaxCard[];
  table?: { headers: string[]; rows: string[][] };
  codePreview?: { caption?: string; code: string; output?: string };
  miniCompare?: { wrong: string; right: string };
  mistakesList?: MistakeCompare[];
  mentorTip?: string;
  demoLabel?: string;
  actionCode?: string;
  solutionCode?: string;
  expectedOutput?: string;
  quickQuiz?: {
    prompt: string;
    options: { id: string; label: string; isCorrect: boolean; feedback: string }[];
  };
  robotSay: string;
  syncVisual?: {
    scenarioIdx?: number;
    stepIdx?: number;
    qaSold?: number;
  };
}

export interface TextbookLesson {
  episodeId: number;
  summaryOneLiner: string;
  cityConnection: string;
  objectives: string[];
  syntaxCards: SyntaxCard[];
  sections: TextbookSection[];
  mistakes: MistakeCompare[];
  exercises: CodingExercise[];
  takeaway: string;
}
