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
