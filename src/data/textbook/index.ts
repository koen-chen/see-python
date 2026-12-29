import type { PauseQuiz, TextbookLesson } from '../../types';
import { CH01_VISUALS } from '../ch01Visuals';
import { TEXTBOOK_STAGE1 } from './stage1';
import { TEXTBOOK_STAGE2 } from './stage2';
import { TEXTBOOK_STAGE3 } from './stage3';
import { TEXTBOOK_STAGE4 } from './stage4';
import { CHAPTER_GUIDES, getChapterGuide } from './chapters';
import { QUIZZES_PART1 } from './quizzesPart1';
import { QUIZZES_PART2 } from './quizzesPart2';

export const TEXTBOOK_LESSONS: Record<number, TextbookLesson> = {
  ...TEXTBOOK_STAGE1,
  ...TEXTBOOK_STAGE2,
  ...TEXTBOOK_STAGE3,
  ...TEXTBOOK_STAGE4,
};

export const EPISODE_QUIZZES: Record<number, PauseQuiz> = {
  1: CH01_VISUALS[1].quiz,
  2: CH01_VISUALS[2].quiz,
  3: CH01_VISUALS[3].quiz,
  4: CH01_VISUALS[4].quiz,
  5: CH01_VISUALS[5].quiz,
  ...QUIZZES_PART1,
  ...QUIZZES_PART2,
};

export function getTextbookLesson(episodeId: number): TextbookLesson | undefined {
  return TEXTBOOK_LESSONS[episodeId];
}

export function getEpisodeQuiz(episodeId: number): PauseQuiz | undefined {
  return EPISODE_QUIZZES[episodeId];
}

export { CHAPTER_GUIDES, getChapterGuide };
