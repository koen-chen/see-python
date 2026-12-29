import type { ChapterGuide, PauseQuiz, TextbookLesson } from '../../types';
import rawGenerated from './generatedTextbook.json';

interface GeneratedTextbookPayload {
  generatedAt: string;
  chapterGuides: Record<string, ChapterGuide>;
  lessons: Record<string, TextbookLesson>;
  quizzes: Record<string, PauseQuiz>;
}

const data = rawGenerated as unknown as GeneratedTextbookPayload;

export const CHAPTER_GUIDES: Record<number, ChapterGuide> = Object.fromEntries(
  Object.entries(data.chapterGuides).map(([k, v]) => [Number(k), v])
);

export const TEXTBOOK_LESSONS: Record<number, TextbookLesson> = Object.fromEntries(
  Object.entries(data.lessons).map(([k, v]) => [Number(k), v])
);

export const EPISODE_QUIZZES: Record<number, PauseQuiz> = Object.fromEntries(
  Object.entries(data.quizzes).map(([k, v]) => [Number(k), v])
);

export function getChapterGuide(chapterId: number): ChapterGuide | undefined {
  return CHAPTER_GUIDES[chapterId];
}

export function getTextbookLesson(episodeId: number): TextbookLesson | undefined {
  return TEXTBOOK_LESSONS[episodeId];
}

export function getEpisodeQuiz(episodeId: number): PauseQuiz | undefined {
  return EPISODE_QUIZZES[episodeId];
}
